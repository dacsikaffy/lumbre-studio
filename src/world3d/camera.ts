/**
 * CÁMARA 3D — fase 1 (dic. 2026). Un recorrido de cámara es una cadena de movimientos: cada uno empieza
 * exactamente donde terminó el anterior, así la cámara nunca salta.
 *
 *   const path = new CamPath({pos: [0, 1.5, 5], target: [0, 1, 0], fov: 40})
 *     .pushIn(2.4, {to: {pos: [...], target: [...]}})         // lento → rápido (como las referencias)
 *     .orbit(3.5, {center: [0, 1, 0], degrees: 70})           // media vuelta alrededor de alguien
 *     .crane(2.5, {up: 1.2, back: 1.5})                       // grúa hacia arriba y atrás
 *     .whip(0.35, {degrees: 80})                              // latigazo (con desenfoque de movimiento)
 *     .tiltReveal(2.2, {to: [0, 1.2, 0]})                     // de arriba a abajo (o al revés) hasta el sujeto
 *     .flyThrough(3, {points: [[...], [...]], lookAhead: 0.15})
 *   path.at(t) → {pos, target, fov, focus, aperture, iris}
 *
 * Además de la posición: `focus` (distancia en m) + `aperture` (px de desenfoque) para el cambio de foco,
 * e `iris` (0..1) para el viñeteado circular de los planos subjetivos (POV) — referencia B 0:12.
 */
import type {V3} from './core';

export interface CamState {
  pos: V3;
  target: V3;
  fov: number;
  /** Distancia de enfoque (m). Sin valor: todo enfocado. */
  focus?: number;
  /** Fuerza del desenfoque fuera de foco (px a 1 dioptría). */
  aperture?: number;
  /** 0 = sin viñeta; 1 = iris cerrado. */
  iris?: number;
}

export type Ease = (t: number) => number;
export const E = {
  linear: ((t) => t) as Ease,
  inOut: ((t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)) as Ease,
  out: ((t) => 1 - Math.pow(1 - t, 3)) as Ease,
  in: ((t) => t * t * t) as Ease,
  /** Empuje de las referencias: arranca lento y acelera al final. */
  slowFast: ((t) => (t < 0.6 ? 0.3 * (t / 0.6) : 0.3 + 0.7 * Math.pow((t - 0.6) / 0.4, 2.2))) as Ease,
  /** Latigazo: casi todo el giro en el centro del tramo. */
  whip: ((t) => 0.5 - 0.5 * Math.cos(Math.PI * Math.pow(t, 1.15))) as Ease,
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const lerpOpt = (a: number | undefined, b: number | undefined, k: number) => (a === undefined && b === undefined ? undefined : lerp(a ?? b ?? 0, b ?? a ?? 0, k));

export const blendCam = (a: CamState, b: CamState, k: number): CamState => ({
  pos: lerpV(a.pos, b.pos, k),
  target: lerpV(a.target, b.target, k),
  fov: lerp(a.fov, b.fov, k),
  focus: lerpOpt(a.focus, b.focus, k),
  aperture: lerpOpt(a.aperture, b.aperture, k),
  iris: lerpOpt(a.iris, b.iris, k),
});

/** Catmull-Rom centrípeto simple por puntos. */
const catmull = (pts: V3[], u: number): V3 => {
  const n = pts.length - 1;
  const x = Math.min(n - 1e-6, Math.max(0, u * n));
  const i = Math.floor(x);
  const t = x - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(n, i + 2)];
  const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), f(p0[2], p1[2], p2[2], p3[2])];
};

/** Gira `p` alrededor del eje vertical que pasa por `c`. */
const yaw = (p: V3, c: V3, deg: number): V3 => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dz = p[2] - c[2];
  return [c[0] + dx * Math.cos(a) + dz * Math.sin(a), p[1], c[2] - dx * Math.sin(a) + dz * Math.cos(a)];
};

interface Segment {
  t0: number;
  t1: number;
  at: (u: number) => CamState;
  label?: string;
}

