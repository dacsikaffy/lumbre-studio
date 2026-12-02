/** Dev still: one walk cycle in 8 phases for each standing archetype (checks gait, feet and coat). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CAST, Character, characterShadow} from '../characters/cast';
import {walk} from '../characters/motion';
import {FloorShadow} from '../characters/parts';
import {HS} from '../style';

const ROWS = [0, 1, 2];
const OPTS = [{holdArms: ['R' as const]}, {holdArms: ['L' as const], stride: 260}, {holdArms: ['L' as const, 'R' as const], stride: 260}];

export const WalkSheet: React.FC = () => (
  <AbsoluteFill style={{background: HS.cream}}>
    <svg width={1920} height={2160} viewBox="0 0 1920 2160">
      {ROWS.map((r) => {
        const a = CAST[r];
        return Array.from({length: 8}, (_, i) => {
          const pose = walk(a.build, a.pose, i / 8, OPTS[r]);
          return (
            <g key={`${r}-${i}`} transform={`translate(${130 + i * 235} ${680 + r * 720}) scale(0.62)`}>
              <FloorShadow groups={characterShadow(a, pose)} dx={-0.4} dy={-0.2} />
              <Character a={a} id={`w${r}-${i}`} pose={pose} />
            </g>
          );
        });
      })}
    </svg>
  </AbsoluteFill>
);
