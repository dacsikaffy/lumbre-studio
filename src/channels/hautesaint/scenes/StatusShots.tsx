/**
 * Character-led shots for status-psychology episodes (Episode rules: people in tension from frame 0).
 * - StandoffShot: the dark lounge. The Seated Power Figure is already lowering his paper as The Observer walks in
 *   from the window side and stops: two men reading each other. `raise` plays the bookend (the paper goes back up).
 * - SilenceShot: two armchairs facing across a side table. One man perfectly still; the other's fingers tapping.
 * - DiningShot: candlelit dinner. The Gatekeeper serves; the seated Observer gives him the same courtesy as anyone.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift, type Cam} from '../camera';
import {ArmchairBack, ArmchairFront, armchairShadow, GATEKEEPER, OBSERVER, SEATED} from '../characters/cast';
import {hatTip, nod, paperLower, REST} from '../characters/gestures';
import {breathe, easeInOut, fidget, keys, poseAt, sitStand, stateAt, toFK, walkPath, walkPose, type WalkOpts} from '../characters/motion';
import {FloorShadow} from '../characters/parts';
import {DiningBack, DiningChair, DiningTable, TABLE_D} from '../sets/Dining';
import {LoungeBack, LoungeFront, SideTable} from '../sets/Lounge';
import {HS} from '../style';
import {Actor, SHADOW} from './Actor';

const WALK: WalkOpts = {stride: 300, holdArms: ['R'], swing: 11};

/* ───────────── the standoff ───────────── */

const STAND_PATH = walkPath(900, 0, [40, 120], {stride: 300, phase0: 0.4});
const OBS_IN = 840; // where he enters from (world x); he walks toward the seated man (leftwards, mirrored)

export const StandoffShot: React.FC<{raise?: boolean}> = ({raise}) => {
  const frame = useCurrentFrame();
  // the paper is already coming down on frame 0 (or, for the bookend, already down and about to go back up)
  const paper = useMemo(() => (raise ? paperLower(-90, SEATED.pose, 40) : paperLower(-22)), [raise]);
  const obsBase = useMemo(() => toFK(OBSERVER.build, OBSERVER.pose), []);
  const sp = breathe(poseAt(paper, frame), frame, 60, 1.1, 0.5);
  const sst = stateAt(paper, frame);
  const f = raise ? 900 : frame;
  const op = walkPose(OBSERVER.build, OBSERVER.pose, STAND_PATH, f, WALK, (g) => breathe({...obsBase, head: (obsBase.head ?? 0) + 2}, g, 60, 0.3, 0.6));
  const ox = OBS_IN - STAND_PATH.x[Math.min(f, STAND_PATH.x.length - 1)];
  const p = easeInOut(frame / 420);
  const cam: Cam = drift({x: 380 - 40 * p, y: -700 + 20 * p, zoom: 0.92 * (1 + 0.12 * p)}, frame);
  return (
    <AbsoluteFill style={{background: HS.espresso}}>
      <Stage cam={cam} bg={HS.espresso}>
        <LoungeBack frame={frame} />
        <Layer d={1}>
          <g transform="translate(-300 0)">
            <SideTable x={0} />
          </g>
          <Actor a={SEATED} id="sp-st" x={20} pose={sp} st={sst} />
          <Actor a={OBSERVER} id="obs-st" x={ox} pose={op} flip />
        </Layer>
        <LoungeFront x={-120} />
      </Stage>
    </AbsoluteFill>
  );
};
export const StandoffCloseShot: React.FC = () => <StandoffShot raise />;

/* ───────────── the silence ───────────── */

const OBS_CHAIR = 640;

