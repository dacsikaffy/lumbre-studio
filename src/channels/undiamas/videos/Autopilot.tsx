/**
 * FIRST FRAME · «Autopilot» (EN Short, 62.38 s = 3743 frames @ 60 fps). Cast: Chase (the guru) and Leo.
 * Narration: public/undiamas/udm-autopilot.mp3 = Chase (tightened, −4.9 dB) + 0.42 s + Leo (tightened ×1.05,
 * 66.0 → 57.4 s); words: src/data/narration/udm-autopilot.json. Script: guiones/undiamas/autopilot.en.txt.
 * Sound: long/autopilotCues.ts (repetition-audited).
 *
 * The idea: Chase sells AUTOPILOT from a stage; the camera flies back over the seats to Leo in the aisle, who turns
 * round and tells us what the big screen leaves out. The twist answers the pitch in its own word: AUTO glitches and
 * falls off the LED wall, PILOT stays and turns lime. The fix happens outside, on the rainy street. The last line
 * ("Next time a guy on a stage tells you…") is completed by Chase's frame-0 line when the video loops.
 *
 * Full-frame impacts: 3 (frame 0, the 70 % cliff, AUTO landing on the stage).
 * Timeline (s): A Chase → fly-back → Leo turns 0–6.8 · B 6.8–8.5 · G1 retention cliff –12.9 · C aisle –15.0 ·
 * D "One" –17.6 · G2 two videos –28.2 · E the walk –30.9 · F Chase babbles –33.0 · G3 text compare –39.6 ·
 * G "right about one thing" –41.3 · H AUTO falls –46.3 · I the pilot –51.0 · J street –55.1 · G4 prompt –57.85 ·
 * G5 the cut –60.25 · K loop line –62.38.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Actor3D} from '../../../world3d/Stage3D';
import {coldOpen} from '../../../world3d/shots';
import {poseAt, type PoseKey} from '../../../characters/poses';
import narration from '../../../data/narration/udm-autopilot.json';
import {C, Chapter, FrameCounter, clamp01, eInOut, k} from '../ff/kit';
import {Captions, type Word} from '../ff/Captions';
import {ChatPrompt, RetentionDrop, ScriptCut, TextCompare} from '../ff/Beats';
import {TwoVideos} from '../ff/BeatsDT';
import {CamPath, E, LeoStage, type CamState} from '../ff/Shots';
import {makePerformance, type Perf} from '../ff/motion';
import {eyeDarts, weightShift, type Glance} from '../ff/acting';
import {heldProp} from '../props/Props';
import {GURU_STAGE, GuruStageSet} from '../sets/GuruStage';
import {STREET} from '../sets/Street';
import {CORAL} from '../characters/cast';
import {CUES} from '../long/autopilotCues';
import '../characters/VinylPerson';

const FPS = 60;
export const AUTOPILOT_FRAMES = 3743;
const END = AUTOPILOT_FRAMES / FPS;
const WORDS = (narration as {words: Word[]}).words;
const ENV = (narration as {envelopeDb: number[]}).envelopeDb;
const CHASE_END = 4.6; // Chase speaks before this, Leo after
const CHASE_WORDS = WORDS.filter((w) => w.start < CHASE_END);
const LEO_WORDS = WORDS.filter((w) => w.start >= CHASE_END);

/** Words hit with a hand (global s): Chase's pitch, then Leo's stresses. */
const ACCENTS = [0.5, 1.46, 3.11, 3.66, 5.18, 9.48, 11.8, 15.01, 16.8, 20.84, 23.45, 27.72, 28.94, 31.64, 35.4, 38.28, 41.4, 43.1, 44.82, 48.94, 51.78, 54.44, 58.72, 61.64];
const PERF = makePerformance(ENV, ACCENTS);

/* ───────────── cast ───────────── */
type Rig = Actor3D['rig'];
type V3 = [number, number, number];
const poses = (t: number, keys: PoseKey[]) => poseAt(t, keys) as Rig['pose'];
const AISLE = GURU_STAGE.aisle as V3;
const CENTER = GURU_STAGE.center as V3;
const LAMP = STREET.lamp as V3;

