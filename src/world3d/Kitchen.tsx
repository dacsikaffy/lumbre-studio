/**
 * Set 8: COCINA Y COMEDOR (dic. 2026). La vida de casa: desayunos, cenas en familia, la charla en la barra.
 * Toque latinoamericano sin exagerar: azulejo de talavera azul y blanco detrás de la encimera, repisas abiertas
 * con ollas de barro y tazas, cafetera, frutero, plantas en la ventana, mesa de madera con mantel tejido.
 * Metros; suelo y = 0; encimera en la pared del fondo (z = −2.8), isla en el centro-izquierda (tapa la cintura de
 * quien está detrás: capa `fg`), mesa de comedor a la derecha. Variantes:
 *   morning  sol de la mañana por la ventana (haz + polvo), vapor del café
 *   evening  atardecer azul en la ventana, lámpara colgante sobre la mesa y luces bajo las repisas
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export type KitchenVariant = 'morning' | 'evening';

export const KITCHEN = {
  /** De pie detrás de la isla, de cara a cámara (cocinar, hablar en la barra). */
  island: [-1.0, 0, -1.75] as V3,
  islandR: [-0.35, 0, -1.75] as V3,
  /** Frente al fregadero (de espaldas a cámara). */
  sink: [-0.9, 0, -2.25] as V3,
  /** Sillas detrás de la mesa, de cara a cámara. */
  seatL: [1.05, 0, -1.5] as V3,
  seatR: [1.85, 0, -1.5] as V3,
  table: [1.45, 0, -0.8] as V3,
  window: [-0.9, 1.75, -2.78] as V3,
  look: {
    morning: {fog: '#F2DCC0', light: {pos: [-0.9, 2.2, -3.5] as V3, color: '#FFD49A', ambient: '#E8C8B0', intensity: 0.95}},
    evening: {fog: '#2A2440', light: {pos: [1.45, 2.0, -0.8] as V3, color: '#FFB86B', ambient: '#5A4A7A', intensity: 0.9}},
  },
};

/** Azulejo de talavera: azul cobalto y amarillo sobre blanco. */
const useTalavera = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const x = i * 64;
        const y = j * 64;
        g.fillStyle = '#F4EFE4';
        g.fillRect(x, y, 64, 64);
        g.fillStyle = '#2E4E9A';
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 + Math.PI / 4;
          g.beginPath();
          g.ellipse(x + 32 + Math.cos(a) * 14, y + 32 + Math.sin(a) * 14, 11, 6, a, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#E8B23A';
        g.beginPath();
        g.arc(x + 32, y + 32, 6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#2E4E9A';
        for (const [cx, cy] of [[x, y], [x + 64, y], [x, y + 64], [x + 64, y + 64]]) {
          g.beginPath();
          g.arc(cx, cy, 9, 0, Math.PI * 2);
          g.fill();
        }
        g.strokeStyle = 'rgba(160,150,140,0.6)';
        g.lineWidth = 2;
        g.strokeRect(x + 1, y + 1, 62, 62);
      }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 2.2);
    return tex;
  }, []);

const useKitchenSky = (variant: KitchenVariant) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, 128);
    if (variant === 'morning') {
      grd.addColorStop(0, '#9FC8E8');
      grd.addColorStop(1, '#FFE8C0');
    } else {
      grd.addColorStop(0, '#2A2A68');
      grd.addColorStop(0.7, '#7A5A9A');
      grd.addColorStop(1, '#F29A7A');
    }
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    // casas vecinas y una buganvilia
    g.fillStyle = variant === 'morning' ? '#E8C0A0' : '#3A2E50';
    g.fillRect(0, 92, 60, 36);
    g.fillStyle = variant === 'morning' ? '#A8D0C8' : '#2E2A48';
    g.fillRect(60, 84, 68, 44);
    if (variant === 'evening') {
      g.fillStyle = '#FFD08A';
      g.fillRect(14, 102, 10, 12);
      g.fillRect(84, 96, 10, 12);
    }
    g.fillStyle = variant === 'morning' ? '#D0508A' : '#7A3A6A';
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(100 + Math.cos(i) * 18, 20 + Math.sin(i * 1.7) * 12, 7, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [variant]);

