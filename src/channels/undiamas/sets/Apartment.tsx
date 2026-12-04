/**
 * FIRST FRAME set: THE FIRST APARTMENT (Dec 2026). Leo's beginnings, for flashbacks: a cramped room with a
 * mattress on the floor, a folding table as a desk with an old laptop (an editing timeline, no product UI),
 * a clamp lamp, a wall of sticky notes (the plan), moving boxes never unpacked, a small window with blinds.
 * Discipline, not misery: it's tidy, it's small. Metres; floor y = 0, back wall z = −1.6, walls at x = ±1.7.
 *   night   laptop + clamp lamp + the city through the blinds
 *   day     grey morning light striping through the blinds, lamp off
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from '../../../world3d/core';
import {UDM} from '../characters/VinylPerson';
import {canvasTex, rng, rr} from './tex';

export type ApartmentVariant = 'night' | 'day';

export const APARTMENT = {
  /** Sitting at the folding table, facing the laptop (back to the room). */
  desk: [0.75, 0, -0.95] as V3,
  /** Standing in the middle of the room, talk to camera. */
  front: [0.05, 0, -0.55] as V3,
  /** Sitting on the edge of the mattress. */
  bed: [-1.0, 0, -0.75] as V3,
  /** At the window, looking out through the blinds. */
  window: [-0.75, 0, -1.25] as V3,
  laptop: [0.75, 0.86, -1.32] as V3,
  look: {
    night: {fog: '#12131A', light: {pos: [0.75, 1.1, -1.3] as V3, color: '#BFD4FF', ambient: '#2A2E3C', intensity: 0.9}},
    day: {fog: '#3A3E4A', light: {pos: [-0.75, 1.6, -1.6] as V3, color: '#DDE6F4', ambient: '#5A6070', intensity: 0.95}},
  },
};

const useLaptopScreen = () =>
  useMemo(
    () =>
      canvasTex(256, 160, (g) => {
        g.fillStyle = '#15171B';
        g.fillRect(0, 0, 256, 160);
        g.fillStyle = '#0B0C0E';
        g.fillRect(88, 6, 80, 78);
        const grd = g.createLinearGradient(0, 6, 0, 84);
        grd.addColorStop(0, '#5A4A80');
        grd.addColorStop(1, '#E08A5A');
        g.fillStyle = grd;
        g.fillRect(106, 8, 44, 74);
        [['#6A7BD8', 96], ['#D86A9A', 114], [UDM.lime, 132]].forEach(([c, y]) => {
          g.fillStyle = c as string;
          for (let x = 6; x < 250; x += 46) rr(g, x, y as number, 38, 12, 3);
        });
        g.fillStyle = '#FFFFFF';
        g.fillRect(150, 90, 2, 64);
      }),
    [],
  );

const useCityThroughBlinds = (variant: ApartmentVariant) =>
  useMemo(
    () =>
      canvasTex(160, 160, (g) => {
        const r = rng(5);
        const grd = g.createLinearGradient(0, 0, 0, 160);
        if (variant === 'night') {
          grd.addColorStop(0, '#0C1022');
          grd.addColorStop(1, '#2A2050');
        } else {
          grd.addColorStop(0, '#9AA8C0');
          grd.addColorStop(1, '#D8DCE4');
        }
        g.fillStyle = grd;
        g.fillRect(0, 0, 160, 160);
        // the building across the street: close, so mostly a wall with windows
        g.fillStyle = variant === 'night' ? '#14162A' : '#7A7E8C';
        g.fillRect(0, 40, 160, 120);
        for (let y = 50; y < 160; y += 22)
          for (let x = 8; x < 160; x += 26) {
            g.fillStyle = variant === 'night' ? (r() < 0.4 ? '#FFD39A' : '#0C0D16') : '#5A5E6C';
            g.fillRect(x, y, 14, 14);
          }
        // blinds
        for (let y = 0; y < 160; y += 10) {
          g.fillStyle = variant === 'night' ? 'rgba(40,42,50,0.9)' : 'rgba(225,225,220,0.92)';
          g.fillRect(0, y, 160, 5);
        }
      }),
    [variant],
  );

const useStickyWall = () =>
  useMemo(
    () =>
      canvasTex(256, 160, (g) => {
        g.clearRect(0, 0, 256, 160);
        const r = rng(17);
        const cols = [UDM.lime, '#F2E14E', '#FF8FA8', '#8AD8F0', '#F2E14E', UDM.lime];
        for (let row = 0; row < 3; row++)
          for (let i = 0; i < 6; i++) {
            if (r() < 0.15) continue;
            const x = 10 + i * 40 + r() * 8;
            const y = 8 + row * 50 + r() * 6;
            g.save();
            g.translate(x + 16, y + 16);
            g.rotate((r() - 0.5) * 0.25);
            g.fillStyle = cols[Math.floor(r() * cols.length)];
            g.fillRect(-16, -16, 32, 32);
            g.fillStyle = 'rgba(30,30,30,0.6)';
            for (let l = 0; l < 3; l++) g.fillRect(-11, -8 + l * 7, 14 + r() * 8, 2);
            g.restore();
          }
        // red string between two notes (the plan)
        g.strokeStyle = '#C0392B';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(40, 30);
        g.lineTo(150, 80);
        g.lineTo(210, 40);
        g.stroke();
      }),
    [],
  );

