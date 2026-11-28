/**
 * MientrasEsperasLargo: "¿Qué hace Dios mientras esperas a la persona correcta?" (62.0 s). Corte LARGO solo para
 * TikTok (allí solo despegaron los videos de más de 1 min). Mismo gancho y cierre que MientrasEsperasCorto,
 * con cinco puntos. Escenas en esperaScenes.ts.
 */
import analysis from '../narration/mientras-esperas-largo.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';
import {complete, doors, healing, preparing, protectedBehind, rehook, timing, waiting} from './esperaScenes';

const A = analysis as unknown as NarrationAnalysis;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`MientrasEsperasLargo: palabra no encontrada "${needle}"`);
  return w.start;
};

export const mientrasEsperasLargo = defineVideo({
  id: 'MientrasEsperasLargo',
  title: '¿Qué hace Dios mientras esperas a la persona correcta? (5 cosas)',
  template: 'listicle',
  analysis: A,
  narration: 'mientras-esperas-largo.mp3',
  cast: 'modern',
  music: 'audio/music/gen/esperanza-crece.mp3',
  thumbnailTitle: '¿Qué hace Dios mientras [esperas] a la persona correcta?',
  rehook: true,
  comment: {text: 'Confío', at: 'escribe', until: 'preguntando'},
  text: `
#hook ¿Qué hace Dios mientras [esperas] | a la persona correcta? |
#s1 Cinco cosas, | y la última te va a [sorprender]. |
#p1 Uno: te está [sanando]. | Lo que no sanas hoy, | lo cargas a tu próxima relación. |
#p1b Dios no quiere que llegues | con el corazón a medias, | sino [entero]. |
#p2 Dos: está [preparando] a esa persona. | Mientras tú oras, | Dios también está trabajando en su [corazón], | en su carácter y en su fe, | aunque hoy no lo puedas ver. |
#p3 Tres: está [cerrando] puertas | que tú no ves. |
#p3b Cada relación que no funcionó | fue una puerta que Dios cerró | para [protegerte], | aunque en ese momento | solo sentiste que perdías. |
#p4 Cuatro: está ordenando tus [tiempos]. | Lo que llega antes de tiempo, | se pierde; | lo que llega a su tiempo, | permanece. |
#p4b Dios no llega tarde: | llega cuando tu corazón | está listo para [cuidarlo]. |
#rehook Y la quinta | es la que casi nadie [ve]... |
#p5 Te está enseñando a estar [completo] en Él. | Quien está [lleno] de Dios | no ama desde el vacío, | ama desde la paz. | Y ese amor sí dura. |
#cta Escribe [Confío] | y envíaselo a quien hoy | se está preguntando... |
`,
  sections: [
    {id: 'hook', env: {mood: 'dawn'}, scene: waiting},
    {id: 's1', env: {mood: 'dawn'}, transition: 'none', lead: 0.05, scene: (ctx: SectionCtx) => waiting({...ctx, kw: (n) => (n === 'esperas' ? -ctx.start + 0.4 : ctx.kw(n))})},
    {id: 'p1', point: 'Te está sanando', verse: 'Salmo 147:3', env: {mood: 'sunset'}, scene: (ctx) => healing(ctx)},
    {id: 'p1b', verse: 'Salmo 147:3', env: {mood: 'sunset'}, transition: 'none', lead: 0.05, scene: (ctx) => healing({...ctx, kw: (n) => (n === 'sanando' ? -2 : ctx.kw(n))}, ctx.kw('entero'))},
    {id: 'p2', point: 'Prepara a esa persona', verse: 'Eclesiastés 3:11', env: {mood: 'night'}, transition: 'slideUp', scene: preparing},
    {id: 'p3', point: 'Cierra puertas', verse: 'Apocalipsis 3:7', env: {mood: 'storm'}, transition: 'whip', scene: (ctx) => doors(ctx)},
    {id: 'p3b', verse: 'Apocalipsis 3:7', env: {mood: 'storm'}, transition: 'none', lead: 0.05, scene: protectedBehind},
    {id: 'p4', point: 'Ordena tus tiempos', verse: 'Eclesiastés 3:1', env: {mood: 'sunset'}, transition: 'lightWipe', scene: (ctx) => timing(ctx)},
    {id: 'p4b', verse: 'Eclesiastés 3:1', env: {mood: 'sunset'}, transition: 'none', lead: 0.05, scene: (ctx) => timing({...ctx, kw: (n) => (n === 'tiempos' ? -3 : ctx.kw(n))}, ctx.kw('cuidarlo'))},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p5', point: 'Completo en Él', verse: 'Colosenses 2:10', env: {mood: 'divine'}, transition: 'dipWhite', scene: (ctx) => complete(ctx, ctx.kw('lleno'))},
    {id: 'cta', continue: true},
  ],
  thumbnailAt: at('lleno') + 0.9,
});
mientrasEsperasLargo.script.loop.bridgeSeconds = 1.3;
if (mientrasEsperasLargo.script.steps) mientrasEsperasLargo.script.steps.chapters[4].start = at('Y', 45);
