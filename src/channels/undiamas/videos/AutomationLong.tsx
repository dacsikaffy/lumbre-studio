/**
 * FIRST FRAME · long-form #1 «YouTube Automation Doesn't Work (What Actually Does)» (16:9, 1920×1080, 60 fps).
 * Narration: public/undiamas/ff-automation.mp3 (tightened, 240.12 s = 14408 frames). Words: src/data/narration/ff-automation.json.
 * Script: guiones/undiamas/automation-doesnt-work.en.txt.
 *
 * The video practises what it teaches: frame 0 is Leo's face with the camera moving and an event at 0.3 s; nothing sits
 * still for 2 s (graphics sit on a LIVE defocused studio and push); three OPEN LOOPS are opened in the cold open / CH2
 * and paid off in front of the viewer (tracker top-right); three full-frame impacts only (70 % · ×14 · the twist).
 * Leo motion v2 (smooth talk, lip sync, nods, hand accents, `poseAt`). Sound: long/automationCues.ts (repetition-audited).
 *
 * Chapters: cold open 0–18.25 · 01 the pitch –39.79 · 02 dropshipping –77.83 · 03 where AI failed me –132.61 ·
 * 04 what actually works –199.91 · 05 the part nobody tells you –225.55 · close (dawn) –240.12.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Actor3D, Grade3D} from '../../../world3d/Stage3D';
import {poseAt, type PoseKey} from '../../../characters/poses';
import narration from '../../../data/narration/ff-automation.json';
import {C, SANS, eBack, eOut, eOutExpo, k, life} from '../ff/kit';
import type {Word} from '../ff/Captions';
import {LoopTracker, type Loop} from '../ff/BeatsDT';
import {BAD_CAM, BAD_GRADE, CamPath, E, LeoStage, badCast, leoRig, type CamState} from '../ff/Shots';
import {makePerformance, type Perf} from '../ff/motion';
import {STUDIO} from '../sets/Studio';
import {FRONT, HEAD_Y, leoCam} from '../long/framing16';
import {Backdrop, CaptionFloor, Captions16, Chapter16, FrameCounter16, Push} from '../long/kit16';
import {
  AiBox,
  AllOfIt,
  AutomationTitle,
  Brand,
  Callout16,
  Cliff16,
  CloseTriple,
  Doorstep,
  DraftCut,
  Heartbeat16,
  MakeJudge,
  Pitch,
  PromiseType,
  PromptCut,
  Route,
  SameSame,
  SameStores,
  SameTools,
  Selling,
  SeventyType,
  SkillCard,
  SkipButton,
  Slots,
  Stamp,
  StoryChain,
  Subscribe,
  TextCompare16,
  TheCraft,
  TruckReveal,
  TwoVideos16,
  Waveform,
  WhichFrame,
  WithWithout,
  WorthMore,
} from '../long/Beats16';
import {CUES} from '../long/automationCues';

const FPS = 60;
export const AUTOMATION_FRAMES = 14408;
const END = AUTOMATION_FRAMES / FPS;
const WORDS = (narration as {words: Word[]}).words;
const ENV = (narration as {envelopeDb: number[]}).envelopeDb;

/** Words Leo hits with his hand (global s, stressed syllable). */
const ACCENTS = [
  0.51, 2.16, 6.67, 9.03, 10.53, 13.13, 14.43, 17.71, 28.45, 30.05, 32.02, 33.27, 37.49, 38.79, 47.57, 48.71, 69.03, 74.71, 76.71, 78.81, 80.73, 95.06, 111.05,
  112.27, 133.67, 134.75, 136.85, 149.45, 151.71, 152.83, 168.13, 170.21, 179.55, 181.57, 190.21, 192.77, 196.61, 198.29, 200.89, 202.35, 223.65, 224.95,
  226.37, 227.54, 229.79, 232.21, 233.17, 237.22, 238.77,
];
const PERF = makePerformance(ENV, ACCENTS);

/* ───────────── Leo ───────────── */
type Rig = Actor3D['rig'];
const leo = (rig: Partial<Rig> & {face?: Rig['face']}, p?: Perf, extra: Partial<Actor3D> = {}, g = 1): Actor3D => ({
  at: FRONT,
  height: 1.75,
  facing: [0.35, 0, 2],
  ...extra,
  rig: leoRig({
    ...rig,
    gesture: (p?.gesture ?? 0) * g,
    nod: p?.nod ?? 0,
    face: {expr: 'smug', ...rig.face, talk: p?.talk ?? 0, mouth: p?.mouth ?? 0},
  }),
});
const poses = (t: number, keys: PoseKey[]) => poseAt(t, keys) as Rig['pose'];
const DESK = {at: [0, 0, -0.75] as [number, number, number], facing: [0.6, 0, 2] as [number, number, number]};
const WINDOW = {at: STUDIO.window, facing: [0.4, 0, 1] as [number, number, number]};
const WINDOW_CAM: CamState = {pos: [0.9, 1.35, 1.6], target: [-1.6, 1.3, -1.6], fov: 46, aperture: 0};
const DESK_CAM: CamState = {pos: [0.7, 1.3, 1.0], target: [-0.2, 1.15, -1.2], fov: 44, aperture: 0};
const mv = (a: CamState, dur: number, b: Partial<CamState>, ease = E.inOut, hh = 0.35) => new CamPath(a, hh).move(dur, b, ease);

