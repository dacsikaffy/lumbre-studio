/**
 * Set 6: DENTRO DEL COCHE (dic. 2026). Discusiones, silencios, la conversación sincera. Pequeño y muy de cine.
 * El coche mira hacia +z (hacia la cámara): la cámara suele estar fuera, delante del parabrisas, mirando a los
 * dos asientos; el salpicadero y el volante tapan el regazo (capa `fg`). Conductor a la izquierda.
 * Variantes:
 *   night  noche de lluvia: gotas en el parabrisas, limpiaparabrisas, luces de la ciudad que pasan, tablero azul
 *   day    mediodía: sol, árboles y fachadas que pasan
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export type CarVariant = 'night' | 'day';

export const CAR = {
  driver: [-0.42, 0, -0.05] as V3,
  passenger: [0.42, 0, -0.05] as V3,
  look: {
    night: {fog: '#0E1022', light: {pos: [0, 0.9, 0.85] as V3, color: '#7FD8FF', ambient: '#3A3A7A', intensity: 0.8}},
    day: {fog: '#C8D8E8', light: {pos: [3, 3, 2] as V3, color: '#FFF0D8', ambient: '#C8B8A8', intensity: 0.85}},
  },
};

const useDrops = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    let s = 9;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * 256;
      const y = rnd() * 256;
      const r = 0.6 + rnd() * rnd() * 2.4;
      g.fillStyle = `rgba(220,235,255,${0.18 + rnd() * 0.3})`;
      g.beginPath();
      g.ellipse(x, y, r, r * 1.4, 0, 0, Math.PI * 2);
      g.fill();
      if (rnd() > 0.7) {
        g.strokeStyle = 'rgba(220,235,255,0.35)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + 10 + rnd() * 20);
        g.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }, []);

/** Lo que pasa por fuera: luces (noche) o fachadas y árboles (día), desplazándose hacia atrás. */
const Passing: React.FC<{t: number; night: boolean}> = ({t, night}) => {
  const items = useMemo(() => Array.from({length: 14}, (_, i) => ({off: i * 1.9, side: i % 2 ? 1 : -1, h: 1.2 + (i % 4) * 0.5, c: ['#F2D08A', '#8FD0C8', '#F4A8A0', '#C8B8E8'][i % 4]})), []);
  const L = 14 * 1.9;
  return (
    <group>
      {items.map((it, i) => {
        // el coche avanza hacia +z: lo de fuera se mueve hacia −z
        const z = 8 - (((it.off + t * 6) % L) + L) % L;
        const x = it.side * 3.2;
        return night ? (
          <group key={i}>
            <Glow position={[x, 2.6, z]} size={1.4} color={i % 3 ? '#FFB86B' : '#FFE0A0'} opacity={0.75} />
            <Glow position={[x * 1.6, 1.0 + (i % 3) * 0.6, z - 3]} size={0.6} color={['#FF7A8A', '#7FD8FF', '#FFD08A'][i % 3]} opacity={0.6} />
            {/* bokeh detrás del coche (se ve por la luna trasera) */}
            <Glow position={[(((i * 0.618) % 1) - 0.5) * 5, 0.9 + (i % 4) * 0.45, z - 6]} size={0.9 + (i % 3) * 0.3} color={['#FFB86B', '#FF7A8A', '#8FD0FF', '#FFE0A0'][i % 4]} opacity={0.55} />
          </group>
        ) : (
          <group key={i} position={[x * 1.3, 0, z]}>
            <mesh position={[0, it.h, 0]}>
              <boxGeometry args={[0.2, it.h * 2, 1.7]} />
              <meshBasicMaterial color={it.c} />
            </mesh>
            {i % 3 === 0 && (
              <mesh position={[-it.side * 0.8, 1.6, 0.6]}>
                <sphereGeometry args={[0.7, 12, 8]} />
                <meshBasicMaterial color="#4FA67E" />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

const PAINT = '#94434F';

/** Todo lo que queda delante de los personajes: capó, salpicadero, volante, marco y cristal del parabrisas,
 *  limpiaparabrisas, retrovisor. Se dibuja en el set y otra vez en la capa `fg` (tapa piernas y regazo). */
const Front: React.FC<{hard: THREE.Texture; night: boolean; t: number; drops: THREE.Texture; G: Record<string, THREE.BufferGeometry>}> = ({hard, night, t, drops, G}) => {
  // limpiaparabrisas: barrido de 1,2 s cada 3 s; en reposo tumbados sobre la base del cristal
  const ph = (t % 3) / 1.2;
  const sweep = night && ph < 1 ? Math.sin(ph * Math.PI) : 0;
  const wiper = 1.45 - sweep * 1.15;
  const paintGlow = night ? '#2A1830' : '#000000';
  return (
    <group>
      {/* puertas (bajo la línea de ventanilla): tapan las piernas en los planos laterales */}
      {[-1, 1].map((sd) => (
        <ToonMesh key={sd} geometry={G.box} color={PAINT} emissive={paintGlow} emissiveIntensity={0.6} position={[sd * 0.92, 0.42, -0.1]} scale={[0.1, 0.84, 2.2]} ramp={hard} />
      ))}
      {/* capó y frontal pintados */}
      <ToonMesh geometry={G.box} color={PAINT} emissive={paintGlow} emissiveIntensity={0.6} position={[0, 0.36, 1.62]} scale={[1.92, 0.74, 1.3]} ramp={hard} />
      <ToonMesh geometry={G.box} color={PAINT} emissive={paintGlow} emissiveIntensity={0.6} position={[0, 0.78, 1.45]} rotation={[0.12, 0, 0]} scale={[1.86, 0.1, 1.0]} ramp={hard} outline={0.012} />
      {/* salpicadero */}
      <ToonMesh geometry={G.box} color="#2A2834" position={[0, 0.72, 0.8]} scale={[1.72, 0.36, 0.46]} ramp={hard} />
      <ToonMesh geometry={G.box} color="#34323E" position={[0, 0.92, 0.7]} scale={[1.72, 0.06, 0.34]} ramp={hard} outline={0.01} />
      {[-0.55, -0.3].map((x) => (
        <mesh key={x} position={[x, 0.97, 0.66]} rotation={[-0.9, 0, 0]}>
          <circleGeometry args={[0.06, 24]} />
          <meshBasicMaterial color={night ? '#7FD8FF' : '#D8E8F0'} />
        </mesh>
      ))}
      {night && <Glow position={[-0.42, 1.0, 0.62]} size={0.7} color="#7FD8FF" opacity={0.45} />}
      {/* volante (conductor, izquierda) */}
      <group position={[-0.42, 1.04, 0.46]} rotation={[0.5, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.19, 0.026, 10, 40]} />
          <meshToonMaterial color="#1D1530" gradientMap={hard} />
        </mesh>
        <ToonMesh geometry={G.cyl} color="#1D1530" position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} scale={[0.05, 0.2, 0.05]} ramp={hard} outline={0} />
      </group>
      {/* marco del parabrisas: pilares A y borde del techo */}
      {[-1, 1].map((sd) => (
        <ToonMesh key={sd} geometry={G.box} color={PAINT} emissive={paintGlow} emissiveIntensity={0.6} position={[sd * 0.86, 1.28, 0.98]} rotation={[-0.5, 0, 0]} scale={[0.1, 0.82, 0.08]} ramp={hard} outline={0.012} />
      ))}
      <ToonMesh geometry={G.box} color={PAINT} emissive={paintGlow} emissiveIntensity={0.6} position={[0, 1.64, 0.78]} scale={[1.82, 0.08, 0.14]} ramp={hard} outline={0.012} />
      {/* cristal: reflejo diagonal + gotas (noche) */}
      <group position={[0, 1.26, 1.0]} rotation={[-0.5, 0, 0]}>
        <mesh position={[0.25, 0.05, 0]} rotation={[0, 0, -0.6]}>
          <planeGeometry args={[0.18, 1.3]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={night ? 0.05 : 0.12} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {night && (
          <mesh>
            <planeGeometry args={[1.66, 0.84]} />
            <meshBasicMaterial map={drops} transparent opacity={0.9} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
      {/* limpiaparabrisas */}
      {[-0.7, -0.02].map((x) => (
        <group key={x} position={[x, 0.93, 1.21]} rotation={[-0.5, 0, 0]}>
          <group rotation={[0, 0, -wiper]}>
            <ToonMesh geometry={G.box} color="#1D1530" position={[0, 0.27, 0.01]} scale={[0.016, 0.54, 0.016]} ramp={hard} outline={0} />
          </group>
        </group>
      ))}
      {/* retrovisor con un adorno colgando */}
      <ToonMesh geometry={G.box} color="#1D1530" position={[0, 1.58, 0.7]} scale={[0.2, 0.055, 0.03]} ramp={hard} outline={0.006} />
      <group position={[0, 1.55, 0.7]} rotation={[0, 0, 0.14 * Math.sin(t * 1.6)]}>
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[0.004, 0.12, 0.004]} />
          <meshBasicMaterial color="#1D1530" />
        </mesh>
        <ToonMesh geometry={G.box} color="#E8665A" position={[0, -0.14, 0]} scale={[0.05, 0.07, 0.012]} ramp={hard} outline={0.004} />
      </group>
    </group>
  );
};

const CarLights: React.FC<{night: boolean; t: number}> = ({night, t}) =>
  night ? (
    <>
      <ambientLight color="#4A4A8A" intensity={0.5} />
      <pointLight color="#7FD8FF" intensity={1.6} distance={2.5} decay={1.5} position={[0, 0.95, 0.55]} />
      {/* farolas que pasan: barrido cálido por la cabina */}
      <pointLight color="#FFB46B" intensity={3.5 * Math.max(0, Math.sin(t * 2.4))} distance={4} decay={1.5} position={[1.8 - ((t * 2.4) % 1) * 3.6, 2.2, 0.2]} />
      <hemisphereLight color="#6A70C0" groundColor="#1A1A2A" intensity={0.35} />
    </>
  ) : (
    <>
      <ambientLight color="#FFE8D8" intensity={1.0} />
      <directionalLight color="#FFF0D8" intensity={1.4} position={[3, 4, 3]} />
      <hemisphereLight color="#D8E8FF" groundColor="#7A6A5A" intensity={0.6} />
    </>
  );

export const CarSet: React.FC<{variant?: CarVariant; layer?: 'all' | 'fg'}> = ({variant = 'night', layer = 'all'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const night = variant === 'night';
  const hard = useToonRamp('hard');
  const fabric = useCanvasTexture('fabric', '#3A3A4A', [2, 2]);
  const drops = useDrops();
  if (night) drops.offset.set(0, -t * 0.05);
  const G = useMemo(() => ({box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20)}), []);
  if (layer === 'fg')
    return (
      <group>
        <Front hard={hard} night={night} t={t} drops={drops} G={G} />
        <CarLights night={night} t={t} />
      </group>
    );
  return (
    <group>
      {/* fuera: noche lluviosa o día */}
      <mesh position={[0, 3, -10]}>
        <planeGeometry args={[40, 16]} />
        <meshBasicMaterial color={night ? '#182040' : '#9FC8E8'} fog={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial color={night ? '#14142A' : '#6A6A70'} />
      </mesh>
      <Passing t={t} night={night} />

      {/* carrocería interior: techo, pilares, puertas, suelo */}
      <ToonMesh geometry={G.box} color={PAINT} emissive={night ? '#2A1830' : '#000000'} emissiveIntensity={0.6} position={[0, 1.66, -0.2]} scale={[1.84, 0.08, 1.9]} ramp={hard} />
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <ToonMesh geometry={G.box} color="#2E2C3A" position={[sd * 0.86, 1.25, -1.0]} scale={[0.07, 0.8, 0.07]} ramp={hard} outline={0.01} />
        </group>
      ))}
      <ToonMesh geometry={G.box} color="#1E1C28" position={[0, 0.05, -0.1]} scale={[1.8, 0.1, 1.9]} ramp={hard} />
      {/* asientos con reposacabezas */}
      {[-0.42, 0.42].map((x) => (
        <group key={x} position={[x, 0, -0.35]}>
          <ToonMesh geometry={G.box} color="#3A3A4A" map={fabric} position={[0, 0.38, 0.12]} scale={[0.52, 0.16, 0.55]} ramp={hard} />
          <ToonMesh geometry={G.box} color="#3A3A4A" map={fabric} position={[0, 0.9, -0.15]} rotation={[-0.15, 0, 0]} scale={[0.5, 0.95, 0.14]} ramp={hard} />
          <ToonMesh geometry={G.box} color="#3A3A4A" map={fabric} position={[0, 1.47, -0.24]} scale={[0.3, 0.2, 0.12]} ramp={hard} />
        </group>
      ))}
      <Front hard={hard} night={night} t={t} drops={drops} G={G} />
      <CarLights night={night} t={t} />
    </group>
  );
};
