import type {CaptionBlock, WordTiming} from '../data/types';

/**
 * Atajo para escribir guiones SIN timestamps reales:
 * reparte el rango [start, end] entre las palabras según su longitud.
 * Marca palabras clave con asteriscos: "protégela de toda *tormenta*."
 * Si tienes timestamps reales (Whisper, ElevenLabs, etc.) usa WordTiming[] directo.
 */
export function words(text: string, start: number, end: number, gap = 0.03): WordTiming[] {
  const parsed = text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      const m = tok.match(/^\*(.+?)\*([^\s*]*)$/);
      return m ? {text: m[1] + m[2], isKeyword: true} : {text: tok.replace(/\*/g, ''), isKeyword: false};
    });
  const weights = parsed.map((p) => Math.max(2, p.text.replace(/[^\p{L}\p{N}]/gu, '').length) + 1.5);
  const total = weights.reduce((a, b) => a + b, 0);
  const span = end - start;
  let acc = start;
  return parsed.map((p, i) => {
    const dur = (span * weights[i]) / total;
    const w: WordTiming = {
      text: p.text,
      start: +acc.toFixed(3),
      end: +(acc + dur - gap).toFixed(3),
      ...(p.isKeyword ? {isKeyword: true} : {}),
    };
    acc += dur;
    return w;
  });
}

/** Crea un bloque de subtítulo (máx. 2 líneas) a partir de texto + rango en segundos. */
export const block = (text: string, start: number, end: number, holdUntil?: number): CaptionBlock => ({
  start,
  ...(holdUntil !== undefined ? {end: holdUntil} : {}),
  words: words(text, start, end),
});

/* ─────────────── Sincronización con locución real (segmentos de silencedetect) ─────────────── */

/** Sílabas aproximadas en español (grupos vocálicos). Base del peso "fonético" de cada palabra. */
export const syllables = (word: string): number => {
  const groups = word.toLowerCase().match(/[aeiouáéíóúü]+/g);
  return groups ? groups.length : 0;
};

/** Tramo de voz detectado con silencedetect. `|` parte bloques; `join` continúa el bloque anterior. */
export interface SpeechSegment {
  text: string;
  start: number;
  end: number;
  join?: boolean;
}

/** "[más grande]" → "[más] [grande]": una clave de varias palabras marca cada palabra (antes salían los corchetes). */
export const splitMultiKeywords = (text: string) =>
  text.replace(/\[([^\]]+)\]/g, (_m, inner: string) => {
    const ws = inner.trim().split(/\s+/);
    return ws.length > 1 ? ws.map((w) => `[${w}]`).join(' ') : `[${inner.trim()}]`;
  });

const parseToken = (tok: string): {text: string; isKeyword: boolean} => {
  const m = tok.match(/^\[(.+?)\]([^\s\]]*)$/) ?? tok.match(/^\*(.+?)\*([^\s*]*)$/);
  return m ? {text: m[1] + m[2], isKeyword: true} : {text: tok, isKeyword: false};
};

/**
 * Reparte cada segmento entre sus palabras de forma proporcional a su longitud fonética
 * (sílabas + pausa breve tras puntuación) y agrupa los bloques de subtítulos.
 * Palabras clave: [palabra] o *palabra*.
 */
export function captionsFromSegments(segments: SpeechSegment[]): CaptionBlock[] {
  const blocks: CaptionBlock[] = [];
  segments.forEach((seg, si) => {
    const parts = splitMultiKeywords(seg.text).split('|').map((p) => p.trim().split(/\s+/).filter(Boolean).map(parseToken));
    const flat = parts.flat();
    const weight = (t: string) => {
      const syl = syllables(t);
      const pause = /[,;:.…—–]$/.test(t) ? 0.35 : 0;
      return (syl === 0 ? 0.25 : syl + 0.2) + pause;
    };
    const total = flat.reduce((n, w) => n + weight(w.text), 0);
    let acc = seg.start;
    const span = seg.end - seg.start;
    const timed: WordTiming[] = flat.map((w) => {
      const dur = (span * weight(w.text)) / total;
      const out: WordTiming = {
        text: w.text,
        start: +acc.toFixed(3),
        end: +(acc + dur * 0.92).toFixed(3),
        ...(w.isKeyword ? {isKeyword: true} : {}),
      };
      acc += dur;
      return out;
    });
    let cursor = 0;
    parts.forEach((p, pi) => {
      const ws = timed.slice(cursor, cursor + p.length);
      cursor += p.length;
      if (pi === 0 && seg.join && si > 0 && blocks.length > 0) {
        blocks[blocks.length - 1].words.push(...ws);
      } else {
        blocks.push({words: ws});
      }
    });
  });
  return blocks;
}

