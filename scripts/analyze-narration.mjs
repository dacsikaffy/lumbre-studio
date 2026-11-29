/**
 * Analiza una locución → src/data/narration/<nombre>.json
 *   words     : palabras con tiempos reales (Whisper, whisper.cpp, modelo small)
 *   speech    : tramos de voz (ffmpeg silencedetect)
 *   envelopeDb: volumen de la voz por frame (60 fps) → ducking real de la música
 *
 * Uso: node scripts/analyze-narration.mjs public/narration.mp3 [nombre] [idioma=es]
 *      npm run narration -- public/narration.mp3 relationship-rules
 */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {basename, extname, join, resolve} from 'node:path';
import {durationSec, runFfmpeg, ffmpegPath} from './lib/ffmpeg.mjs';

const argv = process.argv.slice(2);
const scriptFile = argv.includes('--script') ? argv[argv.indexOf('--script') + 1] : undefined;
const pos = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--script');
const input = pos[0];
if (!input) {
  console.error('Uso: node scripts/analyze-narration.mjs <audio> [nombre] [idioma] [--script guion.txt]');
  process.exit(1);
}
const name = pos[1] ?? basename(input, extname(input));
const lang = pos[2] ?? 'es';

/**
 * Sin Whisper (p. ej. una sesión en la nube sin el modelo): reparte las palabras del guion por los tramos de voz
 * medidos. Partición monótona (programación dinámica) de las palabras en tramos: cada tramo debe durar ≈ sus
 * sílabas × la velocidad media, y los cortes caen de preferencia en signos de puntuación. Dentro del tramo, por sílabas.
 */
