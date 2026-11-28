/**
 * VIDEO 2 — "¿Por qué Dios a veces te aleja de alguien que tú querías tanto?"
 * Locución: public/narration2.mp3 (65.46 s). Tiempos reales: src/data/narration/god-closes-door.json
 * (npm run narration -- public/narration2.mp3 god-closes-door). Elenco moderno (relaciones).
 *
 * El cierre ("…y se pregunta…") vuelve al gancho ("¿Por qué Dios…?") → loop narrativo.
 */
import analysis from '../narration/god-closes-door.json';
import type {EnvironmentSpec, SceneSpec, ScriptData} from '../types';
import type {StageProps} from '../../metaphors/StageScene';
import {buildNarration, type NarrationAnalysis} from '../../engine/narration';
import {METAPHORS} from '../../metaphors/presets';

const A = analysis as unknown as NarrationAnalysis;

const TEXT = `
¿Por qué Dios a veces te [aleja] | de alguien que tú querías tanto? |
Cuando una relación se [rompe] | aunque diste todo de ti, | sientes que perdiste... |
pero en la Biblia, | una [puerta] cerrada | casi nunca es un castigo: | es un [rescate]. |
Primero: Dios [escucha] | conversaciones que tú no oyes. |
Mientras tú solo ves | las [promesas] bonitas de hoy, | Él ya vio la [traición] | que te esperaba más adelante. |
Segundo: no puedes [forzar] un corazón | que no quiere cambiar. |
A veces duele tanto alejarse | que [lloras] toda la noche... |
hasta que Dios te [detiene] | y te muestra que ya tenía | preparado algo [mejor]. |
Y tercero: lo que hoy sientes | como un [rechazo], | en realidad es [espacio]. |
Si tus manos siguen aferradas | a un vaso [roto] que te corta, | jamás podrás [recibir] lo que viene. |
Pero aquí está la [promesa]: | Dios nunca te pide que [sueltes] algo | sin tener listo algo mejor | para reemplazártelo. |
Envíaselo a ese amigo | que hoy necesita entender | por qué no funcionó, | y se [pregunta]...
`;

export const N = buildNarration(A, TEXT);
const K = N.kw;
const W = N.word;
export const FPS = 60;
export const DURATION_IN_FRAMES = N.durationInFrames;

/** Beats (segundos absolutos) que comparten escenas, sonido y cámara. */
export const B = (() => {
  const b = {
    aleja: K('aleja'),
    cuando: W('Cuando'),
    rompe: K('rompe'),
    sientes: W('sientes'),
    biblia: W('Biblia'),
    puerta: K('puerta'),
    rescate: K('rescate'),
    primero: W('Primero'),
    escucha: K('escucha'),
    mientras: W('Mientras'),
    promesas: K('promesas'),
    traicion: K('traición'),
    segundo: W('Segundo'),
    forzar: K('forzar'),
    lloras: K('lloras'),
    hasta: W('hasta'),
    detiene: K('detiene'),
    mejor: K('mejor'),
    tercero: W('tercero'),
    rechazo: K('rechazo'),
    espacio: K('espacio'),
    manos: W('manos'),
    roto: K('roto'),
    jamas: W('jamás'),
    recibir: K('recibir'),
    sueltes: K('sueltes'),
    envia: W('Envíaselo'),
    pregunta: K('pregunta'),
    end: N.durationSec,
  };
  const aVeces2 = W('veces', b.segundo);
  const promesa = W('promesa', b.recibir);
  const pero = promesa - 1.4;
  const mejor2 = W('mejor', b.sueltes);
  return {...b, aVeces2, promesa, pero, mejor2};
})();

const rel = (abs: number, start: number) => +(abs - start).toFixed(3);
const FEET = 1440;

/* ── Escenas como datos ── */

/** Gancho y cierre: la pareja; en "aleja" ella se va alejando y él estira la mano. */
export const parting = (alejaLocal: number): StageProps => ({
  actors: [
    {role: 'male', x: 390, y: FEET, scale: 1, poses: [{at: 0, pose: 'idle'}, {at: alejaLocal + 0.2, pose: 'reach'}]},
    {
      role: 'female',
      x: 690,
      y: FEET,
      scale: 0.97,
      flipHorizontal: true,
      walkWhenMoving: true,
      view: 'front',
      keys: {x: [{at: alejaLocal, value: 690}, {at: alejaLocal + 2.4, value: 930, ease: 'inOut'}], visible: [{at: alejaLocal + 1.2, value: 1}, {at: alejaLocal + 2.6, value: 0.35}]},
    },
  ],
});