/** Inicio (s) de la primera palabra clave que contiene `needle`. */
export const keywordTime = (blocks: CaptionBlock[], needle: string): number => {
  for (const b of blocks) for (const w of b.words) if (w.isKeyword && w.text.toLowerCase().includes(needle.toLowerCase())) return w.start;
  throw new Error(`Keyword not found: ${needle}`);
};

/** Inicio (s) de la primera palabra (clave o no) que contiene `needle`, a partir de `after`. */
export const wordTime = (blocks: CaptionBlock[], needle: string, after = 0): number => {
  for (const b of blocks) for (const w of b.words) if (w.start >= after && w.text.toLowerCase().includes(needle.toLowerCase())) return w.start;
  throw new Error(`Word not found: ${needle}`);
};

/* ─────────────── Subtítulos desde transcripción real (Whisper) ─────────────── */

export interface TranscriptWord {
  text: string;
  start: number;
  end: number;
}

const NUMBER_WORDS: Record<string, string> = {
  '0': 'cero', '1': 'uno', '2': 'dos', '3': 'tres', '4': 'cuatro', '5': 'cinco', '6': 'seis', '7': 'siete',
  '8': 'ocho', '9': 'nueve', '10': 'diez', '11': 'once', '12': 'doce', '40': 'cuarenta', '70': 'setenta',
};

const norm = (s: string) => {
  const base = s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ]/g, '');
  // Whisper escribe "1." donde el guion dice "Uno:" → compara como palabra.
  return NUMBER_WORDS[base] ?? base;
};

const similarity = (a: string, b: string): number => {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.startsWith(b) || b.startsWith(a)) return 0.75;
  // Levenshtein normalizado
  const d: number[] = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return 1 - d[b.length] / Math.max(a.length, b.length);
};

export interface TranscriptCaptionOptions {
  /** Máximo de caracteres por bloque (~2 líneas a 56px en 880px). */
  maxChars?: number;
  /** Pausa (s) a partir de la cual se corta el bloque. */
  pauseBreak?: number;
  /** Mínimo de caracteres antes de permitir un corte por pausa. */
  minChars?: number;
  /** Tramos de voz medidos: las palabras interpoladas nunca caen en un silencio. */
  speech?: {start: number; end: number}[];
}

/**
 * Alinea el GUION (ortografía correcta, [claves], `|` = corte forzado) con las palabras
 * de Whisper (tiempos reales) y arma los bloques de subtítulos.
 * Las palabras del guion que Whisper no reconoce se interpolan entre sus vecinas.
 */
