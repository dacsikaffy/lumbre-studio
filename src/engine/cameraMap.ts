import type {EventType, TimelineEvent} from './types';

export interface ShakeEvent {
  frame: number;
  /** Amplitud en px. */
  amp: number;
}

/** Evento → amplitud de sacudida de cámara (px) a intensidad 1. Los que no aparecen no sacuden. */
export const SHAKE_MAP: Partial<Record<EventType, number>> = {
  lightning: 14,
  'impact.hard': 22,
  'impact.glass': 22,
};

export const shakesFromEvents = (events: TimelineEvent[]): ShakeEvent[] =>
  events.flatMap((e) => {
    const base = SHAKE_MAP[e.type];
    return base ? [{frame: e.frame, amp: base * (e.shake ?? 1)}] : [];
  });
