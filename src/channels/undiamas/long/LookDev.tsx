/**
 * Look-dev (visual upgrade, Dec 2026): three hero frames, the same shot with the current look (`film={false}`)
 * and the film look. Frames 0–59 Chase on stage, 60–119 Leo in the aisle, 120–179 Leo under the street lamp,
 * 180–239 the street wide (no cast), 240–299 the hall wide.
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {CamPath, E} from '../../../world3d/camera';
import {LeoStage, leoRig} from '../ff/Shots';
import {FILM, FILM_GRADE} from '../ff/film';
import {GURU_STAGE} from '../sets/GuruStage';
import {STREET} from '../sets/Street';
import {heldProp} from '../props/Props';
import '../characters/cast';

type V3 = [number, number, number];
const C = GURU_STAGE.center as V3;
const A = GURU_STAGE.aisle as V3;
const L = STREET.lamp as V3;
const chase = (t: number) => ({at: C, height: 1.78, facing: [0.15, 0, 2] as V3, held: heldProp('mic', t, {lift: 0.78}), rig: {role: 'male' as const, rigStyle: 'udm-guru', pose: 'bigVision' as const, face: {expr: 'joy' as const, talk: 0.6}}});

export const LookDev: React.FC<{film: boolean; hero?: boolean}> = ({film, hero = film}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={60}>
      <LeoStage
        set="udm-guru-stage"
        offset={0}
        film={film ? FILM['udm-guru-stage'] : undefined}
        grade={film ? FILM_GRADE : undefined}
        path={new CamPath({pos: [0.75, 1.55, 1.9], target: [0.05, 1.72, C[2]], fov: 36, aperture: 0}, 0.2).move(1, {fov: 34}, E.inOut)}
        cast={(t) => [chase(t)]}
      />
    </Sequence>
    <Sequence from={60} durationInFrames={60}>
      <LeoStage
        set="udm-guru-stage"
        offset={0}
        film={film ? FILM['udm-guru-stage'] : undefined}
        grade={film ? FILM_GRADE : undefined}
        path={new CamPath({pos: [A[0] - 0.75, 1.22, A[2] + 1.75], target: [A[0], 1.55, A[2]], fov: 38, aperture: 0}, 0.2).move(1, {fov: 36}, E.inOut)}
        cast={(t) => [chase(t), {at: A, height: 1.75, facing: [0.2, 0, 2], rig: leoRig({pose: 'present', face: {expr: 'smug', gaze: [0.05, 0]}})}]}
      />
    </Sequence>
    <Sequence from={120} durationInFrames={60}>
      <LeoStage
        set="udm-street"
        variant={hero ? 'hero' : 'night'}
        offset={0}
        film={film ? FILM['udm-street-hero'] : undefined}
        grade={film ? FILM_GRADE : undefined}
        path={new CamPath({pos: [L[0] + 0.55, 1.72, L[2] + 2.2], target: [L[0], 1.42, L[2]], fov: 40, aperture: 0}, 0.2).move(1, {fov: 38}, E.inOut)}
        cast={(t) => [{at: L, height: 1.75, facing: [0.15, 0, 2], held: heldProp('phone', t, {lift: 0.2}), rig: leoRig({face: {expr: 'smug', gaze: [0.05, 0]}})}]}
      />
    </Sequence>
    <Sequence from={180} durationInFrames={60}>
      <LeoStage
        set="udm-street"
        variant={hero ? 'hero' : 'night'}
        offset={0}
        film={film ? FILM['udm-street-hero'] : undefined}
        grade={film ? FILM_GRADE : undefined}
        path={new CamPath({pos: [-0.6, 1.45, 6.2], target: [-0.9, 2.55, -2.2], fov: 58, aperture: 0}, 0.2).move(1, {fov: 56}, E.inOut)}
        cast={() => []}
      />
    </Sequence>
    <Sequence from={240} durationInFrames={60}>
      <LeoStage
        set="udm-guru-stage"
        offset={0}
        film={film ? FILM['udm-guru-stage'] : undefined}
        grade={film ? FILM_GRADE : undefined}
        path={new CamPath({pos: [1.2, 1.9, 5.6], target: [0.2, 1.6, -1.2], fov: 54, aperture: 0}, 0.2).move(1, {fov: 52}, E.inOut)}
        cast={(t) => [chase(t)]}
      />
    </Sequence>
  </AbsoluteFill>
);
