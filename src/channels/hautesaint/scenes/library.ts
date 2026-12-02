/**
 * Shot library for character videos: every finished scene, with its own caption placement and print
 * finish, so a video's shot list only names shots: `shot('lounge', {dur: 360, from: 140, in: {kind: 'blinds'}})`.
 * Add each new scene here.
 */
import type {CaptionStyle} from '../captions';
import type {ShotDef, Transition} from '../video';
import {BOUTIQUE_SCENE_FRAMES, BoutiqueShot} from './BoutiqueScene';
import {CORRIDOR_SCENE_FRAMES, CorridorShot} from './CorridorScene';
import {LOUNGE_SCENE_FRAMES, LoungeShot} from './LoungeScene';
import {QUAI_SCENE_FRAMES, QuaiShot} from './QuaiScene';

export const SHOT_LIBRARY = {
  /** Sunlit corridor: The Observer walks, stops by the ajar door, looks back, tips his hat to The Gatekeeper. */
  corridor: {comp: CorridorShot, frames: CORRIDOR_SCENE_FRAMES, caption: {} as CaptionStyle, finish: {seed: 5}},
  /** Dark lounge: The Seated Power Figure turns pages; The Patron sips against the window. */
  lounge: {comp: LoungeShot, frames: LOUNGE_SCENE_FRAMES, caption: {plate: 'paper', y: 1470} as CaptionStyle, finish: {seed: 9, grain: 0.12, ink: 0.025}},
  /** Parisian boutique: The Insider walks in to the counter; The Gatekeeper nods. */
  boutique: {comp: BoutiqueShot, frames: BOUTIQUE_SCENE_FRAMES, caption: {} as CaptionStyle, finish: {seed: 6}},
  /** Quai at dusk: The Observer walks against the low sun, stops under a lamp, looks back. */
  quai: {comp: QuaiShot, frames: QUAI_SCENE_FRAMES, caption: {} as CaptionStyle, finish: {seed: 11, grain: 0.12, ink: 0.025}},
};
export type ShotName = keyof typeof SHOT_LIBRARY;

export const shot = (name: ShotName, o: {dur: number; from?: number; in?: Transition; caption?: CaptionStyle}): ShotDef => {
  const L = SHOT_LIBRARY[name];
  return {comp: L.comp, dur: o.dur, from: o.from, in: o.in, caption: {...L.caption, ...o.caption}, finish: L.finish};
};