/** Corazón que se rompe sobre alguien que lo dio todo. */
export const heartBreaks = (rompeLocal: number, sientesLocal: number): StageProps => ({
  actors: [{role: 'female', x: 540, y: FEET, scale: 1, poses: [{at: 0, pose: 'offer'}, {at: sientesLocal - 0.2, pose: 'grieve'}], keys: {crouch: [{at: sientesLocal - 0.2, value: 0}, {at: sientesLocal + 0.6, value: 0.35}]}}],
  items: [{kind: 'heart', x: 540, y: 880, scale: 1.1, shadow: false, glow: 0.6, keys: {t: [{at: rompeLocal, value: 0}, {at: rompeLocal + 0.3, value: 1, ease: 'snap'}], glow: [{at: rompeLocal, value: 0.7}, {at: rompeLocal + 0.4, value: 0}]}}],
  effects: [{kind: 'shockwave', at: rompeLocal, x: 540, y: 700, color: '#FCA5A5'}],
});

/** "Dios escucha": la pareja habla y una columna de luz baja sobre ellos. */
export const godHears = (escuchaLocal: number): StageProps => ({
  actors: [
    {role: 'male', x: 380, y: FEET, scale: 0.95, pose: 'beckon'},
    {role: 'female', x: 720, y: FEET, scale: 0.93, flipHorizontal: true, pose: 'idle'},
  ],
  effects: [
    {kind: 'burst', at: escuchaLocal, x: 540, y: 300, color: '#FFF4D6', size: 0.9},
    {kind: 'sparks', at: escuchaLocal + 0.3, x: 540, y: 700},
  ],
});

/** Promesas bonitas (él ofrece un corazón) → la máscara cae: traición. */
export const falsePromises = (promesasLocal: number, traicionLocal: number): StageProps => ({
  actors: [
    {
      role: 'male',
      x: 380,
      y: FEET,
      scale: 1,
      poses: [{at: 0, pose: 'idle'}, {at: promesasLocal - 0.2, pose: 'offer'}],
      keys: {tintAmount: [{at: traicionLocal, value: 0}, {at: traicionLocal + 0.5, value: 0.75}], heartGlow: [{at: traicionLocal, value: 0}, {at: traicionLocal + 0.4, value: 0.8}]},
      heartColor: '#EF4444',
      tintColor: '#EF4444',
    },
    {role: 'female', x: 730, y: FEET, scale: 0.95, flipHorizontal: true, poses: [{at: 0, pose: 'idle'}, {at: traicionLocal + 0.3, pose: 'grieve'}]},
  ],
  items: [
    {kind: 'heart', x: 0, y: 0, scale: 0.35, shadow: false, inHandOf: {actor: 0, hand: 'right'}, glow: 0.6, keys: {opacity: [{at: promesasLocal - 0.3, value: 0}, {at: promesasLocal, value: 1}], t: [{at: traicionLocal, value: 0}, {at: traicionLocal + 0.3, value: 1, ease: 'snap'}]}},
    {kind: 'mask', x: 392, y: 872, scale: 0.46, shadow: false, keys: {y: [{at: traicionLocal, value: 872}, {at: traicionLocal + 0.7, value: 1440, ease: 'in'}], rotate: [{at: traicionLocal, value: 0}, {at: traicionLocal + 0.7, value: -70, ease: 'in'}]}},
  ],
  effects: [
    {kind: 'shatter', at: traicionLocal, x: 470, y: 1010, color: '#FCA5A5', size: 0.7},
    {kind: 'sparks', at: traicionLocal + 0.7, x: 390, y: 1430, color: '#FCA5A5'},
  ],
});

