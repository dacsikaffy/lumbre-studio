/**
 * ACTUACIÓN EN EL MUNDO 3D (fase A, dic. 2026). Ayudas puras (dependen sólo del tiempo) para escribir planos:
 *
 *   const w = walkPath([[-2, 0, 0], [0, 0, -0.5]], {at: 1.2});      // camina por el suelo desde t = 1.2
 *   actor: {at: w(t).at, facing: w(t).facing, rig: {...w(t).rig, ...}}  // pasos sincronizados con la zancada
 *
 *   sit: ramp(t, [{at: 2, v: 1, dur: 0.8}])          // se sienta (con amago y asentamiento)
 *   kneel: ramp(t, [{at: 4, v: 1}])                   // se arrodilla
 *   ...turnAround(t, 3.2, false)                       // se da la vuelta: {flipHorizontal, squashX}
 *
 * El escenario (Stage3D) orienta a quien camina según la cámara: perfil si cruza el plano, de frente si se acerca.
 */
import type {V3} from './core';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Curva de animador: pequeño amago hacia atrás, el movimiento y un leve pasarse y volver. */
export const actEase = (p: number) => {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  if (p < 0.12) return -0.04 * Math.sin((Math.PI * p) / 0.12);
  const q = (p - 0.12) / 0.88;
  const c = 1.2;
  return 1 + (c + 1) * Math.pow(q - 1, 3) + c * Math.pow(q - 1, 2);
};

export interface RampKey {
  at: number;
  v: number;
  /** Duración de la transición hacia v (s). Por defecto 0.7. */
  dur?: number;
  ease?: (p: number) => number;
}
/** Valor animado: parte de `from` y va pasando por las claves (cada una arranca en `at`). */
export const ramp = (t: number, keys: RampKey[], from = 0) => {
  let v = from;
  for (const k of [...keys].sort((a, b) => a.at - b.at)) {
    if (t < k.at) break;
    const p = clamp01((t - k.at) / (k.dur ?? 0.7));
    v = v + (k.v - v) * (k.ease ?? actEase)(p);
  }
  return v;
};

/** Darse la vuelta en `at` (0.28 s): el cuerpo se estrecha, cambia de lado y vuelve. */
export const turnAround = (t: number, at: number, startFlipped: boolean, dur = 0.28) => {
  const p = clamp01((t - at) / dur);
  const flipped = p >= 0.5 ? !startFlipped : startFlipped;
  const squashX = t < at || p >= 1 ? 1 : Math.max(0.12, Math.abs(Math.cos(p * Math.PI)));
  return {flipHorizontal: flipped, squashX};
};

export interface WalkState {
  at: V3;
  /** Dirección en el suelo hacia la que mira/camina (para orientar el rig según la cámara). */
  facing: V3;
  walking: boolean;
  rig: {posture?: 'walking'; walkPhase?: number};
}

/**
 * Caminar por una polilínea en el suelo a `speed` m/s. La fase del ciclo de andar sale de la distancia recorrida
 * (un ciclo = dos pasos = `stride` metros), así los pies no patinan. Arranca y frena con suavidad.
 */
export const walkPath = (pts: V3[], o: {at: number; speed?: number; stride?: number}) => {
  const speed = o.speed ?? 1.05;
  const stride = o.stride ?? 1.2;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[2] - pts[i][2]));
  const total = seg.reduce((a, b) => a + b, 0);
  const ramp = Math.min(0.35, total / speed / 3); // aceleración / frenada (s)
  const dur = total / speed + ramp;
  const distAt = (t: number) => {
    const x = t - o.at;
    if (x <= 0) return 0;
    if (x >= dur) return total;
    // velocidad trapezoidal: acelera durante `ramp`, frena durante `ramp`
    const vmax = total / (dur - ramp);
    if (x < ramp) return (vmax * x * x) / (2 * ramp);
    if (x > dur - ramp) {
      const y = dur - x;
      return total - (vmax * y * y) / (2 * ramp);
    }
    return (vmax * ramp) / 2 + vmax * (x - ramp);
  };
  const pointAt = (d: number): {p: V3; dir: V3} => {
    let acc = 0;
    for (let i = 0; i < seg.length; i++) {
      if (d <= acc + seg[i] || i === seg.length - 1) {
        const k = seg[i] > 0 ? clamp01((d - acc) / seg[i]) : 0;
        const a = pts[i];
        const b = pts[i + 1];
        const dir: V3 = [b[0] - a[0], 0, b[2] - a[2]];
        return {p: [a[0] + (b[0] - a[0]) * k, 0, a[2] + (b[2] - a[2]) * k], dir};
      }
      acc += seg[i];
    }
    return {p: pts[pts.length - 1], dir: [1, 0, 0]};
  };
  return (t: number): WalkState => {
    const d = distAt(t);
    const {p, dir} = pointAt(d);
    const moving = t > o.at && t < o.at + dur;
    return {at: p, facing: dir, walking: moving, rig: moving ? {posture: 'walking', walkPhase: (d / stride) % 1} : {}};
  };
};
