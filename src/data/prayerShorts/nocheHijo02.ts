/**
 * Oración corta #8 — 7:30 pm: "TRÁELO DE VUELTA, SEÑOR / Ora por tu hijo que se alejó de Dios". Plan: docs/PRAYER_SHORTS.md
 * Misma prueba que MananaHijos02: título-promesa + apertura v1 (zoom lento, música que entra en 1.5 s, sin brillo ni latido).
 * Tema familia (hijo pródigo). Imagen: madre de ~50 años en la ventana de noche, abrazando la foto de su hijo, rayo de luz y vela.
 * Versos: Lucas 15:20 / Isaías 49:25. Cierre: declaración ("Vuelve a casa").
 * Voz: Abel → narration/raw/oracion-noche-hijo-alejado.mp3 → tighten (--gap 0.55 --paragraph 0.9) → public/…
 */
import analysis from '../narration/oracion-noche-hijo-alejado.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const nocheHijo02: PrayerShortDef = {
  id: 'OracionCorta-NocheHijo02',
  time: 'night',
  titleStyle: 'promise',
  kicker: '',
  big: ['Tráelo de vuelta, Señor', 'Ora por tu hijo que se alejó de Dios'],
  image: 'prayer/oracion-noche-hijo-alejado.png',
  narration: 'oracion-noche-hijo-alejado.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/paz-pastoral.mp3',
  musicVolume: 0.12,
  // entre la barbilla y la foto del hijo (no tapan ninguna de las dos caras)
  captionTop: 1030,
  outro: 'Si crees que tu hijo volverá, escribe: Vuelve a casa.',
  text: `
Tráelo de vuelta, Señor: ora por tu hijo que se alejó de Dios.
No es casualidad que estés escuchando esto.
Ora conmigo.

Señor, Tú sabes cuánto me duele.
Mi hijo se alejó de ti,
y a veces también de mí.

Esta noche no lo juzgo.
Lo pongo en tus manos.
Tú lo amas más que yo.

Búscalo donde esté.
Háblale al corazón
cuando nadie lo vea.
Que sienta tu amor en medio de su camino.

Rompe toda mentira que lo tenga atado.
Aléjalo de las malas compañías
y de todo lo que le roba la paz.
Y a mí, dame paciencia para esperar
y fe para no rendirme.
Que mis lágrimas de hoy
sean el principio de su regreso.

Y el día que decida volver,
que encuentre la puerta abierta
y unos brazos esperándolo.

Tú prometiste:
yo salvaré a tus hijos.
Y esta noche te creo.

En el nombre de Jesús,
amén.
`,
};
