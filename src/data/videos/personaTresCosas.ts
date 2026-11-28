/**
 * PersonaTresCosas: "La persona que Dios eligió para ti jamás te hará estas tres cosas, y la última casi nadie la nota." (31.1 s)
 * Locución: public/persona-tres-cosas.mp3 (tensada de 34.1 s a 1.05). Cierre con palabra clave: "Comenta FE" (ManyChat → guía).
 * Neutro a propósito (la mitad de la audiencia son hombres): ella protagoniza el 1, él el 2, los dos oran en el 3.
 *
 *   hook   amanecer: la pareja frente a frente bajo un haz de luz; los corazones se encienden en "nota"
 *   p1     Salmo 37:4: de noche, ella con el móvil y un "…" que nunca llega ("adivinando");
 *          "descansa": el móvil se apaga, aura dorada, su luz se asienta
 *   p2     él protagoniza: una silueta gris le tiende la mano y empuja; en "límites" él la detiene (push)
 *   p2b    la persona correcta (dorada) se queda a su lado sin empujar; en "fe" la llama de su pecho crece
 *   rehook "la que más duele": noche, él de rodillas, solo; latido
 *   p3     Santiago 4:8: la pareja de rodillas; en "aleja" cae un haz de luz sobre los dos; "soltar": sus luces suben
 *   cta    continúa el plano del 3 (sin corte): burbuja de comentario "FE" → loop al gancho
 */
import analysis from '../narration/persona-tres-cosas.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const GOLD = '#FBBF24';
const GRAY = '#64748B';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`PersonaTresCosas: palabra no encontrada "${needle}"`);
  return w.start;
};

/* ── Escenas ── */

/** Gancho: la pareja frente a frente bajo la luz; en "nota" los corazones se encienden. */
const hook = ({kw}: SectionCtx): StageProps => {
  const nota = kw('nota');
  const heart = [{at: 0, value: 0.25}, {at: nota - 0.2, value: 0.25}, {at: nota + 0.5, value: 1, ease: 'out' as const}];
  return {
    actors: [
      {role: 'male', x: 390, y: FEET, scale: 1.02, pose: 'idle', heartColor: GOLD, keys: {heartGlow: heart}},
      {role: 'female', x: 690, y: FEET, scale: 0.97, flipHorizontal: true, pose: 'idle', heartColor: GOLD, keys: {heartGlow: heart}},
    ],
    items: [
      {kind: 'lightBeam', x: 540, y: 0, behind: true, t: 0.6},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: nota - 0.2, value: 0.3}, {at: nota + 0.6, value: 0.9, ease: 'out'}]}},
    ],
    effects: [{kind: 'sparks', at: nota + 0.2, x: 540, y: 980, color: '#FEF3C7'}],
    sounds: [{type: 'glow.warm', at: nota}],
  };
};

/** Uno: no te deja adivinando. Ella, el móvil y un "…" que no llega; en "descansa" todo se calma. */
const guessing = ({kw}: SectionCtx): StageProps => {
  const adiv = kw('adivinando');
  const calm = kw('descansa');
  return {
    actors: [
      {
        role: 'female',
        x: 470,
        y: FEET,
        scale: 1.05,
        heartColor: GOLD,
        rightHandTarget: {x: 560, y: 960},
        poses: [{at: 0, pose: 'think'}, {at: calm - 0.1, pose: 'idle'}, {at: calm + 1.2, pose: 'lookUp'}],
        keys: {heartGlow: [{at: calm - 0.3, value: 0.15}, {at: calm + 0.5, value: 1}], glowIntensity: [{at: 0, value: 0.6}, {at: calm, value: 0.6}, {at: calm + 0.6, value: 1}]},
      },
    ],
    items: [
      {kind: 'phone', x: 0, y: 0, scale: 0.5, glow: 0.7, glowColor: '#93C5FD', shadow: false, inHandOf: {actor: 0, hand: 'right'}, keys: {opacity: [{at: calm - 0.15, value: 1}, {at: calm + 0.25, value: 0}]}},
      {kind: 'speechBubble', x: 660, y: 760, shadow: false, text: '…', keys: {t: [{at: 0.1, value: 0}, {at: 0.4, value: 1, ease: 'out'}], opacity: [{at: adiv + 0.6, value: 1}, {at: adiv + 0.9, value: 0.35}, {at: calm - 0.2, value: 0.35}, {at: calm + 0.1, value: 0}]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: calm - 0.2, value: 0}, {at: calm + 0.6, value: 1, ease: 'out'}]}},
    ],
    effects: [{kind: 'sparks', at: calm + 0.1, x: 470, y: 920, color: '#FEF3C7'}],
    sounds: [
      {type: 'ui.typing', at: 0.4, intensity: 0.5},
      {type: 'glow.warm', at: calm},
    ],
  };
};

