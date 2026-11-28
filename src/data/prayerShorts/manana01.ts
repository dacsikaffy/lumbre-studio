/**
 * Oración corta #1 — mañana, día 1: "Gracias, Dios, por un nuevo día". Plan: docs/PRAYER_SHORTS.md
 * Voz: Abel ~0.95 → narration/raw/oracion-manana-01.mp3 → tighten → public/oracion-manana-01.mp3
 * Una frase de subtítulo por línea (cortas, para leer en el celular); línea en blanco = pausa de párrafo.
 */
import analysis from '../narration/oracion-manana-01.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const manana01: PrayerShortDef = {
  id: 'OracionCorta-Manana01',
  time: 'morning',
  kicker: 'ORACIÓN DE LA MAÑANA',
  big: ['Gracias,', 'Dios'],
  sub: 'por un nuevo día',
  image: 'prayer/oracion-manana-01.png',
  narration: 'oracion-manana-01.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/amanecer.mp3',
  musicVolume: 0.13,
  text: `
Si esta oración llegó a ti esta mañana,
no es casualidad.
Ora conmigo.

Buenos días, Señor.
Antes de tomar el teléfono,
antes de cualquier prisa,
quiero empezar este día contigo.

Gracias por despertarme.
Gracias por el aire en mis pulmones
y por la luz que entra por mi ventana.
Muchos no despertaron hoy, y yo sí.
Eso ya es un regalo tuyo.

Padre, te entrego este día.
Mis planes, mis pendientes, mis preocupaciones:
todo lo pongo en tus manos.
Guía mis pasos.
Cuida mis palabras.
Que hoy no hable desde el enojo ni desde el cansancio,
sino desde la paz que solo Tú das.

Bendice a mi familia.
Cuida a los que amo,
a los que están cerca y a los que están lejos.
Y si alguien a mi lado está pasando por algo difícil,
úsame para ser un poco de tu luz.

Señor, no te pido un día perfecto.
Te pido que estés conmigo en cada minuto.
Y que esta noche pueda decir:
Dios estuvo aquí.

Este es el día que hizo el Señor;
nos gozaremos y alegraremos en él.

En el nombre de Jesús,
amén.
`,
};