const Island: React.FC<{hard: THREE.Texture; G: Record<string, THREE.BufferGeometry>; wood: THREE.Texture; t: number; morning: boolean}> = ({hard, G, wood, t, morning}) => (
  <group position={[-0.7, 0, -1.25]}>
    <ToonMesh geometry={G.box} color="#3E7E86" position={[0, 0.45, 0]} scale={[1.7, 0.9, 0.6]} ramp={hard} />
    {[-0.42, 0.42].map((x) => (
      <ToonMesh key={x} geometry={G.box} color="#357078" position={[x, 0.47, 0.305]} scale={[0.78, 0.8, 0.02]} ramp={hard} outline={0.006} />
    ))}
    <ToonMesh geometry={G.box} color="#C89A70" map={wood} position={[0, 0.93, 0]} scale={[1.82, 0.06, 0.7]} ramp={hard} />
    {/* frutero, tabla con pan y taza humeante */}
    <group position={[-0.5, 0.96, 0.05]}>
      <ToonMesh geometry={G.bowl} color="#C9643E" scale={[0.2, 0.08, 0.2]} ramp={hard} outline={0.008} />
      {[['#F2C14E', -0.06, 0], ['#E8665A', 0.06, 0.02], ['#7FB84E', 0, -0.06]].map(([c, x, z], i) => (
        <ToonMesh key={i} geometry={G.sphere} color={c as string} position={[x as number, 0.08, z as number]} scale={[0.09, 0.09, 0.09]} ramp={hard} outline={0.006} />
      ))}
    </group>
    <ToonMesh geometry={G.box} color="#A87452" position={[0.1, 0.975, 0.05]} scale={[0.4, 0.03, 0.26]} ramp={hard} outline={0.006} />
    <ToonMesh geometry={G.box} color="#E0B070" position={[0.1, 1.02, 0.05]} rotation={[0, 0.3, 0]} scale={[0.24, 0.07, 0.1]} ramp={hard} outline={0.006} />
    <group position={[0.55, 0.96, 0.08]}>
      <ToonMesh geometry={G.cyl} color="#F2EFE8" position={[0, 0.06, 0]} scale={[0.08, 0.12, 0.08]} ramp={hard} outline={0.006} />
      {morning &&
        [0, 1, 2].map((i) => {
          const u = ((t * 0.4 + i / 3) % 1);
          return <Glow key={i} position={[Math.sin(t * 2 + i) * 0.03, 0.15 + u * 0.35, 0]} size={0.12 + u * 0.12} color="#FFFFFF" opacity={0.35 * (1 - u)} />;
        })}
    </group>
  </group>
);

const Table: React.FC<{hard: THREE.Texture; G: Record<string, THREE.BufferGeometry>; wood: THREE.Texture; cloth: THREE.Texture}> = ({hard, G, wood, cloth}) => (
  <group position={KITCHEN.table}>
    <ToonMesh geometry={G.box} color="#A87452" map={wood} position={[0, 0.76, 0]} scale={[1.5, 0.06, 0.85]} ramp={hard} />
    <ToonMesh geometry={G.box} color="#E8665A" map={cloth} position={[0, 0.795, 0]} scale={[0.45, 0.01, 0.9]} ramp={hard} outline={0} />
    {[[-0.68, -0.36], [0.68, -0.36], [-0.68, 0.36], [0.68, 0.36]].map(([x, z]) => (
      <ToonMesh key={`${x}${z}`} geometry={G.box} color="#8A5A3C" position={[x, 0.37, z]} scale={[0.06, 0.74, 0.06]} ramp={hard} outline={0.008} />
    ))}
    <ToonMesh geometry={G.cyl} color="#F2EFE8" position={[0.25, 0.84, 0.1]} scale={[0.07, 0.1, 0.07]} ramp={hard} outline={0.006} />
    <ToonMesh geometry={G.cyl} color="#F2EFE8" position={[-0.3, 0.81, 0.15]} scale={[0.26, 0.02, 0.26]} ramp={hard} outline={0.006} />
  </group>
);

