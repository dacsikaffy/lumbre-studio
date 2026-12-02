/**
 * CualquieraEsDulce: "Cualquiera es dulce al principio, pero cuatro momentos muestran quién es de verdad." (62.3 s)
 * Segundo video Toon Glass + 3D (dic. 2026). Serie pruebas-amor (secuela del video 1, 163K TikTok, el más compartido).
 * Locución: public/cualquiera-es-dulce.mp3 (ElevenLabs "Abel", tensada de 68.5 s a velocidad 1.0: a 1.05 quedaba en 59 s).
 * Loop: "…envíaselo a esa amiga, porque…" → "Cualquiera es dulce al principio…".
 *
 * Sofía = "tú". Tomás = el que es dulce solo al principio. Mateo = el que lo demuestra.
 *   S1  APERTURA EN FRÍO (café): primer plano de Sofía sonriendo; a los 0.4 s se le cae la cara (Tomás le grita al
 *       mesero, fuera de cuadro); punch a 0.75 s · S1b revelación: Tomás señalando al mesero (adelanto del punto 4)
 *   S2  sobre el hombro de Sofía: Tomás vuelve a sonreírle dulce ("casi nadie lo mira")
 *   S3–S5 p1  cuarto de noche: el móvil se enciende, la sonrisa; mensajes de Tomás que solo piden favores; se le apaga la cara
 *   S6–S7 p2  coche, noche de lluvia, con Mateo: silencio tenso; él se gira y pide perdón primero; ella se ablanda
 *   S8–S9 p3  salón: Sofía agotada, con la cara tapada; Mateo entra con una taza y se sienta con ella
 *   S10 re-gancho: latigazo a sus ojos (café)
 *   S11–S13 p4  café: Mateo amable con el mesero (rima con la apertura) · cocina: con su mamá · Sofía lo mira, su luz sube
 *   S14 cierre: parque al atardecer, caminan de la mano; ella mira a cámara para "No me conformo"; el loop vuelve al café
 * Anclas copiadas de los sets (este archivo no puede importar three.js: lo leen los scripts de Node).
 */
import analysis from '../narration/cualquiera-es-dulce.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo} from '../../templates/defineVideo';
import type {Shot3D} from '../../world3d/Video3D';
import {CamPath, E} from '../../world3d/camera';
import {closeUp, coldOpen, highAngle, ots, twoShot} from '../../world3d/shots';
import {walkPath} from '../../world3d/acting';
import type {Actor3D} from '../../world3d/Stage3D';
import type {V3} from '../../world3d/core';
import {parkHeight} from '../../world3d/terrain';
import {poseAt} from '../../characters/poses';
import type {FaceExpr, FaceKey} from '../../characters/Face';

const A = analysis as unknown as NarrationAnalysis;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** Segundo (absoluto) en que la voz dice `needle` (la primera vez después de `after`). */
const W = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`CualquieraEsDulce: palabra no encontrada "${needle}"`);
  return w.start;
};
const GOLD = '#FBBF24';
const k = (at: number, expr: FaceExpr): FaceKey => ({at, expr});

/* ── Tiempos de la locución ── */
const T = {
  cuatro: W('cuatro'),
  y1: W('y', 4.8),
  uno: W('uno'),
  sirves: W('sirves'),
  cuando2: W('cuando', 12),
  eso: W('eso', 14),
  amor: W('amor'),
  dos: W('dos', 18),
  busca2: W('busca', 24),
  perdon: W('perdon'),
  orgullo: W('orgullo'),
  tres: W('tres', 29),
  sin2: W('sin', 33.5),
  aleja: W('aleja'),
  queda: W('queda'),
  y4: W('y', 40.5),
  cuando4: W('cuando', 43),
  mama: W('mama'),
  ahi: W('ahi', 49.8),
  emocion: W('emocion'),
  no5: W('no', 54.6),
  escribe: W('escribe'),
  end: A.durationSec,
};
const LEAD = 0.15;
const cut = (sec: number) => +(sec - LEAD).toFixed(3);

