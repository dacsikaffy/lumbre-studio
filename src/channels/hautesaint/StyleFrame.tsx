/**
 * HS-StyleFrame (1080×1920 still): sunlit corridor, diagonal blind light on the cream wall,
 * an obsidian doorway, The Observer mid-stride with his hard floor shadow.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PaperGrain} from './CastLineup';
import {Character, OBSERVER, characterShadow} from './characters/cast';
import {poly, v} from './characters/geom';
import {FloorShadow} from './characters/parts';
import type {Pose} from './characters/rig';
import {HS} from './style';

export const STRIDE: Pose = {...OBSERVER.pose, lean: 4, legL: {a: -16, b: 12, z: -4, foot: 18}, legR: {a: 18, b: -6, z: 10, fl: 0.9}, armL: {a: 10, b: 6}};

const Blinds: React.FC<{x: number; y: number; w: number; n: number; gap: number; thick: number; slope: number}> = ({x, y, w, n, gap, thick, slope}) => (
  <g fill={HS.cream}>
    {Array.from({length: n}, (_, i) => {
      const y0 = y + i * gap;
      return <path key={i} d={poly([v(x, y0), v(x + w, y0 - w * slope), v(x + w, y0 - w * slope + thick), v(x, y0 + thick)])} />;
    })}
  </g>
);

export const StyleFrame: React.FC = () => {
  const W = 1080, H = 1920, floorY = 1380, ground = 1700, scale = 1.45;
  return (
    <AbsoluteFill style={{background: HS.ivory}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect width={W} height={floorY} fill={HS.ivory} />
        <Blinds x={0} y={700} w={1080} n={10} gap={64} thick={30} slope={0.42} />
        <path d={poly([v(800, 420), v(W, 420), v(W, floorY), v(800, floorY)])} fill={HS.obsidian} />
        <path d={poly([v(850, 540), v(W, 540), v(W, floorY), v(850, floorY)])} fill={HS.espresso} />
        <rect y={floorY} width={W} height={H - floorY} fill={HS.cream} />
        <g transform={`translate(430 ${ground}) scale(${scale})`}>
          <FloorShadow groups={characterShadow(OBSERVER, STRIDE)} dx={-0.7} dy={0.3} />
          <Character a={OBSERVER} id="sf" pose={STRIDE} />
        </g>
      </svg>
      <PaperGrain seed={5} />
    </AbsoluteFill>
  );
};
