/**
 * Oración para cuando ya no puedes más (≈ 3 min). Prototipo del formato largo 16:9.
 * Sin locución todavía: los tiempos se estiman. Con la locución de ElevenLabs, añade `narration` y `analysis`
 * (npm run narration -- public/<id>.mp3 <id>) y cada frase seguirá los tiempos reales de la voz.
 * Lenguaje neutro (sirve a hombres y mujeres). Una frase por línea; línea en blanco = pausa de párrafo.
 */
import analysis from '../narration/oracion-no-puedo-mas.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerDef} from '../../prayer/PrayerVideo';

export const noPuedoMas: PrayerDef = {
  id: 'Oracion-NoPuedoMas',
  title: 'Para cuando ya no puedes más',
  mood: 'night',
  music: 'audio/music/gen/paz-pastoral.mp3',
  narration: 'oracion-no-puedo-mas.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  text: `
Señor, hoy vengo a Ti sin fuerzas.
No traigo palabras bonitas, solo un corazón cansado.

Tú conoces lo que nadie ve:
las noches en las que no pude dormir,
las lágrimas que escondí para parecer fuerte,
y el peso que he cargado en silencio.

Hoy te entrego lo que ya no puedo cargar.
Te entrego mis preocupaciones,
mis miedos sobre el futuro,
y todo lo que intenté controlar y se me escapó de las manos.

Tú dijiste: venid a mí todos los que estáis trabajados y cargados,
y yo os haré descansar.
Aquí estoy, Señor. Vengo a descansar en Ti.

Cuando sienta que todo se derrumba,
recuérdame que Tú sigues siendo mi roca.
Cuando no entienda lo que estás haciendo,
dame la paz de saber que Tú no te equivocas.

Sana lo que está roto dentro de mí.
Calma la ansiedad que no me deja respirar.
Llena con tu presencia el vacío que nada ni nadie ha podido llenar.

No te pido que quites todas mis batallas,
te pido que pelees conmigo cada una de ellas.
Que mañana, al despertar, recuerde que no estoy sola ni solo:
Tú vas delante de mí.

Gracias porque tu misericordia es nueva cada mañana.
Gracias porque, aunque yo me canse,
Tú nunca te cansas de mí.

En tus manos pongo esta noche, mi corazón y mi mañana.
En el nombre de Jesús,
Amén.
`,
};