/** Leo, talking with the real voice (`p`); `g` scales the hand gesture (0 when the arms are busy). */
const leo = (at: V3, rig: Partial<Rig> & {face?: Rig['face']}, p?: Perf, extra: Partial<Actor3D> = {}, g = 1): Actor3D => ({
  at,
  height: 1.75,
  facing: [0.1, 0, 2],
  ...extra,
  rig: {
    role: 'male',
    rigStyle: 'udm-vinyl',
    ...rig,
    gesture: (p?.gesture ?? 0) * g,
    nod: p?.nod ?? 0,
    face: {expr: 'smug', ...rig.face, talk: p?.talk ?? 0, mouth: p?.mouth ?? 0},
  },
});
/** Chase. With `p` he lip-syncs the voice (his line); with `babble` he talks silently (synthesised syllables). */
const chase = (at: V3, rig: Partial<Rig> & {face?: Rig['face']}, o: {p?: Perf; babble?: number; extra?: Partial<Actor3D>} = {}): Actor3D => ({
  at,
  height: 1.78,
  facing: [0, 0, 2],
  ...o.extra,
  rig: {
    role: 'male',
    rigStyle: 'udm-guru',
    ...rig,
    gesture: o.p ? o.p.gesture * 0.8 : (o.babble ?? 0) * 0.6,
    nod: o.p?.nod ?? 0,
    face: {expr: 'smile', ...rig.face, talk: o.p ? o.p.talk : o.babble ?? 0, ...(o.p ? {mouth: o.p.mouth} : {})},
  },
});
/** Leo's gaze: holds on the lens with micro re-fixations, authored glances on top. */
const gazeAt = (gt: number, glances: Glance[] = []) => eyeDarts(gt, 'leo-ap', glances);

/** A camera in front of someone who faces +z (toward the back of the hall / the street). */
const front = (a: V3, o: {dist: number; side?: number; y?: number; ty?: number; tx?: number; fov: number}): CamState => ({
  pos: [a[0] + (o.side ?? 0) + (o.tx ?? 0), a[1] + (o.y ?? 1.5), a[2] + o.dist],
  target: [a[0] + (o.tx ?? 0), a[1] + (o.ty ?? 1.45), a[2]],
  fov: o.fov,
  aperture: 0,
});

const HALL_GRADE = {brightness: 1.14, contrast: 1.04};
const OPEN_GRADE = {brightness: 1.22, contrast: 1.05, vignette: 0.32};
const STREET_GRADE = {brightness: 1.12};

/* ───────────── shots ───────────── */
type Shot = {from: number; to: number; node: (o: number) => React.ReactNode};

// A · frame 0 on Chase's face (camera already moving, punch at 0.75), then the fly-back over the seats to Leo,
// who turns round on "I bought". One continuous take (with the punch cut).
const FLY = coldOpen(CENTER, 2.55, {h: 1.78, side: 1, punch: 0.75, dist: 1.5})
  .move(0.95, {pos: [0.35, 2.55, 2.4], target: [0.25, 1.25, -1.0], fov: 46}, E.in)
  .move(0.85, {pos: [1.75, 1.82, 5.6], target: [1.0, 1.25, 1.0], fov: 42}, E.out)
  .move(0.55, {pos: [1.62, 1.6, 5.08], target: [1.3, 1.42, AISLE[2]], fov: 36}, E.inOut)
  .move(1.9, {pos: [1.5, 1.56, 4.92], target: [1.3, 1.47, AISLE[2]], fov: 31}, E.inOut);

const turn = (t: number, a: number, b: number): V3 => {
  const u = eInOut(k(t, a, b));
  return [-0.35 + 0.45 * u, 0, -2 + 4 * u];
};

