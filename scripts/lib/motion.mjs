/**
 * PERFIL DE CAMBIO VISUAL de un video renderizado (lo que Claude no puede ver, medido).
 * Muestrea a 10 fps en 108×192 gris y compara cada muestra con la de 0.5 s antes, SIN la franja de
 * subtítulos (y 1040–1460 en 1920, layout 'center') ni la franja de arriba (versículo / HUD): los
 * subtítulos cambian siempre, lo que interesa es si la IMAGEN cambia.
 *
 *   change[i] = diferencia media (0–255) entre la muestra i y la i-5, solo zona de imagen
 *   "momento" = change ≥ BEAT (algo se nota: pose, prop, luz, corte, punch)
 *   tramo muerto = más de MAX_GAP s seguidos sin ningún momento
 */
import {spawnSync} from 'node:child_process';
import {ffmpegPath} from './ffmpeg.mjs';

export const SAMPLE_FPS = 10;
const W = 108;
const H = 192;
/** Umbral de "algo cambió" (calibrado con los videos de nov-2026; ver docs/NEW_VIDEO.md). */
export const BEAT = Number(process.env.MOTION_BEAT ?? 8);
export const MAX_GAP = Number(process.env.MOTION_MAX_GAP ?? 2);

const masked = (y) => y < 22 || (y >= 104 && y < 152); // arriba (versículo/HUD) y subtítulos

export const motionProfile = (video) => {
  const r = spawnSync(ffmpegPath(), ['-v', 'error', '-i', video, '-vf', `fps=${SAMPLE_FPS},scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], {maxBuffer: 1 << 30});
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr?.toString().slice(0, 300)}`);
  const buf = r.stdout;
  const n = Math.floor(buf.length / (W * H));
  const lag = SAMPLE_FPS / 2;
  const change = new Array(n).fill(0);
  for (let i = lag; i < n; i++) {
    let sum = 0;
    let px = 0;
    const a = i * W * H;
    const b = (i - lag) * W * H;
    for (let y = 0; y < H; y++) {
      if (masked(y)) continue;
      for (let x = 0; x < W; x++) {
        sum += Math.abs(buf[a + y * W + x] - buf[b + y * W + x]);
        px++;
      }
    }
    change[i] = sum / px;
  }
  return change;
};

/** Tramos sin cambio visible (> maxGap s). Ignora el último segundo (loop). */
export const deadStretches = (change, {beat = BEAT, maxGap = MAX_GAP} = {}) => {
  const out = [];
  let last = 0;
  const n = change.length;
  for (let i = 0; i <= n; i++) {
    if (i === n || change[i] >= beat) {
      const gap = (i - last) / SAMPLE_FPS;
      if (gap > maxGap) out.push({from: last / SAMPLE_FPS, to: i / SAMPLE_FPS, seconds: gap});
      last = i;
    }
  }
  return out;
};

/** Resumen: % del tiempo en tramos muertos y segundos entre momentos (mediana). */
export const motionSummary = (change, opts) => {
  const dead = deadStretches(change, opts);
  const total = change.length / SAMPLE_FPS;
  const deadSec = dead.reduce((s, d) => s + d.seconds, 0);
  return {total, dead, deadPct: (100 * deadSec) / total};
};
