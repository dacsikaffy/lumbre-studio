/**
 * DiosNoTeDejaVolver: "¿Por qué Dios no te deja volver con esa persona? La quinta razón nadie te la dice." (62.0 s)
 * Secuela de «¿Por qué Dios te alejó de esa persona?» (LoQueDiosVio: 5.3K TikTok a las 22 h, 2.4 % compartidos, el mejor).
 * Mismo formato ganador (pregunta en "tú" + 5 razones + re-gancho + giro + rescate), con la apertura en frío y la capa cine.
 * Locución: public/dios-no-te-deja-volver.mp3 (ElevenLabs, voz FEMENINA, primera prueba; tensada de 67.8 s a 1.05).
 * Loop: "…envíaselo a quien todavía se pregunta…" → "¿Por qué Dios no te deja volver con esa persona?".
 *
 * Sofía = "tú". Tomás = "esa persona".
 *   S1  APERTURA EN FRÍO: primer plano de Sofía en el sofá, de noche; el móvil vibra a 0.3 s → sorpresa, punch
 *   S1b el mensaje: "Te extraño" · "¿Hablamos?" (el gancho, en imagen)
 *   S2–S3 p1  RECUERDO: café de día, riendo con Tomás ("los buenos días") · salón de noche: él con el móvil, ella sola
 *   S4–S6 p2  cuarto al amanecer: busca el móvil por costumbre · su "Buenos días ☀️" en visto · deja el móvil, su luz sube
 *   S7–S9 p3  coche: la reconciliación feliz · el mismo plano, otra vez tenso · órbita a su alrededor ("círculos")
 *   S10–S11 p4  cocina: sostiene la taza de él · la deja y abre las manos; su luz sube
 *   S12 re-gancho: latigazo a sus ojos
 *   S13–S14 p5  capilla: camina por el pasillo hacia la cruz ("vuelvas… a Él") · de rodillas, paz
 *   S15 rescate: la puerta que no se abre (calle al atardecer); se da la vuelta en paz
 *   S16 cierre: parque al amanecer, luz dorada; mira a cámara para "Confío"; el loop vuelve al sofá
 * Anclas copiadas de los sets (este archivo no puede importar three.js: lo leen los scripts de Node).
 */
import analysis from '../narration/dios-no-te-deja-volver.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo} from '../../templates/defineVideo';
import type {Shot3D} from '../../world3d/Video3D';
import {CamPath, E} from '../../world3d/camera';
import {closeUp, coldOpen, twoShot} from '../../world3d/shots';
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
  if (!w) throw new Error(`DiosNoTeDejaVolver: palabra no encontrada "${needle}"`);
  return w.start;
};
const GOLD = '#FBBF24';
const k = (at: number, expr: FaceExpr): FaceKey => ({at, expr});

/* ── Tiempos de la locución ── */
const T = {
  la: W('la', 2.5),
  uno: W('uno'),
  el1: W('el', 9.8),
  sola: W('sola'),
  dos: W('dos', 13),
  mensaje: W('mensaje'),
  y2: W('y', 20.5),
  dar: W('dar', 22),
  perderte: W('perderte'),
  tres: W('tres', 24),
  y3: W('y', 27.5),
  pregunta: W('pregunta', 30),
  dios3: W('dios', 31),
  circulos: W('circulos'),
  cuatro: W('cuatro'),
  no4: W('no', 37),
  llenas: W('llenas'),
  viejo: W('viejo'),
  y5: W('y', 40.4),
  dios5: W('dios', 43),
  el5: W('el', 45.4),
  esa5: W('esa', 46),
  seguro: W('seguro'),
  poreso: W('por', 50.3),
  abre: W('abre'),
  no6: W('no', 52.4),
  ama: W('ama', 54.4),
  escribe: W('escribe'),
  end: A.durationSec,
};
const LEAD = 0.15;
const cut = (sec: number) => +(sec - LEAD).toFixed(3);

