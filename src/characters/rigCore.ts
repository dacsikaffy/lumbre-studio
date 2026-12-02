/**
 * Núcleo compartido de los rigs (túnica y elenco moderno): esqueleto, cinemática (FK + IK),
 * resolución de poses, anclas y utilidades geométricas.
 */
import type {Posture, RigConfig} from '../data/types';
import {clamp01, rotatePoint, type Point} from '../utils/animation';
import {resolvePose} from './poses';

export const THIGH = 150;
export const SHIN = 150;
export const UPPER_ARM = 118;
export const FOREARM = 110;
export const HAND = 16;
export const TORSO_H = 250;
export const HEAD_R = 46;
export const SHOULDER_X = 62;
export const GOLD = '#F5C866';

export interface LegPose {
  hx: number;
  thigh: number;
  shin: number;
}

export interface Skeleton {
  hipY: number;
  shoulderY: number;
  neckY: number;
  headCY: number;
  legs: [LegPose, LegPose];
  armSwing: number;
  robeSway: number;
}

export const POSTURE_DEFAULTS: Record<Posture, {l: number; r: number; le: number; re: number; lean: number}> = {
  standing: {l: 10, r: 10, le: 8, re: 8, lean: 0},
  walking: {l: 12, r: 12, le: 16, re: 16, lean: 4},
  kneeling: {l: 18, r: 18, le: 40, re: 40, lean: 8},
  protective: {l: 118, r: 118, le: 48, re: 48, lean: 6},
  sitting: {l: 14, r: 14, le: -40, re: -40, lean: 2},
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Mezcla dos esqueletos (alturas y ángulos de pierna). */
export const blendSkeleton = (a: Skeleton, b: Skeleton, k: number): Skeleton =>
  k <= 0
    ? a
    : k >= 1
      ? b
      : {
          hipY: mix(a.hipY, b.hipY, k),
          shoulderY: mix(a.shoulderY, b.shoulderY, k),
          neckY: mix(a.neckY, b.neckY, k),
          headCY: mix(a.headCY, b.headCY, k),
          legs: [0, 1].map((i) => ({hx: mix(a.legs[i].hx, b.legs[i].hx, k), thigh: mix(a.legs[i].thigh, b.legs[i].thigh, k), shin: mix(a.legs[i].shin, b.legs[i].shin, k)})) as [LegPose, LegPose],
          armSwing: mix(a.armSwing, b.armSwing, k),
          robeSway: mix(a.robeSway, b.robeSway, k),
        };

export const computeSkeleton = (posture: Posture, walkPhase = 0, breathe = 0, crouch = 0, extraBreath = 0): Skeleton => {
  const b = Math.sin(breathe * Math.PI * 2) * 3;
  let hipY = -300;
  let legs: [LegPose, LegPose] = [
    {hx: -26, thigh: -3, shin: 0},
    {hx: 26, thigh: 3, shin: 0},
  ];
  let armSwing = 0;
  let robeSway = 0;
  if (posture === 'kneeling') {
    // De rodillas (las dos): muslo vertical hasta la rodilla en el suelo, tibia tumbada hacia atrás.
    // (En perfil se ve así; de frente PersonRig dibuja rodillas + plantas asomando detrás.)
    hipY = -164;
    legs = [
      {hx: -24, thigh: -3, shin: -87},
      {hx: 24, thigh: 3, shin: -93},
    ];
  } else if (posture === 'walking') {
    const s = Math.sin(walkPhase * Math.PI * 2);
    const c = Math.cos(walkPhase * Math.PI * 2);
    hipY = -294 - Math.abs(c) * 6;
    const l = 24 * s;
    const r = -24 * s;
    legs = [
      {hx: -20, thigh: l, shin: -Math.max(0, -l) * 1.4 - 4},
      {hx: 20, thigh: r, shin: -Math.max(0, -r) * 1.4 - 4},
    ];
    armSwing = 20 * s;
    robeSway = 10 * s;
  } else if (posture === 'sitting') {
    // Sentado (asiento ≈ 0.47 m): de perfil el muslo va horizontal hacia delante y la tibia baja;
    // de frente el Toon Glass dibuja el muslo en escorzo (rodillas hacia cámara).
    hipY = -200;
    legs = [
      {hx: -24, thigh: 88, shin: -86},
      {hx: 24, thigh: 86, shin: -84},
    ];
  } else if (posture === 'protective') {
    hipY = -288;
    legs = [
      {hx: -30, thigh: -14, shin: -6},
      {hx: 30, thigh: 16, shin: -4},
    ];
  }
  // Agachado continuo (0..1): baja la cadera y flexiona rodillas sin cambiar de postura discreta.
  const c = posture === 'kneeling' || posture === 'sitting' ? 0 : clamp01(crouch);
  if (c > 0) {
    hipY += 125 * c;
    legs = [
      {hx: legs[0].hx, thigh: legs[0].thigh + 58 * c, shin: legs[0].shin - 96 * c},
      {hx: legs[1].hx, thigh: legs[1].thigh + 50 * c, shin: legs[1].shin - 84 * c},
    ];
  }
  const shoulderY = hipY - TORSO_H + b + extraBreath;
  const neckY = shoulderY - 14;
  const headCY = neckY - HEAD_R - 8;
  return {hipY, shoulderY, neckY, headCY, legs, armSwing, robeSway};
};

/* ───────────── Cinemática de brazos (FK + IK de dos huesos) ───────────── */

export type Side = 'left' | 'right';
export const DEG = Math.PI / 180;
export const shoulderOf = (side: Side, sk: Skeleton): Point => ({x: side === 'right' ? SHOULDER_X : -SHOULDER_X, y: sk.shoulderY + 22});
/** Dirección (vector unitario) de un ángulo de brazo según la convención: 0 abajo, + hacia afuera. */
export const dirOf = (side: Side, deg: number): Point => {
  const s = side === 'right' ? 1 : -1;
  return {x: s * Math.sin(deg * DEG), y: Math.cos(deg * DEG)};
};
export const angleOf = (side: Side, v: Point) => Math.atan2((side === 'right' ? 1 : -1) * v.x, v.y) / DEG;

export const armChain = (side: Side, angle: number, elbow: number, sk: Skeleton) => {
  const S = shoulderOf(side, sk);
  const d1 = dirOf(side, angle);
  const E = {x: S.x + d1.x * UPPER_ARM, y: S.y + d1.y * UPPER_ARM};
  const d2 = dirOf(side, angle + elbow);
  const W = {x: E.x + d2.x * FOREARM, y: E.y + d2.y * FOREARM};
  const H = {x: W.x + d2.x * HAND, y: W.y + d2.y * HAND};
  return {S, E, W, H, d1, d2};
};

/** Ángulos de hombro y codo para que la mano llegue a `target` (local, sin inclinación). */
export const solveIK = (side: Side, target: Point, sk: Skeleton) => {
  const S = shoulderOf(side, sk);
  const v = {x: target.x - S.x, y: target.y - S.y};
  const L1 = UPPER_ARM;
  const L2 = FOREARM + HAND;
  const d = Math.max(12, Math.min(L1 + L2 - 0.5, Math.hypot(v.x, v.y)));
  const base = angleOf(side, v);
  const phi = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) / DEG;
  // El codo se abre hacia afuera (natural en vista frontal).
  const a1 = base + phi;
  const d1 = dirOf(side, a1);
  const E = {x: S.x + d1.x * L1, y: S.y + d1.y * L1};
  const a2 = angleOf(side, {x: target.x - E.x, y: target.y - E.y});
  return {angle: a1, elbow: a2 - a1};
};

