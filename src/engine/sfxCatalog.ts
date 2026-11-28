/**
 * Ganancia por archivo de SFX a partir del catálogo medido (scripts/build-sfx-catalog.mjs).
 * Si un archivo no está en el catálogo, la ganancia es 1 (sin cambios).
 */
import catalog from '../data/sfxCatalog.json';

export interface SfxEntry {
  /** Ruta dentro de public/. */
  src: string;
  category: string;
  tags: string[];
  durationSec: number;
  /** Sonoridad integrada (LUFS) y pico real (dBTP). null si no se pudo medir. */
  lufs: number | null;
  truePeak: number | null;
  /** Ajuste en dB para llevar el archivo al objetivo de su categoría. */
  gainDb: number;
}

interface Catalog {
  generatedAt: string;
  targets: Record<string, number>;
  entries: SfxEntry[];
}

const CATALOG = catalog as unknown as Catalog;
const BY_SRC = new Map(CATALOG.entries.map((e) => [e.src, e]));

export const sfxEntry = (src: string): SfxEntry | undefined => BY_SRC.get(src);

/** Multiplicador lineal de volumen para un archivo. */
export const sfxGain = (src: string): number => {
  const e = BY_SRC.get(src);
  return e ? Math.pow(10, e.gainDb / 20) : 1;
};

/** Busca SFX por categoría y/o etiquetas (para elegir sonidos por significado, no por nombre). */
export const findSfx = (query: {category?: string; tags?: string[]; maxSec?: number}): SfxEntry[] =>
  CATALOG.entries.filter(
    (e) =>
      (!query.category || e.category === query.category) &&
      (!query.tags || query.tags.every((t) => e.tags.includes(t))) &&
      (query.maxSec === undefined || e.durationSec <= query.maxSec),
  );

export const sfxCatalog = CATALOG;
