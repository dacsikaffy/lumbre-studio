/**
 * ElUltimoAutobus: "Perdió el último autobús por diez segundos... y un año después le dio gracias a Dios." (61.3 s)
 * Tercer video 3D (dic. 2026). PRIMER guion de historia (formato de las referencias) y PRIMERO con la capa 'cinema'.
 * Tema probado: la puerta cerrada (GodClosesDoor, 268K TikTok). Locución: ElevenLabs "Abel", tensada a velocidad 1.0
 * (a 1.05 quedaba en 58.4 s). Loop: "…envíaselo a esa amiga, porque…" → "Perdió el último autobús…".
 *
 *   S1  APERTURA EN FRÍO: su cara bajo la lluvia, el autobús alejándose detrás (luces traseras)
 *   S2  adelanto: "un año después" — atardecer, su luz de dentro, mira arriba (destello)
 *   S3–S4  aniversario: se arregla en su cuarto · "o eso creía ella": Tomás riendo con otra en el salón
 *   S5–S6  corre por la acera; las puertas del autobús se cierran frente a ella y se va (pasa junto a cámara)
 *   S7–S9  empieza a llover fuerte; llamada perdida a Tomás; no contesta
 *   S10  sentada en los escalones de una casa, mira al cielo: "¿Por qué hoy?"
 *   S11–S12  la puerta se abre (luz cálida), Mateo con un paraguas · "¿Estás bien? Pasa"
 *   S13  cocina: hablan dos horas; su luz sube en "merece"
 *   S14–S16  mañana siguiente: mensaje de Vale con la foto; su cara: sorpresa → paz
 *   S17  la puerta encendida al atardecer: "se la cerró para abrirle otra"
 *   S18  hoy: los dos suben al autobús de la mano; ella mira a cámara para "Confío"
 * Anclas copiadas de los sets (este archivo no importa three.js: lo leen los scripts de Node).
 */
import analysis from '../narration/el-ultimo-autobus.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo} from '../../templates/defineVideo';
import type {Shot3D} from '../../world3d/Video3D';
import {CamPath, E} from '../../world3d/camera';
import {closeUp, coldOpen, highAngle, ots, twoShot} from '../../world3d/shots';
import {walkPath} from '../../world3d/acting';
import type {Actor3D} from '../../world3d/Stage3D';
import type {V3} from '../../world3d/core';
import {poseAt} from '../../characters/poses';
import type {FaceExpr, FaceKey} from '../../characters/Face';

const A = analysis as unknown as NarrationAnalysis;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const W = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`ElUltimoAutobus: palabra no encontrada "${needle}"`);
  return w.start;
};
const GOLD = '#FBBF24';
const k = (at: number, expr: FaceExpr): FaceKey => ({at, expr});

/* ── Tiempos de la locución ── */
const T = {
  y1: W('y', 2.8),
  era: W('era'),
  o: W('o', 9.3),
  sofia: W('sofia'),
  ve: W('ve', 12.5),
  cierran: W('cierran'),
  y3: W('y', 15.2),
  empieza: W('empieza'),
  una: W('una', 19),
  no: W('no', 21),
  se: W('se', 22),
  por: W('por', 26),
  entonces: W('entonces'),
  abre: W('abre'),
  estas: W('estas'),
  llama: W('llama'),
  dos2: W('dos', 35.5),
  merece: W('merece'),
  a: W('a', 40.4),
  foto: W('foto'),
  hora: W('hora', 46),
  dios3: W('dios', 48.8),
  abrirle: W('abrirle'),
  hoy: W('hoy', 53),
  escribe: W('escribe'),
  end: A.durationSec,
};
const LEAD = 0.15;
const cut = (sec: number) => +(sec - LEAD).toFixed(3);

