/**
 * ThreePhrases: "Si te dice estas 3 frases, Dios te está protegiendo de él" (35.1 s, lista de 3)
 * Locución: public/three-phrases.mp3 (tensada de 42.3 s).
 *
 *   hook   atardecer: pareja frente a frente; en "protegiendo" un aura dorada la envuelve a ella
 *   p1     Proverbios 12:15: de su cabeza sale un bocadillo de cristal «Así soy yo… acéptame», dulce → rojo.
 *          "El amor de verdad crece": su luz crece; "el orgullo no quiere cambiar": el bocadillo se agrieta
 *   p2     Proverbios 13:20: «Tus amigas te llenan la cabeza»; ella entre él y sus amigas.
 *          "Quiere aislarte": un muro de cristal oscuro sube entre ella y sus amigas; todas se apagan
 *   rehook "Y la tercera es la más peligrosa, porque suena a amor": oscuridad, zoom lento, la moneda 3;
 *          aparece un bocadillo rosa "escribiendo…" con corazoncitos
 *   p3     1 Corintios 13:5: «Si me amaras… lo harías», dulce; en "amor" se vuelve rojo; en "presión"
 *          cae sobre ella y la aplasta; "el amor verdadero no exige": estalla, ella se levanta con su luz
 *   cta    repaso de las 3 frases agrietadas → burbuja de comentario "1, 2 o 3" → una paloma lleva el
 *          mensaje a la amiga → vuelve al plano del gancho (el loop empalma "…estas tres frases")
 */
import analysis from '../narration/three-phrases.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageActor, StageProps} from '../../metaphors/StageScene';
import type {EaseName} from '../../engine/motion';
import type {PoseKey} from '../../characters/poses';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`ThreePhrases: palabra no encontrada "${needle}"`);
  return w.start;
};

const ROSE = '#FB7185';
type Key = {at: number; value: number; ease?: EaseName};
/** Bocadillo: aparece en `a`, se pone rojo en `r`, se agrieta en `c` (opcional). */
const bubbleT = (a: number, r?: number, c?: number): Key[] => [
  {at: a - 0.12, value: 0},
  {at: a + 0.28, value: 1, ease: 'out'},
  ...(r !== undefined ? [{at: r - 0.05, value: 1}, {at: r + 0.3, value: 2, ease: 'snap' as const}] : []),
  ...(c !== undefined ? [{at: c - 0.05, value: 2}, {at: c + 0.5, value: 3, ease: 'out' as const}] : []),
];

/* ── Escenas ── */

/** Gancho y cierre: mismo plano (loop invisible). `protect` = segundo en que sale el aura (o nunca). */
const couple = (protect?: number): StageProps => ({
  actors: [
    {role: 'male', x: 330, y: FEET, scale: 1.02, pose: 'idle'},
    {role: 'female', x: 745, y: FEET, scale: 0.97, flipHorizontal: true, pose: 'idle', heartColor: '#FBBF24'},
  ],
  items: protect === undefined ? [] : [{kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 1, anchor: 'feet'}, keys: {t: [{at: protect - 0.2, value: 0}, {at: protect + 0.5, value: 1, ease: 'out'}]}}],
});

const hook = ({kw}: SectionCtx): StageProps => ({...couple(kw('protegiendo')), sounds: [{type: 'shine', at: kw('protegiendo') - 0.1}]});

/** Uno: plano a dos, él habla. Las dos secciones del punto 1 comparten el plano (corte 'none'). */
const P1_ACTORS = (herGlow: Key[], herPoses: PoseKey[]): StageActor[] => [
  {role: 'male', x: 290, y: 1500, scale: 1.12, pose: 'idle'},
  {role: 'female', x: 790, y: 1500, scale: 1.08, flipHorizontal: true, poses: herPoses, heartColor: '#FBBF24', keys: {glowIntensity: herGlow}},
];
const BUBBLE1 = {kind: 'speechBubble' as const, x: 0, y: 0, shadow: false, text: '«Así soy yo… acéptame»', onActor: {actor: 0, anchor: 'head' as const, dx: 120, dy: -70}};

const p1a = ({kw}: SectionCtx): StageProps => ({
  actors: P1_ACTORS([{at: 0, value: 1}, {at: kw('aceptame') + 0.2, value: 0.75}], [{at: 0, pose: 'idle'}, {at: kw('aceptame') + 0.1, pose: 'grieve'}]),
  items: [{...BUBBLE1, keys: {t: bubbleT(kw('asi'), kw('aceptame'))}}],
  sounds: [{type: 'ui.pop', at: kw('asi')}],
});

