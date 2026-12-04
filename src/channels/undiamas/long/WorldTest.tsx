/**
 * FIRST FRAME · look test for the world pass (Dec 2026): the new sets, the cast, the props and Leo's gesture
 * library, one short beat each (16:9). Studio: `UDM-WorldTest`. Stills: scripts/film-stills.mjs.
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {LeoStage, still, type CamState} from '../ff/Shots';
import type {Actor3D} from '../../../world3d/Stage3D';
import {poseAt, type PoseName} from '../../../characters/poses';
import {STUDIO} from '../sets/Studio';
import {STREET} from '../sets/Street';
import {APARTMENT} from '../sets/Apartment';
import {GURU_STAGE} from '../sets/GuruStage';
import {RIG_STYLE, type CastId} from '../characters/cast';
import {heldProp, type PropKind} from '../props/Props';
import {eyeDarts, sipCurve} from '../ff/acting';
import type {FaceExpr} from '../../../characters/Face';
import type {V3} from '../../../world3d/core';
import '../characters/VinylPerson';

type SetId = 'udm-studio' | 'udm-street' | 'udm-apartment' | 'udm-guru-stage';

const person = (who: CastId, at: V3, o: {facing?: V3; pose?: Actor3D['rig']['pose']; expr?: FaceExpr; gaze?: [number, number]; held?: Actor3D['held']; height?: number; sit?: boolean} = {}): Actor3D => ({
  at,
  height: o.height ?? (who === 'young' ? 1.72 : 1.75),
  facing: o.facing ?? [0.25, 0, 2],
  held: o.held,
  rig: {role: 'male', rigStyle: RIG_STYLE[who], pose: o.pose, posture: o.sit ? 'sitting' : undefined, face: {expr: o.expr ?? (who === 'guru' ? 'smile' : who === 'young' ? 'worried' : 'smug'), gaze: o.gaze}},
});

/** Medium shot of a standing person at `at`: camera in front, slightly to the side, chest-high aim. */
const med = (at: V3, o: {dist?: number; side?: number; fov?: number; y?: number; ty?: number} = {}): CamState => ({
  pos: [at[0] + (o.side ?? 0.45), at[1] + (o.y ?? 1.42), at[2] + (o.dist ?? 2.9)],
  target: [at[0], at[1] + (o.ty ?? 1.12), at[2]],
  fov: o.fov ?? 36,
  aperture: 0,
});

type Beat = {label: string; dur: number; set: SetId; variant?: string; cam: CamState; cast: (t: number) => Actor3D[]};

const GESTURES: PoseName[] = ['idle', 'handUp', 'frameBox', 'chop', 'handsLow', 'cuffFix', 'present', 'temple', 'steeple', 'leanIn', 'armsCrossed', 'shrug'];
const PROPS: {kind: PropKind; who: CastId}[] = [
  {kind: 'coffee', who: 'leo'},
  {kind: 'phone', who: 'leo'},
  {kind: 'marker', who: 'leo'},
  {kind: 'notebook', who: 'leo'},
  {kind: 'box', who: 'young'},
  {kind: 'mic', who: 'guru'},
];

