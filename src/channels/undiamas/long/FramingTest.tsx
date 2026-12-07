import React from 'react';
import {useCurrentFrame} from 'remotion';
import {LeoStage, leoRig, still} from '../ff/Shots';
import {BAD_CAM, BAD_GRADE, badCast} from '../ff/Shots';
import {FRONT, leoCam} from './framing16';
import {STUDIO} from '../sets/Studio';
import type {CamState} from '../../../world3d/camera';

const CAMS: {c: CamState; at?: [number, number, number]; facing?: [number, number, number]; sit?: number; bad?: boolean}[] = [
  {c: leoCam({dist: 1.5, side: 0.4, fov: 30, frameX: 0.18})},
  {c: leoCam({dist: 1.6, side: -0.5, fov: 34, frameX: -0.2})},
  {c: leoCam({dist: 2.4, side: 0.6, fov: 38, frameX: 0.2, y: 1.25})},
  {c: leoCam({dist: 3.2, side: -0.8, fov: 44, frameX: 0.12, y: 1.15})},
  {c: {pos: [0.9, 1.35, 1.6], target: [-1.6, 1.3, -1.6], fov: 46, aperture: 0}, at: STUDIO.window, facing: [0.4, 0, 1]},
  {c: {pos: [0.7, 1.3, 1.0], target: [-0.2, 1.15, -1.2], fov: 44, aperture: 0}, at: [0, 0, -0.75], facing: [0.6, 0, 2], sit: 1},
  {c: BAD_CAM, bad: true},
  {c: leoCam({dist: 1.4, side: 0, fov: 24, frameX: 0})},
];

export const FramingTest: React.FC = () => {
  const i = Math.min(CAMS.length - 1, useCurrentFrame());
  const s = CAMS[i];
  if (s.bad) return <LeoStage offset={0} path={still(s.c)} grade={BAD_GRADE} cast={badCast} />;
  return (
    <LeoStage
      offset={0}
      path={still(s.c)}
      cast={() => [{at: s.at ?? FRONT, height: 1.75, facing: s.facing ?? [0.35, 0, 2], rig: leoRig({face: {expr: 'smug', gaze: [0.05, 0], blink: false}, lively: 0, sit: s.sit})}]}
    />
  );
};
