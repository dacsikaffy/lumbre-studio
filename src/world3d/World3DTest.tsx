/**
 * Fase 0: prueba técnica del mundo 3D + elenco Toon Glass encima.
 *   capa 1: set 3D (@remotion/three) · capa 2: personajes SVG proyectados con la MISMA cámara
 * Mide segundos por frame en la nube y comprueba que los personajes se quedan pegados al suelo al mover la cámara.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {SceneLightProvider} from '../environment/Environment';
import {CastContext} from '../characters/castContext';
import {CameraDriver, cam3At, makeCamera, projectRig, type Cam3Key, type V3} from './core';
import {LIVING_ROOM, LivingRoomSet} from './LivingRoom';
import type {FaceKey} from '../characters/Face';

const k = (at: number, expr: FaceKey['expr']): FaceKey => ({at, expr});

// empuje lento que acaba rápido + media órbita (como las referencias)
const CAM: Cam3Key[] = [
  {at: 0, cam: {pos: [-1.6, 1.45, 5.2], target: [0, 1.0, -0.6], fov: 42}},
  {at: 2.4, cam: {pos: [0.6, 1.35, 3.6], target: [0.1, 1.05, -0.4], fov: 40}},
  {at: 4, cam: {pos: [1.4, 1.3, 2.3], target: [0.35, 1.15, -0.3], fov: 36}, ease: (t) => t * t * t},
];

const CAST: {role: 'male' | 'female'; at: V3; flip?: boolean; face: NonNullable<React.ComponentProps<typeof SilhouetteRig>['face']>}[] = [
  {role: 'male', at: [-0.55, 0, -0.1], face: {expr: [k(0, 'doubt'), k(1.6, 'worried'), k(3.0, 'smile')], gaze: [0.8, 0], talk: 0}},
  {role: 'female', at: [0.75, 0, -0.35], flip: true, face: {expr: [k(0, 'smile'), k(0.6, 'joy'), k(2.2, 'smug')], gaze: [0.8, 0], talk: 1}},
];

export const World3DTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const c = cam3At(CAM, t);
  const cam = makeCamera(c, width / height);
  const lamp = projectRig(cam, LIVING_ROOM.lamp, width, height);
  // personajes de lejos a cerca (los más cercanos se dibujan encima)
  const placed = CAST.map((ch) => ({ch, p: projectRig(cam, ch.at, width, height, 1.75)})).sort((a, b) => b.p.depth - a.p.depth);
  return (
    <AbsoluteFill style={{background: LIVING_ROOM.fog}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} onCreated={({gl}) => (gl.outputColorSpace = THREE.SRGBColorSpace)}>
        <CameraDriver c={c} />
        <fog attach="fog" args={[LIVING_ROOM.fog, 7, 16]} />
        <LivingRoomSet />
        {/* sombras de contacto en el suelo 3D */}
        {CAST.map((ch, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[ch.at[0], 0.01, ch.at[2]]}>
            <circleGeometry args={[0.32, 32]} />
            <meshBasicMaterial color="#120A1E" transparent opacity={0.35} depthWrite={false} />
          </mesh>
        ))}
      </ThreeCanvas>
      <SceneLightProvider spec={{mood: 'interior', light: {color: LIVING_ROOM.lampColor, x: lamp.x, y: lamp.y, intensity: 0.85, ambient: LIVING_ROOM.ambient}}}>
        <CastContext.Provider value="modern">
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
            {placed.map(({ch, p}, i) => (p.visible ? <SilhouetteRig key={i} role={ch.role} x={p.x} y={p.y} scale={p.scale} flipHorizontal={ch.flip} face={ch.face} heartGlow={ch.role === 'female' ? 0.6 : 0} /> : null))}
          </svg>
        </CastContext.Provider>
      </SceneLightProvider>
    </AbsoluteFill>
  );
};
