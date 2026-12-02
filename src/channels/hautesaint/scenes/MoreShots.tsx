/**
 * More character-video shots:
 * - FurnaceShot: boxes ride the conveyor into the furnace; The Patron watches, backlit by the fire.
 * - DoorShutShot: The Observer walks toward the door left ajar; it swings shut before he reaches it.
 * - VitrineShot: no one; the camera glides past the lit niches, one bag in each.
 * - WaitingShot: The Insider seated in a boutique armchair, perfectly still, while the light crawls across the wall.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift, follow, type Cam} from '../camera';
import {ArmchairBack, ArmchairFront, armchairShadow, INSIDER, OBSERVER, PATRON} from '../characters/cast';
import {breathe, clamp01, easeInOut, keys, sitStand, toFK, walkPath, walkPose, type WalkOpts} from '../characters/motion';
import {FloorShadow} from '../characters/parts';
import {BoutiqueBack, boutiqueSunOnCast} from '../sets/Boutique';
import {CorridorBack, CorridorFront, corridorSunOnCast} from '../sets/Corridor';
import {FurnaceBack} from '../sets/Furnace';
import {HS} from '../style';
import {Actor, SHADOW} from './Actor';

/* ───────────── the furnace ───────────── */

export const FurnaceShot: React.FC = () => {
  const frame = useCurrentFrame();
  // composed: arms at his sides, hands empty, chin a touch down toward the fire
  const pat = useMemo(() => keys(PATRON.build, [{f: 0, pose: {...PATRON.pose, head: 6, armL: {a: -5, b: 6, k: 1}, armR: {a: 3, b: 8, k: 1}}}])[0].pose, []);
  const p = easeInOut(frame / 480);
  const cam: Cam = drift({x: 330 + 60 * p, y: -700 + 30 * p, zoom: 0.86 * (1 + 0.14 * p)}, frame);
  return (
    <AbsoluteFill style={{background: HS.obsidian}}>
      <Stage cam={cam} bg={HS.obsidian}>
        <FurnaceBack frame={frame} />
        <Layer d={1}>
          <Actor a={PATRON} id="pat-f" x={-80} pose={breathe(pat, frame, 60, 0.4, 0.7)} st={{emptyHands: 1}} backlit={{depth: 0.62, rim: 7, side: 'right'}} />
        </Layer>
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────────── the door that shuts ───────────── */

const WALK: WalkOpts = {stride: 300, holdArms: ['R'], swing: 12};
const DOOR_PATH = walkPath(600, 380, [150, 230], {stride: 300});

export const DoorShutShot: React.FC = () => {
  const frame = useCurrentFrame();
  const base = useMemo(() => toFK(OBSERVER.build, OBSERVER.pose), []);
  const pose = walkPose(OBSERVER.build, OBSERVER.pose, DOOR_PATH, frame, WALK, (f) => breathe({...base, head: (base.head ?? 0) + 3}, f, 60, 0.5, 0.8));
  // the door closes as he slows, a beat before he would have reached it
  const shut = easeInOut(clamp01((frame - 120) / 70));
  const x = DOOR_PATH.x[Math.min(frame, DOOR_PATH.x.length - 1)];
  const target = (f: number) => DOOR_PATH.x[Math.max(0, Math.min(DOOR_PATH.x.length - 1, f))] + 330;
  const cam: Cam = drift({x: follow(target, frame, 40), y: -700, zoom: 1.08 + 0.06 * easeInOut(frame / 420)}, frame);
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <Stage cam={cam} bg={HS.cream}>
        <CorridorBack frame={frame} shut={shut} />
        <Layer d={1}>
          <Actor a={OBSERVER} id="obs-d" x={x} pose={pose} sun={corridorSunOnCast(cam, frame)} />
        </Layer>
        <CorridorFront frame={frame} />
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────────── the vitrine track ───────────── */

export const VitrineShot: React.FC = () => {
  const frame = useCurrentFrame();
  const p = easeInOut(frame / 420);
  const cam: Cam = drift({x: -700 + 900 * p, y: -1180, zoom: 1.75}, frame, 0.5);
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <Stage cam={cam} bg={HS.cream}>
        <BoutiqueBack frame={frame} />
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────────── the waiting salon ───────────── */

const CHAIR_X = -260;

export const WaitingShot: React.FC = () => {
  const frame = useCurrentFrame();
  const base = useMemo(() => toFK(INSIDER.build, INSIDER.pose), []);
  // seated from the first frame: legs together, gloved hands with the bag on the lap
  const {pose} = useMemo(() => sitStand(INSIDER.build, base, 1, {back: 170, seatedLean: -5, seatedHead: 2, seatedArms: {armL: base.armL, armR: {a: 8, b: 62, k: 0.78}}}), [base]);
  // time passing: the blind light crawls across the wall far faster than life
  const lightFrame = frame * 7;
  const p = easeInOut(frame / 480);
  const cam: Cam = drift({x: CHAIR_X + 140 - 40 * p, y: -760, zoom: 1.1 * (1 + 0.1 * p)}, frame, 0.6);
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <Stage cam={cam} bg={HS.cream}>
        <BoutiqueBack frame={lightFrame} />
        <Layer d={1}>
          <g transform={`translate(${CHAIR_X} 0)`}>
            <FloorShadow groups={armchairShadow()} {...SHADOW} />
            <ArmchairBack id="wait-ch" />
          </g>
          <Actor a={INSIDER} id="ins-w" x={CHAIR_X} pose={breathe(pose, frame, 60, 1.1, 0.5)} sun={boutiqueSunOnCast(cam, lightFrame)} />
          <g transform={`translate(${CHAIR_X} 0)`}>
            <ArmchairFront id="wait-ch" />
          </g>
        </Layer>
      </Stage>
    </AbsoluteFill>
  );
};
