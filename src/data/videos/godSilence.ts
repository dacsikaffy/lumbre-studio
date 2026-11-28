/**
 * GodSilence: "Cuando Dios guarda silencio, no te está ignorando: está haciendo estas 3 cosas" (34.6 s)
 * Locución: public/god-silence.mp3 (tensada de 37.1 s + una respiración larga recortada a mano).
 * Termina en "porque…" → el gancho completa la frase.
 *
 *   hook   noche: ella de rodillas, orando, sin respuesta visible
 *   p1     Isaías 55:8: detrás de ella (sin que lo vea) unos hilos de oro tejen un tapiz;
 *          "su silencio no es ausencia": el tapiz brilla y una luz suave la toca
 *   p2     2 Corintios 5:7: plano macro de su pecho: una llama pequeña de fe que crece mientras espera
 *   rehook "la que más necesitas escuchar": oscuridad, zoom lento, la moneda 3; un sepulcro de cristal
 *          cerrado con una rendija de luz
 *   p3     Juan 11:40: ella ante el sepulcro ("Marta pedía sanidad…"); en "Jesús" rueda la piedra y en
 *          "resurrección" sale la luz
 *   cta    repaso dorado → "1, 2 o 3" → paloma a quien espera ("porque…") → loop al gancho
 */
import analysis from '../narration/god-silence.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const GOLD = '#FBBF24';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`GodSilence: palabra no encontrada "${needle}"`);
  return w.start;
};

/* ── Escenas ── */

/** Ella de rodillas en perfil (mira a la derecha). */
const kneeler = (x: number, glow: {at: number; value: number}[], heart?: {at: number; value: number}[]) => ({
  role: 'female' as const,
  x,
  y: 1430,
  scale: 0.98,
  view: 'profile' as const,
  pose: 'kneelPray' as const,
  heartColor: GOLD,
  keys: {glowIntensity: glow, ...(heart ? {heartGlow: heart} : {})},
});

const hook = (): StageProps => ({actors: [kneeler(480, [{at: 0, value: 0.55}])]});

/** Uno: Dios teje detrás de ella, donde no ve. */
const working = ({kw}: SectionCtx): StageProps => {
  const obrando = kw('obrando');
  const ausencia = kw('ausencia');
  return {
    actors: [kneeler(700, [{at: 0, value: 0.55}, {at: ausencia, value: 0.55}, {at: ausencia + 0.6, value: 1}], [{at: ausencia, value: 0.1}, {at: ausencia + 0.5, value: 0.9}])],
    items: [
      {kind: 'goldWeave', x: 330, y: 1400, scale: 0.85, behind: true, shadow: false, keys: {t: [{at: obrando - 0.2, value: 0}, {at: ausencia - 0.2, value: 1, ease: 'linear'}, {at: ausencia + 0.5, value: 1.5}]}},
      {kind: 'lightBeam', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: ausencia - 0.1, value: 0}, {at: ausencia + 0.6, value: 0.7, ease: 'out'}]}},
    ],
    sounds: [
      {type: 'rise', at: obrando},
      {type: 'shine', at: ausencia - 0.05},
    ],
  };
};

/** Dos (macro): la llama de la fe crece mientras espera. */
const faith = ({kw, length}: SectionCtx): StageProps => ({
  actors: [{role: 'female', x: 540, y: 2080, scale: 2.05, pose: 'idle'}],
  items: [
    {
      kind: 'chestFlame',
      x: 0,
      y: 0,
      scale: 1.3,
      onActor: {actor: 0, anchor: 'chest', dy: 70},
      // empieza pequeña (comprimida), crece en "crecer" y florece al final
      keys: {t: [{at: 0, value: 0.9}, {at: kw('crecer') - 0.1, value: 0.9}, {at: kw('crecer') + 0.8, value: 0, ease: 'out'}, {at: length - 1.0, value: 0}, {at: length - 0.1, value: 2, ease: 'inOut'}]},
    },
  ],
  sounds: [
    {type: 'glow.warm', at: kw('crecer')},
    {type: 'reveal', at: length - 0.9},
  ],
});

/** El sepulcro (re-gancho + punto 3, mismo plano). */
const TOMB = {kind: 'glassTomb' as const, x: 640, y: FEET, scale: 1.25, shadow: false};
const tombShot = (o: {open?: [number, number]; herGlow?: {at: number; value: number}[]; praiseAt?: number} = {}): StageProps => ({
  actors: [
    {
      role: 'female',
      x: 215,
      y: FEET,
      scale: 0.98,
      view: 'profile',
      heartColor: GOLD,
      poses: [{at: 0, pose: 'idle'}, ...(o.praiseAt !== undefined ? [{at: o.praiseAt, pose: 'praise' as const}] : [])],
      keys: {glowIntensity: o.herGlow ?? [{at: 0, value: 0.5}]},
    },
  ],
  items: [{...TOMB, keys: {t: o.open ? [{at: o.open[0], value: 0}, {at: o.open[1], value: 1, ease: 'inOut'}] : [{at: 0, value: 0}]}}],
});

const rehook = (): StageProps => ({...tombShot(), sounds: [{type: 'heartbeat', at: 0.5}]});
const bigger = (): StageProps => tombShot();
const lazarus = ({kw}: SectionCtx): StageProps => {
  const jesus = kw('jesus');
  const res = kw('resurreccion');
  return {
    ...tombShot({open: [jesus, res + 0.2], herGlow: [{at: 0, value: 0.5}, {at: res, value: 0.5}, {at: res + 0.6, value: 1}], praiseAt: res + 0.1}),
    effects: [{kind: 'burst', at: res + 0.15, x: 640, y: 1250, color: '#FEF3C7', size: 1}],
    sounds: [
      {type: 'door.open', at: jesus},
      {type: 'reveal', at: res},
    ],
  };
};