/**
 * `stickyWall={false}` leaves the wall above the desk bare (a video that draws its own notes, e.g. «Day 47»'s `NoteWall`).
 * `glows={false}` drops the laptop / lamp / bulb glow sprites (a camera close to the desk sits inside them).
 */
export const ApartmentSet: React.FC<{variant?: ApartmentVariant; stickyWall?: boolean; glows?: boolean}> = ({variant = 'night', stickyWall = true, glows = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const night = variant === 'night';
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const wall = useCanvasTexture('plaster', '#4A4A52', [3, 2]);
  const floorT = useCanvasTexture('wood', '#5A4434', [3, 4]);
  const duvet = useCanvasTexture('fabric', '#6A707E', [2, 2]);
  const laptop = useLaptopScreen();
  const city = useCityThroughBlinds(variant);
  const notes = useStickyWall();
  const G = useMemo(() => ({box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20), sphere: new THREE.SphereGeometry(0.5, 16, 12)}), []);
  const O = 0;
  const glowPulse = 1 + 0.04 * Math.sin(t * 1.7);
  const L = APARTMENT.laptop;

  return (
    <group>
      {/* small room */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 3.6]} />
        <meshToonMaterial color="#5A4434" map={floorT} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 1.25, -1.6]}>
        <planeGeometry args={[3.4, 2.5]} />
        <meshToonMaterial color={night ? '#3C3E48' : '#9A9CA6'} map={wall} gradientMap={soft} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 1.7, 1.25, 0.2]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[3.6, 2.5]} />
          <meshToonMaterial color={night ? '#363842' : '#8E909A'} map={wall} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 2.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 3.6]} />
        <meshToonMaterial color="#24252C" gradientMap={soft} />
      </mesh>
      {/* skirting */}
      <ToonMesh geometry={G.box} color="#2A2B32" position={[0, 0.05, -1.58]} scale={[3.4, 0.1, 0.03]} ramp={hard} outline={O} />

      {/* window with blinds (back wall, left) */}
      <group position={[-0.75, 1.45, -1.585]}>
        <ToonMesh geometry={G.box} color="#D8D6CE" scale={[0.92, 0.92, 0.04]} ramp={hard} outline={O} />
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.82, 0.82]} />
          <meshBasicMaterial map={city} />
        </mesh>
        <ToonMesh geometry={G.box} color="#D8D6CE" position={[0, -0.48, 0.07]} scale={[1.0, 0.04, 0.14]} ramp={hard} outline={O} />
        {/* a plant on the sill, half alive */}
        <ToonMesh geometry={G.cyl} color="#B86A3A" position={[0.3, -0.4, 0.08]} scale={[0.1, 0.1, 0.1]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.sphere} color="#5E8A4E" position={[0.3, -0.3, 0.08]} scale={[0.14, 0.12, 0.14]} ramp={hard} outline={O} />
      </group>
      {!night && <LightShaft from={[-0.75, 1.5, -1.5]} to={[0.1, 0, 0.2]} r0={0.35} r1={0.8} color="#E6EEFF" opacity={0.14} />}

      {/* sticky-note wall above the desk */}
      <mesh visible={stickyWall} position={[0.75, 1.55, -1.585]}>
        <planeGeometry args={[1.1, 0.68]} />
        <meshBasicMaterial map={notes} transparent color={new THREE.Color(night ? 0.7 : 0.95, night ? 0.7 : 0.95, night ? 0.75 : 0.95)} />
      </mesh>

      {/* folding table + laptop + clamp lamp + two noodle cups + a notebook */}
      <group>
        <ToonMesh geometry={G.box} color="#C8C4B8" position={[0.75, 0.74, -1.3]} scale={[1.0, 0.03, 0.5]} ramp={hard} outline={O} />
        {[-0.44, 0.44].map((x) => (
          <ToonMesh key={x} geometry={G.box} color="#2A2B32" position={[0.75 + x, 0.37, -1.3]} scale={[0.03, 0.74, 0.45]} ramp={hard} outline={O} />
        ))}
        {/* laptop: base + screen */}
        <ToonMesh geometry={G.box} color="#8A8C94" position={[L[0], 0.765, -1.22]} scale={[0.42, 0.02, 0.28]} ramp={hard} outline={O} />
        <group position={[L[0], 0.92, -1.36]} rotation={[-0.22, 0, 0]}>
          <ToonMesh geometry={G.box} color="#6A6C74" scale={[0.42, 0.28, 0.015]} ramp={hard} outline={O} />
          <mesh position={[0, 0, 0.009]}>
            <planeGeometry args={[0.39, 0.25]} />
            <meshBasicMaterial map={laptop} color={new THREE.Color(night ? glowPulse : 0.75, night ? glowPulse : 0.75, night ? glowPulse : 0.75)} />
          </mesh>
        </group>
        {night && glows && <Glow position={[L[0], 0.95, -1.2]} size={1.4} color="#9FB8FF" opacity={0.3 * glowPulse} />}
        <ToonMesh geometry={G.cyl} color="#F1EEE6" position={[0.33, 0.81, -1.2]} scale={[0.07, 0.11, 0.07]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#F1EEE6" position={[0.4, 0.8, -1.42]} scale={[0.07, 0.1, 0.07]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#17181C" position={[1.12, 0.77, -1.2]} scale={[0.15, 0.02, 0.2]} rotation={[0, 0.3, 0]} ramp={hard} outline={O} />
        {/* clamp lamp */}
        <ToonMesh geometry={G.cyl} color="#2A2B32" position={[1.2, 0.98, -1.5]} scale={[0.02, 0.45, 0.02]} rotation={[0, 0, -0.3]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#2A2B32" emissive={night ? UDM.warm : undefined} emissiveIntensity={0.9} position={[1.08, 1.2, -1.42]} scale={[0.12, 0.1, 0.12]} rotation={[0.5, 0, 0.6]} ramp={hard} outline={O} />
        {night && glows && <Glow position={[1.02, 1.12, -1.36]} size={0.9} color={UDM.warm} opacity={0.45} />}
        {/* folding chair */}
        <ToonMesh geometry={G.box} color="#3A3C44" position={[0.75, 0.45, -0.72]} scale={[0.42, 0.03, 0.4]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#3A3C44" position={[0.75, 0.75, -0.52]} scale={[0.42, 0.3, 0.03]} ramp={hard} outline={O} />
        {[-0.19, 0.19].map((x) => (
          <ToonMesh key={x} geometry={G.box} color="#1E1F24" position={[0.75 + x, 0.4, -0.62]} scale={[0.025, 0.8, 0.025]} rotation={[0.3, 0, 0]} ramp={hard} outline={O} />
        ))}
      </group>

      {/* mattress on the floor, duvet, pillow */}
      <group position={[-1.0, 0, -0.6]}>
        <ToonMesh geometry={G.box} color="#D8D6CE" position={[0, 0.1, 0]} scale={[1.0, 0.2, 1.7]} ramp={soft} outline={O} />
        <ToonMesh geometry={G.box} color="#6A707E" map={duvet} position={[0.02, 0.23, 0.25]} scale={[1.02, 0.08, 1.15]} rotation={[0, 0.04, 0]} ramp={soft} outline={O} />
        <ToonMesh geometry={G.box} color="#ECEAE2" position={[0, 0.25, -0.6]} scale={[0.7, 0.12, 0.32]} ramp={soft} outline={O} />
      </group>

      {/* moving boxes, never unpacked */}
      <group position={[1.3, 0, 0.3]}>
        <ToonMesh geometry={G.box} color="#C99A62" position={[0, 0.22, 0]} scale={[0.5, 0.44, 0.4]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#B88A52" position={[0.02, 0.62, 0.02]} scale={[0.42, 0.36, 0.34]} rotation={[0, 0.2, 0]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#D8C9A8" position={[0.02, 0.805, 0.02]} scale={[0.08, 0.01, 0.34]} rotation={[0, 0.2, 0]} ramp={hard} outline={O} />
      </group>

      {/* the bare bulb */}
      <ToonMesh geometry={G.cyl} color="#121317" position={[0, 2.3, -0.4]} scale={[0.01, 0.4, 0.01]} ramp={hard} outline={O} />
      <ToonMesh geometry={G.sphere} color="#FFF0D0" emissive={night ? '#FFD39A' : undefined} emissiveIntensity={night ? 1 : 0} position={[0, 2.08, -0.4]} scale={[0.09, 0.11, 0.09]} ramp={hard} outline={O} />
      {night && glows && <Glow position={[0, 2.08, -0.4]} size={1.4} color="#FFD39A" opacity={0.45} />}

      {night ? (
        <>
          <ambientLight color="#3E4458" intensity={0.95} />
          <hemisphereLight color="#5A6080" groundColor="#1A1A20" intensity={0.5} />
          <pointLight color="#BFD4FF" intensity={3.2} distance={3.5} decay={1.6} position={[0.75, 1.0, -1.1]} />
          <pointLight color="#FFD39A" intensity={3.2} distance={4} decay={1.5} position={[0, 2.0, -0.4]} />
          <pointLight color={UDM.warm} intensity={1.6} distance={2.2} decay={1.6} position={[1.0, 1.1, -1.3]} />
        </>
      ) : (
        <>
          <ambientLight color="#B8C0D0" intensity={2.8} />
          <directionalLight color="#E6EEFF" intensity={1.8} position={[-1.5, 2.2, -3]} />
          <pointLight color="#DDE6F4" intensity={4} distance={5} decay={1.3} position={[-0.6, 1.6, -0.9]} />
          <pointLight color="#E8E4DC" intensity={2.2} distance={5} decay={1.4} position={[0.6, 2.1, 0.8]} />
          <hemisphereLight color="#D8E0F0" groundColor="#4A4A50" intensity={1.0} />
        </>
      )}
    </group>
  );
};