/* ── Lugares (metros) ── */
// café (CAFE en src/world3d/Cafe.tsx)
const SEAT_L: V3 = [-0.2, 0, -1.55];
const SEAT_R: V3 = [0.9, 0, -1.55];
// detrás de la mesa, entre los dos asientos: en vertical los tres caben en el cuadro
const WAITER: V3 = [0.4, 0, -2.1];
// cuarto (BEDROOM.bedEdge), salón (sofá), coche (CAR), cocina (KITCHEN)
const BED_EDGE: V3 = [-0.25, 0, -0.35];
const SOFA: V3 = [-0.35, 0, -1.55];
const SOFA_R: V3 = [0.45, 0, -1.55];
const DRIVER: V3 = [-0.42, 0.05, -0.05];
const PASSENGER: V3 = [0.42, 0.05, -0.05];
const ISLAND: V3 = [-1.0, 0, -1.75];
const ISLAND_R: V3 = [-0.35, 0, -1.75];
/** Altura efectiva para encuadrar caras de personajes sentados. */
const SEATED_H = 1.36;

type Rig = Omit<Actor3D['rig'], 'role'>;
const sofia = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.65, name: 'sofia', rig: {outfit: 'dress', heartColor: GOLD, ...rig, role: 'female'}, ...extra});
const tomas = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.82, name: 'tomas', rig: {outfit: 'jacket-jeans', ...rig, role: 'male'}, ...extra});
const mateo = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.8, name: 'mateo', rig: {outfit: 'tshirt-jeans', ...rig, role: 'male'}, ...extra});
const waiter = (rig: Rig, extra: Partial<Actor3D> = {}): Actor3D => ({at: WAITER, height: 1.72, name: 'waiter', facing: [-0.45, 0, 1], rig: {outfit: 'tshirt-jeans', extra: 7, ...rig, role: 'male'}, holding: 'mug', ...extra});
const mom = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.58, name: 'mom', rig: {outfit: 'dress', extra: 21, ...rig, role: 'female'}, ...extra});

/** Plano simple: inicio/fin absolutos, el resto de campos. */
const shot = (id: string, from: number, to: number, rest: Omit<Shot3D, 'id' | 'start' | 'end'>): Shot3D => ({id, start: from, end: to, ...rest});

/* ── Planos ── */

// S1 apertura en frío: su sonrisa se rompe al oír cómo le habla al mesero
const s1: Shot3D = (() => {
  const start = 0;
  const end = cut(T.cuatro);
  return shot('s1', start, end, {
    set: 'cafe',
    variant: 'day',
    path: coldOpen(SEAT_R, end - start, {h: SEATED_H, side: 1, punch: 0.75}),
    hit: true,
    grade: {brightness: 1.06, contrast: 1.06},
    cast: () => [
      sofia({sit: 1, face: {expr: [k(0, 'smile'), k(0.4, 'shock'), k(1.3, 'worried')], gaze: [-0.7, 0.05], fx: [{kind: 'shock', at: 0.4, until: 1.2}]}, heartGlow: 0.4}, SEAT_R, {facing: [-0.2, 0, 1]}),
      tomas({sit: 1, face: {expr: 'angry', talk: 0.8}}, SEAT_L, {facing: [1, 0, 0.3]}),
    ],
  });
})();

// S1b revelación: Tomás señalando al mesero
const s1b: Shot3D = (() => {
  const start = cut(T.cuatro);
  const end = cut(T.y1);
  const d = end - start;
  return shot('s1b', start, end, {
    set: 'cafe',
    variant: 'day',
    path: new CamPath({pos: [0.4, 1.5, 1.75], target: [0.35, 1.15, -1.7], fov: 46}).move(d, {pos: [0.35, 1.46, 1.35], fov: 43}, E.out),
    cast: (t) => [
      tomas({sit: 1, pose: 'point', face: {expr: [k(0, 'angry'), k(1.2, 'furious')], talk: t < 1.9 ? 0.9 : 0, gaze: [0.8, -0.4]}}, SEAT_L, {facing: [1, 0, 0.15]}),
      waiter({face: {expr: 'worried', gaze: [-0.7, 0.4]}}),
      sofia({sit: 1, face: {expr: 'worried', gaze: [-0.8, 0.1]}, heartGlow: 0.25}, SEAT_R, {facing: [-0.4, 0, 1]}),
    ],
  });
})();

