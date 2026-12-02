/**
 * SHOWCASE (dic. 2026): 30 s de lo que el motor 2D puede hacer HOY tras el análisis de las referencias 3D
 * (docs/REFERENCE_3D_BREAKDOWN.md), sin construir el mundo 3D:
 *   · caras con expresiones que cambian cada 0.3–0.6 s, parpadeo y mirada automáticos, boca que "habla"
 *   · relleno de emoción que SUBE en la cabeza (morado de frustración → luz dorada de paz), vapor, sudor, brillos
 *   · cámara que nunca se para: empuje lento → empuje rápido, inclinación (tilt) que revela, latigazo con
 *     desenfoque de movimiento, órbita suave, grúa hacia atrás, temblor de mano
 *   · transiciones de las referencias: fundido por forma (corazón → luna), latigazo, empuje a través
 *   · subtítulos del canal (centro, y 1240) y una etiqueta DEMO arriba con la técnica de cada plano
 * Sin voz (no hay clave de ElevenLabs en la nube): los subtítulos marcan el ritmo de una narración de ~30 s.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {SvgStage} from '../components/SvgStage';
import {FigmaCaption} from '../components/FigmaCaption';
import {EnvironmentBack, EnvironmentFront, SceneLightProvider, type EnvironmentSpec} from '../environment/Environment';
import {DepthContext} from '../environment/depth';
import type {CaptionBlock, RigConfig} from '../data/types';
import type {FaceKey} from '../characters/Face';
import {poseAt} from '../characters/poses';

export const SHOWCASE_FPS = 60;
export const SHOWCASE_SECONDS = 30;

/* ───────────── Cámara ───────────── */

/** Cámara que "mira" a un punto del lienzo (fx, fy) con zoom z y giro r (grados). */
interface Cam {
  x: number;
  y: number;
  z: number;
  r: number;
}
type Ease = (t: number) => number;
const lin: Ease = (t) => t;
const inOut: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const inCubic: Ease = (t) => t * t * t;
const outCubic: Ease = (t) => 1 - Math.pow(1 - t, 3);
/** Empuje de las referencias: arranca lento y acelera al final (B 0:00–0:02). */
const slowFast: Ease = (t) => (t < 0.55 ? 0.25 * (t / 0.55) : 0.25 + 0.75 * inCubic((t - 0.55) / 0.45));

interface CamKey {
  at: number;
  cam: Partial<Cam>;
  ease?: Ease;
}
const camAt = (keys: CamKey[], t: number): Cam => {
  const base: Cam = {x: 540, y: 960, z: 1, r: 0, ...keys[0].cam};
  let cur = {...base};
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    const next = {...cur, ...b.cam};
    if (t <= a.at) break;
    if (t >= b.at) {
      cur = next;
      continue;
    }
    const k = (b.ease ?? inOut)((t - a.at) / (b.at - a.at));
    return {x: cur.x + (next.x - cur.x) * k, y: cur.y + (next.y - cur.y) * k, z: cur.z * Math.pow(next.z / cur.z, k), r: cur.r + (next.r - cur.r) * k};
  }
  return cur;
};
/** Temblor de cámara en mano (siempre un poco vivo): ~0.6 Hz + 1.3 Hz. */
const handheld = (t: number, amp = 1): Cam => ({
  x: amp * (5 * Math.sin(t * 3.7) + 2.5 * Math.sin(t * 8.3 + 1)),
  y: amp * (4 * Math.sin(t * 2.9 + 2) + 2 * Math.sin(t * 7.1)),
  z: 1,
  r: amp * 0.25 * Math.sin(t * 2.3 + 0.5),
});

/* ───────────── Planos ───────────── */

interface Shot {
  id: string;
  label: string;
  start: number;
  end: number;
  env: EnvironmentSpec;
  cam: CamKey[];
  cast: (t: number) => RigConfig[];
  /** Capa extra sobre los personajes (en coordenadas del mundo). */
  extra?: (t: number) => React.ReactNode;
}

