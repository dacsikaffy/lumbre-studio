/**
 * MUNDO 3D (fase 0, dic. 2026): núcleo compartido.
 *   · cámara 3D determinista (claves → posición, objetivo, fov) que usan a la vez el lienzo three.js y la
 *     proyección de los personajes SVG (misma matemática → los personajes se pegan al suelo con paralaje real)
 *   · material toon (bandas duras) + contorno de casco invertido del mismo ciruela que los personajes
 *   · plan: docs/REFERENCE_3D_BREAKDOWN.md §6
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {TOON_OUTLINE} from '../characters/ToonPerson';

export type V3 = [number, number, number];

export interface Cam3 {
  pos: V3;
  target: V3;
  fov: number;
}
export interface Cam3Key {
  at: number;
  cam: Partial<Cam3>;
  ease?: (t: number) => number;
}
export const inOut3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** Cámara en el segundo t + temblor de mano (la imagen nunca se queda quieta). */
export const cam3At = (keys: Cam3Key[], t: number, handheld = 1): Cam3 => {
  let cur: Cam3 = {pos: [0, 1.5, 6], target: [0, 1, 0], fov: 40, ...keys[0].cam};
  let out = cur;
  for (let i = 1; i < keys.length; i++) {
    const next: Cam3 = {...cur, ...keys[i].cam};
    if (t >= keys[i].at) {
      cur = next;
      out = cur;
      continue;
    }
    if (t > keys[i - 1].at) {
      const k = (keys[i].ease ?? inOut3)((t - keys[i - 1].at) / (keys[i].at - keys[i - 1].at));
      out = {pos: lerpV(cur.pos, next.pos, k), target: lerpV(cur.target, next.target, k), fov: lerp(cur.fov, next.fov, k)};
    }
    break;
  }
  const h = handheld;
  return {
    pos: [out.pos[0] + h * 0.02 * Math.sin(t * 1.9), out.pos[1] + h * 0.015 * Math.sin(t * 2.3 + 1), out.pos[2]],
    target: [out.target[0] + h * 0.012 * Math.sin(t * 1.4 + 2), out.target[1] + h * 0.01 * Math.sin(t * 1.7), out.target[2]],
    fov: out.fov,
  };
};

/** Cámara three.js equivalente (para proyectar puntos fuera del lienzo). */
export const makeCamera = (c: Cam3, aspect: number) => {
  const cam = new THREE.PerspectiveCamera(c.fov, aspect, 0.05, 200);
  cam.position.set(...c.pos);
  cam.lookAt(...c.target);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  return cam;
};

/** Mueve la cámara del lienzo a `c` en cada frame. */
export const CameraDriver: React.FC<{c: Cam3}> = ({c}) => {
  const {camera} = useThree();
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = c.fov;
  pc.position.set(...c.pos);
  pc.lookAt(...c.target);
  pc.updateProjectionMatrix();
  pc.updateMatrixWorld(true);
  return null;
};

/**
 * Punto del mundo → lienzo (px) + escala del rig: un personaje de `height` metros (el rig mide ~742 unidades
 * de pies a coronilla a escala 1) se dibuja con esta escala para medir lo que mediría en 3D a esa distancia.
 */
export const projectRig = (cam: THREE.PerspectiveCamera, world: V3, W: number, H: number, height = 1.7) => {
  const v = new THREE.Vector3(...world).project(cam);
  const depth = new THREE.Vector3(...world).applyMatrix4(cam.matrixWorldInverse).z * -1;
  const f = H / 2 / Math.tan(((cam.fov * Math.PI) / 180) / 2);
  const px = (height * f) / Math.max(0.01, depth);
  return {x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, scale: px / 742, depth, visible: depth > 0.1};
};

/* ───────────── Aspecto toon ───────────── */

/** Rampa de 3 tonos (sombra dura, medio, luz) para MeshToonMaterial. */
export const useToonRamp = () =>
  useMemo(() => {
    const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
    const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }, []);

const outlineMat = new THREE.MeshBasicMaterial({color: TOON_OUTLINE, side: THREE.BackSide});

/** Malla toon con contorno de casco invertido (la misma línea gruesa ciruela que los personajes). */
export const ToonMesh: React.FC<{
  geometry: THREE.BufferGeometry;
  color: string;
  position?: V3;
  rotation?: V3;
  scale?: V3;
  outline?: number;
  emissive?: string;
  emissiveIntensity?: number;
  ramp: THREE.Texture;
  map?: THREE.Texture;
}> = ({geometry, color, position, rotation, scale, outline = 0.035, emissive, emissiveIntensity = 1, ramp, map}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh geometry={geometry}>
      <meshToonMaterial color={color} gradientMap={ramp} emissive={emissive ?? '#000000'} emissiveIntensity={emissive ? emissiveIntensity : 0} map={map ?? null} />
    </mesh>
    {outline > 0 && <OutlineHull geometry={geometry} width={outline} />}
  </group>
);

/** Contorno: copia de la geometría inflada por las normales, sólo caras traseras, color plano. */
const OutlineHull: React.FC<{geometry: THREE.BufferGeometry; width: number}> = ({geometry, width}) => {
  const g = useMemo(() => {
    const c = geometry.clone();
    const pos = c.getAttribute('position') as THREE.BufferAttribute;
    // normales suavizadas por posición (si no, las cajas se abren por las esquinas)
    const key = (i: number) => `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    if (!c.getAttribute('normal')) c.computeVertexNormals();
    const nrm = c.getAttribute('normal') as THREE.BufferAttribute;
    const acc = new Map<string, THREE.Vector3>();
    for (let i = 0; i < pos.count; i++) {
      const k = key(i);
      const v = acc.get(k) ?? new THREE.Vector3();
      v.add(new THREE.Vector3(nrm.getX(i), nrm.getY(i), nrm.getZ(i)));
      acc.set(k, v);
    }
    for (let i = 0; i < pos.count; i++) {
      const n = acc.get(key(i))!.clone().normalize();
      pos.setXYZ(i, pos.getX(i) + n.x * width, pos.getY(i) + n.y * width, pos.getZ(i) + n.z * width);
    }
    pos.needsUpdate = true;
    return c;
  }, [geometry, width]);
  return <mesh geometry={g} material={outlineMat} />;
};

/** Textura procedural (canvas): vetas de madera / yeso / tela, para que los planos no se vean lisos. */
export const useCanvasTexture = (kind: 'wood' | 'plaster' | 'fabric', base: string, repeat: [number, number] = [1, 1]) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    if (kind === 'wood') {
      for (let i = 0; i < 9; i++) {
        g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.06})`;
        g.fillRect(0, i * 28.4, 256, 2);
      }
      for (let i = 0; i < 60; i++) {
        g.strokeStyle = `rgba(0,0,0,${0.03 + rnd() * 0.05})`;
        g.beginPath();
        const y = rnd() * 256;
        g.moveTo(0, y);
        g.bezierCurveTo(80, y + rnd() * 6 - 3, 170, y + rnd() * 6 - 3, 256, y);
        g.stroke();
      }
    } else {
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.04})`;
        const s = kind === 'fabric' ? 2 : 3 + rnd() * 6;
        g.fillRect(rnd() * 256, rnd() * 256, s, s);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(...repeat);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [kind, base, repeat[0], repeat[1]]);
