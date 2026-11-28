/**
 * WhyGodWaits: "¿Por qué Dios tarda tanto en traerte a la persona correcta?" (25.5 s, lista de 3)
 * Locución: public/why-god-waits.mp3 (tensada de 29.5 s). Primer video con todo lo de retención:
 * layout 'center', gancho del frame 0, re-gancho en su propia frase y burbuja de comentario.
 *
 *   hook    noche: él (cian) y ella (magenta) en extremos opuestos; entre ellos, un reloj de arena de luz
 *   p1      Salmo 147:3: macro del pecho: grietas rojas que laten y se cosen con hilos de oro
 *   p2      Eclesiastés 3:11: él recibe un haz de god rays; su luz se fortalece
 *   rehook  "Y la tercera es la que más duele aceptar": el reloj en la oscuridad, zoom lento,
 *           la moneda 3 sale aquí, impacto grave
 *   p3      Proverbios 19:2: el reloj se acelera ("rápido por ansiedad"), se tiñe de rojo y se agrieta
 *   p3b     estalla en luz → amanecer: los dos caminan juntos ("te cobra la paz")
 *   rest    "la espera no es un castigo, es protección": auras doradas
 *   cta     "escribe Confío": burbuja de comentario que se escribe sola; loop a la noche del gancho
 */
import analysis from '../narration/why-god-waits.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`WhyGodWaits: palabra no encontrada "${needle}"`);
  return w.start;
};

/* ── Escenas ── */

/** Gancho: separados por el tiempo. */
const hook = ({length}: SectionCtx): StageProps => ({
  actors: [
    {role: 'male', x: 190, y: FEET, scale: 0.94, pose: 'idle', glowIntensity: 0.75},
    {role: 'female', x: 885, y: FEET, scale: 0.9, flipHorizontal: true, pose: 'idle', glowIntensity: 0.75},
  ],
  items: [{kind: 'glowHourglass', x: 540, y: FEET - 20, scale: 1.02, shadow: false, keys: {t: [{at: 0, value: 0}, {at: length + 0.5, value: 0.3, ease: 'linear'}]}}],
});

/** Uno (macro): heridas que se cosen con oro. */
const wounds = ({kw}: SectionCtx): StageProps => {
  const heridas = kw('heridas');
  const amor = kw('amor');
  const sano = kw('sano');
  return {
    actors: [{role: 'female', x: 540, y: 2080, scale: 2.05, pose: 'idle'}],
    items: [
      {
        kind: 'heartMend',
        x: 0,
        y: 0,
        scale: 1.45,
        onActor: {actor: 0, anchor: 'chest', dy: 150},
        keys: {t: [{at: 0, value: 0.2}, {at: heridas + 0.15, value: 1, ease: 'snap'}, {at: amor - 0.3, value: 1}, {at: sano + 0.35, value: 2, ease: 'inOut'}]},
      },
    ],
    effects: [{kind: 'burst', at: sano + 0.3, x: 540, y: 1010, color: '#FEF3C7', size: 0.9}],
    sounds: [
      {type: 'heartbeat', at: heridas},
      {type: 'heal', at: amor - 0.2},
    ],
  };
};

/** Dos: Dios lo está formando a él (haz de luz). */
const forming = ({kw}: SectionCtx): StageProps => {
  const formando = kw('formando');
  const caminos = kw('caminos');
  return {
    actors: [
      {
        role: 'male',
        x: 540,
        y: FEET,
        scale: 1.06,
        poses: [{at: 0, pose: 'idle'}, {at: formando + 0.2, pose: 'lookUp'}, {at: caminos, pose: 'praise'}],
        keys: {glowIntensity: [{at: formando, value: 0.45}, {at: caminos + 0.4, value: 1, ease: 'inOut'}]},
      },
    ],
    items: [{kind: 'lightBeam', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: formando - 0.15, value: 0}, {at: formando + 0.6, value: 1, ease: 'out'}]}}],
    effects: [{kind: 'sparks', at: caminos + 0.1, x: 540, y: 900, color: '#FEF3C7'}],
    sounds: [
      {type: 'shine', at: formando - 0.1},
      {type: 'glow.warm', at: caminos},
    ],
  };
};

/** El reloj en primer plano (re-gancho + punto 3: mismo plano, el `t` sigue). */
const GLASS = {kind: 'glowHourglass' as const, x: 540, y: 1170, scale: 1.35, shadow: false}; // encima de los subtítulos (y 1240)

const rehook = ({length}: SectionCtx): StageProps => ({
  items: [{...GLASS, keys: {t: [{at: 0, value: 0.45}, {at: length, value: 0.62, ease: 'linear'}]}}],
  sounds: [{type: 'heartbeat', at: 0.6}],
});

const anxiety = ({kw, length}: SectionCtx): StageProps => {
  const rapido = kw('rapido');
  const ansiedad = kw('ansiedad');
  return {
    items: [
      {
        ...GLASS,
        keys: {t: [{at: 0, value: 0.62}, {at: rapido - 0.25, value: 1, ease: 'in'}, {at: ansiedad + 0.1, value: 1.5}, {at: length - 0.05, value: 2, ease: 'in'}]},
      },
    ],
    effects: [
      {kind: 'sparks', at: ansiedad + 0.15, x: 540, y: 810, color: '#FCA5A5'},
      {kind: 'shatter', at: length - 0.12, x: 540, y: 820, color: '#FECACA'},
    ],
    sounds: [
      {type: 'rise', at: rapido - 0.3},
      {type: 'impact.glass', at: length - 0.12},
    ],
  };
};

