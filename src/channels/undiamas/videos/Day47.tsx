/**
 * FIRST FRAME · «Day 47» (EN story Short, 62.59 s = 3756 frames @ 60 fps). Cast: Young Leo (flashback), Leo (today).
 * Narration: public/undiamas/udm-day47.mp3 (ElevenLabs, tightened ×1.05: 69.3 → 62.6 s); words:
 * src/data/narration/udm-day47.json. Script: guiones/undiamas/day-47.en.txt. Structure: STORY_SHORTS.md.
 * Sound: long/day47Cues.ts (repetition-audited).
 *
 * The story: day 46, Young Leo has typed his password to delete the channel. 45 videos, best one 200 views. Every
 * morning the same table and mug, every night one question to Claude, one sticky note a day; the views never move.
 * Behind the laptop he sees the wall of 45 notes, closes the box, posts one more, sleeps. Day 47: 380, 6,000, then
 * 41,000 and one comment, "I needed this today". Match cut to Leo today, same table framing: "I didn't need a better
 * video that night. I needed day forty-seven." The last line ("…because") loops into the hook on the frame-0 framing.
 *
 * Look: apartment and studio in the film look (cast lit by the set); a day/time/place stamp replaces the FRAME
 * counter. Full-frame impacts: 2 (frame 0, the match cut).
 * Timeline (s): A hook 0–3.79 · G1 delete box –6.40 · G2 45 videos –10.45 · B window –12.85 · C1–C3 mornings –16.45 ·
 * G3 the question –21.05 · G4 the note board –29.45 · D looks up –31.95 · E the wall –35.0 · F posts, sleeps –38.45 ·
 * G morning 380 –41.75 · H the ladder –46.6 · I the comment –49.35 · J same table –52.06 · K today (match cut)
 * –55.93 · L the lesson –60.15 · M "post one more" –61.75 · N loop to frame 0 –62.59.
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Actor3D } from "../../../world3d/Stage3D";
import type { FilmSpec } from "../../../world3d/film";
import { coldOpen } from "../../../world3d/shots";
import { poseAt, type PoseKey } from "../../../characters/poses";
import type { FaceExpr } from "../../../characters/Face";
import narration from "../../../data/narration/udm-day47.json";
import { C, clamp01, eInOut, eOut, k } from "../ff/kit";
import { Captions, type Word } from "../ff/Captions";
import { ChatPrompt } from "../ff/Beats";
import {
  CommentCard,
  DeleteDialog,
  NoteBoard,
  ProfileGrid,
  Stamp,
  ViewsLadder,
  type StampKey,
  type ViewStep,
} from "../ff/BeatsStory";
import { CamPath, E, LeoStage, type CamState } from "../ff/Shots";
import { makePerformance, type Perf } from "../ff/motion";
import { eyeDarts, sipCurve, weightShift, type Glance } from "../ff/acting";
import { FILM, FILM_GRADE } from "../ff/film";
import { heldProp } from "../props/Props";
import { APARTMENT, ApartmentSet } from "../sets/Apartment";
import { NoteWall } from "../sets/NoteWall";
import { STUDIO } from "../sets/Studio";
import { CUES } from "../long/day47Cues";
import "../characters/VinylPerson";
import "../characters/cast";

const FPS = 60;
export const DAY47_FRAMES = 3756;
const END = DAY47_FRAMES / FPS;
const WORDS = (narration as { words: Word[] }).words;
const ENV = (narration as { envelopeDb: number[] }).envelopeDb;
/** Words today-Leo hits with a hand (global s). */
const ACCENTS = [52.69, 54.39, 55.27, 56.73, 57.91, 59.27, 60.43, 60.95];
const PERF = makePerformance(ENV, ACCENTS);
const PLATE = "undiamas/plate-apartment.jpg";

