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
    personaLuz: {},
  },
  slides: [
    {base: 'mesa', text: 'Llevaba 3 años orando por lo mismo… y nada.'},
    {base: 'persona', who: 'persona', text: '¿Por qué no me contestas?'},
    {base: 'jesus', who: 'jesus', text: 'Sí te contesté. Solo que no te gustó la respuesta.'},
    {base: 'persona', who: 'persona', text: '¿Cuál respuesta?'},
    {base: 'jesus', who: 'jesus', text: 'Te di tres. Y la última casi nadie la acepta.'},

    {base: 'mesaBaja', who: 'jesus', text: 'Me pediste un árbol. Te di una *semilla.*', card: {icon: 'seed', label: 'lo que recibiste'}},
    {base: 'persona', who: 'persona', text: '¿Una semilla?'},
    {base: 'jesus', who: 'jesus', text: 'Quería verlo crecer contigo. Eso fue un *sí.*'},

    {base: 'mesaBaja', who: 'jesus', text: 'Esa puerta la cerré *yo.*', card: {icon: 'door', label: 'cerrada'}},
    {base: 'persona', who: 'persona', text: '¿Por qué?'},
    {base: 'jesus', who: 'jesus', text: 'Detrás no estaba lo que creías. Eso fue un *no, porque te amo.*'},

    {base: 'persona', who: 'persona', text: '¿Y la última?'},
    {base: 'mesaBaja', who: 'jesus', text: 'Cuando no pasa *nada.*', card: {icon: 'hourglass', label: 'ni sí, ni no'}},
    {base: 'jesus', who: 'jesus', text: 'Ahí es cuando más estoy trabajando. Eso es un *todavía no.*'},

    {base: 'personaLuz', who: 'persona', text: 'Entonces… nunca me ignoraste.'},
    {base: 'jesus', who: 'jesus', text: 'Nunca. Estaba preparando algo *mejor.*'},
    {base: 'mesa', text: 'Si hoy te toca esperar…', cta: 'escribe: Confío'},
  ],
  caption: 'Dios siempre contesta. Guarda esto para el día que te toque esperar 🙏',
};