/** Elenco Toon Glass: Mateo y Sofía (cabeza grande de serie, sin headScale). */
const MAN = {role: 'male' as const, outfit: 'tshirt-jeans' as const};
const WOMAN = {role: 'female' as const, outfit: 'dress' as const};
/** Cabeza y pecho de un personaje a escala s con los pies en (x, y) (Toon Glass: centro de cabeza ≈ hombro − 92). */
const headOf = (x: number, y: number, s: number) => ({x, y: y - 642 * s});
const chestOf = (x: number, y: number, s: number) => ({x, y: y - 470 * s});

/** Noche con una luna grande y centrada: el corazón del plano 1 se funde en ella (fundido por forma). */
const NIGHT: EnvironmentSpec = {mood: 'night', overrides: {celestial: {kind: 'moon', x: 540, y: 560, r: 140, color: '#F4F1E6', halo: '#9FA8FF'}}};

const k = (at: number, expr: FaceKey['expr']): FaceKey => ({at, expr});

// Plano 1 — interior de noche, hombre preocupado; empuje lento → rápido hasta la luz del pecho.
const S1_MAN = {x: 560, y: 1500, s: 1.05};
// Plano 3/4 — colina de noche, ella; luego él.
const S3_W = {x: 540, y: 1480, s: 1.1};
const S4_M = {x: 540, y: 1480, s: 1.1};
// Plano 5 — luz divina, él de rodillas.
const S5_M = {x: 540, y: 1520, s: 1.15};
// Plano 6/7 — atardecer, los dos.
const S6_M = {x: 360, y: 1470, s: 0.95};
const S6_W = {x: 720, y: 1470, s: 0.95};