export const KitchenSet: React.FC<{variant?: KitchenVariant; layer?: 'all' | 'fg'}> = ({variant = 'morning', layer = 'all'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const morning = variant === 'morning';
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const plaster = useCanvasTexture('plaster', '#F4E4C8', [3, 2]);
  const floor = useCanvasTexture('tiles', '#C8987A', [8, 8]);
  const wood = useCanvasTexture('wood', '#C89A70', [2, 1]);
  const cloth = useCanvasTexture('stripes', '#E8665A', [1, 1]);
  const talavera = useTalavera();
  const sky = useKitchenSky(variant);
  const sign = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 90;
    const g = c.getContext('2d')!;
    g.fillStyle = '#FBF4E6';
    g.font = 'italic 600 40px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Bendito hogar', 128, 46);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      sphere: new THREE.SphereGeometry(0.5, 16, 12),
      bowl: new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      shade: new THREE.CylinderGeometry(0.1, 0.32, 0.26, 24, 1, true),
    }),
    [],
  );
  const lights = morning ? (
    <>
      <ambientLight color="#FFF0E0" intensity={0.95} />
      <directionalLight color="#FFD49A" intensity={1.3} position={[-2, 4, -6]} />
      <hemisphereLight color="#FFF4E0" groundColor="#B8806A" intensity={0.5} />
    </>
  ) : (
    <>
      <ambientLight color="#8A7AA8" intensity={0.85} />
      <pointLight color="#FFB86B" intensity={4} distance={5} decay={1.4} position={[1.45, 1.75, -0.8]} />
      <pointLight color="#FFC88A" intensity={1.6} distance={3} decay={1.5} position={[-0.9, 1.55, -2.5]} />
      <hemisphereLight color="#A898C8" groundColor="#5A4A5A" intensity={0.55} />
    </>
  );
  if (layer === 'fg')
    return (
      <group>
        <Island hard={hard} G={G} wood={wood} t={t} morning={morning} />
        <Table hard={hard} G={G} wood={wood} cloth={cloth} />
        {lights}
      </group>
    );
  const W = KITCHEN.window;
  return (
    <group>
      {/* arquitectura */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.4]}>
        <planeGeometry args={[7, 5.6]} />
        <meshToonMaterial color="#D8AA8A" map={floor} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 1.6, -2.8]}>
        <planeGeometry args={[7, 3.2]} />
        <meshToonMaterial color="#F4E4C8" map={plaster} gradientMap={soft} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 3.2, 1.6, -0.4]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[5.6, 3.2]} />
          <meshToonMaterial color={sd < 0 ? '#E8D0B0' : '#D8E4D0'} map={plaster} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 3.2, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7, 5.6]} />
        <meshToonMaterial color="#F2E8D8" gradientMap={soft} />
      </mesh>
      {/* azulejo de talavera tras la encimera */}
      <mesh position={[-0.9, 1.22, -2.785]}>
        <planeGeometry args={[4.0, 0.62]} />
        <meshToonMaterial color="#FFFFFF" map={talavera} gradientMap={soft} />
      </mesh>

      {/* encimera del fondo: muebles bajos, cubierta, fregadero, fogones, cafetera */}
      <group position={[-0.9, 0, -2.5]}>
        <ToonMesh geometry={G.box} color="#3E7E86" position={[0, 0.44, 0]} scale={[4.0, 0.88, 0.6]} ramp={hard} />
        {Array.from({length: 6}, (_, i) => (
          <ToonMesh key={i} geometry={G.box} color="#357078" position={[-1.66 + i * 0.665, 0.46, 0.305]} scale={[0.62, 0.78, 0.02]} ramp={hard} outline={0.006} />
        ))}
        <ToonMesh geometry={G.box} color="#E8E0D2" position={[0, 0.91, 0]} scale={[4.08, 0.06, 0.66]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#9AA4B0" position={[0, 0.94, 0]} scale={[0.6, 0.02, 0.4]} ramp={hard} outline={0.006} />
        <ToonMesh geometry={G.cyl} color="#9AA4B0" position={[0, 1.08, -0.22]} scale={[0.03, 0.26, 0.03]} ramp={hard} outline={0.006} />
        <ToonMesh geometry={G.box} color="#2A2834" position={[1.3, 0.95, 0]} scale={[0.6, 0.02, 0.5]} ramp={hard} outline={0.006} />
        {[[1.15, -0.1], [1.45, 0.1]].map(([x, z], i) => (
          <group key={i} position={[x, 0.97, z]}>
            <ToonMesh geometry={G.cyl} color={i ? '#C9643E' : '#2E2A3A'} position={[0, 0.09, 0]} scale={[0.24, 0.18, 0.24]} ramp={hard} outline={0.008} />
          </group>
        ))}
        {/* cafetera de olla */}
        <group position={[-1.5, 0.94, -0.05]}>
          <ToonMesh geometry={G.cyl} color="#B84A3A" position={[0, 0.12, 0]} scale={[0.18, 0.24, 0.18]} ramp={hard} outline={0.008} />
          <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.26, 0]} scale={[0.08, 0.06, 0.08]} ramp={hard} outline={0.006} />
        </group>
      </group>

      {/* ventana sobre el fregadero */}
      <group position={W}>
        <ToonMesh geometry={G.box} color="#F2EFE8" scale={[1.2, 1.0, 0.06]} ramp={hard} />
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.04, 0.84]} />
          <meshBasicMaterial map={sky} />
        </mesh>
        <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 0, 0.06]} scale={[0.04, 0.84, 0.03]} ramp={hard} outline={0.004} />
        <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, -0.52, 0.12]} scale={[1.3, 0.05, 0.22]} ramp={hard} />
        {[-0.4, -0.05, 0.35].map((x, i) => (
          <group key={x} position={[x, -0.42, 0.14]}>
            <ToonMesh geometry={G.cyl} color="#C9643E" scale={[0.12, 0.14, 0.12]} ramp={hard} outline={0.006} />
            {[0, 1, 2].map((k) => (
              <ToonMesh key={k} geometry={G.sphere} color={i === 1 ? '#FF8FA8' : k % 2 ? '#3E8E6E' : '#4FA67E'} position={[Math.cos(k * 2) * 0.05, 0.12 + k * 0.04, Math.sin(k * 2) * 0.03]} scale={[0.1, 0.12, 0.1]} ramp={hard} outline={0.005} />
            ))}
          </group>
        ))}
      </group>
      {morning && (
        <>
          <LightShaft from={[W[0], W[1], W[2] + 0.1]} to={[-0.3, 0, -0.6]} r0={0.45} r1={0.9} color="#FFD49A" opacity={0.18} />
          <Dust t={t} box={[[-1.8, 0.6, -2.4], [0.4, 2.4, -0.4]]} count={50} />
        </>
      )}
      <Glow position={[W[0], W[1], W[2] + 0.2]} size={1.8} color={morning ? '#FFE8C0' : '#C88AB0'} opacity={morning ? 0.4 : 0.25} />

      {/* repisas abiertas: ollas de barro, tazas, frascos; luz bajo la repisa por la noche */}
      {[1.8, 2.35].map((y, r) => (
        <group key={y} position={[1.7, y, -2.65]}>
          <ToonMesh geometry={G.box} color="#A87452" map={wood} scale={[1.3, 0.05, 0.26]} ramp={hard} />
          {r === 0
            ? [-0.45, -0.2, 0.05, 0.3].map((x, i) => (
                <ToonMesh key={x} geometry={G.cyl} color={['#F2EFE8', '#E8665A', '#2E4E9A', '#F2C14E'][i]} position={[x, 0.08, 0]} scale={[0.1, 0.12, 0.1]} ramp={hard} outline={0.006} />
              ))
            : [-0.35, 0.1, 0.45].map((x, i) => (
                <ToonMesh key={x} geometry={G.sphere} color="#B85A3A" position={[x, 0.14, 0]} scale={[0.26 - i * 0.04, 0.22 - i * 0.03, 0.22]} ramp={hard} outline={0.008} />
              ))}
          {!morning && <Glow position={[0, -0.08, 0.05]} size={0.9} color="#FFC88A" opacity={0.35} />}
        </group>
      ))}
      {/* letrero de madera pintado a mano */}
      <group position={[-2.3, 2.1, -2.77]}>
        <ToonMesh geometry={G.box} color="#A87452" map={wood} scale={[0.7, 0.3, 0.03]} ramp={hard} outline={0.008} />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.62, 0.22]} />
          <meshBasicMaterial map={sign} transparent />
        </mesh>
      </group>
      {/* reloj de pared */}
      <group position={[0.75, 2.35, -2.77]}>
        <ToonMesh geometry={G.cyl} color="#F2EFE8" rotation={[Math.PI / 2, 0, 0]} scale={[0.34, 0.04, 0.34]} ramp={hard} outline={0.01} />
        <mesh position={[0, 0, 0.03]} rotation={[0, 0, -((t / 60) * Math.PI * 2)]}>
          <planeGeometry args={[0.012, 0.13]} />
          <meshBasicMaterial color="#1D1530" />
        </mesh>
        <mesh position={[0, 0, 0.03]} rotation={[0, 0, morning ? -0.9 : 2.4]}>
          <planeGeometry args={[0.016, 0.09]} />
          <meshBasicMaterial color="#1D1530" />
        </mesh>
      </group>
      {/* nevera */}
      <ToonMesh geometry={G.box} color="#E8E4DA" position={[2.6, 0.95, -2.4]} scale={[0.75, 1.9, 0.7]} ramp={hard} />
      <ToonMesh geometry={G.box} color="#C8C4BA" position={[2.32, 1.2, -2.04]} scale={[0.03, 0.4, 0.03]} ramp={hard} outline={0.004} />
      {/* imanes y un dibujo infantil en la nevera */}
      <mesh position={[2.55, 1.45, -2.04]}>
        <planeGeometry args={[0.22, 0.28]} />
        <meshBasicMaterial color="#FFF8E8" />
      </mesh>

      {/* isla (también capa fg) */}
      <Island hard={hard} G={G} wood={wood} t={t} morning={morning} />

      {/* comedor: mesa de madera con mantel tejido, sillas, lámpara colgante */}
      <Table hard={hard} G={G} wood={wood} cloth={cloth} />
      {[KITCHEN.seatL, KITCHEN.seatR].map((p, i) => (
        <group key={i} position={[p[0], 0, p[2] - 0.05]}>
          <ToonMesh geometry={G.box} color="#8A5A3C" position={[0, 0.46, 0]} scale={[0.42, 0.05, 0.42]} ramp={hard} outline={0.01} />
          <ToonMesh geometry={G.box} color="#8A5A3C" position={[0, 0.82, -0.2]} scale={[0.42, 0.7, 0.04]} ramp={hard} outline={0.01} />
        </group>
      ))}
      <group position={[KITCHEN.table[0], 2.0, KITCHEN.table[2]]}>
        <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.6, 0]} scale={[0.012, 1.2, 0.012]} ramp={hard} outline={0} />
        <ToonMesh geometry={G.shade} color="#C9643E" emissive="#FFC27A" emissiveIntensity={morning ? 0.15 : 0.7} ramp={hard} outline={0.01} />
        {!morning && <Glow position={[0, -0.15, 0]} size={1.1} color="#FFB86B" opacity={0.6} />}
      </group>
      {/* planta grande en la esquina */}
      <group position={[-2.75, 0, -1.9]}>
        <ToonMesh geometry={G.cyl} color="#C9643E" position={[0, 0.25, 0]} scale={[0.42, 0.5, 0.42]} ramp={hard} />
        {Array.from({length: 6}, (_, i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E8E6E' : '#4FA67E'} position={[Math.cos(i) * 0.2, 0.7 + (i % 3) * 0.25, Math.sin(i) * 0.15]} scale={[0.34, 0.4, 0.3]} ramp={hard} outline={0.01} />
        ))}
      </group>
      {lights}
    </group>
  );
};
