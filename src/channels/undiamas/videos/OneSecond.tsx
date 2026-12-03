/**
 * FIRST FRAME · «One second» (EN, 77.98 s = 4679 frames @ 60 fps). Narration: public/undiamas/ff-one-second.mp3
 * (tightened), words: src/data/narration/ff-one-second.json. Script: guiones/undiamas/one-second.en.txt.
 *
 * The video practises what it teaches: frame 0 is Leo's face, close, camera already moving, an event on the
 * face before 0.5 s (eyes snap up) and a hit on frame 0. Every lesson is SHOWN (the old frame is rebuilt and
 * marked up, the retention cliff is drawn, the fix is performed). Full-frame impacts: 3 (frame 0, −70 %, the fix).
 * The last shot pushes in and lands on the exact first framing, so the loop back to frame 0 is seamless.
 *
 * Timeline (s): A cold open 0–3.62 · B whip 3.62–5 · C old frame 5–11.3 · Leo proud –12.42 · D cliff –14.85 ·
 * Leo shrug –16.72 · E feed –22.25 · F the new frame –29.66 · inserts look/tear/buzz –32.6 · G text –43.62 ·
 * H the middle –53.75 · I heartbeat –59.72 · J twist –67.39 · K the fix –75.55 · L loop –77.98.
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Stage3D, type Actor3D } from "../../../world3d/Stage3D";
import { SETS, shadowsOf, type SetDef } from "../../../world3d/sets";
import { closeUp, coldOpen } from "../../../world3d/shots";
import narration from "../../../data/narration/ff-one-second.json";
import {
  C,
  Callout,
  Chapter,
  FrameCounter,
  Letterbox,
  MONO,
  Roll,
  SANS,
  clamp01,
  eBack,
  eInOut,
  eOut,
  eOutExpo,
  k,
  life,
} from "../ff/kit";
import { Captions, type Word } from "../ff/Captions";
import {
  ChatPrompt,
  Checks,
  FeedWall,
  FlatStretch,
  HalfGone,
  HalfSecondRuler,
  Heartbeat,
  RetentionDrop,
  ScriptCut,
  TextCompare,
  TwistTimeline,
} from "../ff/Beats";
import {
  BAD_CAM,
  BAD_GRADE,
  CamPath,
  E,
  FRONT,
  HEAD_Y,
  LeoStage,
  faceCam,
  leoRig,
  type CamState,
  type V3,
} from "../ff/Shots";
import { STUDIO } from "../sets/Studio";

const FPS = 60;
export const ONE_SECOND_FRAMES = 4679;
const WORDS = (narration as { words: Word[] }).words;
const ENV = (narration as { envelopeDb: number[] }).envelopeDb;

/* ───────────── 3D shots (global start/end in seconds) ───────────── */
type Shot = {
  from: number;
  to: number;
  node: (offset: number) => React.ReactNode;
};
const leo = (
  rig: Partial<Actor3D["rig"]>,
  talk: number,
  extra: Partial<Actor3D> = {},
): Actor3D => ({
  at: FRONT,
  height: 1.75,
  facing: [0.35, 0, 2],
  ...extra,
  rig: leoRig({ ...rig, face: { expr: "smug", ...rig.face, talk } }),
});
const pose = (from: string, to: string, t: number) =>
  ({ from, to, t: clamp01(t) }) as unknown as Actor3D["rig"]["pose"];

const COLD = coldOpen(FRONT, 3.62, {
  h: 1.75,
  side: 1,
  punch: 0.75,
  dist: 1.5,
});
const COLD_START: CamState = COLD.at(0);

