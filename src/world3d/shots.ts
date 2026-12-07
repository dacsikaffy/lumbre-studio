/**
 * PRESETS DE PLANO (fase B, dic. 2026): encuadres que se calculan solos a partir de dónde están los personajes.
 * Devuelven un CamPath ya con un movimiento suave (la imagen nunca se queda quieta), que se puede seguir encadenando.
 *
 *   wide(center)                     plano general de situación
 *   twoShot(a, b)                    los dos, de cintura para arriba
 *   ots(over, on)                    sobre el hombro de `over`, mirando a `on` (foco en `on`)
 *   closeUp(a)                       primer plano de la cara
 *   lowAngle(a) / highAngle(a)       contrapicado (fuerza, esperanza) / picado (pequeñez, soledad)
 *
 * `a`, `b` = posición de los pies en el mundo; `h` = altura del personaje (m). Vertical 9:16 → fov ~38–46.
 */
import {CamPath, E, type CamState} from './camera';
import type {V3} from './core';

const headY = (feet: V3, h = 1.7) => feet[1] + h * 0.86;
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const toward = (from: V3, to: V3, d: number): V3 => {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const l = Math.hypot(dx, dz) || 1;
  return [from[0] + (dx / l) * d, from[1], from[2] + (dz / l) * d];
};

/** Un plano con su movimiento: encuadre de partida + deriva lenta durante `dur`. */
const withDrift = (start: CamState, dur: number, drift: V3, label: string, zoom = 0.94) =>
  new CamPath(start).move(dur, {pos: [start.pos[0] + drift[0], start.pos[1] + drift[1], start.pos[2] + drift[2]], fov: start.fov * zoom}, E.inOut, label);

/** Cámara al frente de un punto (+z es "hacia el público" en nuestros sets). */
const front = (target: V3, dist: number, height: number, side = 0): V3 => [target[0] + side, height, target[2] + dist];

export const wide = (center: V3, dur: number, o: {dist?: number; side?: number} = {}) =>
  withDrift({pos: front(center, o.dist ?? 5.2, 1.7, o.side ?? 0.3), target: [center[0], 1.0, center[2] - 0.4], fov: 46}, dur, [0.35, 0, -0.4], 'Plano general');

export const twoShot = (a: V3, b: V3, dur: number, o: {h?: number; dist?: number} = {}) => {
  const m = mid(a, b);
  const sep = Math.hypot(a[0] - b[0], a[2] - b[2]);
  const dist = o.dist ?? Math.max(2.2, sep * 1.9 + 1.2);
  return withDrift({pos: front(m, dist, 1.45, 0.15), target: [m[0], headY(m, o.h) - 0.35, m[2]], fov: 40}, dur, [-0.2, 0.02, -0.25], 'Plano a dos');
};

/** Sobre el hombro de `over` mirando a `on`: la cámara detrás y a un lado de `over`, foco en la cara de `on`. */
export const ots = (over: V3, on: V3, dur: number, o: {h?: number; side?: 1 | -1} = {}) => {
  // eje entre los dos y su perpendicular en el suelo; por defecto la perpendicular que mira al público (+z)
  const dx = on[0] - over[0];
  const dz = on[2] - over[2];
  const l = Math.hypot(dx, dz) || 1;
  let px = -dz / l;
  let pz = dx / l;
  if (pz < 0 || (o.side ?? 1) < 0) {
    px = -px;
    pz = -pz;
  }
  // detrás de `over` y abierto hacia el público: su hombro en primer término (a un lado), la cara de `on` libre
  const back = toward(over, on, -1.1);
  const pos: V3 = [back[0] + px * 0.85, headY(over, o.h) - 0.05, back[2] + pz * 0.85];
  const target: V3 = [on[0], headY(on, o.h) - 0.1, on[2]];
  const focus = Math.hypot(target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]);
  return withDrift({pos, target, fov: 40, focus, aperture: 6}, dur, [px * 0.12, 0, pz * 0.12 - 0.1], 'Sobre el hombro');
};

