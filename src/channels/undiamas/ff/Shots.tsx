/**
 * FIRST FRAME 3D shots: Leo in the udm-studio set. Each shot is a camera path plus Leo's acting; his mouth follows
 * the narration envelope (global time = local shot time + `offset`), so lip movement lands on the real voice.
 * Camera rule (shared engine): characters are flat cut-outs, so never closer than ~1.2 m; tighten with the lens.
 */
import React from 'react';
import {Stage3D, type Actor3D, type Grade3D} from '../../../world3d/Stage3D';
import type {FilmSpec} from '../../../world3d/film';
import {CamPath, E, type CamState} from '../../../world3d/camera';
import {SETS, shadowsOf, type SetDef} from '../../../world3d/sets';
import type {V3} from '../../../world3d/core';
import {STUDIO} from '../sets/Studio';
import '../characters/VinylPerson';
import narration from '../../../data/narration/ff-one-second.json';
import type {Perf} from './motion';

const ENV = (narration as {envelopeDb: number[]}).envelopeDb;
/** Mouth open amount from the voice envelope (looks ±2 frames around so it doesn't flicker on consonants). */
export const talkAt = (gt: number) => {
  const f = Math.round(gt * 60);
  let m = -90;
  for (let i = f - 2; i <= f + 2; i++) m = Math.max(m, ENV[i] ?? -90);
  return m > -34 ? Math.min(1, 0.55 + (m + 34) / 30) : 0;
};

export type Rig = Actor3D['rig'];
export const leoRig = (extra: Partial<Rig> = {}): Rig => ({role: 'male', rigStyle: 'udm-vinyl', face: {expr: 'smug'}, ...extra});

export const LeoStage: React.FC<{
  path: CamPath;
  /** Set id (default the studio). Variant must be one of that set's variants. */
  set?: 'udm-studio' | 'udm-street' | 'udm-apartment' | 'udm-guru-stage';
  variant?: string;
  /** Override the set node (a set with time-driven props, e.g. the guru stage's falling AUTO). */
  setNode?: React.ReactNode;
  /** Global start (s) of this shot, to read the narration envelope. */
  offset: number;
  cast: (t: number, talk: number, perf?: Perf) => Actor3D[];
  grade?: Grade3D;
  bloom?: boolean;
  /** Smooth performance from the narration (motion v2, `makePerformance`). Without it: «One second» behaviour. */
  perf?: (gt: number) => Perf;
  /** Opt-in film look (visual upgrade, Dec 2026). */
  film?: FilmSpec;
}> = ({path, set = 'udm-studio', variant, setNode, offset, cast, grade, bloom = true, perf, film}) => {
  const def = SETS[set] as SetDef;
  const v = variant ?? def.variants[0];
  const L = def.look(v);
  return (
    <Stage3D
      path={path}
      set={setNode ?? def.node(v)}
      fog={L.fog}
      light={L.light}
      grade={{...L.grade, ...grade}}
      shadows={shadowsOf(L)}
      bloom={bloom ? L.bloom : false}
      film={film}
      cast={(t) => (perf ? cast(t, perf(t + offset).talk, perf(t + offset)) : cast(t, talkAt(t + offset)))}
    />
  );
};

/* ───────────── named framings ───────────── */
export const FRONT = STUDIO.front;
/** Head height of a 1.75 m Leo (feet → crown), aim point for close-ups. */
export const HEAD_Y = 1.5;

/** The OLD first frame: dark, wide, high, Leo tiny by the window, nothing moving. */
export const BAD_CAM: CamState = {pos: [2.25, 2.35, 2.1], target: [-1.2, 0.85, -1.9], fov: 62, focus: 1.2, aperture: 9};
export const BAD_GRADE: Grade3D = {brightness: 0.55, saturation: 0.55, contrast: 0.9, vignette: 0.75, wash: '#1A2240', washOpacity: 0.25};
export const badCast = (): Actor3D[] => [{at: STUDIO.window, height: 1.75, facing: [-1, 0, -0.2], rig: leoRig({face: {expr: 'neutral'}, lively: 0.4})}];

/** Face close-up framing (the NEW first frame). Distance ≈ 1.45 m, long lens. */
export const faceCam = (side = 1, fov = 30, dy = 0): CamState => ({pos: [FRONT[0] + 0.32 * side, HEAD_Y - 0.02 + dy, FRONT[2] + 1.45], target: [FRONT[0], HEAD_Y - 0.06 + dy, FRONT[2]], fov, aperture: 0});

/** Static camera path (CamPath needs at least one segment). */
export const still = (c: CamState, dur = 1) => new CamPath(c, 0).hold(dur, {drift: [0, 0, 0]});
export {CamPath, E};
export type {V3, CamState};
