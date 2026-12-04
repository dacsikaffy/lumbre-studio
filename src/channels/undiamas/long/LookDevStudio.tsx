/**
 * Look-dev, the studio (visual upgrade, Dec 2026): the same five shots in the current studio (`hero={false}`: the
 * night variant, toon look) and in the hero studio with the film look. Frames 0–59 Leo talking to camera (medium),
 * 60–119 close-up, 120–179 Leo seated at the desk, 180–239 the room wide (no cast), 240–299 Leo at the window.
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {CamPath, E} from '../../../world3d/camera';
import {FRONT, HEAD_Y, LeoStage, leoRig} from '../ff/Shots';
import {FILM, FILM_GRADE} from '../ff/film';
import {STUDIO} from '../sets/Studio';
import '../characters/cast';

type V3 = [number, number, number];
type Shot = {path: CamPath; cast: () => {at: V3; height: number; facing: V3; rig: ReturnType<typeof leoRig>}[]};

const SHOTS: Shot[] = [
  {
    path: new CamPath({pos: [FRONT[0] - 0.4, HEAD_Y - 0.05, FRONT[2] + 1.55], target: [FRONT[0], HEAD_Y - 0.12, FRONT[2]], fov: 40, aperture: 0}, 0.2).move(1, {fov: 38}, E.inOut),
    cast: () => [{at: FRONT, height: 1.75, facing: [0.35, 0, 2], rig: leoRig({pose: 'present', face: {expr: 'smug', gaze: [0.05, 0]}})}],
  },
  {
    path: new CamPath({pos: [FRONT[0] + 0.1, HEAD_Y - 0.05, FRONT[2] + 1.42], target: [FRONT[0], HEAD_Y - 0.03, FRONT[2]], fov: 33, aperture: 0}, 0.2).move(1, {fov: 31}, E.inOut),
    cast: () => [{at: FRONT, height: 1.75, facing: [0.15, 0, 2], rig: leoRig({face: {expr: 'determined', gaze: [0, 0]}})}],
  },
  {
    path: new CamPath({pos: [0.6, 1.3, 0.95], target: [0, 1.12, -0.75], fov: 42, aperture: 0}, 0.2).move(1, {pos: [0.5, 1.3, 0.8], fov: 40}, E.inOut),
    cast: () => [{at: [0, 0, -0.75], height: 1.75, facing: [0.6, 0, 2], rig: leoRig({sit: 1, face: {expr: 'determined'}} as never)}],
  },
  {
    path: new CamPath({pos: [0.9, 1.6, 2.4], target: [-0.3, 1.3, -2.2], fov: 58, aperture: 0}, 0.2).move(1, {fov: 56}, E.inOut),
    cast: () => [],
  },
  {
    path: new CamPath({pos: [-0.95, 1.52, 0.75], target: [-2.0, 1.42, -1.0], fov: 42, aperture: 0}, 0.2).move(1, {pos: [-1.05, 1.5, 0.65], fov: 40}, E.inOut),
    cast: () => [{at: STUDIO.window, height: 1.75, facing: [0.35, 0, 1], rig: leoRig({pose: 'think', face: {expr: 'determined'}} as never)}],
  },
];

export const LookDevStudio: React.FC<{hero: boolean}> = ({hero}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={i * 60} durationInFrames={60}>
        <LeoStage
          set="udm-studio"
          variant={hero ? 'hero' : 'night'}
          offset={0}
          film={hero ? FILM['udm-studio-hero'] : undefined}
          grade={hero ? FILM_GRADE : undefined}
          path={s.path}
          cast={() => s.cast()}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);
