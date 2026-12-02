/**
 * HauteSaint motion library: everything a scene needs to move the pass-2 rig.
 *
 * - `toFK` / `lerpPose` / `poseAt`: any two poses blend continuously (arms resolved to joint angles,
 *   pelvis height made explicit), keyed on frames with slow cinematic easing.
 * - `walk`: procedural profile walk with planted feet (heel strike → flat → toe roll → swing),
 *   so a figure translated at `walkSpeed` never slides.
 * - `breathe`: a barely-there idle so a held figure is never a frozen cut-out.
 *
 * Movement rule (STYLE_GUIDE §5): heavy, deliberate, unhurried. Nothing here bounces.
 */
import {solve, type Build, type Leg, type Limb, type Pose} from './rig';
import {DEG, type V} from './geom';

/* ───────────── easing ───────────── */

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Slow in, slow out (cubic). The default for every gesture. */
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** Very soft (sine) in-out, for camera drift and long holds. */
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));
/** Decelerate only: a move that lands and settles. */
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);
/** 0 → 1 → 0 bump over [a, b] with soft shoulders. */
export const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * ((t - a) / (b - a))));

/* ───────────── pose blending ───────────── */

const LEG0: Required<Leg> = {a: 0, b: 0, ku: 1, k: 1, z: 0, foot: 0, fl: 1};
const legFull = (l: Leg): Required<Leg> => ({...LEG0, ...l});
type FKLimb = {a: number; b: number; ku?: number; k?: number};

/** Arms as joint angles and the pelvis height explicit, so the pose blends with any other. */
export const toFK = (B: Build, p: Pose): Pose => {
  const R = solve(B, p);
  const fk = (L: Limb, C: {a: number; b: number}): FKLimb => ({a: C.a, b: C.b, ku: L.ku ?? 1, k: L.k ?? 1});
  return {...p, armL: fk(p.armL, R.armL), armR: fk(p.armR, R.armR), seat: p.seat ?? -R.Pc.y};
};

/** Angle lerp along the shortest turn (IK can return the same joint as a or a ± 360). */
export const lerpAngle = (a: number, b: number, t: number) => {
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * t;
};

const lerpLimb = (p: Limb, q: Limb, t: number): FKLimb => {
  if ('toT' in p || 'toT' in q) throw new Error('lerpLimb: convert IK arms with toFK first');
  return {a: lerpAngle(p.a, q.a, t), b: lerpAngle(p.b, q.b, t), ku: lerp(p.ku ?? 1, q.ku ?? 1, t), k: lerp(p.k ?? 1, q.k ?? 1, t)};
};
const lerpLeg = (p: Leg, q: Leg, t: number): Leg => {
  const a = legFull(p), b = legFull(q);
  return {a: lerp(a.a, b.a, t), b: lerp(a.b, b.b, t), ku: lerp(a.ku, b.ku, t), k: lerp(a.k, b.k, t), z: lerp(a.z, b.z, t), foot: lerp(a.foot, b.foot, t), fl: lerp(a.fl, b.fl, t)};
};

/** Blend two FK poses (see `toFK`). */
export const lerpPose = (p: Pose, q: Pose, t: number): Pose => ({
  lean: lerp(p.lean ?? 0, q.lean ?? 0, t),
  hipTilt: lerp(p.hipTilt ?? 0, q.hipTilt ?? 0, t),
  shTilt: lerp(p.shTilt ?? 0, q.shTilt ?? 0, t),
  head: lerp(p.head ?? 0, q.head ?? 0, t),
  seat: p.seat != null && q.seat != null ? lerp(p.seat, q.seat, t) : (t < 0.5 ? p.seat : q.seat),
  legL: lerpLeg(p.legL, q.legL, t),
  legR: lerpLeg(p.legR, q.legR, t),
  armL: lerpLimb(p.armL, q.armL, t),
  armR: lerpLimb(p.armR, q.armR, t),
  front: t < 0.5 ? p.front : q.front,
});

/** Partial override of a pose (only the keys given change). Arms/legs replace whole. */
export type PoseDelta = Partial<Pose>;
export const withPose = (p: Pose, d: PoseDelta): Pose => ({...p, ...d});

export interface Key<S = undefined> {
  /** Frame the pose is reached on. */
  f: number;
  pose: Pose;
  /** Easing into this key from the previous one (default easeInOut). */
  ease?: (t: number) => number;
  /** Optional prop state (cup tilt, page turn…) blended alongside. */
  st?: S;
}

