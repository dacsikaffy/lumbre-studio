/**
 * ChosenMan2: "El hombre que Dios eligió para ti SIEMPRE hará estas 3 cosas" (Parte 2, 30.1 s)
 * Locución: public/chosen-man2.mp3 (tensada de 38.4 s). Espejo positivo del video 3: mismo mundo y
 * mismo plano de pareja (él con aura dorada) para que se lea como serie.
 *
 *   hook   atardecer púrpura/ámbar: la pareja del video 3 + etiqueta "Parte 2"
 *   p1     Lucas 8:16: de día él camina hacia ella / "no solo cuando está aburrido": de noche, solo con
 *          el móvil / "no te esconde": de la mano, a plena luz
 *   p2     1 Tesalonicenses 4:3-4: ella levanta la mano en "no" y un círculo dorado marca su espacio;
 *          él se detiene en el borde; "lo acercan a Dios": un haz de luz cae sobre él
 *   rehook "la que casi nadie nota": oscuridad, una figura pequeña y apagada de rodillas; zoom lento
 *   p3     Santiago 5:16: "ora por ti": él arrodillado se enciende; "pelea tus batallas": ella a lo lejos
 *          entre sombras rojas; un hilo de luz dorada va de él a ella y las sombras se rompen
 *   cta    repaso de las 3 en dorado → "1, 2 o 3" → paloma a la amiga → vuelve al plano del gancho
 */
import analysis from '../narration/chosen-man2.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import type {EaseName} from '../../engine/motion';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const GOLD = '#FBBF24';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`ChosenMan2: palabra no encontrada "${needle}"`);
  return w.start;
};
type Key = {at: number; value: number; ease?: EaseName};

/* ── Escenas ── */

/** El plano de pareja del video 3 (serie). */
const couple = (): StageProps => ({
  actors: [
    {role: 'male', x: 380, y: FEET, scale: 1.02, pose: 'idle'},
    {role: 'female', x: 650, y: FEET, scale: 0.97, flipHorizontal: true, pose: 'idle', heartColor: GOLD},
  ],
  items: [{kind: 'aura', x: 0, y: 0, behind: true, t: 0.85, onActor: {actor: 0, anchor: 'feet'}}],
});

/** Uno (día): él camina hacia ella a plena luz. */
const dayWalk = ({kw, length}: SectionCtx): StageProps => ({
  actors: [
    {role: 'male', x: 120, y: FEET, scale: 1, view: 'profile', walkWhenMoving: true, keys: {x: [{at: 0, value: 120}, {at: kw('dia') + 0.4, value: 470, ease: 'out'}]}},
    {role: 'female', x: 720, y: FEET, scale: 0.97, flipHorizontal: true, pose: 'idle', heartColor: GOLD, keys: {heartGlow: [{at: kw('dia'), value: 0.2}, {at: length, value: 0.8}]}},
  ],
  sounds: [{type: 'shine', at: kw('dia') - 0.1}],
});

/** "No solo cuando está aburrido": de noche, solo, con el móvil. */
const boredPhone = ({kw}: SectionCtx): StageProps => ({
  actors: [{role: 'male', x: 540, y: FEET, scale: 1.08, pose: 'think', glowIntensity: 0.55, rightHandTarget: {x: 640, y: 980}}],
  items: [{kind: 'phone', x: 0, y: 0, scale: 0.5, glow: 0.7, glowColor: '#93C5FD', shadow: false, inHandOf: {actor: 0, hand: 'right'}}],
  sounds: [{type: 'ui.pop', at: kw('aburrido') - 0.1, intensity: 0.6}],
});

