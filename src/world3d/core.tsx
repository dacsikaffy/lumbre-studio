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

/**
 * Rampas de sombreado:
 *   · 'hard'  (muebles y objetos): 3 tonos duros como las referencias — la sombra ya no es casi negra
 *   · 'soft'  (paredes, suelo, techo): degradado suave pintado, sin anillos duros alrededor de las lámparas
 */
export const useToonRamp = (kind: 'hard' | 'soft' = 'hard') =>
  useMemo(() => {
    const steps = kind === 'hard' ? [138, 205, 255] : Array.from({length: 16}, (_, i) => Math.round(120 + (135 * i) / 15));
    const data = new Uint8Array(steps.flatMap((v) => [v, v, v, 255]));
    const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
    tex.minFilter = kind === 'hard' ? THREE.NearestFilter : THREE.LinearFilter;
    tex.magFilter = kind === 'hard' ? THREE.NearestFilter : THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }, [kind]);

export const outlineMat = new THREE.MeshBasicMaterial({color: TOON_OUTLINE, side: THREE.BackSide});

/**
 * Malla toon con contorno de casco invertido (la misma línea ciruela que los personajes).
 * La escala se hornea en la geometría: así el contorno mide lo mismo (en metros) en todas las caras.
 */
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
}> = ({geometry, color, position, rotation, scale, outline = 0.022, emissive, emissiveIntensity = 1, ramp, map}) => {
  const g = useMemo(() => (scale ? geometry.clone().scale(...scale) : geometry), [geometry, scale?.[0], scale?.[1], scale?.[2]]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={g}>
        <meshToonMaterial color={color} gradientMap={ramp} emissive={emissive ?? '#000000'} emissiveIntensity={emissive ? emissiveIntensity : 0} map={map ?? null} />
      </mesh>
      {outline > 0 && <OutlineHull geometry={g} width={outline} />}
    </group>
  );
};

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
/**
 * Textura procedural (canvas). Además de madera / yeso / tela:
 *   'tiles'   baldosas de barro (terracota) con junta clara y variación de tono por pieza
 *   'stripes' tela tejida a rayas (cobijas, cojines) — los colores salen de `base` + acentos fijos
 *   'stone'   piedra / adoquín irregular (calle)
 */
export const useCanvasTexture = (kind: 'wood' | 'plaster' | 'fabric' | 'tiles' | 'stripes' | 'stone' | 'mosaic', base: string, repeat: [number, number] = [1, 1]) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    if (kind === 'mosaic') {
      // mosaico hidráulico: baldosa de cemento con motivo de rombos y flor central (2 colores sobre `base`)
      const n = 2;
      const sz = 256 / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = i * sz;
          const y = j * sz;
          g.fillStyle = 'rgba(47,90,106,0.55)';
          g.beginPath();
          g.moveTo(x + sz / 2, y + 8);
          g.lineTo(x + sz - 8, y + sz / 2);
          g.lineTo(x + sz / 2, y + sz - 8);
          g.lineTo(x + 8, y + sz / 2);
          g.closePath();
          g.fill();
          g.fillStyle = base;
          g.beginPath();
          g.arc(x + sz / 2, y + sz / 2, sz * 0.18, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = 'rgba(201,100,62,0.6)';
          for (const [cx, cy] of [[x, y], [x + sz, y], [x, y + sz], [x + sz, y + sz]]) {
            g.beginPath();
            g.arc(cx, cy, sz * 0.14, 0, Math.PI * 2);
            g.fill();
          }
        }
      g.strokeStyle = 'rgba(0,0,0,0.18)';
      g.lineWidth = 2;
      for (let i = 0; i <= n; i++) {
        g.beginPath();
        g.moveTo(i * sz, 0);
        g.lineTo(i * sz, 256);
        g.moveTo(0, i * sz);
        g.lineTo(256, i * sz);
        g.stroke();
      }
    } else if (kind === 'tiles') {
      const n = 4;
      const sz = 256 / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const v = 0.86 + rnd() * 0.22;
          g.fillStyle = `rgba(${v > 1 ? '255,255,255' : '0,0,0'},${Math.abs(v - 1) * 0.6})`;
          g.fillRect(i * sz, j * sz, sz, sz);
        }
      g.strokeStyle = 'rgba(255,240,220,0.35)';
      g.lineWidth = 3;
      for (let i = 0; i <= n; i++) {
        g.beginPath();
        g.moveTo(i * sz, 0);
        g.lineTo(i * sz, 256);
        g.moveTo(0, i * sz);
        g.lineTo(256, i * sz);
        g.stroke();
      }
    } else if (kind === 'stripes') {
      const cols = [base, '#E8665A', '#F2C14E', '#2F8C8C', base, '#6A3B7A', '#F2EFE8'];
      let y = 0;
      for (let i = 0; y < 256; i++) {
        const h = 10 + ((i * 7) % 5) * 8;
        g.fillStyle = cols[i % cols.length];
        g.fillRect(0, y, 256, h);
        y += h;
      }
      for (let i = 0; i < 600; i++) {
        g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.04})`;
        g.fillRect(rnd() * 256, rnd() * 256, 3, 1);
      }
    } else if (kind === 'stone') {
      for (let i = 0; i < 70; i++) {
        const x = rnd() * 256;
        const y = rnd() * 256;
        const r = 14 + rnd() * 18;
        g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + rnd() * 0.07})`;
        g.beginPath();
        g.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.18)';
        g.lineWidth = 2;
        g.stroke();
      }
    } else if (kind === 'wood') {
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

/* ───────────── Luz pintada: halos, haces y polvo ───────────── */

const glowTexCache = new Map<string, THREE.Texture>();
/** Textura radial suave (halo) — se cachea por color. */
const glowTexture = (color: string) => {
  const hit = glowTexCache.get(color);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, color);
  grd.addColorStop(0.25, color + 'AA');
  grd.addColorStop(1, color + '00');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  glowTexCache.set(color, tex);
  return tex;
};

