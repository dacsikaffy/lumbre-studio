/**
 * Prueba de lenguaje de planos (fase B), ~22 s y SIN narración: la historia la cuentan los ángulos y los detalles.
 *   general → móvil (llega "Tenemos que hablar", ella responde, él escribe… y deja de escribir; "Visto") →
 *   primer plano → reloj 2:00 → picado (sola) → Biblia (Salmo 34:18 se subraya) → contrapicado (se levanta) →
 *   plano a dos con Mateo → sobre el hombro de Mateo hacia ella → primer plano final.
 * Con sonido automático (ambiente, mensajes, escribir, reloj, página, foley).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {World3D, type Shot3D} from './Video3D';
import {closeUp, highAngle, lowAngle, ots, twoShot, wide} from './shots';
import {ramp} from './acting';
import type {Actor3D} from './Stage3D';
import type {V3} from './core';
import type {FaceKey} from '../characters/Face';

const SOFA: V3 = [-0.35, 0, -1.55];
const STAND: V3 = [0.1, 0, -0.9];
const MATEO: V3 = [0.95, 0, -0.75];
const k = (at: number, expr: FaceKey['expr']): FaceKey => ({at, expr});

const sofia = (rig: Omit<Actor3D['rig'], 'role'>, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.65, name: 'sofia', rig: {...rig, role: 'female'}, ...extra});
const mateo = (rig: Omit<Actor3D['rig'], 'role'>, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: 1.8, name: 'mateo', rig: {...rig, role: 'male'}, ...extra});

// tiempos (s, absolutos)
const T = [0, 2.6, 7.2, 9.6, 11.6, 14.0, 17.0, 19.4, 21.4, 23.4, 25.0];
const seg = (i: number) => ({start: T[i], end: T[i + 1], d: T[i + 1] - T[i]});

const shots: Shot3D[] = [
  {id: 'b1', ...seg(0), set: 'living', path: wide([-0.2, 0, -1.5], seg(0).d), cast: () => [sofia({posture: 'sitting', face: {expr: 'neutral', gaze: [0.2, 0.7]}}, SOFA, {phone: true})]},
  {
    id: 'b2',
    ...seg(1),
    set: 'living',
    in: 'cut',
    path: wide([-0.2, 0, -1.5], seg(1).d),
    cast: () => [],
    insert: {kind: 'phoneChat', name: 'Tomás', messages: [{from: 'them', text: 'Tenemos que hablar', at: 0.4}, {from: 'me', text: '¿Qué pasó?', at: 1.6}], typing: [2.3, 3.6], seenAt: 3.9},
  },
  {id: 'b3', ...seg(2), set: 'living', path: closeUp(SOFA, seg(2).d, {h: 1.25}), cast: () => [sofia({posture: 'sitting', face: {expr: [k(0, 'worried'), k(1.2, 'sad')], gaze: [0.1, 0.6]}}, SOFA, {phone: true})]},
  {id: 'b4', ...seg(3), set: 'living', in: 'dissolve', path: wide([-0.2, 0, -1.5], seg(3).d), cast: () => [], insert: {kind: 'clock', time: '2:00'}},
  {id: 'b5', ...seg(4), set: 'living', in: 'dissolve', path: highAngle(SOFA, seg(4).d), cast: () => [sofia({posture: 'sitting', pose: 'slump', face: {expr: 'cry', fx: [{kind: 'tear', at: 0.3}]}}, SOFA)]},
  {id: 'b6', ...seg(5), set: 'living', path: wide([-0.2, 0, -1.5], seg(5).d), cast: () => [], insert: {kind: 'bible', ref: 'Salmo 34:18', text: 'Cercano está Jehová a los quebrantados de corazón', underlineAt: 0.8}},
  {
    id: 'b7',
    ...seg(6),
    set: 'living',
    path: lowAngle(STAND, seg(6).d),
    cast: (t) => [sofia({sit: 0, pose: 'handHeart', heartGlow: ramp(t, [{at: 0.6, v: 1, dur: 1.2}]), face: {expr: [k(0, 'sad'), k(0.9, 'peace')], gaze: [0, -0.5]}}, STAND)],
  },
  {
    id: 'b8',
    ...seg(7),
    set: 'living',
    in: 'whip',
    path: twoShot(STAND, MATEO, seg(7).d),
    cast: () => [sofia({heartGlow: 0.8, face: {expr: 'smile', gaze: [0.8, 0]}}, STAND, {facing: [1, 0, 0.9]}), mateo({face: {expr: 'smile', gaze: [0.8, 0]}, pose: 'offer'}, MATEO, {facing: [-1, 0, 0.9]})],
  },
  {
    id: 'b9',
    ...seg(8),
    set: 'living',
    path: ots(MATEO, STAND, seg(8).d),
    cast: () => [sofia({heartGlow: 0.8, face: {expr: [k(0, 'smile'), k(0.8, 'love')], gaze: [0.8, 0], talk: 0.8}}, STAND, {facing: [1, 0, 0.9]}), mateo({face: {expr: 'smile', gaze: [0.8, 0]}}, MATEO, {facing: [-1, 0, -0.2]})],
  },
  {id: 'b10', ...seg(9), set: 'living', path: closeUp(STAND, seg(9).d, {h: 1.65}), cast: () => [sofia({heartGlow: 1, face: {expr: 'joy', fx: [{kind: 'sparkle', at: 0.3}]}}, STAND, {facing: [1, 0, 1.6]})]},
];

export const SHOTS_TEST_SECONDS = T[T.length - 1];

export const ShotsTest: React.FC = () => (
  <AbsoluteFill>
    <World3D shots={shots} total={SHOTS_TEST_SECONDS} bridgeSeconds={0} />
  </AbsoluteFill>
);
