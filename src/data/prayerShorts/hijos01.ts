/**
 * Oración corta #3 — NOCHE: "Antes de dormir, ora esto por tus hijos". Plan: docs/PRAYER_SHORTS.md
 * Empaque B (docs/PACKAGING.md): cara en primer plano (madre orando junto a la cama de su hijo) + frase-ritual en minúsculas
 * normales. Formato "ritual + momento" + gancho "no te duermas sin…" (patrones de los Shorts de noche con más rendimiento).
 * Tema: familia/hijos = la mayor oportunidad del mapa de demanda. Publicar 8:30 pm (CST).
 * Voz: Abel ~0.92, cálida y baja → narration/raw/oracion-hijos-01.mp3 → tighten → public/oracion-hijos-01.mp3
 */
import analysis from '../narration/oracion-hijos-01.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const hijos01: PrayerShortDef = {
  id: 'OracionCorta-Hijos01',
  time: 'night',
  titleStyle: 'ritual',
  kicker: '',
  big: ['Antes de dormir,', 'ora esto por tus hijos'],
  image: 'prayer/oracion-hijos-01.png',
  narration: 'oracion-hijos-01.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/paz-pastoral.mp3',
  musicVolume: 0.12,
  captionTop: 1330,
  outro: 'Escribe el nombre de tus hijos y oremos juntos por ellos.',
  text: `
Si tienes hijos, no te duermas esta noche sin orar esto por ellos.
Ora conmigo.

Señor, antes de cerrar los ojos,
pongo a mis hijos en tus manos.
Tú los conoces mejor que yo.
Los amaste antes de que yo los tuviera en mis brazos.

Mientras duermen, cuida su descanso.
Que ningún miedo los despierte,
y que tu paz llene su cuarto esta noche.

Gracias por cuidarlos hoy,
en el camino, en la escuela, en el trabajo.
Y perdóname si hoy me faltó paciencia con ellos.

Mañana, cuando salgan de casa,
ve delante de ellos.
Guárdalos de todo peligro,
y de toda mala compañía.
Donde yo no puedo llegar, llega Tú.

Si alguno de mis hijos está lejos de ti,
no lo sueltes, Señor.
Búscalo, llámalo por su nombre,
y tráelo de vuelta a casa.

Declaro que mis hijos son de Dios.
Que ningún mal los alcanzará,
porque están cubiertos por tu mano.
Y que mi casa y mi familia te servirán a ti.

En paz me acostaré, y asimismo dormiré,
porque solo Tú, Señor, me haces vivir confiado.

En el nombre de Jesús,
amén.
`,
};
