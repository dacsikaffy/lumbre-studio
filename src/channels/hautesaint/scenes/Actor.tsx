/**
 * Places an archetype in a scene at world x on the cast plane (depth 1) with its hard floor shadow.
 * `flip` faces the figure left; its shadow is mirrored point-by-point so it still falls with the
 * scene's light (one shadow direction per scene, STYLE_GUIDE §3).
 */
import React from 'react';
import {Character, characterShadow, type Archetype, type PropState} from '../characters/cast';
import {FloorShadow, type ShadowGroup} from '../characters/parts';
import type {Pose} from '../characters/rig';
import {HS} from '../style';

/** Scene key light: shadows fall toward the viewer and to the left (matches HS-StyleFrame). */
export const SHADOW = {dx: -0.7, dy: 0.3};

export const Actor: React.FC<{a: Archetype; id: string; x: number; pose: Pose; st?: PropState; flip?: boolean; shadow?: {dx: number; dy: number}; scale?: number}> = ({a, id, x, pose, st, flip, shadow = SHADOW, scale = 1}) => {
  let groups: ShadowGroup[] = characterShadow(a, pose);
  if (flip) groups = groups.map((g) => ({g: g.g, polys: g.polys.map((p) => p.map((q) => ({x: -q.x, y: q.y})))}));
  return (
    <g transform={`translate(${x} 0) scale(${scale})`}>
      <FloorShadow groups={groups} {...shadow} fill={HS.obsidian} />
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        <Character a={a} id={id} pose={pose} st={st} />
      </g>
    </g>
  );
};