const OPEN_GRADE: Grade3D = {brightness: 1.5, vignette: 0.18, contrast: 1.04};
const DARK: Grade3D = {brightness: 0.78, vignette: 0.85, saturation: 0.85};
const WARM: Grade3D = {wash: '#D9A93A', washOpacity: 0.13, brightness: 1.08};

type Shot = {from: number; to: number; variant?: 'night' | 'dawn'; grade?: Grade3D; path: (d: number) => CamPath; cast: (t: number, p: Perf | undefined, d: number) => Actor3D[]; bad?: boolean};

const SHOTS: Shot[] = [
  /* L1 · "I let AI make my videos. All of it." — eyes off to the side, snap to the lens at 0.3 s, punch-in at 0.75 s */
  {
    from: 0,
    to: 2.92,
    grade: OPEN_GRADE,
    path: (d) =>
      new CamPath(leoCam({dist: 1.66, side: 0.75, fov: 34, frameX: 0.2, y: HEAD_Y - 0.05}), 0.35)
        .move(0.75, leoCam({dist: 1.52, side: 0.45, fov: 31.5, frameX: 0.2, y: HEAD_Y - 0.05}), E.out)
        .cut(leoCam({dist: 1.48, side: 0.12, fov: 27.5, frameX: 0.17, y: HEAD_Y - 0.04}))
        .move(d - 0.75, {fov: 25.5}, E.inOut),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'leanIn'},
            {at: 1.4, pose: 'idle', dur: 0.7},
          ]),
          face: {expr: [{at: 0, expr: 'doubt'}, {at: 0.3, expr: 'smug'}, {at: 2.1, expr: 'doubt'}], gaze: t < 0.3 ? [-0.65, 0.12] : [0.03, 0], blink: t > 0.7},
        },
        p,
        {},
        0.6,
      ),
    ],
  },
  /* L2 · "…and the first one lost 70 % … in one second." Leo right, the number left */
  {
    from: 5.34,
    to: 10.12,
    path: (d) => mv(leoCam({dist: 1.72, side: 0.8, fov: 33, frameX: 0.23}), d, leoCam({dist: 1.56, side: 0.5, fov: 29.5, frameX: 0.23})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 1.0, pose: 'slump', dur: 0.6},
            {at: 3.9, pose: 'idle', dur: 0.6},
          ]),
          face: {expr: [{at: 0, expr: 'smug'}, {at: 0.75, expr: 'worried'}, {at: 4.1, expr: 'smug'}]},
        },
        p,
        {facing: [0.5, 0, 2]},
        0.6,
      ),
    ],
  },
  /* L3 · "So let me save you some time. YouTube automation doesn't work," Leo left, the title right */
  {
    from: 10.12,
    to: 14.18,
    path: (d) => mv(leoCam({dist: 1.72, side: -0.6, fov: 34, frameX: -0.22}), d, leoCam({dist: 1.56, side: -0.35, fov: 31, frameX: -0.22})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.2, pose: 'beckon', dur: 0.45},
            {at: 1.3, pose: 'idle', dur: 0.5},
            {at: 2.6, pose: 'armsCrossed', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 0.5, expr: 'smug'}, {at: 2.95, expr: 'doubt'}]},
        },
        p,
        {facing: [0.15, 0, 2]},
        t < 2.6 ? 0.6 : 0,
      ),
    ],
  },
  /* L4 · "but something does, and it's the exact part you were trying to skip." centred, slow push */
  {
    from: 14.18,
    to: 18.25,
    path: (d) => mv(leoCam({dist: 1.52, side: 0.12, fov: 32, frameX: -0.14, y: HEAD_Y - 0.07}), d, leoCam({dist: 1.46, side: -0.04, fov: 28, frameX: -0.14, y: HEAD_Y - 0.06}), E.inOut, 0.3),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'armsCrossed'},
            {at: 0.2, pose: 'idle', dur: 0.5},
            {at: 1.7, pose: 'leanIn', dur: 0.8},
          ]),
          face: {expr: [{at: 0, expr: 'smug'}, {at: 0.3, expr: 'smile'}, {at: 1.9, expr: 'determined'}, {at: 3.4, expr: 'smug'}]},
        },
        p,
        {},
        t < 0.6 ? 0 : 0.55,
      ),
    ],
  },
  /* L5 · "And look, I get why it sells. It promises…" wide, the whole penthouse */
  {
    from: 26.9,
    to: 30.0,
    path: (d) => mv(leoCam({dist: 3.25, side: -0.85, fov: 44, frameX: 0.12, y: 1.15}), d, leoCam({dist: 2.95, side: -0.6, fov: 41, frameX: 0.12, y: 1.18})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.5, pose: 'shrug', dur: 0.45},
            {at: 1.4, pose: 'idle', dur: 0.5},
            {at: 2.15, pose: 'offer', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'smug'}, {at: 0.6, expr: 'smile'}, {at: 2.0, expr: 'determined'}]},
        },
        p,
        {facing: [0.45, 0, 2]},
        0.5,
      ),
    ],
  },
  /* L6 · "…the one thing everybody wants. Results without the boring part." Leo right, the words left */
  {
    from: 30.0,
    to: 34.0,
    path: (d) => mv(leoCam({dist: 1.58, side: 0.5, fov: 30, frameX: 0.21}), d, leoCam({dist: 1.5, side: 0.32, fov: 27, frameX: 0.21})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'offer'},
            {at: 0.7, pose: 'idle', dur: 0.6},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 1.9, expr: 'smug'}, {at: 3.25, expr: 'doubt'}]},
        },
        p,
        {},
        0.7,
      ),
    ],
  },
  /* L7 · "And I know, because I bought the truck first." medium, a shrug and a grin */
  {
    from: 37.14,
    to: 39.79,
    path: (d) => mv(leoCam({dist: 2.45, side: 0.65, fov: 38, frameX: 0.2, y: 1.25}), d, leoCam({dist: 2.2, side: 0.45, fov: 35, frameX: 0.2, y: 1.28})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 1.05, pose: 'shrug', dur: 0.45},
            {at: 2.05, pose: 'idle', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'doubt'}, {at: 1.5, expr: 'smile'}]},
        },
        p,
        {facing: [0.5, 0, 2]},
        0.4,
      ),
    ],
  },
  /* L8 · "But the people who made it work weren't good at shipping." Leo left, pointing on "work" */
  {
    from: 46.49,
    to: 49.33,
    path: (d) => mv(leoCam({dist: 2.05, side: -0.65, fov: 36, frameX: -0.2, y: 1.35}), d, leoCam({dist: 1.9, side: -0.45, fov: 33, frameX: -0.2, y: 1.36})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.75, pose: 'point', dur: 0.4},
            {at: 1.8, pose: 'idle', dur: 0.6},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 2.1, expr: 'smug'}]},
        },
        p,
        {facing: [0.15, 0, 2]},
        t > 0.7 && t < 1.9 ? 0.2 : 0.6,
      ),
    ],
  },
  /* L9 · "AI is the same thing. It's fulfillment." at the desk, the monitors glowing */
  {
    from: 66.63,
    to: 69.55,
    path: (d) => mv(DESK_CAM, d, {pos: [0.55, 1.28, 0.85], fov: 40}),
    cast: (_t, p) => [leo({sit: 1, face: {expr: [{at: 0, expr: 'determined'}, {at: 2.2, expr: 'smug'}]}}, p, DESK, 0.45)],
  },
  /* L10 · "I learned that three times, and the third one hurt the most." Leo left, three slots right */
  {
    from: 73.91,
    to: 77.83,
    path: (d) => mv(leoCam({dist: 1.62, side: -0.5, fov: 34, frameX: -0.21}), d, leoCam({dist: 1.5, side: -0.28, fov: 29.5, frameX: -0.21})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.55, pose: 'beckon', dur: 0.4},
            {at: 1.6, pose: 'idle', dur: 0.5},
            {at: 2.7, pose: 'slump', dur: 0.6},
          ]),
          face: {expr: [{at: 0, expr: 'smug'}, {at: 1.8, expr: 'determined'}, {at: 2.75, expr: 'worried'}]},
        },
        p,
        {facing: [0.15, 0, 2]},
        0.55,
      ),
    ],
  },
  /* L11 · "One. The opening. AI gave me a beautiful first shot." desk, three-quarter from the right */
  {
    from: 77.83,
    to: 81.96,
    path: (d) => mv({pos: [0.95, 1.4, 0.7], target: [-0.8, 1.2, -1.15], fov: 40, aperture: 0}, d, {pos: [0.8, 1.36, 0.55], target: [-0.7, 1.2, -1.15], fov: 36}),
    cast: (_t, p) => [leo({sit: 1, face: {expr: [{at: 0, expr: 'determined'}, {at: 2.7, expr: 'smile'}]}}, p, DESK, 0.45)],
  },
  /* the OLD frame: dark, wide, tiny, slow (the camera crawls) */
  {
    from: 81.96,
    to: 87.12,
    bad: true,
    grade: BAD_GRADE,
    path: (d) => new CamPath(BAD_CAM, 0).hold(d, {drift: [0.06, 0, -0.04]}),
    cast: () => badCast(),
  },
  /* L12 · "Two. The text." */
  {
    from: 95.06,
    to: 96.64,
    path: (d) => mv(leoCam({dist: 1.55, side: 0.65, fov: 30, frameX: 0.21}), d, leoCam({dist: 1.5, side: 0.5, fov: 27, frameX: 0.21})),
    cast: (t, p) => [leo({pose: poses(t, [{at: 0, pose: 'idle'}, {at: 0.05, pose: 'beckon', dur: 0.4}]), face: {expr: 'determined'}}, p, {}, 0.5)],
  },
  /* L13 · "And three. The one that hurt." tight, the smile goes */
  {
    from: 110.71,
    to: 112.9,
    path: (d) => mv(leoCam({dist: 1.5, side: -0.3, fov: 31, frameX: -0.22}), d, leoCam({dist: 1.46, side: -0.15, fov: 27.5, frameX: -0.22})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 1.3, pose: 'slump', dur: 0.6},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 1.25, expr: 'worried'}]},
        },
        p,
        {facing: [0.2, 0, 2]},
        0.4,
      ),
    ],
  },
  /* L14 · "So what actually works? Three skills, and none of them is prompting." at the window, the city behind */
  {
    from: 132.61,
    to: 137.85,
    path: (d) => mv(WINDOW_CAM, d, {pos: [0.62, 1.38, 1.22], fov: 40}),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 2.0, pose: 'offer', dur: 0.5},
            {at: 3.3, pose: 'idle', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 1.2, expr: 'smug'}, {at: 4.2, expr: 'doubt'}]},
        },
        p,
        WINDOW,
        0.6,
      ),
    ],
  },
  /* L15a · "That's it. That's the whole engine." medium, hands on hips */
  {
    from: 148.19,
    to: 151.0,
    path: (d) => mv(leoCam({dist: 2.35, side: -0.75, fov: 38, frameX: -0.18, y: 1.3}), d, leoCam({dist: 2.15, side: -0.55, fov: 35, frameX: -0.18, y: 1.32})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.2, pose: 'handsHips', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'smug'}, {at: 0.8, expr: 'smile'}]},
        },
        p,
        {facing: [0.2, 0, 2]},
        0,
      ),
    ],
  },
  /* L15b · "A video isn't information. It's a promise you keep, over and over." Leo left, the words right */
  {
    from: 151.0,
    to: 155.41,
    path: (d) => mv(leoCam({dist: 1.62, side: -0.55, fov: 33, frameX: -0.23}), d, leoCam({dist: 1.52, side: -0.3, fov: 29, frameX: -0.23})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'handsHips'},
            {at: 0.35, pose: 'idle', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 1.9, expr: 'smug'}]},
        },
        p,
        {facing: [0.15, 0, 2]},
        t < 0.6 ? 0 : 0.65,
      ),
    ],
  },
  /* L16 · "This is the one nobody wants to learn, because it means deleting things you like." arms crossed, wry */
  {
    from: 167.21,
    to: 171.69,
    path: (d) => mv(leoCam({dist: 1.6, side: 0.62, fov: 31, frameX: 0.19}), d, leoCam({dist: 1.5, side: 0.4, fov: 27.5, frameX: 0.19})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.2, pose: 'armsCrossed', dur: 0.5},
            {at: 2.05, pose: 'idle', dur: 0.55},
          ]),
          face: {expr: [{at: 0, expr: 'smug'}, {at: 2.95, expr: 'doubt'}, {at: 3.9, expr: 'smile'}]},
        },
        p,
        {facing: [0.5, 0, 2]},
        t < 2.1 ? 0 : 0.6,
      ),
    ],
  },
  /* L17 · "And here's how I use AI for that, because it's actually great at it." desk, push into the monitors */
  {
    from: 178.6,
    to: 182.44,
    path: (d) =>
      new CamPath({pos: [0.6, 1.3, 0.95], target: [0, 1.12, -0.75], fov: 42, aperture: 0}, 0.3)
        .move(d - 0.75, {pos: [0.42, 1.3, 0.62], fov: 36}, E.out)
        .move(0.75, {target: [-1.2, 1.25, -2.1], fov: 33}, E.whip),
    cast: (_t, p) => [leo({sit: 1, face: {expr: [{at: 0, expr: 'smug'}, {at: 2.6, expr: 'smile'}]}}, p, DESK, 0.45)],
  },
  /* L18 · "Notice what I'm doing there. I'm not asking it to make the video." extreme close, one brow up */
  {
    from: 190.21,
    to: 193.31,
    path: (d) => mv(leoCam({dist: 1.46, side: 0.25, fov: 32, frameX: 0.06, y: HEAD_Y - 0.06}), d, leoCam({dist: 1.43, side: 0.18, fov: 28.5, frameX: 0.06, y: HEAD_Y - 0.05}), E.out, 0.25),
    cast: (_t, p) => [leo({face: {expr: [{at: 0, expr: 'doubt'}, {at: 1.5, expr: 'smug'}], gaze: [0, 0]}}, p, {}, 0.25)],
  },
  /* L19 · "And I can only use the answer because I know what good looks like." medium, finger to the temple */
  {
    from: 196.09,
    to: 199.91,
    path: (d) => mv(leoCam({dist: 2.2, side: -0.75, fov: 37, frameX: -0.18, y: 1.32}), d, leoCam({dist: 2.0, side: -0.45, fov: 34, frameX: -0.18, y: 1.34})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.3, pose: 'think', dur: 0.55},
            {at: 2.15, pose: 'idle', dur: 0.55},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 2.2, expr: 'smug'}]},
        },
        p,
        {facing: [0.2, 0, 2]},
        t < 2.2 ? 0 : 0.6,
      ),
    ],
  },
  /* L20 · "And that's the part nobody selling automation will tell you." the room darkens, he leans in */
  {
    from: 199.91,
    to: 203.04,
    grade: DARK,
    path: (d) => mv(leoCam({dist: 1.62, side: 0.55, fov: 34, frameX: 0.0}), d, leoCam({dist: 1.42, side: 0.1, fov: 23.5, frameX: 0.0}), E.inOut, 0.25),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.15, pose: 'leanIn', dur: 0.7},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 1.6, expr: 'smug'}], gaze: t < 0.9 ? [-0.4, 0.05] : [0, 0]},
        },
        p,
        {},
        0.45,
      ),
    ],
  },
  /* L21 · "So the only thing left that's actually yours is the craft." warm light, hand on his chest */
  {
    from: 221.49,
    to: 225.55,
    grade: WARM,
    path: (d) => mv(leoCam({dist: 1.62, side: 0.6, fov: 32, frameX: 0.22}), d, leoCam({dist: 1.5, side: 0.35, fov: 27.5, frameX: 0.22})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 1.6, pose: 'handHeart', dur: 0.5},
            {at: 3.4, pose: 'idle', dur: 0.6},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 3.3, expr: 'smile'}]},
        },
        p,
        {},
        t > 1.5 && t < 3.6 ? 0.1 : 0.55,
      ),
    ],
  },
  /* L22 · dawn: "So don't automate the craft. Learn it. Then let AI deliver it." wide, Leo right */
  {
    from: 225.55,
    to: 230.55,
    variant: 'dawn',
    path: (d) => mv(leoCam({dist: 3.05, side: 0.75, fov: 42, frameX: 0.21, y: 1.2}), d, leoCam({dist: 2.6, side: 0.5, fov: 39, frameX: 0.21, y: 1.24})),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 1.8, pose: 'beckon', dur: 0.45},
            {at: 3.0, pose: 'idle', dur: 0.5},
            {at: 3.95, pose: 'offer', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'determined'}, {at: 4.1, expr: 'smile'}]},
        },
        p,
        {facing: [0.55, 0, 2]},
        0.6,
      ),
    ],
  },
  /* L23 · dawn window, the money shot: "That's this channel. What actually works. Tested on my own videos…" */
  {
    from: 230.55,
    to: 236.14,
    variant: 'dawn',
    path: (d) => mv({pos: [1.05, 1.4, 1.75], target: [-1.5, 1.3, -1.6], fov: 47, aperture: 0}, d, {pos: [0.7, 1.38, 1.3], fov: 41}),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 2.5, pose: 'offer', dur: 0.5},
            {at: 3.8, pose: 'idle', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'smug'}, {at: 2.6, expr: 'determined'}]},
        },
        p,
        WINDOW,
        0.6,
      ),
    ],
  },
  /* L24 · dawn close: "If you wanna learn it, subscribe. I'll show you the next thing I get wrong." */
  {
    from: 236.14,
    to: END + 0.01,
    variant: 'dawn',
    path: (d) => mv(leoCam({dist: 1.58, side: 0.5, fov: 30, frameX: 0.21}), d, leoCam({dist: 1.5, side: 0.28, fov: 25.5, frameX: 0.21}), E.out),
    cast: (t, p) => [
      leo(
        {
          pose: poses(t, [
            {at: 0, pose: 'idle'},
            {at: 0.85, pose: 'beckon', dur: 0.4},
            {at: 1.9, pose: 'idle', dur: 0.5},
          ]),
          face: {expr: [{at: 0, expr: 'smile'}, {at: 1.6, expr: 'smug'}, {at: 3.4, expr: 'smile'}]},
        },
        p,
        {},
        0.55,
      ),
    ],
  },
];