/** "Quien te valora no te esconde": de la mano, en el centro de la luz. */
const notHidden = ({kw}: SectionCtx): StageProps => ({
  actors: [
    {role: 'male', x: 420, y: FEET, scale: 1.02, pose: 'idle'},
    {role: 'female', x: 640, y: FEET, scale: 0.97, flipHorizontal: true, pose: 'idle', heartColor: GOLD, keys: {heartGlow: [{at: 0, value: 0.6}, {at: kw('esconde'), value: 1}]}},
  ],
  items: [{kind: 'lightBeam', x: 530, y: FEET, behind: true, keys: {t: [{at: 0, value: 0.3}, {at: kw('esconde'), value: 1, ease: 'out'}]}}],
  effects: [{kind: 'sparks', at: kw('esconde') + 0.1, x: 530, y: 900, color: '#FEF3C7'}],
  sounds: [{type: 'glow.warm', at: kw('esconde')}],
});

/** Dos: su "no" dibuja un círculo dorado; él se detiene en el borde y luego recibe la luz. */
const HER_X = 700;
const boundary = (o: {no: number; stop?: Key[]; beamAt?: number; lookAt?: number; bowAt?: number}): StageProps => ({
  actors: [
    {
      role: 'male',
      x: 150,
      y: FEET,
      scale: 1.02,
      view: o.stop ? 'profile' : undefined,
      walkWhenMoving: !!o.stop,
      ...(o.stop ? {keys: {x: o.stop}} : {}),
      poses: [{at: 0, pose: 'idle'}, ...(o.bowAt !== undefined ? [{at: o.bowAt, pose: 'bow' as const}] : []), ...(o.lookAt !== undefined ? [{at: o.lookAt, pose: 'lookUp' as const}] : [])],
    },
    {role: 'female', x: HER_X, y: FEET, scale: 0.98, flipHorizontal: true, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: o.no - 0.25, pose: 'push'}, {at: o.no + 1.6, pose: 'idle'}]},
  ],
  items: [
    {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 1, anchor: 'feet'}, keys: {t: [{at: o.no - 0.15, value: 0}, {at: o.no + 0.3, value: 1, ease: 'out'}]}},
    ...(o.beamAt !== undefined ? [{kind: 'lightBeam' as const, x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet' as const}, keys: {t: [{at: o.beamAt - 0.2, value: 0}, {at: o.beamAt + 0.5, value: 1, ease: 'out' as const}]}}] : []),
  ],
});

const STOP_X = 450;
const sayNo = ({kw}: SectionCtx): StageProps => {
  const no = kw('no');
  return {
    ...boundary({no, stop: [{at: 0, value: 150}, {at: no - 0.1, value: STOP_X - 40, ease: 'linear'}, {at: no + 0.25, value: STOP_X, ease: 'out'}]}),
    effects: [{kind: 'shockwave', at: no + 0.05, x: HER_X, y: FEET, color: GOLD}],
    sounds: [{type: 'reveal', at: no}],
  };
};

const limits = ({kw}: SectionCtx): StageProps => {
  const b = boundary({no: -5, stop: [{at: 0, value: STOP_X}], bowAt: kw('limites'), lookAt: kw('acercan'), beamAt: kw('acercan')});
  return {
    ...b,
    items: [{kind: 'aura', x: 0, y: 0, behind: true, t: 1, onActor: {actor: 1, anchor: 'feet'}}, ...(b.items ?? []).slice(1)],
    effects: [{kind: 'sparks', at: kw('dios') + 0.1, x: STOP_X, y: 880, color: '#FEF3C7'}],
    sounds: [
      {type: 'shine', at: kw('acercan') - 0.15},
      {type: 'glow.warm', at: kw('dios')},
    ],
  };
};

/** Re-gancho + "ora por ti": el mismo plano; una figura pequeña de rodillas que nadie ve. */
const praying = (o: {lightAt?: number}): StageProps => ({
  actors: [
    {
      role: 'male',
      x: 500,
      y: 1400,
      scale: 0.9,
      view: 'profile',
      pose: 'kneelPray',
      keys: {glowIntensity: o.lightAt === undefined ? [{at: 0, value: 0.22}] : [{at: o.lightAt - 0.1, value: 0.22}, {at: o.lightAt + 0.6, value: 1, ease: 'out'}]},
    },
  ],
  items: o.lightAt === undefined ? [] : [{kind: 'lightBeam', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: o.lightAt - 0.15, value: 0}, {at: o.lightAt + 0.7, value: 1, ease: 'out'}]}}],
});