const p1b = ({kw, length}: SectionCtx): StageProps => {
  const crece = kw('crece');
  const cambiar = kw('cambiar');
  return {
    actors: P1_ACTORS(
      [{at: 0, value: 0.75}, {at: crece - 0.1, value: 0.75}, {at: crece + 0.4, value: 1, ease: 'out'}, {at: kw('orgullo'), value: 1}, {at: cambiar + 0.3, value: 0.7}],
      [{at: 0, pose: 'grieve'}, {at: crece, pose: 'idle'}],
    ),
    items: [{...BUBBLE1, keys: {t: [{at: 0, value: 2}, {at: kw('orgullo') - 0.05, value: 2}, {at: cambiar + 0.3, value: 3, ease: 'out'}], opacity: [{at: length - 0.35, value: 1}, {at: length, value: 0}]}}],
    effects: [{kind: 'sparks', at: crece + 0.1, x: 790, y: 960, color: '#FEF3C7'}],
    sounds: [
      {type: 'glow.warm', at: crece},
      {type: 'impact.glass', at: cambiar, intensity: 0.7},
    ],
  };
};

/** Dos: él a la izquierda; ella en medio; sus amigas detrás, a la derecha. */
const P2_ACTORS = (k: {her: Key[]; friends: Key[]}): StageActor[] => [
  {role: 'male', x: 165, y: FEET, scale: 1.04, pose: 'idle'},
  {role: 'female', x: 455, y: FEET, scale: 0.98, flipHorizontal: true, pose: 'idle', heartColor: '#FBBF24', keys: {glowIntensity: k.her}},
  {role: 'female', x: 790, y: FEET - 30, scale: 0.82, flipHorizontal: true, pose: 'idle', tintColor: '#F59E0B', tintAmount: 0.55, keys: {glowIntensity: k.friends}},
  {role: 'female', x: 905, y: FEET - 40, scale: 0.78, flipHorizontal: true, pose: 'idle', tintColor: '#34D399', tintAmount: 0.5, keys: {glowIntensity: k.friends}},
];
const BUBBLE2 = {kind: 'speechBubble' as const, x: 0, y: 0, shadow: false, text: '«Tus amigas te\nllenan la cabeza»', onActor: {actor: 0, anchor: 'head' as const, dx: 105, dy: -60}};

const p2a = ({kw}: SectionCtx): StageProps => ({
  actors: P2_ACTORS({her: [{at: 0, value: 0.85}, {at: kw('cabeza') + 0.2, value: 0.7}], friends: [{at: 0, value: 1}]}),
  items: [{...BUBBLE2, keys: {t: bubbleT(kw('tus'), kw('cabeza'))}}],
  sounds: [{type: 'ui.pop', at: kw('tus')}],
});

const p2b = ({kw, length}: SectionCtx): StageProps => {
  const cuidando = kw('cuidando');
  const aislarte = kw('aislarte');
  return {
    actors: P2_ACTORS({
      her: [{at: 0, value: 0.7}, {at: aislarte, value: 0.7}, {at: aislarte + 0.5, value: 0.45}],
      friends: [{at: aislarte, value: 1}, {at: aislarte + 0.6, value: 0.3}],
    }),
    items: [
      {...BUBBLE2, keys: {t: [{at: 0, value: 2}, {at: cuidando - 0.05, value: 2}, {at: cuidando + 0.45, value: 3, ease: 'out'}], opacity: [{at: aislarte - 0.3, value: 1}, {at: aislarte, value: 0}]}},
      {kind: 'glassWall', x: 625, y: FEET + 20, scale: 1, shadow: false, keys: {t: [{at: aislarte - 0.12, value: 0}, {at: aislarte + 0.22, value: 1, ease: 'snap'}]}},
    ],
    effects: [{kind: 'shockwave', at: aislarte + 0.2, x: 625, y: FEET, color: '#7C3AED'}],
    sounds: [
      {type: 'impact.glass', at: cuidando, intensity: 0.6},
      {type: 'impact.hard', at: aislarte + 0.15},
    ],
  };
};

/** Re-gancho + punto 3: el mismo plano oscuro; el tercer bocadillo es rosa y "suena a amor". */
const P3_ACTORS = (k: {her: Key[]; crouch?: Key[]; heart?: Key[]}, poses: PoseKey[]): StageActor[] => [
  {role: 'male', x: 290, y: FEET, scale: 1.04, pose: 'idle', glowIntensity: 0.6},
  {role: 'female', x: 760, y: FEET, scale: 1, flipHorizontal: true, poses, heartColor: ROSE, keys: {glowIntensity: k.her, ...(k.crouch ? {crouch: k.crouch} : {}), ...(k.heart ? {heartGlow: k.heart} : {})}},
];
const B3 = {kind: 'speechBubble' as const, shadow: false, color: ROSE};
const B3_X = 400;
const B3_Y = 800;

