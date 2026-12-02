/**
 * Set 7: LA CAPILLA (dic. 2026). Capilla moderna y sencilla con toque latinoamericano sin exagerar: paredes de yeso
 * blanco, techo de madera a dos aguas con vigas, piso de barro, ventanas altas y estrechas con vidrios de color en
 * bloques (sin santos ni figuras), muro del fondo de listones de madera con una CRUZ DE MADERA grande retroiluminada
 * (la luz de dentro), mesa de altar con camino de mesa tejido, bancas de madera en dos columnas y pasillo central.
 * Metros; suelo y = 0; el altar mira hacia +z (hacia la entrada). Variantes:
 *   weekday  entre semana, vacía: sol de la tarde entrando por las ventanas en haces, polvo en la luz
 *   sunday   domingo lleno: luz de mañana, bancas con gente (figurantes), alfombra roja tejida
 *   wedding  boda: camino blanco con pétalos, flores blancas en cada banca, arco de flores, foquitos y velas
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Actor3D} from './Stage3D';
import {Dust, Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export type ChurchVariant = 'weekday' | 'sunday' | 'wedding';

const ROWS = 6;
const ROW_Z = (r: number) => -3.5 + r * 1.05;
const PEW_X = 1.55;

export const CHURCH = {
  /** Frente al altar, sobre la tarima (y = 0.3). */
  altar: [0, 0.3, -4.95] as V3,
  /** Al pie de la tarima, de cara al altar (novios, orar de pie). */
  front: [0, 0, -4.2] as V3,
  /** Pasillo central: z de la entrada (+4) al altar (−4.2). */
  aisle: (z: number) => [0, 0, z] as V3,
  /** Asiento en la banca `row` (0 = la primera), lado −1 izquierda / +1 derecha, `slot` 0 = junto al pasillo. */
  seat: (row: number, side: -1 | 1, slot = 0) => [side * (0.75 + slot * 0.55), 0, ROW_Z(row)] as V3,
  /** De rodillas en el escalón de la tarima. */
  kneel: [0, 0, -4.35] as V3,
  cross: [0, 2.9, -6.25] as V3,
  look: {
    weekday: {fog: '#E8D8C8', light: {pos: [-3.5, 3.2, -1] as V3, color: '#FFC88A', ambient: '#D8B8A0', intensity: 0.95}},
    sunday: {fog: '#EDE4D8', light: {pos: [3.5, 3.4, 0] as V3, color: '#FFF0D8', ambient: '#E0D0C0', intensity: 0.95}},
    wedding: {fog: '#F0DCC8', light: {pos: [0, 3.2, -5.6] as V3, color: '#FFD8A0', ambient: '#E8C8B0', intensity: 0.95}},
  },
};

/** Vidrio de color en bloques (abstracto, sin figuras). */
const useGlass = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 240;
    const g = c.getContext('2d')!;
    const cols = ['#F2C14E', '#E8A05A', '#8FD0C8', '#F4B8A8', '#FFF2D8', '#7FB8D8'];
    let s = 21;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 240; y += 24)
      for (let x = 0; x < 64; x += 32) {
        g.fillStyle = cols[Math.floor(rnd() * cols.length)];
        g.fillRect(x, y, 32, 24);
      }
    g.strokeStyle = '#2A2230';
    g.lineWidth = 3;
    for (let y = 0; y <= 240; y += 24) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(64, y);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(32, 0);
    g.lineTo(32, 240);
    g.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }, []);

