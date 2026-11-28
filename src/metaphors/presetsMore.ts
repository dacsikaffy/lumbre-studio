/**
 * Segunda tanda de metáforas (Fase 3). Misma convención que presets.ts:
 * cada función recibe los tiempos de sus beats (segundos locales) y devuelve la escena 'stage'.
 */
import type {Role} from '../data/types';
import type {StageActor, StageProps} from './StageScene';

const FEET = 1440;
const actor = (role: Role, x: number, extra: Partial<StageActor> = {}): StageActor => ({role, x, y: FEET, scale: 1, ...extra});

export const MORE_METAPHORS = {
  /** La casa sobre la roca resiste; la casa sobre la arena cae (Mateo 7:24-27). Ideal con mood 'storm'. */
  houseOnRock: ({fallAt = 1.6} = {}): StageProps => ({
    items: [
      {kind: 'rock', x: 290, y: 1500, scale: 0.9, behind: true},
      {kind: 'house', x: 290, y: 1330, scale: 0.85, shadow: false, keys: {glow: [{at: fallAt, value: 0}, {at: fallAt + 0.6, value: 0.6}]}},
      {
        kind: 'house',
        x: 800,
        y: 1470,
        scale: 0.85,
        keys: {rotate: [{at: fallAt, value: 0}, {at: fallAt + 0.8, value: 24, ease: 'in'}], y: [{at: fallAt, value: 1470}, {at: fallAt + 0.8, value: 1560, ease: 'in'}], opacity: [{at: fallAt + 0.6, value: 1}, {at: fallAt + 1.2, value: 0.15}]},
      },
    ],
    effects: [
      {kind: 'smoke', at: fallAt + 0.6, x: 800, y: 1460, color: '#C9B08A'},
      {kind: 'shatter', at: fallAt + 0.7, x: 800, y: 1380, color: '#E8D2A2'},
    ],
  }),

  /** Cruce de caminos: elegir el camino angosto. */
  roadFork: ({chooseAt = 1.6, side = 1} = {}): StageProps => ({
    items: [{kind: 'signpost', x: 620, y: FEET, scale: 1.3, behind: true, keys: {t: [{at: chooseAt, value: 0}, {at: chooseAt + 0.4, value: side, ease: 'snap'}]}}],
    actors: [
      actor('male', 180, {
        view: 'profile',
        walkWhenMoving: true,
        keys: {x: [{at: 0.2, value: 180}, {at: chooseAt, value: 470, ease: 'inOut'}, {at: chooseAt + 0.6, value: 470}, {at: chooseAt + 2, value: 900, ease: 'inOut'}]},
      }),
    ],
    effects: [{kind: 'sparks', at: chooseAt + 0.2, x: 620 + side * 180, y: 1160}],
  }),

  /** Se construye un puente entre dos personas: reconciliación. */
  bridgeBuilt: ({from = 0.5, to = 2.0} = {}): StageProps => ({
    actors: [actor('male', 150, {pose: 'reach'}), actor('female', 930, {pose: 'reach', flipHorizontal: true})],
    items: [{kind: 'bridge', x: 540, y: 1330, scale: 1.05, shadow: false, keys: {t: [{at: from, value: 0}, {at: to, value: 1, ease: 'inOut'}]}}],
    effects: [{kind: 'sparks', at: to, x: 540, y: 1300, color: '#FDE68A'}],
  }),

  /** Subir la escalera: crecer, esforzarse (la escalera de Jacob). */
  ladderClimb: ({from = 0.3, to = 2.4} = {}): StageProps => ({
    items: [{kind: 'ladder', x: 540, y: FEET, scale: 1.75, behind: true}],
    actors: [actor('male', 540, {poses: [{at: 0, pose: 'reach'}, {at: 0.8, pose: 'praise'}, {at: 1.4, pose: 'reach'}, {at: 2.0, pose: 'praise'}], keys: {y: [{at: from, value: FEET}, {at: to, value: 1000, ease: 'inOut'}]}})],
    effects: [{kind: 'burst', at: to, x: 540, y: 360, color: '#FFF0C8', size: 0.8}],
  }),

  /** Tira y afloja: la pareja que se jala en direcciones opuestas. */
  tugOfWar: ({pullAt = 0.8, winner = -1} = {}): StageProps => ({
    actors: [
      actor('male', 200, {pose: 'push', flipHorizontal: true, keys: {torsoLean: [{at: 0, value: 10}, {at: pullAt + 1, value: 22}]}}),
      actor('female', 880, {pose: 'push', keys: {torsoLean: [{at: 0, value: 10}, {at: pullAt + 1, value: 22}]}}),
    ],
    items: [{kind: 'rope', x: 540, y: 1100, scale: 0.92, shadow: false, keys: {t: [{at: pullAt, value: 0}, {at: pullAt + 0.4, value: -winner * 0.4, ease: 'snap'}, {at: pullAt + 0.9, value: winner * 0.4, ease: 'snap'}, {at: pullAt + 1.6, value: winner * 0.9, ease: 'inOut'}]}}],
  }),

  /** Se levanta un muro entre dos personas. */
  wallBuilt: ({from = 0.4, to = 2.2} = {}): StageProps => ({
    actors: [actor('male', 220, {flipHorizontal: true, poses: [{at: 0, pose: 'idle'}, {at: to, pose: 'grieve'}]}), actor('female', 860, {poses: [{at: 0, pose: 'idle'}, {at: to, pose: 'grieve'}]})],
    items: [{kind: 'brickWall', x: 540, y: FEET, scale: 1, keys: {t: [{at: from, value: 0}, {at: to, value: 1, ease: 'linear'}]}}],
  }),

  /** El muro cae y se abrazan: perdón, reconciliación. */
  wallTorn: ({at = 1.0} = {}): StageProps => ({
    actors: [
      actor('male', 220, {keys: {x: [{at: at + 0.3, value: 220}, {at: at + 1.4, value: 440, ease: 'inOut'}]}, poses: [{at: 0, pose: 'idle'}, {at: at + 1.0, pose: 'hug'}]}),
      actor('female', 860, {flipHorizontal: true, keys: {x: [{at: at + 0.3, value: 860}, {at: at + 1.4, value: 640, ease: 'inOut'}]}, poses: [{at: 0, pose: 'idle'}, {at: at + 1.0, pose: 'hug'}]}),
    ],
    items: [{kind: 'brickWall', x: 540, y: FEET, scale: 1, t: 1, keys: {opacity: [{at: at, value: 1}, {at: at + 0.05, value: 0}]}}],
    effects: [
      {kind: 'shatter', at: at, x: 540, y: 1250, color: '#C2410C', size: 1.3},
      {kind: 'shockwave', at: at, x: 540, y: 1250},
      {kind: 'smoke', at: at + 0.1, x: 540, y: 1400, color: '#8A6A5A'},
    ],
  }),

  /** Regar la planta marchita: cuidar la relación, la fe. */
  plantWatered: ({waterAt = 0.8, reviveAt = 1.8} = {}): StageProps => ({
    actors: [actor('female', 360, {pose: 'reach', rightHandTarget: {x: 560, y: 1080}})],
    items: [
      {kind: 'plant', x: 720, y: FEET, scale: 1.2, keys: {t: [{at: reviveAt - 0.6, value: 0}, {at: reviveAt + 0.4, value: 1, ease: 'overshoot'}]}},
      {kind: 'wateringCan', x: 0, y: 0, scale: 0.5, shadow: false, inHandOf: {actor: 0, hand: 'right'}, keys: {rotate: [{at: waterAt, value: 0}, {at: waterAt + 0.4, value: 28}]}},
    ],
    effects: [{kind: 'sparks', at: reviveAt + 0.2, x: 720, y: 1180, color: '#BBF7D0'}],
  }),

  /** La luz disipa las sombras. */
  lightDispelsShadows: ({lightAt = 1.2} = {}): StageProps => ({
    actors: [
      actor('male', 540, {poses: [{at: 0, pose: 'despair'}, {at: lightAt, pose: 'praise'}], keys: {heartGlow: [{at: lightAt - 0.1, value: 0}, {at: lightAt + 0.3, value: 1}]}}),
      ...[-1, 1].flatMap((s) => [
        actor('shadow', 540 + s * 300, {flipHorizontal: s > 0, pose: 'reach', keys: {x: [{at: lightAt, value: 540 + s * 300}, {at: lightAt + 0.9, value: 540 + s * 620, ease: 'out'}], visible: [{at: lightAt + 0.2, value: 1}, {at: lightAt + 0.9, value: 0}]}}),
      ]),
    ],
    effects: [{kind: 'burst', at: lightAt, x: 540, y: 970, color: '#FFF4D6', size: 1.2}],
  }),

  /** El ancla firme en la tormenta: esperanza (Hebreos 6:19). Ideal con mood 'galilee' o 'storm'. */
  anchorHolds: ({calmAt = 2.0} = {}): StageProps => ({
    items: [
      {kind: 'boat', x: 540, y: 1300, scale: 1.1, t: 1, shadow: false, keys: {t: [{at: calmAt, value: 1}, {at: calmAt + 0.8, value: 0}]}},
      {kind: 'anchor', x: 540, y: 1800, scale: 1.2, shadow: false, keys: {glow: [{at: 0.4, value: 0}, {at: 1.2, value: 0.8}]}},
    ],
  }),

  /** Dos piezas que encajan: complementarse. */
  puzzleFit: ({at = 1.2} = {}): StageProps => ({
    actors: [actor('male', 170, {pose: 'offer'}), actor('female', 910, {pose: 'offer', flipHorizontal: true})],
    items: [{kind: 'puzzle', x: 540, y: 1180, scale: 1, shadow: false, keys: {t: [{at: 0.3, value: 0}, {at: at, value: 1, ease: 'snap'}], glow: [{at: at, value: 0}, {at: at + 0.4, value: 0.8}]}}],
    effects: [{kind: 'sparks', at: at, x: 540, y: 1040, color: '#FDE68A'}],
  }),

  /** El espejo: verse como Dios te ve. */
  mirrorSelf: ({at = 1.2} = {}): StageProps => ({
    items: [{kind: 'mirror', x: 720, y: 1300, scale: 1.7, behind: true, shadow: false}],
    actors: [
      actor('female', 720, {scale: 0.55, y: 1180, visible: 0.55, flipHorizontal: true, keys: {heartGlow: [{at: at, value: 0}, {at: at + 0.4, value: 1}]}}),
      actor('female', 300, {pose: 'think', keys: {heartGlow: [{at: at + 0.3, value: 0}, {at: at + 0.8, value: 0.8}]}}),
    ],
    effects: [{kind: 'sparks', at: at, x: 720, y: 1000}],
  }),

  /** Jesús calma la tempestad: la barca deja de sacudirse (Marcos 4:39). */
  boatInStorm: ({calmAt = 1.6} = {}): StageProps => ({
    items: [{kind: 'boat', x: 540, y: 1330, scale: 1.25, t: 1, shadow: false, keys: {t: [{at: calmAt, value: 1}, {at: calmAt + 0.6, value: 0, ease: 'out'}]}}],
    effects: [
      {kind: 'shockwave', at: calmAt, x: 540, y: 1100, color: '#E0F2FE'},
      {kind: 'burst', at: calmAt, x: 540, y: 700, color: '#FFF4D6'},
    ],
  }),

  /** Redes llenas: la pesca milagrosa (Lucas 5:6). */
  netsFull: ({fillAt = 1.2} = {}): StageProps => ({
    actors: [actor('male', 300, {pose: 'carry'})],
    items: [{kind: 'net', x: 700, y: 1380, scale: 1.2, shadow: false, keys: {t: [{at: fillAt, value: 0}, {at: fillAt + 0.8, value: 1, ease: 'out'}]}}],
    effects: [{kind: 'sparks', at: fillAt + 0.4, x: 700, y: 1180, color: '#BAE6FD'}],
  }),

  /** La tinaja que se llena: provisión, el milagro del aceite (2 Reyes 4). */
  jarFills: ({fillAt = 1.0} = {}): StageProps => ({
    actors: [actor('female', 320, {pose: 'bless'})],
    items: [{kind: 'jar', x: 700, y: FEET, scale: 1.4, keys: {t: [{at: fillAt, value: 0}, {at: fillAt + 1.2, value: 1, ease: 'inOut'}], glow: [{at: fillAt, value: 0}, {at: fillAt + 1.2, value: 0.8}]}}],
    effects: [{kind: 'sparks', at: fillAt + 1.1, x: 700, y: 1160}],
  }),
};
