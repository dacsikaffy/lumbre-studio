/**
 * HauteSaint rig (pass 2): editorial proportions (~9 heads), torso in three-quarter view,
 * hip/shoulder counter-tilt, per-foot floor depth. Plain numbers in, joint positions out,
 * so every pose can be keyed and interpolated later.
 *
 * Coordinates: floor line y = 0 (a foot with z > 0 stands nearer the viewer, lower on screen),
 * up is −y, everyone faces +x. Light comes from the upper right / front.
 */
import {add, dir, dot, len, mul, norm, perp, sub, v, DEG, type V} from './geom';

/** Unit vector toward the key light (upper right). */
export const LIGHT = norm(v(0.8, -0.6));

export type Limb =
  | {a: number; b: number; ku?: number; k?: number}
  /** IK: reach torso-frame point [x across, h above the pelvis]; bend picks the elbow side. */
  | {toT: [number, number]; bend?: 1 | -1; ku?: number; k?: number};

/** a = thigh angle (0 down, +90 forward), b = knee bend, z = floor depth, foot = toe angle (+ = toes down), fl = foot length factor. */
export type Leg = {a: number; b: number; ku?: number; k?: number; z?: number; foot?: number; fl?: number};

export interface Pose {
  lean?: number;
  hipTilt?: number;
  shTilt?: number;
  legL: Leg;
  legR: Leg;
  /** Leg drawn in front (the planted, nearer one). */
  front?: 'L' | 'R';
  armL: Limb;
  armR: Limb;
  /** Pelvis height when seated. */
  seat?: number;
  /** Head tilt, + = chin down. */
  head?: number;
}

export interface Build {
  ankle: number;
  shin: number;
  thigh: number;
  torso: number;
  neck: number;
  head: number;
  upper: number;
  fore: number;
  hipX: [number, number];
  /** Shoulder half-widths [near/left, far/right] — the far half is foreshortened. */
  sh: [number, number];
  waist: [number, number];
  /** Center-front line (shifted toward the facing side in 3/4). */
  front: number;
  legW: [number, number, number];
  armW: [number, number, number];
  foot: number;
}

export const BUILDS: Record<'man' | 'woman', Build> = {
  man: {ankle: 20, shin: 236, thigh: 242, torso: 272, neck: 22, head: 1.0, upper: 168, fore: 152, hipX: [-22, 20], sh: [88, 70], waist: [56, 44], front: 16, legW: [28, 21, 15], armW: [22, 19, 16], foot: 80},
  woman: {ankle: 36, shin: 228, thigh: 234, torso: 240, neck: 30, head: 0.92, upper: 150, fore: 138, hipX: [-18, 16], sh: [70, 54], waist: [42, 33], front: 14, legW: [24, 14, 8], armW: [18, 15, 12], foot: 66},
};

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export interface Chain {
  root: V;
  mid: V;
  end: V;
  a: number;
  b: number;
}
const chain = (root: V, a: number, b: number, l1: number, l2: number): Chain => {
  const mid = add(root, mul(dir(a), l1));
  return {root, mid, end: add(mid, mul(dir(a + b), l2)), a, b};
};
const ik = (root: V, target: V, l1: number, l2: number, bend: number) => {
  const t = sub(target, root);
  const d = clamp(len(t), Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const base = Math.atan2(t.x, t.y) / DEG;
  const phi = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) / DEG;
  const a = base + bend * phi;
  const E = add(root, mul(dir(a), l1));
  const w = sub(add(root, mul(norm(t), d)), E);
  return {a, b: Math.atan2(w.x, w.y) / DEG - a};
};
const shift = (c: Chain, dy: number): Chain => ({...c, root: add(c.root, v(0, dy)), mid: add(c.mid, v(0, dy)), end: add(c.end, v(0, dy))});

export const solve = (B: Build, p: Pose) => {
  const lean = p.lean ?? 0;
  const hipTilt = p.hipTilt ?? 0;
  const shTilt = p.shTilt ?? 0;
  const u = dir(180 - lean);
  const r = v(Math.cos(lean * DEG), Math.sin(lean * DEG));
  /** Torso frame: x across the body, h up from the pelvis; shoulders and hips counter-tilt. */
  const frame = (Pc: V) => (x: number, h: number) => {
    const ts = Math.sin(shTilt * DEG) * clamp((h - 120) / (B.torso - 120), 0, 1);
    const th = Math.sin(hipTilt * DEG) * clamp((80 - h) / 80, 0, 1);
    return add(Pc, add(mul(r, x), mul(u, h - x * (ts + th))));
  };
  const T0 = frame(v(0, 0));
  const legRel = (L: Leg, hx: number) => chain(T0(hx, 0), L.a, L.b, B.thigh * (L.ku ?? 1), B.shin * (L.k ?? 1));
  const lRel = legRel(p.legL, B.hipX[0]);
  const rRel = legRel(p.legR, B.hipX[1]);
  const zL = p.legL.z ?? 0;
  const zR = p.legR.z ?? 0;
  const py = p.seat != null ? -p.seat : Math.min(zL - B.ankle - lRel.end.y, zR - B.ankle - rRel.end.y);
  const legL = {...shift(lRel, py), z: zL, foot: p.legL.foot ?? 0, fl: p.legL.fl ?? 1};
  const legR = {...shift(rRel, py), z: zR, foot: p.legR.foot ?? 0, fl: p.legR.fl ?? 1};
  const Pc = v(0, py);
  const T = frame(Pc);
  const SL = T(-B.sh[0] + 28, B.torso - 30);
  const SR = T(B.sh[1] - 22, B.torso - 30);
  const arm = (S: V, L: Limb): Chain => {
    const l1 = B.upper * (L.ku ?? 1);
    const l2 = B.fore * (L.k ?? 1);
    if ('toT' in L) {
      const s = ik(S, T(L.toT[0], L.toT[1]), l1, l2, L.bend ?? 1);
      return chain(S, s.a, s.b, l1, l2);
    }
    return chain(S, L.a, L.b, l1, l2);
  };
  const neckBase = T(B.front * 0.5, B.torso + 4);
  const headC = add(add(neckBase, mul(dir(180 - lean - 2), B.neck + 48 * B.head)), v(4 * B.head, 0));
  return {
    B,
    lean,
    u,
    r,
    Pc,
    T,
    legL,
    legR,
    armL: arm(SL, p.armL),
    armR: arm(SR, p.armR),
    front: p.front ?? 'R',
    neckBase,
    headC,
    headTilt: (p.head ?? 0) + lean * 0.5,
    /** Floor line under the body (average of both feet). */
    floor: (zL + zR) / 2,
  };
};
export type Rig = ReturnType<typeof solve>;
export type LegChain = Rig['legL'];

/**
 * Hard shadow facets for a limb: for each bone, the half facing away from the light
 * (overshooting outward; clip to the limb outline).
 */
export const shadeFacets = (pts: V[], w: number[], keep = 0.12): V[][] => {
  const out: V[][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    const n = perp(norm(sub(q, p)));
    const s = dot(n, LIGHT) < 0 ? 1 : -1;
    out.push([add(p, mul(n, s * w[i] * 1.8)), add(q, mul(n, s * w[i + 1] * 1.8)), sub(q, mul(n, s * w[i + 1] * keep)), sub(p, mul(n, s * w[i] * keep))]);
  }
  return out;
};
