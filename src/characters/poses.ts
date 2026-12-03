/**
 * Biblioteca de poses del personaje. Cada pose es un conjunto de valores numéricos del rig,
 * así que dos poses cualesquiera se pueden MEZCLAR sin saltos.
 *
 * Convención de ángulos (vista frontal):
 *   brazo  0 = colgando · 90 = horizontal hacia afuera · 180 = arriba · negativo = cruza por delante
 *   codo   positivo = sigue abriendo hacia afuera · negativo = se dobla hacia el centro del cuerpo
 */
import type {Posture} from '../data/types';
import {easeInOut} from '../utils/animation';

export interface PoseValues {
  leftArmAngle: number;
  rightArmAngle: number;
  leftElbow: number;
  rightElbow: number;
  torsoLean: number;
  headTilt: number;
  crouch: number;
  /** 0..1 las dos manos a la cara (Toon Glass: los brazos se estiran un poco, como en dibujos animados). */
  faceHands: number;
  /** 0..1 la mano derecha a la mejilla / ojo (secarse una lágrima, pensar). */
  faceHandR: number;
}

export interface Pose extends Partial<PoseValues> {
  posture?: Posture;
}

const BASE: PoseValues = {leftArmAngle: 10, rightArmAngle: 10, leftElbow: 8, rightElbow: 8, torsoLean: 0, headTilt: 0, crouch: 0, faceHands: 0, faceHandR: 0};