/** Amanecer: por fin caminan juntos, en calma. */
const together = ({kw, length}: SectionCtx): StageProps => {
  const paz = kw('paz');
  const walk = (x0: number) => ({x: [{at: 0, value: x0}, {at: length, value: x0 + 170, ease: 'linear' as const}]});
  return {
    actors: [
      {role: 'male', x: 330, y: FEET, scale: 1, view: 'profile', walkWhenMoving: true, keys: walk(330)},
      {role: 'female', x: 560, y: FEET, scale: 0.96, view: 'profile', walkWhenMoving: true, heartColor: '#FBBF24', keys: {...walk(560), heartGlow: [{at: paz - 0.3, value: 0}, {at: paz + 0.4, value: 1}]}},
    ],
    sounds: [{type: 'glow.warm', at: paz}],
  };
};

/** La espera protege: los dos de frente, con aura dorada (sigue en el cierre → loop limpio desde aquí). */
const couple = (auraAt: number | null): StageProps => ({
  actors: [
    {role: 'male', x: 400, y: FEET, scale: 1, pose: 'idle'},
    {role: 'female', x: 650, y: FEET, scale: 0.96, flipHorizontal: true, pose: 'idle', heartColor: '#FBBF24', keys: {heartGlow: [{at: 0, value: 0.8}]}},
  ],
  items: [0, 1].map((a) => ({kind: 'aura' as const, x: 0, y: 0, behind: true, onActor: {actor: a, anchor: 'feet' as const}, ...(auraAt === null ? {t: 1} : {keys: {t: [{at: auraAt - 0.4, value: 0.15}, {at: auraAt + 0.4, value: 1}]}})})),
});

const rest = ({kw}: SectionCtx): StageProps => ({...couple(kw('proteccion')), sounds: [{type: 'glow.warm', at: kw('proteccion')}]});

/* ── Video ── */

export const whyGodWaits = defineVideo({
  id: 'WhyGodWaits',
  title: '¿Por qué Dios tarda tanto en traerte a la persona correcta?',
  template: 'listicle',
  analysis: A,
  narration: 'why-god-waits.mp3',
  cast: 'modern',
  thumbnailTitle: '¿Por qué Dios tarda tanto en traerte a la persona [correcta]?',
  hook: {style: 'full'}, // publicado así (título entero)
  rehook: true, // la frase ya lo dice ("la que más duele"); sin sello, solo golpe + zoom
  comment: {text: 'Confío', at: 'confiar'}, // se escribe mientras la voz dice "…escribe Confío"
  text: `
#hook ¿Por qué Dios tarda tanto | en traerte a la persona [correcta]? |
#p1 Uno: está sanando [heridas] en ti | que hoy destruirían | un amor sano. |
#p2 Dos: está [formando] a la otra persona | antes de cruzar sus caminos. |
#rehook Y la tercera | es la que más [duele] aceptar... |
#p3 Tres: lo que llega rápido | por [ansiedad], |
#p3b siempre te cobra | la [paz] después. |
#rest La espera no es un castigo, | es [protección]. |
#cta Si hoy eliges confiar | en Su tiempo, | escribe [Confío]. |
`,
  sections: [
    {id: 'hook', env: {mood: 'night'}, scene: hook},
    {id: 'p1', point: 'Sana tus heridas', verse: 'Salmo 147:3', env: {mood: 'night', particles: 'none'}, transition: 'zoom', scene: wounds},
    {id: 'p2', point: 'Lo está formando', verse: 'Eclesiastés 3:11', env: {mood: 'night'}, transition: 'lightWipe', scene: forming},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'whip', scene: rehook},
    {id: 'p3', point: 'Protege tu paz', verse: 'Proverbios 19:2', env: {mood: 'night', particles: 'none'}, transition: 'none', scene: anxiety},
    {id: 'p3b', verse: 'Proverbios 19:2', env: {mood: 'dawn'}, transition: 'dipWhite', lead: 0.1, scene: together},
    {id: 'rest', outro: true, env: {mood: 'dawn'}, transition: 'crossfade', scene: rest},
    {id: 'cta', env: {mood: 'dawn'}, transition: 'none', scene: () => couple(null)},
  ],
  camera: [
    // re-gancho: zoom lento 1 → 1.08 en la oscuridad; la ansiedad empuja más; se suelta al amanecer
    {at: at('Y', 11) - 0.15, zoom: 1, ease: 'soft'},
    {at: at('aceptar') + 0.5, zoom: 1.08, ease: 'soft'},
    {at: at('ansiedad') + 0.6, zoom: 1.13, ease: 'in'},
    {at: at('siempre') + 0.25, zoom: 1, ease: 'soft'},
  ],
  thumbnailAt: at('caminos') - 0.3,
});

// Las 3 monedas salen en fila con "correcta"; la 3 aparece con "Y la tercera" (el re-gancho), no con "Tres".
if (whyGodWaits.script.steps) {
  whyGodWaits.script.steps.introStart = at('correcta');
  whyGodWaits.script.steps.chapters[2].start = at('Y', 11);
}
