/** Host options sheet for Lumbre: lineup, then a talking close-up of each option (2 s each), living room at night. */
import React from 'react';
import {Series} from 'remotion';
import {Stage3D, type Actor3D} from '../world3d/Stage3D';
import {CamPath, type CamState} from '../world3d/camera';
import {SETS, shadowsOf, type SetDef} from '../world3d/sets';
import type {V3} from '../world3d/core';
import './LumbreHost';

const AT: V3 = [-0.3, 0, -0.9];
const host = (k: 'a' | 'b' | 'c', at: V3, talk = 0, adult = false): Actor3D => ({at, height: 1.8, facing: [0.2, 0, 2], rig: {role: 'male', rigStyle: `lumbre-host-${k}${adult ? '-adult' : ''}`, face: {expr: 'smile', talk, gaze: [0.05, 0]}}});

const Shot: React.FC<{cam: CamState; cast: Actor3D[]}> = ({cam, cast}) => {
  const def = SETS.living as SetDef;
  const L = def.look('night');
  return <Stage3D path={new CamPath(cam, 0.3).hold(2, {drift: [0.05, 0, -0.08]})} set={def.node('night')} fog={L.fog} light={L.light} grade={L.grade} shadows={shadowsOf(L)} bloom={L.bloom} cast={() => cast} />;
};

const close = (x: number): CamState => ({pos: [x + 0.25, 1.5, AT[2] + 1.75], target: [x, 1.45, AT[2]], fov: 40});

export const HostOptions: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={60}>
      <Shot cam={{pos: [-0.3, 1.25, 2.6], target: [-0.3, 1.0, -0.9], fov: 52}} cast={[host('a', [-1.2, 0, -0.9]), host('b', [-0.3, 0, -0.9]), host('c', [0.6, 0, -0.9])]} />
    </Series.Sequence>
    {(['a', 'b', 'c'] as const).map((k) => (
      <Series.Sequence key={k} durationInFrames={60}>
        <Shot cam={close(AT[0])} cast={[host(k, AT, 0.7)]} />
      </Series.Sequence>
    ))}
    <Series.Sequence durationInFrames={60}>
      <Shot cam={{pos: [-0.3, 1.25, 2.6], target: [-0.3, 1.0, -0.9], fov: 52}} cast={[host('a', [-1.2, 0, -0.9], 0, true), host('b', [-0.3, 0, -0.9], 0, true), host('c', [0.6, 0, -0.9], 0, true)]} />
    </Series.Sequence>
    {(['a', 'b', 'c'] as const).map((k) => (
      <Series.Sequence key={`${k}-adult`} durationInFrames={60}>
        <Shot cam={close(AT[0])} cast={[host(k, AT, 0.7, true)]} />
      </Series.Sequence>
    ))}
  </Series>
);
