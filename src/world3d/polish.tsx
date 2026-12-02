/**
 * FASE E: pulido de imagen.
 *
 * Sombras reales suaves (sin cambiar la iluminación toon del set):
 *   · una luz direccional SÓLO para sombras (intensidad casi nula) que sigue la dirección de la luz principal del set;
 *   · los muebles (todas las mallas opacas del set) proyectan sombra;
 *   · cada personaje (que es un dibujo SVG) proyecta con una cápsula invisible de su tamaño;
 *   · un "atrapasombras" en el suelo (ShadowMaterial) las pinta en tinta ciruela translúcida y suave.
 * Bloom: filtro SVG (umbral de luminancia → desenfoque → trama) sobre la imagen compuesta.
 */
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import type {V3} from './core';

export interface ShadowSpec {
  /** Altura del suelo que recibe las sombras (por defecto 0). */
  floorY?: number;
  /** Tamaño del atrapasombras (m). */
  size?: number;
  /** Opacidad de la sombra (0..1). */
  opacity?: number;
  /** Elevación mínima de la luz de sombras (grados): evita sombras larguísimas con lámparas bajas. */
  minElevation?: number;
}

type Caster = {at: V3; height: number; sitting: number; kneeling: number};

/** Marca las mallas opacas del set como proyectoras (las transparentes, sprites y líneas no). */
const MarkCasters: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m.userData.noShadow) return;
      const mat = m.material as THREE.Material | THREE.Material[];
      const mats = Array.isArray(mat) ? mat : [mat];
      const opaque = mats.every((x) => !x.transparent && x.colorWrite !== false && x.side !== THREE.BackSide && !(x as THREE.MeshBasicMaterial).isMeshBasicMaterial);
      // planos grandes (suelo, paredes, techo) no proyectan: sólo los objetos
      const g = m.geometry as THREE.BufferGeometry;
      const plane = g.type === 'PlaneGeometry' || g.type === 'CircleGeometry' || g.type === 'RingGeometry';
      m.castShadow = opaque && !plane;
    });
  });
  return null;
};

export const Shadows: React.FC<{spec: ShadowSpec; lightPos: V3; target: V3; casters: Caster[]}> = ({spec, lightPos, target, casters}) => {
  const floorY = spec.floorY ?? 0;
  const size = spec.size ?? 14;
  // dirección de la luz principal, con elevación mínima
  const dir = useMemo(() => {
    const d = new THREE.Vector3(lightPos[0] - target[0], 0, lightPos[2] - target[2]);
    if (d.lengthSq() < 1e-4) d.set(0.3, 0, 1);
    d.normalize();
    const elev = Math.max(((spec.minElevation ?? 38) * Math.PI) / 180, Math.atan2(lightPos[1] - floorY, Math.hypot(lightPos[0] - target[0], lightPos[2] - target[2])));
    return new THREE.Vector3(d.x * Math.cos(elev), Math.sin(elev), d.z * Math.cos(elev));
  }, [lightPos[0], lightPos[1], lightPos[2], target[0], target[2], floorY, spec.minElevation]);
  const center = new THREE.Vector3(target[0], floorY, target[2]);
  const lp = center.clone().add(dir.clone().multiplyScalar(12));
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffffff', 0.0001);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.radius = 5;
    l.shadow.blurSamples = 10;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.02;
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -size / 2;
    c.right = size / 2;
    c.top = size / 2;
    c.bottom = -size / 2;
    c.near = 0.5;
    c.far = 30;
    return l;
  }, [size]);
  light.position.copy(lp);
  light.target.position.copy(center);
  light.target.updateMatrixWorld();
  const capsule = useMemo(() => new THREE.CapsuleGeometry(0.5, 1, 4, 10), []);
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
      <MarkCasters />
      {/* cápsulas invisibles: la sombra de cada personaje */}
      {casters.map((c, i) => {
        const h = c.height * (c.sitting > 0.5 ? 0.72 : c.kneeling > 0.5 ? 0.62 : 1);
        const r = c.height * 0.13;
        return (
          <mesh key={i} geometry={capsule} castShadow userData={{noShadow: false}} position={[c.at[0], c.at[1] + h / 2, c.at[2]]} scale={[r * 2, Math.max(0.01, h - r * 2), r * 1.4]}>
            <meshBasicMaterial colorWrite={false} depthWrite={false} />
          </mesh>
        );
      })}
      {/* atrapasombras */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[target[0], floorY + 0.016, target[2]]} receiveShadow userData={{noShadow: true}}>
        <planeGeometry args={[size, size]} />
        <shadowMaterial color="#1D1530" transparent opacity={spec.opacity ?? 0.5} depthWrite={false} />
      </mesh>
    </>
  );
};

/** Filtro SVG de bloom: lo más brillante se difumina y se suma en trama (screen). */
export const BloomFilter: React.FC<{id: string; threshold?: number; radius?: number; strength?: number}> = ({id, threshold = 0.66, radius = 26, strength = 0.95}) => {
  // luminancia → alfa, y una curva que corta lo que está por debajo del umbral
  const slope = 1 / Math.max(0.05, 1 - threshold);
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.299 0.587 0.114 0 0" result="lum" />
        <feComponentTransfer in="lum" result="mask">
          <feFuncA type="linear" slope={slope} intercept={-threshold * slope} />
        </feComponentTransfer>
        <feComposite in="SourceGraphic" in2="mask" operator="in" result="bright" />
        <feGaussianBlur in="bright" stdDeviation={radius} result="glow" />
        <feComponentTransfer in="glow" result="glowK">
          <feFuncR type="linear" slope={strength} />
          <feFuncG type="linear" slope={strength} />
          <feFuncB type="linear" slope={strength} />
        </feComponentTransfer>
        <feBlend in="SourceGraphic" in2="glowK" mode="screen" />
      </filter>
    </svg>
  );
};
