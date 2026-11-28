/**
 * Oración corta #4 — 6:00 am: "Antes de salir de casa, ora esto por tu familia". Plan: docs/PRAYER_SHORTS.md
 * Tema: "oración por mi familia y hogar" = oportunidad n.º 1 del mapa de demanda. Empaque B (cara + frase-ritual).
 * Formato ritual + momento. Verso: Josué 24:15. CTA: declaración.
 * Voz: Abel ~0.92 → narration/raw/oracion-familia-01.mp3 → tighten → public/oracion-familia-01.mp3
 */
import analysis from '../narration/oracion-familia-01.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const familia01: PrayerShortDef = {
  id: 'OracionCorta-Familia01',
  time: 'morning',
  titleStyle: 'ritual',
  kicker: '',
  big: ['Antes de salir de casa,', 'ora esto por tu familia'],
  image: 'prayer/oracion-familia-01.png',
  narration: 'oracion-familia-01.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/amanecer.mp3',
  musicVolume: 0.12,
  captionTop: 1330,
  outro: 'Escribe: Mi familia es de Dios, y compártela con los tuyos.',
  text: `
Antes de que tu familia salga de casa hoy,
ora esto por ellos.
Ora conmigo.

Señor, buenos días.
Antes de que empiece la prisa,
pongo a mi familia en tus manos.

Bendice esta casa.
Que en ella haya paz, y no gritos.
Que haya perdón, y no rencor.
Y que nunca falte el pan en nuestra mesa.

Cuida a cada uno de los míos hoy.
A los que salen a trabajar, dales fuerzas.
A los que van a estudiar, dales sabiduría.
Y a los que se quedan, dales paz.

Une lo que está dividido entre nosotros.
Donde haya distancia, trae cercanía.
Y donde haya heridas, trae sanidad.

Declaro que esta casa es tuya, Señor.
Que tu presencia la cubre de la puerta hacia adentro.
Que ningún mal entrará aquí,
porque Tú eres nuestro refugio.
Y que esta noche volvamos todos, y con bien.

Yo y mi casa serviremos al Señor.

En el nombre de Jesús,
amén.
`,
};
