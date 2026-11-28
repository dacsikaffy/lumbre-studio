/**
 * Oración corta #9 — mañana: "Al despertar, / ora esto por tu familia". Plan: docs/PRAYER_SHORTS.md
 * Serie del ganador (familia01, 64 % se quedaron): mismo formato EXACTO — título ritual de 2 líneas (blanco + oro),
 * apertura v1, misma música y cierre. Solo cambia el momento del día. (El título-promesa dio 48/18/19 %: descartado.)
 * Imagen: mujer de ~50 años sentada en la cama al amanecer, Biblia abierta, luz cálida por la ventana.
 * Voz: Abel → narration/raw/oracion-despertar-familia.mp3 → tighten (--gap 0.55 --paragraph 0.9) → public/…
 */
import analysis from '../narration/oracion-despertar-familia.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const despertarFamilia01: PrayerShortDef = {
  id: 'OracionCorta-DespertarFamilia01',
  time: 'morning',
  titleStyle: 'ritual',
  kicker: '',
  big: ['Al despertar,', 'ora esto por tu familia'],
  image: 'prayer/oracion-despertar-familia.png',
  narration: 'oracion-despertar-familia.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/amanecer.mp3',
  musicVolume: 0.12,
  // subtítulos sobre el suéter, entre la barbilla y las manos
  captionTop: 1180,
  outro: 'Escribe: Mi familia es de Dios, y compártela con los tuyos.',
  text: `
Al despertar,
ora esto por tu familia.
Ora conmigo.

Señor, gracias por este nuevo día.
Gracias porque abrimos los ojos,
y porque tu misericordia es nueva cada mañana.

Antes de que empiece el ruido,
pongo a mi familia en tus manos.

Ve delante de cada uno de los míos.
En el camino, en el trabajo, en la escuela.
Guárdalos de todo peligro,
y tráelos de regreso a casa con bien.

Que hoy en esta casa haya paciencia.
Que nos hablemos con amor,
y que ninguna discusión nos robe la paz.

Provee lo que nos haga falta.
El pan, la salud y el trabajo.
Y lo que no puedo resolver yo,
resuélvelo Tú.

Hoy declaro que mi familia es tuya.
Lo que venga en este día,
no lo enfrentamos solos.

Yo y mi casa serviremos al Señor.

En el nombre de Jesús,
amén.
`,
};