/* ── Lugares (metros) ── */
const SOFA: V3 = [-0.35, 0, -1.55];
const SOFA_R: V3 = [0.45, 0, -1.55];
const SEAT_L: V3 = [-0.2, 0, -1.55]; // café
const SEAT_R: V3 = [0.9, 0, -1.55];
const BED_EDGE: V3 = [-0.25, 0, -0.35];
const DRIVER: V3 = [-0.42, 0.05, -0.05];
const PASSENGER: V3 = [0.42, 0.05, -0.05];
// cocina: DELANTE de la isla (detrás, la encimera le tapaba las manos y la taza)
const ISLAND: V3 = [-1.0, 0, -0.8];
const MID_ROOM: V3 = [0.2, 0, -0.6];
// capilla (CHURCH en src/world3d/Church.tsx)
const AISLE = (z: number): V3 => [0, 0, z];
const KNEEL: V3 = [0, 0, -4.35];
const CROSS: V3 = [0, 2.9, -6.25];
// calle (STREET): puerta de la casa en x = 0, fachada en z = −2.5
const AT_DOOR: V3 = [0, 0, -1.9];
const SEATED_H = 1.36;

type Rig = Omit<Actor3D['rig'], 'role'>;
const sofia = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.65, name: 'sofia', rig: {outfit: 'dress', heartColor: GOLD, ...rig, role: 'female'}, ...extra});
const tomas = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.82, name: 'tomas', rig: {outfit: 'jacket-jeans', ...rig, role: 'male'}, ...extra});

/** Plano simple: inicio/fin absolutos, el resto de campos. */
const shot = (id: string, from: number, to: number, rest: Omit<Shot3D, 'id' | 'start' | 'end'>): Shot3D => ({id, start: from, end: to, ...rest});

/* ── Planos ── */

// S1 apertura en frío: el móvil vibra en su mano y le cambia la cara
const s1: Shot3D = (() => {
  const start = 0;
  const end = cut(T.la);
  return shot('s1', start, end, {
    set: 'living',
    variant: 'night',
    path: coldOpen(SOFA, end - start, {h: SEATED_H, side: -1, punch: 0.75}),
    hit: true,
    grade: {brightness: 1.14, contrast: 1.06},
    cast: () => [
      sofia({sit: 1, face: {expr: [k(0, 'sad'), k(0.3, 'shock'), k(1.2, 'doubt')], gaze: [0.2, 0.7], fx: [{kind: 'shock', at: 0.3, until: 1.1}]}, heartGlow: 0.35}, SOFA, {phone: true, facing: [0.2, 0, 1]}),
    ],
  });
})();

// S1b el mensaje de Tomás
const s1b: Shot3D = (() => {
  const start = cut(T.la);
  const end = cut(T.uno);
  return shot('s1b', start, end, {
    set: 'living',
    variant: 'night',
    path: new CamPath({pos: [-0.1, 1.2, 0.2], target: [-0.35, 0.95, -1.55], fov: 36}).hold(end - start),
    cast: () => [],
    insert: {
      kind: 'phoneChat',
      name: 'Tomás',
      messages: [
        {from: 'them', text: 'Te extraño', at: 0.1},
        {from: 'them', text: '¿Hablamos?', at: 1.0},
      ],
    },
  });
})();

// S2 p1 recuerdo: los buenos días (café, riendo)
const s2: Shot3D = (() => {
  const start = cut(T.uno);
  const end = cut(T.el1);
  return shot('s2', start, end, {
    set: 'cafe',
    variant: 'day',
    memory: true,
    in: 'whip',
    path: new CamPath({pos: [0.35, 1.35, 1.9], target: [0.35, 1.05, -1.55], fov: 42}).orbit(end - start, {center: [0.35, 1.0, -1.55], degrees: 16, dolly: -0.35}),
    cast: (t) => [
      tomas({sit: 1, face: {expr: [k(0, 'smile'), k(1.2, 'laugh'), k(3.0, 'smile')], talk: t < 1.2 ? 0.8 : 0, gaze: [0.85, 0]}, heartGlow: 0.3}, SEAT_L, {facing: [1, 0, 0.4]}),
      sofia({sit: 1, face: {expr: [k(0, 'joy'), k(1.3, 'laugh'), k(3.2, 'love')], gaze: [-0.85, 0]}, heartGlow: 0.6}, SEAT_R, {facing: [-1, 0, 0.4]}),
    ],
  });
})();