/** No puedes forzar un corazón: empuja un candado que no cede. */
export const forcingHeart = (forzarLocal: number): StageProps => {
  const shake = [0, 0.15, 0.3, 0.45, 0.6, 0.75].map((d, i) => ({at: forzarLocal + d, value: i % 2 ? -7 : 7}));
  return {
    actors: [{role: 'male', x: 330, y: FEET, scale: 1, poses: [{at: 0, pose: 'reach'}, {at: forzarLocal - 0.2, pose: 'push'}], keys: {torsoLean: [{at: forzarLocal, value: 10}, {at: forzarLocal + 0.8, value: 20}]}}],
    items: [
      {kind: 'heart', x: 760, y: 1250, scale: 1.1, shadow: false, behind: true},
      {kind: 'lock', x: 760, y: 1130, scale: 0.9, shadow: false, keys: {rotate: [{at: forzarLocal - 0.01, value: 0}, ...shake, {at: forzarLocal + 0.95, value: 0}]}},
    ],
    effects: [{kind: 'sparks', at: forzarLocal + 0.4, x: 700, y: 1040, color: '#E2E8F0'}],
  };
};

/** Llorar toda la noche: de rodillas, junto a una vela. */
export const nightWeeping = (llorasLocal: number): StageProps => ({
  actors: [{role: 'female', x: 520, y: FEET, scale: 1, view: 'profile', posture: 'kneeling', pose: 'grieve', keys: {glowIntensity: [{at: 0, value: 0.85}, {at: llorasLocal + 0.6, value: 0.55}]}}],
});

/** Dios te detiene y te muestra algo mejor: amanece, se levanta y crece un árbol. */
export const somethingBetter = (detieneLocal: number, mejorLocal: number): StageProps => ({
  actors: [{role: 'female', x: 330, y: FEET, scale: 1, poses: [{at: 0, pose: 'despair'}, {at: detieneLocal, pose: 'lookUp'}, {at: mejorLocal - 0.2, pose: 'praise'}], keys: {heartGlow: [{at: mejorLocal, value: 0}, {at: mejorLocal + 0.4, value: 0.9}]}}],
  items: [{kind: 'tree', x: 760, y: FEET, scale: 1.25, keys: {t: [{at: mejorLocal - 0.6, value: 0}, {at: mejorLocal + 0.8, value: 1, ease: 'overshoot'}], opacity: [{at: mejorLocal - 0.7, value: 0}, {at: mejorLocal - 0.5, value: 1}]}}],
  effects: [
    {kind: 'burst', at: detieneLocal, x: 540, y: 520, color: '#FFF0C8'},
    {kind: 'sparks', at: mejorLocal + 0.3, x: 760, y: 1000, color: '#BBF7D0'},
  ],
});

/** Rechazo → espacio: la puerta se cierra de golpe y luego desaparece dejando un horizonte abierto. */
export const rejectionToSpace = (rechazoLocal: number, espacioLocal: number): StageProps => ({
  actors: [{role: 'male', x: 330, y: FEET, scale: 1, poses: [{at: 0, pose: 'reach'}, {at: rechazoLocal + 0.1, pose: 'despair'}, {at: espacioLocal, pose: 'lookUp'}], keys: {torsoLean: [{at: rechazoLocal, value: 0}, {at: rechazoLocal + 0.2, value: -14, ease: 'snap'}, {at: rechazoLocal + 0.8, value: 8}]}}],
  items: [{kind: 'door', x: 700, y: FEET, scale: 1.35, t: 0.7, keys: {t: [{at: rechazoLocal - 0.01, value: 0.7}, {at: rechazoLocal + 0.15, value: 0, ease: 'snap'}], opacity: [{at: espacioLocal - 0.1, value: 1}, {at: espacioLocal + 0.5, value: 0}]}}],
  effects: [
    {kind: 'shockwave', at: rechazoLocal + 0.15, x: 700, y: 1250, color: '#E2E8F0'},
    {kind: 'burst', at: espacioLocal + 0.2, x: 760, y: 1150, color: '#FFF0C8'},
  ],
  sounds: [{type: 'door.slam', at: rechazoLocal + 0.15}],
});