/** Keyframed pose at `frame` (holds before the first and after the last key). Keys must be FK (use `keys()`). */
export const poseAt = (K: Key<unknown>[], frame: number): Pose => {
  if (frame <= K[0].f) return K[0].pose;
  for (let i = 1; i < K.length; i++) {
    if (frame <= K[i].f) {
      const e = K[i].ease ?? easeInOut;
      return lerpPose(K[i - 1].pose, K[i].pose, e((frame - K[i - 1].f) / (K[i].f - K[i - 1].f)));
    }
  }
  return K[K.length - 1].pose;
};

/** Numeric prop state (all keys must share the same fields) at `frame`. */
export const stateAt = <S extends Record<string, number>>(K: Key<S>[], frame: number): S => {
  const at = (i: number) => K[i].st as S;
  if (frame <= K[0].f) return at(0);
  for (let i = 1; i < K.length; i++) {
    if (frame <= K[i].f) {
      const t = (K[i].ease ?? easeInOut)((frame - K[i - 1].f) / (K[i].f - K[i - 1].f));
      const a = at(i - 1), b = at(i);
      const out: Record<string, number> = {};
      for (const k of Object.keys(b)) out[k] = lerp(a[k] ?? 0, b[k], t);
      return out as S;
    }
  }
  return at(K.length - 1);
};

/** Resolve every key to FK once (call outside the render loop or memoise). */
export const keys = <S>(B: Build, K: Key<S>[]): Key<S>[] => K.map((k) => ({...k, pose: toFK(B, k.pose)}));

/* ───────────── idle ───────────── */

/**
 * Idle breath: ~4.5 s cycle, under a degree of shoulder/head drift. Enough that a held figure
 * never reads as a frozen cut-out, never enough to read as movement.
 */
export const breathe = (p: Pose, frame: number, fps = 60, seed = 0, amt = 1): Pose => {
  const w = (2 * Math.PI) / (4.6 * fps);
  const s = Math.sin(frame * w + seed);
  const s2 = Math.sin(frame * w * 0.53 + seed * 1.7);
  return {...p, shTilt: (p.shTilt ?? 0) + 0.7 * s * amt, lean: (p.lean ?? 0) + 0.35 * s2 * amt, head: (p.head ?? 0) - 0.9 * s * amt + 0.6 * s2 * amt};
};

/* ───────────── walk ───────────── */

export interface WalkOpts {
  /** Full cycle length (two steps) in rig units: how far the body travels per cycle. */
  stride?: number;
  /** Fraction of the cycle a foot is planted (walk ≈ 0.6). */
  stance?: number;
  /** Peak toe clearance during swing. */
  lift?: number;
  /** Pelvis rise from double support to mid-stance. */
  bob?: number;
  /** Arm swing amplitude in degrees for free arms. */
  swing?: number;
  /** Arms that stay as in the base pose (hand in pocket, holding a bag…). */
  holdArms?: Array<'L' | 'R'>;
  /** Forward lean added while walking. */
  lean?: number;
}

const rot = (x: number, y: number, deg: number) => {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return {x: x * c - y * s, y: x * s + y * c};
};

/** Two-bone leg IK, knee forward (+x). Root and target in the same space. */
const legIK = (root: V, target: V, l1: number, l2: number) => {
  const dx = target.x - root.x, dy = target.y - root.y;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
  const base = Math.atan2(dx, dy) / DEG;
  const phi = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) / DEG;
  const a = base + phi;
  const kx = root.x + Math.sin(a * DEG) * l1, ky = root.y + Math.cos(a * DEG) * l1;
  const b = Math.atan2(target.x - kx, target.y - ky) / DEG - a;
  return {a, b};
};

/**
 * Walk pose at `phase` (cycles; 0 = left heel strike, 0.5 = right heel strike).
 * Move the figure by `walkSpeed(build, opts)` rig units per cycle (= stride) so the planted foot holds still.
 */