const rehook = ({kw}: SectionCtx): StageProps => ({
  actors: P3_ACTORS({her: [{at: 0, value: 0.55}], heart: [{at: kw('suena') - 0.2, value: 0}, {at: kw('amor') + 0.3, value: 0.8}]}, [{at: 0, pose: 'idle'}]),
  items: [{...B3, x: B3_X, y: B3_Y, text: '…', glowColor: ROSE, keys: {t: bubbleT(kw('peligrosa') + 0.3), glow: [{at: kw('suena'), value: 0}, {at: kw('amor') + 0.3, value: 0.6}]}}],
  sounds: [{type: 'heartbeat', at: 0.5}],
});

const p3a = ({kw}: SectionCtx): StageProps => ({
  actors: P3_ACTORS({her: [{at: 0, value: 0.55}, {at: kw('harias'), value: 0.8}], heart: [{at: 0, value: 0.8}]}, [{at: 0, pose: 'idle'}, {at: kw('harias') - 0.2, pose: 'reach'}]),
  items: [{...B3, x: B3_X, y: B3_Y, text: '«Si me amaras…\nlo harías»', glowColor: ROSE, glow: 0.6, keys: {t: [{at: 0, value: 0}, {at: 0.22, value: 1, ease: 'out'}]}}],
});

const p3b = ({kw}: SectionCtx): StageProps => {
  const amor = kw('amor');
  const presion = kw('presion');
  const verdadero = kw('verdadero');
  const exige = kw('exige');
  return {
    actors: P3_ACTORS(
      {
        her: [{at: 0, value: 0.8}, {at: amor, value: 0.6}, {at: presion + 0.3, value: 0.3}, {at: verdadero, value: 0.3}, {at: verdadero + 0.6, value: 1, ease: 'out'}],
        crouch: [{at: presion - 0.05, value: 0}, {at: presion + 0.3, value: 0.38, ease: 'snap'}, {at: verdadero, value: 0.38}, {at: verdadero + 0.6, value: 0, ease: 'out'}],
        heart: [{at: 0, value: 0.8}, {at: amor + 0.2, value: 0.2}, {at: verdadero + 0.2, value: 0.2}, {at: exige, value: 1}],
      },
      [{at: 0, pose: 'reach'}, {at: amor + 0.1, pose: 'idle'}, {at: presion, pose: 'despair'}, {at: verdadero + 0.2, pose: 'praise'}],
    ),
    items: [
      {
        ...B3,
        x: B3_X,
        y: B3_Y,
        text: '«Si me amaras…\nlo harías»',
        keys: {
          t: [{at: 0, value: 1}, {at: amor - 0.05, value: 1}, {at: amor + 0.3, value: 2, ease: 'snap'}, {at: verdadero - 0.1, value: 2}, {at: verdadero + 0.15, value: 3}],
          // en "presión" cae sobre ella
          x: [{at: presion - 0.1, value: B3_X}, {at: presion + 0.3, value: 590, ease: 'snap'}],
          y: [{at: presion - 0.1, value: B3_Y}, {at: presion + 0.3, value: 900, ease: 'snap'}],
          scale: [{at: presion - 0.1, value: 1}, {at: presion + 0.3, value: 1.08, ease: 'snap'}],
          opacity: [{at: verdadero + 0.1, value: 1}, {at: verdadero + 0.2, value: 0}],
        },
      },
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 1, anchor: 'feet'}, keys: {t: [{at: verdadero + 0.1, value: 0}, {at: exige, value: 1, ease: 'out'}]}},
    ],
    effects: [
      {kind: 'shatter', at: verdadero + 0.12, x: 680, y: 780, color: '#FECACA'},
      {kind: 'burst', at: exige, x: 760, y: 1000, color: '#FEF3C7', size: 1},
    ],
    sounds: [
      {type: 'impact.hard', at: presion + 0.25},
      {type: 'impact.glass', at: verdadero + 0.1},
      {type: 'reveal', at: exige - 0.1},
    ],
  };
};