/* ── Lugares (metros) ── */
// calle (STREET en src/world3d/Street.tsx): acera a lo largo de x en z ≈ −1.55, fachadas en z = −2.5, carril en z = 0
const SIDEWALK = -1.55;
const STEP: V3 = [0, 0, -2.05]; // escalón de la casa de la puerta (x = 0)
const DOOR_IN: V3 = [0, 0, -2.35];
const BUS_STOP_X = 4.8; // centro del autobús parado → puerta delantera en x = 8.0
// cuarto, salón, cocina
const BED_EDGE: V3 = [-0.25, 0, -0.35];
const BEDSIDE: V3 = [0.35, 0, -1.2];
const SOFA: V3 = [-0.35, 0, -1.55];
const SOFA_R: V3 = [0.45, 0, -1.55];
const K_SEAT_L: V3 = [1.05, 0, -1.5];
const K_SEAT_R: V3 = [1.85, 0, -1.5];
const SEATED_H = 1.36;

type Rig = Omit<Actor3D['rig'], 'role'>;
const sofia = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.65, name: 'sofia', rig: {outfit: 'dress', heartColor: GOLD, ...rig, role: 'female'}, ...extra});
const mateo = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.8, name: 'mateo', rig: {outfit: 'tshirt-jeans', ...rig, role: 'male'}, ...extra});
const tomas = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.82, name: 'tomas', rig: {outfit: 'jacket-jeans', ...rig, role: 'male'}, ...extra});
const other = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.66, name: 'otra', rig: {outfit: 'top-skirt', extra: 31, ...rig, role: 'female'}, ...extra});

const shot = (id: string, from: number, to: number, rest: Omit<Shot3D, 'id' | 'start' | 'end'>): Shot3D => ({id, start: from, end: to, ...rest});
const RAIN = {kind: 'rain' as const, box: [[-8, 0, -3], [14, 6, 6]] as [V3, V3]};
const DRIZZLE = {kind: 'drizzle' as const, box: [[-8, 0, -3], [14, 6, 6]] as [V3, V3]};

/* ── Carrera hacia el autobús (tiempo ABSOLUTO): llega a x = 6.6 justo cuando se cierran las puertas ── */
const RUN_FROM = T.sofia - 0.1;
const runAbs = walkPath([[-3.6, 0, SIDEWALK], [6.6, 0, SIDEWALK]], {at: 0, speed: (6.6 + 3.6) / Math.max(1.5, T.cierran - RUN_FROM - 0.2), stride: 1.7});
const run = (absT: number) => runAbs(absT - RUN_FROM);

/* ── Planos ── */

// S1 apertura en frío: su cara bajo la lluvia, el autobús alejándose detrás
const s1: Shot3D = (() => {
  const end = cut(T.y1);
  const AT: V3 = [2.0, 0, -1.5];
  return shot('s1', 0, end, {
    set: 'street',
    variant: 'rain',
    weather: DRIZZLE,
    bus: {x: 8.2, departAt: -0.5},
    path: coldOpen(AT, end, {h: 1.65, side: 1, punch: 0.75, dir: [-1.55, -0.5]}),
    hit: true,
    grade: {brightness: 1.12, contrast: 1.06},
    cast: () => [sofia({face: {expr: [k(0, 'shock'), k(0.4, 'sad')], gaze: [0.2, -0.1], fx: [{kind: 'tear', at: 0.45, side: 1}]}, heartGlow: 0.3}, AT, {facing: [-1, 0, -0.3]})],
  });
})();

// S2 adelanto "un año después": atardecer, su luz sube, mira al cielo
const s2: Shot3D = (() => {
  const start = cut(T.y1);
  const end = cut(T.era);
  const AT: V3 = [1.2, 0, -1.55];
  return shot('s2', start, end, {
    set: 'street',
    variant: 'dusk',
    in: 'flash',
    mood: 'hope',
    path: closeUp(AT, end - start, {h: 1.65, side: -0.25}),
    cast: (t) => [sofia({pose: 'lookUp', face: {expr: [k(0, 'peace'), k(0.9, 'joy')], gaze: [0, -0.7], fill: {color: GOLD, amount: Math.min(0.8, t * 0.4)}, fx: [{kind: 'sparkle', at: 1.0, color: '#FFF1B8'}]}, heartGlow: 0.9}, AT, {facing: [0.2, 0, 1]})],
  });
})();