/* ───────────── graphic beats (each on a live, defocused studio) ───────────── */
type Beat = {a: number; b: number; push?: number; drift?: number; dawn?: boolean; dim?: number; node: (t: number) => React.ReactNode};
const BEATS: Beat[] = [
  {a: 2.92, b: 5.34, push: 0.05, node: (t) => <AllOfIt t={t} a={2.92} at={[3.19, 4.09, 4.79]} b={5.34} />},
  {a: 18.25, b: 26.9, push: 0.06, node: (t) => <Pitch t={t} a={18.25} nodes={[21.23, 22.29, 23.43, 24.45, 25.37, 26.23]} b={26.9} />},
  {a: 34.0, b: 37.14, push: 0.04, node: (t) => <TruckReveal t={t} a={34.0} biz={34.85} truck={36.13} b={37.14} />},
  {a: 39.79, b: 46.49, push: 0.07, node: (t) => <Route t={t} a={39.79} supplier={42.99} ship={43.62} never={45.39} b={46.49} />},
  {a: 49.33, b: 57.06, push: 0.13, drift: -50, node: (t) => <Selling t={t} a={49.33} pick={50.7} ad={51.99} why={53.04} stop={54.89} buy={56.01} b={57.06} />},
  {a: 57.06, b: 59.94, push: 0.05, node: (t) => <Doorstep t={t} a={57.06} land={58.51} b={59.94} />},
  {a: 59.94, b: 66.63, push: 0.06, node: (t) => <SameStores t={t} a={59.94} ticks={[61.77, 62.97, 64.17]} never={65.55} b={66.63} />},
  {a: 69.55, b: 73.91, push: 0.06, node: (t) => <AiBox t={t} a={69.55} screen={71.27} swipe={72.75} b={73.91} />},
  {a: 87.12, b: 90.82, push: 0.07, node: (t) => <Cliff16 t={t} a={87.12} drop={88.73} b={90.82} />},
  {a: 90.82, b: 95.06, push: 0.04, node: (t) => <WhichFrame t={t} a={90.82} stops={93.99} b={95.06} />},
  {a: 96.64, b: 110.71, push: 0.16, drift: 60, node: (t) => <TextCompare16 t={t} a={96.64} type0={98.69} n1={102.59} right={104.02} n2={106.35} wrong={108.57} many={109.59} b={110.71} />},
  {a: 112.9, b: 126.95, push: 0.08, node: (t) => <TwoVideos16 t={t} a={112.9} same={114.23} aOn={115.14} bOn={117.99} bars={121.19} n1={122.37} n2={124.59} x14={125.9} b={126.95} />},
  {a: 126.95, b: 132.61, push: 0.07, node: (t) => <SameSame t={t} a={126.95} at={[127.49, 128.57, 129.55]} story={131.75} b={132.61} />},
  {a: 137.85, b: 139.11, push: 0.05, node: (t) => <SkillCard t={t} a={137.85} b={139.11} n="1" title="STORY" line="A QUESTION YOU PROMISE TO ANSWER" />},
  {a: 139.11, b: 148.19, push: 0.15, drift: -60, node: (t) => <StoryChain t={t} a={139.11} q1={143.03} pay={144.39} q2={145.73} leave={147.61} b={148.19} />},
  {a: 155.41, b: 156.81, push: 0.05, node: (t) => <SkillCard t={t} a={155.45} b={156.81} n="2" title="PACING" line="WHEN THE NEXT HIT LANDS" />},
  {a: 156.81, b: 159.21, push: 0.05, node: (t) => <Heartbeat16 t={t} a={156.81} eight={157.71} hit={158.83} b={159.21} />},
  {a: 159.21, b: 165.67, push: 0.06, node: (t) => <Waveform t={t} a={159.21} snap={161.53} feel={164.93} b={165.67} />},
  {a: 165.67, b: 167.21, push: 0.05, node: (t) => <SkillCard t={t} a={165.67} b={167.21} n="3" title="EDITING" line="DELETING THINGS YOU LIKE" />},
  {a: 171.69, b: 178.6, push: 0.06, node: (t) => <DraftCut t={t} a={171.69} cut={175.91} b={178.6} />},
  {a: 182.44, b: 190.21, push: 0.06, node: (t) => <PromptCut t={t} a={182.44} type0={184.76} type1={186.97} answer={187.3} cut={188.21} b={190.21} prompt="If you didn't know me, where would you stop watching?" />},
  {a: 193.31, b: 196.09, push: 0.05, node: (t) => <MakeJudge t={t} a={193.31} judge={194.97} b={196.09} />},
  {a: 203.04, b: 206.86, push: 0.05, dim: 0.78, node: (t) => <WorthMore t={t} a={203.04} worth={205.99} b={206.86} />},
  {a: 206.86, b: 215.83, push: 0.13, drift: 50, node: (t) => <WithWithout t={t} a={206.86} without={212.31} faster={214.33} b={215.83} />},
  {a: 215.83, b: 221.49, push: 0.07, node: (t) => <SameTools t={t} a={215.83} at={[218.77, 219.85, 220.81]} b={221.49} />},
];

