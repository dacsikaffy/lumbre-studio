import type {Carousel} from '../../carousel/types';
import {espera3Respuestas} from './espera3Respuestas';

/** Registro de carruseles: `npm run carousel -- <id>`. */
export const CAROUSELS: Record<string, Carousel> = {
  [espera3Respuestas.id]: espera3Respuestas,
};
