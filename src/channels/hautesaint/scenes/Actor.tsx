/**
 * Places an archetype in a scene at world x on the cast plane (depth 1) with its hard floor shadow.
 *
 * Light on the figure (through a silhouette mask of the figure itself):
 * - `sun`: blind-light polygons (world coords, cast plane) that fall across the figure as it passes;
 * - `backlit`: the figure stands against the light (facing back toward it, or in front of a window):
 *   its visible side drops into shadow and a thin rim of light stays on the edge nearest the source.
 *   A figure turned with `flip` is backlit by default, so a mirrored drawing never shows lit planes on
 *   the side away from the scene's light.
 * `flip` faces the figure left; its shadow is mirrored point-by-point so it still falls with the light.
 */
import React from 'react';
import {Character, characterShadow, type Archetype, type PropState} from '../characters/cast';
import {poly, type V} from '../characters/geom';
import {FloorShadow, type ShadowGroup} from '../characters/parts';
import type {Pose} from '../characters/rig';
import {HS} from '../style';

/** Scene key light: shadows fall toward the viewer and to the left (matches HS-StyleFrame). */
export const SHADOW = {dx: -0.7, dy: 0.3};

const BIG = {maskUnits: 'userSpaceOnUse' as const, x: -100000, y: -100000, width: 200000, height: 200000};

export interface Backlight {
  /** How deep the shadow falls on the visible side (0–1, default 0.62). */
  depth?: number;
  /** Rim width (world units) and which edge faces the light. */
  rim?: number;
  side?: 'left' | 'right';
}

export const Actor: React.FC<{
  a: Archetype;
  id: string;
  x: number;
  pose: Pose;
  st?: PropState;
  flip?: boolean;
  shadow?: {dx: number; dy: number};
  scale?: number;
  sun?: V[][];
  /** Sun stripe strength on the figure (0–1). */
  sunAmt?: number;
  backlit?: boolean | Backlight;
}> = ({a, id, x, pose, st, flip, shadow = SHADOW, scale = 1, sun, sunAmt = 0.17, backlit}) => {
  let groups: ShadowGroup[] = characterShadow(a, pose);
  if (flip) groups = groups.map((g) => ({g: g.g, polys: g.polys.map((p) => p.map((q) => ({x: -q.x, y: q.y})))}));
  const place = `translate(${x} 0) scale(${scale})`;
  const fig = (suffix: string) => (
    <g transform={place}>
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        <Character a={a} id={`${id}${suffix}`} pose={pose} st={st} />
      </g>
    </g>
  );
  const bl: Backlight | null = backlit === true || (backlit === undefined && flip) ? {} : backlit ? backlit : null;
  const needMask = !!bl || (sun && sun.length > 0);
  // the light comes from the right in every scene; a flipped figure's back (its right edge) catches it
  const rim = bl ? (bl.rim ?? 7) * (bl.side === 'left' ? 1 : -1) : 0;
  return (
    <g>
      <g transform={place}>
        <FloorShadow groups={groups} {...shadow} fill={HS.obsidian} />
      </g>
      {fig('')}
      {needMask ? (
        <>
          <defs>
            <filter id={`${id}-white`} filterUnits="userSpaceOnUse" x={-100000} y={-100000} width={200000} height={200000} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
            </filter>
            <filter id={`${id}-ink`} filterUnits="userSpaceOnUse" x={-100000} y={-100000} width={200000} height={200000} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="0 0 0 0 0.055  0 0 0 0 0.055  0 0 0 0 0.051  0 0 0 1 0" />
            </filter>
            <mask id={`${id}-sil`} {...BIG}>
              <g filter={`url(#${id}-white)`}>{fig('-m')}</g>
            </mask>
          </defs>
          {bl ? (
            <g mask={`url(#${id}-sil)`}>
              <g transform={`translate(${rim} 0)`} filter={`url(#${id}-ink)`} opacity={bl.depth ?? 0.62}>
                {fig('-s')}
              </g>
            </g>
          ) : null}
          {sun && sun.length ? (
            <g mask={`url(#${id}-sil)`} fill={HS.cream} opacity={bl ? sunAmt * 0.6 : sunAmt}>
              {sun.map((p, k) => (
                <path key={k} d={poly(p)} />
              ))}
            </g>
          ) : null}
        </>
      ) : null}
    </g>
  );
};