/** Dos (él): una silueta gris le empuja a bajar sus límites; él la detiene en "límites". */
const limits = ({kw}: SectionCtx): StageProps => {
  const pide = kw('pide');
  const lim = kw('limites');
  return {
    actors: [
      {role: 'male', x: 420, y: FEET, scale: 1.04, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: lim - 0.2, pose: 'push'}]},
      {
        role: 'female',
        x: 960,
        y: FEET,
        scale: 0.97,
        flipHorizontal: true,
        tintColor: GRAY,
        tintAmount: 0.6,
        poses: [{at: 0, pose: 'idle'}, {at: pide - 0.2, pose: 'reach'}],
        keys: {
          x: [{at: 0.1, value: 960}, {at: pide + 0.3, value: 700, ease: 'out'}, {at: lim + 0.1, value: 700}, {at: lim + 0.6, value: 820, ease: 'out'}],
          glowIntensity: [{at: 0, value: 0.35}],
        },
      },
    ],
    items: [{kind: 'chestFlame', x: 0, y: 0, scale: 0.7, onActor: {actor: 0, anchor: 'chest', dy: 40}, keys: {t: [{at: 0, value: 0.8}]}}],
    effects: [{kind: 'shockwave', at: lim + 0.05, x: 560, y: 1000, color: '#FDE68A'}],
    sounds: [{type: 'impact.hard', at: lim, intensity: 0.45}],
  };
};

/** "Quien te ama de verdad no negocia con tu fe": la persona correcta a su lado; su llama crece en "fe". */
const respects = ({kw}: SectionCtx): StageProps => {
  const fe = kw('fe');
  return {
    actors: [
      {role: 'male', x: 420, y: FEET, scale: 1.04, heartColor: GOLD, pose: 'idle', keys: {heartGlow: [{at: fe - 0.3, value: 0.3}, {at: fe + 0.4, value: 1}]}},
      {role: 'female', x: 680, y: FEET, scale: 0.97, flipHorizontal: true, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: fe + 0.3, pose: 'offer'}], keys: {x: [{at: 0, value: 940}, {at: kw('verdad') + 0.2, value: 690, ease: 'out'}], heartGlow: [{at: fe - 0.3, value: 0.3}, {at: fe + 0.4, value: 1}]}},
    ],
    items: [
      {kind: 'chestFlame', x: 0, y: 0, scale: 0.7, onActor: {actor: 0, anchor: 'chest', dy: 40}, keys: {t: [{at: 0, value: 0.8}, {at: fe - 0.1, value: 0.8}, {at: fe + 0.6, value: 2.4, ease: 'overshoot'}]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: fe - 0.2, value: 0}, {at: fe + 0.6, value: 0.9, ease: 'out'}]}},
    ],
    effects: [{kind: 'sparks', at: fe + 0.4, x: 420, y: 900, color: '#FEF3C7'}],
    sounds: [{type: 'shine', at: fe}],
  };
};

/** Re-gancho: él, solo y de rodillas en la noche. */
const rehook = (): StageProps => ({
  actors: [{role: 'male', x: 540, y: 1430, scale: 0.95, view: 'profile', pose: 'kneelPray', heartColor: GOLD, keys: {glowIntensity: [{at: 0, value: 0.3}]}}],
  sounds: [{type: 'heartbeat', at: 0.4}],
});