/* ───────────── look ───────────── */
export const APT_NIGHT: FilmSpec = {
  ...FILM["udm-apartment"],
  cast: {
    key: { color: "#C8D8FF", az: 75, shadow: "#1E2238", shade: 0.5, wrap: 70 },
    rims: [
      { color: "#FFB870", az: 345, k: 0.6, width: 9 },
      { color: "#FFD39A", az: 255, k: 0.32, width: 7 },
    ],
  },
};
const APT_DAY: FilmSpec = {
  ...FILM["udm-apartment"],
  env: {
    top: "#9AA8C4",
    horizon: "#C8CCD6",
    bottom: "#4A3E34",
    intensity: 0.8,
  },
  lightBoost: 1.15,
  cast: {
    key: {
      color: "#F4EEE6",
      az: 200,
      shadow: "#3A3648",
      shade: 0.42,
      wrap: 80,
    },
    rims: [{ color: "#E6EEFF", az: 160, k: 0.55, width: 9 }],
  },
};
export const NIGHT_GRADE = { ...FILM_GRADE, brightness: 1.08 };
const DAWN_GRADE = {
  ...FILM_GRADE,
  brightness: 0.98,
  saturation: 0.9,
  wash: "#3A4A70",
  washOpacity: 0.12,
};
const DAY_GRADE = { ...FILM_GRADE, brightness: 1.06 };
const HERO_GRADE = FILM_GRADE;

/* ───────────── cast ───────────── */
type Rig = Actor3D["rig"];
type V3 = [number, number, number];
type ExprKey = { at: number; expr: FaceExpr };
const poses = (t: number, keys: PoseKey[]) => poseAt(t, keys) as Rig["pose"];
const exprAt = (t: number, keys: ExprKey[]): FaceExpr =>
  [...keys].reverse().find((x) => t >= x.at)?.expr ?? keys[0].expr;
const YF = APARTMENT.front as V3;
const DESK = APARTMENT.desk as V3;
const WIN = APARTMENT.window as V3;

/** Young Leo (flashback): silent (the voice is today-Leo's), mouth closed. */
const young = (
  at: V3,
  o: {
    pose?: Rig["pose"];
    expr: FaceExpr;
    gaze?: [number, number];
    held?: Actor3D["held"];
    sit?: boolean;
    facing?: V3;
    blink?: boolean;
  },
): Actor3D => ({
  at,
  height: 1.75,
  facing: o.facing ?? [0.15, 0, 2],
  held: o.held,
  rig: {
    role: "male",
    rigStyle: "udm-young",
    pose: o.pose,
    ...(o.sit ? { sit: 1 } : {}),
    face: {
      expr: o.expr,
      gaze: o.gaze ?? [0, 0],
      talk: 0,
      blink: o.blink ?? true,
    },
  } as Rig,
});
/** Leo today, talking with the real voice. `g` scales the hand gesture (0 when a hand is busy). */
const leo = (
  at: V3,
  rig: Partial<Rig> & { face?: Rig["face"] },
  p?: Perf,
  extra: Partial<Actor3D> = {},
  g = 1,
): Actor3D => ({
  at,
  height: 1.75,
  facing: [0.1, 0, 2],
  ...extra,
  rig: {
    role: "male",
    rigStyle: "udm-vinyl",
    ...rig,
    gesture: (p?.gesture ?? 0) * g,
    nod: p?.nod ?? 0,
    face: {
      expr: "smug",
      ...rig.face,
      talk: p?.talk ?? 0,
      mouth: p?.mouth ?? 0,
    },
  },
});
const gazeAt = (gt: number, glances: Glance[] = []) =>
  eyeDarts(gt, "leo-d47", glances);

/** A camera in front of someone who faces +z. */
const front = (
  a: V3,
  o: {
    dist: number;
    side?: number;
    y?: number;
    ty?: number;
    tx?: number;
    fov: number;
  },
): CamState => ({
  pos: [a[0] + (o.side ?? 0) + (o.tx ?? 0), a[1] + (o.y ?? 1.5), a[2] + o.dist],
  target: [a[0] + (o.tx ?? 0), a[1] + (o.ty ?? 1.45), a[2]],
  fov: o.fov,
  aperture: 0,
});

