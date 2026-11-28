/**
 * MientrasEsperasCorto: "¿Qué hace Dios mientras esperas a la persona correcta?" (29.8 s). Corte corto para
 * Facebook y YouTube Shorts; el largo (TikTok) es MientrasEsperasLargo. Seguimiento de WhyGodWaits.
 * Escenas en esperaScenes.ts. Cierre "Confío" + compartir; loop "…se está preguntando…" → la pregunta.
 */
import analysis from '../narration/mientras-esperas-corto.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';
import {complete, healing, preparing, rehook, waiting} from './esperaScenes';

const A = analysis as unknown as NarrationAnalysis;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`MientrasEsperasCorto: palabra no encontrada "${needle}"`);
  return w.start;
};

export const mientrasEsperasCorto = defineVideo({
  id: 'MientrasEsperasCorto',
  title: '¿Qué hace Dios mientras esperas a la persona correcta?',
  template: 'listicle',
  analysis: A,
  narration: 'mientras-esperas-corto.mp3',
  cast: 'modern',
  music: 'audio/music/gen/esperanza-crece.mp3',
  thumbnailTitle: '¿Qué hace Dios mientras [esperas] a la persona correcta?',
  rehook: true,
  comment: {text: 'Confío', at: 'escribe', until: 'preguntando'},
  text: `
#hook ¿Qué hace Dios mientras [esperas] | a la persona correcta? |
#s1 Tres cosas, | y la última te va a [sorprender]. |
#p1 Uno: te está [sanando]. | Lo que no sanas hoy, | lo cargas a tu próxima relación. |
#p2 Dos: está [preparando] a esa persona. | Mientras tú oras, | Dios también está trabajando en su [corazón]. |
#rehook Y la tercera | es la que casi nadie [ve]... |
#p3 Te está enseñando a estar [completo] en Él. | Quien está [lleno] de Dios | no ama desde el vacío. |
#cta Escribe [Confío] | y envíaselo a quien hoy | se está preguntando... |
`,
  sections: [
    {id: 'hook', env: {mood: 'dawn'}, scene: waiting},
    {id: 's1', env: {mood: 'dawn'}, transition: 'none', lead: 0.05, scene: (ctx: SectionCtx) => waiting({...ctx, kw: (n) => (n === 'esperas' ? -ctx.start + 0.4 : ctx.kw(n))})},
    {id: 'p1', point: 'Te está sanando', verse: 'Salmo 147:3', env: {mood: 'sunset'}, scene: (ctx) => healing(ctx)},
    {id: 'p2', point: 'Prepara a esa persona', verse: 'Eclesiastés 3:11', env: {mood: 'night'}, transition: 'slideUp', scene: preparing},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p3', point: 'Completo en Él', verse: 'Colosenses 2:10', env: {mood: 'divine'}, transition: 'dipWhite', scene: (ctx) => complete(ctx, ctx.kw('lleno'))},
    {id: 'cta', continue: true},
  ],
  thumbnailAt: at('lleno') + 0.9,
});
mientrasEsperasCorto.script.loop.bridgeSeconds = 1.3;
if (mientrasEsperasCorto.script.steps) mientrasEsperasCorto.script.steps.chapters[2].start = at('Y', 15);
