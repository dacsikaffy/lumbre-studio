/**
 * FIRST FRAME motion library (Dec 2026, visual upgrade phase 3): Mixamo clips baked into the 2D rig's channels by
 * `scripts/mocap-bake.mjs` (see that file for the conventions). Use:
 *
 *   const m = mocap('Talking_2', t);                       // one clip, looped with a short crossfade
 *   const m = mocapMix([['Talking', t, 1], ['Pointing', t - 3.2, k]]);   // weighted blend of clips
 *   cast: [{at: [FRONT[0] + m.sway, 0, FRONT[2]], rig: leoRig({...m.rig, face: {expr: 'smug', gaze: m.gaze}})}]
 *
 * The rig keeps its own secondary motion (weight shift, breathing, talking nod) on top; the automatic talking hand
 * pump is switched off (`gesture: 0`) because the mocap is the gesture.
 */
import type {RigConfig} from '../../../data/types';
import Angry_Point from './clips/Angry_Point.json';
import Breathing_Idle from './clips/Breathing_Idle.json';
import Clapping from './clips/Clapping.json';
import Pointing from './clips/Pointing.json';
import Shrugging from './clips/Shrugging.json';
import Sitting_Idle from './clips/Sitting_Idle.json';
import Surprised from './clips/Surprised.json';
import Talking from './clips/Talking.json';
import Talking_1 from './clips/Talking_1.json';
import Talking_2 from './clips/Talking_2.json';
import Thoughtful_Head_Nod from './clips/Thoughtful_Head_Nod.json';
import Typing from './clips/Typing.json';
import Walking from './clips/Walking.json';
import Walking_Turn_180 from './clips/Walking_Turn_180.json';

type Ch = 'lA' | 'lE' | 'rA' | 'rE' | 'lean' | 'tilt' | 'gx' | 'gy' | 'shrug' | 'drop' | 'sway' | 'yaw';
type Clip = {name: string; fps: number; frames: number; ch: Record<Ch, number[]>};

export const CLIPS = {
  Angry_Point,
  Breathing_Idle,
  Clapping,
  Pointing,
  Shrugging,
  Sitting_Idle,
  Surprised,
  Talking,
  Talking_1,
  Talking_2,
  Thoughtful_Head_Nod,
  Typing,
  Walking,
  Walking_Turn_180,
} as unknown as Record<string, Clip>;
export type ClipName =
  | 'Angry_Point'
  | 'Breathing_Idle'
  | 'Clapping'
  | 'Pointing'
  | 'Shrugging'
  | 'Sitting_Idle'
  | 'Surprised'
  | 'Talking'
  | 'Talking_1'
  | 'Talking_2'
  | 'Thoughtful_Head_Nod'
  | 'Typing'
  | 'Walking'
  | 'Walking_Turn_180';
/** Clips performed seated (use with `sit: 1`). */
export const SEATED: ClipName[] = ['Sitting_Idle', 'Typing'];
export const clipDuration = (name: ClipName) => CLIPS[name].frames / CLIPS[name].fps;

const ANG: Ch[] = ['lA', 'lE', 'rA', 'rE', 'lean', 'tilt', 'yaw'];
const KEYS: Ch[] = ['lA', 'lE', 'rA', 'rE', 'lean', 'tilt', 'gx', 'gy', 'shrug', 'drop', 'sway', 'yaw'];
type Frame = Record<Ch, number>;
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
/** Angles blend the short way round (the baked channels are continuous but may sit whole turns apart). */
const mix = (k: Ch, a: number, b: number, w: number) => (ANG.includes(k) ? a + wrap(b - a) * w : a + (b - a) * w);

const sample = (c: Clip, f: number): Frame => {
  const n = c.frames;
  const i = Math.max(0, Math.min(n - 1, Math.floor(f)));
  const j = Math.min(n - 1, i + 1);
  const u = Math.max(0, Math.min(1, f - i));
  const o = {} as Frame;
  for (const k of KEYS) o[k] = mix(k, c.ch[k][i], c.ch[k][j], u);
  return o;
};

