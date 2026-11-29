import type {Carousel} from '../../carousel/types';

/**
 * "Las 3 respuestas de Dios": serie Jesús enseña (look "tinta y oro", imágenes de Google Flow).
 * Licencia creativa en las palabras de Jesús, con dos límites: que suene al Jesús de los Evangelios
 * y ninguna promesa concreta (pareja, sanidad, dinero).
 * El halo dorado de la persona solo aparece al final (personaLuz), cuando entiende.
 */
export const espera3Respuestas: Carousel = {
  id: 'espera-3-respuestas',
  theme: 'light',
  format: '9:16',
  fade: false,
  bases: {
    mesa: {},
    mesaBaja: {},
    jesus: {},
    persona: {},
    personaTriste: {},
    personaArriba: {},
    personaLuz: {},
    hombro: {},
  },
  // Orden: el "no" va primero (la persona que se fue: lo más vivido por la audiencia), el "sí" en medio,
  // y el "todavía no" al final, que es el bucle abierto del gancho ("la última casi nadie la entiende").
  slides: [
    {base: 'mesa', hook: true, text: 'Le pregunté a Jesús por qué no contesta mis oraciones.'},
    {base: 'jesus', who: 'jesus', text: 'Sí te contesté. Solo que no te gustó la respuesta.'},
    {base: 'personaTriste', who: 'persona', text: 'Llevo 3 años pidiendo lo mismo.'},
    {base: 'jesus', who: 'jesus', text: 'Y te respondí 3 veces. La última casi nadie la entiende.'},

    {base: 'mesaBaja', who: 'jesus', text: 'Me pediste que volviera. Y cerré esa *puerta.*', card: {icon: 'door', label: 'cerrada'}},
    {base: 'persona', who: 'persona', text: '¿Por qué me harías eso?'},
    {base: 'jesus', who: 'jesus', text: 'Porque vi lo que tú no viste. Eso fue un *no… porque te amo.*'},

    {base: 'mesaBaja', who: 'jesus', text: 'Me pediste un sueño enorme. Te di una *semilla.*', card: {icon: 'seed', label: 'lo que recibiste'}},
    {base: 'persona', who: 'persona', text: '¿Una semilla?'},
    {base: 'jesus', who: 'jesus', text: 'Lo grande se construye conmigo, poco a poco. Eso fue un *sí.*'},

    {base: 'personaArriba', who: 'persona', text: '¿Y la última?'},
    {base: 'mesaBaja', who: 'jesus', text: 'La que más duele: cuando no pasa *nada.*', card: {icon: 'hourglass', label: 'ni sí, ni no'}},
    {base: 'jesus', who: 'jesus', text: 'Ahí es cuando más estoy trabajando. Eso es un *todavía no.*'},

    {base: 'personaLuz', who: 'persona', text: 'Entonces… nunca me ignoraste.'},
    {base: 'hombro', who: 'jesus', text: 'Nunca. Ni un solo *día.*'},
    {base: 'mesa', text: 'Si hoy te toca esperar…', cta: 'escribe: Confío'},
  ],
  caption: 'Dios siempre contesta, aunque no sea la respuesta que esperabas. Guárdalo y envíaselo a quien lleva años orando por lo mismo 🙏',
};