export const closeUp = (a: V3, dur: number, o: {h?: number; side?: number} = {}) => {
  const hy = headY(a, o.h);
  return withDrift({pos: [a[0] + (o.side ?? 0.18), hy + 0.02, a[2] + 1.55], target: [a[0], hy - 0.08, a[2]], fov: 37, focus: 1.55, aperture: 7}, dur, [0, 0, -0.2], 'Primer plano', 0.96);
};

export const lowAngle = (a: V3, dur: number, o: {h?: number} = {}) =>
  withDrift({pos: [a[0] + 0.3, 0.35, a[2] + 2.0], target: [a[0], headY(a, o.h) - 0.15, a[2]], fov: 48}, dur, [0.1, 0.08, -0.25], 'Contrapicado');

export const highAngle = (a: V3, dur: number, o: {h?: number} = {}) =>
  withDrift({pos: [a[0] + 0.4, 3.4, a[2] + 2.2], target: [a[0], 0.7, a[2]], fov: 46}, dur, [0, 0.25, 0.35], 'Picado');

/**
 * APERTURA EN FRÍO (dic. 2026): el primer plano de un video. En «Lo que Dios vio» se fue ~70 % de la gente en el
 * segundo 1: el frame 0 era un plano general oscuro, con el set desenfocado, el personaje pequeño y la cámara
 * arrancando desde parada. Este preset hace lo contrario:
 *   · la cara llena el cuadro (primer plano), nítida: sin profundidad de campo en el primer segundo
 *   · la cámara YA se mueve en el frame 0 (arranque rápido que frena: E.out), con un arco lateral
 *   · `punch` (s, opcional): corte seco a un encuadre más cerrado → un cambio visible antes del segundo 1
 * Después sigue con una deriva lenta hasta `dur`. Ponle a la cara un cambio (expresión, lágrima, vibración del
 * móvil) en los primeros 0.5 s, y `hit: true` en el plano para el golpe de sonido en el frame 0.
 */
export const coldOpen = (a: V3, dur: number, o: {h?: number; side?: 1 | -1; punch?: number; dist?: number; dir?: [number, number]} = {}) => {
  const hy = headY(a, o.h);
  const sd = o.side ?? 1;
  const d = o.dist ?? 1.45;
  // `dir` = dirección (x, z) desde el personaje hacia la cámara (por defecto +z, hacia el público)
  const dl = Math.hypot(o.dir?.[0] ?? 0, o.dir?.[1] ?? 1) || 1;
  const fx = (o.dir?.[0] ?? 0) / dl;
  const fz = (o.dir?.[1] ?? 1) / dl;
  const P = (side: number, dist: number, y: number): V3 => [a[0] + fx * dist + fz * side, y, a[2] + fz * dist - fx * side];
  const target: V3 = [a[0], hy - 0.08, a[2]];
  const start: CamState = {pos: P(sd * 0.55, d + 0.35, hy - 0.05), target, fov: 38, aperture: 0};
  const settle: CamState = {pos: P(sd * 0.15, d, hy - 0.1), target, fov: 34, aperture: 0};
  const path = new CamPath(start);
  const fast = Math.min(0.9, dur * 0.4);
  if (o.punch !== undefined && o.punch < dur - 0.3) {
    const p1 = Math.min(o.punch, fast);
    path.move(p1, settle, E.out, 'Apertura en frío');
    // corte seco más cerrado (y un poco más bajo): el ojo registra un cambio antes del segundo 1
    // se cierra con el objetivo, no acercándose: por debajo de ~1.2 m el personaje plano se desvanece
    const tight: CamState = {pos: P(-sd * 0.12, d, hy - 0.14), target: [a[0], hy - 0.02, a[2]], fov: 28, aperture: 0};
    path.cut(tight);
    const tp = P(-sd * 0.24, d - 0.05, hy - 0.11);
    path.move(dur - p1, {pos: tp, fov: 26}, E.inOut, 'Punch-in');
  } else {
    path.move(fast, settle, E.out, 'Apertura en frío');
    path.move(dur - fast, {pos: P(0, d - 0.25, hy - 0.08), fov: 31}, E.inOut);
  }
  return path;
};
