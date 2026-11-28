/**
 * Biblioteca de transiciones de entrada de escena. Cada una es una función pura del progreso p (0→1)
 * que devuelve el estilo de la escena entrante y, si hace falta, una capa extra (destello / blanco).
 * En scriptData: {type: ..., transition: 'whip'} (opcional `transitionSec`).
 */
import type React from 'react';
import {Easing} from 'remotion';
import type {EventType} from './types';

export type TransitionName = 'crossfade' | 'whip' | 'zoom' | 'slideUp' | 'iris' | 'lightWipe' | 'dipWhite';

/** Duración por defecto de cada transición (s). */
export const TRANSITION_SECONDS: Record<TransitionName, number> = {
  crossfade: 14 / 60,
  whip: 0.32,
  zoom: 0.4,
  slideUp: 0.38,
  iris: 0.5,
  lightWipe: 0.55,
  dipWhite: 0.5,
};

/** Sonido que acompaña a cada transición (evento de la línea de tiempo). */
export const TRANSITION_EVENTS: Partial<Record<TransitionName, EventType>> = {
  whip: 'whoosh',
  zoom: 'whoosh',
  slideUp: 'whoosh',
  iris: 'shine',
  lightWipe: 'shine',
  dipWhite: 'shine',
};

export interface TransitionFrame {
  style: React.CSSProperties;
  /** Capa por encima de la escena entrante (no se recorta). */
  overlay?: {kind: 'band'; x: number; opacity: number} | {kind: 'white'; opacity: number};
}

const out = Easing.out(Easing.cubic);
const inOut = Easing.inOut(Easing.cubic);

export const transitionFrame = (name: TransitionName, raw: number): TransitionFrame => {
  const p = Math.max(0, Math.min(1, raw));
  if (p >= 1) return {style: {}};
  switch (name) {
    case 'whip': {
      const e = out(p);
      return {style: {transform: `translateX(${((1 - e) * 1100).toFixed(1)}px)`, filter: `blur(${((1 - e) * 26).toFixed(1)}px)`}};
    }
    case 'zoom': {
      const e = out(p);
      return {style: {transform: `scale(${(1.4 - 0.4 * e).toFixed(4)})`, opacity: e, filter: `blur(${((1 - e) * 16).toFixed(1)}px)`}};
    }
    case 'slideUp': {
      const e = out(p);
      return {style: {transform: `translateY(${((1 - e) * 1920).toFixed(1)}px)`}};
    }
    case 'iris': {
      const e = inOut(p);
      return {style: {clipPath: `circle(${(e * 125).toFixed(2)}% at 50% 55%)`}};
    }
    case 'lightWipe': {
      const e = inOut(p);
      return {style: {clipPath: `inset(0 ${((1 - e) * 100).toFixed(2)}% 0 0)`}, overlay: {kind: 'band', x: e * 1080, opacity: Math.sin(p * Math.PI)}};
    }
    case 'dipWhite':
      return {style: {opacity: p < 0.5 ? 0 : 1}, overlay: {kind: 'white', opacity: Math.sin(p * Math.PI)}};
    default:
      return {style: {opacity: inOut(p)}};
  }
};