const BEATS: Beat[] = [
  // ── sets ──
  {label: 'STREET · night', dur: 2, set: 'udm-street', cam: {pos: [1.6, 1.5, 3.6], target: [0.1, 1.2, -0.8], fov: 44, aperture: 0}, cast: (t) => [person('leo', STREET.front, {facing: [0.2, 0, 2], held: heldProp('coffee', t, {lift: sipCurve(t, 0.8)}), gaze: eyeDarts(t, 'st')})]},
  {label: 'STREET · walk line', dur: 2, set: 'udm-street', cam: {pos: [0, 1.6, 4.8], target: [0, 1.3, -1.2], fov: 54, aperture: 0}, cast: (t) => [person('leo', [-1.5 + t * 0.5, STREET.front[1], -0.5], {facing: [1, 0, 0.15], pose: 'handsLow'})]},
  {label: 'APARTMENT · night', dur: 2, set: 'udm-apartment', variant: 'night', cam: {pos: [-0.2, 1.45, 1.45], target: [0.35, 1.0, -1.0], fov: 52, aperture: 0}, cast: (t) => [person('young', APARTMENT.front, {facing: [0.3, 0, 2], held: heldProp('phone', t), expr: 'worried', gaze: [-0.1, 0.4]})]},
  {label: 'APARTMENT · day', dur: 2, set: 'udm-apartment', variant: 'day', cam: {pos: [0.6, 1.4, 1.5], target: [-0.5, 1.05, -1.1], fov: 52, aperture: 0}, cast: () => [person('young', APARTMENT.window, {facing: [-0.2, 0, -1], expr: 'determined'})]},
  {label: 'GURU STAGE · wide', dur: 2, set: 'udm-guru-stage', cam: {pos: [0.6, 1.7, 5.6], target: [0, 1.6, -1.2], fov: 50, aperture: 0}, cast: (t) => [person('guru', GURU_STAGE.center, {facing: [0, 0, 2], pose: 'bigVision', held: heldProp('mic', t)})]},
  {label: 'GURU STAGE · Leo in the aisle', dur: 2, set: 'udm-guru-stage', cam: {pos: [2.3, 1.45, 5.6], target: [0.6, 1.25, 1.2], fov: 44, aperture: 0}, cast: (t) => [person('leo', GURU_STAGE.aisle, {facing: [-0.4, 0, -2], pose: 'armsCrossed', expr: 'doubt'}), person('guru', GURU_STAGE.edge, {facing: [0.3, 0, 2], pose: 'present', held: heldProp('mic', t, {lift: 0.8})})]},
  // ── cast lineup (studio) ──
  {label: 'CAST · Leo · Young Leo · The Guru', dur: 2, set: 'udm-studio', cam: {pos: [0.15, 1.35, 3.2], target: [0.15, 1.05, -0.6], fov: 46, aperture: 0}, cast: () => [person('young', [-0.95, 0, -0.55], {facing: [0.3, 0, 2]}), person('leo', [0.15, 0, -0.5], {facing: [0.1, 0, 2]}), person('guru', [1.25, 0, -0.55], {facing: [-0.3, 0, 2], pose: 'present'})]},
  {label: 'CAST · faces', dur: 2, set: 'udm-studio', cam: {pos: [0.15, 1.55, 2.0], target: [0.15, 1.5, -0.6], fov: 40, aperture: 0}, cast: () => [person('young', [-0.95, 0, -0.55], {facing: [0.3, 0, 2]}), person('leo', [0.15, 0, -0.5], {facing: [0.1, 0, 2]}), person('guru', [1.25, 0, -0.55], {facing: [-0.3, 0, 2]})]},
  // ── gestures (Leo, studio) ──
  ...GESTURES.map<Beat>((g, i) => ({
    label: `GESTURE · ${g}`,
    dur: 1,
    set: 'udm-studio',
    cam: med(STUDIO.front, {dist: 2.7, side: 0.35, fov: 38}),
    cast: (t) => [person('leo', STUDIO.front, {facing: [0.3, 0, 2], pose: poseAt(t, [{at: 0, pose: i ? GESTURES[i - 1] : 'idle'}, {at: 0.05, pose: g}]), gaze: eyeDarts(t, `g${i}`)})],
  })),
  // ── props ──
  ...PROPS.map<Beat>((p) => ({
    label: `PROP · ${p.kind}`,
    dur: 1,
    set: 'udm-studio',
    cam: med(STUDIO.front, {dist: 2.3, side: 0.3, fov: 36, ty: 1.2}),
    cast: (t) => [person(p.who, STUDIO.front, {facing: [0.3, 0, 2], held: heldProp(p.kind, t), expr: p.who === 'guru' ? 'smile' : 'smug'})],
  })),
];

export const WORLD_TEST_FPS = 60;
const starts = BEATS.reduce<number[]>((a, b, i) => [...a, (a[i - 1] ?? 0) + (i ? BEATS[i - 1].dur : 0)], []);
export const WORLD_TEST_FRAMES = Math.round((starts[BEATS.length - 1] + BEATS[BEATS.length - 1].dur) * WORLD_TEST_FPS);
/** Mid-time of every beat (for stills). */
export const WORLD_TEST_TIMES = BEATS.map((b, i) => +(starts[i] + b.dur * 0.6).toFixed(2));

const Label: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 40, bottom: 36, fontFamily: 'JetBrains Mono, monospace', fontSize: 34, color: '#C6FF3D', background: 'rgba(10,11,14,0.7)', padding: '8px 16px', borderRadius: 8}}>{text}</div>
);

export const WorldTest: React.FC = () => {
  const {fps} = useVideoConfig();
  useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0C0D10'}}>
      {BEATS.map((b, i) => (
        <Sequence key={i} from={Math.round(starts[i] * fps)} durationInFrames={Math.round(b.dur * fps)}>
          <LeoStage set={b.set} variant={b.variant} path={still(b.cam, b.dur)} offset={0} cast={(t) => b.cast(t)} />
          <Label text={b.label} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