// S3 aniversario: se arregla en su cuarto con una tarjeta
const s3: Shot3D = (() => {
  const start = cut(T.era);
  const end = cut(T.o);
  return shot('s3', start, end, {
    set: 'bedroom',
    variant: 'night',
    in: 'dissolve',
    path: new CamPath({pos: [0.95, 1.45, 1.6], target: [0.35, 1.2, -1.2], fov: 42}).pushIn(end - start, {to: {pos: [0.7, 1.42, 0.9], fov: 38}}),
    cast: () => [sofia({face: {expr: [k(0, 'smile'), k(1.6, 'love')], gaze: [0, 0.4]}, heartGlow: 0.7}, BEDSIDE, {facing: [0.2, 0, 1], holding: 'letter'})],
  });
})();

// S4 "o eso creía ella": Tomás riendo con otra en el salón
const s4: Shot3D = (() => {
  const start = cut(T.o);
  const end = cut(T.sofia);
  return shot('s4', start, end, {
    set: 'living',
    variant: 'night',
    in: 'whip',
    mood: 'tense',
    path: twoShot(SOFA, SOFA_R, end - start, {h: SEATED_H}),
    cast: () => [
      tomas({sit: 1, face: {expr: 'laugh', gaze: [0.8, 0]}}, SOFA, {facing: [1, 0, 0.6], reach: {to: 'otra', part: 'shoulder'}}),
      other({sit: 1, face: {expr: 'laugh', gaze: [-0.8, 0]}}, SOFA_R, {facing: [-1, 0, 0.6]}),
    ],
  });
})();

// S5 corre por la acera hacia el autobús parado (cámara detrás, siguiéndola)
const s5: Shot3D = (() => {
  const start = cut(T.sofia);
  const end = cut(T.ve);
  const d = end - start;
  const x0 = run(start).at[0];
  const x1 = run(end).at[0];
  return shot('s5', start, end, {
    set: 'street',
    variant: 'rain',
    in: 'whip',
    weather: DRIZZLE,
    bus: {x: BUS_STOP_X, doorsCloseAt: T.cierran - start + 0.2},
    path: new CamPath({pos: [x0 - 2.6, 1.55, -1.95], target: [x0 + 3, 1.25, -1.25], fov: 50}).move(d, {pos: [x1 - 2.4, 1.5, -1.95], target: [x1 + 3, 1.25, -1.25]}, E.linear),
    cast: (t) => {
      const r = run(start + t);
      return [sofia({...r.rig, face: {expr: 'worried'}, heartGlow: 0.4}, r.at, {facing: r.facing, walking: r.walking})];
    },
  });
})();

// S6 las puertas se cierran frente a ella y el autobús se va (pasa junto a la cámara)
const s6: Shot3D = (() => {
  const start = cut(T.ve);
  const end = cut(T.empieza);
  const L = (abs: number) => abs - start;
  return shot('s6', start, end, {
    set: 'street',
    variant: 'rain',
    weather: DRIZZLE,
    bus: {x: BUS_STOP_X, doorsCloseAt: L(T.cierran) + 0.15, departAt: L(T.y3) - 0.1},
    path: new CamPath({pos: [9.9, 1.5, -2.15], target: [7.4, 1.35, -1.35], fov: 46}).move(end - start, {pos: [9.6, 1.45, -2.15], target: [7.2, 1.35, -1.35], fov: 43}, E.inOut),
    cast: (t) => {
      const r = run(start + t);
      const stopped = !r.walking;
      return [
        sofia(
          {
            ...r.rig,
            pose: stopped ? poseAt(t, [{at: 0, pose: 'reach'}, {at: L(T.y3) + 0.4, pose: 'idle', dur: 0.5}]) : undefined,
            face: {expr: [k(0, 'worried'), k(L(T.cierran), 'shock'), k(L(T.y3) + 0.3, 'sad')], gaze: [0.6, 0]},
            heartGlow: 0.35,
          },
          r.at,
          {facing: stopped ? [1, 0, 0.6] : r.facing, walking: r.walking},
        ),
      ];
    },
  });
})();

