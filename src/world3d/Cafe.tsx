/**
 * Set 4: LA CAFETERÍA (dic. 2026). Citas, primeros encuentros, conversaciones difíciles, consejo de una amiga.
 * Toque latinoamericano sin exagerar: mosaico hidráulico en el suelo, pared de yeso terracota, ventanal a una calle
 * de fachadas pastel con balcones de hierro, bugambilia, barra con cafetera, pizarra del menú, lámparas colgantes.
 * Metros; suelo y = 0; ventanal en la pared del fondo (z = −3). Variantes:
 *   day   sol de mañana por el ventanal, lámparas tenues
 *   rain  tarde de lluvia: calle azul con ventanas encendidas, gotas que bajan por el cristal, lámparas cálidas
 * La mesa principal (para dos) tapa el regazo de quien se sienta detrás: va también en la capa `fg`.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Glow, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';
import type {Actor3D} from './Stage3D';

export type CafeVariant = 'day' | 'rain';

export const CAFE = {
  table: [0.35, 0, -1.25] as V3,
  /** Sentados a la mesa principal, detrás del borde (para que la mesa los tape). */
  seatL: [-0.2, 0, -1.55] as V3,
  seatR: [0.9, 0, -1.55] as V3,
  /** De pie en la entrada (llega alguien). */
  door: [2.6, 0, 0.2] as V3,
  look: {
    day: {fog: '#E8D8C8', light: {pos: [0, 2.2, -3.4] as V3, color: '#FFF0D8', ambient: '#E0B8A0', intensity: 0.85}},
    rain: {fog: '#2A2840', light: {pos: [0.35, 2.3, -1.25] as V3, color: '#FFB86B', ambient: '#5B5A8A', intensity: 0.9}},
  },
};

/** Calle detrás del ventanal (lienzo): fachadas pastel, balcones, bugambilia; de día o con lluvia. */
const useStreet = (variant: CafeVariant) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d')!;
    const rain = variant === 'rain';
    g.fillStyle = rain ? '#2B3358' : '#9FC8E8';
    g.fillRect(0, 0, 512, 256);
    const facades = rain ? ['#4A5A78', '#5A4A6A', '#4A6A6A', '#6A5A58'] : ['#F2D08A', '#8FD0C8', '#F4A8A0', '#C8B8E8'];
    let x = -10;
    let i = 0;
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    while (x < 520) {
      const w = 110 + rnd() * 50;
      const top = 30 + rnd() * 40;
      g.fillStyle = facades[i % facades.length];
      g.fillRect(x, top, w, 256 - top);
      // ventanas con balcón de hierro
      for (let r = 0; r < 2; r++)
        for (let k = 0; k < 2; k++) {
          const wx = x + 18 + k * (w / 2);
          const wy = top + 24 + r * 80;
          g.fillStyle = rain ? (rnd() > 0.45 ? '#FFD08A' : '#22263A') : '#3A4A6A';
          g.fillRect(wx, wy, 26, 40);
          g.strokeStyle = rain ? '#141828' : '#2A2230';
          g.lineWidth = 2;
          g.strokeRect(wx - 4, wy + 30, 34, 12);
          for (let b = 0; b < 5; b++) {
            g.beginPath();
            g.moveTo(wx - 2 + b * 7.5, wy + 30);
            g.lineTo(wx - 2 + b * 7.5, wy + 42);
            g.stroke();
          }
        }
      if (i % 2 === 0) {
        // bugambilia
        g.fillStyle = rain ? '#8A3A6A' : '#E0508E';
        for (let b = 0; b < 14; b++) {
          g.beginPath();
          g.arc(x + w - 20 + Math.cos(b) * 18, top + 20 + b * 6, 8, 0, Math.PI * 2);
          g.fill();
        }
      }
      x += w + 4;
      i++;
    }
    // banqueta
    g.fillStyle = rain ? '#1E2236' : '#B8A898';
    g.fillRect(0, 226, 512, 30);
    if (rain) {
      g.fillStyle = 'rgba(255,208,138,0.25)';
      for (let k = 0; k < 6; k++) g.fillRect(30 + k * 85, 230, 30, 20);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [variant]);

/** Gotas en el cristal (se desplaza hacia abajo con el tiempo). */
const useRainGlass = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    let s = 5;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 140; i++) {
      const x = rnd() * 256;
      const y = rnd() * 256;
      const l = 6 + rnd() * 26;
      g.strokeStyle = `rgba(220,235,255,${0.25 + rnd() * 0.4})`;
      g.lineWidth = 1 + rnd() * 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 2, y + l);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1.4);
    return tex;
  }, []);

