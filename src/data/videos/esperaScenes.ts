/**
 * Escenas compartidas de "¿Qué hace Dios mientras esperas a la persona correcta?" (cortes MientrasEsperasCorto
 * y MientrasEsperasLargo). El reloj de arena enlaza con WhyGodWaits (628 K en FB), que usaba el mismo símbolo.
 * Ella protagoniza la espera y la sanación; él, la oración lejana, las puertas y los tiempos; los dos el final.
 */
import type {StageProps} from '../../metaphors/StageScene';
import type {SectionCtx} from '../../templates/defineVideo';

const FEET = 1440;
const GOLD = '#FBBF24';
const GRAY = '#64748B';

/** Gancho: ella espera junto al reloj de arena; en "esperas" la arena empieza a caer. */
export const waiting = ({kw, length}: SectionCtx): StageProps => {
  const esp = kw('esperas');
  return {
    actors: [{role: 'female', x: 360, y: FEET, scale: 1.02, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: esp, pose: 'think'}], keys: {heartGlow: [{at: 0, value: 0.4}]}}],
    items: [{kind: 'hourglass', x: 760, y: 1360, scale: 1.4, keys: {t: [{at: esp - 0.2, value: 0.05}, {at: length + 2, value: 0.6, ease: 'linear'}]}}],
    sounds: [{type: 'ui.pop', at: esp, intensity: 0.5}],
  };
};

/** "Te está sanando": una luz cálida crece en su pecho; aura y chispas. `wholeAt`: "sino entero" (corte largo). */
export const healing = ({kw}: SectionCtx, wholeAt?: number): StageProps => {
  const san = kw('sanando');
  return {
    actors: [
      {
        role: 'female',
        x: 540,
        y: FEET,
        scale: 1.05,
        heartColor: GOLD,
        poses: [{at: 0, pose: 'grieve'}, {at: san + 0.2, pose: 'idle'}, {at: san + 1.6, pose: 'lookUp'}],
        keys: {heartGlow: [{at: san - 0.2, value: 0.1}, {at: san + 0.8, value: 1}], glowIntensity: [{at: 0, value: 0.55}, {at: san + 0.8, value: 1}]},
      },
    ],
    items: [
      {kind: 'chestFlame', x: 0, y: 0, scale: 0.75, onActor: {actor: 0, anchor: 'chest', dy: 40}, keys: {t: [{at: san - 0.1, value: 0}, {at: san + 0.8, value: 1.6, ease: 'overshoot'}, ...(wholeAt !== undefined ? [{at: wholeAt, value: 1.6}, {at: wholeAt + 0.5, value: 2.3, ease: 'overshoot' as const}] : [])]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: san, value: 0}, {at: san + 0.9, value: 0.9, ease: 'out'}]}},
    ],
    effects: [{kind: 'sparks', at: san + 0.4, x: 540, y: 960, color: '#FEF3C7'}, ...(wholeAt !== undefined ? [{kind: 'burst' as const, at: wholeAt + 0.2, x: 540, y: 980, color: '#FFF4D6'}] : [])],
    sounds: [{type: 'glow.warm', at: san}, ...(wholeAt !== undefined ? [{type: 'shine' as const, at: wholeAt, intensity: 0.6}] : [])],
  };
};

/** "Está preparando a esa persona": ella ora a un lado, él al otro, lejos; en "corazón" la luz de él se enciende. */
export const preparing = ({kw}: SectionCtx): StageProps => {
  const corazon = kw('corazon');
  const prep = kw('preparando');
  return {
    actors: [
      {role: 'female', x: 260, y: 1430, scale: 0.85, view: 'profile', pose: 'kneelPray', heartColor: GOLD, keys: {heartGlow: [{at: prep, value: 0.4}, {at: prep + 0.6, value: 0.9}]}},
      {role: 'male', x: 830, y: 1430, scale: 0.85, view: 'profile', flipHorizontal: true, pose: 'kneelPray', heartColor: GOLD, keys: {heartGlow: [{at: corazon - 0.2, value: 0.05}, {at: corazon + 0.6, value: 1}], glowIntensity: [{at: 0, value: 0.4}, {at: corazon, value: 0.4}, {at: corazon + 0.7, value: 1}]}},
    ],
    items: [{kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 1, anchor: 'feet'}, keys: {t: [{at: corazon - 0.1, value: 0}, {at: corazon + 0.8, value: 0.9, ease: 'out'}]}}],
    effects: [{kind: 'sparks', at: corazon + 0.3, x: 830, y: 1150, color: '#FEF3C7'}],
    sounds: [{type: 'shine', at: corazon, intensity: 0.7}],
  };
};

