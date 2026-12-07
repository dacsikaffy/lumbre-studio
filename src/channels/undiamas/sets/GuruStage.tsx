/**
 * FIRST FRAME set: THE GURU'S STAGE (Dec 2026). Where the bad advice lives: a seminar stage in a dark hall,
 * a giant LED wall with a rising arrow and the word AUTOPILOT, a truss of spotlights cutting through haze,
 * a coral LED edge, and rows of seats in the dark. Satire of a type, never a real event or person.
 * Metres; hall floor y = 0, stage top y = 0.5 from z = −3 to z = 1, the LED wall at z = −3.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, LightShaft, ToonMesh, useToonRamp, type V3} from '../../../world3d/core';
import {CORAL} from '../characters/cast';
import {canvasTex} from './tex';

export type GuruStageVariant = 'live';

const ST = 0.5;
export const GURU_STAGE = {
  /** Centre stage, facing the hall. */
  center: [0, ST, -0.9] as V3,
  /** Downstage, close to the edge (the "I'll tell you a secret" spot). */
  edge: [0.4, ST, 0.3] as V3,
  /** In the wings, half in the dark (Leo watching). */
  wings: [-3.0, ST, -0.6] as V3,
  /** In the aisle between the seats (Leo, unimpressed). */
  aisle: [1.3, 0, 3.4] as V3,
  look: {
    live: {fog: '#160E22', light: {pos: [0, 4.2, -0.4] as V3, color: '#FFE6D0', ambient: '#3A2848', intensity: 1.0}},
  },
};

