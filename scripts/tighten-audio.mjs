/**
 * TENSAR LA LOCUCIÓN (obligatorio antes de analizarla): quita los "silencios muertos" para la retención.
 *
 *   npm run tighten -- narration/raw/mi-video.mp3 public/mi-video.mp3 [--gap 0.35] [--paragraph 0.5] [--speed 1.05]
 *
 * Reglas (ver CLAUDE.md):
 *   · Inicio: sin silencio; la voz arranca en el frame 0–2 (se dejan 20 ms para no comerse el ataque).
 *   · Pausas internas > --gap (0.35 s) se recortan a exactamente --gap. Así la voz respira y no suena atropellada.
 *     --paragraph X: las pausas que eran ≥ 1.0 s (cambios de párrafo, "...") se dejan en X (por defecto = --gap).
 *   · Final: 0.12 s tras la última palabra + fundido de 30 ms → el loop con el frame 0 es inmediato sin clic.
 *   · Velocidad 1.0 (opcional --speed, sin cambiar el tono).
 * Los cortes caen en silencios medidos (silencedetect, -38 dB) y se unen con fundidos de 10 ms: nunca se
 * recorta una palabra ni se oyen clics. El archivo original no se toca.
 */
import {mkdirSync} from 'node:fs';
import {dirname, extname} from 'node:path';
import {durationSec, runFfmpeg} from './lib/ffmpeg.mjs';

const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? Number(argv[i + 1]) : def;
};
const pos = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const [input, output] = pos;
if (!input || !output) {
  console.error('Uso: npm run tighten -- <original> <salida> [--gap 0.35] [--paragraph 0.35] [--speed 1.0] [--threshold -38]');
  process.exit(1);
}
const GAP = opt('gap', 0.35);
const PARAGRAPH = opt('paragraph', GAP);
const SPEED = opt('speed', 1);
const THRESH = opt('threshold', -38);
const HEAD = 0.02; // antes de la primera palabra
const TAIL = 0.12; // después de la última
const FADE = 0.01;
const FPS = 60;

export const tighten = () => {
  const total = durationSec(input);
  // Silencios ≥ 0.2 s (los más cortos son parte del habla).
  const log = runFfmpeg(['-i', input, '-af', `silencedetect=noise=${THRESH}dB:d=0.2`, '-f', 'null', '-']);
  const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, Number(m[1])));
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const sil = starts.map((s, i) => [s, ends[i] ?? total]);

  // Tramos que se conservan.
  const keep = [];
  const cuts = [];
  let cursor = 0;
  for (const [s, e] of sil) {
    const len = e - s;
    if (s <= 0.001) {
      // silencio inicial
      cursor = Math.max(0, e - HEAD);
      cuts.push({at: 0, from: len, to: Math.min(len, HEAD), kind: 'inicio'});
    } else if (e >= total - 0.001) {
      // silencio final
      keep.push([cursor, Math.min(total, s + TAIL)]);
      cursor = total;
      cuts.push({at: s, from: len, to: Math.min(len, TAIL), kind: 'final'});
    } else {
      const target = len >= 1.0 ? PARAGRAPH : GAP;
      if (len <= target + 0.01) continue;
      // Se deja algo más de cola tras la palabra (decaimiento) que antes de la siguiente.
      const after = target * 0.55;
      const before = target - after;
      keep.push([cursor, s + after]);
      cursor = e - before;
      cuts.push({at: s, from: len, to: target, kind: 'pausa'});
    }
  }
  if (cursor < total) keep.push([cursor, total]);

  // Filtro: cada tramo con fundidos cortos → concat → (atempo) → fundido final.
  const parts = keep.map(([a, b], i) => {
    const d = b - a;
    return `[0:a]atrim=start=${a.toFixed(4)}:end=${b.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=${FADE}${i === 0 ? ':st=0' : ''},afade=t=out:st=${Math.max(0, d - FADE).toFixed(4)}:d=${FADE}[p${i}]`;
  });
  const kept = keep.reduce((t, [a, b]) => t + b - a, 0);
  const newDur = kept / SPEED;
  let chain = `${keep.map((_, i) => `[p${i}]`).join('')}concat=n=${keep.length}:v=0:a=1`;
  if (SPEED !== 1) chain += `,atempo=${SPEED}`;
  chain += `,afade=t=out:st=${Math.max(0, newDur - 0.03).toFixed(4)}:d=0.03[out]`;

  mkdirSync(dirname(output), {recursive: true});
  const codec = extname(output).toLowerCase() === '.wav' ? ['-c:a', 'pcm_s16le'] : ['-c:a', 'libmp3lame', '-b:a', '192k'];
  runFfmpeg(['-y', '-i', input, '-filter_complex', [...parts, chain].join(';'), '-map', '[out]', ...codec, output]);

  const real = durationSec(output);
  const pauses = cuts.filter((c) => c.kind === 'pausa');
  console.log(`\nTensado: ${input} → ${output}`);
  for (const c of cuts) console.log(`  ${c.kind.padEnd(6)} ${c.at.toFixed(2).padStart(6)} s   ${c.from.toFixed(2)} s → ${c.to.toFixed(2)} s`);
  console.log(`\n  Pausas recortadas: ${pauses.length} (gap ${GAP} s${PARAGRAPH !== GAP ? `, párrafo ${PARAGRAPH} s` : ''}${SPEED !== 1 ? `, velocidad ${SPEED}` : ''})`);
  console.log(`  Duración original: ${total.toFixed(3)} s (${Math.ceil(total * FPS)} frames)`);
  console.log(`  Duración nueva:    ${real.toFixed(3)} s (${Math.ceil(real * FPS)} frames a ${FPS} fps)`);
  console.log(`  Recortado:         ${(total - real).toFixed(2)} s (${(((total - real) / total) * 100).toFixed(0)}%)\n`);
  return {original: total, duration: real, frames: Math.ceil(real * FPS)};
};

tighten();