/** Tres: la pareja de rodillas; la luz cae en "aleja" y sus luces suben en "soltar". El cierre sigue en este plano. */
const closer = ({kw}: SectionCtx): StageProps => {
  const aleja = kw('aleja');
  const soltar = kw('soltar');
  const rise = [{at: soltar - 0.2, value: 0.5}, {at: soltar + 0.7, value: 1, ease: 'out' as const}];
  return {
    actors: [
      {role: 'male', x: 410, y: 1430, scale: 0.95, view: 'profile', pose: 'kneelPray', heartColor: GOLD, keys: {glowIntensity: [{at: 0, value: 0.35}, ...rise], heartGlow: rise}},
      {role: 'female', x: 680, y: 1430, scale: 0.92, view: 'profile', flipHorizontal: true, pose: 'kneelPray', heartColor: GOLD, keys: {glowIntensity: [{at: 0, value: 0.35}, ...rise], heartGlow: rise}},
    ],
    items: [
      {kind: 'lightBeam', x: 545, y: 0, behind: true, keys: {t: [{at: aleja - 0.15, value: 0}, {at: aleja + 0.7, value: 1, ease: 'out'}]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: soltar - 0.2, value: 0}, {at: soltar + 0.6, value: 0.9, ease: 'out'}]}},
    ],
    effects: [
      {kind: 'sparks', at: soltar + 0.3, x: 545, y: 980, color: '#FEF3C7'},
      {kind: 'burst', at: kw('viene'), x: 545, y: 900, color: '#FDE68A'},
    ],
    sounds: [
      {type: 'reveal', at: aleja - 0.05},
      {type: 'glow.warm', at: soltar},
      {type: 'shine', at: kw('viene'), intensity: 0.6},
    ],
  };
};

/* ── Video ── */

export const personaTresCosas = defineVideo({
  id: 'PersonaTresCosas',
  title: 'La persona que Dios eligió para ti jamás te hará estas 3 cosas',
  template: 'listicle',
  analysis: A,
  narration: 'persona-tres-cosas.mp3',
  cast: 'modern',
  music: 'audio/music/gen/esperanza-crece.mp3',
  thumbnailTitle: 'La persona que Dios eligió para ti jamás te hará estas [3 cosas]',
  rehook: true, // la frase lo dice ("la que más duele"): golpe + zoom
  comment: {text: 'FE', at: 'comenta'},
  text: `
#hook La [persona] que Dios eligió para ti | jamás te hará estas tres cosas, | y la [última] casi nadie la nota. |
#p1 Uno: no te deja [adivinando]. | Con esa persona tu alma [descansa]; | no vive en alerta. |
#p2 Dos: no te pide que bajes tus [límites]. |
#p2b Quien te ama de [verdad] | no negocia con tu fe. |
#rehook Y la tercera | es la que más [duele]... |
#p3 Nunca te [aleja] de Dios. | Si para estar con alguien | tienes que [soltar] a Dios, | eso no viene de Él. |
#cta Tengo las siete señales [completas]. | Comenta FE | y te las envío, | porque... |
`,
  sections: [
    {id: 'hook', env: {mood: 'dawn'}, scene: hook},
    {id: 'p1', point: 'No te deja adivinando', verse: 'Salmo 37:4', env: {mood: 'night'}, scene: guessing},
    {id: 'p2', point: 'Respeta tus límites', verse: '1 Corintios 13:5', env: {mood: 'sunset'}, transition: 'slideUp', scene: limits},
    {id: 'p2b', verse: '1 Corintios 13:5', env: {mood: 'sunset'}, transition: 'none', lead: 0.05, scene: respects},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p3', point: 'Te acerca a Dios', verse: 'Santiago 4:8', env: {mood: 'divine'}, transition: 'dipWhite', scene: closer},
    {id: 'cta', continue: true},
  ],
  thumbnailAt: at('soltar') + 0.9,
});

// La moneda 3 sale con "Y la tercera" (el re-gancho), como en PreparedWoman.
if (personaTresCosas.script.steps) {
  personaTresCosas.script.steps.chapters[2].start = at('Y', 15);
}
