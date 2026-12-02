/**
 * HS-Scene-Quai (10 s): dusk on a Paris quai. The Observer walks along the parapet against the low sun,
 * the parked saloon sliding past in the foreground; he stops under a lamp and looks back.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift, follow, type Cam} from '../camera';
import {Captions, previewWords} from '../captions';
import {OBSERVER} from '../characters/cast';
import {glanceBack, REST} from '../characters/gestures';
import {breathe, easeInOut, poseAt, stateAt, walkPath, walkPose, type WalkOpts} from '../characters/motion';
import {PaperFinish} from '../finish';
import {QuaiBack, QuaiCar} from '../sets/Quai';
import {HS} from '../style';
import {Actor} from './Actor';

export const QUAI_SCENE_FRAMES = 600;
const WALK: WalkOpts = {stride: 300, holdArms: ['R'], swing: 12};
const PATH = walkPath(QUAI_SCENE_FRAMES, 980, [280, 360], {stride: 300});

export const QuaiShot: React.FC = () => {
  const frame = useCurrentFrame();
  const look = useMemo(() => glanceBack(OBSERVER, PATH.stop + 50, OBSERVER.pose, 90), []);
  const pose = walkPose(OBSERVER.build, OBSERVER.pose, PATH, frame, WALK, (f) => breathe(poseAt(look, f), f, 60, 0.3, 0.8));
  const st = frame >= PATH.stop + 40 ? stateAt(look, frame) : REST;
  const target = (f: number) => PATH.x[Math.max(0, Math.min(PATH.x.length - 1, f))] + 140;
  const p = easeInOut((frame - PATH.stop) / 240);
  // pulled back so the lamp head and his hat sit well below the caption band
  const cam: Cam = drift({x: follow(target, frame, 54), y: -700 - 20 * p, zoom: 0.76 * (1 + 0.08 * p)}, frame);
  return (
    <AbsoluteFill style={{background: HS.espresso}}>
      <Stage cam={cam} bg={HS.espresso}>
        <QuaiBack frame={frame} />
        <Layer d={1}>
          <Actor a={OBSERVER} id="obs" x={PATH.x[Math.min(frame, PATH.x.length - 1)]} pose={pose} st={st} backlit={{depth: 0.55, rim: 6, side: 'right'}} />
        </Layer>
        <QuaiCar />
      </Stage>
    </AbsoluteFill>
  );
};

const CAPTION_PREVIEW = previewWords('Real wealth walks home. It has *nothing* left to prove.', 0.8, 2.4);

export const QuaiScene: React.FC = () => (
  <AbsoluteFill>
    <QuaiShot />
    <Captions words={CAPTION_PREVIEW} />
    <PaperFinish seed={11} grain={0.13} ink={0.07} />
  </AbsoluteFill>
);