/** Mesa principal (también capa de primer plano). */
const HeroTable: React.FC<{hard: THREE.Texture; G: Record<string, THREE.BufferGeometry>}> = ({hard, G}) => (
  <group position={CAFE.table}>
    <ToonMesh geometry={G.cyl} color="#8A5A3C" position={[0, 0.76, 0]} scale={[1.05, 0.05, 1.05]} ramp={hard} />
    <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.38, 0]} scale={[0.07, 0.74, 0.07]} ramp={hard} outline={0.01} />
    <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.02, 0]} scale={[0.5, 0.04, 0.5]} ramp={hard} />
    {/* dos tazas y un postre */}
    {[-0.22, 0.24].map((x, i) => (
      <group key={x} position={[x, 0.8, 0.06]}>
        <ToonMesh geometry={G.cyl} color="#F2EFE8" position={[0, 0.05, 0]} scale={[0.1, 0.1, 0.1]} ramp={hard} outline={0.006} />
        <ToonMesh geometry={G.cyl} color="#F2EFE8" position={[0, 0.002, 0]} scale={[0.18, 0.012, 0.18]} ramp={hard} outline={0.005} />
        {i === 0 && <ToonMesh geometry={G.cyl} color="#6B3A22" position={[0, 0.1, 0]} scale={[0.085, 0.005, 0.085]} ramp={hard} outline={0} />}
      </group>
    ))}
    <ToonMesh geometry={G.box} color="#F2C14E" position={[0.02, 0.83, -0.18]} scale={[0.14, 0.07, 0.1]} ramp={hard} outline={0.006} />
  </group>
);

const CafeLights: React.FC<{rain: boolean}> = ({rain}) =>
  rain ? (
    <>
      <ambientLight color="#6A6AA8" intensity={0.42} />
      <pointLight color="#FFB46B" intensity={4} distance={5} decay={1.4} position={[0.35, 2.2, -1.25]} />
      <pointLight color="#FFB46B" intensity={3} distance={5} decay={1.4} position={[-2.3, 2.2, -1.4]} />
      <directionalLight color="#8FA0FF" intensity={0.4} position={[0, 2.5, -6]} />
      <hemisphereLight color="#C9C0FF" groundColor="#3A2A4A" intensity={0.4} />
    </>
  ) : (
    <>
      <ambientLight color="#FFE4CC" intensity={1.05} />
      <directionalLight color="#FFF0D8" intensity={1.3} position={[1, 3, -6]} />
      <pointLight color="#FFC27A" intensity={1.6} distance={4} decay={1.5} position={[0.35, 2.2, -1.25]} />
      <hemisphereLight color="#FFF0DC" groundColor="#9A7A6A" intensity={0.7} />
    </>
  );

