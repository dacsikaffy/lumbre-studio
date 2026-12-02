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

/** Variantes (dic. 2026): atardecer (la original), amanecer con neblina, noche estrellada con luna y luciérnagas. */
export type ParkVariant = 'sunset' | 'dawn' | 'stars';
export const PARK_LOOK: Record<ParkVariant, {fog: string; light: {pos: V3; color: string; ambient: string; intensity?: number}}> = {
  sunset: {fog: PARK_SUNSET.fog, light: {pos: PARK_SUNSET.sun, color: PARK_SUNSET.sunColor, ambient: PARK_SUNSET.ambient, intensity: 0.95}},
  dawn: {fog: '#E8D0D8', light: {pos: [0, 2.2, -42], color: '#FFE0B8', ambient: '#C8B8D8', intensity: 0.9}},
  stars: {fog: '#1A1E44', light: {pos: [-8, 14, -30], color: '#C8D4FF', ambient: '#4A4A8A', intensity: 0.85}},
};
const SKY_STOPS: Record<ParkVariant, [number, string][]> = {
  sunset: [[0, '#2A2868'], [0.22, '#5E3A8A'], [0.34, '#B8527E'], [0.42, '#F27A5E'], [0.47, '#FFAA5E'], [0.5, '#FFD890'], [1, '#FFE2A8']],
  dawn: [[0, '#6A90C8'], [0.25, '#A8C0E0'], [0.38, '#E0C8D8'], [0.45, '#FFD0C0'], [0.5, '#FFE8D0'], [1, '#FFF0E0']],
  stars: [[0, '#070A24'], [0.3, '#10164A'], [0.44, '#232A6A'], [0.5, '#3A3A7A'], [1, '#3A3A7A']],
};

export {parkHeight} from './terrain';
import {parkHeight} from './terrain';

