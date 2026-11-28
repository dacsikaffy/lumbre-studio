/**
 * ESTUDIO DE VIRALIDAD: compara vídeos que funcionaron (hit) con los que no (flop) DENTRO de cada canal.
 * Guía: docs/STUDY.md
 *
 *   node scripts/study.mjs <lote> --init   → crea study/<lote>/videos.csv con una fila por vídeo (rellenar título, vistas, fecha…)
 *   node scripts/study.mjs <lote>          → mide cada vídeo y escribe study/<lote>/out/:
 *        features.csv     una fila por vídeo con todas las medidas
 *        compare.md       por canal: mediana hits vs flops; y qué diferencias se repiten en ≥ 2/3 de los canales
 *        transcripts.md   gancho (primeras palabras), cierre y transcripción completa de cada vídeo
 *        sheet-ch<N>.jpg  primer fotograma (lo que se ve en el feed): fila de arriba hits, abajo flops
 *        frames/          4 fotogramas por vídeo (0 %, 25 %, 50 %, 75 %)
 *
 * Nombres de archivo: video<canal>_<n>_<hit|flop>.mp4  (también vale videocha1_1_hit.mp4).
 * Transcripción con whisper.cpp (tools/whisper); se guarda en caché, volver a correr es rápido.
 */
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {ffmpegPath} from './lib/ffmpeg.mjs';

const [batch, ...flags] = process.argv.slice(2);
if (!batch) {
  console.error('uso: node scripts/study.mjs <lote> [--init]');
  process.exit(1);
}
const DIR = resolve('study', batch);
const OUT = join(DIR, 'out');
const FR = join(OUT, 'frames');
const CACHE = join(OUT, 'cache');
mkdirSync(FR, {recursive: true});
mkdirSync(CACHE, {recursive: true});
const FF = ffmpegPath();
const FP = FF.replace(/ffmpeg(\.exe)?$/i, (m) => m.replace('ffmpeg', 'ffprobe'));
// Windows: binario precompilado en tools/whisper/bin; Linux (sesiones en la nube): compilado por scripts/cloud-setup.sh.
const WHISPER = resolve(process.env.WHISPER_CLI ?? (process.platform === 'win32' ? 'tools/whisper/bin/Release/whisper-cli.exe' : 'tools/whisper/build/bin/whisper-cli'));
const MODEL = resolve(process.env.WHISPER_MODEL ?? 'tools/whisper/models/ggml-small.bin');

const NAME = /video(?:cha)?(\d+)_(\d+)_(hit|flop)/i;
const files = readdirSync(DIR)
  .filter((f) => /\.(mp4|mov|webm|mkv)$/i.test(f) && NAME.test(f))
  .sort((a, b) => {
    const [, c1, n1] = a.match(NAME);
    const [, c2, n2] = b.match(NAME);
    return +c1 - +c2 || +n1 - +n2;
  });
if (!files.length) {
  console.error(`No hay vídeos con nombre video<canal>_<n>_<hit|flop>.mp4 en ${DIR}`);
  process.exit(1);
}

