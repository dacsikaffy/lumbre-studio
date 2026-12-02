/**
 * PRIMER SEGUNDO (dic. 2026): en «Lo que Dios vio» se fue ~70 % de la gente en el segundo 1 (TikTok).
 * Mide lo que ve alguien al llegar, comparado con el resto del mismo video:
 *   · nitidez del frame 0 (varianza del laplaciano), relativa a la mediana del video → "¿empieza borroso?"
 *   · movimiento en el primer segundo (diferencia media de luminancia 0 → 0.5 s → 1 s)
 *   · brillo y contraste del frame 0 → "¿empieza oscuro y plano?"
 * Devuelve números y avisos; qa.mjs los imprime.
 */
import {execFileSync} from 'node:child_process';
import {ffmpegPath} from './ffmpeg.mjs';

const W = 270;
const H = 480;

/** Un frame en escala de grises (W×H) en el segundo `t`. */
const grayAt = (video, t) => {
  const buf = execFileSync(ffmpegPath(), ['-v', 'error', '-ss', t.toFixed(3), '-i', video, '-frames:v', '1', '-vf', `scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], {maxBuffer: 1 << 24});
  return new Uint8Array(buf.buffer, buf.byteOffset, W * H);
};

const sharpness = (g) => {
  let s = 0;
  let s2 = 0;
  let n = 0;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - W] - g[i + W];
      s += l;
      s2 += l * l;
      n++;
    }
  const m = s / n;
  return s2 / n - m * m;
};
const stats = (g) => {
  let s = 0;
  let s2 = 0;
  for (const v of g) {
    s += v;
    s2 += v * v;
  }
  const m = s / g.length;
  return {mean: m, std: Math.sqrt(s2 / g.length - m * m)};
};
const diff = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
};
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

export const openingStats = (video, duration) => {
  const f0 = grayAt(video, 0);
  const f05 = grayAt(video, 0.5);
  const f1 = grayAt(video, 1.0);
  const later = [0.2, 0.35, 0.5, 0.65, 0.8].map((k) => grayAt(video, duration * k));
  const sharp0 = sharpness(f0);
  const sharpRef = median(later.map(sharpness));
  const st = stats(f0);
  const motion = (diff(f0, f05) + diff(f05, f1)) / 2;
  const motionRef = median(later.slice(0, -1).map((g, i) => diff(g, later[i + 1]))) || 1;
  return {
    sharpRatio: sharp0 / (sharpRef || 1),
    motion,
    brightness: st.mean / 255,
    contrast: st.std / 255,
    motionRef,
  };
};

/** Umbrales (calibrados con «Lo que Dios vio», que perdió el 70 % en el segundo 1). */
export const OPENING_LIMITS = {sharpRatio: 0.7, motionRatio: 0.5, brightness: 0.28, contrast: 0.16};

export const openingWarnings = (s) => {
  const w = [];
  if (s.sharpRatio < OPENING_LIMITS.sharpRatio) w.push(`frame 0 borroso (${Math.round(s.sharpRatio * 100)} % de la nitidez del resto)`);
  if (s.motion / s.motionRef < OPENING_LIMITS.motionRatio) w.push(`poco movimiento en el 1.er segundo (${Math.round((s.motion / s.motionRef) * 100)} % del resto del video; mínimo ${Math.round(OPENING_LIMITS.motionRatio * 100)} %)`);
  if (s.brightness < OPENING_LIMITS.brightness) w.push(`frame 0 oscuro (brillo ${Math.round(s.brightness * 100)} %)`);
  if (s.contrast < OPENING_LIMITS.contrast) w.push(`frame 0 plano (contraste ${Math.round(s.contrast * 100)} %)`);
  return w;
};
