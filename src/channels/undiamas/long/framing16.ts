/**
 * FIRST FRAME long-form (16:9) framings for Leo in `udm-studio`.
 * Same camera rules as the Shorts (characters are flat cut-outs: never closer than ~1.2 m, tighten with the lens),
 * but composed for 1920×1080: Leo sits on a third, the skyline window or the monitors fill the other side.
 *   frameX > 0 → Leo appears right of centre (the camera looks a little to his left), < 0 → left of centre.
 */
import type {CamState} from '../../../world3d/camera';
import type {V3} from '../../../world3d/core';
import {STUDIO} from '../sets/Studio';

export const FRONT: V3 = STUDIO.front;
export const HEAD_Y = 1.5;

/**
 * A talking-head framing. `dist` metres from Leo, camera `side` (−1 left … +1 right of his facing axis),
 * `fov` vertical degrees, `frameX` where he sits horizontally (−0.35…0.35 of the frame width), `y` aim height.
 */
export const leoCam = (o: {dist?: number; side?: number; fov?: number; frameX?: number; y?: number; up?: number; at?: V3} = {}): CamState => {
  const at = o.at ?? FRONT;
  const dist = o.dist ?? 1.6;
  const side = o.side ?? 0.3;
  const fov = o.fov ?? 32;
  const y = o.y ?? HEAD_Y - 0.08;
  const pos: V3 = [at[0] + side * dist * 0.45, y + (o.up ?? 0.02), at[2] + dist];
  // horizontal half-width of the view at Leo's distance; shift the aim so he lands on frameX
  const half = Math.tan(((fov / 2) * Math.PI) / 180) * dist * (16 / 9);
  const shift = -(o.frameX ?? 0) * 2 * half;
  // aim point moved along the camera's right vector (≈ x axis for a near-frontal camera)
  const dx = at[0] - pos[0];
  const dz = at[2] - pos[2];
  const len = Math.hypot(dx, dz) || 1;
  const rx = -dz / len;
  const rz = dx / len;
  return {pos, target: [at[0] + rx * shift, y, at[2] + rz * shift], fov, aperture: 0};
};
