/**
 * Set: the sunlit corridor. A long cream gallery wall with venetian-blind sunlight, a wainscot,
 * two doorways into obsidian rooms (one ajar on a lamp), museum frames, a console with a bare branch,
 * a pale stone floor in true perspective, and obsidian pillars that pass in the foreground.
 *
 * Layout in world units (x along the corridor); the wall sits at depth WALL_D, the cast at 1.
 */
import React from 'react';
import {project, useCam, Layer, type Cam} from '../camera';
import {poly, v, type V} from '../characters/geom';
import {HS} from '../style';
import {Artwork, BlindPatch, blindBands, Console, Doorway, Motes, Panel, Rect} from './kit';

export const WALL_D = 0.86;
const X0 = -2600, X1 = 7200, TOP = -2300;

/** Doors, art and furniture along the corridor (x positions in world units). */
export const CORRIDOR = {doors: [{x: -1500}, {x: 1180, ajar: true}, {x: 3900}], art: [{x: -400, v: 1 as const}, {x: 2120, v: 0 as const}, {x: 4900, v: 1 as const}], console: 2060, pillars: [-1400, 330, 4300]};

/** Sun patches: where the near windows throw blind light on the wall. */
const PATCHES = [-2200, -200, 2000, 4400];

const sunShift = (frame: number) => (frame * 0.18) % 84;
const PATCH = (px: number, i: number, shift: number) => blindBands(px, 1500, -1650 + (i % 2) * 60, 13, 84, 40, 0.36, shift);

/**
 * The same blind light as it falls on the cast plane (depth 1), aligned on screen with the bands on the
 * wall behind: pass to `<Actor sun>` so a figure walking through the light is striped by it.
 */
export const corridorSunOnCast = (c: Cam, frame: number): V[][] => {
  const k = WALL_D; // wall → cast plane, screen-aligned through the camera
  const m = (p: V) => v(c.x + (p.x - c.x) * k, c.y + (p.y - c.y) * k);
  return PATCHES.flatMap((px, i) => PATCH(px, i, sunShift(frame)).map((q) => q.map(m)));
};

const Wall: React.FC<{frame: number; shut?: number}> = ({frame, shut = 0}) => {
  // the sun creeps: bands slide a few px per second along the light
  const shift = sunShift(frame);
  return (
    <g>
      <Rect x={X0} y={TOP} w={X1 - X0} h={-TOP} fill={HS.wall} />
      {PATCHES.map((px, i) => (
        <BlindPatch key={i} x={px} w={1500} yTop={-1650 + (i % 2) * 60} n={13} gap={84} thick={40} slope={0.36} shift={shift} />
      ))}
      {/* cornice: lit top fillet, deep shadow line under the projection */}
      <Rect x={X0} y={-1900} w={X1 - X0} h={26} fill={HS.cream} />
      <Rect x={X0} y={-1874} w={X1 - X0} h={14} fill={HS.wallDeep} />
      <Rect x={X0} y={-1820} w={X1 - X0} h={6} fill={HS.wallDeep} />
      {/* wainscot: chair rail and recessed panels */}
      <Rect x={X0} y={-452} w={X1 - X0} h={14} fill={HS.cream} />
      <Rect x={X0} y={-438} w={X1 - X0} h={10} fill={HS.wallDeep} />
      {Array.from({length: Math.ceil((X1 - X0) / 420)}, (_, i) => (
        <Panel key={i} x={X0 + 40 + i * 420} y={-380} w={340} h={290} />
      ))}
      <Rect x={X0} y={-62} w={X1 - X0} h={62} fill={HS.wallDeep} />
      <Rect x={X0} y={-62} w={X1 - X0} h={6} fill={HS.cream} />
      {CORRIDOR.art.map((a, i) => (
        <Artwork key={i} id={`cor-art-${i}`} x={a.x} y={a.v ? -1500 : -1420} w={a.v ? 460 : 560} h={a.v ? 640 : 720} variant={a.v} />
      ))}
      <Console x={CORRIDOR.console} />
      {CORRIDOR.doors.map((d, i) => (
        <Doorway key={i} id={`cor-door-${i}`} x={d.x} ajar={d.ajar} shut={d.ajar ? shut : 0} />
      ))}
      {/* sunlight also falls across the dark doorways: a dim echo of the bands on the obsidian */}
      {CORRIDOR.doors.map((d, i) => (
        <g key={i}>
          <clipPath id={`cor-door-sun-${i}`}>
            <path d={poly([v(d.x, -1200), v(d.x + 470, -1200), v(d.x + 470, 0), v(d.x, 0)])} />
          </clipPath>
          {PATCHES.map((px, j) => (
            <BlindPatch key={j} x={px} w={1500} yTop={-1650 + (j % 2) * 60} n={13} gap={84} thick={40} slope={0.36} shift={shift} fill={HS.roomLit} clip={`cor-door-sun-${i}`} />
          ))}
        </g>
      ))}
      {CORRIDOR.doors.map((d, i) => (
        <Motes key={i} frame={frame} x={d.x + 60} w={400} yTop={-1100} h={700} n={7} seed={i + 3} />
      ))}
    </g>
  );
};

