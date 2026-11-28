/**
 * PreparedWoman: "Si eres la mujer que Dios está preparando, vas a notar estas 3 cosas" (30.5 s)
 * Locución: public/prepared-woman.mp3 (tensada de 32.8 s). Ella es la protagonista. Termina en "porque…".
 *
 *   hook   amanecer: ella sola bajo un haz de luz suave, con aura dorada
 *   p1     Salmo 37:4: de noche, móvil en la mano y un bocadillo "escribiendo…" que nunca llega;
 *          "ya no ruegas atención": el móvil y el bocadillo se apagan; "no se mendiga": se yergue, brilla
 *   p2     Filipenses 4:7: su paz es una llama en el pecho; una silueta gris le ofrece la mano ("compañía");
 *          ella dice que no, la silueta se desvanece y la llama florece
 *   rehook "la que más cuesta aceptar": oscuridad, zoom lento, la moneda 3; ella de rodillas, apagada
 *   p3     Oseas 2:14: "te sientes sola" → "pero no estás sola": un haz de luz cae sobre ella;
 *          "apartando para prepararte": un círculo dorado la envuelve
 *   cta    repaso dorado → "1, 2 o 3" → paloma a la amiga ("porque…") → loop al gancho
 */
import analysis from '../narration/prepared-woman.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const GOLD = '#FBBF24';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`PreparedWoman: palabra no encontrada "${needle}"`);
  return w.start;
};

/* ── Escenas ── */

/** Gancho: ella sola bajo una luz suave. */
const hook = (): StageProps => ({
  actors: [{role: 'female', x: 540, y: FEET, scale: 1.05, pose: 'idle', heartColor: GOLD, keys: {heartGlow: [{at: 0, value: 0.7}]}}],
  items: [
    {kind: 'lightBeam', x: 0, y: 0, behind: true, t: 0.55, onActor: {actor: 0, anchor: 'feet'}},
    {kind: 'aura', x: 0, y: 0, behind: true, t: 0.8, onActor: {actor: 0, anchor: 'feet'}},
  ],
});

/** Uno: ya no ruega atención. */
const attention = ({kw}: SectionCtx): StageProps => {
  const ruegas = kw('ruegas');
  const mendiga = kw('mendiga');
  return {
    actors: [
      {
        role: 'female',
        x: 470,
        y: FEET,
        scale: 1.05,
        heartColor: GOLD,
        rightHandTarget: {x: 560, y: 960},
        poses: [{at: 0, pose: 'think'}, {at: ruegas + 0.2, pose: 'idle'}, {at: kw('aprendiste'), pose: 'lookUp'}, {at: mendiga, pose: 'idle'}],
        keys: {heartGlow: [{at: mendiga - 0.3, value: 0.2}, {at: mendiga + 0.4, value: 1}], glowIntensity: [{at: 0, value: 0.7}, {at: mendiga, value: 0.7}, {at: mendiga + 0.5, value: 1}]},
      },
    ],
    items: [
      {kind: 'phone', x: 0, y: 0, scale: 0.5, glow: 0.7, glowColor: '#93C5FD', shadow: false, inHandOf: {actor: 0, hand: 'right'}, keys: {opacity: [{at: ruegas - 0.1, value: 1}, {at: ruegas + 0.3, value: 0}]}},
      {kind: 'speechBubble', x: 660, y: 760, shadow: false, text: '…', keys: {t: [{at: 0, value: 0}, {at: 0.3, value: 1, ease: 'out'}], opacity: [{at: kw('atencion'), value: 1}, {at: kw('atencion') + 0.35, value: 0}]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: mendiga - 0.2, value: 0}, {at: mendiga + 0.5, value: 1, ease: 'out'}]}},
    ],
    effects: [{kind: 'sparks', at: mendiga + 0.1, x: 470, y: 920, color: '#FEF3C7'}],
    sounds: [
      {type: 'ui.pop', at: 0.1, intensity: 0.6},
      {type: 'glow.warm', at: mendiga},
    ],
  };
};

/** Dos: su paz (llama en el pecho) no se cambia por compañía. */
const peace = ({kw}: SectionCtx): StageProps => {
  const relacion = kw('relacion');
  const cambias = kw('cambias');
  const comp = kw('compania');
  return {
    actors: [
      {role: 'female', x: 400, y: FEET, scale: 1.04, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: cambias - 0.2, pose: 'push'}, {at: comp + 0.8, pose: 'idle'}]},
      {
        role: 'male',
        x: 960,
        y: FEET,
        scale: 1,
        flipHorizontal: true,
        tintColor: '#64748B',
        tintAmount: 0.6,
        poses: [{at: 0, pose: 'idle'}, {at: relacion - 0.3, pose: 'reach'}, {at: comp, pose: 'idle'}],
        keys: {
          x: [{at: kw('vale') - 0.2, value: 960}, {at: relacion, value: 720, ease: 'out'}],
          glowIntensity: [{at: 0, value: 0.35}, {at: comp, value: 0.35}, {at: comp + 0.5, value: 0}],
          visible: [{at: comp + 0.45, value: 1}, {at: comp + 0.55, value: 0}],
        },
      },
    ],
    items: [{kind: 'chestFlame', x: 0, y: 0, scale: 0.7, onActor: {actor: 0, anchor: 'chest', dy: 40}, keys: {t: [{at: 0, value: 0}, {at: comp, value: 0}, {at: comp + 0.6, value: 2, ease: 'overshoot'}]}}],
    effects: [{kind: 'sparks', at: comp + 0.4, x: 400, y: 900, color: '#FEF3C7'}],
    sounds: [
      {type: 'reveal', at: kw('paz')},
      {type: 'shine', at: comp + 0.2},
    ],
  };
};

