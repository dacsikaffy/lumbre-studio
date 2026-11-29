/**
 * Carruseles de fotos (TikTok photo mode / Instagram / álbum de Facebook).
 * Las imágenes base las crea el usuario en Google Flow (≈4 por carrusel, ver docs/CAROUSEL.md);
 * el motor solo añade texto, tarjetas y ojos, y exporta un PNG por diapositiva.
 */

/** Expresión de los ojos (óvalos blancos dibujados sobre la cabeza sin rasgos). */
export type Eyes = 'neutral' | 'wide' | 'skeptical' | 'sad' | 'happy';

/** Dónde van los ojos en una imagen base (coordenadas del lienzo 1080×1440). */
export type EyeAnchor = {x: number; y: number; size: number; gap?: number; tilt?: number};

export type BaseImage = {
  /** Anclaje de ojos; omitirlo si la imagen ya trae los ojos pintados. */
  eyes?: EyeAnchor;
  /** Expresión por defecto en esta imagen. */
  defaultEyes?: Eyes;
};

export type CardIcon = 'seed' | 'door' | 'hourglass' | 'pray';

export type Slide = {
  /** Nombre de la imagen base (archivo public/carousel/<id>/<base>.png|jpg|webp|svg). */
  base: string;
  /** Texto superior. `*palabra*` = acento en oro. */
  text: string;
  /** Quién habla: cambia la tipografía (Jesús en serif cursiva). */
  who?: 'narrador' | 'persona' | 'jesus';
  /** Cita bíblica opcional, en oro debajo del texto. */
  ref?: string;
  eyes?: Eyes;
  card?: {icon: CardIcon; label: string; accent?: string};
  /** Portada (diapositiva 1, la que se ve en el feed): texto más grande. */
  hook?: boolean;
  /** Última diapositiva: pastilla con la declaración para comentar. */
  cta?: string;
};

export type Carousel = {
  id: string;
  /** Tema del texto: 'light' = texto oscuro sobre fondo claro; 'dark' = texto claro. */
  theme: 'light' | 'dark';
  /** '9:16' = pantalla completa (1080×1920, lo que da Flow en vertical); '3:4' = 1080×1440. Por defecto 3:4. */
  format?: '9:16' | '3:4';
  /** Velo suave detrás del texto; desactivarlo si las imágenes ya dejan el tercio superior limpio. */
  fade?: boolean;
  bases: Record<string, BaseImage>;
  slides: Slide[];
  /** Pie de foto sugerido para la publicación (no se dibuja). */
  caption?: string;
};