const useSkyTexture = (variant: ParkVariant) =>
  useMemo(() => {
    const stars = variant === 'stars';
    const c = document.createElement('canvas');
    c.width = stars ? 1024 : 8;
    c.height = stars ? 512 : 256;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, c.height);
    // la cúpula mapea v = 0.5 al horizonte: el degradado cálido se concentra justo encima
    for (const [o, col] of SKY_STOPS[variant]) grd.addColorStop(o, col);
    g.fillStyle = grd;
    g.fillRect(0, 0, c.width, c.height);
    if (stars) {
      let sd = 5;
      const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 700; i++) {
        const y = rnd() * rnd() * 240;
        g.fillStyle = `rgba(255,255,${220 + rnd() * 35},${0.35 + rnd() * 0.65})`;
        const r = rnd() < 0.06 ? 1.8 : 0.5 + rnd() * 0.8;
        g.beginPath();
        g.arc(rnd() * 1024, y, r, 0, Math.PI * 2);
        g.fill();
      }
      // vía láctea tenue
      g.globalAlpha = 0.12;
      for (let i = 0; i < 260; i++) {
        const u = rnd();
        g.fillStyle = '#C8C0FF';
        g.beginPath();
        g.arc(u * 1024, 60 + Math.sin(u * 6.2) * 40 + (rnd() - 0.5) * 50, 6 + rnd() * 10, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [variant]);

export const ParkSunsetSet: React.FC<{variant?: ParkVariant}> = ({variant = 'sunset'}) => {
  const dawn = variant === 'dawn';
  const night = variant === 'stars';
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const sky = useSkyTexture(variant);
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
      {/* sol bajo con halos y rayos (atardecer / amanecer) o luna (noche) */}
      {night ? (
        <>
          <mesh position={[-8, 14, -60]}>
            <circleGeometry args={[2.2, 48]} />
            <meshBasicMaterial color="#F6F1DF" fog={false} />
          </mesh>
          <Glow position={[-8, 14, -59]} size={16} color="#A8B8FF" opacity={0.45} />
        </>
      ) : (
        <>
          <mesh position={dawn ? [0, 1.6, -42] : PARK_SUNSET.sun}>
            <circleGeometry args={[dawn ? 2.4 : 3.2, 48]} />
            <meshBasicMaterial color={dawn ? '#FFF4DC' : '#FFE6B0'} fog={false} />
          </mesh>
          <Glow position={[0, dawn ? 1.6 : 3.2, -41]} size={dawn ? 28 : 22} color={dawn ? '#FFD0B8' : '#FFB067'} opacity={dawn ? 0.55 : 0.65} />
          <Glow position={[0, dawn ? 1.6 : 3.2, -40.5]} size={9} color="#FFE6B0" opacity={dawn ? 0.6 : 0.75} />
        </>
      )}
      {!night && !dawn && Array.from({length: 9}).map((_, i) => {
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
          <meshToonMaterial color={night ? ['#2A2A5A', '#222250', '#34346A', '#34346A'][i] : dawn ? ['#A8A0C8', '#9890C0', '#C0B0D0', '#C0B0D0'][i] : (c as string)} gradientMap={soft} />
        </mesh>
      ))}
      {/* terreno y camino */}
      <mesh geometry={ground}>
        <meshToonMaterial color={night ? '#4A6A6A' : dawn ? '#9AB46A' : '#9AA45A'} map={grassTex} gradientMap={soft} />
      </mesh>
      <mesh geometry={path}>
        <meshToonMaterial color={night ? '#8A8AA8' : '#E8B98A'} gradientMap={soft} />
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
              <ToonMesh key={j} geometry={G.sphere} color={night ? (j % 2 ? '#2E4A4A' : '#3A5656') : j % 2 ? '#5E7A3E' : '#6E8A4A'} position={[fx, fy, fz]} scale={[fs, fs * 0.9, fs]} ramp={hard} outline={0.03} />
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
            <ToonMesh geometry={G.box} color="#FFE3B0" emissive="#FFC27A" emissiveIntensity={dawn ? 0 : 1.3} position={[0, 2.5, 0]} scale={[0.2, 0.26, 0.2]} ramp={hard} outline={0.014} />
            <ToonMesh geometry={G.cone} color="#2E2A3A" position={[0, 2.71, 0]} scale={[0.34, 0.16, 0.34]} ramp={hard} outline={0.012} />
            {!dawn && <Glow position={[0, 2.5, 0.02]} size={night ? 1.8 : 1.1} color="#FFB86B" opacity={night ? 0.7 : 0.55} />}
            {night && (
              <>
                <pointLight color="#FFB46B" intensity={2.2} distance={4} decay={1.5} position={[0, 2.4, 0]} />
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
                  <circleGeometry args={[1.4, 32]} />
                  <meshBasicMaterial color="#FF9A4D" transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} />
                </mesh>
              </>
            )}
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

      {/* polen dorado (atardecer), neblina clara (amanecer) o luciérnagas (noche) */}
      {night ? (
        <Dust t={t} box={[[-4, 0.2, -5], [4, 2.0, 2.5]]} count={45} color="#D8FF8A" size={0.035} />
      ) : (
        <Dust t={t} box={[[-4, 0.3, -5], [4, 3.2, 2.5]]} count={70} color={dawn ? '#FFFFFF' : '#FFD08A'} size={0.02} />
      )}
      {dawn &&
        [-14, -20, -26].map((z, i) => (
          <mesh key={z} position={[0, 0.6 + i * 0.4, z]}>
            <planeGeometry args={[80, 3]} />
            <meshBasicMaterial color="#FFF0F0" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        ))}

      {night ? (
        <>
          {/* luna fría desde arriba + farolas cálidas */}
          <ambientLight color="#5A6AB0" intensity={0.75} />
          <directionalLight color="#B8C8FF" intensity={0.8} position={[-8, 14, -20]} />
          <directionalLight color="#6A70C0" intensity={0.35} position={[2, 3, 10]} />
          <hemisphereLight color="#6A78C8" groundColor="#1A1A3A" intensity={0.5} />
        </>
      ) : dawn ? (
        <>
          <ambientLight color="#F0E0E8" intensity={0.9} />
          <directionalLight color="#FFE0B8" intensity={1.2} position={[0, 3, -20]} />
          <directionalLight color="#C8D0FF" intensity={0.5} position={[2, 3, 10]} />
          <hemisphereLight color="#E8E0FF" groundColor="#7A6A7A" intensity={0.55} />
        </>
      ) : (
        <>
          {/* luz: sol bajo DETRÁS (contraluz cálido) + cielo rosa + relleno frío desde delante */}
          <ambientLight color="#F2B090" intensity={0.8} />
          <directionalLight color="#FFB067" intensity={1.6} position={[0, 4, -20]} />
          <directionalLight color="#B8A8FF" intensity={0.6} position={[2, 3, 10]} />
          <hemisphereLight color="#FFC08A" groundColor="#5A2F5E" intensity={0.55} />
        </>
      )}
    </group>
  );
};