/** Banca de madera: asiento, respaldo (hacia +z, detrás de quien se sienta) y costados. */
const Pew: React.FC<{x: number; z: number; hard: THREE.Texture; G: Record<string, THREE.BufferGeometry>; wood: THREE.Texture; flowers?: boolean; side: number}> = ({x, z, hard, G, wood, flowers, side}) => (
  <group position={[x, 0, z]}>
    <ToonMesh geometry={G.box} color="#A87452" map={wood} position={[0, 0.45, 0]} scale={[2.3, 0.07, 0.44]} ramp={hard} />
    <ToonMesh geometry={G.box} color="#A87452" map={wood} position={[0, 0.8, 0.24]} rotation={[0.12, 0, 0]} scale={[2.3, 0.56, 0.06]} ramp={hard} />
    {[-1, 1].map((e) => (
      <ToonMesh key={e} geometry={G.box} color="#8A5A3C" position={[e * 1.15, 0.5, 0.06]} scale={[0.07, 1.0, 0.6]} ramp={hard} outline={0.012} />
    ))}
    {flowers && (
      <group position={[-side * 1.2, 0.86, 0.06]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i === 2 ? '#F6D8DC' : '#FBF6EE'} position={[Math.cos(i * 1.4) * 0.07, (i % 3) * 0.05, Math.sin(i * 1.4) * 0.07]} scale={[0.1, 0.1, 0.1]} ramp={hard} outline={0.006} />
        ))}
        {[-1, 1].map((k) => (
          <ToonMesh key={k} geometry={G.sphere} color="#6FAE7E" position={[k * 0.06, -0.1, 0.04]} scale={[0.05, 0.12, 0.03]} ramp={hard} outline={0.004} />
        ))}
        <mesh position={[0, -0.22, 0]}>
          <boxGeometry args={[0.03, 0.3, 0.005]} />
          <meshBasicMaterial color="#FBF6EE" />
        </mesh>
      </group>
    )}
  </group>
);

