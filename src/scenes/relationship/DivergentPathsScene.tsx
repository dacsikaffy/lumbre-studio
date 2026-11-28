import React from 'react';
import {spring} from 'remotion';
import type {RigConfig, SceneTiming} from '../../data/types';
import {BlockedPrayerCeiling} from '../../components/VisualMetaphors/BlockedPrayerCeiling';
import {lerp, progress} from '../../utils/animation';
import {COLORS} from '../../utils/theme';

export interface DivergentPathsProps {
  /** "opuesta": la tensión y la inclinación aumentan. */
  leanBoostSec?: number;
  /** Ventanas en las que suben haces que chocan con el techo. */
  beamWindows?: [number, number][];
  /** Haz grande sincronizado con "bloquea". */
  syncHitSec?: number;
  /** Los personajes giran hacia el centro. */
  turnSec?: number;
  /** Los ladrillos se abren y sube la columna de luz. */
  openAtSec?: number;
}

/** Punto 3: dos caminos opuestos atados por un hilo tenso; la oración choca con el techo hasta que se alinean. */
export const DivergentPathsScene: React.FC<DivergentPathsProps & {timing: SceneTiming}> = ({
  timing,
  leanBoostSec = 5,
  beamWindows = [[3, 7.5]],
  syncHitSec = 10,
  turnSec = 11.4,
  openAtSec = 11.7,
}) => {
  const {frame, fps} = timing;
  const boost = progress(frame, leanBoostSec * fps, leanBoostSec * fps + 30);
  const turnF = turnSec * fps;
  const turn = frame >= turnF ? spring({frame: frame - turnF, fps, config: {damping: 15, stiffness: 120, mass: 1}}) : 0;
  const turned = frame >= turnF + 6;
  const pray = progress(frame, openAtSec * fps - 10, openAtSec * fps + 20);
  const lean = lerp(10 + 10 * boost, 0, turn);

  const common = {y: 1440, scale: 0.82, posture: 'standing' as const};
  const female: RigConfig = {
    ...common,
    role: 'female',
    x: 380,
    flipHorizontal: !turned,
    torsoLean: lean,
    headTilt: lerp(-4, -10, pray),
    leftArmAngle: lerp(14, 158, pray),
    rightArmAngle: lerp(22, 158, pray),
    leftElbow: lerp(10, 12, pray),
    rightElbow: lerp(20, 12, pray),
    heartGlow: 0.5 * pray,
    heartColor: COLORS.gold,
  };
  const male: RigConfig = {
    ...common,
    role: 'male',
    x: 700,
    flipHorizontal: turned,
    torsoLean: lean,
    headTilt: lerp(-4, -10, pray),
    leftArmAngle: lerp(14, 158, pray),
    rightArmAngle: lerp(22, 158, pray),
    leftElbow: lerp(10, 12, pray),
    rightElbow: lerp(20, 12, pray),
    heartGlow: 0.5 * pray,
    heartColor: COLORS.gold,
  };

  return (
    <BlockedPrayerCeiling
      timing={timing}
      characters={[female, male]}
      wallY={640}
      wallRows={3}
      beamSpeed={16}
      beamEverySec={0.9}
      beamWindows={beamWindows}
      syncHitSec={syncHitSec}
      openAtSec={openAtSec}
      tether
      tetherTension={0.35 + 0.65 * boost}
    />
  );
};