/** Repaso: las tres frases, rojas y agrietadas, una tras otra. */
const RECAP = ['1 · «Así soy yo»', '2 · «Tus amigas…»', '3 · «Si me amaras»'];
const recap = (): StageProps => ({
  items: RECAP.map((text, i) => {
    const W = Math.max(280, text.length * 46 * 0.56 + 100);
    const s = 0.78;
    return {kind: 'speechBubble' as const, shadow: false, text, x: 540 - 0.14 * W * s, y: 600 + i * 215, scale: s, keys: {t: [{at: 0.15 + i * 0.28, value: 0}, {at: 0.4 + i * 0.28, value: 1, ease: 'out' as const}, {at: 0.55 + i * 0.28, value: 2.7}]}};
  }),
  sounds: [0, 1, 2].map((i) => ({type: 'ui.pop' as const, at: 0.15 + i * 0.28})),
});

/** Comentar y compartir: ella le manda el video a su amiga (una paloma de luz). */
const share = ({kw}: SectionCtx): StageProps => {
  const send = kw('enviaselo');
  return {
    actors: [
      {role: 'female', x: 300, y: FEET, scale: 1, pose: 'idle', heartColor: '#FBBF24', keys: {heartGlow: [{at: 0, value: 0.9}]}},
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

export const threePhrases = defineVideo({
  id: 'ThreePhrases',
  title: 'Si te dice estas 3 frases, Dios te está protegiendo de él',
  template: 'listicle',
  analysis: A,
  narration: 'three-phrases.mp3',
  cast: 'modern',
  music: 'audio/music/gen/misterio.mp3',
  thumbnailTitle: 'Si te dice estas [3 frases], Dios te está protegiendo de él',
  rehook: true, // la frase ya lo dice ("la más peligrosa"); golpe + zoom, sin sello
  comment: {text: '1, 2 o 3', at: 'escribe', until: 'enviaselo'},
  text: `
#hook Si te dice estas [tres frases], | Dios te está protegiendo de él. |
#p1a Uno: «Así soy yo… | [acéptame]». |
#p1b El amor de verdad [crece]; | el orgullo | no quiere cambiar. |
#p2a Dos: «Tus amigas | te llenan la [cabeza]». |
#p2b No te está cuidando: | quiere [aislarte] | de quienes te aman. |
#rehook Y la tercera… | es la más [peligrosa]… | porque suena a amor… |
#p3a «Si me amaras… | lo harías». |
#p3b Eso no es amor, | es [presión]. | El amor verdadero | no exige. |
#recap ¿Cuál de las tres | te han dicho? |
#share Escribe uno, dos o tres, | y [envíaselo] a esa amiga… |
#loop porque si te dice | estas tres frases… |
`,
  sections: [
    {id: 'hook', env: {mood: 'sunset'}, scene: hook},
    {id: 'p1a', point: '«Así soy yo»', verse: 'Proverbios 12:15', env: {mood: 'interior'}, transition: 'whip', scene: p1a},
    {id: 'p1b', verse: 'Proverbios 12:15', env: {mood: 'interior'}, transition: 'none', scene: p1b},
    {id: 'p2a', point: '«Tus amigas…»', verse: 'Proverbios 13:20', env: {mood: 'night'}, transition: 'slideUp', scene: p2a},
    {id: 'p2b', verse: 'Proverbios 13:20', env: {mood: 'night'}, transition: 'none', scene: p2b},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p3a', point: '«Si me amaras»', verse: '1 Corintios 13:5', env: {mood: 'night', particles: 'none'}, transition: 'none', scene: p3a},
    {id: 'p3b', verse: '1 Corintios 13:5', env: {mood: 'night', particles: 'none'}, transition: 'none', scene: p3b},
    {id: 'recap', outro: true, env: {mood: 'night', particles: 'none'}, transition: 'lightWipe', scene: recap},
    {id: 'share', env: {mood: 'dawn'}, transition: 'crossfade', scene: share},
    {id: 'loop', env: {mood: 'sunset'}, transition: 'crossfade', scene: () => couple()},
  ],
  camera: [
    // re-gancho: zoom lento en la oscuridad; se suelta cuando estalla el bocadillo
    {at: at('Y', 16) - 0.15, zoom: 1, ease: 'soft'},
    {at: at('amor', 19) + 0.4, zoom: 1.08, ease: 'soft'},
    {at: at('presion') + 0.25, zoom: 1.12, ease: 'snap'},
    {at: at('verdadero') + 0.6, zoom: 1, ease: 'soft'},
  ],
  thumbnailAt: at('aislarte') + 0.9, // el muro: nada en la zona del título
});

// Monedas en fila con "tres"; la 3 sale con "Y la tercera" (el re-gancho).
if (threePhrases.script.steps) {
  threePhrases.script.steps.introStart = at('tres');
  threePhrases.script.steps.chapters[2].start = at('Y', 16);
}