export const ChurchSet: React.FC<{variant?: ChurchVariant; layer?: 'all' | 'fg'}> = ({variant = 'weekday', layer = 'all'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const wedding = variant === 'wedding';
  const sunday = variant === 'sunday';
  const weekday = variant === 'weekday';
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const plaster = useCanvasTexture('plaster', '#F2ECE2', [4, 2]);
  const tiles = useCanvasTexture('tiles', '#C08868', [9, 13]);
  const wood = useCanvasTexture('wood', '#A87452', [2, 1]);
  const slats = useCanvasTexture('wood', '#B8865E', [3, 2]);
  const runner = useCanvasTexture('stripes', '#A8564A', [1, 6]);
  const tableRunner = useCanvasTexture('stripes', '#E8665A', [1, 1]);
  const glass = useGlass();
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      sphere: new THREE.SphereGeometry(0.5, 16, 12),
    }),
    [],
  );
  const WINDOWS_Z = [-3.4, -1.3, 0.8, 2.9];
  const sun = weekday ? '#FFC07A' : sunday ? '#FFF0C8' : '#FFD8A0';
  // foquitos (boda): catenarias entre vigas
  const bulbs = useMemo(
    () =>
      wedding
        ? [-2.2, -0.2, 1.8].flatMap((z) =>
            Array.from({length: 11}, (_, i) => {
              const u = i / 10;
              return [-3.3 + u * 6.6, 4.0 - Math.sin(u * Math.PI) * 0.5, z] as V3;
            }),
          )
        : [],
    [wedding],
  );

  const pews = Array.from({length: ROWS}, (_, r) =>
    [-1, 1].map((sd) => <Pew key={`${r}${sd}`} x={sd * PEW_X} z={ROW_Z(r)} hard={hard} G={G} wood={wood} flowers={wedding} side={sd} />),
  );
  const lights = (
    <>
      <ambientLight color={weekday ? '#F0D0B0' : '#FFF0E0'} intensity={weekday ? 0.85 : 1.0} />
      <directionalLight color={sun} intensity={weekday ? 1.2 : 0.9} position={weekday ? [-6, 5, 1] : [6, 6, 0]} />
      <pointLight color="#FFD8A0" intensity={wedding ? 3 : 2} distance={6} decay={1.5} position={[0, 3, -5.6]} />
      <hemisphereLight color="#FFF4E0" groundColor="#B8806A" intensity={0.5} />
    </>
  );
  if (layer === 'fg')
    return (
      <group>
        {pews}
        {lights}
      </group>
    );

  return (
    <group>
      {/* piso de barro */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.7]}>
        <planeGeometry args={[7.2, 11.4]} />
        <meshToonMaterial color="#D09A78" map={tiles} gradientMap={soft} />
      </mesh>
      {/* pasillo: alfombra tejida (rojo) o camino blanco con pétalos (boda) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -0.4]}>
        <planeGeometry args={[0.95, 8.6]} />
        {wedding ? <meshToonMaterial color="#FBF6EE" gradientMap={soft} /> : <meshToonMaterial color="#B8685A" map={runner} gradientMap={soft} />}
      </mesh>
      {wedding &&
        Array.from({length: 40}, (_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, i]} position={[((i * 0.618) % 1 - 0.5) * 0.85, 0.01, 3.6 - ((i * 0.37) % 1) * 7.8]}>
            <circleGeometry args={[0.035, 8]} />
            <meshBasicMaterial color={i % 3 ? '#F6C8D0' : '#FFFFFF'} />
          </mesh>
        ))}

      {/* muros de yeso */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 3.6, 2.2, -0.7]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[11.4, 4.4]} />
          <meshToonMaterial color="#F2ECE2" map={plaster} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 2.8, 4.99]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[7.2, 5.6]} />
        <meshToonMaterial color="#EEE6DA" map={plaster} gradientMap={soft} />
      </mesh>
      {/* muro del fondo: yeso + panel central de listones de madera */}
      <mesh position={[0, 2.8, -6.4]}>
        <planeGeometry args={[7.2, 5.6]} />
        <meshToonMaterial color="#EFE8DC" map={plaster} gradientMap={soft} />
      </mesh>
      <ToonMesh geometry={G.box} color="#C8A07C" map={slats} position={[0, 2.6, -6.36]} scale={[2.6, 4.6, 0.05]} ramp={soft} outline={0.012} />
      {Array.from({length: 12}, (_, i) => (
        <ToonMesh key={i} geometry={G.box} color="#9A6A48" position={[-1.21 + i * 0.22, 2.6, -6.32]} scale={[0.025, 4.6, 0.03]} ramp={hard} outline={0} />
      ))}
      {/* techo de madera a dos aguas + vigas */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 1.8, 4.85, -0.7]} rotation={[Math.PI / 2, sd * 0.36, 0]}>
          <planeGeometry args={[3.85, 11.4]} />
          <meshToonMaterial color="#D4B494" map={wood} gradientMap={soft} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[-4.6, -2.6, -0.6, 1.4, 3.4].map((z) => (
        <group key={z}>
          <ToonMesh geometry={G.box} color="#6B4430" position={[0, 4.4, z]} scale={[7.2, 0.16, 0.18]} ramp={hard} />
          {[-1, 1].map((sd) => (
            <ToonMesh key={sd} geometry={G.box} color="#6B4430" position={[sd * 1.8, 4.86, z]} rotation={[0, 0, -sd * 0.36]} scale={[3.8, 0.14, 0.16]} ramp={hard} outline={0.01} />
          ))}
        </group>
      ))}
      {/* zócalo */}
      {[-1, 1].map((sd) => (
        <ToonMesh key={sd} geometry={G.box} color="#C8B8A0" position={[sd * 3.57, 0.08, -0.7]} scale={[0.05, 0.16, 11.4]} ramp={hard} outline={0.006} />
      ))}

      {/* ventanas altas y estrechas con vidrio de color */}
      {[-1, 1].map((sd) =>
        WINDOWS_Z.map((z) => (
          <group key={`${sd}${z}`} position={[sd * 3.58, 2.5, z]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
            <ToonMesh geometry={G.box} color="#E0D6C6" scale={[0.84, 2.9, 0.06]} ramp={hard} outline={0.01} />
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[0.66, 2.7]} />
              <meshBasicMaterial map={glass} />
            </mesh>
            <Glow position={[0, 0.2, 0.3]} size={1.4} color={sun} opacity={0.22} />
          </group>
        )),
      )}
      {/* haces de luz por las ventanas de la izquierda (tarde) o derecha (mañana) */}
      {!wedding &&
        WINDOWS_Z.map((z) => {
          const sd = weekday ? -1 : 1;
          return (
            <group key={z}>
              <LightShaft from={[sd * 3.4, 3.0, z]} to={[sd * 0.9, 0, z + 0.6]} r0={0.35} r1={0.75} color={sun} opacity={weekday ? 0.3 : 0.12} />
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[sd * 1.3, 0.012, z + 0.7]}>
                <planeGeometry args={[1.6, 0.7]} />
                <meshBasicMaterial color={sun} transparent opacity={weekday ? 0.28 : 0.14} blending={THREE.AdditiveBlending} depthWrite={false} />
              </mesh>
            </group>
          );
        })}
      {weekday && <Dust t={t} box={[[-3, 0.4, -4], [0, 3.2, 3]]} count={80} color="#FFE3B0" />}

      {/* tarima, escalón y mesa de altar con camino tejido */}
      <ToonMesh geometry={G.box} color="#9A6A48" map={wood} position={[0, 0.15, -5.5]} scale={[7.2, 0.3, 1.8]} ramp={hard} />
      <ToonMesh geometry={G.box} color="#A87452" map={wood} position={[0, 0.08, -4.5]} scale={[3.2, 0.16, 0.3]} ramp={hard} outline={0.012} />
      <group position={[0, 0.3, -5.7]}>
        <ToonMesh geometry={G.box} color="#8A5A3C" map={wood} position={[0, 0.5, 0]} scale={[1.6, 0.06, 0.6]} ramp={hard} />
        {[-0.7, 0.7].map((x) => (
          <ToonMesh key={x} geometry={G.box} color="#6B4430" position={[x, 0.24, 0]} scale={[0.08, 0.48, 0.5]} ramp={hard} outline={0.01} />
        ))}
        <ToonMesh geometry={G.box} color="#E8665A" map={tableRunner} position={[0, 0.54, 0.05]} scale={[0.4, 0.012, 0.6]} ramp={hard} outline={0} />
        <ToonMesh geometry={G.box} color="#E8665A" map={tableRunner} position={[0, 0.38, 0.31]} scale={[0.4, 0.34, 0.012]} ramp={hard} outline={0.006} />
        {/* Biblia abierta y velas */}
        <ToonMesh geometry={G.box} color="#F6EFE0" position={[0, 0.56, 0.05]} rotation={[0, 0, 0]} scale={[0.34, 0.03, 0.24]} ramp={hard} outline={0.006} />
        {[-0.55, 0.55].map((x) => (
          <group key={x} position={[x, 0.53, 0]}>
            <ToonMesh geometry={G.cyl} color="#FBF4E6" position={[0, 0.14, 0]} scale={[0.07, 0.28, 0.07]} ramp={hard} outline={0.006} />
            <Glow position={[0, 0.33, 0]} size={wedding ? 0.5 : 0.3} color="#FFC27A" opacity={0.85} />
          </group>
        ))}
      </group>

      {/* la cruz de madera, retroiluminada (la luz de dentro) */}
      <Glow position={[0, 2.95, -6.3]} size={wedding ? 4.4 : 3.6} color="#FFD8A0" opacity={0.55} />
      <group position={CHURCH.cross}>
        <ToonMesh geometry={G.box} color="#7A4E36" map={wood} scale={[0.22, 2.9, 0.14]} ramp={hard} outline={0.016} />
        <ToonMesh geometry={G.box} color="#7A4E36" map={wood} position={[0, 0.55, 0]} scale={[1.5, 0.22, 0.14]} ramp={hard} outline={0.016} />
      </group>

      {/* plantas a los lados de la tarima */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 2.6, 0.3, -5.6]}>
          <ToonMesh geometry={G.cyl} color="#C9643E" position={[0, 0.28, 0]} scale={[0.5, 0.56, 0.5]} ramp={hard} />
          {Array.from({length: 7}, (_, i) => (
            <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E8E6E' : '#4FA67E'} position={[Math.cos(i * 0.9) * 0.3, 0.75 + (i % 3) * 0.28, Math.sin(i * 0.9) * 0.2]} scale={[0.36, 0.46, 0.3]} ramp={hard} outline={0.01} />
          ))}
        </group>
      ))}

      {/* bancas */}
      {pews}

      {/* entrada: doble puerta de madera */}
      <group position={[0, 0, 4.96]}>
        {[-1, 1].map((sd) => (
          <ToonMesh key={sd} geometry={G.box} color="#7A4E36" map={wood} position={[sd * 0.5, 1.3, 0]} scale={[0.98, 2.6, 0.06]} ramp={hard} />
        ))}
        <ToonMesh geometry={G.box} color="#5A3A28" position={[0, 2.68, 0]} scale={[2.2, 0.16, 0.1]} ramp={hard} outline={0.01} />
        {/* óculo redondo de vidrio de color sobre la puerta */}
        <group position={[0, 3.8, -0.02]} rotation={[0, Math.PI, 0]}>
          <mesh>
            <circleGeometry args={[0.62, 40]} />
            <meshBasicMaterial color="#2A2230" />
          </mesh>
          {Array.from({length: 8}, (_, i) => (
            <mesh key={i} position={[0, 0, 0.005]} rotation={[0, 0, (i / 8) * Math.PI * 2]}>
              <circleGeometry args={[0.56, 8, 0.04, (Math.PI * 2) / 8 - 0.08]} />
              <meshBasicMaterial color={['#F2C14E', '#8FD0C8', '#F4B8A8', '#FFF2D8'][i % 4]} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.16, 24]} />
            <meshBasicMaterial color="#FFE8B0" />
          </mesh>
        </group>
        <Glow position={[0, 3.8, -0.3]} size={1.6} color="#FFE8C0" opacity={0.3} />
      </group>

      {/* boda: arco de flores al pie de la tarima, foquitos */}
      {wedding && (
        <group position={[0, 0, -4.25]}>
          {Array.from({length: 70}, (_, i) => {
            const u = ((i * 0.618) % 1);
            const a = u * Math.PI;
            const r = 1.25 + (((i * 0.37) % 1) - 0.5) * 0.22;
            const k = (i * 7) % 10;
            const leaf = k < 3;
            const sz = leaf ? 0.14 : 0.13 + ((i * 0.53) % 1) * 0.14;
            return (
              <ToonMesh
                key={i}
                geometry={G.sphere}
                color={leaf ? (i % 2 ? '#5E9E6E' : '#7FB88A') : k < 5 ? '#F6D8DC' : k < 6 ? '#F2C8A8' : '#FBF6EE'}
                position={[Math.cos(a) * r, 0.15 + Math.sin(a) * r * 2.05, (((i * 0.29) % 1) - 0.5) * 0.25]}
                scale={leaf ? [sz * 1.3, sz * 0.7, sz] : [sz, sz, sz]}
                ramp={hard}
                outline={0.007}
              />
            );
          })}
        </group>
      )}
      {bulbs.map((p, i) => (
        <Glow key={i} position={p} size={0.22} color={i % 2 ? '#FFD08A' : '#FFE6B0'} opacity={0.85} />
      ))}

      {lights}
    </group>
  );
};