/* ───────────── small overlays on the Leo shots ───────────── */
const Results: React.FC<{t: number; a: number; strike: number; b: number}> = ({t, a, strike, b}) => {
  const o = life(t, a, b, 0.15, 0.2);
  if (o <= 0) return null;
  const p = eBack(k(t, a, a + 0.35));
  const s = eOut(k(t, strike, strike + 0.3));
  return (
    <div style={{position: 'absolute', left: 110, top: 300, opacity: o}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 190, letterSpacing: -8, color: C.lime, lineHeight: 0.9, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left center', textShadow: '0 16px 50px rgba(0,0,0,0.55)'}}>RESULTS</div>
      <div style={{marginTop: 22, fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.text, opacity: eOut(k(t, a + 0.5, a + 0.8))}}>
        without the{' '}
        <span style={{position: 'relative', display: 'inline-block'}}>
          boring
          <span style={{position: 'absolute', left: -6, top: '54%', height: 9, width: `${108 * s}%`, background: C.coral, borderRadius: 5}} />
        </span>{' '}
        part.
      </div>
    </div>
  );
};

const Point16: React.FC<{t: number; a: number; b: number; n: string; label: string; x?: number}> = ({t, a, b, n, label, x = 110}) => {
  const o = life(t, a, b, 0.15, 0.3);
  if (o <= 0) return null;
  const p = eBack(k(t, a, a + 0.35));
  return (
    <div style={{position: 'absolute', left: x, top: 330, opacity: o, display: 'flex', alignItems: 'center', gap: 28}}>
      <div style={{width: 150, height: 150, borderRadius: 30, background: C.lime, color: C.bg, fontFamily: SANS, fontWeight: 900, fontSize: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>{n}</div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 84, letterSpacing: -2, color: C.text, opacity: eOut(k(t, a + 0.15, a + 0.45)), transform: `translateX(${(1 - eOutExpo(k(t, a + 0.15, a + 0.6))) * -30}px)`, textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>{label}</div>
    </div>
  );
};

/** "Very cinematic." — the letterbox closes on the old frame. */
const Cinematic: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  if (t < a || t >= b) return null;
  const amt = eOut(k(t, a, a + 0.5));
  const txt = eOut(k(t, a + 0.25, a + 0.6));
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150 * amt, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 * amt, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 52, textAlign: 'center', opacity: txt, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 44, letterSpacing: 6, color: 'rgba(255,255,255,0.8)'}}>very cinematic.</div>
    </>
  );
};