// S2 sobre el hombro de Sofía: Tomás vuelve a sonreírle dulce
const s2: Shot3D = (() => {
  const start = cut(T.y1);
  const end = cut(T.uno);
  return shot('s2', start, end, {
    set: 'cafe',
    variant: 'day',
    path: ots(SEAT_R, SEAT_L, end - start, {h: SEATED_H}),
    cast: () => [
      tomas({sit: 1, face: {expr: [k(0, 'angry'), k(0.5, 'smile')], gaze: [0.8, 0]}}, SEAT_L, {facing: [1, 0, 0.35]}),
      sofia({sit: 1, face: {expr: 'doubt'}}, SEAT_R, {facing: [-1, 0, 0.35]}),
    ],
  });
})();

// S3 p1: el móvil se enciende y ella sonríe
const s3: Shot3D = (() => {
  const start = cut(T.uno);
  const end = cut(T.cuando2);
  return shot('s3', start, end, {
    set: 'bedroom',
    variant: 'night',
    in: 'whip',
    path: new CamPath({pos: [0.55, 1.25, 1.75], target: [-0.25, 1.0, -0.35], fov: 38}).pushIn(end - start, {to: {pos: [0.25, 1.2, 1.3], fov: 34}}),
    cast: () => [sofia({sit: 1, face: {expr: [k(0, 'neutral'), k(0.7, 'smile')], gaze: [0.2, 0.7]}, heartGlow: 0.45}, BED_EDGE, {phone: true, facing: [0.2, 0, 1]})],
  });
})();

// S4 p1: los mensajes de Tomás (solo piden)
const s4: Shot3D = (() => {
  const start = cut(T.cuando2);
  const end = cut(T.eso);
  return shot('s4', start, end, {
    set: 'bedroom',
    variant: 'night',
    path: new CamPath({pos: [0.25, 1.2, 1.3], target: [-0.25, 0.95, -0.35], fov: 36}).hold(end - start),
    cast: () => [],
    insert: {
      kind: 'phoneChat',
      name: 'Tomás',
      messages: [
        {from: 'them', text: 'Hola guapa', at: 0.1},
        {from: 'them', text: '¿Me prestas tu carro mañana?', at: 0.7},
        {from: 'them', text: 'Y ¿me ayudas con lo del trabajo?', at: 1.5},
      ],
    },
  });
})();

// S5 p1: se le apaga la cara ("eso no es amor… es conveniencia")
const s5: Shot3D = (() => {
  const start = cut(T.eso);
  const end = cut(T.dos);
  const L = (abs: number) => abs - start;
  return shot('s5', start, end, {
    set: 'bedroom',
    variant: 'night',
    path: closeUp(BED_EDGE, end - start, {h: SEATED_H}),
    cast: (t) => [sofia({sit: 1, face: {expr: [k(0, 'doubt'), k(L(T.amor), 'sad')], gaze: [0.2, 0.7]}, heartGlow: Math.max(0.1, 0.45 - 0.35 * Math.min(1, t / 2))}, BED_EDGE, {phone: true, facing: [0.2, 0, 1]})],
  });
})();

// S6 p2: coche de noche, silencio tenso
const s6: Shot3D = (() => {
  const start = cut(T.dos);
  const end = cut(T.busca2);
  return shot('s6', start, end, {
    set: 'car',
    variant: 'night',
    in: 'whip',
    path: new CamPath({pos: [0.3, 1.55, 3.6], target: [0, 1.0, -0.2], fov: 42}).pushIn(end - start, {to: {pos: [0.15, 1.45, 2.9], fov: 38}}),
    cast: () => [
      mateo({sit: 1, face: {expr: 'doubt', gaze: [0, 0]}, heartGlow: 0.35}, DRIVER, {facing: [0, 0, 1]}),
      sofia({sit: 1, pose: 'armsCrossed', face: {expr: 'angry', gaze: [0.7, 0]}, heartGlow: 0.25}, PASSENGER, {facing: [0.2, 0, 1]}),
    ],
  });
})();