export const walk = (B: Build, base: Pose, phase: number, o: WalkOpts = {}): Pose => {
  const D = o.stride ?? 300;
  const beta = o.stance ?? 0.6;
  const lift = o.lift ?? 26;
  const bob = o.bob ?? 7;
  const swing = o.swing ?? 13;
  const hold = o.holdArms ?? [];
  const p = ((phase % 1) + 1) % 1;
  const L1 = B.thigh, L2 = B.shin, F = B.foot;
  const reach = L1 + L2;
  const half = (D * beta) / 2;
  // pelvis: lowest at double support (heel strikes), highest at mid-stance
  const hLow = B.ankle + Math.sqrt(reach * reach - (half + 10) * (half + 10)) - 3;
  const H = hLow + bob * (0.5 - 0.5 * Math.cos(4 * Math.PI * p));
  const zL = base.legL.z ?? 0, zR = base.legR.z ?? 0;

  // hip roots for this pelvis height (independent of the leg angles)
  const pose0: Pose = {...base, seat: H, lean: (base.lean ?? 0) + (o.lean ?? 2)};
  const R0 = solve(B, pose0);

  const toe = {x: F * 0.82, y: B.ankle};
  const foot = (side: 'legL' | 'legR', q: number, z: number, root: V): Leg => {
    const floorAnkle = z - B.ankle;
    let ax: number, ay: number, ang: number;
    if (q < beta) {
      const s = q / beta;
      ax = half - s * D * beta;
      ay = floorAnkle;
      ang = 0;
      if (s < 0.14) ang = -16 * (1 - s / 0.14); // heel strike, toes coming down
      if (s > 0.66) {
        // heel rises, the toe stays planted
        const u = (s - 0.66) / 0.34;
        ang = 34 * Math.pow(u, 1.3);
        const toeX = ax + toe.x;
        const r = rot(toe.x, toe.y, ang);
        ax = toeX - r.x;
        ay = z - r.y;
      }
    } else {
      const s = (q - beta) / (1 - beta);
      const e = easeSine(s);
      // toe-off position (end of stance) blends into the swing so the ankle never jumps
      const r = rot(toe.x, toe.y, 34);
      const offY = z - r.y;
      const offX = -half + toe.x - r.x;
      ax = lerp(offX, half, e);
      ay = lerp(offY, floorAnkle, easeSine(Math.min(1, s * 1.15))) - lift * Math.sin(Math.PI * Math.min(1, s * 1.05));
      ang = lerp(34, -16, easeInOut(s));
    }
    const ik = legIK(root, {x: ax, y: ay}, L1, L2);
    return {...base[side], a: ik.a, b: ik.b, ku: 1, k: 1, z, foot: ang};
  };

  const legL = foot('legL', p, zL, R0.legL.root);
  const legR = foot('legR', (p + 0.5) % 1, zR, R0.legR.root);

  // arms swing against the legs; FK so the base can be IK or FK
  const fk = toFK(B, base);
  const armSwing = (side: 'L' | 'R', sign: number): Limb => {
    const A = fk[side === 'L' ? 'armL' : 'armR'] as FKLimb;
    if (hold.includes(side)) return A;
    // left leg is forward at p = 0, so the left arm is back then
    const s = Math.cos(2 * Math.PI * p) * sign;
    return {...A, a: A.a + swing * s, b: A.b + Math.max(0, swing * 0.6 * s)};
  };
  const near: 'L' | 'R' = zL >= zR ? 'L' : 'R';
  const s1 = Math.sin(2 * Math.PI * p);
  return {
    ...pose0,
    // shoulders and hips counter-rock a little with each step
    shTilt: (base.shTilt ?? 0) * 0.4 + 1.2 * s1,
    hipTilt: (base.hipTilt ?? 0) * 0.3 - 1.6 * s1,
    head: (base.head ?? 0) - 0.6 * Math.sin(4 * Math.PI * p),
    legL,
    legR,
    front: near,
    armL: armSwing('L', -1),
    armR: armSwing('R', 1),
  };
};

/** Rig units the body travels per frame for a walk of `cyclesPerSec` cycles. */
export const walkSpeed = (o: WalkOpts = {}, cyclesPerSec = 0.5, fps = 60) => ((o.stride ?? 300) * cyclesPerSec) / fps;

/* ───────────── sit down / stand up ───────────── */

export interface SitOpts {
  /** Pelvis height on the seat. */
  seat?: number;
  /** How far the pelvis travels back from the standing spot onto the seat (rig units). */
  back?: number;
  /** Thigh foreshortening when seated (the thighs point toward the lens). */
  thighK?: number;
  /** Torso lean once seated (− = leaning back into the chair). */
  seatedLean?: number;
  /** Extra forward lean at the middle of the move (weight over the feet). */
  leanPeak?: number;
  /** Arms once seated (FK); default keeps the standing arms with a small balancing reach mid-move. */
  seatedArms?: {armL: Limb; armR: Limb};
  seatedHead?: number;
}

/**
 * Sit down (t 0 → 1) or stand up (t 1 → 0) with both feet planted where they stood.
 * Returns the pose and `dx`, the pelvis offset to add to the figure's world x (it travels back onto the seat).
 * Place the chair so its seat is under the standing x − `back`.
 */
