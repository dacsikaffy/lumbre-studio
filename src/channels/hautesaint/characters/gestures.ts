/**
 * HauteSaint gesture clips: keyframe lists (pose + prop state) a scene drops onto its timeline.
 * Every clip starts and ends on the archetype's base pose, so clips chain and blend into walks.
 * Timings are in frames at 60 fps and deliberately slow (STYLE_GUIDE §5).
 */
import {headXf} from './parts';
import {GATEKEEPER, OBSERVER, PATRON, SEATED, PAPER_DROP, type Archetype, type PropState} from './cast';
import {add, dot, sub, v, type V} from './geom';
import {easeInOut, easeOut, keys, type Key} from './motion';
import {solve, type Pose, type Rig} from './rig';

export type Clip = Key<Required<PropState>>[];
export const REST: Required<PropState> = {hatLift: 0, hatTip: 0, turn: 0, cupTilt: 0, page: 0, emptyHands: 0, paperDrop: 0};

/** World point → torso-frame [x across, h above the pelvis] (for IK arm targets). */
export const worldToT = (R: Rig, p: V): [number, number] => {
  const d = sub(p, R.Pc);
  return [dot(d, R.r), dot(d, R.u)];
};

const k = (f: number, pose: Pose, st: Partial<PropState> = {}, ease?: (t: number) => number) => ({f, pose, st: {...REST, ...st}, ease});

/** A clip whose keys are all resolved to FK, offset to start at `at`. */
const clip = (a: Archetype, at: number, K: Clip): Clip => keys(a.build, K.map((x) => ({...x, f: x.f + at})));

/* ───────────── The Patron: a sip of espresso (~3.6 s) ───────────── */

export const sip = (at = 0, base: Pose = PATRON.pose): Clip => {
  const R = solve(PATRON.build, base);
  const lips = headXf(R, [[38, 26]])[0];
  // cup rim just under the lips; the pinch hand sits 28 px past the cup centre
  const cc = add(lips, v(24, 14));
  const C = add(cc, v(28, 4));
  const up: Pose = {...base, head: (base.head ?? 0) - 6, armL: {toT: worldToT(R, C), bend: -1, k: 0.84}};
  const drink: Pose = {...up, head: (base.head ?? 0) - 10};
  return clip(PATRON, at, [
    k(0, base),
    k(54, up),
    k(84, drink, {cupTilt: 24}),
    k(130, drink, {cupTilt: 24}),
    k(160, up, {cupTilt: 0}),
    k(216, base, {}, easeOut),
  ]);
};

/* ───────────── The Observer: hat tip (~2.8 s) ───────────── */

export const hatTip = (at = 0, base: Pose = OBSERVER.pose): Clip => {
  const R = solve(OBSERVER.build, base);
  const brim = headXf(R, [[58, -22]])[0];
  const reach: Pose = {...base, armL: {toT: worldToT(R, add(brim, v(-6, 30))), bend: -1}};
  const nod: Pose = {...reach, head: (base.head ?? 0) + 7};
  return clip(OBSERVER, at, [
    k(0, base),
    k(40, reach),
    k(62, nod, {hatLift: 9, hatTip: 9}),
    k(92, nod, {hatLift: 9, hatTip: 9}),
    k(112, reach, {hatLift: 0, hatTip: 0}),
    k(166, base, {}, easeOut),
  ]);
};

/* ───────────── The Seated Power Figure: turn the page (~2.3 s) ───────────── */

export const pageTurn = (at = 0, base: Pose = SEATED.pose): Clip => {
  const t = SEATED.build.torso;
  // the far hand rises over the top edge to take the leaf at its outer corner, carries it across, settles back
  const take: Pose = {...base, head: (base.head ?? 0) + 2, armR: {toT: [100, t - 40], bend: -1, k: 0.86}};
  const carry: Pose = {...base, head: (base.head ?? 0) + 4, armR: {toT: [146, t - 58], bend: -1, k: 0.86}};
  return clip(SEATED, at, [
    k(0, base),
    k(34, take),
    k(78, carry, {page: 1}, easeInOut),
    k(116, base, {page: 1}),
    k(150, base, {page: 1}),
  ]);
};

/* ───────────── The Seated Power Figure: lowers the paper, looks up (and raises it again) ───────────── */

/** The paper comes down to the lap and his head lifts toward whoever came in; `hold` frames later it goes back up. */
export const paperLower = (at = 0, base: Pose = SEATED.pose, hold = 9999, start = 0): Clip => {
  const t = SEATED.build.torso;
  const lowered: Pose = {
    ...base,
    head: (base.head ?? 0) - 12,
    lean: (base.lean ?? 0) - 1,
    armL: {toT: [156, t - 152 - PAPER_DROP], bend: -1, k: 0.78},
    armR: {toT: [104, t - 150 - PAPER_DROP], bend: -1, k: 0.86},
  };
  const K: Clip = [k(0, base, {paperDrop: start}), k(70, lowered, {paperDrop: 1})];
  if (hold < 9999) K.push(k(70 + hold, lowered, {paperDrop: 1}), k(140 + hold, base, {paperDrop: 0}));
  return clip(SEATED, at, K);
};

/* ───────────── anyone: look back over the shoulder (~2.5 s, the flip itself ~0.25 s) ───────────── */

export const glanceBack = (a: Archetype, at = 0, base: Pose = a.pose, hold = 70): Clip =>
  clip(a, at, [
    k(0, base),
    k(10, {...base, head: (base.head ?? 0) - 3}),
    k(26, {...base, head: (base.head ?? 0) + 4}, {turn: 1}),
    k(26 + hold, {...base, head: (base.head ?? 0) + 4}, {turn: 1}),
    k(42 + hold, {...base, head: (base.head ?? 0) - 2}, {turn: 0}),
    k(80 + hold, base, {}, easeOut),
  ]);

/* ───────────── anyone: a slow acknowledging nod (~1.5 s) ───────────── */

export const nod = (a: Archetype, at = 0, base: Pose = a.pose, depth = 8): Clip =>
  clip(a, at, [k(0, base), k(30, {...base, head: (base.head ?? 0) + depth, lean: (base.lean ?? 0) + 1.2}), k(48, {...base, head: (base.head ?? 0) + depth}), k(90, base, {}, easeOut)]);

/** Chain clips (and holds) into one track; later clips take over from their first key. */
export const track = (...clips: Clip[]): Clip => clips.flat().sort((x, y) => x.f - y.f);

export {GATEKEEPER};
