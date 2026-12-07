/** Look test for Un Día Más: the host in the 2 a.m. studio (wide, close-up, at the desk, dawn). 2 s per shot. */
import React from 'react';
import {Series} from 'remotion';
import {Stage3D, type Actor3D} from '../../world3d/Stage3D';
import {CamPath} from '../../world3d/camera';
import {SETS, shadowsOf, type SetDef} from '../../world3d/sets';
import type {V3} from '../../world3d/core';
import {STUDIO} from './sets/Studio';
import './characters/VinylPerson';

type Shot = {variant: 'night' | 'dawn'; cam: {pos: V3; target: V3; fov: number}; host: Omit<Actor3D, 'rig'> & {rig?: Partial<Actor3D['rig']>}};

const SHOTS: Shot[] = [
  {variant: 'night', cam: {pos: [0.5, 1.45, 2.6], target: [0, 1.1, -1.2], fov: 50}, host: {at: STUDIO.front, facing: [0.4, 0, 2]}},
  {variant: 'night', cam: {pos: [0.25, 1.5, 0.85], target: [0.12, 1.42, -0.6], fov: 40}, host: {at: STUDIO.front, facing: [0.3, 0, 2], rig: {face: {expr: 'smug', talk: 0.8}}}},
  {variant: 'night', cam: {pos: [0.9, 1.3, 1.2], target: [-0.05, 1.0, -1.4], fov: 46}, host: {at: [0, 0, -0.75], facing: [0.6, 0, 2], rig: {sit: 1, face: {expr: 'determined'}}}},
  {variant: 'dawn', cam: {pos: [0.5, 1.45, 2.6], target: [0, 1.1, -1.2], fov: 50}, host: {at: STUDIO.front, facing: [0.4, 0, 2], rig: {face: {expr: 'determined'}, rightArmAngle: 150, rightElbow: 40}}},
];

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const def = SETS['udm-studio'] as SetDef;
  const L = def.look(s.variant);
  const path = new CamPath(s.cam).orbit(2, {center: s.cam.target, degrees: 5});
  return (
    <Stage3D
      path={path}
      set={def.node(s.variant)}
      fog={L.fog}
      light={L.light}
      grade={L.grade}
      shadows={shadowsOf(L)}
      bloom={L.bloom}
      cast={(): Actor3D[] => [
        {...s.host, height: 1.75, rig: {role: 'male', rigStyle: 'udm-vinyl', face: {expr: 'smug'}, ...s.host.rig}},
      ]}
    />
  );
};

export const LookTest: React.FC = () => (
  <Series>
    {SHOTS.map((s, i) => (
      <Series.Sequence key={i} durationInFrames={120}>
        <ShotView s={s} />
      </Series.Sequence>
    ))}
  </Series>
);
