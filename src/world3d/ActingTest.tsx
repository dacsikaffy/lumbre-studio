/**
 * Prueba de actuación (fase A), 14 s en el salón:
 *   Mateo entra caminando (pasos sincronizados) y se sienta con una taza; Sofía viene hacia cámara, se seca una
 *   lágrima y se tapa la cara; Mateo se levanta, cruza el salón, le pone la mano en el hombro y se abrazan
 *   (de pie el uno junto al otro, el escenario los pone en 3/4 por el ángulo con la cámara).
 */
import React from 'react';
import {Stage3D, type Actor3D} from './Stage3D';
import {CamPath, E} from './camera';
import {LIVING_ROOM, LivingRoomSet} from './LivingRoom';
import {ramp, walkPath} from './acting';
import {poseAt} from '../characters/poses';
import type {FaceKey} from '../characters/Face';

export const ACTING_SECONDS = 14;

const PATH = new CamPath({pos: [0.4, 1.55, 4.4], target: [0, 1.0, -1.0], fov: 46})
  .hold(7.2, {drift: [0.4, 0, -0.5]})
  .pushIn(3.6, {to: {pos: [0.75, 1.5, 2.2], target: [0.5, 1.25, -0.5], fov: 40}, ease: E.inOut})
  .orbit(3.2, {center: [0.5, 1.2, -0.5], degrees: -16, dolly: -0.3});

const SOFA_SPOT: [number, number, number] = [-0.55, 0, -1.55];
const mateoIn = walkPath([[-3.2, 0, -0.6], [-1.6, 0, -1.0], SOFA_SPOT], {at: 0.3});
const mateoToHer = walkPath([SOFA_SPOT, [0.0, 0, -0.9], [0.22, 0, -0.55]], {at: 8.1, speed: 0.9});
// para el abrazo da un paso más hacia ella
const mateoHugStep = walkPath([[0.22, 0, -0.55], [0.5, 0, -0.5]], {at: 11.0, speed: 0.6});
const sofiaWalk = walkPath([[1.4, 0, -2.4], [1.0, 0, -1.2], [0.85, 0, -0.4]], {at: 3.0, speed: 0.8});
const k = (at: number, expr: FaceKey['expr']): FaceKey => ({at, expr});

const cast = (t: number): Actor3D[] => {
  const m = t < 8.1 ? mateoIn(t) : t < 11.0 ? mateoToHer(t) : mateoHugStep(t);
  const s = sofiaWalk(t);
  const mSit = ramp(t, [{at: 3.0, v: 1, dur: 0.9}, {at: 7.3, v: 0, dur: 0.8}]);
  const hug = t > 11.4;
  return [
    {
      name: 'mateo',
      at: m.at,
      // de pie junto a ella: girado hacia ella y hacia cámara → vista 3/4 automática
      facing: m.walking ? m.facing : t > 9.4 ? [1, 0, 0.9] : undefined,
      walking: m.walking,
      height: 1.8,
      holding: t > 3.6 && t < 7.2 ? 'mug' : undefined,
      reach: t > 9.9 && !hug ? {to: 'sofia', part: 'shoulder'} : hug ? {to: 'sofia', part: 'back', hand: 'both'} : undefined,
      rig: {
        role: 'male',
        ...m.rig,
        sit: mSit,
        pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: 4.0, pose: 'slump'}, {at: 7.2, pose: 'idle'}]),
        torsoLean: hug ? ramp(t, [{at: 11.4, v: 10, dur: 0.6}]) : undefined,
        headTilt: hug ? 10 : undefined,
        face: {expr: [k(0, 'neutral'), k(3.4, 'sad'), k(6.3, 'worried'), k(7.4, 'determined'), k(9.9, 'love'), k(11.4, 'peace')], gaze: t > 6 ? [0.8, 0] : 'auto'},
      },
    },
    {
      name: 'sofia',
      at: s.at,
      facing: s.walking ? s.facing : t > 10.8 ? [-1, 0, 0.9] : undefined,
      walking: s.walking,
      height: 1.65,
      reach: hug ? {to: 'mateo', part: 'back', hand: 'both'} : undefined,
      rig: {
        role: 'female',
        ...s.rig,
        pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: 5.3, pose: 'wipeTear', dur: 0.5}, {at: 6.4, pose: 'coverFace', dur: 0.5}, {at: 10.6, pose: 'idle', dur: 0.6}]),
        heartGlow: hug ? Math.min(1, (t - 11.4) * 0.8) : 0.3,
        torsoLean: hug ? ramp(t, [{at: 11.4, v: 10, dur: 0.6}]) : undefined,
        headTilt: hug ? 12 : undefined,
        face: {expr: [k(0, 'sad'), k(5.3, 'cry'), k(10.6, 'shock'), k(11.4, 'peace')], fx: [{kind: 'tear', at: 5.4, until: 11}], gaze: t > 10.6 ? [0.8, 0] : 'auto'},
      },
    },
  ];
};

export const ActingTest: React.FC = () => (
  <Stage3D path={PATH} set={<LivingRoomSet />} fog={{color: LIVING_ROOM.fog, near: 7, far: 16}} light={{pos: LIVING_ROOM.lamp, color: LIVING_ROOM.lampColor, ambient: LIVING_ROOM.ambient}} cast={cast} />
);
