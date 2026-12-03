/** Lumbre host set options (Dec 2026): for each option a wide establishing push, then Gabriel talking in close-up. */
import React from 'react';
import {Series} from 'remotion';
import {Stage3D, type Actor3D} from '../world3d/Stage3D';
import {CamPath, E, type CamState} from '../world3d/camera';
import {HOST_SET_LOOK, HostSet, type HostSetName} from './sets/HostSets';
import {talkFromPhrases} from './talk';
import './LumbreHost';

const talk = talkFromPhrases([[0.3, 1.4], [1.55, 2.6], [2.8, 3.9]]);
const gabriel = (t: number, expr: string): Actor3D => ({at: [0, 0, 0], height: 1.8, facing: [0.15, 0, 2], rig: {role: 'male', rigStyle: 'lumbre-host-b-adult', face: {expr: expr as never, talk: talk(t), gaze: [0.05, 0]}}});

const Shot: React.FC<{name: HostSetName; path: CamPath; offset: number}> = ({name, path, offset}) => {
  const L = HOST_SET_LOOK[name];
  return <Stage3D path={path} set={<HostSet name={name} />} fog={L.fog} light={L.light} grade={L.grade} shadows={{}} bloom={L.bloom} cast={(t) => [gabriel(t + offset, 'smile')]} />;
};

const WIDE: Record<HostSetName, [CamState, CamState]> = {
  stage: [{pos: [2.4, 1.1, 5.6], target: [0, 1.9, -2], fov: 50}, {pos: [1.6, 1.25, 4.6], target: [0, 1.9, -2], fov: 50}],
  sanctuary: [{pos: [1.9, 1.2, 4.8], target: [0, 1.7, -2], fov: 48}, {pos: [1.3, 1.3, 4.0], target: [0, 1.7, -2], fov: 48}],
  upper: [{pos: [1.7, 1.3, 4.2], target: [-0.2, 1.6, -2], fov: 50}, {pos: [1.2, 1.35, 3.5], target: [-0.2, 1.6, -2], fov: 50}],
};
const CLOSE = (side: number): [CamState, CamState] => [
  {pos: [0.32 * side, 1.62, 2.0], target: [0, 1.55, 0], fov: 40},
  {pos: [0.18 * side, 1.6, 1.8], target: [0, 1.55, 0], fov: 37},
];

export const SetOptions: React.FC = () => (
  <Series>
    {(['stage', 'sanctuary', 'upper'] as const).flatMap((n) => [
      <Series.Sequence key={`${n}-w`} durationInFrames={120}>
        <Shot name={n} offset={0} path={new CamPath(WIDE[n][0], 0.2).move(2, WIDE[n][1], E.inOut)} />
      </Series.Sequence>,
      <Series.Sequence key={`${n}-c`} durationInFrames={150}>
        <Shot name={n} offset={0} path={new CamPath(CLOSE(1)[0], 0.25).move(2.5, CLOSE(1)[1], E.inOut)} />
      </Series.Sequence>,
    ])}
  </Series>
);