export const CafeSet: React.FC<{variant?: CafeVariant; layer?: 'all' | 'fg'}> = ({variant = 'day', layer = 'all'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const rain = variant === 'rain';
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const floor = useCanvasTexture('mosaic', '#E8DCC8', [11, 10]);
  const wall = useCanvasTexture('plaster', '#E2B48E', [3, 2]);
  const wood = useCanvasTexture('wood', '#8A5A3C', [2, 1]);
  const street = useStreet(variant);
  const drops = useRainGlass();
  if (rain) drops.offset.set(0, -t * 0.35);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      sphere: new THREE.SphereGeometry(0.5, 16, 12),
      shade: new THREE.CylinderGeometry(0.12, 0.28, 0.24, 20, 1, true),
    }),
    [],
  );
  if (layer === 'fg')
    return (
      <group>
        <HeroTable hard={hard} G={G} />
        <CafeLights rain={rain} />
      </group>
    );
  const PENDANTS: V3[] = [
    [0.35, 2.15, -1.25],
    [2.3, 2.15, -2.3],
    [-2.3, 2.15, -1.4],
  ];
  return (
    <group>
      {/* suelo de mosaico, paredes, techo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 7]} />
        <meshToonMaterial color="#F2E8D8" map={floor} gradientMap={soft} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 3.5, 1.5, 0.5]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[7, 3]} />
          <meshToonMaterial color={sd < 0 ? '#E8BE98' : '#E2B48E'} map={wall} gradientMap={soft} />
        </mesh>
      ))}
      {/* pared del fondo con el ventanal (marco alrededor del hueco) */}
      {[
        [-2.85, 1.5, 1.3, 3],
        [2.85, 1.5, 1.3, 3],
        [0, 0.35, 4.4, 0.7],
        [0, 2.8, 4.4, 0.4],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, -3]}>
          <planeGeometry args={[w, h]} />
          <meshToonMaterial color="#E2B48E" map={wall} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 1.6, -6]}>
        <planeGeometry args={[9, 4.5]} />
        <meshBasicMaterial map={street} fog={false} />
      </mesh>
      {rain && (
        <mesh position={[0, 1.65, -2.97]}>
          <planeGeometry args={[4.4, 1.9]} />
          <meshBasicMaterial map={drops} transparent opacity={0.75} depthWrite={false} />
        </mesh>
      )}
      <mesh position={[0, 1.65, -2.98]}>
        <planeGeometry args={[4.4, 1.9]} />
        <meshBasicMaterial color={rain ? '#3A4A78' : '#FFFFFF'} transparent opacity={rain ? 0.18 : 0.08} depthWrite={false} />
      </mesh>
      {[-1.47, 0, 1.47].map((x) => (
        <ToonMesh key={x} geometry={G.box} color="#2E2A3A" position={[x, 1.65, -2.97]} scale={[0.06, 1.9, 0.06]} ramp={hard} outline={0.01} />
      ))}
      <ToonMesh geometry={G.box} color="#2E2A3A" position={[0, 2.6, -2.97]} scale={[4.4, 0.06, 0.06]} ramp={hard} outline={0.01} />
      <ToonMesh geometry={G.box} color="#6B4430" position={[0, 0.72, -2.85]} scale={[4.4, 0.06, 0.3]} ramp={hard} />
      <mesh position={[0, 3, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 7]} />
        <meshToonMaterial color="#5A3A30" gradientMap={soft} />
      </mesh>
      {/* vigas de madera */}
      {[-2, -0.5, 1, 2.5].map((z) => (
        <ToonMesh key={z} geometry={G.box} color="#6B4430" map={wood} position={[0, 2.92, z]} scale={[7, 0.14, 0.18]} ramp={hard} outline={0.012} />
      ))}

      {/* barra con cafetera, vitrina y pizarra */}
      <group position={[-2.75, 0, -1.2]}>
        <ToonMesh geometry={G.box} color="#6B4430" map={wood} position={[0, 0.5, 0]} scale={[0.9, 1.0, 2.6]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 1.02, 0]} scale={[1.0, 0.05, 2.7]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#B8C0C8" position={[0.05, 1.25, -0.8]} scale={[0.45, 0.42, 0.5]} ramp={hard} />
        <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0.3, 1.18, -0.8]} scale={[0.06, 0.12, 0.06]} ramp={hard} outline={0.006} />
        <ToonMesh geometry={G.box} color="#E8F4F8" position={[0.05, 1.2, 0.5]} scale={[0.5, 0.32, 0.9]} ramp={hard} outline={0.01} />
        {[0.25, 0.5, 0.75].map((z, i) => (
          <ToonMesh key={z} geometry={G.sphere} color={['#E0A43A', '#C9643E', '#F2C14E'][i]} position={[0.05, 1.12, z]} scale={[0.14, 0.08, 0.14]} ramp={hard} outline={0.006} />
        ))}
      </group>
      <group position={[-3.47, 1.8, -1.6]} rotation={[0, Math.PI / 2, 0]}>
        <ToonMesh geometry={G.box} color="#6B4430" scale={[1.2, 0.8, 0.04]} ramp={hard} />
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.08, 0.68]} />
          <meshToonMaterial color="#2A3A34" gradientMap={soft} />
        </mesh>
        {[0.2, 0.05, -0.1, -0.25].map((y, i) => (
          <mesh key={y} position={[-0.1 + (i % 2) * 0.05, y, 0.035]}>
            <planeGeometry args={[0.6 - i * 0.08, 0.03]} />
            <meshBasicMaterial color="#E8E4D8" />
          </mesh>
        ))}
      </group>

      {/* mesa principal + sillas */}
      <HeroTable hard={hard} G={G} />
      {[-0.55, 0.55].map((dx) => (
        <group key={dx} position={[CAFE.table[0] + dx * 1.05, 0, CAFE.table[2] - 0.35]}>
          <ToonMesh geometry={G.box} color="#2F8C8C" position={[0, 0.46, 0]} scale={[0.42, 0.05, 0.42]} ramp={hard} outline={0.01} />
          <ToonMesh geometry={G.box} color="#2F8C8C" position={[0, 0.82, -0.2]} scale={[0.42, 0.7, 0.04]} ramp={hard} outline={0.01} />
          {[-0.18, 0.18].map((x) => (
            <ToonMesh key={x} geometry={G.box} color="#2E2A3A" position={[x, 0.22, 0.17]} scale={[0.03, 0.44, 0.03]} ramp={hard} outline={0.004} />
          ))}
        </group>
      ))}
      {/* mesa del fondo */}
      <group position={[2.3, 0, -2.3]}>
        <ToonMesh geometry={G.cyl} color="#8A5A3C" position={[0, 0.76, 0]} scale={[0.9, 0.05, 0.9]} ramp={hard} />
        <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.38, 0]} scale={[0.06, 0.74, 0.06]} ramp={hard} outline={0.01} />
      </group>

      {/* lámparas colgantes */}
      {PENDANTS.map((p, i) => (
        <group key={i} position={p}>
          <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.42, 0]} scale={[0.012, 0.85, 0.012]} ramp={hard} outline={0} />
          <ToonMesh geometry={G.shade} color="#2F5A6A" emissive="#FFC27A" emissiveIntensity={rain ? 0.6 : 0.2} ramp={hard} outline={0.01} />
          <Glow position={[0, -0.12, 0]} size={rain ? 0.9 : 0.5} color="#FFB86B" opacity={rain ? 0.6 : 0.35} />
        </group>
      ))}
      {/* plantas: maceta colgante junto al ventanal y planta grande en la esquina */}
      <group position={[1.9, 2.1, -2.75]}>
        <ToonMesh geometry={G.cyl} color="#C9643E" scale={[0.3, 0.25, 0.3]} ramp={hard} outline={0.008} />
        {[0, 1, 2, 3, 4].map((i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E8E6E' : '#4FA67E'} position={[Math.cos(i * 1.3) * 0.15, -0.15 - (i % 3) * 0.14, Math.sin(i * 1.3) * 0.1]} scale={[0.16, 0.2, 0.16]} ramp={hard} outline={0.008} />
        ))}
      </group>
      <group position={[3.0, 0, -0.4]}>
        <ToonMesh geometry={G.cyl} color="#2F8C8C" position={[0, 0.25, 0]} scale={[0.45, 0.5, 0.45]} ramp={hard} />
        {[0, 1, 2, 3].map((i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E8E6E' : '#4FA67E'} position={[Math.cos(i * 1.7) * 0.2, 0.8 + i * 0.18, Math.sin(i * 1.7) * 0.15]} scale={[0.42, 0.36, 0.42]} ramp={hard} outline={0.012} />
        ))}
      </group>

      <Dust t={t} box={[[-1.5, 0.6, -2.8], [1.6, 2.4, -0.8]]} count={rain ? 20 : 45} color={rain ? '#FFD08A' : '#FFF0D0'} size={0.014} />
      <CafeLights rain={rain} />
    </group>
  );
};

