/**
 * Small building blocks for the First Frame hero sets (film look, Dec 2026): standard materials with per-surface
 * roughness, boxes, cylinders and rounded boxes (bevelled edges catch the light, the main "not a game" cue).
 */
import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type {V3} from '../../../world3d/core';

export type MP = {color: string; rough?: number; map?: THREE.Texture | null; bump?: THREE.Texture | null; bumpScale?: number; emissive?: string; ei?: number; metal?: number; emissiveMap?: THREE.Texture | null};
export const Mat: React.FC<MP> = ({color, rough = 0.8, map = null, bump = null, bumpScale = 0.6, emissive, ei = 1, metal = 0, emissiveMap = null}) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={metal} map={map} bumpMap={bump} bumpScale={bump ? bumpScale : 0} emissive={emissive ?? '#000000'} emissiveIntensity={emissive ? ei : 0} emissiveMap={emissiveMap} />
);
export const Box: React.FC<{p: V3; s: V3; r?: V3} & MP> = ({p, s, r, ...m}) => (
  <mesh position={p} rotation={r} scale={s}>
    <boxGeometry args={[1, 1, 1]} />
    <Mat {...m} />
  </mesh>
);
export const Cyl: React.FC<{p: V3; rad: number; h: number; r?: V3; seg?: number; rad2?: number} & MP> = ({p, rad, h, r, seg = 18, rad2, ...m}) => (
  <mesh position={p} rotation={r}>
    <cylinderGeometry args={[rad, rad2 ?? rad, h, seg]} />
    <Mat {...m} />
  </mesh>
);

/** Rounded box, real size (no scale, so the bevel stays round). Geometries are cached by size. */
const rbCache = new Map<string, THREE.BufferGeometry>();
const rbGeo = (s: V3, radius: number) => {
  const k = `${s.join(',')}|${radius}`;
  let g = rbCache.get(k);
  if (!g) {
    g = new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(radius, Math.min(...s) / 2 - 1e-4));
    rbCache.set(k, g);
  }
  return g;
};
export const RBox: React.FC<{p: V3; s: V3; r?: V3; radius?: number} & MP> = ({p, s, r, radius = 0.012, ...m}) => (
  <mesh position={p} rotation={r} geometry={rbGeo(s, radius)}>
    <Mat {...m} />
  </mesh>
);

/** A thin tube along points (cables, lamp arms). */
export const Tube: React.FC<{pts: V3[]; rad?: number} & MP> = ({pts, rad = 0.008, ...m}) => {
  const geo = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 48, rad, 8, false), [JSON.stringify(pts), rad]);
  return (
    <mesh geometry={geo}>
      <Mat {...m} />
    </mesh>
  );
};

/** Soft rectangular light (a screen, a window): lights standard materials only, aimed at `look`. */
let rectInit = false;
export const AreaLight: React.FC<{p: V3; look: V3; w: number; h: number; color: string; intensity: number}> = ({p, look, w, h, color, intensity}) => {
  if (!rectInit) {
    RectAreaLightUniformsLib.init();
    rectInit = true;
  }
  const ref = useRef<THREE.RectAreaLight>(null);
  useLayoutEffect(() => {
    ref.current?.lookAt(...look);
  }, [look[0], look[1], look[2], p[0], p[1], p[2]]);
  return <rectAreaLight ref={ref} position={p} width={w} height={h} color={color} intensity={intensity} />;
};

/** Spot light aimed at a point given in the same local space (its target lives in the scene, so it follows). */
export const SpotAt: React.FC<{p: V3; at: V3; color: string; intensity: number; distance?: number; angle?: number; penumbra?: number; decay?: number}> = ({p, at, ...l}) => {
  const target = React.useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      <primitive object={target} position={at} />
      <spotLight position={p} target={target} decay={2} {...l} />
    </>
  );
};