export class CamPath {
  private segs: Segment[] = [];
  /** Pistas independientes del movimiento: foco, apertura e iris (cambio de foco mientras la cámara orbita). */
  private tracks: Record<'focus' | 'aperture' | 'iris', {t0: number; t1: number; from?: number; to: number}[]> = {focus: [], aperture: [], iris: []};
  private t = 0;
  private end: CamState;
  constructor(
    start: CamState,
    private handheldAmp = 1,
  ) {
    this.end = start;
  }
  private add(dur: number, at: (u: number) => CamState, label?: string) {
    const t0 = this.t;
    this.segs.push({t0, t1: t0 + dur, at, label});
    this.t += dur;
    this.end = at(1);
    return this;
  }
  get duration() {
    return this.t;
  }
  get state() {
    return this.end;
  }
  /** Etiqueta del movimiento en el segundo t (para la bobina de demostración). */
  labelAt(t: number) {
    return this.segs.find((s) => t >= s.t0 && t < s.t1)?.label ?? this.segs[this.segs.length - 1]?.label;
  }
  /** Ir a otro encuadre (curva a elegir). */
  move(dur: number, to: Partial<CamState>, ease: Ease = E.inOut, label?: string) {
    const a = this.end;
    const b = {...a, ...to};
    return this.add(dur, (u) => blendCam(a, b, ease(u)), label);
  }
  /** Empuje lento → rápido hacia un encuadre (B 0:00–0:02). */
  pushIn(dur: number, o: {to: Partial<CamState>; ease?: Ease}, label = 'Empuje lento → rápido') {
    return this.move(dur, o.to, o.ease ?? E.slowFast, label);
  }
  /** Órbita alrededor de `center` (grados, + = antihorario visto desde arriba). Mantiene distancia y altura. */
  orbit(dur: number, o: {center: V3; degrees: number; rise?: number; dolly?: number; fov?: number; ease?: Ease; target?: V3}, label = 'Órbita') {
    const a = this.end;
    const tgt0 = a.target;
    const tgt1 = o.target ?? o.center;
    return this.add(
      dur,
      (u) => {
        const k = (o.ease ?? E.inOut)(u);
        let p = yaw(a.pos, o.center, o.degrees * k);
        const d = sub(p, o.center);
        const flat = Math.hypot(d[0], d[2]) || 1;
        const r = flat + (o.dolly ?? 0) * k;
        p = [o.center[0] + (d[0] / flat) * r, a.pos[1] + (o.rise ?? 0) * k, o.center[2] + (d[2] / flat) * r];
        return {...a, pos: p, target: lerpV(tgt0, tgt1, Math.min(1, k * 1.6)), fov: lerp(a.fov, o.fov ?? a.fov, k)};
      },
      label,
    );
  }
  /** Grúa: sube y se aleja mirando al mismo sitio (revelación amplia). */
  crane(dur: number, o: {up: number; back: number; fov?: number; target?: V3; ease?: Ease}, label = 'Grúa arriba y atrás') {
    const a = this.end;
    const dir = sub(a.pos, a.target);
    const flat: V3 = [dir[0], 0, dir[2]];
    const fl = len(flat) || 1;
    const to: CamState = {...a, pos: add(add(a.pos, scale(flat, o.back / fl)), [0, o.up, 0]), target: o.target ?? a.target, fov: o.fov ?? a.fov};
    return this.add(dur, (u) => blendCam(a, to, (o.ease ?? E.out)(u)), label);
  }
  /** Inclinación (tilt) que revela: la cámara casi no se mueve, el objetivo baja o sube hasta el sujeto. */
  tiltReveal(dur: number, o: {to: V3; drift?: V3; fov?: number; ease?: Ease}, label = 'Tilt que revela') {
    const a = this.end;
    const to: CamState = {...a, pos: add(a.pos, o.drift ?? [0, 0, 0]), target: o.to, fov: o.fov ?? a.fov};
    return this.add(dur, (u) => blendCam(a, to, (o.ease ?? E.inOut)(u)), label);
  }
  /** Latigazo: giro rapidísimo del objetivo (paneo) con desenfoque; termina mirando `to` o girando `degrees`. */
  whip(dur: number, o: {degrees?: number; to?: Partial<CamState>}, label = 'Latigazo') {
    const a = this.end;
    const b: CamState = o.to ? {...a, ...o.to} : {...a, target: yaw(a.target, a.pos, o.degrees ?? 90)};
    return this.add(
      dur,
      (u) => {
        const k = E.whip(u);
        // el objetivo gira alrededor de la cámara (paneo), no en línea recta
        const da = sub(a.target, a.pos);
        const db = sub(b.target, b.pos);
        const angA = Math.atan2(da[0], -da[2]);
        let angB = Math.atan2(db[0], -db[2]);
        while (angB - angA > Math.PI) angB -= 2 * Math.PI;
        while (angB - angA < -Math.PI) angB += 2 * Math.PI;
        const ang = lerp(angA, angB, k);
        const pos = lerpV(a.pos, b.pos, k);
        const flat = lerp(Math.hypot(da[0], da[2]), Math.hypot(db[0], db[2]), k);
        const target: V3 = [pos[0] + Math.sin(ang) * flat, lerp(a.target[1], b.target[1], k), pos[2] - Math.cos(ang) * flat];
        return {...blendCam(a, b, k), pos, target};
      },
      label,
    );
  }
  /** Vuelo por una curva de puntos (fly-through / fly-over); la cámara mira hacia delante o a `lookAt`. */
  flyThrough(dur: number, o: {points: V3[]; lookAt?: V3; lookAhead?: number; fov?: number; ease?: Ease}, label = 'Vuelo a través') {
    const a = this.end;
    const pts = [a.pos, ...o.points];
    return this.add(
      dur,
      (u) => {
        const k = (o.ease ?? E.inOut)(u);
        const pos = catmull(pts, k);
        const ahead = catmull(pts, Math.min(1, k + (o.lookAhead ?? 0.12)));
        let fwd = sub(ahead, pos);
        if (len(fwd) < 1e-3) fwd = sub(a.target, a.pos);
        const lookT: V3 = o.lookAt ?? add(pos, scale(fwd, 2 / (len(fwd) || 1)));
        // al empezar mira a donde miraba; se suelta hacia delante en el primer 25 %
        const target = lerpV(a.target, lookT, Math.min(1, k * 4));
        return {...a, pos, target, fov: lerp(a.fov, o.fov ?? a.fov, k)};
      },
      label,
    );
  }
  /** Mantener con deriva lenta (nunca quieto del todo). */
  hold(dur: number, o: {drift?: V3; label?: string} = {}) {
    const a = this.end;
    const to: CamState = {...a, pos: add(a.pos, o.drift ?? [0.15, 0.03, -0.1])};
    return this.add(dur, (u) => blendCam(a, to, E.inOut(u)), o.label ?? 'Deriva');
  }
  /**
   * Cambio de foco/apertura/iris en [at, at + dur] (segundos absolutos), independiente del movimiento.
   * Ej.: path.rack(4.2, 0.6, {focus: 2.1}) — el foco pasa de ella a él mientras la cámara sigue orbitando.
   */
  rack(at: number, dur: number, v: Partial<Record<'focus' | 'aperture' | 'iris', number>>) {
    for (const k of Object.keys(v) as ('focus' | 'aperture' | 'iris')[]) this.tracks[k].push({t0: at, t1: at + dur, to: v[k]!});
    return this;
  }
  /** Corte seco a otro encuadre (sin movimiento intermedio). */
  cut(to: CamState) {
    this.segs.push({t0: this.t, t1: this.t, at: () => to});
    this.end = to;
    return this;
  }

  at(t: number): CamState {
    let s = this.segs[0];
    for (const g of this.segs) {
      if (t >= g.t0) s = g;
    }
    const u = s.t1 > s.t0 ? Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))) : 1;
    const c = {...s.at(u)};
    for (const k of ['focus', 'aperture', 'iris'] as const) {
      let v: number | undefined;
      for (const key of [...this.tracks[k]].sort((x, y) => x.t0 - y.t0)) {
        if (t < key.t0) break;
        const from = v ?? c[k] ?? key.to;
        v = t >= key.t1 ? key.to : lerp(from, key.to, E.inOut((t - key.t0) / Math.max(1e-6, key.t1 - key.t0)));
      }
      if (v !== undefined) c[k] = v;
    }
    const h = this.handheldAmp;
    return {
      ...c,
      pos: [c.pos[0] + h * 0.018 * Math.sin(t * 1.9), c.pos[1] + h * 0.014 * Math.sin(t * 2.3 + 1), c.pos[2] + h * 0.01 * Math.sin(t * 1.3 + 2)],
      target: [c.target[0] + h * 0.012 * Math.sin(t * 1.4 + 2), c.target[1] + h * 0.01 * Math.sin(t * 1.7), c.target[2]],
    };
  }
}