/** Aferrado a un vaso roto que corta → lo suelta y se rompe → recibe un corazón nuevo. */
export const brokenVessel = (rotoLocal: number, jamasLocal: number, recibirLocal: number): StageProps => ({
  actors: [
    {
      role: 'male',
      x: 270,
      y: FEET,
      scale: 1,
      poses: [{at: 0, pose: 'carry'}, {at: jamasLocal + 0.2, pose: 'offer'}],
      tintColor: '#EF4444',
      keys: {tintAmount: [{at: rotoLocal, value: 0}, {at: rotoLocal + 0.3, value: 0.6}, {at: jamasLocal + 0.2, value: 0.6}, {at: jamasLocal + 0.7, value: 0}], heartGlow: [{at: recibirLocal, value: 0}, {at: recibirLocal + 0.5, value: 1}]},
      heartColor: '#FDE68A',
    },
  ],
  items: [
    {kind: 'jar', x: 0, y: 0, scale: 0.55, shadow: false, inHandOf: {actor: 0, hand: 'right'}, keys: {opacity: [{at: jamasLocal, value: 1}, {at: jamasLocal + 0.05, value: 0}]}},
    {kind: 'heart', x: 270, y: 400, scale: 0.6, shadow: false, glow: 0.9, keys: {y: [{at: recibirLocal - 0.4, value: 300}, {at: recibirLocal + 0.6, value: 1010, ease: 'out'}], opacity: [{at: recibirLocal - 0.4, value: 0}, {at: recibirLocal - 0.2, value: 1}]}},
  ],
  effects: [
    {kind: 'sparks', at: rotoLocal, x: 360, y: 1030, color: '#FCA5A5'},
    {kind: 'shatter', at: jamasLocal + 0.05, x: 360, y: 1100, color: '#D9925A'},
    {kind: 'burst', at: recibirLocal + 0.5, x: 270, y: 960, color: '#FDE68A', size: 0.7},
  ],
});

/** La promesa: suelta lo viejo y Dios trae a alguien mejor; los anillos se unen. */
export const promise = (sueltesLocal: number, mejorLocal: number): StageProps => {
  const base = METAPHORS.ringsUnite({at: mejorLocal + 0.2});
  return {
    ...base,
    actors: [
      {role: 'male', x: 330, y: FEET, scale: 1, poses: [{at: 0, pose: 'offer'}, {at: sueltesLocal, pose: 'idle'}, {at: mejorLocal, pose: 'reach'}]},
      {role: 'female', x: 750, y: FEET, scale: 0.97, flipHorizontal: true, outfit: 'top-skirt', hair: 'ponytail', pose: 'reach', keys: {visible: [{at: mejorLocal - 0.6, value: 0}, {at: mejorLocal, value: 1}]}},
    ],
    items: [
      ...(base.items ?? []),
      {kind: 'chain', x: 330, y: 1070, scale: 0.5, shadow: false, keys: {y: [{at: sueltesLocal, value: 1070}, {at: sueltesLocal + 0.7, value: 1440, ease: 'in'}], opacity: [{at: sueltesLocal + 0.5, value: 1}, {at: sueltesLocal + 1, value: 0}]}},
    ],
    sounds: [...(base.sounds ?? []), {type: 'chain.fall', at: sueltesLocal + 0.7}],
  };
};

/** Cierre: él solo, mirando el lugar vacío (antes de volver al gancho). */
export const alone = (): StageProps => ({
  actors: [
    {role: 'male', x: 390, y: FEET, scale: 1, pose: 'reach'},
    {role: 'female', x: 930, y: FEET, scale: 0.97, flipHorizontal: true, visible: 0.35},
  ],
});

/* ── Mundos ── */
export const ENV: Record<string, EnvironmentSpec> = {
  hook: {mood: 'sunset'},
  heart: {mood: 'night'},
  door: {mood: 'interior', particles: 'none'},
  hears: {mood: 'night', props: [{kind: 'spot', x: 540, topY: 0, bottomY: 1460, topW: 200, bottomW: 820, opacity: 0.35}]},
  promises: {mood: 'cityGates'},
  forcing: {mood: 'night'},
  weeping: {mood: 'night', particles: 'rain', props: [{kind: 'candle', x: 760, y: 1470, scale: 1.1}]},
  better: {mood: 'dawn'},
  space: {mood: 'desert'},
  vessel: {mood: 'cave'},
  promise: {mood: 'divine'},
};

const s = (type: 'stage', start: number, end: number, environment: EnvironmentSpec, props: StageProps, transition?: SceneSpec['transition']): SceneSpec => ({
  type,
  start: +start.toFixed(3),
  end: +end.toFixed(3),
  environment,
  props,
  ...(transition ? {transition} : {}),
});

const T = B;
const sc = {
  s0: 0,
  s1: T.cuando - 0.15,
  s2: T.biblia - 0.9,
  s3: T.primero - 0.1,
  s4: T.mientras - 0.15,
  s5: T.segundo - 0.1,
  s6: T.aVeces2 - 0.2,
  s7: T.hasta - 0.15,
  s8: T.tercero - 0.4,
  s9: T.manos - 0.6,
  s10: T.pero,
  s11: T.envia - 0.15,
};