// S7 empieza a llover fuerte: su cara mojada mirando el teléfono
const s7: Shot3D = (() => {
  const start = cut(T.empieza);
  const end = cut(T.una);
  const AT: V3 = [6.6, 0, SIDEWALK];
  return shot('s7', start, end, {
    set: 'street',
    variant: 'rain',
    weather: RAIN,
    path: closeUp(AT, end - start, {h: 1.65, side: 0.3}),
    cast: () => [sofia({face: {expr: 'sad', gaze: [0.2, 0.6]}, heartGlow: 0.3}, AT, {facing: [0, 0, 1], phone: true})],
  });
})();

// S8 llamada perdida
const s8: Shot3D = (() => {
  const start = cut(T.una);
  const end = cut(T.no);
  return shot('s8', start, end, {set: 'street', variant: 'rain', path: new CamPath({pos: [6.8, 1.4, 0.2], target: [6.6, 1.3, -1.55], fov: 36}).hold(end - start), cast: () => [], insert: {kind: 'missedCall', name: 'Tomás'}});
})();

// S9 no contesta
const s9: Shot3D = (() => {
  const start = cut(T.no);
  const end = cut(T.se);
  const AT: V3 = [6.6, 0, SIDEWALK];
  return shot('s9', start, end, {
    set: 'street',
    variant: 'rain',
    weather: RAIN,
    path: closeUp(AT, end - start, {h: 1.65, side: -0.3}),
    cast: () => [sofia({face: {expr: 'cry', fx: [{kind: 'tear', at: 0.1}]}, heartGlow: 0.2}, AT, {facing: [0, 0, 1], phone: true})],
  });
})();

// S10 sentada en los escalones de una casa cualquiera: "¿Por qué hoy?"
const s10: Shot3D = (() => {
  const start = cut(T.se);
  const end = cut(T.entonces);
  const L = (abs: number) => abs - start;
  return shot('s10', start, end, {
    set: 'street',
    variant: 'rain',
    weather: RAIN,
    mood: 'blue',
    in: 'dissolve',
    path: highAngle(STEP, end - start, {h: SEATED_H}),
    cast: (t) => [sofia({sit: 1, pose: t > L(T.por) - 0.8 ? 'lookUp' : 'slump', face: {expr: t > L(T.por) - 0.8 ? 'cry' : 'sad', gaze: t > L(T.por) - 0.8 ? [0, -0.8] : [0, 0.6]}, heartGlow: 0.15}, STEP, {facing: [0, 0, 1]})],
  });
})();

// S11 la puerta se abre: luz cálida; Mateo sale con un paraguas
const s11: Shot3D = (() => {
  const start = cut(T.entonces);
  const end = cut(T.estas);
  const L = (abs: number) => abs - start;
  const out = walkPath([DOOR_IN, [0.5, 0, -1.9]], {at: L(T.abre) + 0.3, speed: 0.8});
  return shot('s11', start, end, {
    set: 'street',
    variant: 'rain',
    weather: RAIN,
    lights: [{at: [0, 1.2, -2.3], size: 3.4, color: '#FFC88A', from: L(T.abre) - 0.1, fade: 0.7, to: [0.1, 0, -1.6]}],
    path: new CamPath({pos: [0.9, 1.25, 1.5], target: [0.15, 1.15, -2.0], fov: 44}).move(end - start, {pos: [0.75, 1.25, 1.1], fov: 41}, E.inOut),
    cast: (t) => {
      const w = out(t);
      const visible = t > L(T.abre) + 0.2;
      return [
        sofia({sit: 1, pose: 'slump', face: {expr: [k(0, 'sad'), k(L(T.abre) + 0.3, 'shock')], gaze: t > L(T.abre) ? [0.4, -0.5] : [0, 0.6]}, heartGlow: 0.2}, STEP, {facing: t > L(T.abre) + 0.3 ? [0.4, 0, 1] : [0, 0, 1]}),
        ...(visible ? [mateo({...w.rig, face: {expr: 'worried', gaze: [-0.6, 0.5]}, heartGlow: 0.6, visible: Math.min(1, (t - L(T.abre) - 0.2) / 0.4)}, w.at, {facing: w.walking ? w.facing : [-0.8, 0, 1], walking: w.walking, holding: 'umbrella'})] : []),
      ];
    },
  });
})();