/** "Está cerrando puertas que tú no ves": una puerta se cierra entre él y una silueta gris. */
export const doors = ({kw}: SectionCtx, closeWord = 'cerrando'): StageProps => {
  const c = kw(closeWord);
  return {
    items: [{kind: 'door', x: 600, y: FEET, scale: 1.5, behind: true, keys: {t: [{at: 0, value: 1}, {at: c, value: 1}, {at: c + 0.5, value: 0, ease: 'snap'}]}}],
    actors: [
      {role: 'male', x: 300, y: FEET, scale: 1, heartColor: GOLD, pose: 'idle'},
      {role: 'female', x: 860, y: FEET, scale: 0.95, flipHorizontal: true, tintColor: GRAY, tintAmount: 0.6, pose: 'reach', keys: {glowIntensity: [{at: 0, value: 0.3}], visible: [{at: c + 0.3, value: 1}, {at: c + 0.6, value: 0}]}},
    ],
    sounds: [{type: 'door.slam', at: c + 0.4, intensity: 0.5}],
  };
};

/** Tras la puerta cerrada: él, protegido; su luz vuelve en "protegerte". */
export const protectedBehind = ({kw}: SectionCtx): StageProps => {
  const p = kw('protegerte');
  return {
    items: [{kind: 'door', x: 600, y: FEET, scale: 1.5, behind: true, t: 0}],
    actors: [{role: 'male', x: 300, y: FEET, scale: 1, heartColor: GOLD, poses: [{at: 0, pose: 'grieve'}, {at: p, pose: 'lookUp'}], keys: {heartGlow: [{at: p - 0.2, value: 0.2}, {at: p + 0.5, value: 1}]}}],
    effects: [{kind: 'burst', at: p, x: 300, y: 980, color: '#FFF4D6'}],
    sounds: [{type: 'glow.warm', at: p}],
  };
};

/** "Está ordenando tus tiempos": el reloj de arena se enciende y la arena fluye; él espera en paz. */
export const timing = ({kw}: SectionCtx, cuidarAt?: number): StageProps => {
  const t = kw('tiempos');
  return {
    actors: [{role: 'male', x: 330, y: FEET, scale: 1, heartColor: GOLD, poses: [{at: 0, pose: 'think'}, {at: t + 1.2, pose: 'idle'}], keys: {heartGlow: [{at: 0, value: 0.4}, ...(cuidarAt !== undefined ? [{at: cuidarAt - 0.2, value: 0.4}, {at: cuidarAt + 0.5, value: 1}] : [])]}}],
    items: [{kind: 'hourglass', x: 760, y: 1360, scale: 1.4, glow: 0.8, glowColor: '#FDE68A', keys: {t: [{at: t - 0.2, value: 0.2}, {at: t + 4.5, value: 0.9, ease: 'linear'}]}}],
    effects: [{kind: 'sparks', at: t + 0.2, x: 760, y: 1150, color: '#FEF3C7'}],
    sounds: [{type: 'shine', at: t, intensity: 0.6}],
  };
};

/** Re-gancho: ella sola y de rodillas en la noche. */
export const rehook = (): StageProps => ({
  actors: [{role: 'female', x: 540, y: 1430, scale: 0.95, view: 'profile', pose: 'kneelPray', heartColor: GOLD, keys: {glowIntensity: [{at: 0, value: 0.3}]}}],
  sounds: [{type: 'heartbeat', at: 0.4}],
});

/** "Completo en Él": luz que cae en "completo"; aura en "lleno"; el cierre sigue en este plano. */
export const complete = ({kw}: SectionCtx, fullAt?: number): StageProps => {
  const c = kw('completo');
  const full = fullAt ?? c + 1.2;
  return {
    actors: [
      {
        role: 'female',
        x: 540,
        y: 1430,
        scale: 0.95,
        view: 'profile',
        pose: 'kneelPray',
        heartColor: GOLD,
        keys: {glowIntensity: [{at: 0, value: 0.3}, {at: c - 0.1, value: 0.3}, {at: c + 0.7, value: 1, ease: 'out'}], heartGlow: [{at: full - 0.3, value: 0.3}, {at: full + 0.5, value: 1}]},
      },
    ],
    items: [
      {kind: 'lightBeam', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: c - 0.15, value: 0}, {at: c + 0.7, value: 1, ease: 'out'}]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: full - 0.2, value: 0}, {at: full + 0.6, value: 1, ease: 'out'}]}},
    ],
    effects: [{kind: 'sparks', at: full + 0.2, x: 540, y: 1000, color: '#FEF3C7'}],
    sounds: [
      {type: 'reveal', at: c - 0.05},
      {type: 'glow.warm', at: full},
    ],
  };
};
