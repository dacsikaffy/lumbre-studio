/**
 * FIRST FRAME set: THE STREET AT NIGHT (Dec 2026). The "walk and talk" and story exteriors: a wet city block
 * after midnight, rain, sodium street lamps, and four storefronts with generic signs (no brands):
 *   a laundromat (cold white), a 24-hour shop with a lime OPEN neon, a shuttered store, a noodle bar (amber).
 * Metres. Road y = 0, sidewalk y = 0.12 from the facades (z = −2.2) to the curb (z = 0.8).
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, ToonMesh, useCanvasTexture, useToonRamp, type V3} from '../../../world3d/core';
import {UDM} from '../characters/VinylPerson';
import {canvasTex, rainTex, rng, rr} from './tex';

export type StreetVariant = 'night';

const SW = 0.12;
export const STREET = {
  /** Talk-to-camera spot on the sidewalk, in front of the 24-hour shop. */
  front: [0.3, SW, -0.6] as V3,
  /** Walk line along the sidewalk (left → right). */
  walkFrom: [-3.2, SW, -0.5] as V3,
  walkTo: [3.2, SW, -0.5] as V3,
  /** Under the street lamp. */
  lamp: [-2.3, SW, 0.1] as V3,
  /** At the shop window, looking in. */
  window: [0.9, SW, -1.75] as V3,
  look: {
    night: {fog: '#0D0F1C', light: {pos: [-2.3, 3.2, 0.5] as V3, color: '#FFC48A', ambient: '#2A2E48', intensity: 0.95}},
  },
};

type Shop = {x: number; kind: 'laundry' | 'open24' | 'shutter' | 'noodle'};
const SHOPS: Shop[] = [
  {x: -3.9, kind: 'laundry'},
  {x: -1.3, kind: 'open24'},
  {x: 1.3, kind: 'shutter'},
  {x: 3.9, kind: 'noodle'},
];
const SHOP_LIGHT: Record<Shop['kind'], string> = {laundry: '#DDEBFF', open24: '#F4FFE0', shutter: '#3A3E48', noodle: '#FFB060'};