/** The apartment with the 45-note wall (`count` notes up on that day). */
export const aptSet = (
  variant: "night" | "day",
  count: number,
  glow?: number | ((t: number) => number),
  glows = true,
) => (
  <>
    <ApartmentSet variant={variant} stickyWall={false} glows={glows} />
    <NoteWall count={count} glow={glow} />
  </>
);

/* ───────────── shots ───────────── */
type Shot = { from: number; to: number; node: (o: number) => React.ReactNode };

// A · frame 0: Young Leo's face lit by the phone, the delete box open, camera already moving, punch at 0.75.
const OPEN = coldOpen(YF, 3.79, { h: 1.75, side: 1, punch: 0.75, dist: 1.5 });
const OPEN0 = OPEN.at(0);
/** Frame-0 Young Leo (also the loop's last shot). */
const youngOpen = (t: number, loopEnd = false) =>
  young([YF[0] + weightShift(t, "y0"), 0, YF[2]], {
    expr: loopEnd
      ? "worried"
      : exprAt(t, [
          { at: 0, expr: "worried" },
          { at: 0.32, expr: "determined" },
          { at: 2.3, expr: "sad" },
        ]),
    gaze: loopEnd || t < 2.25 ? [0.05, 0.5] : [0, 0.05],
    held: heldProp("phone", t, { lift: 0.4 }),
    blink: !loopEnd && t > 0.6,
  });

// N · the last 0.84 s: the camera glides into frame 0's starting position (the loop has no cut in motion).
const LOOP_DUR = END - 61.75;
const LOOP = new CamPath(
  {
    ...OPEN0,
    pos: [OPEN0.pos[0] + 0.18, OPEN0.pos[1] + 0.02, OPEN0.pos[2] + 0.3],
    fov: 40,
  },
  0.6,
).move(LOOP_DUR, OPEN0, E.in);

