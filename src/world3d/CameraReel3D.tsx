/** Fase 1: bobina de cámara 3D en el salón — cada movimiento de las referencias, encadenado sin cortes (salvo el POV). */
import React from 'react';
import {Stage3D, type Actor3D} from './Stage3D';
import {CamPath, E} from './camera';
import {LIVING_ROOM, LivingRoomSet} from './LivingRoom';
import type {FaceKey} from '../characters/Face';
import {poseAt} from '../characters/poses';
import type {V3} from './core';

const k = (at: number, expr: FaceKey['expr']): FaceKey => ({at, expr});
const MATEO: V3 = [-0.55, 0, -0.1];
const SOFIA: V3 = [0.75, 0, -0.35];
const head = (p: V3): V3 => [p[0], 1.47, p[2]];

const PATH = new CamPath({pos: [0, 1.4, 6.2], target: [0.1, 1.1, -0.4], fov: 40, focus: 6.3, aperture: 0})
  .pushIn(2.6, {to: {pos: [0.55, 1.5, 1.95], target: head(SOFIA), fov: 34, focus: 2.3, aperture: 9}})
  .orbit(3.4, {center: [0.3, 1.3, -0.3], degrees: 38, target: head(MATEO), dolly: 0.5, fov: 38}, 'Órbita sobre el hombro + cambio de foco')
  .crane(2.6, {up: 1.25, back: 1.9, target: [0.1, 0.95, -0.4], fov: 44}, 'Grúa arriba y atrás')
  .whip(0.42, {to: {target: [1.95, 2.3, -2.9], fov: 30}}, 'Latigazo con desenfoque')
  .hold(0.6, {drift: [0.05, 0, -0.1], label: 'Latigazo con desenfoque'})
  .tiltReveal(2.0, {to: head(MATEO), drift: [-0.5, -0.7, -0.9], fov: 36}, 'Tilt que revela (luna → él)')
  .cut({pos: [-0.05, 0.3, 2.9], target: [-0.45, 1.15, -0.1], fov: 46, iris: 0.42, focus: 3.0, aperture: 0})
  .move(2.2, {pos: [-0.15, 0.36, 2.4]}, E.inOut, 'Contrapicado subjetivo (POV) con iris')
  .flyThrough(3.2, {points: [[0.1, 0.95, 0.9], [0.1, 1.3, -0.2], [0.9, 1.7, -1.3], [1.45, 2.0, -1.85]], lookAhead: 0.2, lookAt: [1.7, 2.1, -2.9], fov: 48}, 'Vuelo entre los dos → ventana');

// foco: ella al terminar el empuje → él durante la órbita; apertura e iris se abren/cierran por pistas
PATH.rack(4.0, 0.7, {focus: 2.0}).rack(5.6, 0.8, {aperture: 3}).rack(6.2, 1.5, {aperture: 0}).rack(13.0, 1.4, {iris: 0}).rack(14.0, 0.5, {aperture: 0});

export const REEL3D_SECONDS = Math.ceil(PATH.duration * 10) / 10;

const cast = (t: number): Actor3D[] => [
  {
    at: MATEO,
    rig: {
      role: 'male',
      pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: 4.3, pose: 'shrug'}, {at: 6.0, pose: 'idle'}, {at: 13.2, pose: 'think'}]),
      face: {expr: [k(0, 'doubt'), k(2.2, 'neutral'), k(4.3, 'worried'), k(6.0, 'smile'), k(11.4, 'shock'), k(12.0, 'smile'), k(13.2, 'smug')], talk: t > 4.2 && t < 5.8 ? 1 : 0, gaze: t > 11.2 && t < 12.6 ? [0.3, -0.4] : [0.8, 0]},
    },
  },
  {
    at: SOFIA,
    rig: {
      role: 'female',
      flipHorizontal: true,
      heartGlow: 0.65,
      face: {expr: [k(0, 'smile'), k(1.6, 'joy'), k(3.0, 'smug'), k(6.2, 'laugh'), k(8.0, 'smile'), k(13.2, 'love')], talk: t > 1.4 && t < 4.0 ? 1 : 0, gaze: [0.8, 0]},
    },
  },
];

export const CameraReel3D: React.FC<{labels?: boolean}> = ({labels = true}) => (
  <Stage3D path={PATH} set={<LivingRoomSet />} fog={{color: LIVING_ROOM.fog, near: 7, far: 16}} light={{pos: LIVING_ROOM.lamp, color: LIVING_ROOM.lampColor, ambient: LIVING_ROOM.ambient}} cast={cast} labels={labels} />
);
