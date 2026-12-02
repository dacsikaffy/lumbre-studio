/**
 * HauteSaint 2D camera: a vertical frame looking into a flat-layered set.
 *
 * World units = rig units (a figure is ~950 tall), floor line y = 0, up is −y.
 * Each layer sits at a depth d (1 = the cast's plane, < 1 further back, > 1 foreground) and is drawn at
 * zoom·d around the camera point, so a sideways track gives true parallax and the floor between the wall
 * (d < 1) and the cast opens up naturally below the horizon (cam.y = eye height).
 */
import React, {createContext, useContext} from 'react';
import {easeInOut, easeSine, lerp} from './characters/motion';

export interface Cam {
  /** World point at the centre of the frame (at depth 1). */
  x: number;
  y: number;
  /** Screen pixels per world unit at depth 1. */
  zoom: number;
}

const W = 1080, H = 1920;
const Ctx = createContext<Cam>({x: 0, y: -700, zoom: 1});

export const useCam = () => useContext(Ctx);

/** World → screen at depth d. */
export const project = (c: Cam, d: number) => (x: number, y: number) => ({x: W / 2 + (x - c.x) * c.zoom * d, y: H / 2 + (y - c.y) * c.zoom * d});

export const Stage: React.FC<{cam: Cam; bg: string; children: React.ReactNode}> = ({cam, bg, children}) => (
  <Ctx.Provider value={cam}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, background: bg}}>
      {children}
    </svg>
  </Ctx.Provider>
);

/** Everything inside is drawn in world units at depth d. */
export const Layer: React.FC<{d: number; children: React.ReactNode}> = ({d, children}) => {
  const c = useCam();
  return <g transform={`translate(${W / 2} ${H / 2}) scale(${c.zoom * d}) translate(${-c.x} ${-c.y})`}>{children}</g>;
};

/* ───────────── moves ───────────── */

export type Move = {f0: number; f1: number; from: Cam; to: Cam; ease?: (t: number) => number};

/** Camera at `frame` from a list of moves (holds between and after them). */
export const camAt = (moves: Move[], frame: number): Cam => {
  let c = moves[0].from;
  for (const m of moves) {
    if (frame < m.f0) break;
    const t = Math.min(1, (frame - m.f0) / (m.f1 - m.f0));
    const e = (m.ease ?? easeInOut)(t);
    c = {x: lerp(m.from.x, m.to.x, e), y: lerp(m.from.y, m.to.y, e), zoom: m.from.zoom * Math.pow(m.to.zoom / m.from.zoom, e)};
  }
  return c;
};

/**
 * Operator drift: a slow, barely perceptible float (sub-pixel to a few px) so even a locked-off frame
 * breathes like a camera on a head rather than a still image.
 */
export const drift = (c: Cam, frame: number, amt = 1): Cam => ({
  x: c.x + 5 * amt * Math.sin(frame / 151) + 2 * amt * Math.sin(frame / 67),
  y: c.y + 3 * amt * Math.sin(frame / 173 + 1.3),
  zoom: c.zoom * (1 + 0.004 * amt * easeSine(0.5 + 0.5 * Math.sin(frame / 211))),
});

/** A follow-cam that trails a subject with weight (critically damped feel, no overshoot). */
export const follow = (target: (f: number) => number, frame: number, lagFrames = 36): number => {
  // average of the target over the trailing window, weighted toward the present
  let s = 0, w = 0;
  for (let i = 0; i <= lagFrames; i += 3) {
    const wt = 1 - i / (lagFrames + 3);
    s += target(frame - i) * wt;
    w += wt;
  }
  return s / w;
};