const useLedWall = () =>
  useMemo(
    () =>
      canvasTex(1024, 480, (g) => {
        const grd = g.createLinearGradient(0, 0, 1024, 480);
        grd.addColorStop(0, '#3A1460');
        grd.addColorStop(0.55, '#B8306A');
        grd.addColorStop(1, '#FF8A4A');
        g.fillStyle = grd;
        g.fillRect(0, 0, 1024, 480);
        // LED grid
        g.fillStyle = 'rgba(0,0,0,0.18)';
        for (let x = 0; x < 1024; x += 8) g.fillRect(x, 0, 2, 480);
        for (let y = 0; y < 480; y += 8) g.fillRect(0, y, 1024, 2);
        // giant rising arrow
        g.strokeStyle = '#FFFFFF';
        g.lineWidth = 26;
        g.lineJoin = 'round';
        g.lineCap = 'round';
        g.beginPath();
        [[90, 400], [260, 300], [360, 340], [560, 160], [700, 90]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
        g.beginPath();
        g.moveTo(700, 90);
        g.lineTo(640, 92);
        g.moveTo(700, 90);
        g.lineTo(690, 150);
        g.stroke();
      }),
    [],
  );

/** The word on the LED wall, split so AUTO can fall off (the twist in «Autopilot»). Canvas px → wall metres. */
const LED_W = 6.4;
const LED_H = 3.0;
const LED_Y = 2.55;
const PX = LED_W / 1024;
const FONT = '900 104px sans-serif';
const useWord = (word: string, color: string) =>
  useMemo(() => {
    const m = document.createElement('canvas').getContext('2d')!;
    m.font = FONT;
    const w = Math.ceil(m.measureText(word).width) + 8;
    const tex = canvasTex(w, 120, (g) => {
      g.font = FONT;
      g.fillStyle = color;
      g.textBaseline = 'alphabetic';
      g.fillText(word, 4, 100);
    });
    return {tex, w, h: 120};
  }, [word, color]);
const wordLayout = () => {
  const m = document.createElement('canvas').getContext('2d')!;
  m.font = FONT;
  const full = m.measureText('AUTOPILOT').width;
  const auto = m.measureText('AUTO').width;
  const x0 = 990 - full; // right-aligned at 990 px, baseline 440 px
  return {xAuto: x0 - 4, xPilot: x0 + auto - 4, top: 440 - 100};
};
/** canvas px (left/top of a w×h box) → wall-local centre in metres */
const pxToWall = (x: number, y: number, w: number, h: number): [number, number] => [(x + w / 2) * PX - LED_W / 2, LED_H / 2 - (y + h / 2) * PX];

/**
 * `autoFall` (local seconds): AUTO glitches for 0.45 s, then drops off the wall and lands on the stage; PILOT stays and
 * turns lime (the channel's "what works" colour). Without it the wall just reads AUTOPILOT.
 */
export const GuruStageSet: React.FC<{variant?: GuruStageVariant; autoFall?: number}> = ({autoFall}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const led = useLedWall();
  const autoW = useWord('AUTO', '#FFFFFF');
  const pilotW = useWord('PILOT', '#FFFFFF');
  const pilotLime = useWord('PILOT', '#C6FF3D');
  const LAY = useMemo(wordLayout, []);
  const G = useMemo(() => ({box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20), sphere: new THREE.SphereGeometry(0.5, 14, 10)}), []);
  const O = 0;
  const sweep = Math.sin(t * 0.7);
  const ledPulse = 0.92 + 0.08 * Math.sin(t * 2.2);

  return (
    <group>
      {/* hall floor + stage block with a glossy top */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[16, 12]} />
        <meshToonMaterial color="#120E18" gradientMap={soft} />
      </mesh>
      <ToonMesh geometry={G.box} color="#0E0C12" position={[0, ST / 2, -1]} scale={[8.4, ST, 4]} ramp={hard} outline={O} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, ST + 0.003, -1]}>
        <planeGeometry args={[8.4, 4]} />
        <meshBasicMaterial color="#B8306A" transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* coral LED strip on the stage lip */}
      <mesh position={[0, ST - 0.03, 1.005]}>
        <planeGeometry args={[8.4, 0.04]} />
        <meshBasicMaterial color={CORAL} />
      </mesh>
      <Glow position={[0, ST - 0.05, 1.1]} size={3} color={CORAL} opacity={0.25} />

      {/* back wall + giant LED screen + two side towers */}
      <mesh position={[0, 3, -3.2]}>
        <planeGeometry args={[16, 6]} />
        <meshToonMaterial color="#0C0A10" gradientMap={soft} />
      </mesh>
      <mesh position={[0, 2.55, -3.0]}>
        <planeGeometry args={[6.4, 3.0]} />
        <meshBasicMaterial map={led} color={new THREE.Color(ledPulse, ledPulse, ledPulse)} />
      </mesh>
      <Glow position={[0, 2.5, -2.7]} size={7} color="#C8407A" opacity={0.3} />
      {(() => {
        // the word: AUTO + PILOT as separate planes on the wall
        const fa = autoFall === undefined ? -1 : t - autoFall;
        const glitch = fa > -0.45 && fa < 0 ? (Math.floor(t * 30) % 3 === 0 ? 0.15 : 1) : 1;
        const shift = fa > -0.45 && fa < 0 ? (Math.floor(t * 24) % 2 ? 0.03 : -0.02) : 0;
        const [ax, ay] = pxToWall(LAY.xAuto, LAY.top, autoW.w, autoW.h);
        const [px, py] = pxToWall(LAY.xPilot, LAY.top, pilotW.w, pilotW.h);
        const aw = autoW.w * PX;
        const ah = autoW.h * PX;
        // fall: hinge off the left corner, then gravity to the stage floor, a small bounce, lying tilted
        const ff = Math.max(0, fa);
        const g = 9.8;
        const floorY = ST + 0.06 - LED_Y; // wall-local
        const yFree = ay - 0.5 * g * Math.max(0, ff - 0.12) ** 2;
        const landT = 0.12 + Math.sqrt((2 * (ay - floorY)) / g);
        const bounce = ff > landT ? 0.09 * Math.abs(Math.sin((ff - landT) * 9)) * Math.exp(-(ff - landT) * 5) : 0;
        const y = ff > landT ? floorY + bounce : yFree;
        const rot = ff <= 0 ? 0 : ff < landT ? -0.55 * Math.min(1, ff / 0.12) - 0.9 * Math.min(1, (ff - 0.12) / (landT - 0.12)) : -1.45 + 0.08 * Math.sin((ff - landT) * 9) * Math.exp(-(ff - landT) * 5);
        const z = ff <= 0 ? 0.01 : 0.01 + Math.min(0.55, ff * 1.3);
        const lime = fa > 0.35 ? Math.min(1, (fa - 0.35) / 0.25) : 0;
        return (
          <group position={[0, LED_Y, -3.0]}>
            <mesh position={[ax + shift + (ff > 0 ? -0.15 * Math.min(1, ff * 3) : 0), y, z]} rotation={[0, 0, rot]}>
              <planeGeometry args={[aw, ah]} />
              <meshBasicMaterial map={autoW.tex} transparent opacity={glitch} depthWrite={false} color={new THREE.Color(fa > -0.45 && fa < 0 && Math.floor(t * 30) % 2 ? '#FF6B5A' : '#FFFFFF')} />
            </mesh>
            <mesh position={[px, py, 0.012]}>
              <planeGeometry args={[pilotW.w * PX, pilotW.h * PX]} />
              <meshBasicMaterial map={pilotW.tex} transparent opacity={1 - lime} depthWrite={false} />
            </mesh>
            {lime > 0 && (
              <mesh position={[px, py, 0.014]}>
                <planeGeometry args={[pilotW.w * PX, pilotW.h * PX]} />
                <meshBasicMaterial map={pilotLime.tex} transparent opacity={lime} depthWrite={false} />
              </mesh>
            )}
            {lime > 0 && <Glow position={[px, py, 0.2]} size={3.2} color="#C6FF3D" opacity={0.35 * lime} />}
            {ff > landT && ff < landT + 0.6 && <Glow position={[ax - 0.15, floorY + 0.05, z]} size={1.6} color="#FFFFFF" opacity={0.4 * (1 - (ff - landT) / 0.6)} />}
          </group>
        );
      })()}
      {[-4.0, 4.0].map((x) => (
        <group key={x} position={[x, 0, -2.8]}>
          <ToonMesh geometry={G.box} color="#15121A" position={[0, 1.8, 0]} scale={[0.9, 3.6, 0.5]} ramp={hard} outline={O} />
          <mesh position={[0, 2.0, 0.26]}>
            <planeGeometry args={[0.7, 2.8]} />
            <meshBasicMaterial color={x < 0 ? '#6A2A9A' : '#E8603A'} transparent opacity={0.75} />
          </mesh>
        </group>
      ))}

      {/* truss with spotlights + beams through the haze */}
      <ToonMesh geometry={G.box} color="#2A2830" position={[0, 4.6, -0.6]} scale={[9, 0.12, 0.12]} ramp={hard} outline={O} />
      <ToonMesh geometry={G.box} color="#2A2830" position={[0, 4.6, -1.4]} scale={[9, 0.12, 0.12]} ramp={hard} outline={O} />
      {[-2.6, -0.9, 0.9, 2.6].map((x, i) => {
        const aimX = x * 0.25 + (i % 2 ? 1 : -1) * 0.5 * sweep;
        return (
          <group key={x}>
            <ToonMesh geometry={G.cyl} color="#1A181E" position={[x, 4.4, -1.0]} scale={[0.22, 0.3, 0.22]} rotation={[0.5, 0, 0]} ramp={hard} outline={O} />
            <Glow position={[x, 4.3, -0.9]} size={0.9} color="#FFF2E0" opacity={0.6} />
            <LightShaft from={[x, 4.3, -0.9]} to={[aimX, ST, -0.6]} r0={0.12} r1={0.9} color={i % 2 ? '#FFD8B0' : '#E8C8FF'} opacity={0.11} />
          </group>
        );
      })}
      {/* the main follow spot on centre stage */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, ST + 0.005, -0.85]}>
        <circleGeometry args={[0.95, 40]} />
        <meshBasicMaterial color="#FFF0DC" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* rows of seats with a few heads, in the dark */}
      {[2.3, 3.1, 3.9, 4.7].map((z, row) =>
        [-3.4, -2.6, -1.8, -1.0, -0.2, 2.0, 2.8, 3.6].map((x, i) => (
          <group key={`${row}-${i}`} position={[x + (row % 2) * 0.15, 0, z]}>
            <ToonMesh geometry={G.box} color="#1C1822" position={[0, 0.45, 0.18]} scale={[0.6, 0.7, 0.08]} ramp={hard} outline={O} />
            <ToonMesh geometry={G.box} color="#1C1822" position={[0, 0.25, 0]} scale={[0.6, 0.08, 0.45]} ramp={hard} outline={O} />
            {(i + row * 3) % 3 !== 1 && <ToonMesh geometry={G.sphere} color="#0E0C12" position={[0, 0.95, 0.05]} scale={[0.34, 0.4, 0.34]} ramp={hard} outline={O} />}
          </group>
        )),
      )}

      <ambientLight color="#4A3458" intensity={0.85} />
      <hemisphereLight color="#8A5AA0" groundColor="#100C14" intensity={0.5} />
      <pointLight color="#FFF0DC" intensity={7} distance={6} decay={1.4} position={[0, 2.6, 0.4]} />
      <pointLight color="#C8407A" intensity={3.5} distance={6} decay={1.4} position={[0, 2.4, -2.4]} />
      <pointLight color={CORAL} intensity={1.4} distance={3} decay={1.6} position={[0, ST, 1.3]} />
    </group>
  );
};
