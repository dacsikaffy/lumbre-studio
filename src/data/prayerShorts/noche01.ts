/**
 * Oración corta #6 — 7:30 pm: "DUERME EN PAZ / Entrégale a Dios lo que te preocupa". Plan: docs/PRAYER_SHORTS.md
 * La primera con la APERTURA V2 + título-promesa (meta: subir "se quedaron a mirar" del 56–60 % hacia el 70 %):
 *   · título-promesa grande en oro + línea de contexto blanca, y la 1.ª frase hablada = el título (titleSpoken)
 *   · 2.ª frase universal ("No es casualidad que estés escuchando esto")
 *   · movimiento, barrido de luz y música desde el fotograma 0 (automático en PrayerShort)
 * Imagen: estilo santo (colina de noche, rayo de luz, paloma, puntos de luz que suben = entregar las preocupaciones).
 * Verso: 1 Pedro 5:7. Cierre: declaración ("Confío").
 * Voz: Abel → narration/raw/oracion-noche-entregale.mp3 → tighten (--gap 0.55 --paragraph 0.9) → public/…
 */
import analysis from '../narration/oracion-noche-entregale.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const noche01: PrayerShortDef = {
  id: 'OracionCorta-Noche01',
  time: 'night',
  titleStyle: 'promise',
  titleSpoken: true,
  // la única renderizada con la apertura v2 completa
  openSfx: true,
  opening: {motion: true, sweep: true, musicFull: true},
  kicker: '',
  big: ['Duerme en paz', 'Entrégale a Dios lo que te preocupa'],
  image: 'prayer/oracion-noche-entregale.png',
  narration: 'oracion-noche-entregale.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/paz-pastoral.mp3',
  musicVolume: 0.12,
  // subtítulos dentro del rayo de luz: entre la paloma y la persona (no tapan a ninguno)
  captionTop: 900,
  outro: 'Si esta noche se lo entregas a Dios, escribe: Confío.',
  text: `
Duerme en paz: entrégale a Dios lo que te preocupa.
No es casualidad que estés escuchando esto.
Ora conmigo.

Señor, aquí estoy al final de este día.
Con el cuerpo cansado y la mente llena,
con cosas que no supe resolver.

Esta noche te entrego lo que me preocupa.
Lo que me quita la paz,
lo que pienso una y otra vez,
lo que no le he contado a nadie.

Tú dijiste: echa toda tu ansiedad sobre mí,
porque yo tengo cuidado de ti.
Así que esta noche, lo suelto.
Lo pongo en tus manos.

Cuida a los que amo mientras duermo.
Calma mi corazón.
Y lo que mañana tenga que enfrentar,
enfréntalo conmigo.

Gracias, porque mientras yo descanso,
Tú sigues obrando.

En el nombre de Jesús,
amén.
`,
};
