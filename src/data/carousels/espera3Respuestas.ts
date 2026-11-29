import type {Carousel} from '../../carousel/types';

/**
 * "Las 3 respuestas de Dios": serie Jesús enseña. Jesús solo dice palabras de la Escritura (RVR1960),
 * siempre con su cita; la persona y el narrador ponen las preguntas y las conclusiones.
 * Anclajes de ojos: los de las imágenes provisionales (.svg). Se ajustan al llegar las de Flow.
 */
export const espera3Respuestas: Carousel = {
  id: 'espera-3-respuestas',
  theme: 'light',
  bases: {
    mesa: {eyes: {x: 765, y: 948, size: 22, gap: 26}, defaultEyes: 'sad'},
    mesaBaja: {eyes: {x: 709, y: 1081, size: 17, gap: 20}, defaultEyes: 'neutral'},
    jesus: {},
    persona: {eyes: {x: 520, y: 700, size: 54, gap: 70}, defaultEyes: 'neutral'},
  },
  slides: [
    {base: 'mesa', text: 'Llevaba 3 años orando por lo mismo… y nada.', eyes: 'sad'},
    {base: 'persona', who: 'persona', text: 'Señor, ¿por qué no me contestas?', eyes: 'sad'},
    {base: 'jesus', who: 'jesus', text: 'Lo que yo hago, tú no lo comprendes ahora; mas lo entenderás después.', ref: 'Juan 13:7'},
    {base: 'persona', who: 'persona', text: 'Entonces me mostró 3 respuestas… y la última casi nadie la acepta.', eyes: 'wide'},

    {base: 'mesaBaja', text: 'Le pedí un árbol. Me dio una *semilla.*', card: {icon: 'seed', label: 'lo que recibí'}},
    {base: 'persona', who: 'persona', text: '¿Una semilla?', eyes: 'skeptical'},
    {base: 'jesus', who: 'jesus', text: 'Si el grano de trigo no cae en la tierra… queda solo; pero si muere, lleva mucho fruto.', ref: 'Juan 12:24'},
    {base: 'persona', who: 'persona', text: 'Era un *sí…* pero tenía que crecer.', eyes: 'happy'},

    {base: 'mesaBaja', text: 'Le pedí esa puerta. Se *cerró.*', card: {icon: 'door', label: 'cerrada'}},
    {base: 'persona', who: 'persona', text: 'Eso fue un no.', eyes: 'skeptical'},
    {base: 'jesus', who: 'jesus', text: '¿Qué hombre hay de vosotros, que si su hijo le pide pan, le dará una piedra?', ref: 'Mateo 7:9'},
    {base: 'persona', who: 'persona', text: 'Era un *no…* porque me ama.', eyes: 'happy'},

    {base: 'persona', who: 'persona', text: '¿Y la última?', eyes: 'wide'},
    {base: 'mesaBaja', text: 'No pasó nada. Ni sí, ni no.', card: {icon: 'hourglass', label: 'sin respuesta'}},
    {base: 'jesus', who: 'jesus', text: 'Aún no ha venido mi hora.', ref: 'Juan 2:4'},
    {base: 'persona', who: 'persona', text: 'Y después convirtió el agua en el *mejor vino.*', eyes: 'wide'},
    {base: 'persona', who: 'persona', text: 'Era un *todavía no.* Nunca me ignoró.', eyes: 'happy'},
    {base: 'mesa', text: 'Si hoy te toca esperar…', eyes: 'happy', cta: 'escribe: Confío'},
  ],
  caption: 'Dios siempre contesta. Guarda esto para el día que te toque esperar 🙏',
};