/** Repaso dorado. */
const RECAP = ['1 · Está obrando', '2 · Crece tu fe', '3 · Algo más grande'];
const recap = (): StageProps => ({
  items: RECAP.map((text, i) => {
    const W = Math.max(280, text.length * 46 * 0.56 + 100);
    const s = 0.8;
    return {kind: 'speechBubble' as const, shadow: false, text, color: GOLD, x: 540 - 0.14 * W * s, y: 620 + i * 215, scale: s, keys: {t: [{at: 0.1 + i * 0.25, value: 0}, {at: 0.35 + i * 0.25, value: 1, ease: 'out' as const}]}};
  }),
  sounds: [0, 1, 2].map((i) => ({type: 'coin.chapter' as const, at: 0.1 + i * 0.25, intensity: 0.55})),
});

/** Compartir: la paloma lleva el mensaje a alguien que espera una respuesta (de rodillas). */
const share = ({kw}: SectionCtx): StageProps => {
  const send = kw('enviaselo');
  return {
    actors: [
      {role: 'female', x: 300, y: FEET, scale: 1, pose: 'idle', heartColor: GOLD, keys: {heartGlow: [{at: 0, value: 0.9}]}},
      {role: 'male', x: 790, y: 1430, scale: 0.95, view: 'profile', flipHorizontal: true, pose: 'kneelPray', tintColor: '#F59E0B', tintAmount: 0.45, heartColor: GOLD, keys: {glowIntensity: [{at: send + 0.7, value: 0.5}, {at: send + 1.1, value: 1}], heartGlow: [{at: send + 0.8, value: 0}, {at: send + 1.2, value: 0.9}]}},
    ],
    items: [
      {kind: 'dove', x: 380, y: 940, scale: 0.95, shadow: false, glow: 0.9, glowColor: '#FDE68A', keys: {x: [{at: send - 0.05, value: 380}, {at: send + 0.9, value: 720, ease: 'inOut'}], y: [{at: send - 0.05, value: 940}, {at: send + 0.45, value: 760, ease: 'out'}, {at: send + 0.9, value: 980, ease: 'in'}], opacity: [{at: send - 0.1, value: 0}, {at: send + 0.05, value: 1}, {at: send + 0.85, value: 1}, {at: send + 1.0, value: 0}]}},
    ],
    effects: [{kind: 'sparks', at: send + 0.95, x: 760, y: 980, color: '#FEF3C7'}],
    sounds: [
      {type: 'ui.send', at: send},
      {type: 'glow.warm', at: send + 0.95},
    ],
  };
};

/* ── Video ── */

export const godSilence = defineVideo({
  id: 'GodSilence',
  title: 'Cuando Dios guarda silencio, no te está ignorando: está haciendo estas 3 cosas',
  template: 'listicle',
  analysis: A,
  narration: 'god-silence.mp3',
  cast: 'modern',
  thumbnailTitle: 'Cuando Dios guarda silencio, no te está [ignorando]',
  rehook: true, // la frase lo dice ("la que más necesitas escuchar"): golpe + zoom
  comment: {text: '1, 2 o 3', at: 'escribe', until: 'enviaselo'},
  text: `
#hook Cuando Dios guarda silencio, | no te está [ignorando]: | está haciendo estas tres cosas. |
#p1 Uno: está [obrando] donde tú no ves. | Su silencio | no es ausencia. |
#p2 Dos: está haciendo crecer tu [fe]. | La confianza no se forma | cuando todo se responde rápido. |
#rehook Y la tercera | es la que más necesitas [escuchar]… |
#p3a Su respuesta puede ser | [más grande] | de lo que pediste. |
#p3b Marta pedía sanidad para Lázaro… | Jesús trajo [resurrección]. |
#recap ¿Cuál necesitabas | escuchar [hoy]? |
#share Escribe uno, dos o tres, | y [envíaselo] a quien está esperando una respuesta, | porque… |
`,
  sections: [
    {id: 'hook', env: {mood: 'night', particles: 'none'}, scene: hook},
    {id: 'p1', point: 'Está obrando', verse: 'Isaías 55:8', env: {mood: 'night'}, transition: 'crossfade', scene: working},
    {id: 'p2', point: 'Crece tu fe', verse: '2 Corintios 5:7', env: {mood: 'interior', particles: 'none'}, transition: 'zoom', scene: faith},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'whip', scene: rehook},
    {id: 'p3a', point: 'Algo más grande', verse: 'Juan 11:40', env: {mood: 'night', particles: 'none'}, transition: 'none', scene: bigger},
    {id: 'p3b', verse: 'Juan 11:40', env: {mood: 'night', particles: 'none'}, transition: 'none', scene: lazarus},
    {id: 'recap', outro: true, env: {mood: 'dawn'}, transition: 'lightWipe', scene: recap},
    {id: 'share', env: {mood: 'dawn'}, transition: 'crossfade', scene: share},
  ],
  camera: [
    // re-gancho: zoom lento hacia el sepulcro; empuja más hasta que rueda la piedra; se suelta con la luz
    {at: at('Y', 16) - 0.15, zoom: 1, ease: 'soft'},
    {at: at('escuchar', 18) + 0.5, zoom: 1.08, ease: 'soft'},
    {at: at('jesus') + 0.1, zoom: 1.12, ease: 'soft'},
    {at: at('resurreccion') + 0.9, zoom: 1, ease: 'soft'},
  ],
  thumbnailAt: at('resurreccion') + 0.7,
});

// Monedas en fila con "tres"; la 3 sale con "Y la tercera" (el re-gancho).
if (godSilence.script.steps) {
  godSilence.script.steps.introStart = at('tres');
  godSilence.script.steps.chapters[2].start = at('Y', 16);
}