// S7 p2: él se gira y pide perdón primero; ella se ablanda
const s7: Shot3D = (() => {
  const start = cut(T.busca2);
  const end = cut(T.tres);
  const L = (abs: number) => abs - start;
  return shot('s7', start, end, {
    set: 'car',
    variant: 'night',
    path: new CamPath({pos: [0.05, 1.45, 2.6], target: [0, 1.15, -0.1], fov: 34}).hold(end - start, {drift: [0.08, 0, -0.15]}),
    cast: (t) => {
      const sorry = t > L(T.perdon) - 0.4;
      return [
        mateo({sit: 1, face: {expr: [k(0, 'worried'), k(L(T.perdon), 'peace')], talk: t > L(T.perdon) - 0.4 && t < L(T.perdon) + 1.4 ? 0.7 : 0, gaze: [0.8, 0]}, heartGlow: sorry ? 0.7 : 0.35}, DRIVER, {
          facing: [1, 0, 0.7],
          reach: sorry ? {to: 'sofia', part: 'hand'} : undefined,
        }),
        sofia(
          {
            sit: 1,
            pose: t < L(T.orgullo) ? 'armsCrossed' : 'idle',
            face: {expr: [k(0, 'angry'), k(L(T.perdon) + 0.3, 'doubt'), k(L(T.orgullo), 'peace'), k(L(T.orgullo) + 0.9, 'smile')], gaze: t < L(T.perdon) ? [0.7, 0] : [-0.8, 0]},
            heartGlow: t > L(T.orgullo) ? 0.7 : 0.3,
          },
          PASSENGER,
          {facing: t < L(T.perdon) ? [0.3, 0, 1] : [-1, 0, 0.7]},
        ),
      ];
    },
  });
})();

// S8 p3: su peor día (salón, cara tapada)
const s8: Shot3D = (() => {
  const start = cut(T.tres);
  const end = cut(T.sin2);
  return shot('s8', start, end, {
    set: 'living',
    variant: 'night',
    in: 'dissolve',
    mood: 'blue',
    path: highAngle(SOFA, end - start, {h: SEATED_H}),
    cast: () => [sofia({sit: 1, pose: 'coverFace', face: {expr: 'cry', fx: [{kind: 'tear', at: 0.6}]}, heartGlow: 0.12, glowIntensity: 0.5}, SOFA, {facing: [0.2, 0, 1]})],
  });
})();

// S9 p3: Mateo llega con una taza y se queda
const s9: Shot3D = (() => {
  const start = cut(T.sin2);
  const end = cut(T.y4);
  const L = (abs: number) => abs - start;
  const walk = walkPath([[2.4, 0, -0.3], [1.2, 0, -0.8], SOFA_R], {at: 0.2, speed: 1.0});
  const sitAt = L(T.aleja) - 0.2;
  return shot('s9', start, end, {
    set: 'living',
    variant: 'night',
    path: twoShot(SOFA, SOFA_R, end - start, {h: SEATED_H}),
    cast: (t) => {
      const w = walk(t);
      const sit = Math.max(0, Math.min(1, (t - sitAt) / 0.6));
      const lean = t > L(T.queda) - 0.2;
      return [
        sofia(
          {
            sit: 1,
            pose: poseAt(t, [{at: 0, pose: 'coverFace'}, {at: sitAt + 0.3, pose: 'idle', dur: 0.6}, {at: L(T.queda) - 0.2, pose: 'leanIn', dur: 0.6}]),
            face: {expr: [k(0, 'cry'), k(sitAt + 0.4, 'sad'), k(L(T.queda), 'peace')], gaze: t > sitAt ? [0.8, 0] : [0, 0.6]},
            heartGlow: lean ? 0.7 : 0.2,
          },
          SOFA,
          {facing: t > sitAt ? [1, 0, 0.6] : [0.2, 0, 1]},
        ),
        mateo(
          {...w.rig, sit: w.walking ? undefined : sit, pose: t > sitAt + 0.5 ? 'offer' : 'idle', face: {expr: [k(0, 'worried'), k(sitAt + 0.6, 'peace')], gaze: [-0.8, 0]}, heartGlow: 0.6},
          w.at,
          {facing: w.walking ? w.facing : [-1, 0, 0.6], walking: w.walking, holding: 'mug'},
        ),
      ];
    },
  });
})();

// S10 re-gancho: latigazo a sus ojos
const s10: Shot3D = (() => {
  const start = cut(T.y4);
  const end = cut(T.cuando4);
  return shot('s10', start, end, {
    set: 'cafe',
    variant: 'day',
    in: 'whip',
    path: closeUp(SEAT_R, end - start, {h: SEATED_H}),
    cast: () => [sofia({sit: 1, face: {expr: 'doubt', gaze: [-0.7, 0]}, heartGlow: 0.4}, SEAT_R, {facing: [-0.2, 0, 1]})],
  });
})();

