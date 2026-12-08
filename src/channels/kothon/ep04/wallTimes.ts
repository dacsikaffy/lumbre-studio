/** FILE 004 wall preview: the anchor words and the narration stretches (no React, so the mix script can load it). */
import {finder} from './words';

const f = finder(36);
export const T = {
  understand: f('and to ^understand why'),
  wall: f('five other files on this ^wall'),
  office: f("^it's a small office"),
  lamp: f('a ^lamp'),
  six: f('a cork board with ^six cards'),
  pinned: f('six cards ^pinned'),
  men: f('^six men the mossad'),
  war: f('after the ^war'),
  captured: f('one they ^captured'),
  killed: f('one they ^killed'),
  found: f('one they never ^found'),
  twice: f('one they ^tried twice'),
  hired: f('one they ^hired'),
  walk: f('let ^walk away'),
  start: f('^start with the one'),
  famous: f('made the mossad ^famous'),
  bus: f('^he takes the same bus'),
};
const g = finder(280);
export const U = {
  onwall: g('^on your wall'),
  card1: g('^card 1 gets'),
  captured: g('^captured. if you'),
  rest: g('if you want the ^rest'),
  subscribe: g('the moment to ^subscribe'),
  because: g('^because five years later'),
  write: g('sits down to ^write'),
  letter: g('a friendly ^letter'),
  next: g("^the mossad didn't arrest"),
};

/** narration stretches played back to back: [from, to) narration seconds */
export const WALL_SEGS: [number, number][] = [
  [T.understand - 0.25, T.bus - 0.12],
  [U.onwall - 0.45, U.next - 0.08],
];
const GAP = 0.35; // black between the stretches
export const segStart = (i: number) => WALL_SEGS.slice(0, i).reduce((a, [x, y]) => a + (y - x) + GAP, 0);
export const WALL_PREVIEW_SEC = segStart(WALL_SEGS.length) - GAP + 0.3;

/** For the mix script: video time of a narration time in the preview (null if not in a stretch). */
export const previewTime = (nt: number) => {
  for (let i = 0; i < WALL_SEGS.length; i++) {
    const [a, b] = WALL_SEGS[i];
    if (nt >= a && nt <= b) return segStart(i) + (nt - a);
  }
  return null;
};
export const WALL_TIMES = {T, U};