/** Floor: drawn in screen space between the wall line and the frame bottom, joints converging in depth. */
const Floor: React.FC<{frame: number}> = ({frame}) => {
  const c = useCam();
  const dBack = WALL_D, dFront = 1.9;
  const P = (x: number, d: number) => project(c, d)(x, 0);
  const quad = (xa: number, xb: number, da: number, db: number, skew = 0) => [P(xa, da), P(xb, da), P(xb + skew * (db - da), db), P(xa + skew * (db - da), db)];
  const shift = (frame * 0.18) % 84;
  return (
    <g>
      <path d={poly(quad(X0, X1, dBack, dFront))} fill={HS.stone} />
      {/* sun on the floor: long blind bars running toward the viewer and left, like the cast shadows */}
      {PATCHES.map((px, i) =>
        Array.from({length: 7}, (_, k) => {
          const x = px + 300 + k * 150 + shift * 1.4;
          return <path key={`${i}-${k}`} d={poly(quad(x, x + 70, dBack, dFront, -2100))} fill={HS.cream} />;
        }),
      )}
      {/* stone joints: rows parallel to the wall, seams converging toward the vanishing point */}
      {[0.93, 1.04, 1.22, 1.5].map((d, i) => (
        <path key={`r${i}`} d={poly([P(X0, d), P(X1, d), P(X1, d + 0.003 * d), P(X0, d + 0.003 * d)])} fill={HS.stoneDeep} />
      ))}
      {Array.from({length: Math.ceil((X1 - X0) / 640)}, (_, i) => {
        const x = X0 + i * 640;
        return <path key={`s${i}`} d={poly([P(x, dBack), P(x + 3, dBack), P(x + 5, dFront), P(x, dFront)])} fill={HS.stoneDeep} />;
      })}
      {/* skirting meets the floor: a hairline of shadow along the wall */}
      <path d={poly(quad(X0, X1, dBack, dBack + 0.006))} fill={HS.wallDeep} />
    </g>
  );
};

/** `shut` closes the ajar door (0 → 1). */
export const CorridorBack: React.FC<{frame: number; shut?: number}> = ({frame, shut}) => (
  <>
    <Layer d={WALL_D}>
      <Wall frame={frame} shut={shut} />
    </Layer>
    <Floor frame={frame} />
  </>
);

/** Foreground: obsidian pillars much nearer the lens (fast parallax wipes) with a lit edge. */
export const CorridorFront: React.FC<{frame: number; d?: number}> = ({d = 2.2}) => (
  <Layer d={d}>
    {CORRIDOR.pillars.map((x, i) => (
      <g key={i}>
        <Rect x={x} y={-3000} w={170} h={4000} fill={HS.obsidian} />
        <Rect x={x + 170 - 16} y={-3000} w={16} h={4000} fill={HS.espresso} />
      </g>
    ))}
  </Layer>
);
