/**
 * PLANTILLAS NARRATIVAS para historias bíblicas (escena 'stage'), con el ambiente que sugieren.
 * Componen personajes, props y efectos en los 4 tipos de momento más comunes:
 *   journey (viaje) · confrontation (enfrentamiento) · miracle (milagro) · revelation (revelación)
 *
 *   {type: 'stage', start, end, ...NARRATIVE.miracle({at: rel(N.kw('sanó'), start), object: 'plant'})}
 * Devuelven {props, environment}: se pueden esparcir en la escena y ajustar.
 */
import type {EnvironmentSpec, Role} from '../data/types';
import type {PropKind} from '../props/Props';
import type {StageActor, StageItem, StageProps} from './StageScene';
import type {Key} from '../engine/motion';

const FEET = 1440;

export interface NarrativeScene {
  props: StageProps;
  environment: EnvironmentSpec;
}

export const NARRATIVE = {
  /** Personajes que caminan de perfil con bastón (Abraham, el pueblo en el desierto, los discípulos). */
  journey: ({from = 0, to = 3, travelers = 2, mood = 'desert' as EnvironmentSpec['mood'], roles = ['male', 'female', 'male'] as Role[]} = {}): NarrativeScene => ({
    environment: {mood},
    props: {
      actors: Array.from({length: travelers}).map(
        (_, i): StageActor => ({
          role: roles[i % roles.length],
          x: -60 - i * 170,
          y: FEET,
          scale: 1 - i * 0.08,
          view: 'profile',
          walkWhenMoving: true,
          keys: {x: [{at: from, value: -60 - i * 170}, {at: to, value: 1140 - i * 170, ease: 'linear'}]},
        }),
      ),
      items: Array.from({length: travelers}).map((_, i): StageItem => ({kind: 'staff', x: 0, y: 0, scale: 0.8, shadow: false, inHandOf: {actor: i, hand: 'right'}})),
      effects: [],
    },
  }),

  /** Dos fuerzas frente a frente (David y Goliat, Moisés y Faraón, Jesús y la tentación). */
  confrontation: ({beat = 1.4, mood = 'cityGates' as EnvironmentSpec['mood']} = {}): NarrativeScene => ({
    environment: {mood},
    props: {
      actors: [
        {role: 'male', x: 300, y: FEET, scale: 0.92, poses: [{at: 0, pose: 'idle'}, {at: beat - 0.3, pose: 'point', dur: 0.25}], keys: {heartGlow: [{at: beat, value: 0.2}, {at: beat + 0.3, value: 0.9}]}},
        {role: 'shadow', x: 800, y: FEET, scale: 1.3, flipHorizontal: true, poses: [{at: 0, pose: 'shield'}, {at: beat + 0.1, pose: 'despair', dur: 0.4}], keys: {visible: [{at: beat + 0.8, value: 1}, {at: beat + 1.6, value: 0.35}]}},
      ],
      effects: [
        {kind: 'shockwave', at: beat, x: 650, y: 980, color: '#FFF4D6'},
        {kind: 'sparks', at: beat, x: 700, y: 960},
      ],
    },
  }),

  /** Un milagro: alguien bendice y un objeto se transforma (tinaja, red, planta, árbol, corazón, tumba). */
  miracle: ({at = 1.2, object = 'jar' as PropKind, mood = 'divine' as EnvironmentSpec['mood']} = {}): NarrativeScene => {
    const tKeys: Key[] =
      object === 'heart' ? [{at, value: 1}, {at: at + 0.8, value: 0, ease: 'overshoot'}] : [{at, value: 0}, {at: at + 1.0, value: 1, ease: 'inOut'}];
    return {
      environment: {mood},
      props: {
        actors: [{role: 'male', x: 310, y: FEET, scale: 1, poses: [{at: 0, pose: 'idle'}, {at: at - 0.4, pose: 'bless', dur: 0.35}], keys: {heartGlow: [{at, value: 0.3}, {at: at + 0.5, value: 1}]}}],
        items: [{kind: object, x: 720, y: object === 'heart' ? 1250 : FEET, scale: object === 'tomb' ? 1.3 : 1.3, t: object === 'heart' ? 1 : 0, shadow: object !== 'heart', keys: {t: tKeys, glow: [{at, value: 0}, {at: at + 0.8, value: 0.9}]}}],
        effects: [
          {kind: 'burst', at: at + 0.2, x: 720, y: 1150, color: '#FFF4D6'},
          {kind: 'sparks', at: at + 0.6, x: 720, y: 1150},
        ],
      },
    };
  },

  /** Revelación: alguien de rodillas mira arriba, cae luz y desciende la paloma (bautismo, visiones, Pentecostés). */
  revelation: ({at = 1.0, mood = 'mountain' as EnvironmentSpec['mood']} = {}): NarrativeScene => ({
    environment: {mood, props: [{kind: 'spot', x: 540, topY: 0, bottomY: 1460, topW: 220, bottomW: 760, opacity: 0.4}]},
    props: {
      actors: [{role: 'male', x: 500, y: FEET, scale: 1.05, view: 'profile', posture: 'kneeling', pose: 'lookUp', keys: {heartGlow: [{at: at + 0.6, value: 0}, {at: at + 1.0, value: 1}]}}],
      items: [{kind: 'dove', x: 560, y: 300, scale: 0.9, shadow: false, keys: {y: [{at, value: 260}, {at: at + 1.2, value: 760, ease: 'out'}], opacity: [{at, value: 0}, {at: at + 0.3, value: 1}]}}],
      effects: [{kind: 'burst', at, x: 540, y: 380, color: '#FFF4D6', size: 1.2}],
    },
  }),
};