/* ───────────── Pose resuelta: postura → pose de biblioteca → props explícitas → IK ───────────── */

export interface ResolvedRig {
  posture: Posture;
  sk: Skeleton;
  lean: number;
  headTilt: number;
  crouch: number;
  /** 0..1 cuánto está sentado / arrodillado (transiciones continuas). */
  sitAmount: number;
  kneelAmount: number;
  leftArm: number;
  rightArm: number;
  leftElbow: number;
  rightElbow: number;
}

export const resolveRig = (p: RigConfig, extraBreath = 0, breathLean = 0): ResolvedRig => {
  const pose = p.pose ? resolvePose(p.pose) : undefined;
  let posture: Posture = p.posture ?? pose?.posture ?? 'standing';
  const crouch = p.crouch ?? pose?.crouch ?? 0;
  // Sentarse / arrodillarse continuos: mezcla del esqueleto de pie con el sentado / de rodillas.
  const sitAmount = clamp01(p.sit ?? (posture === 'sitting' ? 1 : 0));
  const kneelAmount = clamp01(p.kneel ?? (posture === 'kneeling' ? 1 : 0));
  let sk: Skeleton;
  if (p.sit !== undefined || p.kneel !== undefined) {
    const args = [p.walkPhase ?? 0, p.breathe ?? 0, 0, extraBreath] as const;
    const stand = computeSkeleton('standing', ...args);
    const sitS = computeSkeleton('sitting', ...args);
    const knS = computeSkeleton('kneeling', ...args);
    sk = blendSkeleton(blendSkeleton(stand, sitS, sitAmount), knS, kneelAmount);
    posture = kneelAmount >= 0.5 ? 'kneeling' : sitAmount >= 0.5 ? 'sitting' : posture === 'sitting' || posture === 'kneeling' ? 'standing' : posture;
  } else {
    sk = computeSkeleton(posture, p.walkPhase ?? 0, p.breathe ?? 0, crouch, extraBreath);
  }
  const d = POSTURE_DEFAULTS[posture];
  const lean = (p.torsoLean ?? pose?.torsoLean ?? d.lean) + breathLean;
  let leftArm = (p.leftArmAngle ?? pose?.leftArmAngle ?? d.l) - sk.armSwing;
  let rightArm = (p.rightArmAngle ?? pose?.rightArmAngle ?? d.r) + sk.armSwing;
  let leftElbow = p.leftElbow ?? pose?.leftElbow ?? d.le;
  let rightElbow = p.rightElbow ?? pose?.rightElbow ?? d.re;
  const s = p.scale ?? 1;
  const flip = p.flipHorizontal ? -1 : 1;
  const toLocal = (t: Point): Point => {
    const lx = (t.x - p.x) / (s * flip);
    const ly = (t.y - p.y) / s;
    return rotatePoint(lx, ly, 0, sk.hipY, -lean);
  };
  if (p.leftHandTarget) ({angle: leftArm, elbow: leftElbow} = solveIK('left', toLocal(p.leftHandTarget), sk));
  if (p.rightHandTarget) ({angle: rightArm, elbow: rightElbow} = solveIK('right', toLocal(p.rightHandTarget), sk));
  return {posture, sk, lean, headTilt: p.headTilt ?? pose?.headTilt ?? 0, crouch, sitAmount, kneelAmount, leftArm, rightArm, leftElbow, rightElbow};
};

