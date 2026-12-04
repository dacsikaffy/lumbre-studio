/**
 * FIRST FRAME · «The dirty trick» (EN, 72.92 s = 4375 frames @ 60 fps). Narration: public/undiamas/ff-dirty-trick.mp3
 * (tightened 77.7 → 72.9 s), words: src/data/narration/ff-dirty-trick.json. Script: guiones/undiamas/dirty-trick.en.txt.
 *
 * The video does the trick to the viewer: an OPEN LOOPS tracker (top right) opens a pill for every question the
 * script opens, counts how long it stays open, and closes it when the script pays it off. "Hurts more" is never
 * paid: it's the demo, flagged ON YOU at "Notice I just did it to you", and Claude finds it at the end.
 *
 * Leo motion v2 (ff/motion.ts): smooth speech presence, lip sync from the real voice, nods on stressed syllables and
 * hand accents on chosen words (anticipation → hit → settle); poses change through `poseAt` (anticipation + overshoot).
 *
 * Full-frame impacts: 3 (frame 0, the full stop that fills the frame, the twist).
 * The last shot pushes in and lands on the exact frame-0 framing and pose, so the loop is seamless.
 *
 * Timeline (s): S1 cold open 0–3 · S2 amateurs –4.5 · S3 first part –5.6 · B1 question timeline –9.35 · S4 open ring
 * –12.4 · S5 easy part –13.95 · S6 second part –16.2 · B2 full stop –20.35 · B3 door –23.95 · S7 chain –26.9 ·
 * B4 bridges –30.35 · S8 notice –32.2 · B5 two videos –45.95 · S9 dirtiest –48.8 · B6 twist –53.1 · S10 stay –54.5 ·
 * S11 hook –57.05 · B7 lie –59.45 · S12 desk –61.4 · B8 prompt –65.45 · B9 answer –69.6 · S13 loop –72.92.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Actor3D} from '../../../world3d/Stage3D';
import {coldOpen} from '../../../world3d/shots';
import {poseAt, type PoseKey} from '../../../characters/poses';
import narration from '../../../data/narration/ff-dirty-trick.json';
import {C, Chapter, FrameCounter, MONO, SANS, clamp01, eBack, eInOut, eOut, k} from '../ff/kit';
import {Captions, type Word} from '../ff/Captions';
import {ChatPrompt} from '../ff/Beats';
import {Bridges, Chain, ChatAnswer, DotDoor, FullStop, LoopTracker, OpenRing, QuestionTimeline, Rewind, TrickLie, Twist, TwoVideos, type Loop} from '../ff/BeatsDT';
import {CamPath, E, FRONT, HEAD_Y, LeoStage, faceCam, leoRig, type CamState} from '../ff/Shots';
import {makePerformance, type Perf} from '../ff/motion';
import {STUDIO} from '../sets/Studio';

const FPS = 60;
export const DIRTY_TRICK_FRAMES = 4375;
const END = DIRTY_TRICK_FRAMES / FPS;
const WORDS = (narration as {words: Word[]}).words;
const ENV = (narration as {envelopeDb: number[]}).envelopeDb;

/** Words Leo hits with his hand (global seconds, on the stressed syllable). */
const ACCENTS = [0.52, 3.05, 4.9, 10.16, 13.02, 15.28, 24.64, 25.38, 26.42, 30.41, 31.68, 46.36, 47.48, 53.5, 54.78, 55.2, 59.54, 70.34, 71.07];
const PERF = makePerformance(ENV, ACCENTS);

/* ───────────── Leo ───────────── */
type Rig = Actor3D['rig'];
/**
 * One Leo actor. `p` = the performance at this global time (silent inserts pass none). `g` scales the hand gesture
 * (0 when the arms are busy: crossed, at the temple, typing).
 */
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