const SHOTS: Shot[] = [
  {
    from: 0,
    to: 3.79,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        setNode={aptSet("night", 45)}
        offset={o}
        perf={PERF}
        film={APT_NIGHT}
        grade={NIGHT_GRADE}
        path={OPEN}
        cast={(t) => [youngOpen(t)]}
      />
    ),
  },
  // B · "My friends had stopped asking": alone at the window, the city behind the blinds, phone low
  {
    from: 10.45,
    to: 12.85,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        setNode={aptSet("night", 45)}
        offset={o}
        film={APT_NIGHT}
        grade={NIGHT_GRADE}
        path={new CamPath(
          {
            pos: [0.75, 1.5, 1.65],
            target: [-0.35, 1.12, -1.2],
            fov: 46,
            aperture: 0,
          },
          0.4,
        ).move(2.4, { pos: [0.6, 1.48, 1.35], fov: 43 }, E.inOut)}
        cast={(t) => [
          young([-0.28 + weightShift(t, "yb"), 0, -1.0], {
            expr: "sad",
            gaze: [0.25, 0.5],
            held: heldProp("phone", t, { lift: 0.05 }),
            facing: [0.45, 0, 2],
          }),
        ]}
      />
    ),
  },
  // C1–C3 · "every morning before work, same table, same mug": three jump cuts at the folding table, DAY 1 → 9 → 23
  ...[
    {
      from: 12.85,
      to: 14.05,
      notes: 1,
      cam: new CamPath(
        {
          pos: [-0.05, 1.3, 0.62],
          target: [0.72, 1.0, -0.95],
          fov: 40,
          aperture: 0,
        },
        0.4,
      ).move(1.2, { fov: 38 }, E.inOut),
      sip: 0.35,
      expr: "neutral" as FaceExpr,
    },
    {
      from: 14.05,
      to: 15.25,
      notes: 9,
      cam: new CamPath(
        {
          pos: [1.42, 1.22, 0.25],
          target: [0.78, 1.05, -0.95],
          fov: 36,
          aperture: 0,
        },
        0.4,
      ).move(1.2, { pos: [1.38, 1.22, 0.15] }, E.inOut),
      sip: 99,
      expr: "determined" as FaceExpr,
    },
    {
      from: 15.25,
      to: 16.45,
      notes: 23,
      cam: new CamPath(
        {
          pos: [0.4, 1.2, 0.05],
          target: [0.8, 1.05, -0.95],
          fov: 31,
          aperture: 0,
        },
        0.4,
      ).move(1.2, { fov: 29 }, E.inOut),
      sip: 0.35,
      expr: "determined" as FaceExpr,
    },
  ].map(
    (c): Shot => ({
      from: c.from,
      to: c.to,
      node: (o) => (
        <LeoStage
          set="udm-apartment"
          variant="day"
          setNode={aptSet("day", c.notes)}
          offset={o}
          film={APT_DAY}
          grade={DAWN_GRADE}
          path={c.cam}
          cast={(t) => [
            young(DESK, {
              sit: true,
              expr: c.expr,
              gaze: t < c.sip ? [0.35, 0.25] : [0.3, 0.2],
              // a small raise of the mug, not a full sip: a sip puts the cup across Young Leo's face (faces stay on)
              held: heldProp("coffee", t, { lift: 0.35 * sipCurve(t, c.sip) }),
              facing: [0.25, 0, 2],
            }),
          ]}
        />
      ),
    }),
  ),
  // D · day 46 again: he looks up from the phone, past us, at the wall behind the laptop
  {
    from: 29.45,
    to: 31.95,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        setNode={aptSet("night", 45)}
        offset={o}
        film={APT_NIGHT}
        grade={NIGHT_GRADE}
        path={new CamPath(
          front(YF, { dist: 1.7, side: 0.3, y: 1.5, ty: 1.45, fov: 35 }),
          0.4,
        ).move(2.5, { fov: 31 }, E.inOut)}
        cast={(t) => [
          young([YF[0] + weightShift(t, "yd"), 0, YF[2]], {
            expr: exprAt(t, [
              { at: 0, expr: "sad" },
              { at: 0.55, expr: "doubt" },
              { at: 1.65, expr: "shock" },
            ]),
            gaze: t < 0.4 ? [0.05, 0.5] : [-0.45, -0.3],
            held: heldProp("phone", t, {
              lift: 0.4 * (1 - eOut(k(t, 0.4, 1.0))),
            }),
          }),
        ]}
      />
    ),
  },
  // E · the wall: up from the laptop glow to 45 notes, the wall warms up
  {
    from: 31.95,
    to: 35.0,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        setNode={aptSet("night", 45, (t) => eOut(k(t, 0.15, 1.6)), false)}
        offset={o}
        film={APT_NIGHT}
        grade={NIGHT_GRADE}
        path={new CamPath({ pos: [0.75, 1.12, -0.2], target: [0.75, 1.28, -1.585], fov: 44, aperture: 0 }, 0.3)
          .move(1.3, { pos: [0.42, 1.52, -0.58], target: [0.42, 1.56, -1.585], fov: 42 }, E.inOut)
          .move(1.75, { pos: [1.08, 1.5, -0.62], target: [1.08, 1.52, -1.585], fov: 40 }, E.inOut)}
        cast={() => []}
      />
    ),
  },
  // F · "I closed the box. Posted one more. Went to sleep."
  {
    from: 35.0,
    to: 38.45,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        setNode={aptSet("night", 45, 0.35)}
        offset={o}
        film={APT_NIGHT}
        grade={NIGHT_GRADE}
        path={new CamPath(
          front(YF, { dist: 1.7, side: 0.38, y: 1.46, ty: 1.35, fov: 36 }),
          0.4,
        ).move(
          3.45,
          { pos: [YF[0] + 0.5, 1.5, YF[2] + 2.0], fov: 40 },
          E.inOut,
        )}
        cast={(t) => {
          const gt = t + o;
          const lift =
            gt < 36.2
              ? 0.3
              : gt < 37.1
                ? 0.3 + 0.3 * eOut(k(gt, 36.2, 36.5))
                : 0.6 * (1 - eInOut(k(gt, 37.1, 37.6)));
          return [
            young([YF[0] + weightShift(t, "yf"), 0, YF[2]], {
              expr: exprAt(gt, [
                { at: 35.0, expr: "determined" },
                { at: 36.8, expr: "peace" },
              ]),
              gaze: gt < 37.1 ? [0.05, 0.45] : [0.1, 0.1],
              held: heldProp("phone", t, { lift }),
            }),
          ];
        }}
      />
    ),
  },
  // G · day 47, morning light through the blinds: 380 (the phone pops up as an inset)
  {
    from: 38.45,
    to: 41.75,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        variant="day"
        setNode={aptSet("day", 45)}
        offset={o}
        film={APT_DAY}
        grade={DAY_GRADE}
        path={new CamPath(
          {
            pos: [-0.05, 1.5, 0.75],
            target: [-0.32, 1.42, -1.0],
            fov: 38,
            aperture: 0,
          },
          0.4,
        ).move(3.3, { pos: [-0.12, 1.5, 0.55], fov: 35 }, E.inOut)}
        cast={(t) => {
          const gt = t + o;
          return [
            young([-0.28 + weightShift(t, "yg"), 0, -1.0], {
              expr: exprAt(gt, [
                { at: 38.45, expr: "neutral" },
                { at: 39.25, expr: "shock" },
                { at: 40.6, expr: "joy" },
              ]),
              gaze: gt < 39.0 ? [0.3, 0.1] : [0.25, 0.5],
              held: heldProp("phone", t, {
                lift: 0.15 + 0.3 * eOut(k(gt, 38.9, 39.3)),
              }),
              facing: [0.45, 0, 2],
            }),
          ];
        }}
      />
    ),
  },
  // J · "I read it at the same table. Same mug." — C1's framing again (the callback)
  {
    from: 49.35,
    to: 52.06,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        variant="day"
        setNode={aptSet("day", 45)}
        offset={o}
        film={APT_DAY}
        grade={DAY_GRADE}
        path={new CamPath(
          {
            pos: [-0.05, 1.3, 0.62],
            target: [0.72, 1.0, -0.95],
            fov: 40,
            aperture: 0,
          },
          0.4,
        ).move(2.71, { pos: [0.05, 1.28, 0.45], fov: 36 }, E.inOut)}
        cast={(t) => [
          young(DESK, {
            sit: true,
            expr: exprAt(t + o, [
              { at: 49.35, expr: "peace" },
              { at: 50.6, expr: "smile" },
            ]),
            gaze: [0.35, 0.25],
            held: heldProp("coffee", t, { lift: sipCurve(t, 1.95) }),
            facing: [0.25, 0, 2],
          }),
        ]}
      />
    ),
  },
  // K · the match cut: today, the studio, same framing, same mug. "I didn't need a better video that night…"
  {
    from: 52.06,
    to: 55.93,
    node: (o) => (
      <LeoStage
        set="udm-studio"
        variant="hero"
        offset={o}
        perf={PERF}
        film={FILM["udm-studio-hero"]}
        grade={HERO_GRADE}
        path={new CamPath(
          {
            pos: [STUDIO.chair[0] - 0.8, 1.3, STUDIO.chair[2] + 1.57],
            target: [STUDIO.chair[0] - 0.03, 1.0, STUDIO.chair[2]],
            fov: 40,
            aperture: 0,
          },
          0.4,
        )
          .move(
            1.9,
            {
              pos: [STUDIO.chair[0] - 0.62, 1.27, STUDIO.chair[2] + 1.4],
              fov: 37,
            },
            E.inOut,
          )
          .move(
            1.97,
            {
              pos: [STUDIO.chair[0] - 0.35, 1.24, STUDIO.chair[2] + 1.25],
              target: [STUDIO.chair[0], 1.12, STUDIO.chair[2]],
              fov: 30,
            },
            E.inOut,
          )}
        cast={(t, _talk, p) => [
          leo(
            STUDIO.chair as V3,
            {
              sit: 1,
              face: {
                expr: exprAt(t + o, [
                  { at: 52.06, expr: "peace" },
                  { at: 53.6, expr: "smug" },
                  { at: 54.3, expr: "determined" },
                ]),
                gaze: gazeAt(t + o, [{ at: 52.5, to: "recall", hold: 0.6 }]),
              },
            } as Partial<Rig>,
            p,
            { facing: [0.25, 0, 2], held: heldProp("coffee", t, { lift: 0 }) },
            0,
          ),
        ]}
      />
    ),
  },
  // L · "Nobody can promise you're next. Quitting is the only sure no."
  {
    from: 55.93,
    to: 60.15,
    node: (o) => (
      <LeoStage
        set="udm-studio"
        variant="hero"
        offset={o}
        perf={PERF}
        film={FILM["udm-studio-hero"]}
        grade={HERO_GRADE}
        path={new CamPath(
          front(STUDIO.front as V3, {
            dist: 1.75,
            side: 0.36,
            y: 1.48,
            ty: 1.4,
            fov: 34,
          }),
          0.4,
        ).move(
          4.22,
          {
            pos: [STUDIO.front[0] + 0.22, 1.5, STUDIO.front[2] + 1.55],
            fov: 30,
          },
          E.inOut,
        )}
        cast={(t, _talk, p) => {
          const gt = t + o;
          return [
            leo(
              [STUDIO.front[0] + weightShift(t, "l"), 0, STUDIO.front[2]],
              {
                pose: poses(gt, [
                  { at: 55.93, pose: "idle" },
                  { at: 56.55, pose: "handUp", dur: 0.35 },
                  { at: 57.6, pose: "idle", dur: 0.45 },
                  { at: 59.05, pose: "chop", dur: 0.3 },
                  { at: 59.85, pose: "idle", dur: 0.4 },
                ]),
                face: {
                  expr: exprAt(gt, [
                    { at: 55.93, expr: "neutral" },
                    { at: 57.9, expr: "determined" },
                  ]),
                  gaze: gazeAt(gt, [{ at: 56.1, to: "aside", hold: 0.4 }]),
                },
              },
              p,
              { facing: [0.15, 0, 2] },
              0.6,
            ),
          ];
        }}
      />
    ),
  },
  // M · "So post one more tonight," — he leans in to the lens
  {
    from: 60.15,
    to: 61.75,
    node: (o) => (
      <LeoStage
        set="udm-studio"
        variant="hero"
        offset={o}
        perf={PERF}
        film={FILM["udm-studio-hero"]}
        grade={HERO_GRADE}
        path={new CamPath(
          front(STUDIO.front as V3, {
            dist: 1.6,
            side: 0.25,
            y: 1.5,
            ty: 1.45,
            fov: 31,
          }),
          0.4,
        ).move(1.6, { fov: 27.5 }, E.out)}
        cast={(t, _talk, p) => [
          leo(
            STUDIO.front as V3,
            {
              pose: poses(t + o, [
                { at: 60.15, pose: "idle" },
                { at: 60.35, pose: "handsLow", dur: 0.4 },
              ]),
              face: { expr: "smile", gaze: [0, 0] },
            },
            p,
            { facing: [0.15, 0, 2] },
            0.4,
          ),
        ]}
      />
    ),
  },
  // N · back to the night, frame 0's framing: the loop
  {
    from: 61.75,
    to: END,
    node: (o) => (
      <LeoStage
        set="udm-apartment"
        setNode={aptSet("night", 45)}
        offset={o}
        film={APT_NIGHT}
        grade={NIGHT_GRADE}
        path={LOOP}
        cast={(t) => [youngOpen(t + o - END, true)]}
      />
    ),
  },
];