/** Puntos clave del personaje en coordenadas del lienzo (para conectar metáforas). */
export const getRigAnchors = (p: RigConfig) => {
  const r = resolveRig(p);
  const s = p.scale ?? 1;
  const flip = p.flipHorizontal ? -1 : 1;
  const up = (lx: number, ly: number): Point => {
    const q = rotatePoint(lx, ly, 0, r.sk.hipY, r.lean);
    return {x: p.x + q.x * s * flip, y: p.y + q.y * s};
  };
  const L = armChain('left', r.leftArm, r.leftElbow, r.sk);
  const R = armChain('right', r.rightArm, r.rightElbow, r.sk);
  return {
    feet: {x: p.x, y: p.y},
    hip: up(0, r.sk.hipY),
    chest: up(0, r.sk.shoulderY + 80),
    mouth: up(26, r.sk.headCY + 14),
    head: up(0, r.sk.headCY),
    /** Centro de los hombros (para cargas sobre los hombros: yugo, viga). */
    shoulder: up(0, r.sk.shoulderY + 4),
    headTop: up(0, r.sk.headCY - HEAD_R - 28),
    leftHand: up(L.H.x, L.H.y),
    rightHand: up(R.H.x, R.H.y),
    scale: s,
  };
};

/* ───────────── Geometría ───────────── */