const COLD = coldOpen(FRONT, 3.0, {h: 1.75, side: 1, punch: 0.75, dist: 1.5});
const COLD_START: CamState = COLD.at(0);
/** Frame 0 and the loop shot share one lifted grade: the night studio read too dark on frame 0 (QA brightness 17 %). */
const OPEN_GRADE = {brightness: 1.32, vignette: 0.3, contrast: 1.06};
/** Frame-0 face: eyes off to the side (checking nobody's listening), then they snap to us at 0.28 s. */
const FRAME0_GAZE: [number, number] = [-0.65, 0.12];

type Shot = {from: number; to: number; node: (offset: number) => React.ReactNode};
const SHOTS: Shot[] = [
  // S1 · cold open: leaning in, eyes check the room, snap to the lens at 0.28 s; punch-in cut at 0.75 s
  {
    from: 0,
    to: 3.0,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        grade={OPEN_GRADE}
        path={COLD}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'leanIn'},
                {at: 1.5, pose: 'idle', dur: 0.8},
              ]),
              face: {
                expr: [
                  {at: 0, expr: 'doubt'},
                  {at: 0.28, expr: 'smug'},
                ],
                gaze: t < 0.28 ? FRAME0_GAZE : [0.03, 0],
                // no blink on the opening expression change: frame 0 must read "eyes open, looking away"
                blink: t > 0.7,
              },
            },
            p,
          ),
        ]}
      />
    ),
  },
  // S2 · "Amateurs don't know it." low three-quarter orbit, a small dismissive shrug
  {
    from: 3.0,
    to: 4.5,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath({pos: [FRONT[0] + 0.85, 1.22, FRONT[2] + 1.4], target: [FRONT[0], 1.4, FRONT[2]], fov: 44}, 0.4).orbit(1.5, {center: [FRONT[0], 1.4, FRONT[2]], degrees: 9, ease: E.out})}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 0.55, pose: 'shrug', dur: 0.4},
                {at: 1.15, pose: 'idle', dur: 0.5},
              ]),
              face: {expr: [{at: 0, expr: 'smug'}, {at: 0.6, expr: 'doubt'}, {at: 1.2, expr: 'smug'}]},
              headTilt: -3,
            },
            p,
            {facing: [0.55, 0, 2]},
            0.4,
          ),
        ]}
      />
    ),
  },
  // S3 · "Here's the first part." hand comes up ("listen"), slow push
  {
    from: 4.5,
    to: 5.6,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath(faceCam(-1, 44), 0.4).move(1.1, {fov: 39}, E.out)}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 0.15, pose: 'beckon', dur: 0.45},
              ]),
              face: {expr: 'determined'},
            },
            p,
            {},
            0.3,
          ),
        ]}
      />
    ),
  },
  // S4 · "The brain hates an open question. It'll wait." Leo frame-left, finger to the temple, slow orbit
  {
    from: 9.35,
    to: 12.4,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath({pos: [FRONT[0] - 0.2, HEAD_Y - 0.15, FRONT[2] + 1.75], target: [FRONT[0] + 0.28, HEAD_Y - 0.2, FRONT[2]], fov: 42}, 0.4).orbit(3.05, {center: [FRONT[0] + 0.28, HEAD_Y - 0.2, FRONT[2]], degrees: -10, fov: 38, ease: E.inOut})}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 0.35, pose: 'think', dur: 0.55},
                {at: 2.3, pose: 'idle', dur: 0.55},
              ]),
              face: {expr: [{at: 0, expr: 'determined'}, {at: 2.25, expr: 'smug'}], gaze: t > 2.2 ? [0.02, 0] : 'auto'},
            },
            p,
            {facing: [0.15, 0, 2]},
            t < 2.3 ? 0 : 0.6,
          ),
        ]}
      />
    ),
  },
  // S5 · "but that's the easy part." tight, a lean and a knowing smirk
  {
    from: 12.4,
    to: 13.95,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath(faceCam(1, 34, 0.01), 0.35).move(1.55, {fov: 30}, E.inOut)}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 0.1, pose: 'leanIn', dur: 0.5},
              ]),
              face: {expr: [{at: 0, expr: 'smug'}, {at: 0.55, expr: 'smile'}]},
            },
            p,
            {},
            0.5,
          ),
        ]}
      />
    ),
  },
  // S6 · "The second part is where I kept failing." he owns it: worried, a slump, push in from the other side
  {
    from: 13.95,
    to: 16.2,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath(faceCam(-1, 44, -0.04), 0.35).move(2.25, {pos: [FRONT[0] - 0.36, HEAD_Y - 0.08, FRONT[2] + 1.5], fov: 36}, E.inOut)}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 1.05, pose: 'slump', dur: 0.6},
              ]),
              face: {expr: [{at: 0, expr: 'determined'}, {at: 1.0, expr: 'worried'}]},
            },
            p,
            {facing: [0.2, 0, 2]},
            0.6,
          ),
        ]}
      />
    ),
  },
  // S7 · "So now every answer opens the next question" confident, the skyline behind him, orbit
  {
    from: 23.95,
    to: 26.9,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath({pos: [FRONT[0] + 0.95, 1.3, FRONT[2] + 1.55], target: [FRONT[0] - 0.05, 1.35, FRONT[2]], fov: 46}, 0.4).orbit(2.95, {center: [FRONT[0], 1.4, FRONT[2]], degrees: 12, fov: 42, ease: E.inOut})}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'handsHips'},
                {at: 0.5, pose: 'offer', dur: 0.5},
              ]),
              face: {expr: [{at: 0, expr: 'determined'}, {at: 1.6, expr: 'smug'}]},
            },
            p,
            {facing: [0.6, 0, 2]},
            t < 0.5 ? 0 : 0.7,
          ),
        ]}
      />
    ),
  },
  // S8 · "Notice I just did it to you." extreme close-up, eyes locked on the lens, one brow up
  {
    from: 30.35,
    to: 32.2,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath(faceCam(0.4, 24, 0.02), 0.3).move(1.85, {fov: 21}, E.out)}
        cast={(_t, _talk, p) => [leo({face: {expr: [{at: 0, expr: 'doubt'}, {at: 1.0, expr: 'smug'}], gaze: [0, 0]}}, p, {}, 0)]}
      />
    ),
  },
  // S9 · "And the dirtiest part? Nobody tells you." he leans in close, the room darkens (music drops out)
  {
    from: 45.95,
    to: 48.81,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        grade={{brightness: 0.78, vignette: 0.85, saturation: 0.85}}
        path={new CamPath(faceCam(1, 40, -0.03), 0.25).move(2.86, {pos: [FRONT[0] + 0.12, HEAD_Y - 0.06, FRONT[2] + 1.36], fov: 30}, E.inOut)}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 0.2, pose: 'leanIn', dur: 0.7},
              ]),
              face: {expr: [{at: 0, expr: 'determined'}, {at: 1.4, expr: 'smug'}], gaze: t < 0.9 ? [-0.4, 0.05] : [0, 0]},
            },
            p,
            {},
            0.5,
          ),
        ]}
      />
    ),
  },
  // S10 · "That's why they stay." warm: the twist's golden light on his face, a real smile
  {
    from: 53.1,
    to: 54.5,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        grade={{wash: '#D9A93A', washOpacity: 0.14, brightness: 1.06}}
        path={new CamPath(faceCam(-1, 38), 0.3).move(1.4, {fov: 34}, E.out)}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 0.2, pose: 'handHeart', dur: 0.5},
              ]),
              face: {expr: [{at: 0, expr: 'smug'}, {at: 0.3, expr: 'smile'}]},
            },
            p,
            {},
            0.3,
          ),
        ]}
      />
    ),
  },
  // S11 · "A hook you never pay off isn't a trick." low angle, arms crossed, serious
  {
    from: 54.5,
    to: 57.05,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath({pos: [FRONT[0] + 0.5, 1.0, FRONT[2] + 1.55], target: [FRONT[0], 1.38, FRONT[2]], fov: 44}, 0.35).move(2.55, {pos: [FRONT[0] + 0.25, 1.05, FRONT[2] + 1.45], fov: 39}, E.inOut)}
        cast={(t, _talk, p) => [
          leo(
            {
              pose: poses(t, [
                {at: 0, pose: 'idle'},
                {at: 0.1, pose: 'armsCrossed', dur: 0.55},
              ]),
              face: {expr: [{at: 0, expr: 'determined'}, {at: 1.8, expr: 'doubt'}]},
            },
            p,
            {facing: [0.4, 0, 2]},
            0,
          ),
        ]}
      />
    ),
  },
  // S12 · "Tonight, paste your script into Claude…" at the desk, the camera pushes past him into the monitor
  {
    from: 59.45,
    to: 61.4,
    node: (o) => (
      <LeoStage
        offset={o}
        perf={PERF}
        path={new CamPath({pos: [0.6, 1.3, 0.95], target: [0, 1.12, -0.75], fov: 42}, 0.3).move(1.35, {pos: [0.4, 1.3, 0.6], fov: 36}, E.out).move(0.6, {target: [-1.2, 1.25, -2.1], fov: 34}, E.whip)}
        cast={(_t, _talk, p) => [leo({sit: 1, face: {expr: 'determined'}}, p, {at: [0, 0, -0.75], facing: [0.6, 0, 2]}, 0.4)]}
      />
    ),
  },
  // S13 · "And now that you know it, be careful, because…" push in and land on the exact frame-0 framing and pose
  {
    from: 69.6,
    to: END + 0.01,
    node: (o) => {
      const dur = END - 69.6;
      return (
        <LeoStage
          offset={o}
          perf={PERF}
          grade={OPEN_GRADE}
          path={new CamPath({...COLD_START, pos: [COLD_START.pos[0] + 0.35, COLD_START.pos[1] + 0.02, COLD_START.pos[2] + 0.75], fov: COLD_START.fov + 6}, 0).move(dur, COLD_START, E.in)}
          cast={(t, _talk, p) => [
            leo(
              {
                pose: poses(t, [
                  {at: 0, pose: 'idle'},
                  {at: dur - 1.1, pose: 'leanIn', dur: 0.9},
                ]),
                face: {
                  expr: [
                    {at: 0, expr: 'smug'},
                    {at: dur - 0.75, expr: 'doubt'},
                  ],
                  blink: t < dur - 0.85,
                  // on "because…" the eyes slide off to the side: frame 0 starts there
                  gaze: t < dur - 0.6 ? [0.03, 0] : [FRAME0_GAZE[0] * k(t, dur - 0.6, dur - 0.25) + 0.03 * (1 - k(t, dur - 0.6, dur - 0.25)), FRAME0_GAZE[1] * k(t, dur - 0.6, dur - 0.25)],
                },
              },
              p,
              {},
              0.6,
            ),
          ]}
        />
      );
    },
  },
];

