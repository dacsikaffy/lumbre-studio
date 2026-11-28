/**
 * Oración corta #2 — "Espíritu Santo, guíame hoy" (sirve a cualquier hora). Plan: docs/PRAYER_SHORTS.md
 * Primera con lo aprendido de los canales de referencia (study/lote1/channels.md):
 *   persona orando en la imagen · título condensado blanco+amarillo · gancho providencial más fuerte ·
 *   declaraciones y bendiciones · ~2:00 (más vueltas en bucle) · tema Espíritu Santo (canal 3) · CTA declaración.
 * Voz: Abel ~0.95 → narration/raw/oracion-espiritu-01.mp3 → tighten → public/oracion-espiritu-01.mp3
 */
import analysis from '../narration/oracion-espiritu-01.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerShortDef} from '../../prayer/PrayerShort';

export const espiritu01: PrayerShortDef = {
  id: 'OracionCorta-Espiritu01',
  time: 'morning',
  titleStyle: 'condensed',
  captionTop: 820,
  kicker: 'ORACIÓN PODEROSA',
  big: ['Espíritu Santo,', 'guíame hoy'],
  image: 'prayer/oracion-espiritu-01.png',
  narration: 'oracion-espiritu-01.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  music: 'audio/music/gen/amanecer.mp3',
  musicVolume: 0.13,
  outro: 'Si recibes esta oración, escribe: Espíritu Santo, ven.',
  text: `
No es casualidad que estés viendo esto.
Detente un momento,
y ora conmigo.

Espíritu Santo,
te invito a este día.
No quiero caminar solo,
no quiero decidir solo,
no quiero cargar solo
lo que no puedo llevar.

Llena mi mente de tu paz.
Si hoy llega la confusión, dame claridad.
Si llega el miedo, dame valor.
Y si me alcanza el cansancio,
renueva mis fuerzas.

Guía mis palabras,
para que hoy hablen vida y no heridas.
Guía mis pasos,
para que no me aparte de tu camino.
Y guía mis decisiones,
para que en cada una se vea tu mano.

Te pido por mi casa y por los míos.
Cúbrelos con tu presencia.
Si hay enfermedad, trae sanidad.
Si hay escasez, abre una puerta.
Si hay distancia, trae reconciliación.

Declaro que hoy no camino en mis fuerzas,
sino en las tuyas.
Declaro que lo que hoy parece imposible
está en tus manos.
Y que antes de que termine este día,
voy a ver tu bondad.

Espíritu Santo,
quédate conmigo.
En la mañana, en la tarde,
y cuando llegue la noche.

No con ejército, ni con fuerza,
sino con mi Espíritu, ha dicho el Señor.

En el nombre de Jesús,
amén.
`,
};