// S12 "¿Estás bien? Pasa, te preparo un café" (sobre el hombro de Sofía)
const s12: Shot3D = (() => {
  const start = cut(T.estas);
  const end = cut(T.llama);
  const M: V3 = [0.5, 0, -1.9];
  return shot('s12', start, end, {
    set: 'street',
    variant: 'rain',
    weather: RAIN,
    lights: [{at: [0, 1.2, -2.3], size: 3.4, color: '#FFC88A', to: [0.1, 0, -1.6]}],
    path: ots(STEP, M, end - start, {h: SEATED_H}),
    cast: (t) => [
      mateo({pose: t > 0.9 ? 'offer' : 'idle', face: {expr: [k(0, 'worried'), k(0.9, 'smile')], talk: 0.7, gaze: [-0.7, 0.5]}, heartGlow: 0.7}, M, {facing: [-0.8, 0, 1], holding: 'umbrella'}),
      sofia({sit: 1, face: {expr: [k(0, 'sad'), k(1.4, 'peace')], gaze: [0.6, -0.5]}, heartGlow: 0.3}, STEP, {facing: [1, 0, 0.6]}),
    ],
  });
})();

// S13 cocina: hablan dos horas
const s13: Shot3D = (() => {
  const start = cut(T.llama);
  const end = cut(T.dos2) + 1.2;
  return shot('s13', start, end, {
    set: 'kitchen',
    variant: 'evening',
    in: 'dissolve',
    path: twoShot(K_SEAT_L, K_SEAT_R, end - start, {h: SEATED_H}),
    cast: (t) => [
      mateo({sit: 1, face: {expr: [k(0, 'smile'), k(1.6, 'laugh')], talk: t < 1.5 ? 0.6 : 0, gaze: [0.8, 0]}, heartGlow: 0.6}, K_SEAT_L, {facing: [0.6, 0, 1]}),
      sofia({sit: 1, face: {expr: [k(0, 'smile'), k(1.6, 'laugh')], talk: t > 1.5 ? 0.6 : 0, gaze: [-0.8, 0]}, heartGlow: 0.5}, K_SEAT_R, {facing: [-0.6, 0, 1]}),
    ],
  });
})();

// S13b su luz sube en "merece"
const s13b: Shot3D = (() => {
  const start = cut(T.dos2) + 1.2;
  const end = cut(T.a);
  const L = (abs: number) => abs - start;
  return shot('s13b', start, end, {
    set: 'kitchen',
    variant: 'evening',
    path: closeUp(K_SEAT_R, end - start, {h: SEATED_H, side: -0.2}),
    cast: (t) => {
      const fill = Math.max(0, Math.min(1, (t - L(T.merece) + 0.6) / 1.2));
      return [sofia({sit: 1, face: {expr: [k(0, 'smile'), k(L(T.merece), 'love')], gaze: [-0.8, 0], fill: {color: GOLD, amount: 0.75 * fill}}, heartGlow: 0.5 + 0.4 * fill}, K_SEAT_R, {facing: [-0.5, 0, 1]})];
    },
  });
})();

