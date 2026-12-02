/**
 * Set piloto 1: SALÓN DE NOCHE (low-poly en código). Unidades = metros; suelo en y = 0, pared del fondo en z = −3.
 * Fase 2 (aspecto): arquitectura con sombreado suave pintado; muebles con 3 tonos duros y contorno ciruela;
 * luces con halo (lámpara, luna), haz de luz por la ventana y polvo flotando.
 * Luz: lámpara cálida (luz principal de los personajes) + luna fría por la ventana.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export const LIVING_ROOM = {
  /** Fuente de luz principal (para el borde de los personajes). */
  lamp: [-2.35, 1.55, -2.1] as V3,
  lampColor: '#FFB86B',
  ambient: '#5B4B8A',
  fog: '#2A2140',
  /** Variante de día (dic. 2026): sol por la ventana, lámpara apagada. */
  day: {fog: '#E8D0C0', light: {pos: [1.6, 2.6, -3.6] as V3, color: '#FFE0B0', ambient: '#D8B8B0', intensity: 0.95}},
};

export type LivingVariant = 'night' | 'day';

/** Cielo de noche para el cristal de la ventana: degradado + estrellas (canvas). */
const useNightSky = (day = false) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, day ? '#7FB0E0' : '#141A44');
    grd.addColorStop(0.65, day ? '#BCD8F0' : '#2B2F6E');
    grd.addColorStop(1, day ? '#F4E0C8' : '#5A4A8E');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    let s = 99;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < (day ? 0 : 70); i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`;
      const r = rnd() * 1.3 + 0.3;
      g.beginPath();
      g.arc(rnd() * 256, rnd() * 180, r, 0, Math.PI * 2);
      g.fill();
    }
    // ciudad lejana
    const city = day ? '#C8A8A0' : '#1A1838';
    g.fillStyle = city;
    for (let x = 0; x < 256; x += 14 + rnd() * 10) {
      const h = 18 + rnd() * 40;
      g.fillRect(x, 256 - h, 12 + rnd() * 8, h);
      g.fillStyle = day ? 'rgba(120,140,170,0.6)' : 'rgba(255,200,120,0.8)';
      for (let k = 0; k < 4; k++) if (rnd() > 0.5) g.fillRect(x + 2 + rnd() * 8, 256 - h + 4 + rnd() * (h - 8), 2, 2);
      g.fillStyle = city;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [day]);

/** Luna con cráteres suaves. */
const useMoonTex = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#F6F1DF';
    g.beginPath();
    g.arc(64, 64, 62, 0, Math.PI * 2);
    g.fill();
    for (const [x, y, r] of [[44, 50, 12], [80, 72, 9], [58, 88, 7], [86, 40, 6]]) {
      g.fillStyle = 'rgba(180,170,150,0.35)';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

export const LivingRoomSet: React.FC<{variant?: LivingVariant; layer?: 'all' | 'fg'}> = ({variant = 'night', layer = 'all'}) => {
  const day = variant === 'day';
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const floorTex = useCanvasTexture('wood', '#8E5E44', [4, 4]);
  const wallTex = useCanvasTexture('plaster', '#B98E8A', [3, 2]);
  const sofaTex = useCanvasTexture('fabric', '#4F86AD', [2, 1]);
  const sky = useNightSky(day);
  const moon = useMoonTex();
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 28),
      cone: new THREE.CylinderGeometry(0.22, 0.38, 0.42, 28, 1, true),
      sphere: new THREE.SphereGeometry(0.5, 20, 14),
    }),
    [],
  );
  const WIN: V3 = [1.6, 2.0, -2.96];
  // mesa baja (también capa fg: tapa a quien está sentado detrás)
  const table = (
    <>
      <ToonMesh geometry={G.cyl} color="#7A4E36" position={[0.25, 0.24, -0.9]} scale={[1.0, 0.06, 0.6]} ramp={hard} />
      <ToonMesh geometry={G.cyl} color="#5A3A2A" position={[0.25, 0.11, -0.9]} scale={[0.12, 0.22, 0.12]} ramp={hard} outline={0.012} />
      <ToonMesh geometry={G.cyl} color="#F2EFE8" position={[0.45, 0.33, -0.85]} scale={[0.1, 0.12, 0.1]} ramp={hard} outline={0.01} />
      <ToonMesh geometry={G.box} color="#C94F5C" position={[0.05, 0.29, -0.95]} scale={[0.26, 0.04, 0.18]} rotation={[0, 0.4, 0]} ramp={hard} outline={0.01} />
    </>
  );
  const lights = (
    <>
        {day ? (
          <>
            {/* día: sol por la ventana + cielo claro */}
            <ambientLight color="#FFF0E4" intensity={1.25} />
            <pointLight color="#FFE8C8" intensity={2.5} distance={7} decay={1.2} position={[0.5, 2.4, -0.5]} />
            <directionalLight color="#FFE0B0" intensity={1.2} position={[2.4, 3.5, -4]} />
            <hemisphereLight color="#FFF4E8" groundColor="#A87860" intensity={0.6} />
          </>
        ) : (
          <>
            {/* luces: lámpara cálida (suave, sin anillos duros en las paredes) + luna fría + ambiente */}
            <ambientLight color="#7F86D0" intensity={0.85} />
            <pointLight color="#FFB46B" intensity={6.5} distance={9} decay={1.3} position={[-2.35, 1.6, -1.9]} />
            <directionalLight color="#A8B6FF" intensity={0.55} position={[2.4, 3, -1]} />
            <hemisphereLight color="#C9C0FF" groundColor="#3A2A4A" intensity={0.45} />
          </>
        )}
    </>
  );
  if (layer === 'fg')
    return (
      <group>
        {table}
        {lights}
      </group>
    );
  const BOOKS = ['#E8665A', '#F0B43C', '#3E8E6E', '#4C6FA8', '#9B7BD1', '#C94F5C', '#F2EFE8'];
  return (
    <group>
      {/* ── arquitectura (sombreado suave) ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshToonMaterial color="#B98058" map={floorTex} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 2, -3]}>
        <planeGeometry args={[12, 4]} />
        <meshToonMaterial color={day ? '#EACCC4' : '#C7A0A0'} map={wallTex} gradientMap={soft} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 4, 2, 0]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[10, 4]} />
          <meshToonMaterial color={day ? '#E2C4C0' : '#BC9496'} map={wallTex} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshToonMaterial color={day ? '#E8D4CC' : '#6E5468'} gradientMap={soft} />
      </mesh>
      {/* friso (mitad baja de la pared más oscura) + zócalo + moldura + esquinas: líneas que dibujan el espacio */}
      <mesh position={[0, 0.5, -2.985]}>
        <planeGeometry args={[12, 1]} />
        <meshToonMaterial color={day ? '#B88A9A' : '#7E5A6E'} gradientMap={soft} />
      </mesh>
      <ToonMesh geometry={G.box} color="#6B4232" position={[0, 1.0, -2.97]} scale={[12, 0.05, 0.04]} ramp={hard} outline={0.01} />
      <ToonMesh geometry={G.box} color="#5A3A2A" position={[0, 0.07, -2.96]} scale={[12, 0.14, 0.06]} ramp={hard} outline={0.012} />
      <ToonMesh geometry={G.box} color="#7A5040" position={[0, 3.95, -2.96]} scale={[12, 0.1, 0.08]} ramp={hard} outline={0.012} />
      {[-1, 1].map((sd) => (
        <ToonMesh key={sd} geometry={G.box} color="#6B4232" position={[sd * 3.97, 2, -2.97]} scale={[0.06, 4, 0.06]} ramp={hard} outline={0.012} />
      ))}

      {/* ── ventana: cielo con estrellas y ciudad, luna con halo, cortinas, alféizar ── */}
      <ToonMesh geometry={G.box} color="#4A2E22" position={WIN} scale={[1.7, 1.5, 0.08]} ramp={hard} />
      <mesh position={[WIN[0], WIN[1], -2.9]}>
        <planeGeometry args={[1.5, 1.3]} />
        <meshBasicMaterial map={sky} />
      </mesh>
      {!day && (
        <mesh position={[1.92, 2.32, -2.89]}>
          <circleGeometry args={[0.18, 40]} />
          <meshBasicMaterial map={moon} transparent />
        </mesh>
      )}
      <Glow position={day ? [WIN[0], WIN[1], -2.8] : [1.92, 2.32, -2.85]} size={day ? 2.2 : 0.9} color={day ? '#FFF0D0' : '#B8C4FF'} opacity={day ? 0.45 : 0.55} />
      <ToonMesh geometry={G.box} color="#4A2E22" position={[WIN[0], WIN[1], -2.88]} scale={[0.05, 1.3, 0.04]} ramp={hard} outline={0.008} />
      <ToonMesh geometry={G.box} color="#4A2E22" position={[WIN[0], WIN[1], -2.88]} scale={[1.5, 0.05, 0.04]} ramp={hard} outline={0.008} />
      <ToonMesh geometry={G.box} color="#6B4232" position={[WIN[0], 1.2, -2.85]} scale={[1.9, 0.07, 0.22]} ramp={hard} />
      {[-1, 1].map((sd) => (
        <group key={sd} position={[WIN[0] + sd * 1.0, 2.05, -2.85]}>
          <ToonMesh geometry={G.box} color="#6A3B7A" scale={[0.32, 1.95, 0.08]} ramp={hard} />
          {[-0.08, 0.06].map((dx) => (
            <ToonMesh key={dx} geometry={G.box} color="#5A2F6A" position={[dx, 0, 0.05]} scale={[0.03, 1.9, 0.02]} ramp={hard} outline={0} />
          ))}
        </group>
      ))}
      <ToonMesh geometry={G.cyl} color="#3A2A22" position={[WIN[0], 3.05, -2.8]} rotation={[0, 0, Math.PI / 2]} scale={[0.04, 2.5, 0.04]} ramp={hard} outline={0.01} />
      {/* haz de luna en el suelo */}
      <LightShaft from={[WIN[0] + 0.1, 2.1, -2.85]} to={[WIN[0] - 0.5, 0.0, -0.9]} r0={0.55} r1={1.1} color={day ? '#FFE0A8' : '#8FA0FF'} opacity={day ? 0.22 : 0.14} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[WIN[0] - 0.5, 0.008, -1.0]}>
        <planeGeometry args={[1.3, 1.1]} />
        <meshBasicMaterial color={day ? '#FFC880' : '#6A78C8'} transparent opacity={day ? 0.3 : 0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* ── cuadro ── */}
      <ToonMesh geometry={G.box} color="#E0A43A" position={[-1.2, 2.3, -2.96]} scale={[0.9, 0.65, 0.05]} ramp={hard} />
      <mesh position={[-1.2, 2.3, -2.93]}>
        <planeGeometry args={[0.75, 0.5]} />
        <meshToonMaterial color="#6FA3A8" gradientMap={soft} />
      </mesh>
      <mesh position={[-1.2, 2.22, -2.925]}>
        <circleGeometry args={[0.12, 24]} />
        <meshBasicMaterial color="#F6D08A" />
      </mesh>

      {/* ── estantería en la pared izquierda ── */}
      <group position={[-3.75, 0, -0.9]} rotation={[0, Math.PI / 2, 0]}>
        <ToonMesh geometry={G.box} color="#6B4430" position={[0, 1.1, 0]} scale={[1.2, 2.2, 0.38]} ramp={hard} />
        {[0.45, 1.05, 1.65].map((y, i) => (
          <group key={y}>
            <ToonMesh geometry={G.box} color="#4E3122" position={[0, y, 0.04]} scale={[1.08, 0.05, 0.32]} ramp={hard} outline={0.008} />
            {Array.from({length: 7}).map((_, j) => (
              <ToonMesh key={j} geometry={G.box} color={BOOKS[(i * 3 + j) % BOOKS.length]} position={[-0.42 + j * 0.13, y + 0.17 + (j % 3) * 0.015, 0.06]} scale={[0.1, 0.3 + (j % 3) * 0.04, 0.24]} rotation={[0, 0, j === 5 ? 0.18 : 0]} ramp={hard} outline={0.008} />
            ))}
          </group>
        ))}
      </group>

      {/* ── sofá ── */}
      <group position={[-0.2, 0, -2.2]}>
        <ToonMesh geometry={G.box} color="#4F86AD" map={sofaTex} position={[0, 0.3, 0]} scale={[2.4, 0.4, 0.9]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#4A80A6" map={sofaTex} position={[0, 0.75, -0.33]} scale={[2.4, 0.6, 0.24]} ramp={hard} />
        {[-1, 1].map((sd) => (
          <ToonMesh key={sd} geometry={G.box} color="#44789C" position={[sd * 1.28, 0.5, 0]} scale={[0.22, 0.6, 0.9]} ramp={hard} />
        ))}
        {[-0.4, 0.4].map((dx) => (
          <ToonMesh key={dx} geometry={G.box} color="#5A93BA" map={sofaTex} position={[dx, 0.53, 0.05]} scale={[0.76, 0.08, 0.7]} ramp={hard} outline={0.012} />
        ))}
        <ToonMesh geometry={G.box} color="#E8665A" position={[-0.75, 0.72, -0.12]} scale={[0.42, 0.36, 0.14]} rotation={[0.2, 0.15, 0.1]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#F0B43C" position={[0.8, 0.72, -0.12]} scale={[0.42, 0.36, 0.14]} rotation={[0.2, -0.2, -0.1]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#E7D8B8" position={[0.25, 0.62, 0.0]} scale={[0.55, 0.05, 0.5]} rotation={[0, 0.3, 0]} ramp={hard} outline={0.01} />
      </group>

      {/* ── alfombra con anillo + mesa baja con taza y libro ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -0.4]}>
        <circleGeometry args={[1.6, 48]} />
        <meshToonMaterial color="#7A4A7A" gradientMap={soft} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -0.4]}>
        <ringGeometry args={[1.32, 1.42, 64]} />
        <meshToonMaterial color="#E0A43A" gradientMap={soft} />
      </mesh>
      {table}

      {/* ── lámpara de pie (luz principal) con halo y charco de luz ── */}
      <group position={[-2.35, 0, -2.1]}>
        <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.02, 0]} scale={[0.4, 0.04, 0.4]} ramp={hard} />
        <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.7, 0]} scale={[0.04, 1.4, 0.04]} ramp={hard} outline={0.01} />
        <ToonMesh geometry={G.cone} color="#FFE3B0" emissive="#FFC27A" emissiveIntensity={day ? 0 : 1.5} position={[0, 1.55, 0]} ramp={hard} outline={0.012} />
        {!day && (
          <>
            <Glow position={[0, 1.5, 0.05]} size={1.6} color="#FFB86B" opacity={0.55} />
            <Glow position={[0, 1.45, 0.05]} size={0.5} color="#FFF1D0" opacity={0.7} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, 0.25]}>
              <circleGeometry args={[1.3, 40]} />
              <meshBasicMaterial color="#FF9A4D" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </>
        )}
      </group>

      {/* ── planta ── */}
      <group position={[2.9, 0, -2.2]}>
        <ToonMesh geometry={G.cyl} color="#C9643E" position={[0, 0.25, 0]} scale={[0.45, 0.5, 0.45]} ramp={hard} />
        {[
          [0, 0.85, 0, 0.55],
          [-0.25, 0.7, 0.1, 0.42],
          [0.22, 0.75, -0.05, 0.4],
          [0.05, 1.15, 0, 0.38],
        ].map(([x, y, z, sc], i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E8E6E' : '#4FA67E'} position={[x, y, z]} scale={[sc, sc, sc]} ramp={hard} outline={0.015} />
        ))}
      </group>

      {/* polvo en la luz de la lámpara y en el haz de la ventana */}
      {!day && <Dust t={t} box={[[-3.2, 0.4, -2.6], [-1.2, 2.6, -0.8]]} count={45} color="#FFD9A0" />}
      <Dust t={t + 7} box={[[0.6, 0.2, -2.6], [2.2, 2.2, -0.8]]} count={40} color={day ? '#FFE3B0' : '#B8C4FF'} size={0.014} />

      {lights}
    </group>
  );
};