/** Dark gradient behind type that sits over the set (the neon and the whiteboard fight the words otherwise). */
const Scrim: React.FC<{t: number; a: number; b: number; side: 'left' | 'right'; w?: number; amt?: number}> = ({t, a, b, side, w = 1100, amt = 0.72}) => {
  const o = life(t, a - 0.1, b + 0.1, 0.3, 0.3);
  if (o <= 0) return null;
  return <div style={{position: 'absolute', top: 0, bottom: 0, [side]: 0, width: w, opacity: o, background: `linear-gradient(${side === 'left' ? 90 : 270}deg, rgba(10,11,14,${amt}) 0%, rgba(10,11,14,${amt * 0.75}) 45%, rgba(10,11,14,0) 100%)`}} />;
};
const SCRIMS: [number, number, 'left' | 'right'][] = [
  [6.55, 10.05, 'left'],
  [11.55, 14.1, 'right'],
  [32.0, 33.95, 'left'],
  [74.71, 77.75, 'right'],
  [77.9, 81.9, 'left'],
  [95.06, 96.6, 'left'],
  [110.85, 112.85, 'right'],
  [136.85, 137.85, 'right'],
  [151.4, 155.38, 'right'],
  [224.85, 230.5, 'left'],
  [230.75, 236.05, 'left'],
  [236.3, END + 1, 'left'],
];