export const POSES = {
  idle: {},
  /** Manos juntas delante del pecho. */
  pray: {leftArmAngle: 22, rightArmAngle: 22, leftElbow: -128, rightElbow: -128, headTilt: 10, torsoLean: 3},
  /** De rodillas orando. */
  kneelPray: {posture: 'kneeling', leftArmAngle: 22, rightArmAngle: 22, leftElbow: -128, rightElbow: -128, headTilt: 12, torsoLean: 6},
  /** Brazos en alto (alabanza, victoria). */
  praise: {leftArmAngle: 158, rightArmAngle: 158, leftElbow: 10, rightElbow: 10, headTilt: -14, torsoLean: -3},
  /** Señala hacia donde mira. */
  point: {rightArmAngle: 84, rightElbow: 2, torsoLean: 4},
  /** Extiende la mano para alcanzar algo. */
  reach: {rightArmAngle: 72, rightElbow: 12, leftArmAngle: 18, torsoLean: 10, headTilt: 4},
  /** Ofrece algo con ambas manos. */
  offer: {leftArmAngle: 38, rightArmAngle: 38, leftElbow: -62, rightElbow: -62, torsoLean: 6, headTilt: 6},
  /** Abraza (brazos que rodean por delante). */
  hug: {leftArmAngle: 58, rightArmAngle: 58, leftElbow: -92, rightElbow: -92, torsoLean: 6, headTilt: 8},
  /** Carga algo a la altura de la cintura. */
  carry: {leftArmAngle: 24, rightArmAngle: 24, leftElbow: -96, rightElbow: -96, torsoLean: 4},
  /** Empuja hacia donde mira. */
  push: {rightArmAngle: 92, rightElbow: -6, leftArmAngle: -58, leftElbow: -24, torsoLean: 14},
  /** Protege (brazos en alto sosteniendo algo encima). */
  shield: {leftArmAngle: 118, rightArmAngle: 118, leftElbow: 48, rightElbow: 48, torsoLean: 6},
  /** Llora / se cubre el rostro. */
  grieve: {leftArmAngle: 34, rightArmAngle: 34, leftElbow: -150, rightElbow: -150, headTilt: 20, torsoLean: 12},
  /** Abatido, bajo una carga. */
  despair: {crouch: 0.5, headTilt: 24, torsoLean: 16, leftArmAngle: 14, rightArmAngle: 14, leftElbow: 20, rightElbow: 20},
  /** Bendice con una mano alzada. */
  bless: {rightArmAngle: 150, rightElbow: -24, leftArmAngle: 12, headTilt: -4},
  /** Se encoge de hombros. */
  shrug: {leftArmAngle: 52, rightArmAngle: 52, leftElbow: 82, rightElbow: 82, headTilt: -6},
  /** Llama con la mano. */
  beckon: {rightArmAngle: 62, rightElbow: 72, torsoLean: 4},
  /** Piensa (mano en el mentón). */
  think: {rightArmAngle: 30, rightElbow: -140, headTilt: -8, leftArmAngle: 22, leftElbow: -70},
  /** Mira hacia arriba. */
  lookUp: {headTilt: -20, torsoLean: -4},
  /** Reverencia. */
  bow: {torsoLean: 24, headTilt: 20, leftArmAngle: 6, rightArmAngle: 6},
  /** Se tapa la cara con las dos manos (llanto, vergüenza). */
  coverFace: {leftArmAngle: 30, rightArmAngle: 30, leftElbow: -120, rightElbow: -120, headTilt: 14, torsoLean: 8, faceHands: 1},
  /** Se seca una lágrima con la mano derecha. */
  wipeTear: {rightArmAngle: 30, rightElbow: -120, leftArmAngle: 8, leftElbow: 6, headTilt: 10, torsoLean: 3, faceHandR: 1},
  /** Brazos cruzados (a la defensiva, dolida). */
  armsCrossed: {leftArmAngle: 28, rightArmAngle: 28, leftElbow: -112, rightElbow: -112, headTilt: -4, torsoLean: -2},
  /** Manos en la cintura (decidida, molesta). */
  handsHips: {leftArmAngle: 44, rightArmAngle: 44, leftElbow: -96, rightElbow: -96, torsoLean: -3},
  /** Mano en el corazón. */
  handHeart: {rightArmAngle: 26, rightElbow: -118, leftArmAngle: 10, leftElbow: 8, headTilt: 6},
  /** Se inclina hacia la otra persona para escuchar. */
  leanIn: {torsoLean: 12, headTilt: 8, leftArmAngle: 12, rightArmAngle: 16, rightElbow: -30},
  /** Suspiro: hombros caídos, cabeza baja. */
  slump: {torsoLean: 8, headTilt: 18, leftArmAngle: 6, rightArmAngle: 6, leftElbow: 4, rightElbow: 4, crouch: 0.08},
  // ── First Frame (Leo) signature gestures, Dec 2026 ──
  /** One hand up, palm out, beside the face: "listen", "one thing". */
  handUp: {rightArmAngle: 46, rightElbow: 98, leftArmAngle: 12, torsoLean: 3},
  /** Both hands frame a rectangle at chest height: "the frame". */
  frameBox: {leftArmAngle: 64, rightArmAngle: 64, leftElbow: 86, rightElbow: 86, torsoLean: 4, headTilt: 2},
  /** Hand chops down across the body on the point. */
  chop: {rightArmAngle: 74, rightElbow: -78, leftArmAngle: 14, torsoLean: 8, headTilt: 5},
  /** Hands low in the trouser pockets, weight back: cool, listening. */
  pockets: {leftArmAngle: 5, rightArmAngle: 5, leftElbow: -46, rightElbow: -46, torsoLean: -3, headTilt: -3},
  /** Right hand fixes the left cuff in front of the chest. */
  cuffFix: {rightArmAngle: 22, rightElbow: -128, leftArmAngle: 30, leftElbow: -96, headTilt: 8},
  /** Open palm presenting something to the side. */
  present: {leftArmAngle: 58, leftElbow: 34, rightArmAngle: 12, torsoLean: 2, headTilt: -3},
  /** Both arms wide, palms up: the guru's "imagine". */
  bigVision: {leftArmAngle: 112, rightArmAngle: 112, leftElbow: 24, rightElbow: 24, headTilt: -8, torsoLean: -4},
  /** Finger at the temple: "think about it". */
  temple: {rightArmAngle: 40, rightElbow: -150, leftArmAngle: 10, headTilt: -4, faceHandR: 0.6},
  /** Hands together, fingertips touching: calculating. */
  steeple: {leftArmAngle: 26, rightArmAngle: 26, leftElbow: -116, rightElbow: -116, torsoLean: 3, headTilt: 4},
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;

/** Pose por nombre o mezcla entre dos poses. */
export type PoseRef = PoseName | {from: PoseName; to: PoseName; t: number};

const valuesOf = (name: PoseName): PoseValues => ({...BASE, ...(POSES[name] as Pose)});

export const resolvePose = (ref: PoseRef): PoseValues & {posture?: Posture} => {
  if (typeof ref === 'string') return {...valuesOf(ref), posture: (POSES[ref] as Pose).posture};
  const a = valuesOf(ref.from);
  const b = valuesOf(ref.to);
  const t = Math.max(0, Math.min(1, ref.t));
  const out = {} as PoseValues;
  (Object.keys(BASE) as (keyof PoseValues)[]).forEach((k) => (out[k] = a[k] + (b[k] - a[k]) * t));
  const pa = (POSES[ref.from] as Pose).posture;
  const pb = (POSES[ref.to] as Pose).posture;
  return {...out, posture: t < 0.5 ? pa : pb};
};

export interface PoseKey {
  /** Segundo (local de la escena) en que EMPIEZA la transición hacia esta pose. */
  at: number;
  pose: PoseName;
  /** Duración de la transición en segundos (por defecto 0.45). */
  dur?: number;
}

/**
 * Curva "de animador" para cambiar de pose: un pequeño amago hacia atrás (anticipación), el gesto, y un
 * leve pasarse y volver (overshoot). Hace que los cambios se sientan vivos en vez de mecánicos.
 */
const actEase = (p: number) => {
  if (p < 0.14) return -0.05 * Math.sin((Math.PI * p) / 0.14);
  const q = (p - 0.14) / 0.86;
  const c = 1.15; // ~6% de overshoot
  return 1 + (c + 1) * Math.pow(q - 1, 3) + c * Math.pow(q - 1, 2);
};
void easeInOut;

/**
 * Línea de tiempo de poses: devuelve la pose mezclada en el segundo `t`.
 *   pose={poseAt(frame / fps, [{at: 0, pose: 'idle'}, {at: 2.1, pose: 'pray'}])}
 */
export const poseAt = (t: number, keys: PoseKey[]): PoseRef => {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  if (!ks.length) return 'idle';
  let i = -1;
  for (let k = 0; k < ks.length; k++) if (ks[k].at <= t) i = k;
  if (i <= 0) return ks[0].pose;
  const prev = ks[i - 1].pose;
  const cur = ks[i];
  const p = Math.min(1, (t - cur.at) / (cur.dur ?? 0.45));
  return p >= 1 ? cur.pose : {from: prev, to: cur.pose, t: actEase(p)};
};