/* ───────────── kinetic opening type (0.5–3.0): DIRTY / TRICK. ───────────── */
const OpeningType: React.FC<{t: number}> = ({t}) => {
  if (t < 0.5 || t >= 3.0) return null;
  const row = (at: number) => ({
    opacity: eOut(k(t, at - 0.03, at + 0.12)),
    transform: `translateY(${18 * (1 - eOut(k(t, at - 0.03, at + 0.2)))}px)`,
  });
  const d = eBack(k(t, 0.5, 0.72));
  const tr = eBack(k(t, 0.9, 1.12));
  const out = eOut(k(t, 2.85, 3.0));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -140, height: 900, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.72) 35%, rgba(10,11,14,0.86))'}} />
      <div style={{position: 'relative', fontFamily: SANS, fontWeight: 900, fontSize: 250, lineHeight: 0.88, letterSpacing: -10, color: C.text, transform: `scale(${0.6 + 0.4 * d})`, opacity: clamp01(d * 2), textShadow: '0 12px 50px rgba(0,0,0,0.6)'}}>
        DIRTY
      </div>
      <div style={{position: 'relative', fontFamily: SANS, fontWeight: 900, fontSize: 250, lineHeight: 0.88, letterSpacing: -10, color: C.lime, transform: `scale(${0.6 + 0.4 * tr})`, opacity: clamp01(tr * 2), textShadow: '0 12px 50px rgba(0,0,0,0.6)'}}>
        TRICK.
      </div>
      <div style={{position: 'relative', marginTop: 26, fontFamily: MONO, fontWeight: 700, fontSize: 42, letterSpacing: 6, color: C.text, ...row(1.38)}}>
        THAT KEEPS PEOPLE FROM SWIPING
      </div>
    </div>
  );
};

