import {Easing, interpolate, random, spring} from 'remotion';
import {SPRING_ELASTIC} from './theme';

export type Point = {x: number; y: number};
type SpringConfig = {damping: number; stiffness: number; mass: number};

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerpPoint = (a: Point, b: Point, t: number): Point => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t)});
export const frac = (v: number): number => v - Math.floor(v);

export const easeInOut = Easing.inOut(Easing.cubic);
export const easeOut = Easing.out(Easing.cubic);

/** Spring desde `delay` frames. Devuelve 0 antes de empezar. */
export const springAt = (
  frame: number,
  fps: number,
  delay = 0,
  config: SpringConfig = SPRING_ELASTIC,
  durationInFrames?: number,
): number => spring({frame: frame - delay, fps, config, durationInFrames});

/** Interpolación 0→1 con clamp. Seguro aunque end <= start. */
export const progress = (
  frame: number,
  start: number,
  end: number,
  easing: (t: number) => number = easeInOut,
): number => {
  if (end <= start) return frame >= start ? 1 : 0;
  return interpolate(frame, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
};

/** Mapeo lineal con clamp. */
export const lin = (v: number, inA: number, inB: number, outA: number, outB: number): number =>
  lerp(outA, outB, inB === inA ? (v >= inB ? 1 : 0) : clamp01((v - inA) / (inB - inA)));

/** Aleatorio determinista 0..1 (mismo seed = mismo valor en todos los renders). */
export const rand = (seed: string | number): number => random(seed);
export const randRange = (seed: string | number, min: number, max: number): number => min + random(seed) * (max - min);

/** Decaimiento exponencial para impactos (0 antes del evento). */
export const decay = (age: number, tau: number): number => (age < 0 ? 0 : Math.exp(-age / tau));

export const bezier2 = (a: Point, b: Point, c: Point, t: number): Point => {
  const u = 1 - t;
  return {x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y};
};

export const bezier3 = (a: Point, b: Point, c: Point, d: Point, t: number): Point => {
  const u = 1 - t;
  const w0 = u * u * u,
    w1 = 3 * u * u * t,
    w2 = 3 * u * t * t,
    w3 = t * t * t;
  return {x: w0 * a.x + w1 * b.x + w2 * c.x + w3 * d.x, y: w0 * a.y + w1 * b.y + w2 * c.y + w3 * d.y};
};

/** Rotación de un punto alrededor de (cx, cy) con la convención de SVG (grados, horario). */
export const rotatePoint = (px: number, py: number, cx: number, cy: number, deg: number): Point => {
  const a = (deg * Math.PI) / 180;
  const dx = px - cx,
    dy = py - cy;
  return {x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a)};
};

/**
 * RELOJ DE LOOP.
 * Ajusta un período base para que quepa un número ENTERO de ciclos en `loopTotal`.
 * Todo lo periódico (lluvia, relámpagos, respiración, ondas) usa este reloj con el
 * frame GLOBAL, así el frame `loopTotal` es idéntico al frame 0 por construcción.
 */
export const loopCycle = (globalFrame: number, loopTotal: number, basePeriodFrames: number, offset = 0) => {
  const cycles = Math.max(1, Math.round(loopTotal / Math.max(1, basePeriodFrames)));
  const period = loopTotal / cycles;
  const raw = globalFrame / period + offset;
  const index = ((Math.floor(raw) % cycles) + cycles) % cycles;
  return {phase: frac(raw), index, period, cycles};
};

export const loopPhase = (globalFrame: number, loopTotal: number, basePeriodFrames: number, offset = 0): number =>
  loopCycle(globalFrame, loopTotal, basePeriodFrames, offset).phase;

/**
 * Mezcla profunda de props (números interpolados, objetos recursivos, resto conmuta en t = 0.5).
 * La usa el puente de loop para "morphear" la escena final hacia la escena inicial.
 */
export function blendDeep<T>(a: T, b: T, t: number): T {
  if (typeof a === 'number' && typeof b === 'number') return (a + (b - a) * t) as unknown as T;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return t < 0.5 ? a : b;
    return a.map((v, i) => blendDeep(v, b[i], t)) as unknown as T;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const A = a as Record<string, unknown>;
    const B = b as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    new Set([...Object.keys(A), ...Object.keys(B)]).forEach((k) => {
      out[k] = A[k] === undefined ? B[k] : B[k] === undefined ? A[k] : blendDeep(A[k], B[k], t);
    });
    return out as T;
  }
  return t < 0.5 ? a : b;
}

export const deepEqual = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