const SHOTS: Shot[] = [
  {
    from: 0,
    to: 6.8,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        offset={o}
        perf={PERF}
        grade={OPEN_GRADE}
        path={FLY}
        cast={(t, _talk, p) => {
          const speaking = t < CHASE_END;
          return [
            chase(
              CENTER,
              {
                pose: poses(t, [
                  {at: 0, pose: 'present'},
                  {at: 0.18, pose: 'bigVision', dur: 0.4},
                  {at: 1.9, pose: 'present', dur: 0.4},
                  {at: 3.0, pose: 'bigVision', dur: 0.35},
                ]),
                face: {expr: [{at: 0, expr: 'smile'}, {at: 0.2, expr: 'joy'}, {at: 1.6, expr: 'smile'}, {at: 3.1, expr: 'laugh'}, {at: 4.5, expr: 'joy'}], gaze: [0.05, 0], blink: t > 0.7},
              },
              {p: speaking ? p : undefined, babble: speaking ? 0 : 0.6, extra: {held: heldProp('mic', t, {lift: 0.78})}},
            ),
            leo(
              [AISLE[0] + weightShift(t, 'a'), 0, AISLE[2]],
              {
                pose: poses(t, [
                  {at: 0, pose: 'armsCrossed'},
                  {at: 4.55, pose: 'idle', dur: 0.4},
                  {at: 5.15, pose: 'handUp', dur: 0.4},
                  {at: 6.0, pose: 'idle', dur: 0.5},
                ]),
                face: {expr: [{at: 0, expr: 'doubt'}, {at: 4.7, expr: 'smug'}], gaze: t < 4.7 ? [0, 0] : gazeAt(t + o)},
              },
              t >= CHASE_END ? p : undefined,
              {facing: turn(t, 4.42, 4.72)},
              t < 4.6 ? 0 : 0.7,
            ),
          ];
        }}
      />
    ),
  },
  // B · "My first fully automated video" — closer, the other side, a hand back toward the stage
  {
    from: 6.8,
    to: 8.5,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        offset={o}
        perf={PERF}
        grade={HALL_GRADE}
        path={new CamPath(front(AISLE, {dist: 1.55, side: -0.38, y: 1.48, ty: 1.48, fov: 30}), 0.3).move(1.7, {fov: 27.5}, E.inOut)}
        cast={(t, _talk, p) => [
          chase(CENTER, {pose: poses(t, [{at: 0, pose: 'bigVision'}, {at: 0.8, pose: 'present', dur: 0.4}])}, {babble: 0.7}),
          leo(AISLE, {pose: poses(t, [{at: 0, pose: 'idle'}, {at: 0.25, pose: 'present', dur: 0.4}, {at: 1.3, pose: 'idle', dur: 0.4}]), face: {expr: [{at: 0, expr: 'smug'}, {at: 1.2, expr: 'doubt'}], gaze: gazeAt(t + o)}}, p, {facing: [-0.25, 0, 2]}, 0.4),
        ]}
      />
    ),
  },
  // C · "Here's what he doesn't put on the big screen." low three-quarter, the stage glowing behind him
  {
    from: 12.9,
    to: 15.0,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        offset={o}
        perf={PERF}
        grade={HALL_GRADE}
        path={new CamPath(front(AISLE, {dist: 1.75, side: -0.75, y: 1.22, ty: 1.55, fov: 38}), 0.3).orbit(2.1, {center: [AISLE[0], 1.5, AISLE[2]], degrees: 12, fov: 34, ease: E.inOut})}
        cast={(t, _talk, p) => [
          chase(CENTER, {pose: poses(t, [{at: 0, pose: 'present'}, {at: 0.9, pose: 'bigVision', dur: 0.4}])}, {babble: 0.7, extra: {held: heldProp('mic', t, {lift: 0.7})}}),
          leo(AISLE, {pose: poses(t, [{at: 0, pose: 'idle'}, {at: 0.35, pose: 'present', dur: 0.4}, {at: 1.5, pose: 'idle', dur: 0.4}]), face: {expr: 'smug', gaze: gazeAt(t + o, [{at: 13.15, to: 'aside', hold: 0.45}])}}, p, {facing: [0.2, 0, 2]}, 0.4),
        ]}
      />
    ),
  },
  // D · "One. AI writes the safe version." close, a hand up on "One"
  {
    from: 15.0,
    to: 17.6,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        offset={o}
        perf={PERF}
        grade={HALL_GRADE}
        path={new CamPath(front(AISLE, {dist: 1.62, side: 0.08, y: 1.5, ty: 1.5, fov: 37}), 0.3).move(2.6, {fov: 33, pos: [AISLE[0] + 0.02, 1.5, AISLE[2] + 1.58]}, E.inOut)}
        cast={(t, _talk, p) => [
          leo(AISLE, {pose: poses(t, [{at: 0, pose: 'handUp'}, {at: 0.9, pose: 'idle', dur: 0.4}, {at: 1.55, pose: 'chop', dur: 0.35}, {at: 2.2, pose: 'idle', dur: 0.4}]), face: {expr: [{at: 0, expr: 'determined'}, {at: 1.9, expr: 'smug'}], gaze: gazeAt(t + o)}}, p, {facing: [0.05, 0, 2]}, 0.3),
        ]}
      />
    ),
  },
  // E · "And two is worse, because you can't see it." Leo walks up the aisle toward us
  {
    from: 28.2,
    to: 30.9,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        offset={o}
        perf={PERF}
        grade={HALL_GRADE}
        path={new CamPath({pos: [1.5, 1.55, 6.3], target: [1.3, 1.35, 3.4], fov: 40, aperture: 0}, 0.3).move(2.7, {pos: [1.45, 1.55, 6.75], target: [1.3, 1.42, 4.25], fov: 36}, E.inOut)}
        cast={(t, _talk, p) => [
          chase(CENTER, {pose: poses(t, [{at: 0, pose: 'bigVision'}, {at: 1.2, pose: 'present', dur: 0.4}])}, {babble: 0.7}),
          leo([AISLE[0], 0, AISLE[2] + Math.min(0.85, t * 0.36)], {face: {expr: 'smug', gaze: gazeAt(t + o)}}, p, {facing: [0, 0, 1], walking: t < 2.35}, 0.2),
        ]}
      />
    ),
  },
  // F · "AI over-explains." cut to Chase babbling on stage, arms everywhere
  {
    from: 30.9,
    to: 33.0,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        offset={o}
        grade={HALL_GRADE}
        path={new CamPath({pos: [-0.55, 1.2, 2.5], target: [0, 1.62, CENTER[2]], fov: 36, aperture: 0}, 0.3).move(2.1, {fov: 31, pos: [-0.4, 1.22, 2.25]}, E.inOut)}
        cast={(t) => [
          chase(CENTER, {
            pose: poses(t, [
              {at: 0, pose: 'bigVision'},
              {at: 0.45, pose: 'present', dur: 0.3},
              {at: 0.85, pose: 'bigVision', dur: 0.3},
              {at: 1.3, pose: 'handUp', dur: 0.3},
              {at: 1.7, pose: 'bigVision', dur: 0.3},
            ]),
            face: {expr: [{at: 0, expr: 'joy'}, {at: 1.0, expr: 'laugh'}]},
          }, {babble: 1, extra: {held: heldProp('mic', t, {lift: 0.85}), facing: [0.15, 0, 2]}}),
        ]}
      />
    ),
  },
  // G · "He's right about one thing, though." a glance back at the stage, then the smirk
  {
    from: 39.6,
    to: 41.3,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        offset={o}
        perf={PERF}
        grade={HALL_GRADE}
        path={new CamPath(front(AISLE, {dist: 1.62, side: 0.1, y: 1.5, ty: 1.5, fov: 37}), 0.3).move(1.7, {fov: 33.5}, E.inOut)}
        cast={(t, _talk, p) => [
          leo(AISLE, {pose: poses(t, [{at: 0, pose: 'idle'}, {at: 0.2, pose: 'steeple', dur: 0.45}]), face: {expr: [{at: 0, expr: 'doubt'}, {at: 1.0, expr: 'smug'}], gaze: gazeAt(t + o, [{at: 39.75, to: 'aside', hold: 0.55}])}}, p, {facing: [0.05, 0, 2]}, 0),
        ]}
      />
    ),
  },
  // H · the twist: "Autopilot works. On planes. Because there's still a pilot." AUTO glitches and falls off the wall
  {
    from: 41.3,
    to: 46.3,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        setNode={<GuruStageSet autoFall={44.82 - o} />}
        offset={o}
        perf={PERF}
        grade={HALL_GRADE}
        path={new CamPath({pos: [0.6, 1.62, 5.3], target: [0.0, 1.78, -1.6], fov: 46, aperture: 0}, 0.3)
          .move(3.2, {pos: [0.55, 1.6, 4.8], fov: 40}, E.inOut)
          .move(0.62, {target: [-0.1, 1.15, -1.6], fov: 41}, E.inOut)
          .move(0.88, {pos: [0.85, 1.6, 4.7], target: [1.55, 1.75, -2.2], fov: 38}, E.inOut)}
        cast={(t) => {
          const gt = t + o;
          const fell = gt >= 44.9;
          return [
            chase(CENTER, {
              pose: poses(t, [
                {at: 0, pose: 'bigVision'},
                {at: 1.7, pose: 'present', dur: 0.4},
                {at: 2.9, pose: 'bigVision', dur: 0.35},
                {at: 3.65, pose: 'slump', dur: 0.5},
              ]),
              face: {expr: fell ? [{at: 3.6, expr: 'shock'}] : 'joy', gaze: fell ? [-0.6, -0.7] : [0, 0]},
            }, {babble: gt < 43.9 ? 0.8 : 0, extra: {held: heldProp('mic', t, {lift: fell ? 0.2 : 0.75}), facing: [0.1, 0, 2]}}),
          ];
        }}
      />
    ),
  },
  // I · "The pilot is whoever decides where people stop watching. Nobody can sell you that from a stage." PILOT in lime behind him
  {
    from: 46.3,
    to: 51.0,
    node: (o) => (
      <LeoStage
        set="udm-guru-stage"
        setNode={<GuruStageSet autoFall={44.82 - o} />}
        offset={o}
        perf={PERF}
        grade={HALL_GRADE}
        path={new CamPath(front(AISLE, {dist: 1.65, side: 0.45, y: 1.45, ty: 1.55, fov: 34}), 0.3).orbit(4.7, {center: [AISLE[0], 1.5, AISLE[2]], degrees: -14, fov: 29, ease: E.inOut})}
        cast={(t, _talk, p) => [
          chase(CENTER, {pose: 'slump', face: {expr: 'worried', gaze: [-0.5, 0.5]}}, {extra: {held: heldProp('mic', t, {lift: 0.15})}}),
          leo(AISLE, {
            pose: poses(t, [
              {at: 0, pose: 'idle'},
              {at: 0.1, pose: 'present', dur: 0.4},
              {at: 1.4, pose: 'idle', dur: 0.4},
              {at: 2.4, pose: 'chop', dur: 0.3},
              {at: 3.4, pose: 'handsLow', dur: 0.5},
            ]),
            face: {expr: [{at: 0, expr: 'determined'}, {at: 3.6, expr: 'smug'}], gaze: gazeAt(t + o, [{at: 46.45, to: 'aside', hold: 0.4}])},
          }, p, {facing: [0.1, 0, 2]}, 0.5),
        ]}
      />
    ),
  },
  // J · the street: "So I don't ask Claude to make my videos. I ask it to judge them." phone in hand, eyes up on "judge"
  {
    from: 51.0,
    to: 55.1,
    node: (o) => (
      <LeoStage
        set="udm-street"
        offset={o}
        perf={PERF}
        grade={STREET_GRADE}
        path={new CamPath({pos: [LAMP[0] + 0.55, 1.75, LAMP[2] + 2.3], target: [LAMP[0], 1.42, LAMP[2]], fov: 38, aperture: 0}, 0.3).move(4.1, {pos: [LAMP[0] + 0.3, 1.66, LAMP[2] + 1.75], fov: 32}, E.inOut)}
        cast={(t, _talk, p) => {
          const gt = t + o;
          const looking = gt < 54.3;
          return [
            leo(LAMP, {face: {expr: looking ? 'neutral' : 'smug', gaze: looking ? [0.05, 0.75] : gazeAt(gt)}}, p, {facing: [0.15, 0, 2], held: heldProp('phone', t, {lift: looking ? 0 : 0.25 * k(gt, 54.3, 54.6)})}, 0),
          ];
        }}
      />
    ),
  },
  // K · "Next time a guy on a stage tells you…" close, a lean in, the smirk; the loop hands it to Chase
  {
    from: 60.25,
    to: END,
    node: (o) => (
      <LeoStage
        set="udm-street"
        offset={o}
        perf={PERF}
        grade={STREET_GRADE}
        path={new CamPath(front(LAMP, {dist: 1.7, side: -0.12, y: 1.5, ty: 1.5, fov: 37}), 0.3).move(END - 60.25, {fov: 31, pos: [LAMP[0] - 0.04, LAMP[1] + 1.5, LAMP[2] + 1.5]}, E.inOut)}
        cast={(t, _talk, p) => [
          leo(LAMP, {pose: poses(t, [{at: 0, pose: 'idle'}, {at: 0.25, pose: 'present', dur: 0.45}, {at: 1.35, pose: 'idle', dur: 0.5}]), face: {expr: [{at: 0, expr: 'smug'}, {at: 1.3, expr: 'doubt'}], gaze: gazeAt(t + o), blink: t < 1.6}}, p, {facing: [0.1, 0, 2]}, 0.3),
        ]}
      />
    ),
  },
];