// S3 p1 recuerdo: las noches en que se sintió sola a su lado
const s3: Shot3D = (() => {
  const start = cut(T.el1);
  const end = cut(T.dos);
  const L = (abs: number) => abs - start;
  return shot('s3', start, end, {
    set: 'living',
    variant: 'night',
    memory: true,
    mood: 'blue',
    path: twoShot(SOFA, SOFA_R, end - start, {h: SEATED_H}),
    cast: () => [
      sofia({sit: 1, face: {expr: [k(0, 'neutral'), k(0.8, 'worried'), k(L(T.sola), 'sad')], gaze: [0.85, 0]}, heartGlow: 0.2, glowIntensity: 0.6}, SOFA, {facing: [1, 0, 0.6]}),
      tomas({sit: 1, face: {expr: 'neutral', gaze: [0.1, 0.8]}, heartGlow: 0.1, tintColor: '#5A7BE0', tintAmount: 0.5}, SOFA_R, {phone: true, facing: [0.2, 0, 1]}),
    ],
  });
})();

// S4 p2 cuarto al amanecer: busca el móvil por costumbre
const s4: Shot3D = (() => {
  const start = cut(T.dos);
  const end = cut(T.mensaje);
  return shot('s4', start, end, {
    set: 'bedroom',
    variant: 'dawn',
    in: 'whip',
    path: new CamPath({pos: [0.55, 1.25, 1.75], target: [-0.25, 1.0, -0.35], fov: 40}).pushIn(end - start, {to: {pos: [0.25, 1.2, 1.25], fov: 35}}),
    cast: (t) => [sofia({sit: 1, pose: t < 0.9 ? 'wipeTear' : 'idle', face: {expr: [k(0, 'neutral'), k(1.0, 'smile'), k(2.8, 'doubt')], gaze: t < 0.9 ? [0.3, -0.2] : [0.2, 0.7]}, heartGlow: 0.4}, BED_EDGE, {phone: t > 0.9, facing: [0.2, 0, 1]})],
  });
})();

// S5 p2 su "Buenos días" en visto
const s5: Shot3D = (() => {
  const start = cut(T.mensaje);
  const end = cut(T.y2);
  return shot('s5', start, end, {
    set: 'bedroom',
    variant: 'dawn',
    path: new CamPath({pos: [0.25, 1.2, 1.25], target: [-0.25, 0.95, -0.35], fov: 35}).hold(end - start),
    cast: () => [],
    insert: {kind: 'phoneChat', name: 'Tomás', messages: [{from: 'me', text: 'Buenos días ☀️', at: 0.15}], seenAt: 1.0},
  });
})();

// S6 p2 deja el móvil y mira la luz de la mañana: su luz sube
const s6: Shot3D = (() => {
  const start = cut(T.y2);
  const end = cut(T.tres);
  const L = (abs: number) => abs - start;
  const turn = L(T.dar) - 0.3;
  return shot('s6', start, end, {
    set: 'bedroom',
    variant: 'dawn',
    path: closeUp(BED_EDGE, end - start, {h: SEATED_H}),
    cast: (t) => {
      const lit = Math.max(0, Math.min(1, (t - turn) / 1.2));
      return [
        sofia(
          {
            sit: 1,
            pose: t > L(T.perderte) ? 'handHeart' : 'idle',
            face: {expr: [k(0, 'sad'), k(turn, 'peace'), k(L(T.perderte) + 0.2, 'smile')], gaze: t > turn ? [-0.6, -0.4] : [0.2, 0.7], fx: [{kind: 'sparkle', at: L(T.perderte)}], fill: {color: GOLD, amount: 0.5 * lit}},
            heartGlow: 0.2 + 0.8 * lit,
          },
          BED_EDGE,
          {phone: t < 0.6, facing: [0.2, 0, 1]},
        ),
      ];
    },
  });
})();