/* ───────────── overlay data ───────────── */
const STAMPS: StampKey[] = [
  { at: 0, day: "DAY 46", time: "23:10", place: "MY ROOM" },
  { at: 12.85, day: "DAY 1", time: "05:40", place: "BEFORE WORK" },
  { at: 14.05, day: "DAY 9", time: "05:40", place: "BEFORE WORK" },
  { at: 15.25, day: "DAY 23", time: "05:41", place: "BEFORE WORK" },
  { at: 16.45, day: "DAY 23", time: "23:30", place: "ONE QUESTION" },
  { at: 29.45, day: "DAY 46", time: "23:12", place: "MY ROOM" },
  { at: 38.45, day: "DAY 47", time: "07:30", place: "MY ROOM" },
  { at: 41.75, day: "DAY 47", time: "12:15", place: "LUNCH BREAK" },
  { at: 43.85, day: "DAY 48", time: "07:40", place: "MY ROOM" },
  { at: 49.35, day: "DAY 48", time: "07:52", place: "SAME TABLE" },
  { at: 52.06, day: "TODAY", time: "23:10", place: "THE STUDIO" },
  { at: 61.75, day: "DAY 46", time: "23:10", place: "MY ROOM" },
];
const STAMP_HIDE: [number, number][] = [[21.05, 29.45]]; // the note board counts the days itself
const STEPS: ViewStep[] = [
  { at: 39.21, v: 380 },
  { at: 42.67, v: 6048 },
  { at: 45.45, v: 41327 },
];
const CAP_HIDE: [number, number][] = [
  [18.9, 21.0], // the question is typed on screen
  [21.2, 24.6], // the first three notes say the words
  [47.95, 49.3], // the comment types
];
const KEYWORDS = [
  "deleted",
  "channel",
  "worked",
  "delete",
  "45",
  "200",
  "stopped",
  "every",
  "claude",
  "better",
  "tomorrow",
  "sticky",
  "never",
  "wall",
  "couldn't",
  "posted",
  "380",
  "best",
  "6000",
  "41000",
  "needed",
  "today",
  "same",
  "47",
  "promise",
  "quitting",
  "no",
  "post",
];

