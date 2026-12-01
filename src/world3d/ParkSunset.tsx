/**
 * Set piloto 2: PARQUE EN LA COLINA AL ATARDECER (low-poly en código). Unidades = metros.
 * La cima de la colina está en el origen (y ≈ 0); el sol se pone detrás (−z), así los personajes
 * llevan contraluz dorado. Camino, banco, farolas, árboles a contraluz, colinas lejanas, polen.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Glow, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export const PARK_SUNSET = {
  sun: [0, 3.2, -42] as V3,
  sunColor: '#FFB067',
  ambient: '#FF8A6A',
  fog: '#F0A070',
};

/** Altura del terreno: cima suave en el origen que cae hacia los lados. */
export const parkHeight = (x: number, z: number) => {
  const r2 = x * x + z * z * 0.8;
  return -0.018 * r2 + 0.05 * Math.sin(x * 0.9) * Math.cos(z * 0.7);
};

const useSkyTexture = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 8;
    c.height = 256;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, 256);
    // la cúpula mapea v = 0.5 al horizonte: el degradado cálido se concentra justo encima
    grd.addColorStop(0, '#2A2868');
    grd.addColorStop(0.22, '#5E3A8A');
    grd.addColorStop(0.34, '#B8527E');
    grd.addColorStop(0.42, '#F27A5E');
    grd.addColorStop(0.47, '#FFAA5E');
    grd.addColorStop(0.5, '#FFD890');
    grd.addColorStop(1, '#FFE2A8');
    g.fillStyle = grd;
    g.fillRect(0, 0, 8, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

export const ParkSunsetSet: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const sky = useSkyTexture();
  const grassTex = useCanvasTexture('fabric', '#8E8A50', [14, 14]);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 18),
      sphere: new THREE.SphereGeometry(0.5, 18, 12),
      cone: new THREE.ConeGeometry(0.5, 1, 7),
    }),
    [],
  );

  // terreno con relieve
  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(90, 90, 90, 90);
    g.rotateX(-Math.PI / 2);
    const p = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, parkHeight(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);

  // camino: cinta que sigue el terreno, de la cámara hacia la puesta de sol
  const path = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i <= 40; i++) {
      const z = 9 - i * 0.6;
      const x = 1.4 * Math.sin(z * 0.28) + 0.3;
      pts.push([x, 0, z]);
    }
    const pos: number[] = [];
    const idx: number[] = [];
    pts.forEach(([x, , z], i) => {
      const w = 0.55;
      for (const s of [-1, 1]) pos.push(x + s * w, parkHeight(x + s * w, z) + 0.015, z);
      if (i < pts.length - 1) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);

  const TREES: [number, number, number][] = [
    [-3.6, -2.6, 1.15],
    [-5.4, -5.5, 1.4],
    [3.9, -3.4, 1.25],
    [6.2, -7.5, 1.5],
    [-2.2, -9.5, 1.2],
    [2.0, -12, 1.3],
  ];
  const LAMPS: V3[] = [
    [-0.9, 0, 2.2],
    [1.9, 0, -2.6],
    [-0.4, 0, -7.2],
  ];

  return (
    <group>
      {/* cielo (cúpula) — sin niebla */}
      <mesh>
        <sphereGeometry args={[80, 32, 16]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} />
      </mesh>
      {/* sol bajo con halos y rayos */}
      <mesh position={PARK_SUNSET.sun}>
        <circleGeometry args={[3.2, 48]} />
        <meshBasicMaterial color="#FFE6B0" fog={false} />
      </mesh>
      <Glow position={[0, 3.2, -41]} size={22} color="#FFB067" opacity={0.65} />
      <Glow position={[0, 3.2, -40.5]} size={9} color="#FFE6B0" opacity={0.75} />
      {Array.from({length: 9}).map((_, i) => {
        const a = ((i - 4) / 4) * 0.9 + 0.04 * Math.sin(t * 0.3 + i);
        return (
          <mesh key={i} position={[0, 3.2, -41.5]} rotation={[0, 0, a]}>
            <planeGeometry args={[1.6 + (i % 3) * 0.6, 70]} />
            <meshBasicMaterial color="#FFC98A" transparent opacity={0.06} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
          </mesh>
        );
      })}

      {/* colinas lejanas en capas (más moradas cuanto más lejos) */}
      {[
        [-30, -34, 26, 7, '#8E5A86'],
        [18, -38, 30, 8, '#7E4E80'],
        [-6, -30, 22, 4.5, '#A86A82'],
        [30, -28, 18, 5, '#A86A82'],
      ].map(([x, z, r, h, c], i) => (
        <mesh key={i} position={[x as number, -3, z as number]} scale={[r as number, h as number, (r as number) * 0.6]}>
          <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshToonMaterial color={c as string} gradientMap={soft} />
        </mesh>
      ))}
      {/* terreno y camino */}
      <mesh geometry={ground}>
        <meshToonMaterial color="#9AA45A" map={grassTex} gradientMap={soft} />
      </mesh>
      <mesh geometry={path}>
        <meshToonMaterial color="#E8B98A" gradientMap={soft} />
      </mesh>

      {/* árboles a contraluz */}
      {TREES.map(([x, z, s], i) => {
        const y = parkHeight(x, z);
        return (
          <group key={i} position={[x, y, z]} scale={[s, s, s]}>
            <ToonMesh geometry={G.cyl} color="#4A2A2E" position={[0, 0.9, 0]} scale={[0.22, 1.8, 0.22]} ramp={hard} />
            {[
              [0, 2.2, 0, 1.5],
              [-0.5, 1.9, 0.2, 1.0],
              [0.55, 2.0, -0.1, 1.05],
              [0.1, 2.75, 0, 1.0],
            ].map(([fx, fy, fz, fs], j) => (
              <ToonMesh key={j} geometry={G.sphere} color={j % 2 ? '#5E7A3E' : '#6E8A4A'} position={[fx, fy, fz]} scale={[fs, fs * 0.9, fs]} ramp={hard} outline={0.03} />
            ))}
          </group>
        );
      })}

      {/* banco */}
      <group position={[1.35, parkHeight(1.35, -0.9), -0.9]} rotation={[0, -0.25, 0]}>
        {[0.42, 0.5, 0.58].map((zz, i) => (
          <ToonMesh key={i} geometry={G.box} color="#9A5A36" position={[0, 0.46, zz - 0.5]} scale={[1.5, 0.05, 0.07]} ramp={hard} outline={0.012} />
        ))}
        {[0.62, 0.78].map((yy) => (
          <ToonMesh key={yy} geometry={G.box} color="#9A5A36" position={[0, yy, -0.2]} scale={[1.5, 0.08, 0.04]} rotation={[-0.15, 0, 0]} ramp={hard} outline={0.012} />
        ))}
        {[-0.65, 0.65].map((xx) => (
          <ToonMesh key={xx} geometry={G.box} color="#2E2A3A" position={[xx, 0.25, -0.05]} scale={[0.06, 0.5, 0.36]} ramp={hard} outline={0.012} />
        ))}
      </group>

      {/* farolas (encendiéndose) */}
      {LAMPS.map(([x, , z], i) => {
        const y = parkHeight(x, z);
        return (
          <group key={i} position={[x, y, z]}>
            <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 1.2, 0]} scale={[0.07, 2.4, 0.07]} ramp={hard} outline={0.012} />
            <ToonMesh geometry={G.box} color="#FFE3B0" emissive="#FFC27A" emissiveIntensity={1.3} position={[0, 2.5, 0]} scale={[0.2, 0.26, 0.2]} ramp={hard} outline={0.014} />
            <ToonMesh geometry={G.cone} color="#2E2A3A" position={[0, 2.71, 0]} scale={[0.34, 0.16, 0.34]} ramp={hard} outline={0.012} />
            <Glow position={[0, 2.5, 0.02]} size={1.1} color="#FFB86B" opacity={0.55} />
          </group>
        );
      })}

      {/* flores en la hierba cerca de la cima */}
      {Array.from({length: 40}).map((_, i) => {
        const a = i * 2.39;
        const r = 1.6 + (i % 7) * 0.45;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r * 0.8 + 0.5;
        return (
          <mesh key={i} position={[x, parkHeight(x, z) + 0.05, z]}>
            <sphereGeometry args={[0.045, 8, 6]} />
            <meshToonMaterial color={['#FFD06A', '#FF8FA8', '#F2EFE8'][i % 3]} gradientMap={hard} />
          </mesh>
        );
      })}

      {/* polen dorado en el aire */}
      <Dust t={t} box={[[-4, 0.3, -5], [4, 3.2, 2.5]]} count={70} color="#FFD08A" size={0.02} />

      {/* luz: sol bajo DETRÁS (contraluz cálido) + cielo rosa + relleno frío desde delante */}
      <ambientLight color="#F2B090" intensity={0.8} />
      <directionalLight color="#FFB067" intensity={1.6} position={[0, 4, -20]} />
      <directionalLight color="#B8A8FF" intensity={0.6} position={[2, 3, 10]} />
      <hemisphereLight color="#FFC08A" groundColor="#5A2F5E" intensity={0.55} />
    </group>
  );
};
