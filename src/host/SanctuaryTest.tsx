/** Look test for EL SANTUARIO (Lumbre host set): every angle and spot Gabriel uses, night + dawn, and the twist cue. */
import React from 'react';
import {Series} from 'remotion';
import {Stage3D, type Actor3D} from '../world3d/Stage3D';
import {CamPath, E, type CamState} from '../world3d/camera';
import type {V3} from '../world3d/core';
import {SANCTUARY, SanctuarySet, sanctuaryLook, type SanctuaryVariant} from './sets/Sanctuary';
import {talkFromPhrases} from './talk';
import './LumbreHost';

const talk = talkFromPhrases([[0.2, 0.9], [1.0, 1.9]]);
const gab = (at: V3, t: number, extra: Record<string, unknown> = {}, facing: V3 = [0.12, 0, 2]): Actor3D => ({
  at,
  height: 1.8,
  facing,
  rig: {role: 'male', rigStyle: 'lumbre-host-b-adult', face: {expr: 'smile', talk: talk(t), gaze: [0.05, 0]}, ...extra} as Actor3D['rig'],
});
const look = (at: V3, dx: number, dist: number, fov: number, y = 1.6, ty = 1.55): CamState => ({pos: [at[0] + dx, y, at[2] + dist], target: [at[0], ty, at[2]], fov});

const Shot: React.FC<{v?: SanctuaryVariant; from: CamState; to: CamState; actor: (t: number) => Actor3D; cue?: (t: number) => number; fg?: boolean}> = ({v = 'night', from, to, actor, cue, fg}) => {
  const L = sanctuaryLook(v);
  return <Stage3D path={new CamPath(from, 0.25).move(2, to, E.inOut)} set={<SanctuarySet variant={v} cue={cue} />} fog={L.fog} light={L.light} grade={L.grade} shadows={{}} bloom={L.bloom} foreground={fg ? <SanctuarySet variant={v} layer="fg" /> : undefined} cast={(t) => [actor(t)]} />;
};

const F = SANCTUARY.front;
const SHOTS: React.ReactNode[] = [
  <Shot key="wide" from={{pos: [1.2, 1.25, 5.0], target: [0, 1.8, -2], fov: 48}} to={{pos: [0.8, 1.35, 4.2], target: [0, 1.8, -2], fov: 48}} actor={(t) => gab(F, t)} />,
  <Shot key="close" from={look(F, 0.28, 2.0, 40)} to={look(F, 0.16, 1.8, 37)} actor={(t) => gab(F, t)} />,
  <Shot key="left" from={look(F, -1.15, 1.6, 40)} to={look(F, -0.95, 1.5, 38)} actor={(t) => gab(F, t, {}, [-0.5, 0, 2])} />,
  <Shot key="right" from={look(F, 1.15, 1.6, 40)} to={look(F, 0.95, 1.5, 38)} actor={(t) => gab(F, t, {}, [0.5, 0, 2])} />,
  <Shot key="stool" from={look(SANCTUARY.stool, -0.45, 2.6, 46, 1.35, 1.0)} to={look(SANCTUARY.stool, -0.3, 2.3, 44, 1.35, 1.0)} actor={(t) => gab(SANCTUARY.stool, t, {sit: 1}, [-0.15, 0, 2])} />,
  <Shot key="lectern" from={look(SANCTUARY.lectern, 0.6, 2.4, 42, 1.5, 1.35)} to={look(SANCTUARY.lectern, 0.45, 2.1, 40, 1.5, 1.35)} actor={(t) => gab(SANCTUARY.lectern, t, {}, [0.3, 0, 2])} fg />,
  <Shot key="cue" from={look(F, 0.2, 2.1, 40)} to={look(F, 0.1, 1.75, 36)} actor={(t) => gab(F, t, {face: {expr: 'peace', talk: 0, gaze: [0, -0.1]}})} cue={(t) => Math.min(1, Math.max(0, (t - 0.4) / 0.8))} />,
  <Shot key="dwide" v="dawn" from={{pos: [-1.0, 1.25, 5.0], target: [0, 1.8, -2], fov: 48}} to={{pos: [-0.6, 1.35, 4.2], target: [0, 1.8, -2], fov: 48}} actor={(t) => gab(F, t)} />,
  <Shot key="dclose" v="dawn" from={look(F, -0.28, 2.0, 40)} to={look(F, -0.16, 1.8, 37)} actor={(t) => gab(F, t)} />,
];

export const SanctuaryTest: React.FC = () => (
  <Series>
    {SHOTS.map((s, i) => (
      <Series.Sequence key={i} durationInFrames={120}>
        {s}
      </Series.Sequence>
    ))}
  </Series>
);
