/**
 * LUMBRE host set: EL SANTUARIO (Dec 2026, the user's choice of option B).
 * A small, modern sanctuary: board-formed concrete back wall with a cross cut through it and light pouring in,
 * warm oak slat walls with a lit niche (books, candle) on the left and a bench + plants on the right, an olive
 * tree, a walnut lectern with an open Bible, a stool, a woven rug, pendant bulbs. Proportions are our own
 * (tall narrow cross, slats), not a copy of any real building.
 * Host anchors in SANCTUARY. Metres, floor y = 0, the host faces +z, back wall at z = −3.2.
 * Variants:
 *   night  pendant bulbs on, the cross glows cool-warm, darker room
 *   dawn   bulbs off, low gold sun through the cross (strong shaft), brighter room
 * `cue(t)` 0..1 = the twist light cue: the cross flares, the shaft grows, the dust lights up, the room warms.
 * Everything is a pure function of the frame (deterministic).
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from '../../world3d/core';

export type SanctuaryVariant = 'night' | 'dawn';

export const SANCTUARY = {
  /** Standing, talking to camera, the cross behind his head. */
  front: [0, 0, 0] as V3,
  /** Sitting on the stool (quiet moments). */
  stool: [0.95, 0, -0.55] as V3,
  /** Standing behind the lectern (verse moments); the lectern itself is at `lecternAt`. */
  lectern: [-1.0, 0, -1.05] as V3,
  lecternAt: [-1.0, 0, -0.68] as V3,
  cross: [0, 2.35, -3.2] as V3,
  look: {
    night: {fog: '#221915', light: {pos: [1.4, 2.6, 2.2] as V3, color: '#FFE2C4', ambient: '#4E4048', intensity: 0.92}},
    dawn: {fog: '#3A2A1E', light: {pos: [0.6, 2.4, -2.6] as V3, color: '#FFD49A', ambient: '#6A5450', intensity: 0.98}},
  },
};

const ZW = -3.2;
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(...repeat);
  }
  return tex;
};

/** Board-formed concrete: speckle, horizontal board grain, panel seams, tie holes. */
const useConcrete = () =>
  useMemo(
    () =>
      canvasTex(
        512,
        512,
        (g) => {
          const r = rng(31337);
          g.fillStyle = '#8E847B';
          g.fillRect(0, 0, 512, 512);
          // board grain (horizontal strips with slight tone shifts)
          for (let y = 0; y < 512; y += 16) {
            g.fillStyle = `rgba(${r() > 0.5 ? '255,245,230' : '40,30,25'},${0.03 + r() * 0.05})`;
            g.fillRect(0, y, 512, 16);
          }
          for (let i = 0; i < 2600; i++) {
            g.fillStyle = `rgba(${r() > 0.5 ? '255,250,240' : '30,24,20'},${0.05 + r() * 0.1})`;
            g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
          }
          // panel seams + tie holes (2 × 2 panels per tile)
          g.fillStyle = 'rgba(30,24,20,0.35)';
          for (const x of [0, 256]) g.fillRect(x, 0, 3, 512);
          for (const y of [0, 256]) g.fillRect(0, y, 512, 3);
          for (const px of [0, 256])
            for (const py of [0, 256])
              for (const [dx, dy] of [
                [40, 40],
                [216, 40],
                [40, 216],
                [216, 216],
              ]) {
                g.fillStyle = 'rgba(25,20,18,0.55)';
                g.beginPath();
                g.arc(px + dx, py + dy, 6, 0, Math.PI * 2);
                g.fill();
                g.fillStyle = 'rgba(255,245,230,0.15)';
                g.beginPath();
                g.arc(px + dx + 1.5, py + dy + 1.5, 4, 0, Math.PI * 2);
                g.fill();
              }
        },
        [3.5, 1.7],
      ),
    [],
  );

const usePool = () =>
  useMemo(
    () =>
      canvasTex(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, 'rgba(255,255,255,1)');
        r.addColorStop(0.5, 'rgba(255,255,255,0.35)');
        r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }),
    [],
  );

/** The light that falls through the cross onto the floor: a soft cross-shaped patch. */
const useCrossPatch = () =>
  useMemo(
    () =>
      canvasTex(256, 512, (g) => {
        g.filter = 'blur(10px)';
        g.fillStyle = '#FFFFFF';
        g.fillRect(108, 30, 40, 450);
        g.fillRect(40, 330, 176, 40);
      }),
    [],
  );