/** Halo (bloom barato): sprite aditivo que siempre mira a cámara. `color` en #RRGGBB. */
export const Glow: React.FC<{position: V3; size: number; color: string; opacity?: number}> = ({position, size, color, opacity = 0.8}) => (
  <sprite position={position} scale={[size, size, size]}>
    <spriteMaterial map={glowTexture(color)} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
  </sprite>
);

/** Haz de luz (ventana, foco): cono abierto aditivo que se desvanece hacia el suelo. */
export const LightShaft: React.FC<{from: V3; to: V3; r0: number; r1: number; color: string; opacity?: number}> = ({from, to, r0, r1, color, opacity = 0.16}) => {
  const geo = useMemo(() => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const g = new THREE.CylinderGeometry(r0, r1, len, 32, 8, true);
    // opacidad por vértice: fuerte junto a la fuente, nula al final
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const k = 1 - (pos.getY(i) / len + 0.5); // 0 arriba (fuente) → 1 abajo
      const a = Math.pow(1 - k, 1.6);
      cols[i * 3] = a;
      cols[i * 3 + 1] = a;
      cols[i * 3 + 2] = a;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return g;
  }, [from[0], from[1], from[2], to[0], to[1], to[2], r0, r1]);
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  const q = useMemo(() => {
    const dir = new THREE.Vector3(from[0] - to[0], from[1] - to[1], from[2] - to[2]).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [from[0], from[1], from[2], to[0], to[1], to[2]]);
  return (
    <mesh geometry={geo} position={mid} quaternion={q}>
      <meshBasicMaterial color={color} vertexColors transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Polvo flotando en la luz (determinista: depende sólo del tiempo). */
export const Dust: React.FC<{t: number; box: [V3, V3]; count?: number; color?: string; size?: number}> = ({t, box, count = 70, color = '#FFE3B0', size = 0.018}) => {
  const seeds = useMemo(() => {
    let s = 12345;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({length: count}, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
  }, [count]);
  const [a, b] = box;
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(count * 3);
  seeds.forEach(([u, v, w, p, q], i) => {
    pos[i * 3] = a[0] + (b[0] - a[0]) * ((u + 0.02 * Math.sin(t * 0.4 + p * 9)) % 1);
    pos[i * 3 + 1] = a[1] + (b[1] - a[1]) * ((v + t * (0.008 + 0.01 * q)) % 1);
    pos[i * 3 + 2] = a[2] + (b[2] - a[2]) * ((w + 0.02 * Math.cos(t * 0.33 + q * 7)) % 1);
  });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial map={glowTexture(color)} color="#FFFFFF" size={size * 3} sizeAttenuation transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
};
