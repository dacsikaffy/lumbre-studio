/** Reel de la biblioteca de sets (fase D): un plano en movimiento por set/variante, con su ambiente y etiqueta. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {World3D, type Shot3D} from './Video3D';
import {CamPath} from './camera';
import type {Actor3D} from './Stage3D';
import type {V3} from './core';
import type {RigConfig} from '../data/types';

const D = 2.6;
type A = {at: V3; role: 'male' | 'female'; sit?: number; kneel?: number; facing?: V3; pose?: string; outfit?: string; walk?: [V3, V3]};
const actors = (list: A[]) => (t: number): Actor3D[] =>
  list.map((a) => {
    const at: V3 = a.walk ? [a.walk[0][0] + (a.walk[1][0] - a.walk[0][0]) * (t / D), 0, a.walk[0][2] + (a.walk[1][2] - a.walk[0][2]) * (t / D)] : a.at;
    const rig: Partial<RigConfig> & {role: 'male' | 'female'} = {
      role: a.role,
      outfit: (a.outfit ?? (a.role === 'male' ? 'tshirt-jeans' : 'dress')) as RigConfig['outfit'],
      sit: a.sit,
      kneel: a.kneel,
      pose: a.pose as RigConfig['pose'],
      face: {expr: 'smile', gaze: 'auto'},
      heartGlow: 0.4,
      ...(a.walk ? {posture: 'walking' as const, walkPhase: (t * 1.6) % 1} : {}),
    };
    return {at, facing: a.facing, walking: !!a.walk, height: a.role === 'male' ? 1.8 : 1.65, rig: rig as Actor3D['rig']};
  });

type Entry = {label: string; set: Shot3D['set']; variant: string; cam: {pos: V3; target: V3; fov: number}; move: 'orbit' | 'push' | 'crane'; cast: A[]; weather?: Shot3D['weather']; mood?: Shot3D['mood']};
const ENTRIES: Entry[] = [
  {label: 'Coche · noche de lluvia', set: 'car', variant: 'night', cam: {pos: [0.3, 1.55, 3.6], target: [0, 1.0, -0.2], fov: 42}, move: 'push', cast: [{at: [-0.42, 0.05, -0.05], role: 'male', sit: 1, facing: [0.3, 0, 1]}, {at: [0.42, 0.05, -0.05], role: 'female', sit: 1, facing: [-0.3, 0, 1]}]},
  {label: 'Capilla · boda', set: 'church', variant: 'wedding', cam: {pos: [0, 1.5, 2.6], target: [0, 1.5, -5], fov: 48}, move: 'push', cast: [{at: [-0.35, 0, -4.0], role: 'male', facing: [0.4, 0, 1]}, {at: [0.35, 0, -4.0], role: 'female', facing: [-0.4, 0, 1]}], weather: {kind: 'petals', box: [[-1.5, 0.2, -4], [1.5, 3.5, 1.5]], amount: 0.7}},
  {label: 'Capilla · domingo', set: 'church', variant: 'sunday', cam: {pos: [0, 2.6, -5.2], target: [0, 1.0, 2], fov: 55}, move: 'orbit', cast: [{at: [-0.75, 0, -3.5], role: 'male', sit: 1, facing: [0, 0, -1]}, {at: [0.75, 0, -3.5], role: 'female', sit: 1, facing: [0, 0, -1]}]},
  {label: 'Capilla · entre semana', set: 'church', variant: 'weekday', cam: {pos: [0, 1.7, 4.2], target: [0, 1.6, -5], fov: 50}, move: 'push', cast: [{at: [0, 0, -4.25], role: 'female', kneel: 1, pose: 'kneelPray', facing: [0, 0, -1]}]},
  {label: 'Cocina · mañana', set: 'kitchen', variant: 'morning', cam: {pos: [-0.6, 1.6, 2.6], target: [-0.8, 1.2, -2], fov: 48}, move: 'orbit', cast: [{at: [-1.0, 0, -1.75], role: 'female', facing: [0.3, 0, 1]}, {at: [-0.35, 0, -1.75], role: 'male', facing: [-0.4, 0, 1]}]},
  {label: 'Comedor · noche', set: 'kitchen', variant: 'evening', cam: {pos: [1.5, 1.45, 1.9], target: [1.45, 1.0, -1.3], fov: 46}, move: 'push', cast: [{at: [1.05, 0, -1.5], role: 'male', sit: 1, facing: [0.3, 0, 1]}, {at: [1.85, 0, -1.5], role: 'female', sit: 1, facing: [-0.3, 0, 1]}]},
  {label: 'Calle · lluvia', set: 'street', variant: 'rain', cam: {pos: [0.6, 1.5, 3.6], target: [0, 1.0, -1.0], fov: 50}, move: 'orbit', cast: [{at: [-1.5, 0, -0.9], role: 'female', facing: [1, 0, 0], walk: [[-1.5, 0, -0.9], [0.4, 0, -0.9]]}]},
  {label: 'Café · lluvia', set: 'cafe', variant: 'rain', cam: {pos: [0.35, 1.4, 2.2], target: [0.35, 1.0, -1.6], fov: 48}, move: 'push', cast: [{at: [-0.2, 0, -1.55], role: 'male', sit: 1, facing: [0.3, 0, 1]}, {at: [0.9, 0, -1.55], role: 'female', sit: 1, facing: [-0.3, 0, 1]}]},
  {label: 'Cuarto · amanecer', set: 'bedroom', variant: 'dawn', cam: {pos: [0.9, 1.3, 1.6], target: [0.1, 0.9, -1.4], fov: 50}, move: 'orbit', cast: [{at: [0.35, 0, -1.2], role: 'female', kneel: 1, pose: 'kneelPray', facing: [-0.7, 0, 0.5]}]},
  {label: 'Salón · día', set: 'living', variant: 'day', cam: {pos: [0.6, 1.5, 3.6], target: [0, 1.0, -1.0], fov: 50}, move: 'push', cast: [{at: [-0.35, 0, -1.55], role: 'female', sit: 1, facing: [0.3, 0, 1]}, {at: [0.9, 0, -0.6], role: 'male', facing: [-0.5, 0, 1]}]},
  {label: 'Parque · amanecer', set: 'park', variant: 'dawn', cam: {pos: [0.6, 1.5, 4.2], target: [0.6, 1.2, -2], fov: 50}, move: 'crane', cast: [{at: [0.2, 0, 0.4], role: 'female', facing: [0.4, 0, 1]}, {at: [1.0, 0, 0.3], role: 'male', facing: [-0.4, 0, 1]}]},
  {label: 'Parque · noche estrellada', set: 'park', variant: 'stars', cam: {pos: [0.6, 1.5, 4.2], target: [0.6, 1.2, -2], fov: 50}, move: 'orbit', cast: [{at: [0.2, 0, 0.4], role: 'female', facing: [0.4, 0, 1]}, {at: [1.0, 0, 0.3], role: 'male', facing: [-0.4, 0, 1]}]},
];

export const SETS_REEL_SECONDS = ENTRIES.length * D;

const pathOf = (e: Entry) => {
  const p = new CamPath(e.cam);
  if (e.move === 'orbit') return p.orbit(D, {center: e.cam.target, degrees: 14});
  if (e.move === 'crane') return p.crane(D, {up: 0.6, back: 0.8, target: e.cam.target});
  const k = 0.82;
  return p.pushIn(D, {to: {pos: [e.cam.target[0] + (e.cam.pos[0] - e.cam.target[0]) * k, e.cam.pos[1], e.cam.target[2] + (e.cam.pos[2] - e.cam.target[2]) * k]}});
};

const SHOTS: Shot3D[] = ENTRIES.map((e, i) => ({
  id: e.label,
  start: i * D,
  end: (i + 1) * D,
  set: e.set,
  variant: e.variant,
  path: pathOf(e),
  cast: actors(e.cast),
  weather: e.weather,
  mood: e.mood,
  in: i === 0 ? 'cut' : i % 3 === 0 ? 'whip' : 'dissolve',
  inDur: 0.35,
}));

export const SetsReel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = Math.min(ENTRIES.length - 1, Math.floor(t / D));
  const local = t - i * D;
  const op = Math.min(1, local / 0.3, (D - local) / 0.3);
  return (
    <AbsoluteFill>
      <World3D shots={SHOTS} total={SETS_REEL_SECONDS} bridgeSeconds={0} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 260}}>
        <div style={{opacity: op, background: 'rgba(29,21,48,0.72)', color: '#FBF4E6', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 52, padding: '16px 36px', borderRadius: 40}}>{ENTRIES[i].label}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