// S14 a la mañana siguiente: despierta con el teléfono
const s14: Shot3D = (() => {
  const start = cut(T.a);
  const end = cut(T.foto) + 0.3;
  return shot('s14', start, end, {
    set: 'bedroom',
    variant: 'dawn',
    in: 'dissolve',
    path: new CamPath({pos: [0.55, 1.25, 1.75], target: [-0.25, 1.0, -0.35], fov: 38}).pushIn(end - start, {to: {pos: [0.25, 1.2, 1.3], fov: 34}}),
    cast: () => [sofia({sit: 1, face: {expr: [k(0, 'smile'), k(1.6, 'doubt')], gaze: [0.2, 0.7]}, heartGlow: 0.5}, BED_EDGE, {facing: [0.2, 0, 1], phone: true})],
  });
})();

// S15 el mensaje de Vale con la foto
const s15: Shot3D = (() => {
  const start = cut(T.foto) + 0.3;
  const end = cut(T.hora);
  return shot('s15', start, end, {
    set: 'bedroom',
    variant: 'dawn',
    path: new CamPath({pos: [0.25, 1.2, 1.3], target: [-0.25, 1.0, -0.35], fov: 34}).hold(end - start),
    cast: () => [],
    insert: {
      kind: 'phoneChat',
      name: 'Vale',
      messages: [
        {from: 'them', text: 'Amiga... ¿ya viste esto?', at: 0.1},
        {from: 'them', text: 'Foto: Tomás anoche en la fiesta, con otra', at: 0.8},
        {from: 'them', text: 'Como a las 9...', at: 1.9},
      ],
    },
  });
})();

// S16 su cara: sorpresa → paz
const s16: Shot3D = (() => {
  const start = cut(T.hora);
  const end = cut(T.dios3);
  return shot('s16', start, end, {
    set: 'bedroom',
    variant: 'dawn',
    path: closeUp(BED_EDGE, end - start, {h: SEATED_H}),
    cast: () => [sofia({sit: 1, face: {expr: [k(0, 'shock'), k(1.3, 'peace')], gaze: [0.2, 0.6]}, heartGlow: 0.6}, BED_EDGE, {facing: [0.2, 0, 1], phone: true})],
  });
})();

// S17 la puerta encendida al atardecer: "se la cerró para abrirle otra"
const s17: Shot3D = (() => {
  const start = cut(T.dios3);
  const end = cut(T.hoy);
  const L = (abs: number) => abs - start;
  const AT: V3 = [0.15, 0, -1.45];
  return shot('s17', start, end, {
    set: 'street',
    variant: 'dusk',
    in: 'dissolve',
    mood: 'hope',
    lights: [{at: [0, 1.2, -2.3], size: 4.2, color: '#FFD8A0', from: L(T.abrirle) - 0.3, fade: 0.9, to: [0.1, 0, -1.4]}],
    path: new CamPath({pos: [0.55, 0.75, 1.1], target: [0.05, 1.55, -2.4], fov: 46}).move(end - start, {pos: [0.4, 0.8, 0.6], fov: 43}, E.inOut),
    cast: () => [sofia({face: {expr: 'peace'}, heartGlow: 0.9, glowIntensity: 1}, AT, {facing: [0, 0, -1]})],
  });
})();