const rehook = (): StageProps => ({...praying({}), sounds: [{type: 'heartbeat', at: 0.4}]});
const prayFor = ({kw}: SectionCtx): StageProps => ({...praying({lightAt: kw('ora')}), sounds: [{type: 'reveal', at: kw('ora') - 0.05}]});

/** "Pelea tus batallas de rodillas": un hilo de oro de él a ella rompe las sombras. */
const battles = ({kw}: SectionCtx): StageProps => {
  const batallas = kw('batallas');
  const rodillas = kw('rodillas');
  return {
    actors: [
      {role: 'male', x: 230, y: 1440, scale: 0.98, view: 'profile', pose: 'kneelPray', glowIntensity: 1},
      {role: 'female', x: 770, y: FEET, scale: 0.97, flipHorizontal: true, heartColor: GOLD, poses: [{at: 0, pose: 'grieve'}, {at: rodillas + 0.1, pose: 'lookUp'}], keys: {glowIntensity: [{at: 0, value: 0.5}, {at: rodillas, value: 0.5}, {at: rodillas + 0.5, value: 1}], heartGlow: [{at: rodillas, value: 0}, {at: rodillas + 0.5, value: 1}]}},
    ],
    items: [
      {kind: 'chaosCloud', x: 0, y: 0, scale: 1.25, onActor: {actor: 1, anchor: 'chest', dy: 40}, keys: {t: [{at: 0, value: 0.8}, {at: rodillas, value: 0.8}, {at: rodillas + 0.3, value: 0}], opacity: [{at: rodillas, value: 1}, {at: rodillas + 0.35, value: 0}]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 1, anchor: 'feet'}, keys: {t: [{at: rodillas, value: 0}, {at: rodillas + 0.6, value: 1, ease: 'out'}]}},
    ],
    beams: [
      {
        from: {actor: 0, anchor: 'chest'},
        to: {actor: 0, anchor: 'chest', dx: 10},
        toAlt: {actor: 1, anchor: 'chest'},
        width: 12,
        overhang: 0,
        keys: {t: [{at: 0, value: 1}], attach: [{at: batallas - 0.3, value: 0}, {at: rodillas, value: 1, ease: 'inOut'}]},
      },
    ],
    effects: [{kind: 'burst', at: rodillas + 0.05, x: 770, y: 930, color: '#FEF3C7', size: 1}],
    sounds: [
      {type: 'rise', at: batallas - 0.4},
      {type: 'impact.glass', at: rodillas, intensity: 0.7},
      {type: 'glow.warm', at: rodillas + 0.3},
    ],
  };
};

/** Repaso dorado de las tres. */
const RECAP = ['1 · Te busca de día', '2 · Respeta tu no', '3 · Ora por ti'];
const recap = (): StageProps => ({
  items: RECAP.map((text, i) => {
    const W = Math.max(280, text.length * 46 * 0.56 + 100);
    const s = 0.8;
    return {kind: 'speechBubble' as const, shadow: false, text, color: GOLD, x: 540 - 0.14 * W * s, y: 620 + i * 215, scale: s, keys: {t: [{at: 0.15 + i * 0.3, value: 0}, {at: 0.42 + i * 0.3, value: 1, ease: 'out' as const}]}};
  }),
  sounds: [0, 1, 2].map((i) => ({type: 'coin.chapter' as const, at: 0.15 + i * 0.3, intensity: 0.55})),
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
      {type: 'whoosh', at: send},
      {type: 'glow.warm', at: send + 0.95},
    ],
  };
};

