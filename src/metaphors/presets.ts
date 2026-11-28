/**
 * Metáforas listas para usar (escena 'stage'). Cada preset recibe los TIEMPOS de sus beats
 * (segundos locales de la escena, normalmente palabras clave del guion) y devuelve la escena.
 *
 *   {type: 'stage', start, end, environment: {mood: 'garden'}, props: METAPHORS.seedGrows({growAt: rel(N.kw('crece'), start)})}
 *
 * Los personajes no fijan `outfit`: toman el elenco del video (script.cast).
 */
import type {Role} from '../data/types';
import type {StageActor, StageProps} from './StageScene';
import {MORE_METAPHORS} from './presetsMore';

const FEET = 1440;
const actor = (role: Role, x: number, extra: Partial<StageActor> = {}): StageActor => ({role, x, y: FEET, scale: 1, ...extra});

const BASE_METAPHORS = {
  /** Cadenas que se rompen: libertad. */
  chainsBreak: ({breakAt = 1.6} = {}): StageProps => ({
    actors: [actor('male', 540, {poses: [{at: 0, pose: 'despair'}, {at: breakAt, pose: 'praise', dur: 0.4}]})],
    items: [{kind: 'chain', x: 540, y: 1060, scale: 1.1, keys: {t: [{at: breakAt - 0.05, value: 0}, {at: breakAt + 0.25, value: 1, ease: 'snap'}], opacity: [{at: breakAt + 0.6, value: 1}, {at: breakAt + 1.2, value: 0}]}}],
    effects: [
      {kind: 'shatter', at: breakAt, x: 540, y: 1000, color: '#CBD5E1'},
      {kind: 'shockwave', at: breakAt, x: 540, y: 1000},
    ],
  }),

  /** Se cae la máscara: autenticidad. */
  maskFalls: ({fallAt = 1.6} = {}): StageProps => ({
    actors: [actor('female', 540, {keys: {heartGlow: [{at: fallAt, value: 0}, {at: fallAt + 0.5, value: 0.8}]}})],
    items: [
      {
        kind: 'mask',
        x: 552,
        y: 822,
        scale: 0.5,
        shadow: false,
        keys: {y: [{at: fallAt, value: 822}, {at: fallAt + 0.7, value: 1440, ease: 'in'}], rotate: [{at: fallAt, value: 0}, {at: fallAt + 0.7, value: 80, ease: 'in'}]},
      },
    ],
    effects: [{kind: 'sparks', at: fallAt + 0.7, x: 560, y: 1430}],
  }),

  /** Una puerta que se abre: oportunidad, salvación. */
  doorOpens: ({openAt = 1.2} = {}): StageProps => ({
    items: [{kind: 'door', x: 720, y: FEET, scale: 1.5, behind: true, keys: {t: [{at: openAt, value: 0}, {at: openAt + 0.8, value: 1, ease: 'overshoot'}]}}],
    actors: [actor('male', 300, {view: 'profile', walkWhenMoving: true, keys: {x: [{at: openAt + 0.4, value: 300}, {at: openAt + 2.2, value: 600, ease: 'inOut'}]}})],
    effects: [{kind: 'burst', at: openAt + 0.3, x: 720, y: 1230, color: '#FFF0C8'}],
    sounds: [{type: 'door.open', at: openAt - 0.1}],
  }),

  /** La semilla que crece hasta ser árbol: fe, crecimiento. */
  seedGrows: ({growAt = 0.6, treeAt = 1.8} = {}): StageProps => ({
    items: [
      {kind: 'seedling', x: 540, y: FEET, scale: 1.4, keys: {t: [{at: growAt, value: 0}, {at: treeAt, value: 1, ease: 'out'}], opacity: [{at: treeAt, value: 1}, {at: treeAt + 0.3, value: 0}]}},
      {kind: 'tree', x: 540, y: FEET, scale: 1.6, keys: {t: [{at: treeAt, value: 0}, {at: treeAt + 1.2, value: 1, ease: 'overshoot'}], opacity: [{at: treeAt, value: 0}, {at: treeAt + 0.2, value: 1}]}},
    ],
    effects: [{kind: 'sparks', at: treeAt + 0.4, x: 540, y: 1000, color: '#BBF7D0'}],
  }),

  /** El reloj de arena: el tiempo se acaba / esperar en Dios. */
  hourglass: ({from = 0.2, to = 2.8} = {}): StageProps => ({
    actors: [actor('male', 300, {pose: 'think'})],
    items: [{kind: 'hourglass', x: 760, y: 1360, scale: 1.4, keys: {t: [{at: from, value: 0}, {at: to, value: 1, ease: 'linear'}]}}],
  }),

  /** La balanza que se inclina: justicia, prioridades. */
  scalesWeigh: ({tiltAt = 1.2, side = 1} = {}): StageProps => ({
    items: [{kind: 'scales', x: 540, y: 1360, scale: 1.8, keys: {t: [{at: tiltAt, value: 0}, {at: tiltAt + 0.6, value: side, ease: 'overshoot'}]}}],
    effects: [{kind: 'sparks', at: tiltAt + 0.5, x: 540 + side * 200, y: 1150}],
  }),

  /** Una lámpara en la oscuridad: "lámpara es a mis pies tu palabra". */
  lampInDarkness: ({lightAt = 1.0} = {}): StageProps => ({
    actors: [actor('female', 480, {pose: 'offer', rightHandTarget: {x: 640, y: 1010}})],
    items: [{kind: 'oilLamp', x: 650, y: 1030, scale: 0.6, shadow: false, keys: {glow: [{at: lightAt, value: 0}, {at: lightAt + 0.8, value: 1, ease: 'soft'}]}}],
    effects: [{kind: 'burst', at: lightAt, x: 660, y: 990, color: '#FFE3A3', size: 0.6}],
  }),

  /** La tumba se abre: resurrección. */
  tombOpens: ({openAt = 1.2} = {}): StageProps => ({
    items: [{kind: 'tomb', x: 540, y: FEET, scale: 1.8, keys: {t: [{at: openAt, value: 0}, {at: openAt + 1.0, value: 1, ease: 'inOut'}]}}],
    effects: [
      {kind: 'burst', at: openAt + 0.6, x: 540, y: 1250, color: '#FFF4D6', size: 1.2},
      {kind: 'shockwave', at: openAt + 0.6, x: 540, y: 1250, color: '#FFF4D6'},
    ],
  }),

  /** Un corazón roto que sana. */
  heartHeals: ({breakAt = 0.4, healAt = 1.8} = {}): StageProps => ({
    items: [
      {
        kind: 'heart',
        x: 540,
        y: 1250,
        scale: 2.2,
        shadow: false,
        keys: {t: [{at: breakAt, value: 0}, {at: breakAt + 0.3, value: 1, ease: 'snap'}, {at: healAt, value: 1}, {at: healAt + 0.6, value: 0, ease: 'overshoot'}], glow: [{at: healAt, value: 0}, {at: healAt + 0.6, value: 1}]},
      },
    ],
    effects: [
      {kind: 'shockwave', at: breakAt, x: 540, y: 1040, color: '#FCA5A5'},
      {kind: 'sparks', at: healAt + 0.5, x: 540, y: 1040, color: '#FDE68A'},
    ],
  }),

  /** La llave abre el candado: la respuesta, la libertad. */
  lockAndKey: ({unlockAt = 1.6} = {}): StageProps => ({
    actors: [actor('male', 320, {pose: 'reach', keys: {x: [{at: 0.2, value: 300}, {at: unlockAt - 0.3, value: 420, ease: 'inOut'}]}})],
    items: [
      {kind: 'lock', x: 760, y: 1160, scale: 1.2, shadow: false, keys: {t: [{at: unlockAt, value: 0}, {at: unlockAt + 0.4, value: 1, ease: 'overshoot'}]}},
      {kind: 'key', x: 0, y: 0, scale: 0.5, shadow: false, inHandOf: {actor: 0, hand: 'right'}, keys: {opacity: [{at: unlockAt, value: 1}, {at: unlockAt + 0.3, value: 0}]}},
    ],
    effects: [{kind: 'sparks', at: unlockAt, x: 760, y: 1060}],
  }),

  /** Recibir la corona: identidad, herencia en Cristo. */
  crownGiven: ({at = 1.2} = {}): StageProps => ({
    actors: [actor('male', 540, {pose: 'bow', keys: {heartGlow: [{at: at + 0.6, value: 0}, {at: at + 1.0, value: 0.8}]}})],
    items: [{kind: 'crown', x: 560, y: 600, scale: 0.55, shadow: false, keys: {y: [{at: at, value: 420}, {at: at + 0.7, value: 760, ease: 'overshoot'}], glow: [{at: at + 0.6, value: 0}, {at: at + 0.9, value: 0.8}]}}],
    effects: [{kind: 'burst', at: at + 0.7, x: 560, y: 720, color: '#FDE68A', size: 0.7}],
  }),

  /** Los anillos que se unen: pacto, matrimonio. */
  ringsUnite: ({at = 1.2} = {}): StageProps => ({
    actors: [actor('male', 330, {pose: 'reach'}), actor('female', 750, {pose: 'reach', flipHorizontal: true})],
    items: [{kind: 'rings', x: 540, y: 880, scale: 1.2, shadow: false, keys: {scale: [{at: at, value: 0}, {at: at + 0.5, value: 1.2, ease: 'overshoot'}], glow: [{at: at, value: 0}, {at: at + 0.5, value: 0.9}]}}],
    effects: [{kind: 'burst', at: at + 0.2, x: 540, y: 790, color: '#FDE68A', size: 0.8}],
  }),

  /** La cruz que se ilumina detrás de quienes oran. */
  crossLight: ({at = 1.0} = {}): StageProps => ({
    items: [{kind: 'cross', x: 540, y: 1180, scale: 2.4, behind: true, shadow: false, keys: {glow: [{at: at, value: 0}, {at: at + 0.8, value: 1, ease: 'soft'}]}}],
    // De rodillas se lee mejor de perfil (mirando a la cruz).
    actors: [actor('male', 330, {pose: 'kneelPray', view: 'profile'}), actor('female', 750, {pose: 'kneelPray', view: 'profile', flipHorizontal: true})],
    effects: [{kind: 'burst', at: at, x: 540, y: 820, color: '#FFF0C8'}],
  }),

  /** Compartir el pan: comunión, generosidad. */
  breadShared: ({at = 1.0} = {}): StageProps => ({
    actors: [actor('male', 360, {pose: 'offer'}), actor('female', 720, {flipHorizontal: true, poses: [{at: 0, pose: 'idle'}, {at: at, pose: 'offer'}]})],
    items: [{kind: 'bread', x: 540, y: 1100, scale: 0.6, shadow: false, keys: {glow: [{at: at, value: 0}, {at: at + 0.6, value: 0.7}]}}],
    effects: [{kind: 'sparks', at: at + 0.3, x: 540, y: 1060, color: '#FDE68A'}],
  }),
};

export const METAPHORS = {...BASE_METAPHORS, ...MORE_METAPHORS};

export type MetaphorName = keyof typeof METAPHORS;
