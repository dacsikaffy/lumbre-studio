import {createContext, useContext} from 'react';

/**
 * Elenco por defecto del video: 'robe' (historias bíblicas) o 'modern' (relaciones y temas).
 * Un personaje sin `outfit` explícito toma el del elenco: modern → hombre 'tshirt-jeans', mujer 'dress'.
 */
export type Cast = 'robe' | 'modern';
export const CastContext = createContext<Cast>('robe');
export const useCast = () => useContext(CastContext);