/* ───────────── sound ───────────── */
const SFX_GAIN = 0.7;
const TURN = 31.95;
const musicVol = (gf: number, base: number) => {
  let m = -90;
  for (let i = gf - 6; i <= gf + 6; i += 3) m = Math.max(m, ENV[i] ?? -90);
  return base * (m > -34 ? 0.55 : 1);
};
export const SoundTrack: React.FC<{ voice?: boolean }> = ({ voice = true }) => (
  <>
    {voice && <Audio src={staticFile("undiamas/udm-day47.mp3")} />}
    {/* the grind: a lonely routine bed, gone by the wall */}
    <Sequence durationInFrames={Math.round((TURN + 0.4) * FPS)}>
      <Audio
        src={staticFile("audio/music/el/soledad-1-rutina.mp3")}
        volume={(f) =>
          musicVol(f, 0.34) *
          Math.min(k(f / FPS, 0, 0.3), 1 - k(f / FPS, TURN - 0.6, TURN + 0.3))
        }
      />
    </Sequence>
    {/* the turn → dawn: carries the ladder, dips under the twist, out at the loop */}
    <Sequence from={Math.round((TURN - 0.15) * FPS)}>
      <Audio
        src={staticFile("audio/music/el/soledad-4-amanecer.mp3")}
        volume={(f) => {
          const g = f / FPS + TURN - 0.15;
          const dip =
            1 - 0.55 * Math.min(k(g, 51.7, 52.06), 1 - k(g, 52.9, 53.8));
          return (
            musicVol(f + Math.round((TURN - 0.15) * FPS), 0.2) *
            k(g, TURN - 0.15, TURN + 0.8) *
            dip *
            (1 - k(g, END - 0.6, END))
          );
        }}
      />
    </Sequence>
    <Audio
      src={staticFile("audio/sfx/mix3d/bed-lluvia-suave.mp3")}
      loop
      volume={(f) => {
        const g = f / FPS;
        const night = g < 12.85 || (g >= 29.45 && g < 38.45) || g >= 61.75;
        return night ? 0.05 : 0;
      }}
    />
    {CUES.map((c, i) => (
      <Sequence
        key={i}
        from={Math.round(c.at * FPS)}
        durationInFrames={c.dur ? Math.round(c.dur * FPS) : undefined}
      >
        <Audio
          src={staticFile(`${c.src}.mp3`)}
          startFrom={c.from ? Math.round(c.from * FPS) : undefined}
          toneFrequency={c.tone}
          volume={(f) =>
            SFX_GAIN *
            (c.dur ? c.vol * (1 - k(f / FPS, c.dur - 0.25, c.dur)) : c.vol)
          }
        />
      </Sequence>
    ))}
  </>
);
export const Day47Sound: React.FC<{ voice?: boolean }> = ({ voice = true }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <SoundTrack voice={voice} />
  </AbsoluteFill>
);