export function captionsFromTranscript(scriptText: string, words: TranscriptWord[], opts: TranscriptCaptionOptions = {}): CaptionBlock[] {
  const {maxChars = 42, pauseBreak = 0.35, minChars = 12, speech} = opts;
  const tokens: {text: string; isKeyword: boolean; breakBefore: boolean}[] = [];
  let pendingBreak = false;
  splitMultiKeywords(scriptText)
    .trim()
    .split(/\s+/)
    .forEach((raw) => {
      if (raw === '|') {
        pendingBreak = true;
        return;
      }
      const t = parseToken(raw);
      // Puntuación suelta ("—", "…") se pega a la palabra anterior: no es una palabra hablada.
      if (norm(t.text) === '' && tokens.length) {
        tokens[tokens.length - 1].text += ` ${t.text}`;
        return;
      }
      tokens.push({...t, breakBefore: pendingBreak});
      pendingBreak = false;
    });

  // Alineación por programación dinámica (sustitución ponderada por similitud).
  const A = tokens.map((t) => norm(t.text));
  const B = words.map((w) => norm(w.text));
  const n = A.length;
  const m = B.length;
  const cost: number[][] = Array.from({length: n + 1}, () => new Array(m + 1).fill(0));
  const move: number[][] = Array.from({length: n + 1}, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    cost[i][0] = i;
    move[i][0] = 1;
  }
  for (let j = 1; j <= m; j++) {
    cost[0][j] = j * 0.6;
    move[0][j] = 2;
  }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sub = cost[i - 1][j - 1] + (A[i - 1] === '' ? 0.3 : 1 - similarity(A[i - 1], B[j - 1]));
      const del = cost[i - 1][j] + 1; // palabra del guion sin equivalente
      const ins = cost[i][j - 1] + 0.6; // palabra extra de Whisper
      const best = Math.min(sub, del, ins);
      cost[i][j] = best;
      move[i][j] = best === sub ? 0 : best === del ? 1 : 2;
    }
  }
  const match: (number | null)[] = new Array(n).fill(null);
  for (let i = n, j = m; i > 0 || j > 0; ) {
    const mv = move[i][j];
    if (i > 0 && j > 0 && mv === 0) {
      if (similarity(A[i - 1], B[j - 1]) >= 0.5) match[i - 1] = j - 1;
      i--;
      j--;
    } else if (i > 0 && (j === 0 || mv === 1)) i--;
    else j--;
  }

  // Tiempos: reales donde hay match, interpolados donde no.
  const timed: WordTiming[] = tokens.map((t, i) => {
    const k = match[i];
    return {text: t.text, start: k !== null ? words[k].start : NaN, end: k !== null ? words[k].end : NaN, ...(t.isKeyword ? {isKeyword: true} : {})};
  });
  for (let i = 0; i < timed.length; i++) {
    if (!Number.isNaN(timed[i].start)) continue;
    let a = i - 1;
    while (a >= 0 && Number.isNaN(timed[a].start)) a--;
    let b = i;
    while (b < timed.length && Number.isNaN(timed[b].start)) b++;
    const count = b - a - 1;
    let t0 = a >= 0 ? timed[a].end : 0;
    const t1 = b < timed.length ? timed[b].start : t0 + 0.4 * count;
    // Si el hueco es una pausa larga, las palabras perdidas van JUSTO ANTES de la siguiente
    // (la voz retoma tras el silencio), no pegadas a la anterior.
    if (t1 - t0 > 0.32 * count + 0.25) t0 = t1 - 0.32 * count;
    const slot = Math.max(0.05, (t1 - t0) / count);
    for (let k = i; k < b; k++) {
      let st = t0 + slot * (k - a - 1);
      if (speech && !speech.some((s) => st >= s.start && st < s.end)) {
        const next = speech.find((s) => s.start > st);
        if (next && next.start < t1 + 0.01) st = next.start;
      }
      timed[k].start = +st.toFixed(3);
      timed[k].end = +(st + slot * 0.9).toFixed(3);
    }
    i = b - 1;
  }

  // Bloques
  const blocks: CaptionBlock[] = [];
  let cur: WordTiming[] = [];
  let chars = 0;
  timed.forEach((w, i) => {
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const tooLong = chars + w.text.length + 1 > maxChars;
    const pause = gap > pauseBreak && chars >= minChars;
    const sentenceEnd = chars >= minChars && /[.?!…]$/.test(cur[cur.length - 1]?.text ?? '');
    if (cur.length && (tokens[i].breakBefore || tooLong || pause || sentenceEnd)) {
      blocks.push({words: cur});
      cur = [];
      chars = 0;
    }
    cur.push(w);
    chars += w.text.length + 1;
  });
  if (cur.length) blocks.push({words: cur});
  return blocks;
}