// S7 p3 coche: la reconciliación ("volviste una vez")
const CAR_PATH = (d: number) => new CamPath({pos: [0.3, 1.5, 3.4], target: [0, 1.05, -0.2], fov: 40}).pushIn(d, {to: {pos: [0.15, 1.42, 2.8], fov: 37}});
const s7: Shot3D = (() => {
  const start = cut(T.tres);
  const end = cut(T.y3);
  return shot('s7', start, end, {
    set: 'car',
    variant: 'night',
    in: 'whip',
    path: CAR_PATH(end - start),
    cast: (t) => [
      tomas({sit: 1, face: {expr: [k(0, 'smile'), k(1.6, 'laugh')], talk: t < 1.5 ? 0.8 : 0, gaze: [0.8, 0]}, heartGlow: 0.3}, DRIVER, {facing: [1, 0, 0.7]}),
      sofia({sit: 1, face: {expr: [k(0, 'smile'), k(1.8, 'joy')], gaze: [-0.8, 0]}, heartGlow: 0.55}, PASSENGER, {facing: [-1, 0, 0.7]}),
    ],
  });
})();

// S8 p3 el mismo plano, otra vez: él con el móvil, ella mira por la ventana ("la misma pregunta")
const s8: Shot3D = (() => {
  const start = cut(T.y3);
  const end = cut(T.dios3);
  const L = (abs: number) => abs - start;
  return shot('s8', start, end, {
    set: 'car',
    variant: 'night',
    in: 'flash',
    mood: 'blue',
    path: CAR_PATH(end - start),
    cast: () => [
      tomas({sit: 1, face: {expr: 'neutral', gaze: [0.1, 0.8]}, heartGlow: 0.1}, DRIVER, {phone: true, facing: [0, 0, 1]}),
      sofia({sit: 1, pose: 'armsCrossed', face: {expr: [k(0, 'sad'), k(L(T.pregunta), 'doubt')], gaze: [0.8, -0.1]}, heartGlow: 0.2}, PASSENGER, {facing: [0.4, 0, 1]}),
    ],
  });
})();

// S9 p3 "Dios no quiere que vivas en círculos": la cámara gira a su alrededor y se detiene; ella levanta la vista
const s9: Shot3D = (() => {
  const start = cut(T.dios3);
  const end = cut(T.cuatro);
  const L = (abs: number) => abs - start;
  const head: V3 = [MID_ROOM[0], 1.35, MID_ROOM[2]];
  const stop = L(T.circulos) + 0.4;
  return shot('s9', start, end, {
    set: 'living',
    variant: 'night',
    in: 'dissolve',
    path: new CamPath({pos: [1.6, 1.6, 0.6], target: head, fov: 40}).orbit(stop, {center: head, degrees: -70, dolly: -0.4, ease: E.inOut}).hold(Math.max(0.2, end - start - stop), {drift: [0, 0.03, -0.05]}),
    cast: (t) => [
      sofia({pose: t > stop - 0.3 ? 'lookUp' : 'slump', face: {expr: [k(0, 'worried'), k(stop - 0.3, 'peace')], gaze: t > stop - 0.3 ? [0, -0.6] : [0, 0.6]}, heartGlow: t > stop ? 0.6 : 0.2}, MID_ROOM),
    ],
  });
})();