/* ───────────── the open loops this video opens on the viewer ───────────── */
const LOOPS: Loop[] = [
  {label: 'THE TRICK', open: 0.95, close: 48.95},
  {label: 'PART TWO', open: 12.6, close: 14.2},
  {label: 'HURTS MORE', open: 27.95, flag: [30.41, 32.2]},
  {label: 'DIRTIEST PART', open: 46.4, close: 48.95},
];

/* ───────────── captions ───────────── */
const CAP_Y: [number, number, number][] = [
  [5.6, 9.35, 1520],
  [16.2, 20.35, 1500],
  [20.35, 23.95, 1420],
  [32.2, 45.95, 1690],
  [48.81, 53.1, 1520],
  [57.05, 59.45, 1690],
  [65.45, 69.6, 1650],
];
const capY = (t: number) => CAP_Y.find(([a, b]) => t >= a && t < b)?.[2] ?? 1430;
const CAP_HIDE: [number, number][] = [
  [0.5, 3.0], // the kinetic type says it
  [26.9, 30.35], // the bridge lines are typed on screen
  [62.3, 65.45], // the prompt is typed on screen
];
const KEYWORDS = ['dirty', 'trick', 'swiping', 'amateurs', 'question', 'first', 'second', 'answer', 'hates', 'wait', 'easy', 'failing', 'land', 'full', 'stop', 'door', 'out', 'next', 'notice', 'same', 'length', 'paying', 'wait', '2.4%', '0.17', 'dirtiest', 'nobody', 'promise', 'stay', 'never', 'lie', 'feel', 'Claude', 'list', 'breaking', 'careful'];