/* ───────────── open loops (top right) ───────────── */
const LOOPS: Loop[] = [
  {label: 'WHAT ACTUALLY WORKS', open: 14.43, close: 134.75},
  {label: 'THE PART YOU SKIP', open: 17.75, close: 224.95},
  {label: 'THE THIRD ONE', open: 76.35, close: 111.05},
];

/* ───────────── captions ───────────── */
const CAP_HIDE: [number, number][] = [
  [6.55, 10.05], // 70 % GONE IN ONE SECOND
  [11.6, 14.1], // YOUTUBE AUTOMATION DOESN'T WORK
  [85.7, 87.12], // very cinematic.
  [137.85, 139.05], // STORY card
  [155.41, 156.8], // PACING card
  [165.67, 167.15], // EDITING card
  [193.31, 196.0], // MAKE / JUDGE
  [203.04, 206.8], // the twist
  [224.9, 225.55], // THE CRAFT
  [226.3, 230.5], // don't automate / learn / deliver
];
const capY = (t: number) => (t >= 215.83 && t < 221.49 ? 1000 : 968);
const KEYWORDS = [
  'AI', 'all', '70%', 'one', 'second', 'automation', "doesn't", 'something', 'skip', 'faceless', 'pays', 'results', 'boring', 'business', 'delivery', 'truck',
  'dropshipping', 'supplier', 'selling', 'buy', 'box', 'door', 'sell', 'fulfillment', 'screen', 'watch', 'third', 'opening', 'beautiful', 'cinematic', 'gone',
  'frame', 'thumb', 'text', 'sentence', '28%', '43', '51', 'many', 'hurt', 'length', 'question', 'wait', 'shared', '2.4%', '0.17', 'story', 'works', 'skills',
  'prompting', 'promise', 'engine', 'information', 'pacing', 'eight', 'hit', 'third', 'feel', 'editing', 'nobody', 'deleting', 'never', 'cut', 'stranger',
  'Claude', 'stop', 'make', 'judge', 'good', 'replace', 'worth', 'more', 'editor', 'wrong', 'faster', 'same', 'yours', 'craft', 'learn', 'deliver', 'tested',
  'numbers', 'subscribe',
];