export const SanctuarySet: React.FC<{variant?: SanctuaryVariant; cue?: (t: number) => number; layer?: 'all' | 'fg'}> = ({variant = 'night', cue, layer = 'all'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const c = Math.max(0, Math.min(1, cue ? cue(t) : 0));
  const night = variant === 'night';
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const concrete = useConcrete();
  const pool = usePool();
  const patch = useCrossPatch();
  const floorT = useCanvasTexture('wood', '#7A5638', [5, 7]);
  const oak = useCanvasTexture('wood', '#A87A50', [1, 3]);
  const walnut = useCanvasTexture('wood', '#5A3A26', [1, 1]);
  const rug = useCanvasTexture('fabric', '#B8A48C', [3, 2]);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      cone: new THREE.CylinderGeometry(0.42, 0.5, 1, 24),
      sphere: new THREE.SphereGeometry(0.5, 18, 12),
    }),
    [],
  );
  const O = 0;

  // light levels
  const breathe = 0.96 + 0.04 * Math.sin(t * 0.6);
  const crossK = (night ? 1.0 : 1.15) * breathe * (1 + 0.6 * c);
  const crossCol = night ? new THREE.Color(1.0 * crossK, 0.93 * crossK, 0.82 * crossK) : new THREE.Color(1.0 * crossK, 0.86 * crossK, 0.6 * crossK);
  const shaftCol = night ? '#FFE2B8' : '#FFC878';
  const shaftOp = (night ? 0.16 : 0.3) * (1 + 1.3 * c);
  const bulbs = night ? 1 : 0;

  if (layer === 'fg')
    return (
      <group>
        <ambientLight color="#FFE0CC" intensity={night ? 1.7 : 2.0} />
        <directionalLight color="#FFE0C0" intensity={0.9} position={[2, 4, 3]} />
        <pointLight color={night ? '#FFE2B8' : '#FFC878'} intensity={night ? 5 : 8} distance={8} decay={1.2} position={[0, 2.4, -2.6]} />
        <Lectern hard={hard} walnut={walnut} G={G} />
      </group>
    );
  return (
    <group>
      {/* ── lights ── */}
      {night ? (
        <>
          <ambientLight color="#FFE0CC" intensity={0.9 + 0.3 * c} />
          <pointLight color="#FFE2B8" intensity={6 * (1 + 0.8 * c)} distance={8} decay={1.2} position={[0, 2.4, -2.6]} />
          <pointLight color="#FFC070" intensity={2.6} distance={5} decay={1.4} position={[-1.6, 2.6, -1.5]} />
          <pointLight color="#FFC070" intensity={2.6} distance={5} decay={1.4} position={[1.6, 2.6, -1.5]} />
          <pointLight color="#FFB060" intensity={1.6} distance={2.5} decay={1.5} position={[-2.2, 1.3, -1.6]} />
          <directionalLight color="#FFE0C0" intensity={0.7} position={[2, 4, 3]} />
          <hemisphereLight color="#FFF0E0" groundColor="#5A3E2C" intensity={0.5} />
        </>
      ) : (
        <>
          <ambientLight color="#FFE8D4" intensity={1.25 + 0.3 * c} />
          <pointLight color="#FFC878" intensity={9 * (1 + 0.6 * c)} distance={9} decay={1.1} position={[0, 2.3, -2.7]} />
          <directionalLight color="#FFD49A" intensity={1.4} position={[0.4, 2.4, -6]} />
          <directionalLight color="#E0E4FF" intensity={0.45} position={[-3, 3, 3]} />
          <hemisphereLight color="#FFF4E4" groundColor="#7A5438" intensity={0.65} />
        </>
      )}

      {/* ── architecture ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshToonMaterial color="#7A5438" map={floorT} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 2.25, ZW]}>
        <planeGeometry args={[9, 4.5]} />
        <meshToonMaterial color={night ? '#6E645C' : '#8A7E74'} map={concrete} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 4.5, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshToonMaterial color="#2A2018" gradientMap={soft} />
      </mesh>
      {/* ceiling beams */}
      {[-1.6, -0.55, 0.55, 1.6].map((x) => (
        <ToonMesh key={x} geometry={G.box} color="#5A3E28" map={oak} position={[x, 4.35, -0.6]} scale={[0.14, 0.22, 6]} ramp={hard} outline={O} />
      ))}

      {/* ── the cross cut through the wall (tall, narrow) + its reveal depth ── */}
      <group position={[0, 0, ZW + 0.012]}>
        <mesh position={[0, 2.35, 0]}>
          <planeGeometry args={[0.15, 3.3]} />
          <meshBasicMaterial color={crossCol} />
        </mesh>
        <mesh position={[0, 3.05, 0]}>
          <planeGeometry args={[1.25, 0.15]} />
          <meshBasicMaterial color={crossCol} />
        </mesh>
        {/* reveal (the thickness of the wall seen at an angle) */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 0.078, 2.35, 0.004]}>
            <planeGeometry args={[0.012, 3.3]} />
            <meshBasicMaterial color="#3A2E26" />
          </mesh>
        ))}
        {[0.9, 1.6, 2.3, 3.05, 3.7].map((y, i) => (
          <Glow key={i} position={[0, y, 0.1]} size={(night ? 1.0 : 1.3) * (1 + 0.5 * c)} color={night ? '#FFE6C0' : '#FFCF80'} opacity={0.38 + 0.25 * c} />
        ))}
        {[-0.45, 0.45].map((x) => (
          <Glow key={x} position={[x, 3.05, 0.1]} size={0.85 * (1 + 0.5 * c)} color={night ? '#FFE6C0' : '#FFCF80'} opacity={0.34 + 0.25 * c} />
        ))}
      </group>
      {/* light pouring through onto the floor */}
      <LightShaft from={[0, 2.5, ZW + 0.05]} to={[0.1, 0, -0.5]} r0={0.22} r1={1.05 + 0.3 * c} color={shaftCol} opacity={shaftOp} />
      <mesh position={[0.06, 0.006, -1.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.1, 2.4]} />
        <meshBasicMaterial map={patch} color={shaftCol} transparent opacity={(night ? 0.18 : 0.38) * (1 + 0.8 * c)} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* ── oak slat side walls ── */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 2.5, 0, 0]}>
          <mesh position={[sd * 0.06, 2.25, -0.3]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
            <planeGeometry args={[7, 4.5]} />
            <meshToonMaterial color="#24180F" gradientMap={soft} />
          </mesh>
          {Array.from({length: 24}, (_, i) => {
            const z = ZW + 0.18 + i * 0.25;
            // the left wall leaves a gap for the niche
            if (sd < 0 && z > -2.05 && z < -1.15) return null;
            return <ToonMesh key={i} geometry={G.box} color="#B08258" map={oak} position={[0, 2.25, z]} scale={[0.06, 4.5, 0.11]} ramp={hard} outline={O} />;
          })}
        </group>
      ))}
      {/* left: lit niche in the slats (books, a candle, a small plant) */}
      <group position={[-2.42, 0, -1.6]}>
        <ToonMesh geometry={G.box} color="#3A2818" position={[0, 1.4, 0]} scale={[0.1, 1.5, 0.9]} ramp={hard} outline={O} />
        {[0.85, 1.35, 1.85].map((y) => (
          <ToonMesh key={y} geometry={G.box} color="#8A6240" map={oak} position={[0.12, y, 0]} scale={[0.26, 0.035, 0.88]} ramp={hard} outline={O} />
        ))}
        {Array.from({length: 7}, (_, i) => (
          <ToonMesh
            key={i}
            geometry={G.box}
            color={['#6A2E24', '#2E3A2A', '#8A6A3A', '#2A3644', '#5A3A2A'][i % 5]}
            position={[0.14, 1.0 + ((i * 3) % 2) * 0.012, -0.36 + i * 0.075]}
            rotation={[i === 5 ? 0.25 : 0, 0, 0]}
            scale={[0.2, 0.26 + (i % 3) * 0.03, 0.06]}
            ramp={hard}
            outline={O}
          />
        ))}
        <ToonMesh geometry={G.cyl} color="#EFE4CC" position={[0.14, 1.44, 0.22]} scale={[0.07, 0.14, 0.07]} ramp={hard} outline={O} />
        <mesh position={[0.14, 1.54, 0.22]} scale={[1, 1.6 + 0.2 * Math.sin(t * 9), 1]}>
          <sphereGeometry args={[0.016, 10, 8]} />
          <meshBasicMaterial color="#FFE7A8" />
        </mesh>
        <Glow position={[0.16, 1.54, 0.22]} size={0.4 * (0.9 + 0.1 * Math.sin(t * 7.3))} color="#FFB45A" opacity={0.7} />
        <ToonMesh geometry={G.cone} color="#C8BCAE" position={[0.14, 1.92, -0.25]} scale={[0.14, 0.13, 0.14]} ramp={hard} outline={O} />
        {[0, 1, 2].map((i) => (
          <ToonMesh key={i} geometry={G.sphere} color="#6E7A4A" position={[0.14 + (i - 1) * 0.03, 2.05 + (i % 2) * 0.05, -0.25 + (i - 1) * 0.06]} scale={[0.12, 0.1, 0.12]} ramp={hard} outline={O} />
        ))}
        <Glow position={[0.2, 1.4, 0]} size={1.4} color="#FFB060" opacity={0.18} />
      </group>
      {/* right: oak bench along the wall + plants */}
      <group position={[2.15, 0, -2.25]}>
        <ToonMesh geometry={G.box} color="#A87A50" map={oak} position={[0, 0.44, 0]} scale={[0.42, 0.06, 2.0]} ramp={hard} outline={O} />
        {[-0.85, 0.85].map((z) => (
          <ToonMesh key={z} geometry={G.box} color="#6A4A30" position={[0, 0.21, z]} scale={[0.36, 0.42, 0.06]} ramp={hard} outline={O} />
        ))}
        <ToonMesh geometry={G.cone} color="#B8ADA2" position={[0, 0.62, 0.6]} scale={[0.22, 0.28, 0.22]} ramp={hard} outline={O} />
        {[0, 1, 2, 3].map((i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#5E6E3E' : '#4E5E34'} position={[(i - 1.5) * 0.04, 0.86 + (i % 2) * 0.06, 0.6 + (i - 1.5) * 0.05]} scale={[0.2, 0.18, 0.2]} ramp={hard} outline={O} />
        ))}
      </group>
      {/* olive tree in a stone pot (back right) */}
      <group position={[2.0, 0, -0.95]}>
        <ToonMesh geometry={G.cone} color="#B8ADA2" position={[0, 0.3, 0]} scale={[0.62, 0.6, 0.62]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#5A4232" position={[0.02, 0.95, 0]} rotation={[0, 0, 0.1]} scale={[0.07, 0.9, 0.07]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#5A4232" position={[-0.14, 1.45, 0.02]} rotation={[0, 0, 0.6]} scale={[0.045, 0.5, 0.045]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#5A4232" position={[0.16, 1.5, -0.02]} rotation={[0, 0, -0.5]} scale={[0.045, 0.5, 0.045]} ramp={hard} outline={O} />
        {[
          [0, 1.9, 0, 0.62],
          [-0.38, 1.65, 0.08, 0.5],
          [0.4, 1.7, -0.06, 0.52],
          [0.12, 2.2, 0.1, 0.44],
          [-0.2, 2.1, -0.12, 0.42],
        ].map(([x, y, z, s], i) => (
          <ToonMesh
            key={i}
            geometry={G.sphere}
            color={['#6E7A4A', '#59663C', '#7A8656'][i % 3]}
            position={[x + 0.015 * Math.sin(t * 0.8 + i), y, z]}
            scale={[s, s * 0.78, s]}
            ramp={hard}
            outline={O}
          />
        ))}
      </group>

      {/* ── furniture ── */}
      {/* woven rug under the host */}
      <mesh position={[0, 0.008, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 1.9]} />
        <meshToonMaterial color="#B8A48C" map={rug} gradientMap={soft} />
      </mesh>
      <Lectern hard={hard} walnut={walnut} G={G} />
      {/* stool */}
      <group position={[SANCTUARY.stool[0], 0, SANCTUARY.stool[2] - 0.02]}>
        <ToonMesh geometry={G.cyl} color="#A87A50" map={oak} position={[0, 0.47, 0]} scale={[0.36, 0.05, 0.36]} ramp={hard} outline={O} />
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2 + 0.4;
          return <ToonMesh key={i} geometry={G.cyl} color="#3A2818" position={[0.12 * Math.cos(a), 0.23, 0.12 * Math.sin(a)]} rotation={[0.12 * Math.sin(a), 0, -0.12 * Math.cos(a)]} scale={[0.03, 0.46, 0.03]} ramp={hard} outline={O} />;
        })}
      </group>

      {/* ── pendant bulbs (night) ── */}
      {[
        [-1.5, 2.45, -1.6],
        [-1.0, 2.8, -2.4],
        [-1.85, 3.05, -0.4],
        [1.6, 2.55, -1.5],
        [1.0, 2.9, -2.5],
        [2.0, 3.0, -0.5],
      ].map(([x, y, z], i) => {
        const sw = 0.012 * Math.sin(t * 0.7 + i * 1.3);
        return (
          <group key={i} position={[x + sw, y, z]}>
            <ToonMesh geometry={G.cyl} color="#1A1410" position={[0, (4.5 - y) / 2, 0]} scale={[0.008, 4.5 - y, 0.008]} ramp={hard} outline={O} />
            <ToonMesh geometry={G.cyl} color="#2A2018" position={[0, 0.08, 0]} scale={[0.05, 0.06, 0.05]} ramp={hard} outline={O} />
            <mesh>
              <sphereGeometry args={[0.06, 12, 10]} />
              <meshBasicMaterial color={bulbs ? '#FFE2B0' : '#B8AC9C'} />
            </mesh>
            {bulbs > 0 && <Glow position={[0, 0, 0]} size={0.7 + 0.03 * Math.sin(t * 2 + i)} color="#FFC070" opacity={0.55} />}
          </group>
        );
      })}

      {/* dust in the light */}
      <Dust t={t} box={[[-1.1, 0.3, -3.0], [1.3, 3.6, 0.6]]} count={night ? 90 : 140} color={night ? '#FFE6C0' : '#FFD898'} size={0.014 + 0.006 * c} />
      <Pool tex={pool} at={[0.1, 0, -0.5]} size={2.2} color={shaftCol} opacity={(night ? 0.14 : 0.24) * (1 + c)} />
    </group>
  );
};


