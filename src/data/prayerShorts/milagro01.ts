/**
 * Oración corta #5 — 12:00 pm: "Si esperas un milagro, ora esto hoy". Plan: docs/PRAYER_SHORTS.md
 * Tema: "oración poderosa milagro" (76 % Shorts, 22 canales pequeños ganando). Empaque B en la franja de #2 (empaque A)
 * → completa la prueba A/B con la misma hora. Versos: Lucas 1:37, eco del Salmo 27:13.
 * Voz: Abel ~0.92 → narration/raw/oracion-milagro-01.mp3 → tighten → public/oracion-milagro-01.mp3
 */
import analysis from '../narration/oracion-milagro-01.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const milagro01: PrayerShortDef = {
  id: 'OracionCorta-Milagro01',
  time: 'morning',
  titleStyle: 'ritual',
  kicker: '',
  big: ['Si esperas un milagro,', 'ora esto hoy'],
  image: 'prayer/oracion-milagro-01.png',
  narration: 'oracion-milagro-01.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/esperanza-crece.mp3',
  musicVolume: 0.1,
  captionTop: 1330,
  outro: 'Si crees que Dios puede hacerlo, escribe: Creo.',
  text: `
Si estás esperando un milagro,
esto no llegó a ti por casualidad.
Ora conmigo.

Señor, Tú conoces lo que estoy esperando.
Lo que no le he contado a nadie,
lo que me quita el sueño,
lo que ya parece imposible.

Hoy no vengo con fuerzas.
Vengo con fe, aunque sea pequeña.
Tú dijiste que con una fe como un grano de mostaza,
los montes se mueven.

Así que hoy te entrego esta montaña.
Mi salud, mi familia, mi trabajo, mi casa.
Lo que tenga que sanar, sánalo.
Lo que tenga que abrirse, ábrelo.
Y lo que tenga que cerrarse, ciérralo Tú.

Dame paciencia mientras espero,
y paz para confiar en tu tiempo.
Porque Tú nunca llegas tarde.

Declaro que para ti no hay nada imposible.
Que lo que hoy parece un final,
en tus manos es un comienzo.
Y que voy a ver tu bondad en la tierra de los vivientes.

Porque nada hay imposible para Dios.

En el nombre de Jesús,
amén.
`,
};