/* ───────────── captions ───────────── */
const CAP_Y: [number, number, number][] = [
  [8.5, 12.9, 1520],
  [17.6, 28.2, 1690],
  [33.0, 39.6, 1690],
  [57.85, 60.25, 1640],
];
const capY = (t: number) => CAP_Y.find(([a, b]) => t >= a && t < b)?.[2] ?? 1430;
const CAP_HIDE: [number, number][] = [[55.1, 57.85]]; // the prompt is typed on screen
const LEO_KEYS = ['bought', 'pitch', '70%', 'one', 'second', 'big', 'screen', 'safe', 'same', 'story', 'worse', 'see', 'over-explains', '28%', 'few', 'words', '43', '51', 'autopilot', 'works', 'planes', 'pilot', 'nobody', 'stage', 'claude', 'judge', 'cut', 'line'];
const CHASE_KEYS = ['ai', 'all', 'autopilot!', 'autopilot'];

/* ───────────── sound ───────────── */
const M3 = (f: string) => `audio/sfx/mix3d/${f}.mp3`;
const SFX_GAIN = 0.7;
const TWIST_A = 41.3;
const TWIST_B = 45.4;
const musicVol = (gf: number, base: number) => {
  let m = -90;
  for (let i = gf - 6; i <= gf + 6; i += 3) m = Math.max(m, ENV[i] ?? -90);
  return base * (m > -34 ? 0.5 : 1);
};
const inHall = (t: number) => t < 8.5 || (t >= 12.9 && t < 17.6) || (t >= 28.2 && t < 33.0) || (t >= 39.6 && t < 51.0);
const onStreet = (t: number) => t >= 51.0;
export const SoundTrack: React.FC<{voice?: boolean}> = ({voice = true}) => (
  <>
    {voice && <Audio src={staticFile('undiamas/udm-autopilot.mp3')} />}
    <Sequence durationInFrames={Math.round(TWIST_A * FPS)}>
      <Audio src={staticFile('undiamas/music/nba-type.mp3')} volume={(f) => musicVol(f, 0.22) * (1 - k(f / FPS, TWIST_A - 0.5, TWIST_A))} />
    </Sequence>
    <Sequence from={Math.round((TWIST_A - 0.2) * FPS)} durationInFrames={Math.round((TWIST_B - TWIST_A + 0.6) * FPS)}>
      <Audio src={staticFile(M3('low-drone'))} volume={(f) => 0.3 * Math.min(k(f / FPS, 0, 0.4), 1 - k(f / FPS, TWIST_B - TWIST_A + 0.1, TWIST_B - TWIST_A + 0.6))} />
    </Sequence>
    <Sequence from={Math.round(TWIST_B * FPS)}>
      <Audio
        src={staticFile('undiamas/music/nba-type.mp3')}
        startFrom={Math.round(TWIST_A * FPS)}
        volume={(f) => musicVol(f + Math.round(TWIST_B * FPS), 0.22) * k(f / FPS, 0, 0.3) * (1 - k(f / FPS + TWIST_B, END - 0.5, END))}
      />
    </Sequence>
    {/* the hall: a crowd murmur, loud while Chase sells, low under Leo */}
    <Audio src={staticFile(M3('bed-multitud'))} loop volume={(f) => (f / FPS < 4.6 ? 0.13 : inHall(f / FPS) ? 0.045 : 0)} />
    <Audio src={staticFile(M3('bed-lluvia-suave'))} loop volume={(f) => (onStreet(f / FPS) ? 0.11 : 0.035)} />
    {CUES.map((c, i) => (
      <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={c.dur ? Math.round(c.dur * FPS) : undefined}>
        <Audio src={staticFile(`${c.src}.mp3`)} startFrom={c.from ? Math.round(c.from * FPS) : undefined} toneFrequency={c.tone} volume={(f) => SFX_GAIN * (c.dur ? c.vol * (1 - k(f / FPS, c.dur - 0.25, c.dur)) : c.vol)} />
      </Sequence>
    ))}
  </>
);
/** Sound only (fast mix checks). */
export const AutopilotSound: React.FC<{voice?: boolean}> = ({voice = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <SoundTrack voice={voice} />
  </AbsoluteFill>
);

const Drift: React.FC<{t: number; a: number; b: number; amt?: number; children: React.ReactNode}> = ({t, a, b, amt = 0.08, children}) => (
  <AbsoluteFill style={{transform: `scale(${1 + amt * eInOut(k(t, a, b))})`}}>{children}</AbsoluteFill>
);

/** Impact flash + 6-frame shake when AUTO hits the stage. */
const Impact: React.FC<{t: number; at: number}> = ({t, at}) => {
  const d = t - at;
  if (d < 0 || d > 0.35) return null;
  return <AbsoluteFill style={{background: '#FFFFFF', opacity: 0.32 * (1 - clamp01(d / 0.18)), mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};
const shake = (t: number, at: number) => {
  const d = t - at;
  if (d < 0 || d > 0.3) return 'none';
  const a = 14 * (1 - d / 0.3);
  return `translate(${(a * Math.sin(d * 120)).toFixed(1)}px, ${(a * 0.7 * Math.cos(d * 97)).toFixed(1)}px)`;
};

/* ───────────── the film ───────────── */
export const Autopilot: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const on = (a: number, b: number) => frame >= Math.round(a * FPS) && frame < Math.round(b * FPS);
  const in3D = SHOTS.some((s) => on(s.from, s.to));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: shake(t, 45.42)}}>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={Math.round(s.from * FPS)} durationInFrames={Math.min(AUTOPILOT_FRAMES, Math.round(s.to * FPS)) - Math.round(s.from * FPS)}>
            {s.node(s.from)}
          </Sequence>
        ))}
      </AbsoluteFill>

      {/* graphic beats */}
      {on(8.5, 12.9) && (
        <Drift t={t} a={8.5} b={12.9} amt={0.1}>
          <RetentionDrop t={t} a={9.3} b={12.9} />
        </Drift>
      )}
      {on(17.6, 28.2) && (
        <Drift t={t} a={24.0} b={28.2} amt={0.12}>
          <TwoVideos t={t} a={17.6} same={18.98} aOn={19.2} aPay={19.55} bOn={19.75} bWait={20.0} bars={20.35} n1={20.84} n2={23.45} x14={25.3} b={28.2} />
        </Drift>
      )}
      {on(33.0, 39.6) && (
        <Drift t={t} a={33.0} b={39.6}>
          <TextCompare t={t} a={33.0} n1={35.4} right={36.8} n2={38.28} n2b={39.06} b={39.6} />
        </Drift>
      )}
      {on(55.1, 57.85) && (
        <Drift t={t} a={55.1} b={57.85} amt={0.1}>
          <ChatPrompt t={t} a={55.1} paste={55.16} type0={55.24} type1={57.5} b={57.85} prompt="If you didn't know me, where would you stop watching?" />
        </Drift>
      )}
      {on(57.85, 60.25) && (
        <Drift t={t} a={57.85} b={60.25}>
          <ScriptCut t={t} a={57.85} cut0={58.24} cut1={58.72} glow={59.3} b={60.25} />
        </Drift>
      )}
      <Impact t={t} at={45.42} />

      <Chapter t={t} a={15.0} b={19.4} n="01" label="THE SAFE VERSION" />
      <Chapter t={t} a={30.9} b={35.0} n="02" label="TOO MANY WORDS" />
      <Chapter t={t} a={51.0} b={54.6} n="→" label="THE FIX" />

      {in3D && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 760, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.55))', pointerEvents: 'none'}} />}
      <Captions t={t} words={CHASE_WORDS} keywords={CHASE_KEYS} accent={CORAL} y={capY} safe={false} />
      <Captions t={t} words={LEO_WORDS} keywords={LEO_KEYS} hide={CAP_HIDE} y={capY} safe={false} />
      <FrameCounter frame={frame} />
      <SoundTrack />
    </AbsoluteFill>
  );
};