// S10 p4 cocina: sostiene la taza de él
const s10: Shot3D = (() => {
  const start = cut(T.cuatro);
  const end = cut(T.no4);
  return shot('s10', start, end, {
    set: 'kitchen',
    variant: 'evening',
    in: 'whip',
    path: new CamPath({pos: [-0.5, 1.4, 1.9], target: [-1.0, 1.05, -0.8], fov: 40}).pushIn(end - start, {to: {pos: [-0.7, 1.38, 1.3], fov: 36}}),
    cast: () => [sofia({face: {expr: [k(0, 'sad'), k(1.8, 'worried')], gaze: [0.3, 0.6]}, heartGlow: 0.25}, ISLAND, {holding: 'mug', facing: [0.3, 0, 1]})],
  });
})();

// S11 p4 la deja y abre las manos: su luz sube
const s11: Shot3D = (() => {
  const start = cut(T.no4);
  const end = cut(T.y5);
  const L = (abs: number) => abs - start;
  const drop = L(T.viejo) - 0.2;
  return shot('s11', start, end, {
    set: 'kitchen',
    variant: 'evening',
    path: new CamPath({pos: [-0.3, 1.3, 2.1], target: [-1.0, 1.05, -0.8], fov: 44}).move(end - start, {pos: [-0.55, 1.45, 1.6], target: [-1.0, 1.2, -0.8], fov: 42}, E.inOut),
    cast: (t) => {
      const lit = Math.max(0, Math.min(1, (t - drop) / 1.0));
      return [
        sofia(
          {
            pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: drop + 0.2, pose: 'offer', dur: 0.5}]),
            face: {expr: [k(0, 'worried'), k(L(T.llenas), 'sad'), k(drop + 0.3, 'peace'), k(drop + 1.2, 'smile')], gaze: t > drop ? [0, -0.3] : [0.3, 0.6], fx: [{kind: 'sparkle', at: drop + 0.4}], fill: {color: GOLD, amount: 0.45 * lit}},
            heartGlow: 0.25 + 0.75 * lit,
          },
          ISLAND,
          {holding: t < drop ? 'mug' : undefined, facing: [0.3, 0, 1]},
        ),
      ];
    },
  });
})();

// S12 re-gancho: latigazo a sus ojos
const s12: Shot3D = (() => {
  const start = cut(T.y5);
  const end = cut(T.dios5);
  const head: V3 = [ISLAND[0], 1.48, ISLAND[2]];
  return shot('s12', start, end, {
    set: 'kitchen',
    variant: 'evening',
    in: 'whip',
    path: new CamPath({pos: [-0.75, 1.5, 0.8], target: head, fov: 40}).pushIn(end - start, {to: {pos: [-0.9, 1.49, 0.05], target: head, fov: 30}}),
    cast: () => [sofia({face: {expr: [k(0, 'shock'), k(1.2, 'worried')], fx: [{kind: 'shock', at: 0.05}], gaze: [0, 0]}, heartGlow: 0.4}, ISLAND, {facing: [0.3, 0, 1]})],
  });
})();

// S13 p5 capilla: camina por el pasillo hacia la cruz ("vuelvas… pero a Él")
const s13: Shot3D = (() => {
  const start = cut(T.dios5);
  const end = cut(T.esa5);
  const L = (abs: number) => abs - start;
  const walk = walkPath([AISLE(-1.2), AISLE(-3.9)], {at: 0, speed: 1.0});
  return shot('s13', start, end, {
    set: 'church',
    variant: 'weekday',
    in: 'dissolve',
    lights: [{at: CROSS, size: 3.6, color: '#FFE2A0', from: L(T.el5) - 0.3, fade: 0.6, opacity: 0.8}],
    path: new CamPath({pos: [0.35, 1.55, 0.9], target: [0, 1.6, -5.5], fov: 44}).move(end - start, {pos: [0.25, 1.5, -0.6], target: [0, 1.9, -5.8], fov: 42}, E.inOut),
    cast: (t) => {
      const w = walk(t);
      return [sofia({...w.rig, face: {expr: 'peace'}, heartGlow: 0.4 + 0.4 * Math.min(1, Math.max(0, t - L(T.el5)))}, w.at, {facing: w.walking ? w.facing : [0, 0, -1], walking: w.walking})];
    },
  });
})();