/** Figurantes: la congregación del domingo y los invitados de la boda, sentados mirando al altar.
 *  Deja libres los dos asientos junto al pasillo de la primera fila (los protagonistas). */
export const churchExtras = (variant: ChurchVariant) => {
  if (variant === 'weekday') return () => [] as Actor3D[];
  const OUT = {male: ['tshirt-jeans', 'hoodie-jeans', 'jacket-jeans'], female: ['dress', 'top-skirt', 'jacket-jeans', 'hoodie-jeans', 'tshirt-jeans']};
  const list: {row: number; side: -1 | 1; slot: number; role: 'male' | 'female'; outfit: string}[] = [];
  let s = variant === 'sunday' ? 7 : 13;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let r = 0; r < ROWS; r++)
    for (const side of [-1, 1] as const)
      for (let slot = 0; slot < 3; slot++) {
        if (r === 0 && slot === 0) continue;
        if (rnd() < (variant === 'sunday' ? 0.42 : 0.5)) continue;
        const role = rnd() < 0.5 ? 'male' : 'female';
        list.push({row: r, side, slot, role, outfit: OUT[role][Math.floor(rnd() * OUT[role].length)]});
      }
  return (t: number): Actor3D[] =>
    list.map((p, i) => {
      // domingo: alguna mano en alto durante la alabanza
      const praise = variant === 'sunday' && i % 5 === 2 && Math.sin(t * 0.5 + i) > 0.2;
      return {
        at: [p.side * (0.75 + p.slot * 0.55) + (i % 2 ? 0.05 : -0.05), 0, ROW_Z(p.row)] as V3,
        height: p.role === 'male' ? 1.75 : 1.65,
        facing: [0, 0, -1] as V3,
        rig: {role: p.role, outfit: p.outfit, extra: i + (variant === 'sunday' ? 0 : 100), sit: praise ? 0 : 1, lively: 0.7, pose: praise ? 'praise' : 'idle', face: {expr: 'smile', gaze: 'auto'}},
      } as Actor3D;
    });
};
