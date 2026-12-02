/**
 * HS-Scene-Boutique (10 s): past the glass door's frame, The Insider walks into a sunlit Parisian boutique
 * and stops at the counter; The Gatekeeper, behind it, greets her with a slow nod.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift, follow, type Cam} from '../camera';
import {Captions, previewWords} from '../captions';
import {GATEKEEPER, INSIDER} from '../characters/cast';
import {nod} from '../characters/gestures';
import {breathe, easeInOut, keys, poseAt, walkPath, walkPose, type WalkOpts} from '../characters/motion';
import {PaperFinish} from '../finish';
import {BOUTIQUE_WALL_D, BoutiqueBack, BoutiqueCounter, BoutiqueFront, boutiqueSunOnCast} from '../sets/Boutique';
import {HS} from '../style';
import {Actor} from './Actor';

export const BOUTIQUE_SCENE_FRAMES = 600;
const WALK: WalkOpts = {stride: 260, holdArms: ['L'], swing: 11};
const PATH = walkPath(BOUTIQUE_SCENE_FRAMES, 300, [250, 330], {stride: 260});
const GK_X = 1470, GK_D = 0.95;

export const BoutiqueShot: React.FC = () => {
  const frame = useCurrentFrame();
  const ins0 = useMemo(() => keys(INSIDER.build, [{f: 0, pose: INSIDER.pose}])[0].pose, []);
  const gkNod = useMemo(() => nod(GATEKEEPER, PATH.stop + 30, GATEKEEPER.pose, 8), []);
  const ip = walkPose(INSIDER.build, INSIDER.pose, PATH, frame, WALK, (f) => breathe(ins0, f, 60, 0.9, 0.8));
  const gp = breathe(poseAt(gkNod, frame), frame, 60, 2.4);
  const target = (f: number) => {
    const x = PATH.x[Math.max(0, Math.min(PATH.x.length - 1, f))];
    const t2 = easeInOut((f - PATH.stop + 40) / 200);
    return x + 220 + (1180 - (x + 220)) * t2;
  };
  const t2 = easeInOut((frame - PATH.stop + 40) / 200);
  const cam: Cam = drift({x: follow(target, frame, 48), y: -680 + 20 * t2, zoom: 0.98 - 0.12 * t2}, frame);
  const sun = boutiqueSunOnCast(cam, frame);
  // staff stand behind the counter, on its own depth: their sun is mapped to that plane
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <Stage cam={cam} bg={HS.cream}>
        <BoutiqueBack frame={frame} />
        <Layer d={GK_D}>
          <Actor a={GATEKEEPER} id="gk" x={GK_X} pose={gp} flip />
        </Layer>
        <BoutiqueCounter />
        <Layer d={1}>
          <Actor a={INSIDER} id="ins" x={PATH.x[Math.min(frame, PATH.x.length - 1)]} pose={ip} sun={sun} />
        </Layer>
        <BoutiqueFront />
      </Stage>
    </AbsoluteFill>
  );
};

const CAPTION_PREVIEW = previewWords('In Paris, the bag is never on the shelf. It is *waiting* — for a name.', 0.8, 2.5);

export const BoutiqueScene: React.FC = () => (
  <AbsoluteFill>
    <BoutiqueShot />
    <Captions words={CAPTION_PREVIEW} />
    <PaperFinish seed={6} />
  </AbsoluteFill>
);

export {BOUTIQUE_WALL_D};
