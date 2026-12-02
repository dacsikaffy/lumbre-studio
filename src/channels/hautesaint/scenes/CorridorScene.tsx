/**
 * HS-Scene-Corridor (11 s): The Observer walks the sunlit corridor, the camera trailing him with
 * weight while an obsidian pillar wipes through the foreground. He stops by the door left ajar,
 * looks back the way he came, then tips his hat to The Gatekeeper, who answers with a nod.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift, follow, type Cam} from '../camera';
import {GATEKEEPER, OBSERVER} from '../characters/cast';
import {glanceBack, hatTip, nod, REST, track} from '../characters/gestures';
import {breathe, easeInOut, keys, lerpPose, poseAt, stateAt, toFK, walk, type WalkOpts} from '../characters/motion';
import {PaperFinish} from '../finish';
import {CorridorBack, CorridorFront, corridorSunOnCast} from '../sets/Corridor';
import {Captions, previewWords} from '../captions';
import {HS} from '../style';
import {Actor} from './Actor';

export const CORRIDOR_SCENE_FRAMES = 660;

/** Placeholder line until the narration exists (evenly paced, not Whisper). */
const CAPTION_PREVIEW = previewWords('Old money never announces itself. It is *recognised* — quietly, by the people who already belong.', 0.9, 2.5);

const WALK: WalkOpts = {stride: 300, holdArms: ['R'], swing: 12};
const V0 = (300 * 0.46) / 60; // units per frame (0.46 cycles/s: a slow, measured stride)
const START_X = 300;
const DECEL = [250, 330]; // ease to a stop
const SETTLE = 40; // blend from the last step into the standing pose

/** Walk speed at frame f (constant, then easing out to zero). */
const speed = (f: number) => (f < DECEL[0] ? V0 : f >= DECEL[1] ? 0 : V0 * (1 - easeInOut((f - DECEL[0]) / (DECEL[1] - DECEL[0]))));
/** Position and gait phase, integrated so feet stay planted while slowing (stride shortens with speed). */
const integ = (() => {
  const xs: number[] = [], ph: number[] = [], st: number[] = [];
  let x = START_X, p = 0.12;
  for (let f = 0; f <= CORRIDOR_SCENE_FRAMES; f++) {
    const s = speed(f);
    const stride = 300 * (0.55 + 0.45 * (s / V0));
    xs.push(x);
    ph.push(p);
    st.push(stride);
    x += s;
    p += s / stride;
  }
  return {xs, ph, st};
})();

/** The shot itself (set, cast, camera): no captions or print finish, so a video can sequence it. */
export const CorridorShot: React.FC = () => {
  const frame = useCurrentFrame();
  const stopF = DECEL[1];
  const obsBase = useMemo(() => toFK(OBSERVER.build, OBSERVER.pose), []);
  const gkPose = useMemo(() => ({...GATEKEEPER.pose}), []);
  const obsTrack = useMemo(() => track(glanceBack(OBSERVER, stopF + SETTLE + 10, OBSERVER.pose, 66), hatTip(stopF + SETTLE + 200)), [stopF]);
  const gkTrack = useMemo(() => nod(GATEKEEPER, stopF + SETTLE + 252, GATEKEEPER.pose, 7), [stopF]);
  const gkFK = useMemo(() => keys(GATEKEEPER.build, [{f: 0, pose: gkPose}])[0].pose, [gkPose]);

  // ── The Observer
  const fi = Math.min(frame, CORRIDOR_SCENE_FRAMES);
  const ox = integ.xs[fi];
  let pose;
  if (frame < stopF) {
    pose = walk(OBSERVER.build, OBSERVER.pose, integ.ph[fi], {...WALK, stride: integ.st[fi]});
  } else if (frame < stopF + SETTLE) {
    const last = walk(OBSERVER.build, OBSERVER.pose, integ.ph[stopF], {...WALK, stride: integ.st[stopF]});
    pose = lerpPose(toFK(OBSERVER.build, last), obsBase, easeInOut((frame - stopF) / SETTLE));
  } else {
    pose = breathe(poseAt(obsTrack, frame), frame, 60, 0.4, 0.8);
  }
  const ost = frame >= stopF + SETTLE ? stateAt(obsTrack, frame) : REST;

  // ── The Gatekeeper, at the far door, facing the corridor
  const gx = 1840;
  const gpose = breathe(frame < gkTrack[0].f ? gkFK : poseAt(gkTrack, frame), frame, 60, 2.1);

  // ── camera: wide, then trails the walk with weight and settles into a two-shot
  // trails the walk, then eases over to a two-shot (Observer by the door, Gatekeeper beyond it)
  const twoShot = (f: number) => easeInOut((f - stopF + 30) / 210);
  const target = (f: number) => {
    const x = integ.xs[Math.max(0, Math.min(CORRIDOR_SCENE_FRAMES, f))];
    return x + 230 + (1440 - (x + 230)) * twoShot(f);
  };
  const t2 = twoShot(frame);
  // once the two-shot lands, a slow push in on the exchange
  const p3 = easeInOut((frame - (stopF + 230)) / 300);
  const cam: Cam = drift({x: follow(target, frame, 48) - 60 * p3, y: -660 + 30 * t2 - 60 * p3, zoom: (1.02 - 0.16 * t2) * (1 + 0.12 * p3)}, frame);

  const sun = corridorSunOnCast(cam, frame);
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <Stage cam={cam} bg={HS.cream}>
        <CorridorBack frame={frame} />
        <Layer d={1}>
          <Actor a={GATEKEEPER} id="gk" x={gx} pose={gpose} flip sun={sun} />
          <Actor a={OBSERVER} id="obs" x={ox} pose={pose} st={ost} sun={sun} />
        </Layer>
        <CorridorFront frame={frame} />
      </Stage>
    </AbsoluteFill>
  );
};

/** Standalone preview: the shot with placeholder captions and the print finish. */
export const CorridorScene: React.FC = () => (
  <AbsoluteFill>
    <CorridorShot />
    <Captions words={CAPTION_PREVIEW} />
    <PaperFinish seed={5} />
  </AbsoluteFill>
);
