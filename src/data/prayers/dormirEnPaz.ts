/**
 * Oración de la noche para dormir en paz (3:45). Primera oración larga publicada (prueba del formato).
 * Locución: public/oracion-dormir-en-paz.mp3 (Abel, velocidad 0.9; pausas > 1.1 s recortadas, ninguna).
 * Una frase por línea (las largas partidas en la coma); línea en blanco = pausa de párrafo.
 */
import analysis from '../narration/oracion-dormir-en-paz.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {PrayerDef} from '../../prayer/PrayerVideo';

export const dormirEnPaz: PrayerDef = {
  id: 'Oracion-DormirEnPaz',
  title: 'Oración de la noche para dormir en paz',
  mood: 'night',
  thumb: {kicker: 'ORACIÓN DE LA NOCHE', big: 'Dormir\nen paz'},
  music: 'audio/music/gen/paz-pastoral.mp3',
  narration: 'oracion-dormir-en-paz.mp3',
  analysis: analysis as unknown as NarrationAnalysis,
  text: `
Señor... antes de cerrar los ojos esta noche, quiero detenerme un momento contigo.
El día terminó,
y aunque traigo cansancio en el cuerpo y en el alma, vengo a Ti.

Gracias por este día.
Por lo que salió bien, y también por lo que no entendí.
Gracias porque, aun en las horas difíciles, Tú estuviste conmigo.
Gracias por el aire que respiré, por el pan que comí,
y por cada persona que pusiste en mi camino.

Hoy hubo momentos en los que no fui la persona que quiero ser.
Hablé cuando debía callar, y callé cuando debía hablar.
Perdóname, Señor.
Limpia mi corazón de todo enojo, de toda culpa y de todo rencor.
No quiero dormir cargando lo que Tú ya quieres quitar de mis hombros.

Tu Palabra dice: echando toda vuestra ansiedad sobre él,
porque él tiene cuidado de vosotros.
Así que esta noche, Señor... te entrego mi ansiedad.

Te entrego los pensamientos que no me dejan descansar.
Las conversaciones que repito una y otra vez en mi mente.
Las preguntas sobre el mañana que todavía no tienen respuesta.
El dinero que falta, la salud que me preocupa,
las personas que amo y no puedo proteger.

Todo eso lo pongo en tus manos.
Tus manos son más grandes que mis problemas.
Tus manos sostienen el mundo entero... y también me sostienen a mí.

Cuando la mente quiera correr, enséñame a quedarme quieto en Ti.
Cuando el miedo quiera hablar más fuerte,
que tu voz sea la última que escuche.
Cuando la soledad pese en el silencio de la noche,
recuérdame que nunca estoy solo ni sola.

Tú no duermes, Señor.
Tu Palabra dice que no se adormecerá ni dormirá el que guarda a Israel.
Mientras yo descanso, Tú sigues obrando.
Mientras yo duermo, Tú sigues cuidando de mi casa,
de mi familia y de mi futuro.

Guarda mis sueños de toda pesadilla y de toda inquietud.
Guarda mi casa con tus ángeles.
Guarda a quienes amo, donde sea que estén esta noche.
Y si alguien que amo está sufriendo ahora mismo,
abrázale como solo Tú sabes hacerlo.

Sana lo que el día lastimó.
Restaura lo que se desgastó.
Y renueva mis fuerzas mientras duermo, para que mañana despierte con esperanza.

Y si esta noche me acuesto con el corazón roto...
por alguien que se fue, por una puerta que se cerró,
o por una oración que todavía no veo contestada...
quédate conmigo en ese dolor.
No me pidas que lo entienda todo hoy.
Solo ayúdame a creer que Tú sigues escribiendo mi historia,
y que lo que hoy duele,
mañana también lo vas a usar para bien.

Te pido por mi mañana.
Que no me levante con prisa, sino con propósito.
Que mis primeras palabras sean de gratitud,
y mis primeros pasos vayan en tu dirección.
Dame sabiduría para las decisiones que tengo pendientes,
paciencia con las personas que me cuestan,
y valentía para hacer lo correcto aunque nadie me vea.

Señor,
enséñame a confiar como un niño que se queda dormido en los brazos de su padre.
Sin miedo... sin prisa... sin tener que entenderlo todo.
Solo sabiendo que está seguro.

Así quiero dormir esta noche: seguro en Ti.

Que tu paz, que sobrepasa todo entendimiento, guarde mi corazón y mis pensamientos.
Que tu presencia llene esta habitación.
Y que mañana, al abrir los ojos,
lo primero que haga sea darte gracias.

Como dice el salmo:
En paz me acostaré, y asimismo dormiré;
porque solo tú, Jehová, me haces vivir confiado.

Esta noche descanso en esa promesa.
Te amo, Señor.
Gracias por cuidarme mientras duermo.

En el nombre de Jesús...
Amén.
`,
};