export const SilenceShot: React.FC = () => {
  const frame = useCurrentFrame();
  const obsBase = useMemo(() => toFK(OBSERVER.build, OBSERVER.pose), []);
  const seatedObs = useMemo(() => sitStand(OBSERVER.build, obsBase, 1, {back: 170, seatedLean: -4, seatedHead: 4, seatedArms: {armL: {a: 6, b: 66, k: 0.78}, armR: obsBase.armR as never}}).pose, [obsBase]);
  const still = useMemo(() => keys(SEATED.build, [{f: 0, pose: {...SEATED.pose, head: (SEATED.pose.head ?? 0) - 8, armL: {toT: [156, SEATED.build.torso - 302], bend: -1, k: 0.78}, armR: {toT: [104, SEATED.build.torso - 300], bend: -1, k: 0.86}}}])[0].pose, []);
  // one man perfectly still (barely breathing); the other's fingers tap in bursts
  const sp = breathe(still, frame, 60, 0.2, 0.25);
  const op = fidget(breathe(seatedObs, frame, 60, 0.9, 0.7), frame, 'armL', 1.2);
  const p = easeInOut(frame / 420);
  const cam: Cam = drift({x: 300 + 30 * p, y: -680, zoom: 0.92 * (1 + 0.12 * p)}, frame);
  return (
    <AbsoluteFill style={{background: HS.espresso}}>
      <Stage cam={cam} bg={HS.espresso}>
        <LoungeBack frame={frame} />
        <Layer d={1}>
          <g transform={`translate(${OBS_CHAIR} 0) scale(-1 1)`}>
            <FloorShadow groups={armchairShadow()} {...SHADOW} />
            <ArmchairBack id="sil-ch" />
          </g>
          <g transform="translate(320 0)">
            <SideTable x={0} />
          </g>
          <Actor a={SEATED} id="sp-si" x={-60} pose={sp} st={{...REST, paperDrop: 1}} />
          <Actor a={OBSERVER} id="obs-si" x={OBS_CHAIR} pose={op} flip />
          <g transform={`translate(${OBS_CHAIR} 0) scale(-1 1)`}>
            <ArmchairFront id="sil-ch" />
          </g>
        </Layer>
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────────── the dinner ───────────── */

const DIN_OBS = -170, DIN_GK = 470;

export const DiningShot: React.FC = () => {
  const frame = useCurrentFrame();
  const obsBase = useMemo(() => toFK(OBSERVER.build, OBSERVER.pose), []);
  const seated = useMemo(() => sitStand(OBSERVER.build, obsBase, 1, {back: 170, seatedLean: 2, seatedHead: 3, seatedArms: {armL: {a: 34, b: 58, k: 0.8}, armR: {a: 30, b: 62, k: 0.8}}}).pose, [obsBase]);
  // the waiter arrives with the tray; the diner looks up and tips his hat: the same courtesy he'd give anyone
  const tip = useMemo(() => hatTip(70, seated), [seated]);
  const gkNod = useMemo(() => nod(GATEKEEPER, 150, GATEKEEPER.pose, 7), []);
  const op = breathe(frame < 70 ? seated : poseAt(tip, frame), frame, 60, 0.4, 0.6);
  const ost = frame < 70 ? REST : stateAt(tip, frame);
  const gp = breathe(poseAt(gkNod, frame), frame, 60, 2.2);
  const p = easeInOut(frame / 420);
  const cam: Cam = drift({x: 150 + 30 * p, y: -800, zoom: 1.12 * (1 + 0.1 * p)}, frame);
  return (
    <AbsoluteFill style={{background: HS.espresso}}>
      <Stage cam={cam} bg={HS.espresso}>
        <DiningBack frame={frame} />
        <Layer d={0.95}>
          <DiningChair x={DIN_OBS} />
          <Actor a={OBSERVER} id="obs-dn" x={DIN_OBS} pose={op} st={ost} />
          <Actor a={GATEKEEPER} id="gk-dn" x={DIN_GK} pose={gp} flip backlit={{depth: 0.35, rim: 5, side: 'left'}} />
        </Layer>
        <DiningTable frame={frame} />
      </Stage>
    </AbsoluteFill>
  );
};

export {TABLE_D};
