/**
 * Lumi #1 — "¿Cómo te escribe el hombre que Dios eligió para ti?". Guiones: guiones/lumi-01-tiktok.txt (largo, TikTok)
 * y guiones/lumi-01-fb-yt.txt (corto, Facebook + YouTube Shorts). Una sola grabación: el corto se recorta del largo
 * (public/lumi-01-short.mp3: líneas hook, loop, 1, why, 2, why, rehook, last, why, cta).
 */
import long from '../narration/lumi-01.json';
import short from '../narration/lumi-01-short.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {LumiDef, LumiLine} from '../../lumi/LumiVideo';

type L = LumiLine & {short?: boolean};
const LINES: L[] = [
  {k: 'hook', t: '¿Cómo te escribe el hombre que Dios eligió para ti?', short: true},
  {k: 'loop', t: 'El último mensaje casi nadie lo nota.', short: true},
  {k: 'msg', n: 1, quote: '¿Llegaste bien?', t: 'Uno: «¿Llegaste bien?».', short: true},
  {k: 'why', t: 'Se preocupa por ti sin que se lo pidas.', short: true},
  {k: 'why2', t: 'Quien te ama, piensa en ti aunque no estés.'},
  {k: 'msg', n: 2, quote: 'Hoy oré por ti.', t: 'Dos: «Hoy oré por ti».', short: true},
  {k: 'why', t: 'Te acerca a Dios, nunca te aleja de Él.', short: true},
  {k: 'why2', t: 'Un hombre que ora por ti ya te está cuidando.'},
  {k: 'msg', n: 3, quote: 'Te quiero presentar a mi familia.', t: 'Tres: «Te quiero presentar a mi familia».'},
  {k: 'why', t: 'No te esconde. Está orgulloso de ti.'},
  {k: 'why2', t: 'Lo que es de Dios no se vive a escondidas.'},
  {k: 'msg', n: 4, quote: 'Perdón, me equivoqué.', t: 'Cuatro: «Perdón, me equivoqué».'},
  {k: 'why', t: 'Sabe reconocer cuando falla, y lo arregla.'},
  {k: 'why2', t: 'Eso es humildad, y la humildad sostiene un hogar.'},
  {k: 'save', t: 'Guárdalo, para que lo reconozcas el día que llegue a tu vida.'},
  {k: 'rehook', t: 'Y el último es el que más cuesta creer…', short: true},
  {k: 'last', quote: 'Tómate tu tiempo. Aquí voy a estar.', t: '«Tómate tu tiempo. Aquí voy a estar».', short: true},
  {k: 'why', t: 'No te apura, porque el amor es paciente.', short: true},
  {k: 'why2', t: 'Y no se va cuando llega la espera.'},
  {k: 'lesson', t: 'No te conformes con menos de lo que Dios ya preparó para ti, mi amiga.'},
  {k: 'cta', t: 'Escribe Confío y envíaselo a la amiga que se está preguntando…', short: true},
];

const base = {
  series: 'EL HOMBRE QUE DIOS ELIGIÓ PARA TI',
  hookLines: ['¿Cómo te escribe', '[el hombre que Dios]', '[eligió para ti?]'],
  verse: {text: 'El amor es paciente.', ref: '1 CORINTIOS 13:4'},
  cta: {big: 'Confío', small: 'y envíaselo a esa amiga'},
  music: 'audio/music/gen/esperanza-crece.mp3',
  musicVolume: 0.07,
};

export const lumi01Long: LumiDef = {...base, id: 'Lumi-01-TikTok', lines: LINES.map(({short: _s, ...l}) => l), narration: 'lumi-01.mp3', analysis: long as unknown as NarrationAnalysis};
export const lumi01Short: LumiDef = {...base, id: 'Lumi-01-Short', lines: LINES.filter((l) => l.short).map(({short: _s, ...l}) => l), narration: 'lumi-01-short.mp3', analysis: short as unknown as NarrationAnalysis};