// S11 p4: Mateo amable con el mesero (rima con la apertura)
const s11: Shot3D = (() => {
  const start = cut(T.cuando4);
  const end = cut(T.mama);
  const d = end - start;
  return shot('s11', start, end, {
    set: 'cafe',
    variant: 'day',
    path: new CamPath({pos: [0.3, 1.5, 1.75], target: [0.35, 1.15, -1.7], fov: 46}).move(d, {pos: [0.35, 1.46, 1.4], fov: 43}, E.inOut),
    cast: (t) => [
      mateo({sit: 1, pose: t > 0.6 ? 'offer' : 'idle', face: {expr: [k(0, 'smile'), k(1.4, 'joy')], talk: t > 0.6 && t < 2.2 ? 0.6 : 0, gaze: [0.8, -0.4]}, heartGlow: 0.6}, SEAT_L, {facing: [1, 0, 0.15]}),
      waiter({face: {expr: [k(0, 'neutral'), k(1.0, 'joy')], gaze: [-0.7, 0.4]}}),
      sofia({sit: 1, face: {expr: [k(0, 'neutral'), k(1.4, 'smile')], gaze: [-0.8, 0.1]}, heartGlow: 0.5}, SEAT_R, {facing: [-0.4, 0, 1]}),
    ],
  });
})();

// S12 p4: en la cocina con su mamá
const s12: Shot3D = (() => {
  const start = cut(T.mama);
  const end = cut(T.ahi);
  return shot('s12', start, end, {
    set: 'kitchen',
    variant: 'evening',
    path: twoShot(ISLAND, ISLAND_R, end - start),
    cast: () => [
      mateo({face: {expr: 'laugh'}, heartGlow: 0.6}, ISLAND, {facing: [0.6, 0, 1], reach: {to: 'mom', part: 'shoulder'}}),
      mom({face: {expr: [k(0, 'smile'), k(0.8, 'laugh')]}}, ISLAND_R, {facing: [-0.5, 0, 1]}),
    ],
  });
})();

// S13 p4: Sofía lo mira; la luz de dentro sube ("cuando pase la emoción")
const s13: Shot3D = (() => {
  const start = cut(T.ahi);
  const end = cut(T.no5);
  const L = (abs: number) => abs - start;
  return shot('s13', start, end, {
    set: 'cafe',
    variant: 'day',
    path: closeUp(SEAT_R, end - start, {h: SEATED_H, side: -0.18}),
    cast: (t) => {
      const fill = Math.max(0, Math.min(1, (t - L(T.emocion) + 0.8) / 1.4));
      return [
        sofia(
          {sit: 1, face: {expr: [k(0, 'peace'), k(L(T.emocion), 'love')], gaze: [-0.8, 0.05], fill: {color: GOLD, amount: 0.7 * fill}, fx: [{kind: 'sparkle', at: L(T.emocion), color: '#FFF1B8'}]}, heartGlow: 0.4 + 0.5 * fill},
          SEAT_R,
          {facing: [-0.3, 0, 1]},
        ),
      ];
    },
  });
})();

