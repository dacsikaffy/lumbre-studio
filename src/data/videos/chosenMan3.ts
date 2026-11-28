/**
 * ChosenMan3: "El hombre que Dios eligió para ti trata así a estas 3 personas" (28.3 s, independiente)
 * Locución: public/chosen-man3.mp3 (tensada de 29.4 s). Termina en "porque…": el gancho completa la frase.
 *
 *   hook   atardecer: la pareja (él con aura dorada)
 *   p1     Éxodo 20:12: en casa, ante los padres de ella; en "honra" se inclina y ellos se iluminan;
 *          "honrará tu hogar": todos brillan en oro
 *   p2     Proverbios 19:17: de noche, un desconocido encogido y apagado; él se acerca y le tiende las manos;
 *          en "desconocido" el otro se levanta y se enciende; "ahí se ve su corazón": su corazón arde en oro
 *   rehook "la que más dice de él": oscuridad, zoom lento, la moneda 3; él a solas frente a un haz de
 *          luz cálida (donde aparecerá su madre)
 *   p3     Proverbios 31:28: abraza a su madre ("¿cómo la trata a ella?") → vuelve con ella, con el mismo
 *          cuidado ("…cómo te tratará a ti")
 *   cta    repaso dorado → "1, 2 o 3" → paloma a la amiga ("porque…") → loop al gancho
 */
import analysis from '../narration/chosen-man3.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const GOLD = '#FBBF24';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`ChosenMan3: palabra no encontrada "${needle}"`);
  return w.start;
};

/* ── Escenas ── */

/** Plano de pareja (gancho y cierre). `heartAt` = su corazón se enciende ahí. */
const couple = (o: {heartAt?: number; offerAt?: number} = {}): StageProps => ({
  actors: [
    {role: 'male', x: 380, y: FEET, scale: 1.02, poses: [{at: 0, pose: 'idle'}, ...(o.offerAt !== undefined ? [{at: o.offerAt, pose: 'offer' as const}] : [])]},
    {role: 'female', x: 650, y: FEET, scale: 0.97, flipHorizontal: true, pose: 'idle', heartColor: GOLD, keys: o.heartAt !== undefined ? {heartGlow: [{at: o.heartAt - 0.3, value: 0.1}, {at: o.heartAt + 0.4, value: 1}]} : undefined},
  ],
  items: [{kind: 'aura', x: 0, y: 0, behind: true, t: 0.85, onActor: {actor: 0, anchor: 'feet'}}],
});

/** Uno: ante los padres de ella. */
const family = ({kw}: SectionCtx): StageProps => {
  const honra = kw('honra');
  const hogar = kw('hogar');
  const parentGlow = [{at: honra, value: 0.55}, {at: honra + 0.6, value: 1, ease: 'out' as const}];
  const parentHeart = [{at: honra + 0.1, value: 0}, {at: honra + 0.7, value: 0.9}];
  return {
    actors: [
      {role: 'female', x: 140, y: FEET, scale: 0.92, pose: 'idle', heartColor: GOLD, keys: {heartGlow: [{at: hogar - 0.2, value: 0.2}, {at: hogar + 0.4, value: 1}]}},
      {role: 'male', x: 340, y: FEET, scale: 1, poses: [{at: 0, pose: 'idle'}, {at: honra - 0.15, pose: 'bow'}, {at: honra + 1.2, pose: 'offer'}]},
      {role: 'male', x: 690, y: FEET, scale: 0.94, flipHorizontal: true, pose: 'idle', tintColor: '#F59E0B', tintAmount: 0.4, heartColor: GOLD, keys: {glowIntensity: parentGlow, heartGlow: parentHeart}},
      {role: 'female', x: 850, y: FEET, scale: 0.9, flipHorizontal: true, pose: 'idle', tintColor: '#F59E0B', tintAmount: 0.4, heartColor: GOLD, keys: {glowIntensity: parentGlow, heartGlow: parentHeart}},
    ],
    items: [2, 3].map((a) => ({kind: 'aura' as const, x: 0, y: 0, behind: true, onActor: {actor: a, anchor: 'feet' as const}, keys: {t: [{at: hogar - 0.3, value: 0}, {at: hogar + 0.5, value: 0.8}]}})),
    effects: [{kind: 'sparks', at: hogar + 0.1, x: 600, y: 900, color: '#FEF3C7'}],
    sounds: [
      {type: 'shine', at: honra},
      {type: 'glow.warm', at: hogar},
    ],
  };
};