// S14 p5 de rodillas ante la cruz: "tu lugar seguro"
const s14: Shot3D = (() => {
  const start = cut(T.esa5);
  const end = cut(T.poreso);
  const L = (abs: number) => abs - start;
  return shot('s14', start, end, {
    set: 'church',
    variant: 'weekday',
    lights: [{at: CROSS, size: 3.6, color: '#FFE2A0', opacity: 0.8}],
    // de rodillas de cara a cámara, la cruz encendida detrás (de lado se veía la pared, no la cruz)
    path: new CamPath({pos: [0.25, 1.05, -1.6], target: [0, 1.5, -5.2], fov: 44}).pushIn(end - start, {to: {pos: [0.15, 1.0, -2.4], target: [0, 1.4, -5.2], fov: 42}}),
    cast: (t) => {
      const lit = Math.max(0, Math.min(1, (t - L(T.seguro) + 1.4) / 1.4));
      return [
        sofia(
          {
            posture: 'kneeling',
            pose: 'kneelPray',
            face: {expr: [k(0, 'sad'), k(1.6, 'peace'), k(L(T.seguro), 'smile')], gaze: [0, -0.5], fx: [{kind: 'tear', at: 0.3, until: 2.0}], fill: {color: GOLD, amount: 0.5 * lit}},
            heartGlow: 0.35 + 0.65 * lit,
          },
          KNEEL,
          {facing: [0, 0, 1]},
        ),
      ];
    },
  });
})();

// S15 rescate: la puerta que no se abre; se da la vuelta en paz
const s15: Shot3D = (() => {
  const start = cut(T.poreso);
  const end = cut(T.no6);
  const L = (abs: number) => abs - start;
  const turn = L(T.abre) + 0.1;
  return shot('s15', start, end, {
    set: 'street',
    variant: 'dusk',
    in: 'dissolve',
    path: new CamPath({pos: [0.7, 1.45, 1.4], target: [0, 1.3, -2.3], fov: 42}).pushIn(end - start, {to: {pos: [0.5, 1.42, 0.8], fov: 40}}),
    cast: (t) => [
      sofia(
        {pose: t < turn ? 'reach' : 'idle', face: {expr: [k(0, 'sad'), k(turn + 0.2, 'peace')], gaze: [0, 0]}, heartGlow: t > turn ? 0.6 : 0.3},
        AT_DOOR,
        {facing: t < turn ? [0, 0, -1] : [0.3, 0, 1]},
      ),
    ],
  });
})();

// S16 cierre: parque al amanecer, la luz dorada sube; mira a cámara para "Confío"
const s16: Shot3D = (() => {
  const start = cut(T.no6);
  const end = T.end;
  const L = (abs: number) => abs - start;
  const at: V3 = [0, parkHeight(0, -0.2), -0.2];
  const head: V3 = [0, at[1] + 1.45, -0.2];
  const path = new CamPath({pos: [0.3, at[1] + 1.45, 1.6], target: head, fov: 36})
    .hold(L(T.ama) - 0.4, {drift: [0.08, 0.02, 0.12]})
    .crane(L(T.escribe) - L(T.ama) + 0.4, {up: 1.0, back: 2.6, target: [0, at[1] + 1.5, -4], fov: 44})
    .move(end - start - L(T.escribe), {pos: [0.15, at[1] + 1.5, 1.9], target: head, fov: 38}, E.inOut);
  return shot('s16', start, end, {
    set: 'park',
    variant: 'dawn',
    in: 'flash',
    path,
    cast: (t) => {
      const fill = Math.max(0, Math.min(1, (t - L(T.ama)) / 1.2));
      const looking = t > L(T.escribe) - 0.1;
      return [
        sofia(
          {
            pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: L(T.ama), pose: 'praise', dur: 0.6}, {at: L(T.escribe), pose: 'idle', dur: 0.6}]),
            heartGlow: Math.min(1, 0.4 + fill),
            face: {
              expr: [k(0, 'cry'), k(1.2, 'peace'), k(L(T.ama), 'joy'), k(L(T.escribe), 'smile'), k(L(T.escribe) + 1.6, 'love')],
              fx: [{kind: 'tear', at: 0, until: 1.2}, {kind: 'sparkle', at: L(T.ama), color: '#FFF1B8'}],
              fill: {color: GOLD, amount: 0.8 * fill * (looking ? 0.6 : 1)},
              gaze: looking ? [0, 0] : [0, -0.5],
            },
          },
          at,
        ),
      ];
    },
  });
})();

