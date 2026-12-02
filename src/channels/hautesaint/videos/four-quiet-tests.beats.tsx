/**
 * Episode #2 "Four quiet tests": shot plan, rule markers and headline, anchored to the script's words
 * (guiones/hautesaint/four-quiet-tests.txt). Built to docs/hautesaint/EPISODE_RULES.md:
 * characters in tension on frame 0, a bold headline, the loop opened by 0:03, numbered rules, proof after 0:20.
 */
import {SHOT_LIBRARY} from '../scenes/library';
import {WaitingShot} from '../scenes/MoreShots';
import {DiningShot, SilenceShot, StandoffCloseShot, StandoffShot} from '../scenes/StatusShots';
import type {Beat, Marker} from '../video';

const L = SHOT_LIBRARY;
const DARK = {plate: 'paper' as const};
const darkFinish = {seed: 9, grain: 0.12, ink: 0.02};

/** Frame-0 headline (all of it visible at once) and how many spoken words it stands in for. */
export const HEADLINE = 'OLD MONEY READS YOU IN 10 SECONDS';
export const HOOK_WORDS = 7; // "Old money reads you in ten seconds."

export const MARKERS: Marker[] = [
  {at: 'One', numeral: 'I', name: 'THE SILENCE'},
  {at: 'Two', numeral: 'II', name: 'THE PRICE'},
  {at: 'Three', numeral: 'III', name: 'THE WAITER'},
  {at: 'Four', numeral: 'IV', name: 'THE EFFORT'},
];
/** The last marker holds until the DM line. */
export const MARKERS_END = 'Which';

export const BEATS: Beat[] = [
  // 00:00 two men reading each other: the paper already lowering, the Observer mid-stride into the room
  {at: 'Old', make: () => ({comp: StandoffShot, caption: DARK, finish: darkFinish})},
  // I. the silence: one man perfectly still, the other's fingers tapping
  {at: 'One', make: () => ({comp: SilenceShot, caption: DARK, finish: darkFinish})},
  // II. the price: across the boutique counter
  {at: 'Two', make: () => ({comp: L.boutique.comp, from: 330, finish: L.boutique.finish})},
  // III. the waiter: the same courtesy for the man with the tray
  {at: 'Three', make: () => ({comp: DiningShot, caption: DARK, finish: darkFinish})},
  // IV. the effort: unhurried through the blind light
  {at: 'Four', make: () => ({comp: L.corridor.comp, from: 150, finish: L.corridor.finish})},
  // proof (after 0:20): counter-signalling, at dusk
  {at: 'Economists', make: () => ({comp: L.quai.comp, from: 120, finish: L.quai.finish, in: {kind: 'blinds'}})},
  // the DM line over composure itself: she simply waits
  {at: 'Which', make: () => ({comp: WaitingShot, finish: {seed: 6}})},
  // payoff and bookend: the paper goes back up, then the signature
  {at: 'Old', make: () => ({comp: StandoffCloseShot, caption: DARK, finish: darkFinish})},
];