/** Dos: el desconocido. Mismo plano en p2a y p2b (corte 'none'). */
const ME_X0 = 260;
const ME_X1 = 470;
const STRANGER_X = 730;
const stranger = (o: {walk?: [number, number]; offerAt?: number; riseAt?: number; heartAt?: number}): StageProps => ({
  actors: [
    {
      role: 'male',
      x: o.walk ? ME_X0 : ME_X1,
      y: FEET,
      scale: 1.02,
      view: 'profile',
      walkWhenMoving: true,
      heartColor: GOLD,
      poses: [{at: 0, pose: 'idle'}, ...(o.offerAt !== undefined ? [{at: o.offerAt, pose: 'offer' as const}] : [])],
      keys: {
        ...(o.walk ? {x: [{at: o.walk[0], value: ME_X0}, {at: o.walk[1], value: ME_X1, ease: 'out' as const}]} : {}),
        ...(o.heartAt !== undefined ? {heartGlow: [{at: o.heartAt - 0.4, value: 0.3}, {at: o.heartAt + 0.3, value: 1}]} : {}),
      },
    },
    {
      role: 'male',
      x: STRANGER_X,
      y: FEET,
      scale: 0.96,
      flipHorizontal: true,
      tintColor: '#94A3B8',
      tintAmount: 0.55,
      heartColor: GOLD,
      poses: [{at: 0, pose: 'despair'}, ...(o.riseAt !== undefined ? [{at: o.riseAt - 0.2, pose: 'lookUp' as const}] : [])],
      keys:
        o.riseAt !== undefined
          ? {glowIntensity: [{at: o.riseAt - 0.1, value: 0.3}, {at: o.riseAt + 0.6, value: 1, ease: 'out'}], tintAmount: [{at: o.riseAt, value: 0.55}, {at: o.riseAt + 0.6, value: 0.15}], heartGlow: [{at: o.riseAt, value: 0}, {at: o.riseAt + 0.6, value: 0.8}]}
          : {glowIntensity: [{at: 0, value: 0.3}]},
    },
  ],
});

const p2a = ({kw}: SectionCtx): StageProps => ({...stranger({walk: [kw('quien'), kw('nada') + 0.2]}), sounds: [{type: 'heartbeat', at: kw('nada')}]});
const p2b = ({kw}: SectionCtx): StageProps => {
  const des = kw('desconocido');
  const cor = kw('corazon');
  return {
    ...stranger({offerAt: kw('mesero'), riseAt: des, heartAt: cor}),
    items: [{kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: cor - 0.3, value: 0}, {at: cor + 0.4, value: 1, ease: 'out'}]}}],
    effects: [
      {kind: 'sparks', at: des + 0.3, x: STRANGER_X, y: 950, color: '#FEF3C7'},
      {kind: 'burst', at: cor, x: ME_X1 + 20, y: 980, color: '#FEF3C7', size: 0.5},
    ],
    sounds: [
      {type: 'glow.warm', at: des + 0.2},
      {type: 'reveal', at: cor - 0.05},
    ],
  };
};

/** Re-gancho: él, apagado, ante una puerta entreabierta con luz cálida. */
const rehook = ({length}: SectionCtx): StageProps => ({
  actors: [{role: 'male', x: 330, y: FEET, scale: 1, view: 'profile', pose: 'idle', glowIntensity: 0.45}],
  items: [{kind: 'lightBeam', x: 760, y: FEET, behind: true, keys: {t: [{at: 0, value: 0.18}, {at: length, value: 0.45, ease: 'in'}]}}],
  sounds: [{type: 'heartbeat', at: 0.5}],
});

/** Tres: el abrazo a su madre. */
const mother = ({kw}: SectionCtx): StageProps => {
  const madre = kw('madre');
  return {
    actors: [
      {role: 'male', x: 455, y: FEET, scale: 1.02, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: madre - 0.25, pose: 'hug'}], keys: {heartGlow: [{at: madre, value: 0.3}, {at: madre + 0.6, value: 1}]}},
      {role: 'female', x: 615, y: FEET, scale: 0.9, flipHorizontal: true, tintColor: '#C4B5FD', tintAmount: 0.5, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: madre - 0.15, pose: 'hug'}], keys: {heartGlow: [{at: madre, value: 0.3}, {at: madre + 0.6, value: 1}]}},
    ],
    items: [{kind: 'aura', x: 535, y: FEET, behind: true, keys: {t: [{at: madre - 0.1, value: 0}, {at: madre + 0.6, value: 1, ease: 'out'}]}}],
    effects: [{kind: 'sparks', at: madre + 0.25, x: 535, y: 900, color: '#FEF3C7'}],
    sounds: [{type: 'glow.warm', at: madre}],
  };
};

/** "…cómo te tratará a ti": vuelve con ella, con el mismo cuidado. */
const withHer = ({kw}: SectionCtx): StageProps => ({...couple({heartAt: kw('ti'), offerAt: kw('tratara') - 0.3}), sounds: [{type: 'shine', at: kw('ti') - 0.1}]});

/** Repaso dorado. */
const RECAP = ['1 · Tu familia', '2 · El desconocido', '3 · Su madre'];
const recap = (): StageProps => ({
  items: RECAP.map((text, i) => {
    const W = Math.max(280, text.length * 46 * 0.56 + 100);
    const s = 0.8;
    return {kind: 'speechBubble' as const, shadow: false, text, color: GOLD, x: 540 - 0.14 * W * s, y: 620 + i * 215, scale: s, keys: {t: [{at: 0.1 + i * 0.25, value: 0}, {at: 0.35 + i * 0.25, value: 1, ease: 'out' as const}]}};
  }),
  sounds: [0, 1, 2].map((i) => ({type: 'coin.chapter' as const, at: 0.1 + i * 0.25, intensity: 0.55})),
});