/** Figurantes: barista detrás de la barra y una pareja charlando en la mesa del fondo. */
export const cafeExtras = (variant: CafeVariant) => (t: number): Actor3D[] => [
  {at: [-2.45, 0, -1.6], height: 1.65, facing: [1, 0, 0.6], rig: {role: 'female', outfit: 'hoodie-jeans', extra: 1, lively: 0.8, face: {expr: 'smile', gaze: 'auto'}, pose: 'leanIn'}},
  {at: [2.0, 0, -2.55], height: 1.75, facing: [1, 0, 0.3], rig: {role: 'male', outfit: 'hoodie-jeans', extra: 2, sit: 1, face: {expr: [{at: 0, expr: 'smile'}, {at: 3, expr: 'laugh'}, {at: 4.2, expr: 'smile'}], talk: Math.sin(t * 0.7) > 0 ? 0.7 : 0}}},
  {at: [2.65, 0, -2.4], height: 1.65, facing: [-1, 0, 0.3], rig: {role: 'female', outfit: 'top-skirt', extra: 3, sit: 1, face: {expr: [{at: 0, expr: 'joy'}, {at: 2.4, expr: 'smile'}], talk: Math.sin(t * 0.7) > 0 ? 0 : 0.7}}},
];
void (0 as unknown as CafeVariant);
