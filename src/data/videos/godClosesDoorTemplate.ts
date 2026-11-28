/**
 * Video 2 reescrito con la plantilla 'listicle' (prueba de Fase 4): mismas escenas, pero los cortes,
 * monedas, versículos y cámara salen solos de los `#id` del guion. Compárese con godClosesDoor.ts.
 */
import analysis from '../narration/god-closes-door.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo} from '../../templates/defineVideo';
import {ENV, alone, brokenVessel, falsePromises, forcingHeart, godHears, heartBreaks, nightWeeping, parting, promise, rejectionToSpace, somethingBetter} from './godClosesDoor';

export const godClosesDoorT = defineVideo({
  id: 'GodClosesDoor-Template',
  title: '¿Por qué Dios te aleja de alguien?',
  template: 'listicle',
  analysis: analysis as unknown as NarrationAnalysis,
  narration: 'narration2.mp3',
  captionStyle: 'figma',
  layout: 'classic',
  hook: false,
  rehook: false,
  text: `
#hook ¿Por qué Dios a veces te [aleja] | de alguien que tú querías tanto? |
#heart Cuando una relación se [rompe] | aunque diste todo de ti, | sientes que perdiste... |
#door pero en la Biblia, | una [puerta] cerrada | casi nunca es un castigo: | es un [rescate]. |
#hears Primero: Dios [escucha] | conversaciones que tú no oyes. |
#promises Mientras tú solo ves | las [promesas] bonitas de hoy, | Él ya vio la [traición] | que te esperaba más adelante. |
#forcing Segundo: no puedes [forzar] un corazón | que no quiere cambiar. |
#weeping A veces duele tanto alejarse | que [lloras] toda la noche... |
#better hasta que Dios te [detiene] | y te muestra que ya tenía | preparado algo [mejor]. |
#space Y tercero: lo que hoy sientes | como un [rechazo], | en realidad es [espacio]. |
#vessel Si tus manos siguen aferradas | a un vaso [roto] que te corta, | jamás podrás [recibir] lo que viene. |
#promise Pero aquí está la [promesa]: | Dios nunca te pide que [sueltes] algo | sin tener listo algo mejor | para reemplazártelo. |
#cta Envíaselo a ese amigo | que hoy necesita entender | por qué no funcionó, | y se [pregunta]...
`,
  sections: [
    {id: 'hook', env: ENV.hook, scene: ({kw}) => parting(kw('aleja'))},
    {id: 'heart', env: ENV.heart, transition: 'iris', scene: ({kw}) => heartBreaks(kw('rompe'), kw('sientes'))},
    {id: 'door', env: ENV.door, transition: 'zoom', lead: 0.56, verse: 'Apocalipsis 3:7', metaphor: {name: 'doorOpens', at: 'rescate', opts: {}}},
    {id: 'hears', env: ENV.hears, transition: 'whip', lead: 0.1, point: 'Dios ve más allá', verse: 'Salmo 139:4', scene: ({kw}) => godHears(kw('escucha'))},
    {id: 'promises', env: ENV.promises, transition: 'none', verse: 'Salmo 139:4', scene: ({kw}) => falsePromises(kw('promesas'), kw('traición'))},
    {id: 'forcing', env: ENV.forcing, transition: 'slideUp', lead: 0.1, point: 'No fuerces un corazón', verse: 'Salmo 30:5', scene: ({kw}) => forcingHeart(kw('forzar'))},
    {id: 'weeping', env: ENV.weeping, transition: 'none', lead: 0.05, verse: 'Salmo 30:5', scene: ({kw}) => nightWeeping(kw('lloras'))},
    {id: 'better', env: ENV.better, transition: 'lightWipe', verse: 'Salmo 30:5', scene: ({kw}) => somethingBetter(kw('detiene'), kw('mejor'))},
    {id: 'space', env: ENV.space, transition: 'whip', lead: 0.27, point: 'Es espacio, no rechazo', verse: 'Isaías 43:18-19', scene: ({kw}) => rejectionToSpace(kw('rechazo'), kw('espacio'))},
    {id: 'vessel', env: ENV.vessel, transition: 'zoom', lead: 0.25, verse: 'Isaías 43:18-19', scene: ({kw}) => brokenVessel(kw('roto'), kw('jamás'), kw('recibir'))},
    {id: 'promise', env: ENV.promise, transition: 'dipWhite', lead: 0.62, outro: true, verse: 'Romanos 8:28', scene: ({kw}) => promise(kw('sueltes'), kw('mejor'))},
    {id: 'cta', env: ENV.hook, transition: 'iris', scene: () => alone()},
  ],
});