// S14 cierre: parque al atardecer, de la mano; ella mira a cámara para "No me conformo"
const s14: Shot3D = (() => {
  const start = cut(T.no5);
  const end = T.end;
  const L = (abs: number) => abs - start;
  const walkS = walkPath([[-0.55, 0, -3.2], [-0.1, 0, -1.4], [0.15, 0, -0.2]], {at: 0, speed: 0.75});
  const walkM = walkPath([[0.15, 0, -3.3], [0.6, 0, -1.5], [0.85, 0, -0.3]], {at: 0, speed: 0.75});
  const y = (p: V3): V3 => [p[0], parkHeight(p[0], p[2]), p[2]];
  const hy = parkHeight(0.4, -0.3);
  const path = new CamPath({pos: [0.6, hy + 1.5, 2.6], target: [0.35, hy + 1.2, -1.2], fov: 40})
    .move(L(T.escribe), {pos: [0.55, hy + 1.45, 2.2], target: [0.4, hy + 1.2, -0.4], fov: 38}, E.inOut)
    .crane(end - start - L(T.escribe), {up: 0.9, back: 2.4, target: [0.4, hy + 1.3, -4], fov: 44});
  return shot('s14', start, end, {
    set: 'park',
    variant: 'sunset',
    in: 'dissolve',
    path,
    cast: (t) => {
      const s = walkS(t);
      const m = walkM(t);
      const looking = t > L(T.escribe) - 0.2;
      return [
        sofia(
          {...s.rig, face: {expr: [k(0, 'smile'), k(L(T.escribe), 'love')], gaze: looking ? [0, 0] : [0.7, 0], talk: 0}, heartGlow: 0.85, glowIntensity: 1},
          y(s.at),
          {facing: s.walking ? s.facing : looking ? [0, 0, 1] : [0.6, 0, 1], walking: s.walking, reach: {to: 'mateo', part: 'hand'}},
        ),
        mateo({...m.rig, face: {expr: 'smile', gaze: [-0.7, 0]}, heartGlow: 0.8}, y(m.at), {facing: m.walking ? m.facing : [-0.6, 0, 1], walking: m.walking}),
      ];
    },
  });
})();

export const CUALQUIERA_ES_DULCE_SHOTS: Shot3D[] = [s1, s1b, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14];

/* ── Capa del canal (gancho, subtítulos, monedas, re-gancho, comentario, música) ── */

const built = defineVideo({
  id: 'CualquieraEsDulce',
  title: 'Cualquiera es dulce al principio',
  template: 'listicle',
  analysis: A,
  narration: 'cualquiera-es-dulce.mp3',
  cast: 'modern',
  music: 'audio/music/gen/reflexion-final.mp3',
  thumbnailTitle: 'Cualquiera es [dulce] al principio',
  rehook: true,
  comment: {text: 'No me conformo', at: 'escribe'},
  text: `
#hook Cualquiera es dulce al principio, | pero cuatro momentos muestran | quién es de [verdad]. |
#s1 Y el último | casi nadie lo [mira]. |
#p1 Uno: cuando no tienes nada | que [ofrecer]. |
#p1b Si solo te busca | cuando le sirves, | cuando necesita un favor | o compañía, | eso no es [amor], | aunque se le parezca. | Es [conveniencia]. |
#p2 Dos: cuando [discuten]. | La persona correcta | no busca ganar | ni tener la última palabra. |
#p2b Busca la [paz], | y sabe pedir [perdón] | sin excusas, | aunque le cueste el orgullo. |
#p3 Tres: cuando te ve | en tu peor [día]. |
#p3b Cansada, | sin ganas, | sin maquillaje, | con el [corazón] hecho pedazos. |
#p3c No se [aleja] | ni te hace sentir una carga. | Se queda [contigo]. |
#rehook Y el cuarto | es el que más [importa]... |
#p4 Cuando nadie lo está [mirando]. | Fíjate cómo trata al mesero, | a su mamá, | a quien no puede darle | nada a [cambio]. |
#p4b Ahí no hay nada que [fingir]. | Así te va a tratar a ti | cuando pase la [emoción]. |
#close No te quedes con lo dulce. | Quédate con quien lo [demuestra]. |
#cta Escribe [No me conformo] | y envíaselo a esa amiga, | porque... |
`,
  sections: [
    {id: 'hook'},
    {id: 's1', transition: 'none'},
    {id: 'p1', point: 'Sin nada que ofrecer', transition: 'whip'},
    {id: 'p1b', transition: 'none'},
    {id: 'p2', point: 'Cuando discuten', transition: 'whip'},
    {id: 'p2b', transition: 'none'},
    {id: 'p3', point: 'Tu peor día', transition: 'crossfade'},
    {id: 'p3b', transition: 'none'},
    {id: 'p3c', transition: 'none'},
    {id: 'rehook', rehook: true, transition: 'whip'},
    {id: 'p4', point: 'Cuando nadie mira', verse: 'Lucas 16:10', transition: 'none'},
    {id: 'p4b', transition: 'none'},
    {id: 'close', verse: '1 Juan 3:18', transition: 'crossfade'},
    {id: 'cta', continue: true},
  ],
});

export const cualquieraEsDulce = {
  ...built,
  // miniatura: primer plano de Sofía cuando se le apaga la cara (p1), título arriba
  thumbnailAt: 16.4,
};