export const cap = (L: number, w1: number, w2: number): string =>
  `M ${-w1 / 2} 0 L ${-w2 / 2} ${L} A ${w2 / 2} ${w2 / 2} 0 0 0 ${w2 / 2} ${L} L ${w1 / 2} 0 A ${w1 / 2} ${w1 / 2} 0 0 0 ${-w1 / 2} 0 Z`;

export const n = (v: Point): Point => {
  const l = Math.hypot(v.x, v.y) || 1;
  return {x: -v.y / l, y: v.x / l};
};
export const f = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

/** Manga cónica S→E→W con puño acampanado. */
export const sleevePath = (S: Point, E: Point, W: Point) => {
  const n1 = n({x: E.x - S.x, y: E.y - S.y});
  const n2 = n({x: W.x - E.x, y: W.y - E.y});
  const nE = {x: (n1.x + n2.x) / 2, y: (n1.y + n2.y) / 2};
  const ws = 19, we = 15, ww = 21;
  const sl = {x: S.x + n1.x * ws, y: S.y + n1.y * ws};
  const sr = {x: S.x - n1.x * ws, y: S.y - n1.y * ws};
  const el = {x: E.x + nE.x * we, y: E.y + nE.y * we};
  const er = {x: E.x - nE.x * we, y: E.y - nE.y * we};
  const wl = {x: W.x + n2.x * ww, y: W.y + n2.y * ww};
  const wr = {x: W.x - n2.x * ww, y: W.y - n2.y * ww};
  return `M ${f(sl)} Q ${f(el)} ${f({x: (el.x + wl.x) / 2, y: (el.y + wl.y) / 2})} L ${f(wl)} L ${f(wr)} L ${f({x: (er.x + wr.x) / 2, y: (er.y + wr.y) / 2})} Q ${f(er)} ${f(sr)} Z`;
};

export const CHEST_CRACKS = [
  'M 0 0 L 14 22 L 6 46 L 22 74 L 16 104',
  'M 0 0 L -18 14 L -30 40 L -52 52',
  'M 0 0 L 10 -20 L -4 -44 L 8 -70',
  'M 6 46 L -14 62 L -20 88',
  'M 14 22 L 40 30 L 56 52',
];


/** Forma cónica A→B→C con medio-ancho wa/wb/wc (piernas, brazos, mangas). */
export const taper3 = (A: Point, B: Point, C: Point, wa: number, wb: number, wc: number) => {
  const n1 = n({x: B.x - A.x, y: B.y - A.y});
  const n2 = n({x: C.x - B.x, y: C.y - B.y});
  const nB = {x: (n1.x + n2.x) / 2, y: (n1.y + n2.y) / 2};
  const al = {x: A.x + n1.x * wa, y: A.y + n1.y * wa};
  const ar = {x: A.x - n1.x * wa, y: A.y - n1.y * wa};
  const bl = {x: B.x + nB.x * wb, y: B.y + nB.y * wb};
  const br = {x: B.x - nB.x * wb, y: B.y - nB.y * wb};
  const cl = {x: C.x + n2.x * wc, y: C.y + n2.y * wc};
  const cr = {x: C.x - n2.x * wc, y: C.y - n2.y * wc};
  const mid = (p: Point, q: Point) => ({x: (p.x + q.x) / 2, y: (p.y + q.y) / 2});
  return `M ${f(al)} Q ${f(bl)} ${f(mid(bl, cl))} L ${f(cl)} Q ${f({x: C.x + (C.x - B.x) * 0.12, y: C.y + (C.y - B.y) * 0.12})} ${f(cr)} L ${f(mid(br, cr))} Q ${f(br)} ${f(ar)} Z`;
};