/** Raw channels of a clip at time `t` (s). Looping clips crossfade their last `fade` s into their start. */
export const mocapChannels = (name: ClipName, t: number, {loop = true, fade = 0.35, speed = 1}: {loop?: boolean; fade?: number; speed?: number} = {}): Frame => {
  const c = CLIPS[name];
  const d = c.frames / c.fps;
  let tt = Math.max(0, t * speed);
  if (!loop) return sample(c, Math.min(tt, d) * c.fps);
  const fd = Math.min(fade, d * 0.3);
  const period = d - fd;
  tt = tt % period;
  const a = sample(c, tt * c.fps);
  if (tt < fd && t * speed >= period) {
    // the tail of the previous lap fades into the head of this one
    const b = sample(c, (period + tt) * c.fps);
    const w = tt / fd;
    const o = {} as Frame;
    for (const k of KEYS) o[k] = mix(k, b[k], a[k], w * w * (3 - 2 * w));
    return o;
  }
  return a;
};

/** Weighted blend of several clips: [name, local time, weight][] (weights are normalised). */
export const mocapMixChannels = (layers: [ClipName, number, number][], opts?: Parameters<typeof mocapChannels>[2]): Frame => {
  const live = layers.filter(([, , w]) => w > 1e-3);
  if (!live.length) return mocapChannels('Breathing_Idle', 0, opts);
  let acc = mocapChannels(live[0][0], live[0][1], opts);
  let wsum = live[0][2];
  for (let i = 1; i < live.length; i++) {
    const f = mocapChannels(live[i][0], live[i][1], opts);
    wsum += live[i][2];
    const w = live[i][2] / wsum;
    const o = {} as Frame;
    for (const k of KEYS) o[k] = mix(k, acc[k], f[k], w);
    acc = o;
  }
  return acc;
};

export type Mocap = {
  /** Rig angles (spread into the rig config). */
  rig: Partial<RigConfig>;
  /** Eye direction from the head's turn and nod (pass as `face.gaze`). */
  gaze: [number, number];
  /** Sideways hip sway, metres (add to the actor's x for a body that shifts its weight). */
  sway: number;
  /** Body turn, degrees (0 = facing camera). */
  yaw: number;
};

/** Channels → rig. `amount` scales the motion (1 = as captured); the rig's resting arms sit a little wider. */
export const toRig = (f: Frame, {amount = 1, headAmount = 0.8}: {amount?: number; headAmount?: number} = {}): Mocap => ({
  rig: {
    leftArmAngle: f.lA * amount + (1 - amount) * 12,
    leftElbow: f.lE * amount,
    rightArmAngle: f.rA * amount + (1 - amount) * 12,
    rightElbow: f.rE * amount,
    torsoLean: f.lean * 0.9 * amount,
    headTilt: f.tilt * headAmount * amount,
    // cm → rig px (≈ 4.2 px/cm at 1.75 m), a little exaggerated so a shrug reads in a cartoon
    shrug: Math.max(0, f.shrug) * 6 * amount,
    crouch: Math.max(0, Math.min(1, f.drop / 35)) * amount,
    gesture: 0,
  },
  gaze: [Math.max(-1, Math.min(1, f.gx * 1.4)), Math.max(-1, Math.min(1, f.gy * 0.9))],
  sway: f.sway * amount,
  yaw: f.yaw,
});

export const mocap = (name: ClipName, t: number, opts?: Parameters<typeof mocapChannels>[2] & {amount?: number}) => toRig(mocapChannels(name, t, opts), opts);
export const mocapMix = (layers: [ClipName, number, number][], opts?: Parameters<typeof mocapChannels>[2] & {amount?: number}) => toRig(mocapMixChannels(layers, opts), opts);
