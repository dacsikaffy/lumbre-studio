/**
 * Recetas de movimiento reutilizables (principios de animación): curvas con anticipación,
 * sobrepaso y asentamiento, fotogramas clave, escalonado y arrastre (follow-through).
 * Todo es función pura del tiempo → render determinista y loop-safe.
 *
 *   x = keyframes(t, [{at: 0, value: 200}, {at: 1.2, value: 540, ease: 'overshoot'}])
 *   y = anticipate(t, 2.0, 0.6, 1440, 1200)      // se agacha un poco y salta
 *   r = settle(t, 3.1, 12)                       // tiembla y se asienta tras un golpe
 */
import {Easing} from 'remotion';
import {clamp01, lerp} from '../utils/animation';

export type EaseName = 'linear' | 'in' | 'out' | 'inOut' | 'overshoot' | 'anticipate' | 'anticipateOvershoot' | 'snap' | 'soft';

export const EASES: Record<EaseName, (t: number) => number> = {
  linear: (t) => t,
  in: Easing.in(Easing.cubic),
  out: Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  /** Se pasa un poco del destino y vuelve. */
  overshoot: Easing.out(Easing.back(1.7)),
  /** Retrocede un poco antes de arrancar. */
  anticipate: Easing.in(Easing.back(1.7)),
  /** Retrocede, arranca y se pasa (el más "cartoon"). */
  anticipateOvershoot: Easing.inOut(Easing.back(1.6)),
  /** Arranque rápido y frenado seco (golpes, UI). */
  snap: Easing.out(Easing.exp),
  /** Muy suave, para cámara y luz. */
  soft: Easing.inOut(Easing.sin),
};

export interface Key {
  /** Segundo en que se ALCANZA este valor. */
  at: number;
  value: number;
  /** Curva del tramo que LLEGA a esta clave (por defecto 'inOut'). */
  ease?: EaseName;
}

/** Interpolación por fotogramas clave con curva por tramo. Antes de la primera / después de la última: constante. */
export const keyframes = (t: number, keys: Key[]): number => {
  if (!keys.length) return 0;
  const ks = [...keys].sort((a, b) => a.at - b.at);
  if (t <= ks[0].at) return ks[0].value;
  for (let i = 1; i < ks.length; i++) {
    const a = ks[i - 1];
    const b = ks[i];
    if (t <= b.at) {
      const p = b.at === a.at ? 1 : (t - a.at) / (b.at - a.at);
      return lerp(a.value, b.value, EASES[b.ease ?? 'inOut'](clamp01(p)));
    }
  }
  return ks[ks.length - 1].value;
};

/** Movimiento con anticipación: antes de ir de `from` a `to` retrocede `amount` (fracción del recorrido). */
export const anticipate = (t: number, start: number, dur: number, from: number, to: number, amount = 0.12): number => {
  if (t <= start) return from;
  const p = clamp01((t - start) / dur);
  const back = from - (to - from) * amount;
  if (p < 0.25) return lerp(from, back, EASES.out(p / 0.25));
  return lerp(back, to, EASES.overshoot((p - 0.25) / 0.75));
};

/** Oscilación amortiguada a partir de `start` (asentamiento tras un impacto o una parada). */
export const settle = (t: number, start: number, amplitude: number, freq = 9, decay = 6): number => {
  const dt = t - start;
  if (dt < 0) return 0;
  return amplitude * Math.sin(dt * freq) * Math.exp(-dt * decay);
};

/** Retardo escalonado: elemento i empieza `step` segundos después del anterior. */
export const stagger = (i: number, base: number, step = 0.06) => base + i * step;

/**
 * Arrastre secundario (follow-through): cuánto se "queda atrás" algo que sigue a `fn`.
 * Úsalo para el bajo de la túnica, el pelo o una cuerda: hemSway = followThrough(xAt, t, 0.12, -0.4).
 */
export const followThrough = (fn: (t: number) => number, t: number, lag = 0.12, gain = -0.5): number => (fn(t) - fn(t - lag)) * gain;