export const godClosesDoorScript: ScriptData = {
  title: '¿Por qué Dios te aleja de alguien?',
  fps: FPS,
  durationInSeconds: N.durationSec,
  cast: 'modern',
  audio: {narration: 'narration2.mp3', music: 'audio/music/hope.wav', envelopeDb: A.envelopeDb},
  loop: {enabled: true, bridgeSeconds: 0.75},
  captions: N.captions,
  verses: [
    {reference: 'Apocalipsis 3:7', start: sc.s2, end: sc.s3},
    {reference: 'Salmo 139:4', start: sc.s3, end: sc.s5},
    {reference: 'Salmo 30:5', start: sc.s5, end: sc.s8},
    {reference: 'Isaías 43:18-19', start: sc.s8, end: sc.s10},
    {reference: 'Romanos 8:28', start: sc.s10, end: sc.s11},
  ],
  steps: {
    count: 3,
    introStart: T.primero,
    chapters: [
      {start: T.primero, label: 'Dios ve más allá'},
      {start: T.segundo, label: 'No fuerces un corazón'},
      {start: T.tercero, label: 'Es espacio, no rechazo'},
    ],
    hudEnd: sc.s10,
  },
  camera: [
    {at: 0, zoom: 1},
    {at: T.aleja + 1.5, zoom: 1.06, ease: 'soft'},
    {at: sc.s1 + 0.3, zoom: 1, ease: 'snap'},
    {at: T.traicion - 0.5, zoom: 1},
    {at: T.traicion + 0.1, zoom: 1.07, ease: 'snap'},
    {at: sc.s5 + 0.2, zoom: 1, ease: 'soft'},
    {at: T.lloras - 0.4, zoom: 1, focus: 0},
    {at: T.lloras + 1.2, zoom: 1.05, focus: 3, ease: 'soft'},
    {at: sc.s7 + 0.3, zoom: 1, focus: 0, ease: 'soft'},
    {at: T.espacio, zoom: 1},
    {at: T.espacio + 1.2, zoom: 0.97, ease: 'soft'},
    {at: sc.s9 + 0.3, zoom: 1, ease: 'soft'},
    {at: T.mejor2 - 0.3, zoom: 1},
    {at: T.mejor2 + 1.4, zoom: 1.06, ease: 'soft'},
    {at: sc.s11 + 0.2, zoom: 1, ease: 'soft'},
    {at: T.end, zoom: 1},
  ],
  scenes: [
    s('stage', sc.s0, sc.s1, ENV.hook, parting(rel(T.aleja, sc.s0))),
    s('stage', sc.s1, sc.s2, ENV.heart, heartBreaks(rel(T.rompe, sc.s1), rel(T.sientes, sc.s1)), 'iris'),
    s('stage', sc.s2, sc.s3, ENV.door, METAPHORS.doorOpens({openAt: rel(T.rescate, sc.s2) - 0.2}), 'zoom'),
    s('stage', sc.s3, sc.s4, ENV.hears, godHears(rel(T.escucha, sc.s3)), 'whip'),
    s('stage', sc.s4, sc.s5, ENV.promises, falsePromises(rel(T.promesas, sc.s4), rel(T.traicion, sc.s4))),
    s('stage', sc.s5, sc.s6, ENV.forcing, forcingHeart(rel(T.forzar, sc.s5)), 'slideUp'),
    s('stage', sc.s6, sc.s7, ENV.weeping, nightWeeping(rel(T.lloras, sc.s6))),
    s('stage', sc.s7, sc.s8, ENV.better, somethingBetter(rel(T.detiene, sc.s7), rel(T.mejor, sc.s7)), 'lightWipe'),
    s('stage', sc.s8, sc.s9, ENV.space, rejectionToSpace(rel(T.rechazo, sc.s8), rel(T.espacio, sc.s8)), 'whip'),
    s('stage', sc.s9, sc.s10, ENV.vessel, brokenVessel(rel(T.roto, sc.s9), rel(T.jamas, sc.s9), rel(T.recibir, sc.s9)), 'zoom'),
    s('stage', sc.s10, sc.s11, ENV.promise, promise(rel(T.sueltes, sc.s10), rel(T.mejor2, sc.s10)), 'dipWhite'),
    s('stage', sc.s11, T.end, ENV.hook, alone(), 'iris'),
  ],
};