function estimateWords(audio, text, total) {
  const sil = runFfmpeg(['-i', audio, '-af', 'silencedetect=noise=-35dB:d=0.11', '-f', 'null', '-']);
  const s0 = [...sil.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const e0 = [...sil.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  let segs = [];
  let cur = 0;
  s0.forEach((s, i) => {
    if (s - cur > 0.03) segs.push({start: cur, end: s});
    cur = e0[i] ?? total;
  });
  if (total - cur > 0.03) segs.push({start: cur, end: total});
  // tramos diminutos (respiraciones, clics) se unen al vecino más cercano
  segs = segs.reduce((acc, s) => {
    const last = acc[acc.length - 1];
    if (last && (s.end - s.start < 0.09 || last.end - last.start < 0.09) && s.start - last.end < 0.25) last.end = s.end;
    else acc.push({...s});
    return acc;
  }, []);
  const toks = text.replace(/\r/g, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const syl = (w) => Math.max(1, (w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[aeiouy]+/g) ?? []).length);
  const wt = toks.map((w) => syl(w) + 0.35);
  const brk = toks.map((w) => /[.,;:!?…"”»]$/.test(w));
  const n = toks.length;
  const m = segs.length;
  const cum = [0];
  wt.forEach((x) => cum.push(cum[cum.length - 1] + x));
  const speechDur = segs.reduce((a, s) => a + s.end - s.start, 0);
  const rate = speechDur / cum[n];
  const cost = (j, a, b) => {
    const d = segs[j].end - segs[j].start;
    const exp = rate * (cum[b] - cum[a]);
    return ((d - exp) ** 2) / Math.max(0.3, d) + (b < n && !brk[b - 1] ? 0.35 : 0);
  };
  // D[j][b]: mejor coste con los tramos 0..j-1 cubriendo las palabras 0..b-1
  const D = Array.from({length: m + 1}, () => new Float64Array(n + 1).fill(Infinity));
  const P = Array.from({length: m + 1}, () => new Int32Array(n + 1).fill(-1));
  D[0][0] = 0;
  for (let j = 1; j <= m; j++)
    for (let b = j; b <= n - (m - j); b++)
      for (let a = j - 1; a < b; a++) {
        if (D[j - 1][a] === Infinity) continue;
        const c = D[j - 1][a] + cost(j - 1, a, b);
        if (c < D[j][b]) {
          D[j][b] = c;
          P[j][b] = a;
        }
      }
  if (m > n || D[m][n] === Infinity) throw new Error(`no se pudo alinear (${n} palabras, ${m} tramos)`);
  const bounds = [];
  for (let j = m, b = n; j > 0; j--) {
    const a = P[j][b];
    bounds.unshift([a, b]);
    b = a;
  }
  const out = [];
  bounds.forEach(([a, b], j) => {
    const {start, end} = segs[j];
    const span = cum[b] - cum[a];
    for (let i = a; i < b; i++) {
      const t0 = start + ((end - start) * (cum[i] - cum[a])) / span;
      const t1 = start + ((end - start) * (cum[i + 1] - cum[a])) / span;
      out.push({text: toks[i], start: +t0.toFixed(3), end: +t1.toFixed(3), p: null, est: true});
    }
  });
  console.log(`  alineación estimada: ${n} palabras en ${m} tramos (velocidad ${(1 / rate).toFixed(2)} unidades/s)`);
  return out;
}
const FPS = 60;
const WORK = resolve('out/_analysis', name);
const OUT_DIR = 'src/data/narration';
// Windows: binario precompilado en tools/whisper/bin; Linux (sesiones en la nube): compilado por scripts/cloud-setup.sh.
const WHISPER = resolve(process.env.WHISPER_CLI ?? (process.platform === 'win32' ? 'tools/whisper/bin/Release/whisper-cli.exe' : 'tools/whisper/build/bin/whisper-cli'));
const MODEL = resolve(process.env.WHISPER_MODEL ?? 'tools/whisper/models/ggml-small.bin');
// Preset DTW según el modelo (tiny, base, small, medium, large.v3…).
const DTW_PRESET = process.env.WHISPER_DTW ?? (basename(MODEL).match(/ggml-([a-z0-9.]+?)(\.en)?\.bin$/)?.[1] ?? 'small');
mkdirSync(WORK, {recursive: true});
mkdirSync(OUT_DIR, {recursive: true});

const duration = durationSec(input);
console.log(`▶ ${input}: ${duration.toFixed(4)} s`);

// 1) WAV 16 kHz mono (formato que espera Whisper)
const wav = join(WORK, 'voice16k.wav');
// +1.5 s de silencio al final SOLO en la copia para Whisper: con audios tensados (sin cola) whisper.cpp
// en modo DTW se cae (0xC0000409) según la duración. El silencio añadido no mueve ningún tiempo.
runFfmpeg(['-y', '-i', input, '-ar', '16000', '-ac', '1', '-af', 'apad=pad_dur=1.5', '-c:a', 'pcm_s16le', wav]);

// 2) Whisper con marcas de tiempo por palabra
let words = [];
if (existsSync(WHISPER) && existsSync(MODEL)) {
  console.log('▶ Whisper (puede tardar 1–3 min en CPU)…');
  const base = join(WORK, 'whisper');
  const r = spawnSync(
    WHISPER,
    // -dtw: marcas por token alineadas con la atención del modelo (mucho más precisas que las de serie).
    // Requiere --no-flash-attn: con flash attention whisper.cpp ignora DTW (t_dtw = -1).
    ['-m', MODEL, '-f', wav, '-l', lang, '--max-len', '1', '--split-on-word', '--output-json-full', '--output-file', base, '--threads', '4', '--no-prints', '-dtw', DTW_PRESET, '--no-flash-attn'],
    {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024},
  );
  if (r.status !== 0) throw new Error(`whisper-cli → ${r.status}\n${(r.stderr ?? '').slice(-1500)}`);
  const json = JSON.parse(readFileSync(`${base}.json`, 'utf8'));
  words = (json.transcription ?? [])
    .map((seg) => {
      const text = seg.text.trim();
      const toks = (seg.tokens ?? []).filter((t) => !t.text.startsWith('['));
      const probs = toks.map((t) => t.p ?? 1);
      // t_dtw viene en centésimas de segundo; -1 si no está disponible.
      const dtw = toks.map((t) => t.t_dtw).filter((v) => typeof v === 'number' && v >= 0);
      return {
        text,
        start: +((dtw.length ? dtw[0] * 10 : seg.offsets.from) / 1000).toFixed(3),
        end: +(seg.offsets.to / 1000).toFixed(3),
        p: probs.length ? +(probs.reduce((a, b) => a + b, 0) / probs.length).toFixed(3) : null,
        dtw: dtw.length > 0,
      };
    })
    .filter((w) => w.text && !/^\[.*\]$/.test(w.text));
  // Fin de cada palabra = inicio de la siguiente (DTW sólo da inicios fiables).
  words.forEach((w, i) => {
    const next = words[i + 1];
    if (next && next.start > w.start) w.end = Math.min(w.end, next.start);
    if (w.end <= w.start) w.end = +(w.start + 0.12).toFixed(3);
  });
  console.log(`  ${words.length} palabras`);
} else if (scriptFile) {
  words = estimateWords(input, readFileSync(scriptFile, 'utf8'), duration);
  console.warn(`! Whisper no instalado: ${words.length} palabras ESTIMADAS desde el guion y los tramos de voz (est: true).`);
  console.warn('  En el PC (con Whisper) vuelve a correr: npm run narration -- <audio> <nombre>  → tiempos reales.');
} else {
  console.warn('! Whisper no instalado (tools/whisper): se omiten las palabras (o pasa --script <guion.txt> para estimarlas).');
}

// 3) Tramos de voz
const sil = runFfmpeg(['-i', input, '-af', 'silencedetect=noise=-35dB:d=0.28', '-f', 'null', '-']);
const starts = [...sil.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
const ends = [...sil.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
const speech = [];
let cursor = 0;
starts.forEach((s, i) => {
  if (s - cursor > 0.05) speech.push({start: +cursor.toFixed(3), end: +s.toFixed(3)});
  cursor = ends[i] ?? duration;
});
if (duration - cursor > 0.05) speech.push({start: +cursor.toFixed(3), end: +duration.toFixed(3)});
console.log(`  ${speech.length} tramos de voz`);

// 3b) Ajusta cada palabra a los tramos de voz medidos (los silencios son exactos; Whisper no).
const inSpeech = (t) => speech.find((s) => t >= s.start - 0.02 && t < s.end);
let snapped = 0;
for (const w of words) {
  if (inSpeech(w.start)) continue;
  const nextSeg = speech.find((s) => s.start > w.start);
  const prevSeg = [...speech].reverse().find((s) => s.end <= w.start);
  const toNext = nextSeg ? nextSeg.start - w.start : Infinity;
  const toPrev = prevSeg ? w.start - prevSeg.end : Infinity;
  w.start = +(toNext <= toPrev ? nextSeg.start : Math.max(prevSeg.start, prevSeg.end - 0.15)).toFixed(3);
  snapped++;
}
// 3c) Corrección del retraso sistemático de DTW: la primera palabra de cada tramo debe empezar
//     donde termina el silencio (medido). Se mide la mediana de ese retraso y se resta a todo.
const opening = speech
  .map((s) => ({s, w: words.find((w) => w.start >= s.start - 0.05 && w.start < s.end)}))
  .filter((o) => o.w);
const lags = opening.map((o) => o.w.start - o.s.start).sort((a, b) => a - b);
const lag = lags.length ? Math.max(0, Math.min(0.35, lags[lags.length >> 1])) : 0;
for (const w of words) {
  const seg = inSpeech(w.start);
  w.start = +Math.max(seg ? seg.start : 0, w.start - lag).toFixed(3);
}
for (const o of opening) o.w.start = o.s.start;
console.log(`  retraso DTW corregido: ${(lag * 1000).toFixed(0)} ms`);

for (let i = 1; i < words.length; i++) if (words[i].start < words[i - 1].start) words[i].start = words[i - 1].start;
words.forEach((w, i) => {
  const seg = inSpeech(w.start);
  const next = words[i + 1];
  w.end = +Math.max(w.start + 0.06, Math.min(seg ? seg.end : w.end, next ? next.start : w.end, w.end)).toFixed(3);
});
console.log(`  ${snapped} palabras ajustadas a los tramos de voz`);

// 4) Envolvente de volumen por frame (RMS en dBFS)
const pcm = join(WORK, 'voice8k.raw');
runFfmpeg(['-y', '-i', input, '-ar', '8000', '-ac', '1', '-f', 's16le', '-c:a', 'pcm_s16le', pcm]);
const buf = readFileSync(pcm);
const samples = new Int16Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 2));
const perFrame = 8000 / FPS;
const frames = Math.ceil(duration * FPS);
const envelopeDb = [];
for (let f = 0; f < frames; f++) {
  const a = Math.floor(f * perFrame);
  const b = Math.min(samples.length, Math.floor((f + 1) * perFrame));
  let sum = 0;
  for (let i = a; i < b; i++) sum += samples[i] * samples[i];
  const rms = b > a ? Math.sqrt(sum / (b - a)) / 32768 : 0;
  envelopeDb.push(rms > 0 ? +Math.max(-90, 20 * Math.log10(rms)).toFixed(1) : -90);
}

const out = join(OUT_DIR, `${name}.json`);
writeFileSync(out, JSON.stringify({file: input.replace(/\\/g, '/'), durationSec: +duration.toFixed(4), fps: FPS, language: lang, words, speech, envelopeDb}));
console.log(`✔ ${out}  (ffmpeg: ${ffmpegPath()})`);