/* ───────────── sound ───────────── */
const talkAtG = (gt: number) => PERF(Math.max(0, gt)).talk;
/** Music dips right before the peaks (the hit lands in a hole). */
const PEAK_DIPS = [87.05, 122.3, 125.85, 131.7, 224.9];
const dips = (t: number) => PEAK_DIPS.reduce((m, p) => m * (1 - 0.7 * k(t, p - 0.55, p - 0.12) * (1 - k(t, p + 0.25, p + 1.1))), 1);
const duck = (t: number) => 1 - 0.42 * talkAtG(t);
const F = (s: number) => Math.round(s * FPS);
/** Overall SFX trim (measured: hits peaked ~6 LU over the voice before it; now ≈ level with it at most). */
const SFX_GAIN = 0.62;

const Music: React.FC<{src: string; from: number; to: number; start: number; base: number; fin?: number; fout?: number; ducked?: boolean; ramp?: (t: number) => number}> = ({src, from, to, start, base, fin = 0.15, fout = 0.4, ducked = true, ramp}) => (
  <Sequence from={F(from)} durationInFrames={F(to - from)}>
    <Audio
      src={staticFile(src)}
      startFrom={F(start)}
      volume={(f) => {
        const lt = f / FPS;
        const gt = from + lt;
        return base * k(lt, 0, fin) * (1 - k(gt, to - fout, to)) * (ducked ? duck(gt) : 1) * dips(gt) * (ramp ? ramp(gt) : 1);
      }}
    />
  </Sequence>
);

export const SoundTrack: React.FC<{voice?: boolean}> = ({voice = true}) => (
  <>
    {voice && <Audio src={staticFile('undiamas/ff-automation.mp3')} />}
    {/* cold open → CH2: the beat (approved bed) */}
    <Music src="undiamas/music/nba-type.mp3" from={0} to={74.3} start={0} base={0.2} fout={0.8} />
    {/* CH3 "where AI failed me": tension under the receipts */}
    <Music src="audio/music/gen/tension-investigativa.mp3" from={73.4} to={133.0} start={0} base={0.17} fin={1.2} fout={0.7} />
    {/* CH4 "so what actually works?": the beat drops back in, full */}
    <Music src="undiamas/music/nba-type.mp3" from={132.55} to={199.95} start={14.0} base={0.155} fin={0.08} fout={0.2} />
    {/* CH5 the twist: music out, drone under the lean-in, swells to THE CRAFT */}
    <Music src="audio/sfx/mix3d/low-drone.mp3" from={199.85} to={226.2} start={0} base={0.34} fin={0.6} fout={0.8} ducked={false} />
    <Music src="audio/music/drone-epico.mp3" from={202.9} to={226.2} start={0} base={0.1} fin={0.5} fout={0.8} ramp={(t) => 0.75 + 0.5 * k(t, 206, 224.9)} />
    {/* close at dawn: the beat's last bars */}
    <Music src="undiamas/music/nba-type.mp3" from={225.45} to={END} start={88.5} base={0.2} fin={0.35} fout={0.7} />
    {/* room tone: rain at night, birds at dawn */}
    <Sequence durationInFrames={F(226.2)}>
      <Audio src={staticFile('audio/sfx/mix3d/bed-lluvia-suave.mp3')} loop volume={(f) => 0.045 * (1 - k(f / FPS, 225.2, 226.2))} />
    </Sequence>
    <Sequence from={F(225.3)}>
      <Audio src={staticFile('audio/sfx/mix3d/dawn-birds.mp3')} volume={(f) => 0.06 * k(f / FPS, 0, 0.8)} />
    </Sequence>
    {CUES.map((c, i) => (
      <Sequence key={i} from={F(c.at)} durationInFrames={c.dur ? F(c.dur) : undefined}>
        <Audio src={staticFile(`${c.src}.mp3`)} startFrom={c.from ? F(c.from) : undefined} toneFrequency={c.tone} volume={(f) => SFX_GAIN * (c.dur ? c.vol * (1 - k(f / FPS, c.dur - 0.25, c.dur)) : c.vol)} />
      </Sequence>
    ))}
  </>
);