/* ── Video ── */

export const chosenMan2 = defineVideo({
  id: 'ChosenMan2',
  title: 'El hombre que Dios eligió para ti siempre hará estas 3 cosas (Parte 2)',
  template: 'listicle',
  analysis: A,
  narration: 'chosen-man2.mp3',
  cast: 'modern',
  thumbnailTitle: 'El hombre que Dios eligió para ti [siempre] hará estas 3 cosas',
  hook: {badge: 'Parte 2', style: 'full'}, // publicado así
  rehook: true, // la frase lo dice ("la que casi nadie nota"): golpe + zoom
  comment: {text: '1, 2 o 3', at: 'escribe', until: 'enviaselo'},
  text: `
#hook El hombre que Dios eligió para ti | [siempre] hará estas tres cosas. |
#p1a Uno: te busca de [día], |
#p1x no solo cuando está [aburrido]. |
#p1b Quien te valora | no te [esconde]. |
#p2a Dos: respeta tu [no]. |
#p2b Tus [límites] no lo alejan… | lo acercan a Dios. |
#rehook Y la tercera | es la que casi [nadie] nota… |
#p3a [Ora] por ti, | no solo contigo. |
#p3b Un hombre de Dios | pelea tus [batallas] | de rodillas. |
#recap ¿Cuál de las tres | es la más [importante] para ti? |
#share Escribe uno, dos o tres, | y [envíaselo] a esa amiga… |
#loop porque el hombre | que Dios eligió para ti… |
`,
  sections: [
    {id: 'hook', env: {mood: 'sunset'}, scene: couple},
    {id: 'p1a', point: 'Te busca de día', verse: 'Lucas 8:16', env: {mood: 'garden'}, transition: 'lightWipe', scene: dayWalk},
    {id: 'p1x', verse: 'Lucas 8:16', env: {mood: 'night', particles: 'none'}, transition: 'whip', lead: 0.08, scene: boredPhone},
    {id: 'p1b', verse: 'Lucas 8:16', env: {mood: 'garden'}, transition: 'whip', lead: 0.08, scene: notHidden},
    {id: 'p2a', point: 'Respeta tu no', verse: '1 Tesalonicenses 4:4', env: {mood: 'dawn'}, transition: 'slideUp', scene: sayNo},
    {id: 'p2b', verse: '1 Tesalonicenses 4:4', env: {mood: 'dawn'}, transition: 'none', scene: limits},
    {id: 'rehook', rehook: true, env: {mood: 'interior', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p3a', point: 'Ora por ti', verse: 'Santiago 5:16', env: {mood: 'interior', particles: 'none'}, transition: 'none', scene: prayFor},
    {id: 'p3b', verse: 'Santiago 5:16', env: {mood: 'night'}, transition: 'crossfade', lead: 0.1, scene: battles},
    {id: 'recap', outro: true, env: {mood: 'sunset'}, transition: 'lightWipe', scene: recap},
    {id: 'share', env: {mood: 'dawn'}, transition: 'crossfade', scene: share},
    {id: 'loop', env: {mood: 'sunset'}, transition: 'crossfade', scene: couple},
  ],
  camera: [
    // re-gancho: zoom lento hacia la figura que nadie ve; se suelta cuando él se enciende
    {at: at('y', 13) - 0.15, zoom: 1, ease: 'soft'},
    {at: at('nota') + 0.4, zoom: 1.1, ease: 'soft'},
    {at: at('ora') + 0.8, zoom: 1.04, ease: 'soft'},
  ],
  thumbnailAt: at('rodillas') + 0.4, // el hilo de oro ya llegó; antes del corte al repaso
});

// Monedas en fila con "tres"; la 3 sale con "Y la tercera" (el re-gancho).
if (chosenMan2.script.steps) {
  chosenMan2.script.steps.introStart = at('tres');
  chosenMan2.script.steps.chapters[2].start = at('y', 13);
}