const SHOTS: Shot[] = [
  // A · cold open: eyes down → snap up to us at 0.3 s, camera already pushing, punch-in cut at 0.75 s
  {
    from: 0,
    to: 3.62,
    node: (o) => (
      <LeoStage
        offset={o}
        path={COLD}
        cast={(t, talk) => [
          leo(
            {
              face: {
                expr: [
                  { at: 0, expr: "doubt" },
                  { at: 0.3, expr: "smug" },
                ],
                gaze: t < 0.3 ? [0.35, 0.75] : [0.05, 0],
              },
              lively: 0.6 * k(t, 0, 0.8),
            },
            talk,
          ),
        ]}
      />
    ),
  },
  // B · "Here's what was on screen": Leo points off, camera whips to the monitors
  {
    from: 3.62,
    to: 5.0,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(faceCam(-1, 40), 0.4)
          .move(
            0.85,
            { pos: [FRONT[0] - 0.4, HEAD_Y - 0.05, FRONT[2] + 1.55], fov: 38 },
            E.out,
          )
          .move(
            0.53,
            { target: [-0.9, 1.25, -2.3], pos: [0.1, 1.5, 1.2], fov: 50 },
            E.whip,
          )}
        cast={(t, talk) => [
          leo(
            {
              face: { expr: "smug", gaze: t < 0.3 ? [0, 0] : [-0.7, 0.05] },
              pose: pose("idle", "point", (t - 0.25) / 0.3),
              headTilt: -4,
            },
            talk,
            { facing: [-0.6, 0, 2] },
          ),
        ]}
      />
    ),
  },
  // Leo, proud of the old frame ("Very cinematic. I was proud of it.")
  {
    from: 11.3,
    to: 12.42,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(faceCam(-1, 46), 0.4).move(1.12, { fov: 41 }, E.out)}
        cast={(t, talk) => [
          leo({ pose: "armsCrossed", face: { expr: "smug" } }, talk),
        ]}
      />
    ),
  },
  // "…and honestly, they were right." low three-quarter, shrug on "honestly"
  {
    from: 14.85,
    to: 16.72,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(
          {
            pos: [FRONT[0] + 0.8, 1.25, FRONT[2] + 1.4],
            target: [FRONT[0], 1.4, FRONT[2]],
            fov: 44,
          },
          0.4,
        ).orbit(1.87, {
          center: [FRONT[0], 1.4, FRONT[2]],
          degrees: 7,
          ease: E.out,
        })}
        cast={(t, talk) => [
          leo(
            {
              pose: pose("idle", "shrug", (t - 0.3) / 0.25),
              face: {
                expr: [
                  { at: 0, expr: "doubt" },
                  { at: 1.3, expr: "smile" },
                ],
              },
            },
            talk,
            { facing: [0.5, 0, 2] },
          ),
        ]}
      />
    ),
  },
  // F · the new first frame: same room, the camera RUSHES to the face (the move is the lesson), then keeps moving
  {
    from: 22.25,
    to: 29.66,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath({ ...BAD_CAM, focus: undefined, aperture: 0 }, 0.4)
          .move(1.4, faceCam(1, 36), E.inOut)
          .move(
            2.35,
            { pos: [FRONT[0] + 0.1, HEAD_Y - 0.05, FRONT[2] + 1.42], fov: 33 },
            E.out,
          )
          .orbit(3.66, {
            center: [FRONT[0], HEAD_Y - 0.06, FRONT[2]],
            degrees: -14,
            fov: 30,
            ease: E.inOut,
          })}
        cast={(t, talk) => [
          leo(
            {
              face: {
                expr: [
                  { at: 0, expr: "smug" },
                  { at: 2.2, expr: "determined" },
                  { at: 4.6, expr: "smug" },
                ],
                gaze: t > 2.1 ? [0.02, 0] : "auto",
              },
            },
            talk,
          ),
        ]}
      />
    ),
  },
  // inserts · "a look" — extreme close-up, eyes snap to the lens on the word
  {
    from: 29.66,
    to: 30.62,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(faceCam(0.4, 21, 0.02), 0.3).move(
          0.96,
          { fov: 19 },
          E.out,
        )}
        cast={(t) => [
          leo(
            {
              face: {
                expr: t < 0.28 ? "neutral" : "determined",
                gaze: t < 0.28 ? [-0.85, 0.15] : [0, 0],
                talk: 0,
              },
            },
            0,
          ),
        ]}
      />
    ),
  },
  // inserts · "a tear" — an example opening (a toon character in a bedroom at night)
  {
    from: 30.62,
    to: 31.5,
    node: () => {
      const def = SETS.street as SetDef;
      const L = def.look("rain");
      const AT: V3 = [6.6, 0, -1.55];
      return (
        <Stage3D
          path={closeUp(AT, 0.88, { h: 1.65, side: 0.3 })}
          set={def.node("rain")}
          fog={L.fog}
          light={L.light}
          grade={L.grade}
          shadows={shadowsOf(L)}
          bloom={L.bloom}
          cast={() => [
            {
              at: AT,
              height: 1.65,
              facing: [0, 0, 1],
              rig: {
                role: "female",
                outfit: "dress",
                face: {
                  expr: "cry",
                  gaze: [0.15, 0.1],
                  fx: [{ kind: "tear", at: 0.05 }],
                },
                heartGlow: 0.2,
              },
            },
          ]}
        />
      );
    },
  },
  // inserts · "a phone buzzing"
  {
    from: 31.5,
    to: 32.6,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(
          {
            pos: [FRONT[0] + 0.25, 1.28, FRONT[2] + 1.4],
            target: [FRONT[0], 1.3, FRONT[2]],
            fov: 36,
          },
          0.3,
        )
          .move(0.22, { fov: 34.5 }, E.out)
          .move(0.88, { fov: 32 }, E.inOut)}
        cast={(t) => [
          leo(
            {
              face: {
                expr: t < 0.24 ? "neutral" : "shock",
                gaze: [0, 0.8],
                talk: 0,
              },
            },
            0,
            { phone: true },
          ),
        ]}
      />
    ),
  },
  // G · "Second thing I got wrong: text." medium, slow push from the right
  {
    from: 32.6,
    to: 35.0,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(faceCam(1, 46, -0.05), 0.4).move(
          2.4,
          { fov: 40 },
          E.out,
        )}
        cast={(t, talk) => [
          leo(
            {
              face: { expr: "determined" },
              pose: pose("idle", "point", (t - 1.3) / 0.3),
            },
            talk,
          ),
        ]}
      />
    ),
  },
  // H · "The third one hurt more." slow push, worried
  {
    from: 43.62,
    to: 45.3,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(faceCam(-1, 40), 0.3).move(
          1.68,
          { fov: 34 },
          E.inOut,
        )}
        cast={(t, talk) => [
          leo({ face: { expr: "worried" }, headTilt: 6 }, talk),
        ]}
      />
    ),
  },
  // I · "Now nothing goes eight seconds…" skyline behind him, confident
  {
    from: 53.75,
    to: 55.0,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(
          {
            pos: [FRONT[0] + 0.9, 1.35, FRONT[2] + 1.2],
            target: [FRONT[0] - 0.1, 1.45, FRONT[2]],
            fov: 42,
          },
          0.4,
        ).orbit(1.25, {
          center: [FRONT[0], 1.45, FRONT[2]],
          degrees: 8,
          ease: E.out,
        })}
        cast={(t, talk) => [
          leo({ face: { expr: "determined" }, pose: "handsHips" }, talk, {
            facing: [0.6, 0, 2],
          }),
        ]}
      />
    ),
  },
  // J · the twist begins: Leo at the window, from behind, music gone
  {
    from: 59.72,
    to: 61.95,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(
          { pos: [-0.95, 1.52, 0.75], target: [-2.0, 1.42, -1.0], fov: 42 },
          0.3,
        ).move(2.23, { pos: [-1.15, 1.5, 0.55], fov: 37 }, E.inOut)}
        cast={(t, talk) => [
          leo(
            {
              face: {
                expr: [
                  { at: 0, expr: "neutral" },
                  { at: 1.2, expr: "determined" },
                ],
              },
              pose: "think",
            },
            talk,
            { at: STUDIO.window, facing: [0.35, 0, 1] },
          ),
        ]}
      />
    ),
  },
  // K · "Tonight, paste your script into Claude…" push past Leo into his monitor
  {
    from: 67.39,
    to: 69.0,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(
          { pos: [0.6, 1.3, 0.95], target: [0, 1.12, -0.75], fov: 42 },
          0.3,
        )
          .move(1.05, { pos: [0.4, 1.3, 0.6], fov: 36 }, E.out)
          .move(0.56, { target: [-1.2, 1.25, -2.1], fov: 34 }, E.whip)}
        cast={(t, talk) => [
          leo({ sit: 1, face: { expr: "determined" } }, talk, {
            at: [0, 0, -0.75],
            facing: [0.6, 0, 2],
          }),
        ]}
      />
    ),
  },
  // L · close: push in and land on the exact frame-0 framing (seamless loop)
  {
    from: 75.55,
    to: 77.99,
    node: (o) => (
      <LeoStage
        offset={o}
        path={new CamPath(
          {
            ...COLD_START,
            pos: [
              COLD_START.pos[0] + 0.35,
              COLD_START.pos[1] + 0.02,
              COLD_START.pos[2] + 0.75,
            ],
            fov: COLD_START.fov + 6,
          },
          0,
        ).move(2.44, COLD_START, E.in)}
        cast={(t, talk) => [
          leo(
            {
              face: {
                expr: [
                  { at: 0, expr: "smug" },
                  { at: 1.9, expr: "doubt" },
                ],
              },
              lively: 0.6 * (1 - k(t, 1.6, 2.44)),
            },
            talk,
          ),
        ]}
      />
    ),
  },
];