/* ── CSV ── */
const CSV_COLS = ['file', 'channel', 'video', 'label', 'title', 'views', 'published', 'likes', 'comments', 'channel_subs', 'notes'];
const csvCell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const parseCsv = (txt) => {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) {
      if (ch === '"' && txt[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && txt[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [head, ...body] = rows.filter((r) => r.some((c) => c.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
};
const META_FILE = join(DIR, 'videos.csv');

if (flags.includes('--init')) {
  const old = existsSync(META_FILE) ? Object.fromEntries(parseCsv(readFileSync(META_FILE, 'utf8')).map((r) => [r.file, r])) : {};
  const lines = [CSV_COLS.join(',')];
  for (const f of files) {
    const [, ch, n, label] = f.match(NAME);
    const o = old[f] ?? {};
    lines.push(CSV_COLS.map((c) => csvCell(o[c] ?? {file: f, channel: ch, video: n, label: label.toLowerCase()}[c] ?? '')).join(','));
  }
  writeFileSync(META_FILE, '\ufeff' + lines.join('\n') + '\n');
  console.log(`✔ ${META_FILE}  (${files.length} vídeos). Rellena: title, views, published (AAAA-MM-DD), y si puedes likes, comments, channel_subs.`);
  process.exit(0);
}
const META = existsSync(META_FILE) ? Object.fromEntries(parseCsv(readFileSync(META_FILE, 'utf8').replace(/^\ufeff/, '')).map((r) => [r.file, r])) : {};
if (!existsSync(META_FILE)) console.warn('! Sin videos.csv: se mide igual, pero sin vistas ni títulos. Corre con --init primero.');

/* ── medidas ── */
const run = (bin, args) => spawnSync(bin, args, {encoding: 'utf8', maxBuffer: 256 * 1024 * 1024});
const probe = (f) => {
  const r = run(FP, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', f]);
  const j = JSON.parse(r.stdout);
  const v = j.streams.find((s) => s.codec_type === 'video') ?? {};
  return {duration: +(+j.format.duration).toFixed(2), width: v.width, height: v.height, hasAudio: j.streams.some((s) => s.codec_type === 'audio')};
};

/** Brillo (0–255), saturación, calidez (V−U: >0 cálido/rojo, <0 frío/azul) de un fotograma. */
const frameStats = (jpg) => {
  const r = run(FF, ['-hide_banner', '-i', jpg, '-vf', 'signalstats,metadata=print', '-f', 'null', '-']);
  const get = (k) => {
    const m = r.stderr.match(new RegExp(`lavfi\\.signalstats\\.${k}=([\\d.]+)`));
    return m ? +m[1] : null;
  };
  const Y = get('YAVG');
  const U = get('UAVG');
  const V = get('VAVG');
  return {bright: Y, sat: get('SATAVG'), warm: U != null && V != null ? +(V - U).toFixed(1) : null};
};

/** Cortes de plano y % del vídeo con imagen quieta (≥ 2 s sin cambio). */
const motionStats = (f, duration) => {
  const cuts = (run(FF, ['-hide_banner', '-i', f, '-vf', "select='gt(scene,0.3)',metadata=print", '-an', '-f', 'null', '-']).stderr.match(/lavfi\.scene_score/g) ?? []).length;
  const fz = run(FF, ['-hide_banner', '-i', f, '-vf', 'freezedetect=n=0.003:d=2', '-an', '-f', 'null', '-']).stderr;
  const durs = [...fz.matchAll(/freeze_duration: ([\d.]+)/g)].map((m) => +m[1]);
  let frozen = durs.reduce((a, b) => a + b, 0);
  const openStart = [...fz.matchAll(/freeze_start: ([\d.]+)/g)].length > durs.length;
  if (openStart) {
    const starts = [...fz.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]);
    frozen += duration - starts[starts.length - 1];
  }
  return {cuts, cutsPerMin: +((cuts / duration) * 60).toFixed(1), stillPct: Math.round((Math.min(frozen, duration) / duration) * 100)};
};

/** Volumen integrado y % de silencio (< −40 dB): poco silencio = hay música de fondo. */
const audioStats = (f) => {
  const r = run(FF, ['-hide_banner', '-i', f, '-vn', '-af', 'ebur128,silencedetect=n=-40dB:d=0.4', '-f', 'null', '-']).stderr;
  const lufs = r.match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/);
  const sil = [...r.matchAll(/silence_duration: ([\d.]+)/g)].reduce((a, m) => a + +m[1], 0);
  return {lufs: lufs ? +lufs[1] : null, silence: +sil.toFixed(1)};
};

const transcribe = (f, key) => {
  const cached = join(CACHE, `${key}.words.json`);
  if (existsSync(cached)) return JSON.parse(readFileSync(cached, 'utf8'));
  if (!existsSync(WHISPER) || !existsSync(MODEL)) return [];
  const wav = join(CACHE, `${key}.wav`);
  run(FF, ['-v', 'error', '-y', '-i', f, '-vn', '-ac', '1', '-ar', '16000', '-af', 'apad=pad_dur=1.5', wav]);
  const base = join(CACHE, `${key}.whisper`);
  const r = run(WHISPER, ['-m', MODEL, '-f', wav, '-l', 'es', '--max-len', '1', '--split-on-word', '--output-json-full', '--output-file', base, '--threads', '4', '--no-prints']);
  if (r.status !== 0) {
    console.warn(`! whisper falló en ${key}`);
    return [];
  }
  const json = JSON.parse(readFileSync(`${base}.json`, 'utf8'));
  const words = (json.transcription ?? [])
    .map((s) => ({text: s.text.trim(), start: s.offsets.from / 1000, end: s.offsets.to / 1000}))
    .filter((w) => w.text && !/^\[.*\]$/.test(w.text) && !/^\(.*\)$/.test(w.text));
  writeFileSync(cached, JSON.stringify(words));
  return words;
};

const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const hookType = (txt) => {
  const t = fold(txt);
  if (/casualidad|por (algo|una razon)|no (es|fue) (por )?(error|accidente)|llego a ti|te encontro|dios (quiere|queria|sabia|te (trajo|mostro))|(este|esta) (video|mensaje|oracion|palabra|salmo).{0,25}(para ti|a ti)|no ignores|no pases/.test(t)) return 'providencial';
  if (t.includes('?') || /^(sabias|alguna vez|por que|que pasaria)/.test(t)) return 'pregunta';
  if (/^(senor|padre|dios mio|amado|querido (dios|padre)|jesus|espiritu santo)/.test(t)) return 'directa a Dios';
  if (/^(si (estas|te sientes|hoy|tienes|no puedes)|cuando)/.test(t)) return 'situacion del oyente';
  return 'otro';
};
const ctaFlags = (txt) => {
  const t = fold(txt);
  return ['escribe', 'comenta', 'comparte', 'suscrib', 'amen', 'like|me gusta', 'sigueme|siguenos'].filter((k) => new RegExp(k).test(t)).map((k) => k.split('|')[0]);
};

/* ── proceso ── */
const rows = [];
for (const f of files) {
  const [, ch, n, labelRaw] = f.match(NAME);
  const key = `ch${ch}_${n}_${labelRaw.toLowerCase()}`;
  const path = join(DIR, f);
  const m = META[f] ?? {};
  process.stdout.write(`▶ ${key} … `);
  const info = probe(path);
  const shots = [0.5, info.duration * 0.25, info.duration * 0.5, info.duration * 0.75].map((t, i) => {
    const jpg = join(FR, `${key}_${i}.jpg`);
    if (!existsSync(jpg)) run(FF, ['-v', 'error', '-y', '-ss', t.toFixed(2), '-i', path, '-frames:v', '1', '-vf', 'scale=540:-2', jpg]);
    return jpg;
  });
  const fs0 = frameStats(shots[0]);
  const mot = motionStats(path, info.duration);
  const aud = info.hasAudio ? audioStats(path) : {lufs: null, silence: null};
  const words = info.hasAudio ? transcribe(path, key) : [];
  const text = words.map((w) => w.text).join(' ').replace(/\s+([,.;:!?])/g, '$1');
  const first = words.slice(0, 22).map((w) => w.text).join(' ');
  const speechStart = words[0]?.start ?? null;
  const span = words.length ? words[words.length - 1].end - words[0].start : 0;
  const views = Number(String(m.views ?? '').replace(/[^\d.]/g, '')) || null;
  rows.push({
    key,
    file: f,
    channel: +ch,
    video: +n,
    label: labelRaw.toLowerCase(),
    title: m.title ?? '',
    views,
    published: m.published ?? '',
    likes: Number(String(m.likes ?? '').replace(/[^\d]/g, '')) || null,
    comments: Number(String(m.comments ?? '').replace(/[^\d]/g, '')) || null,
    duration: info.duration,
    words: words.length,
    wpm: span > 0 ? Math.round((words.length / span) * 60) : null,
    speechStart: speechStart != null ? +speechStart.toFixed(2) : null,
    hookType: hookType(first),
    hookWords: first,
    titleWords: (m.title ?? '').split(/\s+/).filter(Boolean).length,
    titleEmoji: /\p{Extended_Pictographic}/u.test(m.title ?? '') ? 1 : 0,
    titleCaps: (m.title ?? '').replace(/[^A-ZÁÉÍÓÚÑ]/g, '').length > 6 ? 1 : 0,
    cta: ctaFlags(words.slice(-30).map((w) => w.text).join(' ')).join(' '),
    bright: fs0.bright,
    sat: fs0.sat,
    warm: fs0.warm,
    cutsPerMin: mot.cutsPerMin,
    stillPct: mot.stillPct,
    lufs: aud.lufs,
    silence: aud.silence,
    text,
  });
  console.log(`${info.duration}s, ${words.length} palabras, gancho: ${rows[rows.length - 1].hookType}`);
}

/* ── salidas ── */
const FEAT = ['duration', 'words', 'wpm', 'speechStart', 'titleWords', 'titleEmoji', 'titleCaps', 'bright', 'sat', 'warm', 'cutsPerMin', 'stillPct', 'lufs', 'silence'];
const LABEL = {duration: 'duración (s)', words: 'palabras', wpm: 'palabras/min', speechStart: 'la voz empieza (s)', titleWords: 'palabras del título', titleEmoji: 'título con emoji', titleCaps: 'título con MAYÚSCULAS', bright: 'brillo 1er fotograma', sat: 'saturación', warm: 'calidez (+cálido / −frío)', cutsPerMin: 'cortes por minuto', stillPct: '% imagen quieta', lufs: 'volumen (LUFS)', silence: 'silencio (s)'};
const cols = ['key', 'channel', 'video', 'label', 'views', 'published', 'likes', 'comments', 'title', ...FEAT, 'hookType', 'cta', 'hookWords'];
writeFileSync(join(OUT, 'features.csv'), '\ufeff' + [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');

const median = (a) => {
  const v = a.filter((x) => x != null && !Number.isNaN(x)).sort((x, y) => x - y);
  if (!v.length) return null;
  const k = Math.floor(v.length / 2);
  return v.length % 2 ? v[k] : (v[k - 1] + v[k]) / 2;
};
const fmt = (x) => (x == null ? '—' : Math.abs(x) >= 100 ? Math.round(x).toLocaleString('es') : +x.toFixed(2));
const channels = [...new Set(rows.map((r) => r.channel))];
let md = `# Estudio "${batch}": hits vs flops dentro de cada canal\n\n${rows.length} vídeos, ${channels.length} canales. Mediana de cada grupo; la flecha marca hacia dónde van los hits.\n\n`;
const votes = Object.fromEntries(FEAT.map((k) => [k, {up: 0, down: 0, n: 0}]));
for (const ch of channels) {
  const H = rows.filter((r) => r.channel === ch && r.label === 'hit');
  const L = rows.filter((r) => r.channel === ch && r.label === 'flop');
  md += `## Canal ${ch}  (hits: ${H.length}, flops: ${L.length}; vistas mediana ${fmt(median(H.map((r) => r.views)))} vs ${fmt(median(L.map((r) => r.views)))})\n\n| medida | hits | flops | |\n|---|---|---|---|\n`;
  for (const k of FEAT) {
    const h = median(H.map((r) => r[k]));
    const l = median(L.map((r) => r[k]));
    let arrow = '';
    if (h != null && l != null) {
      const scale = Math.max(Math.abs(h), Math.abs(l), 1e-9);
      const rel = (h - l) / scale;
      if (Math.abs(rel) >= 0.1) {
        arrow = rel > 0 ? '▲' : '▼';
        votes[k][rel > 0 ? 'up' : 'down']++;
      }
      votes[k].n++;
    }
    md += `| ${LABEL[k]} | ${fmt(h)} | ${fmt(l)} | ${arrow} |\n`;
  }
  const hooks = (G) => Object.entries(G.reduce((a, r) => ({...a, [r.hookType]: (a[r.hookType] ?? 0) + 1}), {})).map(([t, c]) => `${t} ×${c}`).join(', ');
  md += `\n- Ganchos hits: ${hooks(H) || '—'}\n- Ganchos flops: ${hooks(L) || '—'}\n\n`;
}
const need = Math.max(2, Math.ceil(channels.length * 0.66));
md += `## Lo que se repite en ≥ ${need} de ${channels.length} canales\n\n`;
const consistent = FEAT.filter((k) => Math.max(votes[k].up, votes[k].down) >= need);
md += consistent.length ? consistent.map((k) => `- **${LABEL[k]}**: los hits tienen ${votes[k].up >= need ? 'MÁS' : 'MENOS'} (${Math.max(votes[k].up, votes[k].down)}/${votes[k].n} canales)`).join('\n') : '- (nada numérico consistente: mirar las hojas de imágenes y los ganchos)';
md += `\n\n> Diferencias < 10 % no cuentan. Muestra pequeña: son pistas para probar, no pruebas.\n`;
writeFileSync(join(OUT, 'compare.md'), md);

let tr = `# Transcripciones "${batch}"\n\n`;
for (const r of rows) {
  tr += `## ${r.key}  ·  ${r.label.toUpperCase()}  ·  ${r.views != null ? r.views.toLocaleString('es') + ' vistas' : 'vistas ?'}\n**Título:** ${r.title || '—'}\n\n**Gancho (${r.hookType}):** ${r.hookWords || '—'}\n\n**Cierre (CTA: ${r.cta || '—'}):** ${r.text.split(' ').slice(-30).join(' ') || '—'}\n\n<details><summary>Transcripción completa</summary>\n\n${r.text || '—'}\n\n</details>\n\n`;
}
writeFileSync(join(OUT, 'transcripts.md'), tr);

// hoja por canal: arriba hits, abajo flops (primer fotograma = lo que se ve en el feed)
for (const ch of channels) {
  const pick = (lab) => rows.filter((r) => r.channel === ch && r.label === lab).map((r) => join(FR, `${r.key}_0.jpg`));
  const H = pick('hit');
  const L = pick('flop');
  const cols2 = Math.max(H.length, L.length);
  if (!cols2) continue;
  const tiles = [...H, ...Array(cols2 - H.length).fill(null), ...L, ...Array(cols2 - L.length).fill(null)];
  const inputs = [];
  const filters = [];
  tiles.forEach((t, i) => {
    if (t) inputs.push('-i', t);
    else inputs.push('-f', 'lavfi', '-i', 'color=c=black:s=270x480:d=1');
    filters.push(`[${i}:v]scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:(ow-iw)/2:(oh-ih)/2[t${i}]`);
  });
  const layout = tiles.map((_, i) => `${(i % cols2) * 270}_${Math.floor(i / cols2) * 480}`).join('|');
  run(FF, ['-v', 'error', '-y', ...inputs, '-filter_complex', `${filters.join(';')};${tiles.map((_, i) => `[t${i}]`).join('')}xstack=inputs=${tiles.length}:layout=${layout}`, '-frames:v', '1', join(OUT, `sheet-ch${ch}.jpg`)]);
}
console.log(`\n✔ ${OUT}\n  compare.md · transcripts.md · features.csv · sheet-ch*.jpg`);