// S18 hoy: suben juntos al autobús de la mano; ella mira a cámara para "Confío"
const s18: Shot3D = (() => {
  const start = cut(T.hoy);
  const end = T.end;
  const L = (abs: number) => abs - start;
  const wS = walkPath([[2.4, 0, -1.45], [6.6, 0, -1.45]], {at: 0, speed: 0.95});
  const wM = walkPath([[1.8, 0, -1.85], [6.0, 0, -1.85]], {at: 0, speed: 0.95});
  return shot('s18', start, end, {
    set: 'street',
    variant: 'dusk',
    bus: {x: BUS_STOP_X, doorsCloseAt: 99},
    path: new CamPath({pos: [11.0, 1.5, -1.95], target: [6.2, 1.3, -1.45], fov: 44}).move(end - start, {pos: [10.0, 1.5, -2.0], fov: 41}, E.inOut),
    cast: (t) => {
      const s = wS(t);
      const m = wM(t);
      const look = t > L(T.escribe) - 0.2;
      return [
        sofia({...s.rig, face: {expr: [k(0, 'smile'), k(L(T.escribe), 'love')], gaze: look ? [0, 0] : [-0.6, 0]}, heartGlow: 0.9}, s.at, {facing: s.walking ? s.facing : look ? [1, 0, 0.3] : [-0.5, 0, 0.6], walking: s.walking, reach: {to: 'mateo', part: 'hand'}}),
        mateo({...m.rig, face: {expr: 'smile', gaze: [0.6, 0]}, heartGlow: 0.8}, m.at, {facing: m.walking ? m.facing : [1, 0, 0.4], walking: m.walking}),
      ];
    },
  });
})();

export const EL_ULTIMO_AUTOBUS_SHOTS: Shot3D[] = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s13b, s14, s15, s16, s17, s18];

/* ── Capa del canal: 'cinema' (subtítulos de 1–3 palabras, sin título, sin monedas, sin versículo) ── */

const built = defineVideo({
  id: 'ElUltimoAutobus',
  title: 'Perdió el último autobús por diez segundos',
  template: 'story',
  overlay: 'cinema',
  analysis: A,
  narration: 'el-ultimo-autobus.mp3',
  cast: 'modern',
  music: 'audio/music/gen/maravilla-milagro.mp3',
  thumbnailTitle: 'Perdió el último [autobús]',
  rehook: false,
  comment: {text: 'Confío', at: 'escribe'},
  text: `
#hook Perdió el último [autobús] | por diez segundos... |
#s1 y un año después | le dio [gracias] a Dios. |
#s2 Era su [aniversario]. | Tomás la esperaba | al otro lado de la ciudad, | o eso [creía] ella. |
#s3 Sofía corre tres cuadras, | ve cómo las [puertas] se cierran | frente a ella, | y el autobús se va. |
#s4 Empieza a [llover]. | Le marca a Tomás. |
#s5 Una vez. | Dos veces. | No [contesta]. |
#s6 Se sienta en los escalones | de una casa cualquiera | y le reclama a Dios: | "¿Por qué [hoy]?" |
#s7 Entonces la [puerta] de esa casa | se abre. |
#s8 Un muchacho con un [paraguas]: | "¿Estás bien? Pasa, | te preparo un café". |
#s9 Se llama [Mateo]. | Hablan dos horas. | De la vida, | de Dios, | de lo que ella de verdad [merece]. |
#s10 A la mañana siguiente, | una amiga le manda una [foto]: |
#s11 Tomás en una fiesta, | [abrazado] de otra. |
#s12 A la hora exacta | en que ella iba a [llegar]. |
#s13 Dios no le cerró esa [puerta] | para castigarla. |
#s14 Se la cerró | para [abrirle] otra. |
#s15 Hoy, Mateo y ella | toman ese autobús juntos, | cada [viernes]. |
#cta Escribe [Confío] | y envíaselo a esa amiga, | porque... |
`,
  sections: [
    {id: 'hook'},
    {id: 's1'},
    {id: 's2'},
    {id: 's3'},
    {id: 's4'},
    {id: 's5'},
    {id: 's6'},
    {id: 's7'},
    {id: 's8'},
    {id: 's9'},
    {id: 's10'},
    {id: 's11'},
    {id: 's12'},
    {id: 's13'},
    {id: 's14'},
    {id: 's15'},
    {id: 'cta', continue: true},
  ],
});

export const elUltimoAutobus = {
  ...built,
  // miniatura: su cara bajo la lluvia con el autobús detrás (apertura)
  thumbnailAt: 1.6,
};
