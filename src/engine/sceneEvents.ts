/**
 * Eventos que emite cada tipo de escena. Para una escena nueva: añade su función aquí
 * (los tiempos deben salir de las MISMAS props que usa el componente para animar).
 */
import type {SceneType} from '../data/types';
import type {SceneEventContext, SceneEventFn, TimelineEvent} from './types';
import type {WeatherShieldProps} from '../components/VisualMetaphors/WeatherShieldScene';
import type {RisingBarToCrossProps} from '../components/VisualMetaphors/RisingBarToCross';
import type {FragileVesselProps} from '../components/VisualMetaphors/FragileVessel';
import type {BlockedPrayerCeilingProps} from '../components/VisualMetaphors/BlockedPrayerCeiling';
import type {SpeechProjectilesProps} from '../components/VisualMetaphors/SpeechProjectiles';
import type {SharedPainLinkProps} from '../components/VisualMetaphors/SharedPainLink';
import type {ProtectedVesselProps} from '../scenes/relationship/ProtectedVesselScene';
import type {DivergentPathsProps} from '../scenes/relationship/DivergentPathsScene';
import type {SharedBurdenProps} from '../scenes/relationship/SharedBurdenScene';
import type {StageProps} from '../metaphors/StageScene';
import {loopCycle} from '../utils/animation';

const ev = (type: TimelineEvent['type'], frame: number, source: string, extra: Partial<TimelineEvent> = {}): TimelineEvent => ({
  type,
  frame: Math.round(frame),
  source,
  ...extra,
});

const weatherShield: SceneEventFn<WeatherShieldProps> = (p, c) => {
  const out: TimelineEvent[] = [];
  const stormEnd = p.flattenStartSec !== undefined ? Math.min(c.visibleEnd, c.at(p.flattenStartSec)) : c.visibleEnd;
  // Relámpagos: mismo reloj de loop que el componente.
  const offset = p.lightningOffset ?? 0.35;
  const {period, cycles} = loopCycle(0, c.total, (p.lightningPeriodSec ?? 3) * c.fps, offset);
  for (let k = 0; k <= cycles; k++) {
    const fr = Math.ceil((k - offset) * period);
    if (fr >= c.start && fr < stormEnd && fr < c.total) {
      out.push(ev('lightning', fr, 'weatherShield', {intensity: fr === 0 ? 1 : 0.85}));
    }
  }
  // Cama de lluvia mientras hay tormenta.
  // La lluvia se desvanece pasado el final de la tormenta (cubre la transición).
  const rainEnd = p.flattenEndSec !== undefined ? Math.min(c.total, c.at(p.flattenEndSec) + 30) : c.visibleEnd;
  out.push(
    ev('ambience.rain', c.start, 'weatherShield', {
      durationInFrames: rainEnd - c.start,
      fadeIn: c.start > 0 ? 24 : undefined,
      fadeOut: rainEnd < c.total ? 40 : undefined,
    }),
  );
  return out;
};

const risingBarToCross: SceneEventFn<RisingBarToCrossProps> = (_p, c) => [ev('rise', c.start, 'risingBarToCross')];

const fragileVessel: SceneEventFn<FragileVesselProps> = (p, c) => {
  const d = c.end - c.start;
  if (p.mode === 'crack') return [ev('impact.glass', c.start + (p.impactAt ?? 0.35) * d, 'fragileVessel')];
  if (p.mode === 'fill' || p.mode === undefined) {
    return [ev('glow.warm', p.fillStartSec !== undefined ? c.at(p.fillStartSec) : c.start + 0.08 * d, 'fragileVessel')];
  }
  return [];
};

const blockedPrayerCeiling: SceneEventFn<BlockedPrayerCeilingProps> = (p, c) => {
  const out: TimelineEvent[] = [];
  if (p.syncHitSec !== undefined) out.push(ev('impact.glass', c.at(p.syncHitSec), 'blockedPrayerCeiling'));
  if (p.openAtSec !== undefined) out.push(ev('reveal', c.at(p.openAtSec), 'blockedPrayerCeiling'));
  return out;
};

const speechProjectiles: SceneEventFn<SpeechProjectilesProps> = (p, c) => {
  if (p.volleys?.length) {
    return p.volleys.map((v) =>
      v.mode === 'harsh'
        ? ev('impact.glass', c.at(v.firstHitSec), 'speechProjectiles', {shake: 1.18})
        : ev('heal', c.at(v.firstHitSec), 'speechProjectiles'),
    );
  }
  const firstHit = c.at(p.startSec ?? 0.25) + (p.flightFrames ?? 38);
  return [ev(p.mode === 'gentle' ? 'heal' : 'impact.hard', firstHit, 'speechProjectiles')];
};

const sharedPainLink: SceneEventFn<SharedPainLinkProps> = (p, c) => {
  const out: TimelineEvent[] = [];
  const every = (p.impactEverySec ?? 3) * c.fps;
  for (let f = c.at(p.firstImpactSec ?? 0.6); f < c.end; f += every) {
    out.push(ev('impact.hard', f, 'sharedPainLink', {intensity: 0.8}));
    out.push(ev('heartbeat', f + (p.travelFrames ?? 40), 'sharedPainLink'));
  }
  return out;
};

const protectedVessel: SceneEventFn<ProtectedVesselProps> = (p, c) => [
  ev('threat', c.at(p.arrowsSec ?? 3), 'protectedVessel'),
  ev('glow.warm', c.at(p.fillStartSec ?? 9), 'protectedVessel'),
];

const divergentPaths: SceneEventFn<DivergentPathsProps> = (p, c) => [
  ev('impact.glass', c.at(p.syncHitSec ?? 10), 'divergentPaths'),
  ev('reveal', c.at(p.openAtSec ?? 11.7), 'divergentPaths'),
];

const sharedBurden: SceneEventFn<SharedBurdenProps> = (p, c) => [
  ev('thud', c.at(p.fallSec ?? 1.3), 'sharedBurden'),
  ev('heartbeat', c.at(p.fallSec ?? 1.3) + 20, 'sharedBurden'),
  ev('heal', c.at(p.auraSec ?? 8), 'sharedBurden'),
];

const STAGE_FX: Record<string, TimelineEvent['type'] | undefined> = {
  shockwave: 'impact.hard',
  shatter: 'impact.glass',
  sparks: 'shine',
  burst: 'reveal',
};
const stage: SceneEventFn<StageProps> = (p, c) => [
  ...(p.effects ?? []).flatMap((e) => {
    const type = STAGE_FX[e.kind];
    return type ? [ev(type, c.at(e.at), `stage:${e.kind}`, {shake: e.kind === 'shatter' ? 1 : 0.7})] : [];
  }),
  ...(p.sounds ?? []).map((s) =>
    ev(s.type, c.at(s.at), `stage:${s.type}`, {
      ...(s.intensity !== undefined ? {intensity: s.intensity} : {}),
      ...(s.seconds !== undefined ? {durationInFrames: Math.round(s.seconds * 60)} : {}),
    }),
  ),
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SCENE_EVENTS: Partial<Record<SceneType, SceneEventFn<any>>> = {
  weatherShield,
  risingBarToCross,
  fragileVessel,
  blockedPrayerCeiling,
  speechProjectiles,
  sharedPainLink,
  protectedVessel,
  divergentPaths,
  sharedBurden,
  stage,
};

export type {SceneEventContext};