/* ───────────── kinetic opening type (0.75–3.62): the numbers ARE the hook ───────────── */
const OpeningType: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0.78 || t >= Math.round(3.62 * FPS) / FPS) return null;
  const p = eBack(k(t, 0.8, 1.05));
  const row = (at: number) => ({
    opacity: eOut(k(t, at - 0.03, at + 0.12)),
    transform: `translateY(${18 * (1 - eOut(k(t, at - 0.03, at + 0.2)))}px)`,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1300,
        textAlign: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: -120,
          height: 900,
          background:
            "linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.72) 35%, rgba(10,11,14,0.85))",
        }}
      />
      <div
        style={{
          position: "relative",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 290,
          lineHeight: 0.9,
          letterSpacing: -12,
          color: C.coral,
          transform: `scale(${0.6 + 0.4 * p})`,
          textShadow: "0 12px 50px rgba(0,0,0,0.6)",
        }}
      >
        <Roll t={t} a={0.8} dur={0.35} to={70} suffix="%" />
      </div>
      <div
        style={{
          position: "relative",
          marginTop: 18,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 46,
          letterSpacing: 6,
          color: C.text,
          ...row(1.38),
        }}
      >
        OF MY VIEWERS, GONE IN
      </div>
      <div
        style={{
          position: "relative",
          marginTop: 10,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 132,
          letterSpacing: -4,
          color: C.text,
          display: "flex",
          justifyContent: "center",
          gap: 28,
        }}
      >
        <span style={row(2.56)}>ONE</span>
        <span style={{ ...row(3.04), color: C.lime }}>SECOND.</span>
      </div>
    </div>
  );
};