/** Lights out ("went to sleep"): the room drops to the laptop's glow. */
const LightsOut: React.FC<{ t: number }> = ({ t }) => {
  const u = eOut(k(t, 37.55, 37.85));
  if (u <= 0 || t >= 38.45) return null;
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 62% 46%, rgba(4,5,8,0.55) 0%, rgba(4,5,8,0.92) 55%)",
        opacity: u,
        pointerEvents: "none",
      }}
    />
  );
};
/** The match cut's light flash (the second full-frame impact). */
const Flash: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const d = t - at;
  if (d < 0 || d > 0.4) return null;
  return (
    <AbsoluteFill
      style={{
        background: C.lime,
        opacity: 0.18 * (1 - clamp01(d / 0.4)),
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

/* ───────────── the film ───────────── */
/** `clean`: the 3D only (no graphics, captions, stamp or sound), for plates and look checks. */
export const Day47: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const on = (a: number, b: number) =>
    frame >= Math.round(a * FPS) && frame < Math.round(b * FPS);
  const in3D = SHOTS.some((s) => on(s.from, s.to));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {SHOTS.map((s, i) => (
        <Sequence
          key={i}
          from={Math.round(s.from * FPS)}
          durationInFrames={
            Math.min(DAY47_FRAMES, Math.round(s.to * FPS)) -
            Math.round(s.from * FPS)
          }
        >
          {s.node(s.from)}
        </Sequence>
      ))}

      {!clean && (
        <>
          {/* graphic beats */}
          {on(3.79, 6.4) && (
            <DeleteDialog
              t={t}
              a={3.79}
              b={6.4}
              type0={3.85}
              type1={4.62}
              hover={5.87}
              plate={PLATE}
            />
          )}
          {on(6.4, 10.45) && (
            <ProfileGrid
              t={t}
              a={6.4}
              b={10.45}
              count={6.5}
              best={9.19}
              plate={PLATE}
            />
          )}
          {on(16.45, 21.05) && (
            <ChatPrompt
              t={t}
              a={16.45}
              paste={16.5}
              type0={18.92}
              type1={20.7}
              b={21.05}
              prompt="What's one thing I can do better tomorrow?"
            />
          )}
          {on(21.05, 29.45) && (
            <NoteBoard
              t={t}
              a={21.05}
              b={29.45}
              big={[21.22, 22.26, 23.26]}
              flood={[24.86, 27.16]}
              flat={28.59}
              plate={PLATE}
            />
          )}
          {on(38.85, 41.75) && (
            <ViewsLadder
              t={t}
              a={38.85}
              b={41.75}
              steps={STEPS}
              plate={PLATE}
              pip
              fadeIn={0.3}
            />
          )}
          {on(41.75, 46.6) && (
            <ViewsLadder
              t={t}
              a={41.75}
              b={46.6}
              steps={STEPS}
              plate={PLATE}
              fadeIn={0.01}
            />
          )}
          {on(46.6, 49.35) && (
            <CommentCard
              t={t}
              a={46.6}
              b={49.35}
              type0={47.99}
              type1={49.0}
              text="I needed this today."
              handle="@juniper.makes"
              plate={PLATE}
            />
          )}
          <LightsOut t={t} />
          <Flash t={t} at={52.06} />

          {in3D && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 760,
                background:
                  "linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.5))",
                pointerEvents: "none",
              }}
            />
          )}
          <Captions t={t} words={WORDS} keywords={KEYWORDS} hide={CAP_HIDE} />
          <Stamp t={t} keys={STAMPS} hidden={STAMP_HIDE} />
          <SoundTrack />
        </>
      )}
    </AbsoluteFill>
  );
};