/* ───────────── sound ───────────── */
type Sfx = {at: number; src: string; vol: number; dur?: number};
const S = (f: string) => `undiamas/sfx/${f}.mp3`;
const M3 = (f: string) => `audio/sfx/mix3d/${f}.mp3`;
const SFX: Sfx[] = [
  {at: 0.0, src: S('bass-hit-short'), vol: 0.85},
  {at: 0.27, src: S('swoosh-quick'), vol: 0.25},
  {at: 0.5, src: S('impact-zoom-quick'), vol: 0.45},
  {at: 0.74, src: S('transition-snap'), vol: 0.35},
  {at: 0.9, src: S('hit-weak'), vol: 0.45},
  {at: 0.95, src: S('pop'), vol: 0.3},
  {at: 1.38, src: S('typewriter-hit-soft'), vol: 0.3},
  {at: 3.0, src: S('transition-snap'), vol: 0.28},
  {at: 3.6, src: M3('film-frotar-tela'), vol: 0.3, dur: 0.7},
  {at: 4.5, src: S('swoosh-quick'), vol: 0.3},
  {at: 5.6, src: S('whoosh-fast'), vol: 0.35},
  {at: 6.0, src: S('pop'), vol: 0.4},
  {at: 6.6, src: S('sweep-fast-small'), vol: 0.22},
  {at: 7.95, src: S('data-scan'), vol: 0.2, dur: 1.0},
  {at: 8.68, src: S('typewriter-hit-soft'), vol: 0.4},
  {at: 9.35, src: S('transition-snap'), vol: 0.28},
  {at: 9.6, src: S('marker-pen-line'), vol: 0.3},
  {at: 10.16, src: S('glitch-virtual-quick'), vol: 0.22},
  {at: 11.6, src: S('switch-tap'), vol: 0.3},
  {at: 12.4, src: S('swoosh-quick'), vol: 0.28},
  {at: 12.6, src: S('pop'), vol: 0.3},
  {at: 13.95, src: S('transition-snap'), vol: 0.28},
  {at: 14.2, src: S('sparkle-touch'), vol: 0.3},
  {at: 15.2, src: M3('film-frotar-tela'), vol: 0.3, dur: 0.7},
  {at: 16.2, src: S('paper-slide'), vol: 0.35},
  {at: 16.3, src: S('keyboard'), vol: 0.25, dur: 0.6},
  {at: 17.05, src: S('keyboard'), vol: 0.25, dur: 0.7},
  {at: 18.3, src: S('typewriter-hit-soft'), vol: 0.45},
  {at: 19.29, src: S('riser-cine'), vol: 0.22, dur: 1.06},
  {at: 20.35, src: S('impact-cine-big'), vol: 0.5},
  {at: 21.3, src: M3('sofa-creak'), vol: 0.35, dur: 0.9},
  {at: 22.53, src: M3('paso-madera-1'), vol: 0.35},
  {at: 22.78, src: M3('paso-madera-2'), vol: 0.32},
  {at: 23.02, src: M3('paso-madera-3'), vol: 0.3},
  {at: 23.26, src: M3('paso-madera-1'), vol: 0.26},
  {at: 23.95, src: S('transition-snap'), vol: 0.3},
  {at: 25.0, src: S('pop'), vol: 0.32},
  {at: 25.4, src: S('pop'), vol: 0.32},
  {at: 25.9, src: S('pop'), vol: 0.32},
  {at: 26.4, src: S('pop'), vol: 0.35},
  {at: 26.9, src: S('swoosh-quick'), vol: 0.28},
  {at: 26.96, src: S('keyboard'), vol: 0.25, dur: 1.3},
  {at: 27.95, src: S('pop'), vol: 0.3},
  {at: 28.87, src: S('keyboard'), vol: 0.25, dur: 0.8},
  {at: 30.3, src: S('tape-rewind-fast'), vol: 0.4, dur: 0.5},
  {at: 30.45, src: S('bass-hit-short'), vol: 0.45},
  {at: 32.2, src: S('whoosh-fast'), vol: 0.35},
  {at: 33.52, src: S('switch-tap'), vol: 0.3},
  {at: 34.38, src: S('swoosh-quick'), vol: 0.25},
  {at: 34.9, src: S('pop'), vol: 0.25},
  {at: 35.5, src: S('pop'), vol: 0.25},
  {at: 36.1, src: S('pop'), vol: 0.25},
  {at: 37.08, src: S('swoosh-quick'), vol: 0.25},
  {at: 39.22, src: M3('reloj-tictac'), vol: 0.25, dur: 1.0},
  {at: 40.1, src: S('swoosh-slow'), vol: 0.3},
  {at: 41.2, src: S('hit-fast-exciting'), vol: 0.35},
  {at: 43.6, src: S('hit-weak'), vol: 0.35},
  {at: 44.5, src: S('bass-hit-short'), vol: 0.5},
  {at: 45.95, src: S('transition-snap'), vol: 0.25},
  {at: 46.4, src: S('pop'), vol: 0.25},
  {at: 48.81, src: S('impact-cine-big'), vol: 0.6},
  {at: 48.95, src: S('sparkle-touch'), vol: 0.4},
  {at: 49.72, src: S('marker-pen-line'), vol: 0.5},
  {at: 50.2, src: S('swoosh-slow'), vol: 0.3},
  {at: 52.1, src: S('camera-shutter-hard'), vol: 0.45},
  {at: 52.2, src: M3('film-luz-crece'), vol: 0.35, dur: 1.6},
  {at: 53.1, src: S('transition-snap'), vol: 0.25},
  {at: 54.5, src: S('swoosh-quick'), vol: 0.28},
  {at: 54.65, src: M3('film-frotar-tela'), vol: 0.3, dur: 0.7},
  {at: 57.05, src: S('transition-snap'), vol: 0.28},
  {at: 57.45, src: S('air-woosh-quick'), vol: 0.35},
  {at: 57.62, src: S('hit-weak'), vol: 0.45},
  {at: 58.5, src: S('pop'), vol: 0.28},
  {at: 58.72, src: S('pop'), vol: 0.28},
  {at: 58.94, src: S('pop'), vol: 0.28},
  {at: 59.45, src: S('whoosh-fast'), vol: 0.35},
  {at: 60.85, src: S('zoom-swipe-fast'), vol: 0.3},
  {at: 61.55, src: S('switch-tap'), vol: 0.35},
  {at: 62.35, src: S('keyboard'), vol: 0.3, dur: 2.5},
  {at: 64.95, src: S('click-camera'), vol: 0.3},
  {at: 65.6, src: S('pop'), vol: 0.25},
  {at: 65.85, src: S('pop'), vol: 0.25},
  {at: 66.1, src: S('pop'), vol: 0.25},
  {at: 66.35, src: S('hit-weak'), vol: 0.4},
  {at: 68.5, src: S('typewriter-hit-soft'), vol: 0.45},
  {at: 69.6, src: S('transition-snap'), vol: 0.3},
  {at: 72.4, src: S('whoosh-fast'), vol: 0.22},
];