/* ───────────── C · the old first frame, rebuilt and marked up (5.0–11.3) ───────────── */
const OldFrame: React.FC<{ t: number }> = ({ t }) => {
  if (t < 4.95 || t >= 11.3) return null;
  const inK = eOutExpo(k(t, 4.95, 5.25));
  const lb = eOut(k(t, 10.11, 10.45));
  // the "viewfinder" corners stay rigid: the camera really did not move
  const vf = eOut(k(t, 8.44, 8.7));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img
        src={staticFile("undiamas/bad-frame.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          transform: `scale(${1.06 - 0.06 * inK})`,
          filter: `blur(${(1 - inK) * 12}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 250,
          textAlign: "center",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: 5,
          color: C.text,
          opacity: life(t, 5.05, 11.3, 0.3, 0.2) * 0.85,
        }}
      >
        <span style={{ color: C.coral }}>●</span> REPLAY · MY OLD FRAME 0001
      </div>
      <Callout
        t={t}
        a={5.3}
        cx={640}
        cy={560}
        rx={330}
        ry={250}
        label="DARK ROOM"
        tag={{ x: 760, y: 300 + 80 }}
        out={10.05}
      />
      <Callout
        t={t}
        a={6.5}
        cx={198}
        cy={975}
        rx={130}
        ry={290}
        label="SMALL FIGURE"
        tag={{ x: 330, y: 1330 }}
        out={10.05}
      />
      {vf > 0 && (
        <svg
          width={1080}
          height={1920}
          style={{
            position: "absolute",
            inset: 0,
            opacity: vf * (1 - eOut(k(t, 10.05, 10.3))),
          }}
        >
          {[
            [90, 460, 1, 1],
            [990, 460, -1, 1],
            [90, 1560, 1, -1],
            [990, 1560, -1, -1],
          ].map(([x, y, sx, sy], i) => (
            <path
              key={i}
              d={`M ${x} ${y + sy * 90} L ${x} ${y} L ${x + sx * 90} ${y}`}
              fill="none"
              stroke={C.coral}
              strokeWidth={8}
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
      {vf > 0 && (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 1640,
            transform: `translate(-50%,-50%) scale(${eBack(k(t, 8.6, 8.9))})`,
            opacity: 1 - eOut(k(t, 10.05, 10.3)),
            background: C.coral,
            color: C.bg,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 40,
            letterSpacing: 2,
            padding: "10px 22px",
            borderRadius: 12,
            whiteSpace: "nowrap",
          }}
        >
          ✕ STATIC CAMERA
        </div>
      )}
      <Letterbox amt={lb} />
      {lb > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1660,
            textAlign: "center",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 52,
            letterSpacing: 10,
            color: C.text,
            opacity: eOut(k(t, 10.3, 10.6)),
          }}
        >
          VERY CINEMATIC.
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── captions: where they sit, and where the screen already says the words ───────────── */
const CAP_Y: [number, number, number][] = [
  [12.42, 14.85, 1500],
  [16.72, 22.25, 1620],
  [27.0, 29.66, 1760],
  [35.0, 43.62, 1620],
  [50.25, 53.75, 1560],
  [67.39, 69.0, 1500],
  [69.0, 73.27, 1520],
  [73.27, 75.55, 1600],
];
const capY = (t: number) =>
  CAP_Y.find(([a, b]) => t >= a && t < b)?.[2] ?? 1430;
const CAP_HIDE: [number, number][] = [
  [0.75, 3.63], // the kinetic opening type says it
  [10.1, 11.32], // letterbox joke: "VERY CINEMATIC." is on screen
  [21.2, 22.25], // ONE FRAME. stamp
  [70.2, 73.27], // the prompt is typed on screen
];
const KEYWORDS = [
  "70%",
  "one",
  "second",
  "cinematic",
  "disagreed",
  "patience",
  "frame",
  "face",
  "close",
  "moving",
  "half-second",
  "text",
  "28%",
  "43",
  "51",
  "hurt",
  "20",
  "six",
  "eight",
  "hit",
  "understood",
  "bad",
  "started",
  "Claude",
  "stop",
  "cut",
  "matter",
];

/* ───────────── sound ───────────── */
type Sfx = {
  at: number;
  src: string;
  vol: number;
  dur?: number;
  skip?: number;
};
const S = (f: string) => `undiamas/sfx/${f}.mp3`;
const M3 = (f: string) => `audio/sfx/mix3d/${f}.mp3`;
const SFX: Sfx[] = [
  { at: 0.0, src: S("bass-hit-short"), vol: 0.85 },
  { at: 0.0, src: S("air-woosh-quick"), vol: 0.35 },
  { at: 0.74, src: S("transition-snap"), vol: 0.35 },
  { at: 0.8, src: S("impact-zoom-quick"), vol: 0.5 },
  { at: 2.56, src: S("clock-tick-single"), vol: 0.55 },
  { at: 3.04, src: S("clock-tick-single"), vol: 0.55 },
  { at: 3.62, src: S("transition-snap"), vol: 0.3 },
  { at: 4.45, src: S("whoosh-fast"), vol: 0.45 },
  { at: 4.75, src: S("tape-rewind-fast"), vol: 0.3, dur: 0.6 },
  { at: 5.3, src: S("marker-pen-line"), vol: 0.45 },
  { at: 6.5, src: S("marker-pen-line"), vol: 0.45 },
  { at: 8.44, src: S("click-camera"), vol: 0.45 },
  { at: 10.11, src: S("swoosh-slow"), vol: 0.35 },
  { at: 11.3, src: S("transition-snap"), vol: 0.3 },
  { at: 11.36, src: M3("film-frotar-tela"), vol: 0.35, dur: 0.8 },
  { at: 12.42, src: S("swoosh-quick"), vol: 0.35 },
  { at: 12.5, src: S("data-scan"), vol: 0.22, dur: 1.4 },
  { at: 13.86, src: S("impact-cine-big"), vol: 0.55, dur: 2.2 },
  { at: 14.85, src: S("transition-snap"), vol: 0.28 },
  { at: 15.12, src: M3("film-frotar-tela"), vol: 0.35, dur: 0.8 },
  { at: 16.72, src: S("whoosh-fast"), vol: 0.4 },
  { at: 17.6, src: S("sweep-fast-small"), vol: 0.22 },
  { at: 18.35, src: S("sweep-fast-small"), vol: 0.24 },
  { at: 18.85, src: S("sweep-fast-small"), vol: 0.26 },
  { at: 19.15, src: S("sweep-fast-small"), vol: 0.28 },
  { at: 19.33, src: S("hit-weak"), vol: 0.5 },
  { at: 21.0, src: S("swoosh-slow"), vol: 0.3 },
  { at: 21.72, src: S("camera-shutter-hard"), vol: 0.55 },
  { at: 22.25, src: S("transition-snap"), vol: 0.3 },
  { at: 23.9, src: S("whoosh-fast"), vol: 0.45 },
  { at: 24.46, src: S("pop"), vol: 0.35 },
  { at: 25.04, src: S("pop"), vol: 0.35 },
  { at: 25.9, src: S("pop"), vol: 0.35 },
  { at: 27.0, src: S("switch-tap"), vol: 0.3 },
  { at: 29.1, src: S("sparkle-touch"), vol: 0.35 },
  { at: 29.66, src: S("transition-snap"), vol: 0.35 },
  { at: 30.62, src: S("transition-snap"), vol: 0.35 },
  { at: 30.7, src: M3("film-voz-aliento"), vol: 0.4, dur: 0.8 },
  { at: 31.5, src: S("transition-snap"), vol: 0.35 },
  { at: 31.72, src: S("phone-buzz"), vol: 0.65 },
  { at: 32.6, src: S("swoosh-quick"), vol: 0.3 },
  { at: 32.66, src: S("typewriter-hit-soft"), vol: 0.35 },
  { at: 35.0, src: S("paper-slide"), vol: 0.35 },
  { at: 38.32, src: S("hit-weak"), vol: 0.45 },
  { at: 39.75, src: S("paper-slide"), vol: 0.35 },
  { at: 42.22, src: S("hit-fast-exciting"), vol: 0.35 },
  { at: 43.62, src: S("transition-snap"), vol: 0.3 },
  { at: 43.92, src: S("typewriter-hit-soft"), vol: 0.35 },
  { at: 45.3, src: S("swoosh-quick"), vol: 0.3 },
  { at: 47.9, src: M3("reloj-tictac"), vol: 0.3, dur: 2.35 },
  { at: 50.25, src: S("swoosh-quick"), vol: 0.3 },
  { at: 50.6, src: S("sweep-fast-small"), vol: 0.22 },
  { at: 53.14, src: S("bass-hit-short"), vol: 0.25 },
  { at: 53.75, src: S("transition-snap"), vol: 0.3 },
  { at: 55.0, src: S("swoosh-quick"), vol: 0.3 },
  { at: 56.96, src: S("bass-hit-short"), vol: 0.2 },
  { at: 57.8, src: S("bass-hit-short"), vol: 0.2 },
  { at: 58.54, src: S("bass-hit-short"), vol: 0.22 },
  { at: 59.5, src: S("cassette-stretch"), vol: 0.5 },
  { at: 61.95, src: S("click-camera"), vol: 0.3 },
  { at: 62.02, src: S("hit-weak"), vol: 0.45 },
  { at: 64.9, src: S("riser-cine"), vol: 0.2, skip: 2.37 },
  { at: 64.4, src: S("impact-zoom-quick"), vol: 0.18 },
  { at: 64.85, src: S("marker-pen-line"), vol: 0.4 },
  { at: 66.5, src: S("sparkle-touch"), vol: 0.4 },
  { at: 67.39, src: S("impact-cine-big"), vol: 0.6, dur: 2.4 },
  { at: 68.75, src: S("whoosh-fast"), vol: 0.4 },
  { at: 69.14, src: S("switch-tap"), vol: 0.35 },
  { at: 70.26, src: S("keyboard"), vol: 0.32, dur: 2.45 },
  { at: 72.85, src: S("swoosh-quick"), vol: 0.35 },
  { at: 73.27, src: S("paper-slide"), vol: 0.35 },
  { at: 73.52, src: S("paper-slice-quick"), vol: 0.3 },
  { at: 73.86, src: S("paper-slice-quick"), vol: 0.3 },
  { at: 74.12, src: S("paper-slice-quick"), vol: 0.3 },
  { at: 74.33, src: S("paper-scissors-cut"), vol: 0.3 },
  { at: 75.1, src: S("sparkle-touch"), vol: 0.42 },
  { at: 75.55, src: S("transition-snap"), vol: 0.3 },
  { at: 77.35, src: S("air-woosh-quick"), vol: 0.3 },
];

const MUSIC_A_END = 59.72;
const MUSIC_B_FROM = 67.39;
/** Music under the voice: −~6 dB while Leo talks, breathes up in the gaps. */
const musicVol = (gf: number, base: number) => {
  let m = -90;
  for (let i = gf - 6; i <= gf + 6; i += 3) m = Math.max(m, ENV[i] ?? -90);
  return base * (m > -34 ? 0.5 : 1);
};

const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile("undiamas/ff-one-second.mp3")} />
    <Sequence durationInFrames={Math.round(MUSIC_A_END * FPS)}>
      <Audio
        src={staticFile("undiamas/music/nba-type.mp3")}
        volume={(f) =>
          musicVol(f, 0.24) * (1 - k(f / FPS, MUSIC_A_END - 0.35, MUSIC_A_END))
        }
      />
    </Sequence>
    <Sequence from={Math.round(MUSIC_B_FROM * FPS)}>
      <Audio
        src={staticFile("undiamas/music/nba-type.mp3")}
        startFrom={Math.round(MUSIC_A_END * FPS)}
        volume={(f) =>
          musicVol(f + Math.round(MUSIC_B_FROM * FPS), 0.24) *
          (1 - k(f / FPS + MUSIC_B_FROM, 77.6, 77.98))
        }
      />
    </Sequence>
    {/* room: rain on the glass all the way; a low drone holds the silence of the twist */}
    <Audio src={staticFile(M3("bed-lluvia-suave"))} volume={0.07} loop />
    <Sequence
      from={Math.round(59.6 * FPS)}
      durationInFrames={Math.round(7.9 * FPS)}
    >
      <Audio
        src={staticFile(M3("low-drone"))}
        volume={(f) =>
          0.3 * Math.min(k(f / FPS, 0, 0.6), 1 - k(f / FPS, 7.3, 7.9))
        }
      />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence
        key={i}
        from={Math.round(s.at * FPS)}
        durationInFrames={s.dur ? Math.round(s.dur * FPS) : undefined}
      >
        <Audio
          src={staticFile(s.src)}
          startFrom={s.skip ? Math.round(s.skip * FPS) : undefined}
          volume={(f) =>
            s.dur ? s.vol * (1 - k(f / FPS, s.dur - 0.25, s.dur)) : s.vol
          }
        />
      </Sequence>
    ))}
  </>
);

/** Slow push on a graphic beat (rule: the image never sits still > 2 s). */
const Drift: React.FC<{
  t: number;
  a: number;
  b: number;
  amt?: number;
  children: React.ReactNode;
}> = ({ t, a, b, amt = 0.05, children }) => (
  <AbsoluteFill style={{ transform: `scale(${1 + amt * eInOut(k(t, a, b))})` }}>
    {children}
  </AbsoluteFill>
);

/* ───────────── the film ───────────── */
export const OneSecond: React.FC = () => {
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
          durationInFrames={Math.round(s.to * FPS) - Math.round(s.from * FPS)}
        >
          {s.node(s.from)}
        </Sequence>
      ))}

      {/* graphic beats (each renders only inside its own window) */}
      <OldFrame t={t} />
      {on(12.42, 14.85) && (
        <Drift t={t} a={12.42} b={14.85}>
          <RetentionDrop t={t} a={12.42} b={14.85} />
        </Drift>
      )}
      {on(16.72, 22.25) && (
        <FeedWall
          t={t}
          a={16.72}
          stop={19.33}
          isolate={21.0}
          stamp={21.72}
          b={22.25}
        />
      )}
      {on(35.0, 43.62) && (
        <Drift t={t} a={35.0} b={43.62}>
          <TextCompare
            t={t}
            a={35.0}
            n1={38.32}
            right={39.75}
            n2={42.22}
            n2b={42.98}
            b={43.62}
          />
        </Drift>
      )}
      {on(45.3, 50.25) && (
        <Drift t={t} a={45.3} b={50.25}>
          <FlatStretch
            t={t}
            a={45.3}
            small={47.02}
            run={47.9}
            nothing={49.7}
            b={50.25}
          />
        </Drift>
      )}
      {on(50.25, 53.75) && (
        <Drift t={t} a={50.25} b={53.75}>
          <HalfGone t={t} a={50.25} go={50.6} done={53.14} b={53.75} />
        </Drift>
      )}
      {on(55.0, 59.72) && (
        <Drift t={t} a={55.0} b={59.72} amt={0.02}>
          <Heartbeat
            t={t}
            a={55.0}
            bracket={55.5}
            hits={[
              { label: "REVEAL", at: 56.96 },
              { label: "CUT", at: 57.8 },
              { label: "A LINE THAT TURNS", at: 58.54 },
            ]}
            b={59.72}
          />
        </Drift>
      )}
      {on(61.95, 67.39) && (
        <Drift t={t} a={61.95} b={67.39}>
          <TwistTimeline
            t={t}
            a={61.95}
            gone={62.02}
            bad={64.4}
            start={66.5}
            b={67.39}
          />
        </Drift>
      )}
      {on(69.0, 73.27) && (
        <ChatPrompt
          t={t}
          a={69.0}
          paste={69.14}
          type0={70.26}
          type1={72.68}
          b={73.27}
          prompt="If you didn't know me, where would you stop watching?"
        />
      )}
      {on(73.27, 75.55) && (
        <Drift t={t} a={73.27} b={75.55}>
          <ScriptCut
            t={t}
            a={73.27}
            cut0={73.52}
            cut1={74.6}
            glow={75.1}
            b={75.55}
          />
        </Drift>
      )}

      {/* overlays on the 3D shots */}
      <OpeningType t={t} />
      {on(22.25, 27.2) && (
        <Checks
          t={t}
          items={[
            { label: "FACE", at: 24.46 },
            { label: "CLOSE", at: 25.04 },
            { label: "MOVING", at: 25.9 },
          ]}
          b={27.2}
        />
      )}
      {on(27.0, 29.66) && (
        <HalfSecondRuler t={t} a={27.0} land={29.1} b={29.66} />
      )}
      {on(30.62, 31.5) && (
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 240,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: 4,
            color: C.text,
            background: "rgba(10,11,14,0.78)",
            padding: "8px 16px",
            borderRadius: 10,
          }}
        >
          EXAMPLE OPENING
        </div>
      )}

      <Chapter t={t} a={22.3} b={27.0} n="01" label="THE FRAME" />
      <Chapter t={t} a={32.66} b={35.0} n="02" label="THE TEXT" />
      <Chapter t={t} a={43.92} b={45.3} n="03" label="THE MIDDLE" />
      <Chapter t={t} a={67.45} b={69.0} n="→" label="THE FIX" />

      {/* soft floor under captions on 3D shots so white type always reads */}
      {in3D && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 760,
            background:
              "linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.55))",
            pointerEvents: "none",
          }}
        />
      )}
      <Captions
        t={t}
        words={WORDS}
        keywords={KEYWORDS}
        hide={CAP_HIDE}
        y={capY}
      />
      <FrameCounter frame={frame} hidden={t >= 10.1 && t < 11.3} />
      <SoundTrack />
    </AbsoluteFill>
  );
};
