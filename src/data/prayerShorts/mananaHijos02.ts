/**
 * Oración corta #7 — 6:00 am: "ORA POR TUS HIJOS / Antes de que salgan de casa". Plan: docs/PRAYER_SHORTS.md
 * PRUEBA del 26-nov: título-promesa + apertura v1 (la de hijos/familia/Espíritu: zoom lento, música que entra en 1.5 s,
 * sin brillo, sin latido de palabras). Solo cambia el título, para aislar si la caída de "Duerme en paz" fue el tema.
 * Imagen: madre de ~50 años en la cocina al amanecer, mochilas al fondo, rayo de luz por la ventana.
 * Verso: Salmo 121:8. Cierre: declaración ("Mis hijos son de Dios").
 * Voz: Abel → narration/raw/oracion-manana-hijos.mp3 → tighten (--gap 0.55 --paragraph 0.9) → public/…
 */
import analysis from '../narration/oracion-manana-hijos.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const mananaHijos02: PrayerShortDef = {
  id: 'OracionCorta-MananaHijos02',
  time: 'morning',
  titleStyle: 'promise',
  kicker: '',
  big: ['Ora por tus hijos', 'Antes de que salgan de casa'],
  image: 'prayer/oracion-manana-hijos.png',
  narration: 'oracion-manana-hijos.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/paz-pastoral.mp3',
  musicVolume: 0.12,
  // subtítulos sobre las manos / el suéter, debajo de la barbilla
  captionTop: 1330,
  outro: 'Si hoy los pones en manos de Dios, escribe: Mis hijos son de Dios.',
  text: `
Ora por tus hijos antes de que salgan de casa.
No es casualidad que estés escuchando esto.
Ora conmigo.

Señor, buenos días.
Antes de que empiece la prisa,
pongo a mis hijos en tus manos.

Tú conoces sus caminos.
Guarda su salida y su entrada,
desde ahora y para siempre.

Cúbrelos en la calle, en el trabajo y en la escuela.
Apártalos de todo mal
y de las malas compañías.
Pon a su lado personas que los acerquen a ti.

Dales sabiduría para decidir,
fuerzas para todo el día,
y un corazón humilde para escucharte.
Si hoy enfrentan algo que no me han contado,
dales paz y valentía.

Donde yo no puedo llegar, llega Tú.
Lo que yo no puedo ver, míralo Tú.

Y si hoy se olvidan de ti,
Tú no te olvides de ellos.

Hoy los declaro tuyos.
En el nombre de Jesús,
amén.
`,
};