/** Music: under the voice, out before "the dirtiest part" (drone holds the silence), back on the twist. */
const MUSIC_A_END = 46.0;
const MUSIC_B_FROM = 48.81;
const musicVol = (gf: number, base: number) => {
  let m = -90;
  for (let i = gf - 6; i <= gf + 6; i += 3) m = Math.max(m, ENV[i] ?? -90);
  return base * (m > -34 ? 0.5 : 1);
};
const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile('undiamas/ff-dirty-trick.mp3')} />
    <Sequence durationInFrames={Math.round(MUSIC_A_END * FPS)}>
      <Audio src={staticFile('undiamas/music/nba-type.mp3')} volume={(f) => musicVol(f, 0.24) * (1 - k(f / FPS, MUSIC_A_END - 0.4, MUSIC_A_END))} />
    </Sequence>
    <Sequence from={Math.round(MUSIC_B_FROM * FPS)}>
      <Audio
        src={staticFile('undiamas/music/nba-type.mp3')}
        startFrom={Math.round(MUSIC_A_END * FPS)}
        volume={(f) => musicVol(f + Math.round(MUSIC_B_FROM * FPS), 0.24) * k(f / FPS, 0, 0.15) * (1 - k(f / FPS + MUSIC_B_FROM, END - 0.5, END))}
      />
    </Sequence>
    <Audio src={staticFile(M3('bed-lluvia-suave'))} volume={0.07} loop />
    <Sequence from={Math.round(45.9 * FPS)} durationInFrames={Math.round(3.3 * FPS)}>
      <Audio src={staticFile(M3('low-drone'))} volume={(f) => 0.3 * Math.min(k(f / FPS, 0, 0.5), 1 - k(f / FPS, 2.9, 3.3))} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={s.dur ? Math.round(s.dur * FPS) : undefined}>
        <Audio src={staticFile(s.src)} volume={(f) => (s.dur ? s.vol * (1 - k(f / FPS, s.dur - 0.25, s.dur)) : s.vol)} />
      </Sequence>
    ))}
  </>
);