/** Re-gancho y "te sientes sola… pero no estás sola": ella de rodillas, el mismo plano. */
const kneeling = (o: {lightAt?: number; ringAt?: number} = {}): StageProps => ({
  actors: [
    {
      role: 'female',
      x: 520,
      y: 1430,
      scale: 0.95,
      view: 'profile',
      pose: 'kneelPray',
      heartColor: GOLD,
      keys: {
        glowIntensity: o.lightAt === undefined ? [{at: 0, value: 0.3}] : [{at: o.lightAt - 0.1, value: 0.3}, {at: o.lightAt + 0.6, value: 1, ease: 'out'}],
        ...(o.ringAt !== undefined ? {heartGlow: [{at: o.ringAt - 0.3, value: 0.3}, {at: o.ringAt + 0.4, value: 1}]} : {}),
      },
    },
  ],
  items: [
    ...(o.lightAt !== undefined ? [{kind: 'lightBeam' as const, x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet' as const}, keys: {t: [{at: o.lightAt - 0.15, value: 0}, {at: o.lightAt + 0.7, value: 1, ease: 'out' as const}]}}] : []),
    ...(o.ringAt !== undefined ? [{kind: 'aura' as const, x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet' as const}, keys: {t: [{at: o.ringAt - 0.2, value: 0}, {at: o.ringAt + 0.6, value: 1, ease: 'out' as const}]}}] : []),
  ],
});

const rehook = (): StageProps => ({...kneeling(), sounds: [{type: 'heartbeat', at: 0.5}]});
const alone = (): StageProps => kneeling();
const notAlone = ({kw}: SectionCtx): StageProps => ({
  ...kneeling({lightAt: kw('estas'), ringAt: kw('apartando')}),
  effects: [{kind: 'sparks', at: kw('prepararte'), x: 520, y: 1000, color: '#FEF3C7'}],
  sounds: [
    {type: 'reveal', at: kw('estas') - 0.05},
    {type: 'glow.warm', at: kw('apartando')},
  ],
});

/** Repaso dorado. */
const RECAP = ['1 · Ya no ruegas', '2 · Tu paz primero', '3 · Apartada, no sola'];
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

export const preparedWoman = defineVideo({
  id: 'PreparedWoman',
  title: 'Si eres la mujer que Dios está preparando, vas a notar estas 3 cosas',
  template: 'listicle',
  analysis: A,
  narration: 'prepared-woman.mp3',
  cast: 'modern',
  music: 'audio/music/gen/esperanza-crece.mp3',
  thumbnailTitle: 'Si eres la mujer que Dios está [preparando], vas a notar estas 3 cosas',
  rehook: true, // la frase lo dice ("la que más cuesta aceptar"): golpe + zoom
  comment: {text: '1, 2 o 3', at: 'escribe', until: 'enviaselo'},
  text: `
#hook Si eres la mujer | que Dios está [preparando], | vas a notar estas tres cosas. |
#p1 Uno: ya no ruegas [atención]. | Aprendiste que lo que es para ti | no se mendiga. |
#p2 Dos: tu [paz] vale más | que cualquier relación. | Ya no la cambias por compañía. |
#rehook Y la tercera | es la que más cuesta [aceptar]… |
#p3a Te sientes [sola]… |
#p3b pero no estás sola. | Dios te está [apartando] | para prepararte. |
#recap ¿Cuál de las tres | estás [viviendo]? |
#share Escribe uno, dos o tres, | y [envíaselo] a esa amiga, | porque… |
`,
  sections: [
    {id: 'hook', env: {mood: 'dawn'}, scene: hook},
    {id: 'p1', point: 'No ruegas atención', verse: 'Salmo 37:4', env: {mood: 'interior'}, transition: 'lightWipe', scene: attention},
    {id: 'p2', point: 'Tu paz primero', verse: 'Filipenses 4:7', env: {mood: 'sunset'}, transition: 'slideUp', scene: peace},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p3a', point: 'Apartada, no sola', verse: 'Oseas 2:14', env: {mood: 'night', particles: 'none'}, transition: 'none', scene: alone},
    {id: 'p3b', verse: 'Oseas 2:14', env: {mood: 'night', particles: 'none'}, transition: 'none', lead: 0.05, scene: notAlone},
    {id: 'recap', outro: true, env: {mood: 'dawn'}, transition: 'lightWipe', scene: recap},
    {id: 'share', env: {mood: 'dawn'}, transition: 'crossfade', scene: share},
  ],
  camera: [
    // re-gancho: zoom lento hacia ella, sola y de rodillas; se suelta cuando cae la luz
    {at: at('Y', 15) - 0.15, zoom: 1, ease: 'soft'},
    {at: at('sola') + 0.3, zoom: 1.1, ease: 'soft'},
    {at: at('estas', 20) + 0.8, zoom: 1.02, ease: 'soft'},
  ],
  thumbnailAt: at('prepararte') + 0.3,
});

// Monedas en fila con "tres"; la 3 sale con "Y la tercera" (el re-gancho).
if (preparedWoman.script.steps) {
  preparedWoman.script.steps.introStart = at('tres');
  preparedWoman.script.steps.chapters[2].start = at('Y', 15);
}
