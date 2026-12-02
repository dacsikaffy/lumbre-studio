/** Dev: The Observer sits down in a lounge armchair, holds, and stands up again (planted feet both ways). */
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift} from '../camera';
import {ArmchairBack, ArmchairFront, armchairShadow, OBSERVER} from '../characters/cast';
import {breathe, sitStand, toFK} from '../characters/motion';
import {FloorShadow} from '../characters/parts';
import {PaperFinish} from '../finish';
import {Actor, SHADOW} from '../scenes/Actor';
import {CorridorBack} from '../sets/Corridor';
import {HS} from '../style';

export const SIT_FRAMES = 600;
const X = 2240, BACK = 180;

export const SitTest: React.FC = () => {
  const frame = useCurrentFrame();
  const base = useMemo(() => toFK(OBSERVER.build, OBSERVER.pose), []);
  // 0–40 stand, 40–200 sit down, 200–380 seated, 380–540 stand up, then hold
  const t = frame < 40 ? 0 : frame < 200 ? (frame - 40) / 160 : frame < 380 ? 1 : frame < 540 ? 1 - (frame - 380) / 160 : 0;
  // the free (far) arm comes to rest on the lap; the pocket hand stays in the pocket
  const {pose, dx} = sitStand(OBSERVER.build, base, t, {back: BACK, seatedLean: -7, seatedHead: 4, seatedArms: {armL: {a: 6, b: 66, k: 0.78}, armR: base.armR}});
  const p = breathe(pose, frame, 60, 0.7, 0.8);
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <Stage cam={drift({x: 2150, y: -640, zoom: 1.0}, frame)} bg={HS.cream}>
        <CorridorBack frame={frame} />
        <Layer d={1}>
          <g transform={`translate(${X - BACK} 0)`}>
            <FloorShadow groups={armchairShadow()} {...SHADOW} />
            <ArmchairBack id="ch" />
          </g>
          <Actor a={OBSERVER} id="obs" x={X + dx} pose={p} />
          <g transform={`translate(${X - BACK} 0)`}>
            <ArmchairFront id="ch" />
          </g>
        </Layer>
      </Stage>
      <PaperFinish seed={5} />
    </AbsoluteFill>
  );
};