/** Compartir: ella le manda el video a su amiga (paloma de luz). */
const share = ({kw}: SectionCtx): StageProps => {
  const send = kw('enviaselo');
  return {
    actors: [
      {role: 'female', x: 300, y: FEET, scale: 1, pose: 'idle', heartColor: GOLD, keys: {heartGlow: [{at: 0, value: 0.9}]}},
      {role: 'female', x: 790, y: FEET, scale: 0.97, flipHorizontal: true, pose: 'idle', tintColor: '#F59E0B', tintAmount: 0.5, keys: {glowIntensity: [{at: send + 0.7, value: 0.55}, {at: send + 1.1, value: 1}], heartGlow: [{at: send + 0.8, value: 0}, {at: send + 1.2, value: 0.9}]}},
    ],
    items: [
      {kind: 'dove', x: 380, y: 940, scale: 0.95, shadow: false, glow: 0.9, glowColor: '#FDE68A', keys: {x: [{at: send - 0.05, value: 380}, {at: send + 0.9, value: 720, ease: 'inOut'}], y: [{at: send - 0.05, value: 940}, {at: send + 0.45, value: 760, ease: 'out'}, {at: send + 0.9, value: 900, ease: 'in'}], opacity: [{at: send - 0.1, value: 0}, {at: send + 0.05, value: 1}, {at: send + 0.85, value: 1}, {at: send + 1.0, value: 0}]}},
    ],
    effects: [{kind: 'sparks', at: send + 0.95, x: 760, y: 900, color: '#FEF3C7'}],
    sounds: [
      {type: 'ui.send', at: send},
      {type: 'glow.warm', at: send + 0.95},
    ],
  };
};

/* ── Video ── */

export const chosenMan3 = defineVideo({
  id: 'ChosenMan3',
  title: 'El hombre que Dios eligió para ti trata así a estas 3 personas',
  template: 'listicle',
  analysis: A,
  narration: 'chosen-man3.mp3',
  cast: 'modern',
  thumbnailTitle: 'El hombre que Dios eligió para ti trata [así] a estas 3 personas',
  rehook: true, // la frase lo dice ("la que más dice de él"): golpe + zoom
  comment: {text: '1, 2 o 3', at: 'escribe', until: 'enviaselo'},
  text: `
#hook El hombre que Dios eligió para ti | trata [así] a estas tres personas. |
#p1 Uno: a tu [familia]. | Si honra a tus padres, | honrará tu hogar. |
#p2a Dos: a quien no puede | darle [nada]. |
#p2b El mesero, | el desconocido… | ahí se ve su [corazón]. |
#rehook Y la tercera | es la que más [dice] de él… |
#p3a A su [madre]. | ¿Cómo la trata a ella? |
#p3b Dice mucho | de cómo te [tratará] a ti. |
#recap ¿En cuál te fijas [primero]? |
#share Escribe uno, dos o tres, | y [envíaselo] a esa amiga, | porque… |
`,
  sections: [
    {id: 'hook', env: {mood: 'sunset'}, scene: () => couple()},
    {id: 'p1', point: 'Tu familia', verse: 'Éxodo 20:12', env: {mood: 'interior'}, transition: 'lightWipe', scene: family},
    {id: 'p2a', point: 'El desconocido', verse: 'Proverbios 19:17', env: {mood: 'night'}, transition: 'slideUp', scene: p2a},
    {id: 'p2b', verse: 'Proverbios 19:17', env: {mood: 'night'}, transition: 'none', scene: p2b},
    {id: 'rehook', rehook: true, env: {mood: 'interior', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p3a', point: 'Su madre', verse: 'Proverbios 31:28', env: {mood: 'interior'}, transition: 'dipWhite', lead: 0.1, scene: mother},
    {id: 'p3b', verse: 'Proverbios 31:28', env: {mood: 'sunset'}, transition: 'crossfade', lead: 0.1, scene: withHer},
    {id: 'recap', outro: true, env: {mood: 'sunset'}, transition: 'lightWipe', scene: recap},
    {id: 'share', env: {mood: 'dawn'}, transition: 'crossfade', scene: share},
  ],
  camera: [
    // "ahí se ve su corazón": empuje hacia él
    {at: at('ahi') - 0.2, zoom: 1, ease: 'soft'},
    {at: at('corazon') + 0.3, zoom: 1.1, ease: 'soft'},
    // re-gancho: zoom lento en la oscuridad
    {at: at('Y', 15) - 0.15, zoom: 1, ease: 'soft'},
    {at: at('de', 17.5) + 0.3, zoom: 1.08, ease: 'soft'},
  ],
  thumbnailAt: at('madre') + 0.8, // el abrazo
});

// Monedas en fila con "tres"; la 3 sale con "Y la tercera" (el re-gancho).
if (chosenMan3.script.steps) {
  chosenMan3.script.steps.introStart = at('tres');
  chosenMan3.script.steps.chapters[2].start = at('Y', 15);
}
