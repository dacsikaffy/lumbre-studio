import React from 'react';
import type {SceneSpec, SceneTiming, SceneType} from '../data/types';
import {
  BlockedPrayerCeiling,
  FragileVessel,
  RisingBarToCross,
  SharedPainLink,
  SpeechProjectiles,
  WeatherShieldScene,
} from '../components/VisualMetaphors';
import {ProtectedVesselScene} from './relationship/ProtectedVesselScene';
import {DivergentPathsScene} from './relationship/DivergentPathsScene';
import {SharedBurdenScene} from './relationship/SharedBurdenScene';
import {StageScene} from '../metaphors/StageScene';

const EmptyScene: React.FC<{timing: SceneTiming}> = () => null;

/** Registro tipo → componente. Para añadir una metáfora nueva: créala, regístrala aquí y en SceneSpec. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const REGISTRY: Record<SceneType, React.FC<any>> = {
  empty: EmptyScene,
  weatherShield: WeatherShieldScene,
  risingBarToCross: RisingBarToCross,
  fragileVessel: FragileVessel,
  blockedPrayerCeiling: BlockedPrayerCeiling,
  speechProjectiles: SpeechProjectiles,
  sharedPainLink: SharedPainLink,
  protectedVessel: ProtectedVesselScene,
  divergentPaths: DivergentPathsScene,
  sharedBurden: SharedBurdenScene,
  stage: StageScene,
};

/**
 * Escenas "estacionarias": su estado sólo depende de las props + el reloj de loop
 * (no de una narrativa que avanza). Entre dos escenas de este tipo el puente de loop
 * puede morphear props en lugar de hacer crossfade.
 */
export const LOOP_SAFE_SCENES: ReadonlySet<SceneType> = new Set<SceneType>(['empty', 'weatherShield']);

export const SceneRenderer: React.FC<{spec: SceneSpec; timing: SceneTiming}> = ({spec, timing}) => {
  const Component = REGISTRY[spec.type];
  return <Component timing={timing} {...(spec.props ?? {})} />;
};