const SHOTS: Shot[] = [
  {
    id: 's1',
    label: 'Empuje lento → rápido · cara viva',
    start: 0,
    end: 3.4,
    env: {mood: 'interior', props: [{kind: 'candle', x: 250, y: 1500, scale: 1.2}]},
    cam: [
      {at: 0, cam: {x: 560, y: 1040, z: 1.05}},
      {at: 1.5, cam: {...headOf(S1_MAN.x, S1_MAN.y, S1_MAN.s), z: 1.9}, ease: outCubic},
      {at: 2.6, cam: {...headOf(S1_MAN.x, S1_MAN.y, S1_MAN.s), y: headOf(S1_MAN.x, S1_MAN.y, S1_MAN.s).y + 20, z: 2.4}, ease: lin},
      {at: 3.4, cam: {...chestOf(S1_MAN.x, S1_MAN.y, S1_MAN.s), z: 9}, ease: inCubic},
    ],
    cast: (t) => [
      {
        ...MAN,
        ...S1_MAN,
        scale: S1_MAN.s,
        pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: 2.3, pose: 'think', dur: 0.5}]),
        heartGlow: interpolate(t, [2.4, 3.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        face: {
          expr: [k(0, 'neutral'), k(0.55, 'doubt'), k(1.25, 'worried'), k(2.2, 'sad'), k(2.9, 'pray')],
          fx: [{kind: 'sweat', at: 1.35, until: 2.4, side: 1}],
          gaze: t < 1.2 ? [0.6, -0.2] : 'auto',
        },
      },
    ],
  },
  {
    id: 's2',
    label: 'Fundido por forma (corazón → luna) · tilt que revela',
    start: 3.4,
    end: 6.6,
    env: NIGHT,
    cam: [
      // la luna (capa de profundidad 0.15) cae en y ≈ 841 con zoom 2.6 → empieza centrada donde estaba el corazón
      {at: 3.4, cam: {x: 540, y: 841, z: 2.6}},
      {at: 4.4, cam: {x: 540, y: 800, z: 2.2}, ease: outCubic},
      {at: 6.6, cam: {x: 540, y: 1140, z: 1.25}, ease: inOut},
    ],
    cast: (t) => [
      {
        ...WOMAN,
        ...S3_W,
        scale: S3_W.s,
        flipHorizontal: true,
        pose: 'lookUp',
        face: {expr: [k(3.4, 'peace'), k(5.6, 'neutral'), k(6.2, 'doubt')], gaze: [-0.2, -0.8]},
        heartGlow: 0.5,
      },
    ],
  },
  {
    id: 's3',
    label: 'Órbita suave · expresión cada ~0.5 s · boca que habla',
    start: 6.6,
    end: 10.6,
    env: NIGHT,
    cam: [
      {at: 6.6, cam: {x: 540, y: 1140, z: 1.25, r: 0}},
      {at: 8.2, cam: {...headOf(S3_W.x, S3_W.y, S3_W.s), x: 520, z: 2.3, r: -2}, ease: inOut},
      {at: 10.6, cam: {...headOf(S3_W.x, S3_W.y, S3_W.s), x: 580, z: 2.7, r: 2.5}, ease: inOut},
    ],
    cast: (t) => [
      {
        ...WOMAN,
        ...S3_W,
        scale: S3_W.s,
        flipHorizontal: true,
        pose: poseAt(t, [{at: 6.6, pose: 'lookUp'}, {at: 7.2, pose: 'shrug'}, {at: 8.6, pose: 'offer'}, {at: 9.8, pose: 'point'}]),
        face: {
          expr: [k(6.6, 'doubt'), k(7.15, 'smug'), k(7.7, 'smile'), k(8.25, 'determined'), k(8.8, 'smile'), k(9.35, 'joy'), k(10.0, 'smile')],
          talk: t > 7.2 && t < 10.2 ? 0.9 : 0,
          gaze: t > 9.3 ? [0, 0] : 'auto',
          fx: [{kind: 'sparkle', at: 9.35, until: 10.4}],
        },
        heartGlow: 0.6,
      },
    ],
  },
  {
    id: 's4',
    label: 'Latigazo con desenfoque · el color sube (frustración) · vapor',
    start: 10.6,
    end: 14.4,
    env: {mood: 'storm'},
    cam: [
      {at: 10.6, cam: {...headOf(S4_M.x, S4_M.y, S4_M.s), y: headOf(S4_M.x, S4_M.y, S4_M.s).y + 40, z: 1.7, r: -2}},
      {at: 12.4, cam: {...headOf(S4_M.x, S4_M.y, S4_M.s), y: headOf(S4_M.x, S4_M.y, S4_M.s).y + 20, z: 2.15, r: 1}, ease: inOut},
      {at: 14.4, cam: {x: 540, y: 1500, z: 1.6, r: 0}, ease: inCubic},
    ],
    cast: (t) => [
      {
        ...MAN,
        ...S4_M,
        scale: S4_M.s,
        pose: poseAt(t, [{at: 10.6, pose: 'shrug'}, {at: 11.8, pose: 'despair', dur: 0.6}]),
        face: {
          expr: [k(10.6, 'doubt'), k(11.0, 'angry'), k(11.7, 'furious'), k(13.3, 'sad')],
          fill: {color: '#8E4BD8', amount: interpolate(t, [11.6, 12.3, 13.3, 13.9], [0, 0.95, 0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})},
          fx: [{kind: 'steam', at: 12.2, until: 13.3}],
          talk: t > 11.0 && t < 12.1 ? 1 : 0,
        },
      },
    ],
  },
  {
    id: 's5',
    label: 'Tilt hacia arriba · la luz interior sube (paz)',
    start: 14.4,
    end: 18.6,
    env: {mood: 'divine'},
    cam: [
      {at: 14.4, cam: {x: 540, y: 1560, z: 2.2}},
      {at: 16.4, cam: {...headOf(S5_M.x, S5_M.y, S5_M.s), y: headOf(S5_M.x, S5_M.y, S5_M.s).y + 160, z: 1.9}, ease: inOut},
      {at: 18.6, cam: {x: 540, y: 520, z: 1.5}, ease: inOut},
    ],
    cast: (t) => [
      {
        ...MAN,
        ...S5_M,
        scale: S5_M.s,
        pose: poseAt(t, [{at: 14.4, pose: 'kneelPray'}, {at: 16.9, pose: 'praise', dur: 0.7}]),
        heartGlow: interpolate(t, [15.6, 17.0], [0.2, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        face: {
          expr: [k(14.4, 'pray'), k(16.0, 'peace'), k(17.0, 'joy')],
          fill: {color: '#FFC14D', amount: interpolate(t, [15.4, 16.8, 17.6, 18.4], [0, 0.85, 0.85, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})},
          fx: [{kind: 'sparkle', at: 17.0, color: '#FFF1B8'}],
          gaze: [0, -0.9],
        },
      },
    ],
  },
  {
    id: 's6',
    label: 'Plano a dos · reacciones cruzadas · empuje a través',
    start: 18.6,
    end: 23.0,
    env: {mood: 'sunset'},
    cam: [
      {at: 18.6, cam: {x: 540, y: 600, z: 1.5}},
      {at: 19.6, cam: {x: 540, y: 900, z: 1.35}, ease: outCubic},
      {at: 21.4, cam: {...headOf(S6_W.x, S6_W.y, S6_W.s), z: 2.4, r: 1.5}, ease: inOut},
      {at: 23.0, cam: {...headOf(S6_M.x, S6_M.y, S6_M.s), z: 2.6, r: -1.5}, ease: inOut},
    ],
    cast: (t) => [
      {
        ...MAN,
        ...S6_M,
        scale: S6_M.s,
        pose: poseAt(t, [{at: 18.6, pose: 'idle'}, {at: 21.6, pose: 'offer'}]),
        face: {expr: [k(18.6, 'smile'), k(19.8, 'neutral'), k(20.6, 'shock'), k(21.3, 'laugh'), k(22.3, 'love')], gaze: [0.9, 0], talk: t > 21.3 && t < 22.2 ? 0.8 : 0, fx: [{kind: 'shock', at: 20.6}, {kind: 'hearts', at: 22.3}]},
      },
      {
        ...WOMAN,
        ...S6_W,
        scale: S6_W.s,
        flipHorizontal: true,
        pose: poseAt(t, [{at: 18.6, pose: 'idle'}, {at: 19.7, pose: 'beckon'}, {at: 20.9, pose: 'idle'}]),
        face: {expr: [k(18.6, 'smile'), k(19.6, 'smug'), k(20.5, 'joy'), k(21.6, 'laugh'), k(22.4, 'smile')], gaze: [-0.9, 0], talk: t > 19.6 && t < 20.5 ? 0.9 : 0},
      },
    ],
  },
  {
    id: 's7',
    label: 'Grúa hacia atrás · revelación amplia',
    start: 23.0,
    end: 26.8,
    env: {mood: 'sunset'},
    cam: [
      {at: 23.0, cam: {...headOf(S6_M.x, S6_M.y, S6_M.s), z: 2.6, r: -1.5}},
      {at: 26.8, cam: {x: 540, y: 900, z: 1.04, r: 0}, ease: outCubic},
    ],
    cast: (t) => [
      {
        ...MAN,
        ...S6_M,
        scale: S6_M.s,
        pose: poseAt(t, [{at: 23.0, pose: 'offer'}, {at: 24.0, pose: 'praise', dur: 0.7}]),
        heartGlow: interpolate(t, [23.6, 24.6], [0.3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        face: {expr: [k(23.0, 'love'), k(24.0, 'joy')], gaze: [0, -0.6], fx: [{kind: 'sparkle', at: 24.0}]},
      },
      {
        ...WOMAN,
        ...S6_W,
        scale: S6_W.s,
        flipHorizontal: true,
        pose: poseAt(t, [{at: 23.0, pose: 'idle'}, {at: 24.2, pose: 'praise', dur: 0.7}]),
        heartGlow: interpolate(t, [23.8, 24.8], [0.3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        face: {expr: [k(23.0, 'smile'), k(24.2, 'joy')], gaze: [0, -0.6]},
      },
    ],
  },
  {
    id: 's8',
    label: 'Cierre · empuje al pecho → vuelve al inicio (bucle)',
    start: 26.8,
    end: 30,
    env: {mood: 'interior', props: [{kind: 'candle', x: 250, y: 1500, scale: 1.2}]},
    cam: [
      {at: 26.8, cam: {...headOf(S1_MAN.x, S1_MAN.y, S1_MAN.s), z: 2.4}},
      {at: 28.8, cam: {...headOf(S1_MAN.x, S1_MAN.y, S1_MAN.s), z: 2.0}, ease: inOut},
      {at: 30, cam: {x: 560, y: 1040, z: 1.05}, ease: inOut},
    ],
    cast: (t) => [
      {
        ...MAN,
        ...S1_MAN,
        scale: S1_MAN.s,
        pose: poseAt(t, [{at: 26.8, pose: 'pray'}, {at: 28.6, pose: 'idle', dur: 0.8}]),
        heartGlow: interpolate(t, [26.8, 29.6], [1, 0.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        face: {expr: [k(26.8, 'peace'), k(27.9, 'determined'), k(28.6, 'smile'), k(29.5, 'neutral')], gaze: t > 27.9 && t < 29 ? [0, 0] : 'auto', talk: t > 27.9 && t < 28.6 ? 0.8 : 0},
      },
    ],
  },
];

/* ───────────── Transiciones entre planos ───────────── */

type Tx = {kind: 'dissolve' | 'whip' | 'flash'; dur: number; dir?: 1 | -1};
/** Transición AL EMPEZAR el plano i (con el anterior). */
const TX: Record<string, Tx> = {
  s2: {kind: 'dissolve', dur: 0.42}, // corazón (blanco) → luna: fundido por forma
  s3: {kind: 'dissolve', dur: 0.001}, // mismo mundo, mismo encuadre: continuidad
  s4: {kind: 'whip', dur: 0.34, dir: 1},
  s5: {kind: 'whip', dur: 0.3, dir: -1},
  s6: {kind: 'flash', dur: 0.36}, // la luz divina se abre al atardecer
  s7: {kind: 'dissolve', dur: 0.001},
  s8: {kind: 'dissolve', dur: 0.5},
};

/* ───────────── Subtítulos (narración de ejemplo, ~30 s) ───────────── */

const W = (text: string, start: number, end: number, isKeyword = false) => ({text, start, end, isKeyword});
const CAPTIONS: CaptionBlock[] = [
  {words: [W('Llevas', 0.15, 0.45), W('meses', 0.45, 0.8), W('orando', 0.8, 1.3, true)]},
  {words: [W('por', 1.4, 1.6), W('lo', 1.6, 1.75), W('mismo…', 1.75, 2.4)]},
  {words: [W('y', 2.6, 2.75), W('nada', 2.75, 3.3, true)]},
  {words: [W('El', 3.7, 3.9), W('cielo', 3.9, 4.4), W('parece', 4.5, 5.0), W('callado.', 5.0, 5.8, true)]},
  {words: [W('Tu', 6.7, 6.9), W('amiga', 6.9, 7.3), W('te', 7.3, 7.45), W('dice:', 7.45, 8.0)]},
  {words: [W('«Dios', 8.2, 8.6), W('ya', 8.6, 8.8), W('lo', 8.8, 8.95), W('resolvió»', 8.95, 9.8, true)]},
  {words: [W('¿Y', 10.8, 11.0), W('por', 11.0, 11.2), W('qué', 11.2, 11.45), W('no', 11.45, 11.7), W('lo', 11.7, 11.85), W('veo?', 11.85, 12.5, true)]},
  {words: [W('Porque', 14.7, 15.2), W('la', 15.2, 15.35), W('respuesta', 15.35, 16.0)]},
  {words: [W('empieza', 16.1, 16.6), W('dentro', 16.6, 17.4, true)]},
  {words: [W('Y', 19.0, 19.2), W('cuando', 19.2, 19.6), W('llega…', 19.6, 20.4)]},
  {words: [W('llega', 20.6, 21.0), W('a', 21.0, 21.1), W('tiempo', 21.1, 21.9, true)]},
  {words: [W('Escribe', 24.3, 24.8), W('Confío', 24.8, 25.8, true)]},
  {words: [W('si', 27.2, 27.4), W('hoy', 27.4, 27.7), W('decides', 27.7, 28.2), W('esperar', 28.2, 28.8, true)]},
  {words: [W('porque…', 29.0, 29.8)]},
];

/* ───────────── Sonido ───────────── */

const SFX: {at: number; src: string; vol?: number}[] = [
  {at: 0, src: 'audio/sfx/gen/riser-3s.mp3', vol: 0.35},
  {at: 3.25, src: 'audio/sfx/gen/whoosh-cine-1.mp3', vol: 0.6},
  {at: 9.35, src: 'audio/sfx/gen/pop-2.mp3', vol: 0.6},
  {at: 10.45, src: 'audio/sfx/gen/swoosh-1.mp3', vol: 0.9},
  {at: 12.2, src: 'audio/sfx/gen/pop-1.mp3', vol: 0.5},
  {at: 14.25, src: 'audio/sfx/gen/swoosh-2.mp3', vol: 0.9},
  {at: 16.0, src: 'audio/sfx/gen/film-luz-crece.mp3', vol: 0.5},
  {at: 18.45, src: 'audio/sfx/gen/whoosh-cine-2.mp3', vol: 0.6},
  {at: 20.6, src: 'audio/sfx/gen/pop-3.mp3', vol: 0.6},
  {at: 24.0, src: 'audio/sfx/gen/campana-cielo.mp3', vol: 0.45},
  {at: 26.6, src: 'audio/sfx/gen/whoosh-cine-3.mp3', vol: 0.5},
];

/* ───────────── Render ───────────── */

const ShotView: React.FC<{shot: Shot; t: number; extraCam?: Partial<Cam>; blur?: {x: number; y: number}}> = ({shot, t, extraCam, blur}) => {
  const c = camAt(shot.cam, t);
  const h = handheld(t, 1);
  const x = c.x + h.x + (extraCam?.x ?? 0);
  const y = c.y + h.y + (extraCam?.y ?? 0);
  const z = c.z * (extraCam?.z ?? 1);
  const r = c.r + h.r + (extraCam?.r ?? 0);
  const filterId = `mb-${shot.id}`;
  const useBlur = blur && (blur.x > 0.5 || blur.y > 0.5);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {useBlur && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${blur.x.toFixed(1)} ${blur.y.toFixed(1)}`} edgeMode="duplicate" />
          </filter>
        </svg>
      )}
      <AbsoluteFill
        style={{
          transform: `translate(540px, 960px) rotate(${r.toFixed(3)}deg) scale(${z.toFixed(4)}) translate(${(-x).toFixed(2)}px, ${(-y).toFixed(2)}px)`,
          transformOrigin: '0 0',
          filter: useBlur ? `url(#${filterId})` : undefined,
        }}
      >
        <DepthContext.Provider value={{zoom: z, progress: (t - shot.start) / (shot.end - shot.start)}}>
          <SceneLightProvider spec={shot.env}>
            <EnvironmentBack spec={{...shot.env, bokeh: false}} />
            <SvgStage>
              {shot.cast(t).map((c, i) => (
                <SilhouetteRig key={i} {...c} />
              ))}
              {shot.extra?.(t)}
            </SvgStage>
          </SceneLightProvider>
        </DepthContext.Provider>
      </AbsoluteFill>
      {/* partículas, bokeh y etalonaje fuera de la cámara (como una lente) */}
      <EnvironmentFront spec={shot.env} />
    </AbsoluteFill>
  );
};

export const Showcase: React.FC<{labels?: boolean}> = ({labels = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = Math.max(0, SHOTS.findIndex((s) => t >= s.start && t < s.end));
  const shot = SHOTS[i];
  const next = SHOTS[i + 1];
  const tx = TX[shot.id];
  const ntx = next ? TX[next.id] : undefined;

  const layers: React.ReactNode[] = [];
  let flash = 0;
  // Latigazo: los últimos/primeros frames de cada lado salen/entran con un paneo rapidísimo + desenfoque horizontal.
  const whipOut = ntx?.kind === 'whip' ? Math.max(0, 1 - (next.start - t) / (ntx.dur / 2)) : 0;
  const whipIn = tx?.kind === 'whip' ? Math.max(0, 1 - (t - shot.start) / (tx.dur / 2)) : 0;
  if (whipOut > 0) {
    const e = inCubic(whipOut);
    layers.push(<ShotView key="cur" shot={shot} t={t} extraCam={{x: (ntx?.dir ?? 1) * 900 * e}} blur={{x: 80 * e, y: 0}} />);
  } else if (whipIn > 0) {
    const e = inCubic(whipIn);
    layers.push(<ShotView key="cur" shot={shot} t={t} extraCam={{x: -(tx?.dir ?? 1) * 900 * e}} blur={{x: 80 * e, y: 0}} />);
  } else {
    // Empuje rápido al final de un plano: desenfoque radial aproximado (isótropo) proporcional a la velocidad del zoom.
    const zNow = camAt(shot.cam, t).z;
    const zPrev = camAt(shot.cam, t - 1 / fps).z;
    const zv = Math.abs(Math.log(zNow / zPrev)) * fps; // velocidad relativa del zoom (1/s)
    const mb = Math.min(10, Math.max(0, (zv - 0.8) * 3.2));
    layers.push(<ShotView key="cur" shot={shot} t={t} blur={{x: mb, y: mb}} />);
  }
  // Fundido con el plano anterior (corazón → luna, etc.).
  if (tx && (tx.kind === 'dissolve' || tx.kind === 'flash') && t - shot.start < tx.dur && i > 0) {
    const p = (t - shot.start) / tx.dur;
    const prev = SHOTS[i - 1];
    if (tx.kind === 'dissolve') {
      layers.unshift(<ShotView key="prev" shot={prev} t={t} />);
      layers[1] = <AbsoluteFill key="curwrap" style={{opacity: inOut(p)}}>{layers[1]}</AbsoluteFill>;
    } else {
      flash = 1 - outCubic(p);
    }
  }
  if (ntx?.kind === 'flash' && next.start - t < ntx.dur / 2) flash = Math.max(flash, inCubic(1 - (next.start - t) / (ntx.dur / 2)));

  const labelIn = interpolate(t - shot.start, [0, 0.25], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#0b0a14'}}>
      {layers}
      {flash > 0.001 && <AbsoluteFill style={{background: '#FFF6DE', opacity: flash}} />}
      <FigmaCaption blocks={CAPTIONS} time={t} fps={fps} centerY={1240} fontSize={64} />
      {labels && (
        <div
          style={{
            position: 'absolute',
            top: 150,
            left: 60,
            right: 60,
            display: 'flex',
            justifyContent: 'center',
            opacity: labelIn,
            transform: `translateY(${(1 - labelIn) * -12}px)`,
          }}
        >
          <div style={{background: 'rgba(10,10,20,0.62)', color: '#FDE68A', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 30, padding: '10px 22px', borderRadius: 14, letterSpacing: 0.3}}>
            DEMO {i + 1}/8 · {shot.label}
          </div>
        </div>
      )}
      <Audio src={staticFile('audio/music/gen/esperanza-crece.mp3')} volume={(f) => interpolate(f, [0, 30, 1740, 1800], [0, 0.32, 0.32, 0], {extrapolateRight: 'clamp'})} />
      {SFX.map((s, j) => (
        <Sequence key={j} from={Math.round(s.at * SHOWCASE_FPS)} layout="none">
          <Audio src={staticFile(s.src)} volume={s.vol ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