const useShopWindow = (kind: Shop['kind']) =>
  useMemo(
    () =>
      canvasTex(256, 160, (g) => {
        const r = rng(kind.length * 31 + 7);
        if (kind === 'laundry') {
          g.fillStyle = '#C8D8EE';
          g.fillRect(0, 0, 256, 160);
          g.fillStyle = '#E8EEF6';
          g.fillRect(0, 70, 256, 70);
          for (let i = 0; i < 5; i++) {
            g.fillStyle = '#F4F6FA';
            rr(g, 10 + i * 49, 78, 44, 56, 4);
            g.fillStyle = '#5A6A80';
            g.beginPath();
            g.arc(32 + i * 49, 104, 15, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = ['#8AA8D8', '#D88AA8', '#A8D88A', '#D8C88A', '#8AD8D0'][i];
            g.beginPath();
            g.arc(32 + i * 49, 106, 9, 0, Math.PI * 2);
            g.fill();
          }
        } else if (kind === 'open24') {
          g.fillStyle = '#EEF4E4';
          g.fillRect(0, 0, 256, 160);
          for (let row = 0; row < 4; row++) {
            g.fillStyle = '#C8CEC0';
            g.fillRect(8, 34 + row * 30, 240, 4);
            for (let i = 0; i < 18; i++) {
              g.fillStyle = ['#E86A5A', '#5A8AE8', '#E8C45A', '#6AC88A', '#C86AE8'][Math.floor(r() * 5)];
              g.fillRect(10 + i * 13, 16 + row * 30, 9, 17);
            }
          }
          // the lime OPEN neon (generic word, no brand)
          g.shadowColor = UDM.lime;
          g.shadowBlur = 14;
          g.fillStyle = UDM.lime;
          g.font = 'bold 40px sans-serif';
          g.textAlign = 'center';
          g.fillText('OPEN', 128, 150);
        } else if (kind === 'shutter') {
          g.fillStyle = '#2C2F37';
          g.fillRect(0, 0, 256, 160);
          for (let y = 0; y < 160; y += 7) {
            g.fillStyle = y % 14 ? '#353943' : '#24272E';
            g.fillRect(0, y, 256, 4);
          }
        } else {
          g.fillStyle = '#8A4A22';
          g.fillRect(0, 0, 256, 160);
          const grd = g.createRadialGradient(128, 70, 10, 128, 70, 160);
          grd.addColorStop(0, '#FFD08A');
          grd.addColorStop(1, '#A85A2A');
          g.fillStyle = grd;
          g.fillRect(0, 0, 256, 160);
          g.fillStyle = '#5A2E16';
          g.fillRect(0, 112, 256, 48);
          for (let i = 0; i < 4; i++) {
            g.fillStyle = '#E8503A';
            g.beginPath();
            g.ellipse(40 + i * 58, 30, 14, 18, 0, 0, Math.PI * 2);
            g.fill();
          }
          for (let i = 0; i < 5; i++) {
            g.fillStyle = '#3A1E10';
            g.beginPath();
            g.arc(30 + i * 50, 112, 13, Math.PI, 0);
            g.fill();
          }
        }
      }),
    [kind],
  );

const useUpperFloors = () =>
  useMemo(
    () =>
      canvasTex(512, 256, (g) => {
        const r = rng(91);
        g.fillStyle = '#20222C';
        g.fillRect(0, 0, 512, 256);
        for (let y = 0; y < 256; y += 6) {
          g.fillStyle = y % 12 ? '#22252F' : '#1E2029';
          g.fillRect(0, y, 512, 3);
        }
        for (let fl = 0; fl < 3; fl++)
          for (let i = 0; i < 12; i++) {
            const x = 14 + i * 42;
            const y = 20 + fl * 78;
            const lit = r() < 0.38;
            g.fillStyle = lit ? (r() < 0.3 ? '#9FC0FF' : '#FFD39A') : '#11131A';
            g.fillRect(x, y, 24, 40);
            if (lit && r() < 0.5) {
              g.fillStyle = 'rgba(0,0,0,0.35)';
              g.fillRect(x, y, 24, 16);
            }
            g.fillStyle = '#2E313B';
            g.fillRect(x - 3, y + 40, 30, 4);
          }
      }),
    [],
  );

/** Coloured smears of the shop lights on the wet road and sidewalk (fake reflections). */
const useWetReflections = () =>
  useMemo(
    () =>
      canvasTex(1024, 256, (g) => {
        g.clearRect(0, 0, 1024, 256);
        const cols = [SHOP_LIGHT.laundry, SHOP_LIGHT.open24, '#000000', SHOP_LIGHT.noodle];
        cols.forEach((c, i) => {
          if (c === '#000000') return;
          const cx = 128 + i * 256;
          const grd = g.createLinearGradient(0, 0, 0, 256);
          grd.addColorStop(0, c);
          grd.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = 0.55;
          g.fillStyle = grd;
          for (let k = 0; k < 9; k++) g.fillRect(cx - 90 + k * 20 + (k % 2) * 4, 0, 9, 200 + (k % 3) * 30);
        });
        g.globalAlpha = 0.6;
        g.fillStyle = UDM.lime;
        for (let k = 0; k < 6; k++) g.fillRect(340 + k * 16, 0, 6, 110 + k * 8);
        g.globalAlpha = 1;
      }),
    [],
  );

export const StreetSet: React.FC<{variant?: StreetVariant}> = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const asphalt = useCanvasTexture('stone', '#1A1C22', [6, 3]);
  const pave = useCanvasTexture('tiles', '#3A3D45', [8, 2]);
  const brick = useCanvasTexture('plaster', '#3A2E2E', [4, 2]);
  const upper = useUpperFloors();
  const wet = useWetReflections();
  const win = {laundry: useShopWindow('laundry'), open24: useShopWindow('open24'), shutter: useShopWindow('shutter'), noodle: useShopWindow('noodle')};
  const rainA = useMemo(() => rainTex(11), []);
  const rainB = useMemo(() => {
    const r = rainTex(29, 60);
    r.repeat.set(2, 1);
    return r;
  }, []);
  rainA.offset.set(0.05 * t, t * 1.6);
  rainB.offset.set(0.03 * t, t * 1.15);
  const G = useMemo(() => ({box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20), sphere: new THREE.SphereGeometry(0.5, 16, 12)}), []);
  const O = 0;
  // the OPEN sign buzzes now and then
  const buzz = t % 7.3 < 0.12 ? 0.35 : 1;

  return (
    <group>
      {/* road (wet asphalt) and sidewalk with curb */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3.4]}>
        <planeGeometry args={[16, 5.2]} />
        <meshToonMaterial color="#1E2028" map={asphalt} gradientMap={soft} />
      </mesh>
      <ToonMesh geometry={G.box} color="#43464E" map={pave} position={[0, SW / 2, -0.7]} scale={[16, SW, 3.0]} ramp={soft} outline={O} />
      <ToonMesh geometry={G.box} color="#5A5D66" position={[0, SW / 2, 0.8]} scale={[16, SW + 0.01, 0.12]} ramp={hard} outline={O} />
      {/* wet reflections: sidewalk and road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SW + 0.004, -0.9]}>
        <planeGeometry args={[10.4, 2.6]} />
        <meshBasicMaterial map={wet} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 2.6]}>
        <planeGeometry args={[10.4, 3.2]} />
        <meshBasicMaterial map={wet} transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* lane markings */}
      {[-4, -1.5, 1, 3.5].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, 3.6]}>
          <planeGeometry args={[1.2, 0.1]} />
          <meshBasicMaterial color="#8A8A70" transparent opacity={0.5} />
        </mesh>
      ))}

      {/* facades: storefront band + upper floors */}
      <mesh position={[0, 3.6, -2.2]}>
        <planeGeometry args={[10.6, 3.2]} />
        <meshBasicMaterial map={upper} color={new THREE.Color(0.85, 0.85, 0.9)} />
      </mesh>
      <mesh position={[0, 3.6, -2.25]}>
        <planeGeometry args={[16, 3.4]} />
        <meshToonMaterial color="#1E2029" map={brick} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 7, -2.3]}>
        <planeGeometry args={[30, 4]} />
        <meshBasicMaterial color="#0A0C18" />
      </mesh>
      {SHOPS.map((s) => (
        <group key={s.kind} position={[s.x, 0, -2.2]}>
          <ToonMesh geometry={G.box} color="#24262E" map={brick} position={[0, 1.0, -0.05]} scale={[2.6, 2.0, 0.1]} ramp={soft} outline={O} />
          <mesh position={[0, 1.05, 0.01]}>
            <planeGeometry args={[2.1, 1.35]} />
            <meshBasicMaterial map={win[s.kind]} color={new THREE.Color(s.kind === 'shutter' ? 0.7 : 1, s.kind === 'shutter' ? 0.7 : 1, s.kind === 'shutter' ? 0.75 : 1)} />
          </mesh>
          {/* mullions + sign band */}
          <ToonMesh geometry={G.box} color="#121317" position={[0, 1.05, 0.03]} scale={[0.04, 1.35, 0.03]} ramp={hard} outline={O} />
          <ToonMesh geometry={G.box} color={s.kind === 'noodle' ? '#7A2A1E' : s.kind === 'laundry' ? '#2A4A6A' : '#15161A'} position={[0, 1.95, 0.05]} scale={[2.4, 0.32, 0.08]} ramp={hard} outline={O} />
          {/* awning on the noodle bar */}
          {s.kind === 'noodle' && <ToonMesh geometry={G.box} color="#B8402E" position={[0, 2.25, 0.45]} scale={[2.4, 0.05, 0.9]} rotation={[0.28, 0, 0]} ramp={hard} outline={O} />}
          {s.kind !== 'shutter' && <Glow position={[0, 1.05, 0.4]} size={2.6} color={SHOP_LIGHT[s.kind]} opacity={s.kind === 'open24' ? 0.28 : 0.22} />}
          {s.kind === 'open24' && <Glow position={[0, 0.55, 0.15]} size={1.2} color={UDM.lime} opacity={0.4 * buzz} />}
        </group>
      ))}

      {/* street lamps (sodium) */}
      {[-2.3, 3.0].map((x, i) => (
        <group key={x} position={[x, SW, 0.6]}>
          <ToonMesh geometry={G.cyl} color="#121317" position={[0, 1.7, 0]} scale={[0.06, 3.4, 0.06]} ramp={hard} outline={O} />
          <ToonMesh geometry={G.box} color="#121317" position={[0, 3.35, -0.25]} scale={[0.06, 0.06, 0.55]} ramp={hard} outline={O} />
          <ToonMesh geometry={G.box} color="#2A2C32" emissive="#FFC48A" emissiveIntensity={1} position={[0, 3.28, -0.5]} scale={[0.22, 0.08, 0.3]} ramp={hard} outline={O} />
          <Glow position={[0, 3.2, -0.5]} size={2.2} color="#FFB870" opacity={0.55} />
          <Glow position={[0, SW + 0.02, -0.4]} size={1.8 + i * 0.2} color="#FFB870" opacity={0.18} />
        </group>
      ))}
      {/* a fire hydrant, a bin, a bike rack: scale cues */}
      <ToonMesh geometry={G.cyl} color="#B8402E" position={[1.9, SW + 0.3, 0.45]} scale={[0.18, 0.6, 0.18]} ramp={hard} outline={O} />
      <ToonMesh geometry={G.sphere} color="#B8402E" position={[1.9, SW + 0.62, 0.45]} scale={[0.18, 0.14, 0.18]} ramp={hard} outline={O} />
      <ToonMesh geometry={G.cyl} color="#2E3A34" position={[-4.2, SW + 0.45, 0.4]} scale={[0.4, 0.9, 0.4]} ramp={hard} outline={O} />

      {/* rain: two layers that scroll down */}
      <mesh position={[0, 2.2, 1.6]}>
        <planeGeometry args={[9, 5]} />
        <meshBasicMaterial map={rainA} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh position={[0, 2.4, -1.2]}>
        <planeGeometry args={[12, 5.5]} />
        <meshBasicMaterial map={rainB} transparent opacity={0.4} depthWrite={false} />
      </mesh>

      <ambientLight color="#3A4064" intensity={0.9} />
      <hemisphereLight color="#5A64A0" groundColor="#14151A" intensity={0.55} />
      <pointLight color="#FFB870" intensity={5} distance={6} decay={1.4} position={[-2.3, 3.1, 0.2]} />
      <pointLight color="#FFB870" intensity={3.5} distance={5} decay={1.5} position={[3.0, 3.1, 0.2]} />
      <pointLight color="#F4FFE0" intensity={2.6} distance={3.5} decay={1.6} position={[-1.3, 1.1, -1.6]} />
      <pointLight color={UDM.lime} intensity={1.2 * buzz} distance={2.5} decay={1.6} position={[-1.3, 0.6, -1.7]} />
      <pointLight color="#FFB060" intensity={2.2} distance={3.5} decay={1.6} position={[3.9, 1.1, -1.6]} />
      <pointLight color="#DDEBFF" intensity={1.8} distance={3.5} decay={1.6} position={[-3.9, 1.1, -1.6]} />
    </group>
  );
};