/** Walnut lectern with an open Bible (also redrawn in the foreground layer: it stands in front of the host). */
const Lectern: React.FC<{hard: THREE.Texture; walnut: THREE.Texture; G: {box: THREE.BufferGeometry}}> = ({hard, walnut, G}) => {
  const O = 0;
  return (
    <>
  <group position={SANCTUARY.lecternAt} rotation={[0, 0.28, 0]}>
    <ToonMesh geometry={G.box} color="#5A3A26" map={walnut} position={[0, 0.5, 0]} scale={[0.5, 1.0, 0.32]} ramp={hard} outline={O} />
    <ToonMesh geometry={G.box} color="#6A4630" map={walnut} position={[0, 1.04, 0.02]} rotation={[0.32, 0, 0]} scale={[0.6, 0.04, 0.46]} ramp={hard} outline={O} />
    <group position={[0, 1.075, 0.03]} rotation={[0.32, 0, 0]}>
      {[-1, 1].map((sd) => (
        <ToonMesh key={sd} geometry={G.box} color="#F1E6CE" position={[sd * 0.105, 0.012, 0]} rotation={[0, 0, sd * -0.09]} scale={[0.2, 0.02, 0.28]} ramp={hard} outline={O} />
      ))}
      <ToonMesh geometry={G.box} color="#C0392B" position={[0.02, 0.0, 0.16]} scale={[0.012, 0.004, 0.08]} ramp={hard} outline={O} />
    </group>
  </group>
    </>
  );
};

const Pool: React.FC<{tex: THREE.Texture; at: V3; size: number; color: string; opacity?: number}> = ({tex, at, size, color, opacity = 0.35}) => (
  <mesh position={[at[0], at[1] + 0.01, at[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[size, size]} />
    <meshBasicMaterial map={tex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
  </mesh>
);

export const sanctuaryLook = (v: SanctuaryVariant) => {
  const L = SANCTUARY.look[v];
  return {
    fog: {color: L.fog, near: 7, far: 16},
    light: L.light,
    grade: v === 'dawn' ? {wash: '#FFB870', washOpacity: 0.06, vignette: 0.38} : {wash: '#FFC890', washOpacity: 0.04, vignette: 0.45},
    bloom: {threshold: 0.68},
  };
};
