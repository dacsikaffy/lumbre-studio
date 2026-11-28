/**
 * Cámara virtual del video:
 *   · claves manuales (script.camera): zoom, paneo, giro y desenfoque de fondo (foco), con curva por tramo
 *   · "punch-ins" automáticos: pequeño zoom rápido en eventos (palabra clave, impacto) → ritmo de video viral
 *   · sacudida (cameraMap) — se suma en CameraRig
 */
import type {EventType, TimelineEvent} from './types';
import {keyframes, type EaseName, type Key} from './motion';

export interface CameraKey {
  /** Segundo absoluto en que se alcanza esta clave. */
  at: number;
  /** 1 = encuadre normal. */
  zoom?: number;
  /** Paneo en px (positivo = la cámara se mueve a la derecha / abajo). */
  x?: number;
  y?: number;
  /** Giro en grados. */
  rotate?: number;
  /** Desenfoque del fondo en px (foco en los personajes). */
  focus?: number;
  ease?: EaseName;
}

export interface CameraState {
  zoom: number;
  x: number;
  y: number;
  rotate: number;
  focus: number;
}

/** Zoom extra (fracción) por evento. */
export const PUNCH_MAP: Partial<Record<EventType, number>> = {
  'ui.pop': 0.018,
  'impact.glass': 0.035,
  'impact.hard': 0.03,
  reveal: 0.025,
};

export interface Punch {
  frame: number;
  amount: number;
}

export const punchesFromEvents = (events: TimelineEvent[]): Punch[] =>
  events.flatMap((e) => {
    const a = PUNCH_MAP[e.type];
    return a ? [{frame: e.frame, amount: a * (e.shake ?? 1)}] : [];
  });

/** Envolvente del punch: entra en ~3 frames y vuelve suave en ~0.6 s. */
const punchEnvelope = (dt: number) => (dt < 0 ? 0 : (1 - Math.exp(-dt * 30)) * Math.exp(-dt * 3.5));

const channel = (keys: CameraKey[], pick: keyof Omit<CameraKey, 'at' | 'ease'>, t: number, fallback: number) => {
  const ks: Key[] = keys.filter((k) => k[pick] !== undefined).map((k) => ({at: k.at, value: k[pick] as number, ease: k.ease}));
  return ks.length ? keyframes(t, ks) : fallback;
};

export const cameraAt = (frame: number, fps: number, keys: CameraKey[] = [], punches: Punch[] = []): CameraState => {
  const t = frame / fps;
  let punch = 0;
  for (const p of punches) {
    const dt = (frame - p.frame) / fps;
    if (dt >= 0 && dt < 1.5) punch += p.amount * punchEnvelope(dt);
  }
  return {
    zoom: channel(keys, 'zoom', t, 1) * (1 + punch),
    x: channel(keys, 'x', t, 0),
    y: channel(keys, 'y', t, 0),
    rotate: channel(keys, 'rotate', t, 0),
    focus: channel(keys, 'focus', t, 0),
  };
};