/* ───────────── the film ───────────── */
export const AutomationLong: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const on = (a: number, b: number) => frame >= F(a) && frame < F(b);
  const leoOn = SHOTS.some((s) => !s.bad && on(s.from, s.to));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {SHOTS.map((s, i) => {
        const d = Math.min(END, s.to) - s.from;
        return (
          <Sequence key={`s${i}`} from={F(s.from)} durationInFrames={Math.min(AUTOMATION_FRAMES, F(s.to)) - F(s.from)}>
            <LeoStage offset={s.from} perf={s.bad ? undefined : PERF} variant={s.variant} grade={s.grade} path={s.path(d)} cast={(lt, _talk, p) => s.cast(lt, p, d)} />
          </Sequence>
        );
      })}
      {BEATS.map((b, i) => (
        <Sequence key={`b${i}`} from={F(b.a)} durationInFrames={F(b.b) - F(b.a)}>
          <Backdrop dur={b.b - b.a} seed={i} dim={b.dim} variant={b.dawn ? 'dawn' : 'night'} />
        </Sequence>
      ))}
      {BEATS.map((b, i) =>
        on(b.a, b.b) ? (
          <Push key={`p${i}`} t={t} a={b.a} b={b.b} amt={b.push ?? 0.05} x={b.drift ?? 0}>
            {b.node(t)}
          </Push>
        ) : null,
      )}

      {/* overlays on Leo */}
      {SCRIMS.map(([a, b, side], i) => (
        <Scrim key={`sc${i}`} t={t} a={a} b={b} side={side} />
      ))}
      <SeventyType t={t} a={6.55} one={9.03} b={10.05} />
      <AutomationTitle t={t} a={11.55} stamp={13.13} b={14.1} />
      <SkipButton t={t} a={15.2} skip={17.71} b={18.2} />
      <Results t={t} a={32.0} strike={33.27} b={33.95} />
      <Slots t={t} a={74.71} b={77.75} />
      <Point16 t={t} a={77.9} b={81.9} n="1" label="THE OPENING" />
      <Point16 t={t} a={95.06} b={96.6} n="2" label="THE TEXT" />
      <Point16 t={t} a={110.85} b={112.85} n="3" label="THE ONE THAT HURT" x={1000} />
      {/* the old frame, annotated */}
      <Callout16 t={t} a={82.21} cx={960} cy={470} rx={660} ry={320} label="DARK ROOM" tag={{x: 960, y: 140}} out={85.65} />
      <Callout16 t={t} a={83.41} cx={765} cy={545} rx={95} ry={175} label="SMALL FIGURE" tag={{x: 765, y: 790}} out={85.65} />
      <Callout16 t={t} a={84.71} cx={1450} cy={520} rx={300} ry={210} label="SLOW CAMERA" tag={{x: 1450, y: 770}} out={85.65} />
      <Cinematic t={t} a={85.7} b={87.12} />
      {on(136.7, 137.85) && <Stamp t={t} a={136.85} text="PROMPTING ✕" x={1380} y={430} size={64} />}
      <PromiseType t={t} a={151.4} info={151.71} promise={152.83} over={153.94} b={155.38} />
      <TheCraft t={t} a={224.85} b={226.25} />
      <CloseTriple t={t} a={226.3} at={[226.37, 227.54, 229.79]} truck={229.79} b={230.5} />
      <Brand t={t} a={230.75} b={236.05} />
      <Subscribe t={t} a={236.3} click={237.22} b={END + 1} />

      {leoOn && <CaptionFloor />}
      <Captions16 t={t} words={WORDS} keywords={KEYWORDS} hide={CAP_HIDE} y={capY} />
      <Chapter16 t={t} a={18.25} b={39.6} n="01" label="THE PITCH" />
      <Chapter16 t={t} a={39.79} b={77.65} n="02" label="WHAT DROPSHIPPING TAUGHT ME" />
      <Chapter16 t={t} a={77.83} b={132.4} n="03" label="WHERE AI FAILED ME" />
      <Chapter16 t={t} a={132.61} b={199.7} n="04" label="WHAT ACTUALLY WORKS" />
      <Chapter16 t={t} a={199.91} b={225.3} n="05" label="THE PART NOBODY TELLS YOU" />
      <LoopTracker t={t} loops={LOOPS} top={100} hidden={[[203.04, 206.86]]} />
      <FrameCounter16 frame={frame} />
      <SoundTrack />
    </AbsoluteFill>
  );
};

