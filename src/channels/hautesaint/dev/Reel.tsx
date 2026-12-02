/** Dev reel: proves the assembly: three shots, a blinds transition and a pillar wipe, placeholder captions. */
import React from 'react';
import {previewWords} from '../captions';
import {CorridorShot} from '../scenes/CorridorScene';
import {LoungeShot} from '../scenes/LoungeScene';
import {HSVideo, videoLength, type ShotDef} from '../video';

const SHOTS: ShotDef[] = [
  {comp: CorridorShot, dur: 300},
  {comp: LoungeShot, from: 140, dur: 280, in: {kind: 'blinds'}, caption: {plate: 'paper', y: 1470}, finish: {seed: 9, grain: 0.13, ink: 0.08}},
  {comp: CorridorShot, from: 400, dur: 260, in: {kind: 'pillar'}},
];
export const REEL_FRAMES = videoLength(SHOTS);

const WORDS = [
  ...previewWords('Old money never announces itself.', 0.6, 2.5),
  ...previewWords('A Birkin is never simply sold. It is *allocated* — to clients with the right history.', 5.6, 2.5),
  ...previewWords('Access is the *real* currency.', 10.3, 2.5),
];

export const Reel: React.FC = () => <HSVideo shots={SHOTS} words={WORDS} />;