export const DIOS_NO_TE_DEJA_VOLVER_SHOTS: Shot3D[] = [s1, s1b, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16];

/* ── Capa del canal: capa cine (1–3 palabras), número del punto, comentario, música ── */

const built = defineVideo({
  id: 'DiosNoTeDejaVolver',
  title: '¿Por qué Dios no te deja volver con esa persona?',
  template: 'listicle',
  overlay: 'cinema',
  analysis: A,
  narration: 'dios-no-te-deja-volver.mp3',
  cast: 'modern',
  music: 'audio/music/gen/esperanza-crece.mp3',
  thumbnailTitle: '¿Por qué Dios no te deja [volver]?',
  rehook: true,
  comment: {text: 'Confío', at: 'escribe'},
  text: `
#hook ¿Por qué Dios no te deja | volver con esa [persona]? |
#s1 La quinta razón | nadie te la [dice]. |
#p1 Uno: Él [recuerda] | lo que tú olvidaste. |
#p1b Tú extrañas | los buenos días… | Él también vio las noches | en que te sentiste [sola] | a su lado. |
#p2 Dos: no extrañas | a esa persona, | extrañas la [costumbre]. |
#p2b El mensaje | de buenos días, | tener a alguien. |
#p2c Y eso Dios | te lo puede [dar] | sin que vuelvas | a perderte. |
#p3 Tres: ya lo [intentaste]. | Volviste una vez, | y otra, | y cada vez regresaste | a la misma pregunta. |
#p3b Dios no quiere | que vivas en [círculos]. |
#p4 Cuatro: lo que viene | no [cabe] | en lo que dejaste. |
#p4b No puedes recibir | algo nuevo | con las manos llenas | de lo [viejo]. |
#rehook Y la quinta | es la que nadie | te [dice]... |
#p5 Dios sí quiere | que vuelvas… | pero a [Él]. |
#p5b Esa persona | era tu refugio, | y Él quiere volver | a ser tu lugar [seguro]. |
#rescue Por eso esa [puerta] | no se abre. | No porque no te ame, | sino porque te [ama] demasiado | para dejarte volver | a donde te perdiste. |
#cta Escribe [Confío] | y envíaselo | a quien todavía | se pregunta... |
`,
  sections: [
    {id: 'hook'},
    {id: 's1', transition: 'none'},
    {id: 'p1', point: 'Él recuerda', transition: 'whip'},
    {id: 'p1b', transition: 'none'},
    {id: 'p2', point: 'La costumbre', transition: 'whip'},
    {id: 'p2b', transition: 'none'},
    {id: 'p2c', transition: 'none'},
    {id: 'p3', point: 'Ya lo intentaste', transition: 'whip'},
    {id: 'p3b', transition: 'none'},
    {id: 'p4', point: 'No cabe', transition: 'whip'},
    {id: 'p4b', transition: 'none'},
    {id: 'rehook', rehook: true, transition: 'whip'},
    {id: 'p5', point: 'Vuelve a Él', transition: 'crossfade'},
    {id: 'p5b', transition: 'none'},
    {id: 'rescue', transition: 'crossfade'},
    {id: 'cta', continue: true},
  ],
});

export const diosNoTeDejaVolver = {
  ...built,
  // miniatura: primer plano de Sofía cuando vibra el móvil (apertura), título arriba
  thumbnailAt: 1.6,
};