const Drift: React.FC<{t: number; a: number; b: number; amt?: number; children: React.ReactNode}> = ({t, a, b, amt = 0.05, children}) => (
  <AbsoluteFill style={{transform: `scale(${1 + amt * eInOut(k(t, a, b))})`}}>{children}</AbsoluteFill>
);

/* ───────────── the film ───────────── */
export const DirtyTrick: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const on = (a: number, b: number) => frame >= Math.round(a * FPS) && frame < Math.round(b * FPS);
  const in3D = SHOTS.some((s) => on(s.from, s.to));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * FPS)} durationInFrames={Math.min(DIRTY_TRICK_FRAMES, Math.round(s.to * FPS)) - Math.round(s.from * FPS)}>
          {s.node(s.from)}
        </Sequence>
      ))}

      {/* graphic beats */}
      {on(5.6, 9.35) && (
        <Drift t={t} a={5.6} b={9.35} amt={0.14}>
          <QuestionTimeline t={t} a={5.6} q={6.0} land={7.34} stretch={7.95} notYet={8.68} b={9.35} />
        </Drift>
      )}
      {on(16.2, 20.35) && <FullStop t={t} a={16.2} ans={17.05} land={18.3} stop={19.29} b={20.35} />}
      {on(20.35, 23.95) && (
        <Drift t={t} a={20.35} b={23.95} amt={0.03}>
          <DotDoor t={t} a={20.35} door={21.3} walk={22.5} b={23.95} />
        </Drift>
      )}
      {on(26.9, 30.35) && (
        <Drift t={t} a={26.9} b={30.35} amt={0.14}>
          <Bridges t={t} a={26.9} l1={[26.96, 28.3]} l2={[28.87, 29.68]} b={30.35} />
        </Drift>
      )}
      {on(32.2, 45.95) && (
        <Drift t={t} a={40.0} b={45.95} amt={0.16}>
          <TwoVideos t={t} a={32.2} same={33.52} aOn={34.38} aPay={36.56} bOn={37.08} bWait={39.22} bars={40.2} n1={41.4} n2={43.68} x14={44.5} b={45.95} />
        </Drift>
      )}
      {on(48.81, 53.1) && (
        <Drift t={t} a={48.81} b={53.1} amt={0.04}>
          <Twist t={t} a={48.81} strike={49.72} promise={52.1} b={53.1} />
        </Drift>
      )}
      {on(57.05, 59.45) && (
        <Drift t={t} a={57.05} b={59.45}>
          <TrickLie t={t} a={57.05} flip={57.55} feel={58.5} b={59.45} />
        </Drift>
      )}
      {on(61.4, 65.45) && (
        <Drift t={t} a={61.4} b={65.45} amt={0.14}>
          <ChatPrompt t={t} a={61.4} paste={61.55} type0={62.35} type1={64.85} b={65.45} prompt="List every question I open, and where I answer it." />
        </Drift>
      )}
      {on(65.45, 69.6) && (
        <ChatAnswer
          t={t}
          a={65.45}
          find={66.3}
          broken={68.5}
          b={69.6}
          rows={[
            {q: "What's the dirty trick?", where: 'opened 0:01 · paid off 0:49', ok: true, at: 65.6},
            {q: "What's the second part?", where: 'opened 0:12 · paid off 0:14', ok: true, at: 65.85},
            {q: "What's the dirtiest part?", where: 'opened 0:46 · paid off 0:49', ok: true, at: 66.1},
            {q: 'The second one hurts more?', where: 'opened 0:27 · never answered', ok: false, at: 66.35},
          ]}
        />
      )}

      {/* overlays on the 3D shots */}
      <OpeningType t={t} />
      {on(9.35, 12.4) && <OpenRing t={t} a={9.6} hate={10.16} wait={11.6} b={12.4} />}
      {on(23.95, 26.9) && <Chain t={t} at={[25.0, 25.4, 25.9, 26.4]} b={26.9} />}
      <Rewind t={t} a={30.35} dur={0.4} />

      <Chapter t={t} a={4.6} b={9.2} n="01" label="OPEN A QUESTION" />
      <Chapter t={t} a={14.0} b={19.2} n="02" label="NEVER LAND" />
      <Chapter t={t} a={59.5} b={61.4} n="→" label="THE FIX" />

      {in3D && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 760, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.55))', pointerEvents: 'none'}} />}
      <Captions t={t} words={WORDS} keywords={KEYWORDS} hide={CAP_HIDE} y={capY} safe={false} />
      <LoopTracker t={t} loops={LOOPS} hideFrom={69.2} />
      <FrameCounter frame={frame} />
      <SoundTrack />
    </AbsoluteFill>
  );
};
