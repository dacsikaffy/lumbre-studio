/**
 * KITS (fase D): capas que se suman a CUALQUIER set desde el plano, sin tocar el set.
 *   · Clima (`Shot3D.weather`): lluvia, llovizna, neblina, hojas, pétalos, luciérnagas. Con su cama de sonido.
 *   · Ánimo de luz (`Shot3D.mood`): preajustes de etalonaje que se mezclan con el del set
 *     (dorado, hora azul, nublado, tenso, esperanza, íntimo).
 * La gente de fondo vive en el rig (`rig.extra` = figurante genérico) y en `SETS[set].extras`.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, type V3} from './core';
import type {Grade3D} from './Stage3D';

/** Lluvia: segmentos que caen en una caja (determinista por frame). */
export const RainFall: React.FC<{t: number; box: [V3, V3]; count?: number; speed?: number; length?: number; opacity?: number}> = ({t, box, count = 420, speed = 9, length = 0.28, opacity = 0.7}) => {
  const seeds = useMemo(() => {
    let s = 77;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({length: count}, () => [rnd(), rnd(), rnd(), 0.8 + rnd() * 0.5]);
  }, [count]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const [a, b] = box;
  const pos = new Float32Array(count * 6);
  seeds.forEach(([u, v, w, sp], i) => {
    const x = a[0] + (b[0] - a[0]) * u;
    const z = a[2] + (b[2] - a[2]) * w;
    const h = b[1] - a[1];
    const y = b[1] - ((((v * h + t * speed * sp) % h) + h) % h);
    pos.set([x, y, z, x - 0.02, y - length, z], i * 6);
  });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#D8E4FF" transparent opacity={opacity} depthWrite={false} />
    </lineSegments>
  );
};

/** Cosas que caen girando (hojas, pétalos): planos pequeños con vaivén. */
const Falling: React.FC<{t: number; box: [V3, V3]; count: number; colors: string[]; size: number; speed: number}> = ({t, box, count, colors, size, speed}) => {
  const seeds = useMemo(() => {
    let s = 31;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({length: count}, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
  }, [count]);
  const [a, b] = box;
  const h = b[1] - a[1];
  return (
    <group>
      {seeds.map(([u, v, w, ph, c], i) => {
        const y = b[1] - ((((v * h + t * speed * (0.7 + ph * 0.6)) % h) + h) % h);
        const x = a[0] + (b[0] - a[0]) * u + Math.sin(t * 1.3 + ph * 6) * 0.35;
        const z = a[2] + (b[2] - a[2]) * w + Math.cos(t * 1.1 + ph * 6) * 0.2;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[t * 2 + ph * 6, t * 1.4 + ph * 3, t * 0.8]} scale={[1, 0.55, 1]}>
            <circleGeometry args={[size / 2, 7]} />
            <meshBasicMaterial color={colors[Math.floor(c * colors.length)]} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Neblina: capas planas translúcidas a ras de suelo que se desplazan despacio. */
const Mist: React.FC<{t: number; box: [V3, V3]; color: string}> = ({t, box, color}) => {
  const [a, b] = box;
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[(a[0] + b[0]) / 2 + Math.sin(t * 0.1 + i) * 0.8, 0.25 + i * 0.22, a[2] + ((b[2] - a[2]) * (i + 0.5)) / 4]}>
          <planeGeometry args={[(b[0] - a[0]) * 1.6, 1.0]} />
          <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

export type WeatherKind = 'rain' | 'drizzle' | 'mist' | 'leaves' | 'petals' | 'fireflies';
export interface WeatherSpec {
  kind: WeatherKind;
  /** Zona donde ocurre (por defecto, un volumen de 9×6×9 m alrededor del origen). */
  box?: [V3, V3];
  /** 0..1 cuánto (densidad). */
  amount?: number;
  color?: string;
}

export const Weather: React.FC<{spec: WeatherSpec}> = ({spec}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const box = spec.box ?? ([[-4.5, 0, -4.5], [4.5, 6, 4.5]] as [V3, V3]);
  const k = spec.amount ?? 1;
  switch (spec.kind) {
    case 'rain':
      return <RainFall t={t} box={box} count={Math.round(800 * k)} />;
    case 'drizzle':
      return <RainFall t={t} box={box} count={Math.round(300 * k)} speed={6} length={0.16} opacity={0.6} />;
    case 'mist':
      return <Mist t={t} box={box} color={spec.color ?? '#F2EEF6'} />;
    case 'leaves':
      return <Falling t={t} box={box} count={Math.round(40 * k)} colors={['#D8823A', '#E8A84A', '#B8552E', '#8EA04A']} size={0.09} speed={0.6} />;
    case 'petals':
      return <Falling t={t} box={box} count={Math.round(60 * k)} colors={['#FBF6EE', '#F6C8D0', '#F2A8B8']} size={0.04} speed={0.45} />;
    case 'fireflies':
      return <Dust t={t} box={[[box[0][0], 0.2, box[0][2]], [box[1][0], 2.2, box[1][2]]]} count={Math.round(45 * k)} color="#D8FF8A" size={0.035} />;
  }
};

/** Cama de sonido del clima (se suma a las del set). */
export const weatherBeds = (w?: WeatherSpec): {src: string; vol: number}[] =>
  !w
    ? []
    : w.kind === 'rain'
      ? [{src: 'audio/sfx/mix3d/bed-lluvia-suave.mp3', vol: 0.4 * (w.amount ?? 1)}]
      : w.kind === 'drizzle'
        ? [{src: 'audio/sfx/mix3d/bed-lluvia-suave.mp3', vol: 0.2 * (w.amount ?? 1)}]
        : w.kind === 'leaves'
          ? [{src: 'audio/sfx/mix3d/bed-montana-viento.mp3', vol: 0.18}]
          : [];

/** Ánimo de luz: etalonaje que se mezcla encima del del set. */
export const MOODS = {
  /** hora dorada: cálido, viñeta suave, color rico */
  golden: {wash: '#FFB060', washOpacity: 0.12, vignette: 0.45, saturation: 1.08, lift: '#5A2A10', liftOpacity: 0.06},
  /** hora azul: frío, melancólico, menos saturado */
  blue: {wash: '#4A6AC8', washOpacity: 0.14, vignette: 0.55, saturation: 0.88, lift: '#1A2A5A', liftOpacity: 0.1},
  /** nublado: apagado, sin contraste */
  overcast: {wash: '#9AA0B0', washOpacity: 0.14, vignette: 0.35, saturation: 0.8, contrast: 0.94},
  /** tensión: viñeta cerrada, verdoso, más contraste */
  tense: {wash: '#5A7A6A', washOpacity: 0.1, vignette: 0.75, contrast: 1.1, saturation: 0.85, lift: '#0A2A20', liftOpacity: 0.08},
  /** esperanza / revelación: lavado claro y cálido, viñeta abierta, negros levantados */
  hope: {wash: '#FFE0B0', washOpacity: 0.1, vignette: 0.25, saturation: 1.05, lift: '#FFD8A8', liftOpacity: 0.05},
  /** íntimo: cálido y cerrado */
  intimate: {wash: '#FF9A6A', washOpacity: 0.08, vignette: 0.65, contrast: 1.04, lift: '#3A1020', liftOpacity: 0.06},
} satisfies Record<string, Grade3D>;
export type Mood = keyof typeof MOODS;

/** Etalonaje final del plano: el del set con el ánimo encima (el ánimo manda en lavado y viñeta). */
export const withMood = (g: Grade3D, mood?: Mood): Grade3D => (mood ? {...g, ...(MOODS[mood] as Grade3D), grain: g.grain} : g);