export const sitStand = (B: Build, stand: Pose, t: number, o: SitOpts = {}): {pose: Pose; dx: number} => {
  const seat = o.seat ?? 262;
  const back = o.back ?? 180;
  const s = toFK(B, stand);
  const Rs = solve(B, s);
  const Hs = s.seat as number;
  const u = clamp01(t);
  // the pelvis starts moving after a beat of weight shift, travels back and down, then settles
  const m = easeInOut(clamp01((u - 0.1) / 0.78));
  const dx = -back * m;
  const H = lerp(Hs, seat, easeInOut(clamp01((u - 0.16) / 0.74)));
  const lean = lerp(s.lean ?? 0, o.seatedLean ?? -6, easeInOut(clamp01((u - 0.55) / 0.45))) + (o.leanPeak ?? 20) * bump(u, 0.04, 0.9);
  const ku = lerp(1, o.thighK ?? 0.82, easeInOut(clamp01((u - 0.3) / 0.6)));
  const pose0: Pose = {...s, seat: H, lean};
  const R0 = solve(B, pose0);
  const legAt = (side: 'legL' | 'legR'): Leg => {
    const L0 = Rs[side];
    const ankle = {x: L0.end.x - dx, y: L0.end.y}; // planted: fixed in the world, so it moves forward relative to the pelvis
    const root = R0[side].root;
    const ik = legIK(root, ankle, B.thigh * ku, B.shin);
    const base = s[side];
    return {...base, a: ik.a, b: ik.b, ku, k: 1, foot: lerp(base.foot ?? 0, 0, u)};
  };
  const arms = (side: 'armL' | 'armR'): Limb => {
    const A = s[side] as FKLimb;
    const Z = o.seatedArms?.[side] as FKLimb | undefined;
    const reach = 24 * bump(u, 0.15, 0.95);
    const target = Z ? lerpLimb(A, Z, easeInOut(clamp01((u - 0.35) / 0.65))) : A;
    return {...target, a: target.a + reach};
  };
  return {
    pose: {...pose0, legL: legAt('legL'), legR: legAt('legR'), armL: arms('armL'), armR: arms('armR'), head: lerp(s.head ?? 0, o.seatedHead ?? s.head ?? 0, easeInOut(u))},
    dx,
  };
};

/* ───────────── walk paths ───────────── */

export interface WalkPath {
  /** World x per frame. */
  x: number[];
  /** Gait phase per frame. */
  phase: number[];
  /** Stride per frame (shortens as the figure slows). */
  stride: number[];
  /** Frame the figure comes to rest. */
  stop: number;
}

/**
 * Walk from `x0` at a measured pace, easing to a stop over [decel0, decel1]. Integrated per frame so the
 * planted foot holds still even while slowing (the stride shortens with the speed).
 */
export const walkPath = (frames: number, x0: number, decel: [number, number], o: {stride?: number; cyclesPerSec?: number; phase0?: number; fps?: number} = {}): WalkPath => {
  const S = o.stride ?? 300;
  const v0 = (S * (o.cyclesPerSec ?? 0.46)) / (o.fps ?? 60);
  const speed = (f: number) => (f < decel[0] ? v0 : f >= decel[1] ? 0 : v0 * (1 - easeInOut((f - decel[0]) / (decel[1] - decel[0]))));
  const x: number[] = [], phase: number[] = [], stride: number[] = [];
  let px = x0, p = o.phase0 ?? 0.12;
  for (let f = 0; f <= frames; f++) {
    const s = speed(f);
    const st = S * (0.55 + 0.45 * (s / v0));
    x.push(px);
    phase.push(p);
    stride.push(st);
    px += s;
    p += s / st;
  }
  return {x, phase, stride, stop: decel[1]};
};

/**
 * Pose for a figure on a walk path: walking, then settling into `rest` over `settle` frames after the stop,
 * then whatever `after(frame)` returns (gestures, breathing).
 */
export const walkPose = (B: Build, base: Pose, path: WalkPath, frame: number, o: WalkOpts, after: (f: number) => Pose, settle = 40): Pose => {
  const fi = Math.max(0, Math.min(path.x.length - 1, frame));
  if (frame < path.stop) return walk(B, base, path.phase[fi], {...o, stride: path.stride[fi]});
  if (frame < path.stop + settle) {
    const last = walk(B, base, path.phase[path.stop], {...o, stride: path.stride[path.stop]});
    return lerpPose(toFK(B, last), toFK(B, after(path.stop + settle)), easeInOut((frame - path.stop) / settle));
  }
  return after(frame);
};

/* ───────────── fidget ───────────── */

/**
 * Impatience: short bursts of a hand tapping (the forearm flicking a few degrees), then stillness.
 * The contrast to a figure who sits perfectly still (Episode #2, rule I: whoever fills the silence wants something).
 */
export const fidget = (p: Pose, frame: number, side: 'armL' | 'armR' = 'armR', amt = 1, period = 84, burst = 34): Pose => {
  const A = p[side];
  if ('toT' in A) return p;
  const ph = frame % period;
  const on = ph < burst ? Math.sin((Math.PI * ph) / burst) : 0;
  const tap = Math.max(0, Math.sin(frame * 1.05)) * 5 * amt * on;
  return {...p, [side]: {...A, b: A.b - tap, a: A.a + tap * 0.15}};
};
