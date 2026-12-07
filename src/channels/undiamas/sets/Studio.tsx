/**
 * UN DÍA MÁS set: THE STUDIO AT 2 A.M. (Dec 2026, look "Night grind studio").
 * A dark graphite creator room: desk with two monitors (a generic AI chat and an editing timeline; no real
 * product UI, no logos), ring light, mic arm, rainy city window, and one electric accent: the lime "+1" neon
 * (un día más = one more day). Metres; floor y = 0, back wall z = −2.6, window on the left wall (x = −2.6).
 * Variants:
 *   night   monitors + neon + desk lamp; the city is lit and it is raining
 *   dawn    the same room as the sky turns blue-pink; monitors still on (the "I didn't sleep" shot)
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, ToonMesh, useCanvasTexture, useToonRamp, type V3} from '../../../world3d/core';
import {UDM} from '../characters/VinylPerson';

export type StudioVariant = 'night' | 'dawn';

export const STUDIO = {
  /** Sitting at the desk, facing the monitors (back to the room). */
  chair: [0.0, 0, -1.05] as V3,
  /** Standing in front of the desk, facing camera (talk-to-camera). */
  front: [0.15, 0, -0.55] as V3,
  /** By the window, looking out. */
  window: [-1.9, 0, -0.9] as V3,
  monitors: [0, 1.25, -2.05] as V3,
  neon: [2.05, 1.95, -2.57] as V3,
  look: {
    night: {fog: '#101217', light: {pos: [0, 1.3, -1.8] as V3, color: '#BFD4FF', ambient: '#2A3040', intensity: 0.9}},
    dawn: {fog: '#2A2638', light: {pos: [-3.2, 2.0, -0.9] as V3, color: '#FFB8C8', ambient: '#4A4660', intensity: 0.9}},
  },
};

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};

/** Generic AI chat: dark panel, prompt bubbles, a long answer, input bar. No product branding. */
const useChatScreen = () =>
  useMemo(
    () =>
      canvasTex(320, 200, (g) => {
        g.fillStyle = '#1B1D22';
        g.fillRect(0, 0, 320, 200);
        g.fillStyle = '#24272E';
        g.fillRect(0, 0, 62, 200);
        g.fillStyle = '#3A3E48';
        for (let i = 0; i < 6; i++) rr(g, 8, 14 + i * 16, 46 - (i % 3) * 8, 6, 3);
        g.fillStyle = '#3A3E48';
        rr(g, 180, 14, 124, 20, 8);
        g.fillStyle = '#C9CCD3';
        for (let i = 0; i < 7; i++) rr(g, 76, 46 + i * 12, 220 - ((i * 37) % 70), 5, 2.5);
        g.fillStyle = UDM.lime;
        rr(g, 76, 136, 60, 5, 2.5);
        g.fillStyle = '#2C2F37';
        rr(g, 76, 168, 228, 20, 10);
        g.fillStyle = '#E0A070';
        g.beginPath();
        g.arc(292, 178, 6, 0, Math.PI * 2);
        g.fill();
      }),
    [],
  );

/** Editing timeline: viewer with a vertical frame, tracks of colour clips, playhead. */
const useEditScreen = () =>
  useMemo(
    () =>
      canvasTex(320, 200, (g) => {
        g.fillStyle = '#15171B';
        g.fillRect(0, 0, 320, 200);
        g.fillStyle = '#0B0C0E';
        g.fillRect(110, 8, 100, 96);
        const grd = g.createLinearGradient(0, 8, 0, 104);
        grd.addColorStop(0, '#3A4A80');
        grd.addColorStop(1, '#E08A5A');
        g.fillStyle = grd;
        g.fillRect(133, 10, 54, 92);
        g.fillStyle = '#FFFFFF';
        rr(g, 140, 74, 40, 6, 3);
        const tracks = [
          {y: 116, c: '#6A7BD8', clips: [[8, 70], [82, 50], [138, 96], [240, 70]]},
          {y: 136, c: '#D86A9A', clips: [[20, 40], [100, 30], [180, 60]]},
          {y: 156, c: UDM.lime, clips: [[8, 300]]},
          {y: 176, c: '#E0A43A', clips: [[40, 20], [150, 16], [230, 24]]},
        ];
        for (const t of tracks) {
          g.fillStyle = t.c;
          for (const [x, w] of t.clips) rr(g, x, t.y, w - 3, 14, 3);
        }
        g.fillStyle = '#FFFFFF';
        g.fillRect(196, 110, 2, 86);
      }),
    [],
  );

/** Rainy city at night (or at dawn): towers with lit windows, bokeh, sky gradient. */
const useCity = (variant: StudioVariant) =>
  useMemo(
    () =>
      canvasTex(256, 200, (g) => {
        const grd = g.createLinearGradient(0, 0, 0, 200);
        if (variant === 'night') {
          grd.addColorStop(0, '#0C1022');
          grd.addColorStop(1, '#2A2050');
        } else {
          grd.addColorStop(0, '#5A6AB0');
          grd.addColorStop(0.7, '#F0A8B8');
          grd.addColorStop(1, '#FFD0A8');
        }
        g.fillStyle = grd;
        g.fillRect(0, 0, 256, 200);
        let s = 11;
        const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 14; i++) {
          const w = 18 + rnd() * 26;
          const x = i * 19 - 10 + rnd() * 8;
          const h = 60 + rnd() * 110;
          g.fillStyle = variant === 'night' ? (i % 2 ? '#141830' : '#1A1E3A') : i % 2 ? '#5A5478' : '#6A6488';
          g.fillRect(x, 200 - h, w, h);
          for (let yy = 200 - h + 6; yy < 196; yy += 8)
            for (let xx = x + 3; xx < x + w - 3; xx += 6) {
              if (rnd() < (variant === 'night' ? 0.32 : 0.08)) {
                g.fillStyle = rnd() < 0.15 ? '#9FD8FF' : '#FFD49A';
                g.fillRect(xx, yy, 3, 4);
              }
            }
        }
        for (let i = 0; i < 18; i++) {
          g.fillStyle = `rgba(${rnd() < 0.5 ? '255,200,140' : '160,200,255'},${0.15 + rnd() * 0.2})`;
          g.beginPath();
          g.arc(rnd() * 256, 120 + rnd() * 80, 4 + rnd() * 8, 0, Math.PI * 2);
          g.fill();
        }
      }),
    [variant],
  );

/** Wide skyline behind the desk: layered towers, lit floors, red aviation lights, a glow on the horizon. */
const useSkyline = (variant: StudioVariant) =>
  useMemo(
    () =>
      canvasTex(720, 380, (g) => {
        const night = variant === 'night';
        const grd = g.createLinearGradient(0, 0, 0, 380);
        if (night) {
          grd.addColorStop(0, '#070A18');
          grd.addColorStop(0.65, '#1A1A40');
          grd.addColorStop(1, '#4A2E5A');
        } else {
          grd.addColorStop(0, '#3E4E98');
          grd.addColorStop(0.6, '#E8A0B8');
          grd.addColorStop(1, '#FFD2A0');
        }
        g.fillStyle = grd;
        g.fillRect(0, 0, 720, 380);
        let s = 23;
        const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        // three layers: far (hazy), mid, near (tallest, darkest)
        const layers = [
          {n: 26, minH: 60, maxH: 150, c: night ? '#1C1E3E' : '#8A7EA8', lit: 0.16},
          {n: 18, minH: 110, maxH: 240, c: night ? '#121430' : '#6A6090', lit: 0.26},
          {n: 9, minH: 170, maxH: 330, c: night ? '#0A0B1C' : '#4E4670', lit: 0.34},
        ];
        for (const L of layers) {
          for (let i = 0; i < L.n; i++) {
            const w = 720 / L.n + rnd() * 30;
            const x = (i * 720) / L.n - 10 + rnd() * 10;
            const h = L.minH + rnd() * (L.maxH - L.minH);
            const top = 380 - h;
            g.fillStyle = L.c;
            g.fillRect(x, top, w, h);
            if (rnd() < 0.35) g.fillRect(x + w / 2 - 1, top - 24, 2, 24); // antenna
            if (night && rnd() < 0.6) {
              g.fillStyle = '#FF4A3A';
              g.fillRect(x + w / 2 - 2, top - (rnd() < 0.35 ? 26 : 3), 4, 4);
            }
            for (let yy = top + 8; yy < 376; yy += 9)
              for (let xx = x + 4; xx < x + w - 4; xx += 7)
                if (rnd() < (night ? L.lit : L.lit * 0.25)) {
                  g.fillStyle = rnd() < 0.2 ? '#A8D8FF' : '#FFD9A0';
                  g.fillRect(xx, yy, 3.5, 4.5);
                }
          }
        }
        if (night) {
          const hz = g.createLinearGradient(0, 300, 0, 380);
          hz.addColorStop(0, 'rgba(255,170,110,0)');
          hz.addColorStop(1, 'rgba(255,170,110,0.25)');
          g.fillStyle = hz;
          g.fillRect(0, 300, 720, 80);
        }
      }),
    [variant],
  );

/** Rain streaks on the glass (scrolls down over time). */
const useRainGlass = () =>
  useMemo(() => {
    const tex = canvasTex(128, 256, (g) => {
      g.clearRect(0, 0, 128, 256);
      let s = 5;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 70; i++) {
        const x = rnd() * 128;
        const y = rnd() * 256;
        const l = 8 + rnd() * 26;
        g.strokeStyle = `rgba(210,225,255,${0.25 + rnd() * 0.35})`;
        g.lineWidth = 1 + rnd();
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 1, y + l);
        g.stroke();
      }
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(220,235,255,${0.3 + rnd() * 0.3})`;
        g.beginPath();
        g.arc(rnd() * 128, rnd() * 256, 1 + rnd() * 2, 0, Math.PI * 2);
        g.fill();
      }
    });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);

/** Whiteboard: an axis, a rising line ending in an arrow (lime), and a short checklist. No numbers or claims. */
const useBoard = () =>
  useMemo(
    () =>
      canvasTex(300, 190, (g) => {
        g.fillStyle = '#F2F2EE';
        g.fillRect(0, 0, 300, 190);
        g.strokeStyle = '#2A2D33';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(20, 20);
        g.lineTo(20, 170);
        g.lineTo(180, 170);
        g.stroke();
        g.strokeStyle = '#3F8F1A';
        g.lineWidth = 6;
        g.lineJoin = 'round';
        g.beginPath();
        [[24, 160], [50, 150], [72, 156], [98, 128], [120, 134], [146, 92], [170, 40]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
        g.beginPath();
        g.moveTo(170, 40);
        g.lineTo(152, 46);
        g.moveTo(170, 40);
        g.lineTo(166, 58);
        g.stroke();
        g.strokeStyle = '#2A2D33';
        g.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          g.strokeRect(200, 30 + i * 34, 14, 14);
          g.beginPath();
          g.moveTo(224, 37 + i * 34);
          g.lineTo(280 - (i % 2) * 18, 37 + i * 34);
          g.stroke();
          if (i < 3) {
            g.strokeStyle = '#C0392B';
            g.beginPath();
            g.moveTo(202, 36 + i * 34);
            g.lineTo(207, 42 + i * 34);
            g.lineTo(216, 28 + i * 34);
            g.stroke();
            g.strokeStyle = '#2A2D33';
          }
        }
      }),
    [],
  );

/** The lime "+1" neon on the back wall. */
const Neon: React.FC<{position: V3; on: number}> = ({position, on}) => {
  const tube = (from: [number, number], to: [number, number], k: string) => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.hypot(dx, dy);
    return (
      <mesh key={k} position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0.03]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
        <capsuleGeometry args={[0.022, len, 6, 12]} />
        <meshBasicMaterial color={on > 0.5 ? '#EFFFC8' : '#5A6A3A'} />
      </mesh>
    );
  };
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.72, 0.5, 0.02]} />
        <meshBasicMaterial color="#0E0F12" transparent opacity={0.6} />
      </mesh>
      {tube([-0.28, 0], [-0.08, 0], 'h')}
      {tube([-0.18, -0.1], [-0.18, 0.1], 'v')}
      {tube([0.12, 0.13], [0.2, 0.19], 'f')}
      {tube([0.2, 0.19], [0.2, -0.19], 'o')}
      {on > 0.01 && (
        <>
          <Glow position={[-0.03, 0, 0.06]} size={1.5} color={UDM.lime} opacity={0.5 * on} />
          <Glow position={[-0.03, 0, 0.06]} size={0.6} color="#EFFFC8" opacity={0.45 * on} />
        </>
      )}
    </group>
  );
};

export const StudioSet: React.FC<{variant?: StudioVariant; layer?: 'all' | 'fg'}> = ({variant = 'night', layer = 'all'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const night = variant === 'night';
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const wall = useCanvasTexture('plaster', '#2A2D35', [3, 2]);
  const floorT = useCanvasTexture('wood', '#3A2A22', [4, 6]);
  const desk = useCanvasTexture('wood', '#5A4636', [2, 1]);
  const chat = useChatScreen();
  const edit = useEditScreen();
  const city = useCity(variant);
  const rain = useRainGlass();
  const board = useBoard();
  const skyline = useSkyline(variant);
  const glass = useMemo(() => { const t2 = rain.clone(); t2.repeat.set(3, 1.5); t2.needsUpdate = true; return t2; }, [rain]);
  glass.offset.set(0, -t * 0.3);
  rain.offset.set(0, -t * 0.35);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      sphere: new THREE.SphereGeometry(0.5, 20, 14),
      torus: new THREE.TorusGeometry(0.26, 0.03, 12, 48),
    }),
    [],
  );
  const O = 0; // vinyl look: no outlines on the set either
  // the neon flickers once at the start of every 6 s, like a cheap transformer
  const flick = t % 6 < 0.18 ? (Math.sin(t * 90) > 0 ? 1 : 0.2) : 1;
  const screenGlow = 1.0 + 0.05 * Math.sin(t * 1.3);
  const M = STUDIO.monitors;

  if (layer === 'fg') return null;

  return (
    <group>
      {/* architecture: concrete floor, graphite plaster walls, low ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshToonMaterial color="#4A3428" map={floorT} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 1.5, -2.6]}>
        <planeGeometry args={[6, 3]} />
        <meshToonMaterial color="#3E424C" map={wall} gradientMap={soft} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 2.6, 1.5, 0.4]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[6, 3]} />
          <meshToonMaterial color="#383C46" map={wall} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 3.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshToonMaterial color="#1E2026" gradientMap={soft} />
      </mesh>
      {/* floor-to-ceiling skyline window behind the desk (the money shot): the monitors sit against the city */}
      <group position={[-0.4, 1.78, -2.585]}>
        <mesh>
          <planeGeometry args={[3.7, 1.95]} />
          <meshBasicMaterial map={skyline} />
        </mesh>
        <mesh position={[0, 0, 0.004]}>
          <planeGeometry args={[3.7, 1.95]} />
          <meshBasicMaterial map={glass} transparent opacity={night ? 0.25 : 0.18} depthWrite={false} />
        </mesh>
        {[-1.85, -0.62, 0.62, 1.85].map((x) => (
          <ToonMesh key={x} geometry={G.box} color="#0C0D10" position={[x, 0, 0.02]} scale={[0.05, 1.95, 0.04]} ramp={hard} outline={O} />
        ))}
        {[-0.99, 0.99].map((y) => (
          <ToonMesh key={y} geometry={G.box} color="#0C0D10" position={[0, y, 0.02]} scale={[3.75, 0.05, 0.04]} ramp={hard} outline={O} />
        ))}
      </group>
      {/* window with the rainy city */}
      <group position={[-2.56, 1.55, -0.9]} rotation={[0, Math.PI / 2, 0]}>
        <ToonMesh geometry={G.box} color="#15161A" scale={[1.6, 1.3, 0.06]} ramp={hard} outline={O} />
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.48, 1.18]} />
          <meshBasicMaterial map={city} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.48, 1.18]} />
          <meshBasicMaterial map={rain} transparent opacity={night ? 0.8 : 0.5} depthWrite={false} />
        </mesh>
        <ToonMesh geometry={G.box} color="#15161A" position={[0, 0, 0.06]} scale={[0.03, 1.18, 0.03]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#3A3E48" position={[0, -0.64, 0.12]} scale={[1.6, 0.04, 0.2]} ramp={hard} outline={O} />
      </group>

      {/* desk, LED strip, monitors, keyboard, mic arm, lamp, mug, headphones, sticky notes */}
      <group position={[0, 0, -2.05]}>
        <ToonMesh geometry={G.box} color="#4A3226" map={desk} position={[0, 0.74, 0]} scale={[1.9, 0.05, 0.75]} ramp={hard} outline={O} />
        {[-0.88, 0.88].map((x) => (
          <ToonMesh key={x} geometry={G.box} color="#15161A" position={[x, 0.36, 0]} scale={[0.05, 0.72, 0.68]} ramp={hard} outline={O} />
        ))}
        <mesh position={[0, 0.7, 0.38]}>
          <boxGeometry args={[1.86, 0.012, 0.012]} />
          <meshBasicMaterial color={UDM.lime} />
        </mesh>
        <Glow position={[0, 0.62, 0.42]} size={1.2} color={UDM.lime} opacity={0.22 * flick} />
        {/* monitors */}
        {[
          [-0.42, 0.18, chat],
          [0.42, -0.18, edit],
        ].map(([x, ry, tex], i) => (
          <group key={i} position={[x as number, M[1] - 0.0, 0.05]} rotation={[0, ry as number, 0]}>
            <ToonMesh geometry={G.box} color="#0D0E11" scale={[0.78, 0.48, 0.03]} ramp={hard} outline={O} />
            <mesh position={[0, 0, 0.017]}>
              <planeGeometry args={[0.74, 0.44]} />
              <meshBasicMaterial map={tex as THREE.Texture} color={new THREE.Color(screenGlow, screenGlow, screenGlow)} />
            </mesh>
            <ToonMesh geometry={G.box} color="#15161A" position={[0, -0.3, -0.04]} scale={[0.04, 0.2, 0.04]} ramp={hard} outline={O} />
          </group>
        ))}
        <ToonMesh geometry={G.box} color="#15161A" position={[0, 0.78, 0.18]} scale={[0.5, 0.025, 0.15]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#25272E" position={[0.42, 0.775, 0.2]} scale={[0.1, 0.015, 0.14]} ramp={hard} outline={O} />
        {/* mic on an arm */}
        <ToonMesh geometry={G.cyl} color="#15161A" position={[-0.78, 1.05, 0.05]} scale={[0.025, 0.6, 0.025]} rotation={[0, 0, 0.35]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#1C1E24" position={[-0.62, 1.32, 0.18]} scale={[0.07, 0.2, 0.07]} rotation={[0.5, 0, 0.3]} ramp={hard} outline={O} />
        {/* mug with steam-less coffee, sticky notes on the monitor bezel */}
        <ToonMesh geometry={G.cyl} color="#ECECE6" position={[0.72, 0.82, 0.22]} scale={[0.08, 0.1, 0.08]} ramp={hard} outline={O} />
        {[
          [-0.72, 1.42, '#F2E14E'],
          [-0.68, 1.3, UDM.lime],
          [0.8, 1.44, '#FF8FA8'],
        ].map(([x, y, c], i) => (
          <mesh key={i} position={[x as number, (y as number) - 0.0, 0.08]} rotation={[0, 0, (i - 1) * 0.12]}>
            <planeGeometry args={[0.08, 0.08]} />
            <meshToonMaterial color={c as string} gradientMap={soft} />
          </mesh>
        ))}
        {/* headphones resting on the desk */}
        <mesh position={[-0.3, 0.8, 0.26]} rotation={[Math.PI / 2, 0, 0.4]}>
          <torusGeometry args={[0.09, 0.015, 8, 24, Math.PI]} />
          <meshToonMaterial color="#15161A" gradientMap={hard} />
        </mesh>
        {/* desk lamp (warm, small) */}
        <ToonMesh geometry={G.cyl} color="#B8902E" position={[0.86, 0.95, -0.12]} scale={[0.02, 0.4, 0.02]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#2A2C32" emissive={night ? UDM.warm : undefined} emissiveIntensity={0.8} position={[0.8, 1.16, -0.06]} scale={[0.1, 0.08, 0.1]} rotation={[0.6, 0, 0.4]} ramp={hard} outline={O} />
        {night && <Glow position={[0.76, 1.1, 0.0]} size={0.8} color={UDM.warm} opacity={0.4} />}
      </group>
      {/* monitor spill on the wall */}
      <Glow position={[0, M[1] + 0.1, -2.5]} size={2.6} color="#9FB8FF" opacity={0.18 * screenGlow} />

      {/* chair (gaming-ish, plain) */}
      <group position={[STUDIO.chair[0], 0, STUDIO.chair[2] + 0.35]}>
        <ToonMesh geometry={G.box} color="#1A1C21" position={[0, 0.48, 0]} scale={[0.52, 0.08, 0.5]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#1A1C21" position={[0, 0.9, 0.24]} scale={[0.5, 0.8, 0.07]} rotation={[-0.1, 0, 0]} ramp={hard} outline={O} />
        <mesh position={[0, 0.9, 0.28]} rotation={[-0.1, 0, 0]}>
          <planeGeometry args={[0.04, 0.7]} />
          <meshBasicMaterial color={UDM.lime} />
        </mesh>
        <ToonMesh geometry={G.cyl} color="#0E0F12" position={[0, 0.24, 0]} scale={[0.05, 0.44, 0.05]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#0E0F12" position={[0, 0.04, 0]} scale={[0.6, 0.04, 0.6]} ramp={hard} outline={O} />
      </group>

      {/* ring light on a stand (right) */}
      <group position={[1.55, 0, -0.95]} rotation={[0, -0.7, 0]}>
        <ToonMesh geometry={G.cyl} color="#15161A" position={[0, 0.8, 0]} scale={[0.025, 1.6, 0.025]} ramp={hard} outline={O} />
        <mesh position={[0, 1.65, 0]} geometry={G.torus}>
          <meshBasicMaterial color={night ? '#F4F1EA' : '#BDBAB2'} />
        </mesh>
        {night && <Glow position={[0, 1.65, 0.05]} size={1.0} color="#FFF4E0" opacity={0.35} />}
      </group>

      {/* shelf: books, a plaque, a plant (left of the desk) */}
      <group position={[-2.42, 0, -2.15]} rotation={[0, Math.PI / 2, 0]}>
        {[0.9, 1.4].map((y) => (
          <ToonMesh key={y} geometry={G.box} color="#3A3E48" position={[0, y, 0]} scale={[0.8, 0.03, 0.3]} ramp={hard} outline={O} />
        ))}
        {['#1C2230', '#6A2A2A', '#2A2D33', '#D9A93A', '#ECECE6', '#1C2230'].map((c, i) => (
          <ToonMesh key={i} geometry={G.box} color={c} position={[-0.32 + i * 0.07, 1.04 + (i % 3) * 0.01, 0]} scale={[0.055, 0.24 + (i % 3) * 0.03, 0.2]} rotation={[0, 0, i === 5 ? -0.25 : 0]} ramp={hard} outline={O} />
        ))}
        <ToonMesh geometry={G.box} color="#D9A93A" position={[0.2, 1.58, 0]} scale={[0.22, 0.3, 0.03]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#121317" position={[0.2, 1.58, 0.02]} scale={[0.16, 0.22, 0.01]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#1C1E24" position={[-0.2, 1.52, 0]} scale={[0.12, 0.14, 0.12]} ramp={hard} outline={O} />
        {[0, 1, 2].map((i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E7A5E' : '#4E9A6E'} position={[-0.2 + (i - 1) * 0.07, 1.66 + (i % 2) * 0.05, 0]} scale={[0.13, 0.1, 0.13]} ramp={hard} outline={O} />
        ))}
      </group>

      {/* whiteboard with a rising chart and today's list (right wall) */}
      <group position={[2.56, 1.5, -1.6]} rotation={[0, -Math.PI / 2, 0]}>
        <ToonMesh geometry={G.box} color="#15161A" scale={[1.3, 0.85, 0.03]} ramp={hard} outline={O} />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.22, 0.77]} />
          <meshBasicMaterial map={board} color={new THREE.Color(night ? 0.55 : 0.8, night ? 0.57 : 0.8, night ? 0.62 : 0.84)} />
        </mesh>
      </group>

      {/* rug: charcoal with a thin gold border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -0.95]}>
        <planeGeometry args={[2.6, 1.7]} />
        <meshToonMaterial color="#1E2026" gradientMap={soft} />
      </mesh>
      {[[0, 0.78, 2.4, 0.03], [0, -0.78, 2.4, 0.03], [1.18, 0, 0.03, 1.56], [-1.18, 0, 0.03, 1.56]].map(([x, z, w, d], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, -0.95 + z]}>
          <planeGeometry args={[w, d]} />
          <meshBasicMaterial color="#B8902E" />
        </mesh>
      ))}

      <Neon position={STUDIO.neon} on={flick} />

      {/* lights */}
      {night ? (
        <>
          <ambientLight color="#4A5470" intensity={1.0} />
          <pointLight color="#BFD4FF" intensity={6} distance={6} decay={1.5} position={[0, 1.3, -1.7]} />
          <pointLight color={UDM.lime} intensity={2.0 * flick} distance={3.0} decay={1.6} position={[2.05, 1.95, -2.3]} />
          <pointLight color={UDM.warm} intensity={1.6} distance={2.5} decay={1.6} position={[0.8, 1.15, -1.95]} />
          <directionalLight color="#8A9AE0" intensity={0.35} position={[-4, 2.4, -0.9]} />
          <hemisphereLight color="#6A76A0" groundColor="#1A1C22" intensity={0.6} />
        </>
      ) : (
        <>
          <ambientLight color="#6A6488" intensity={0.8} />
          <directionalLight color="#FFB8C8" intensity={1.3} position={[-4, 2.2, -0.9]} />
          <pointLight color="#BFD4FF" intensity={2.6} distance={4} decay={1.5} position={[0, 1.3, -1.7]} />
          <pointLight color={UDM.lime} intensity={1.2} distance={3} decay={1.6} position={[2.05, 1.95, -2.3]} />
          <hemisphereLight color="#B8A8D0" groundColor="#2A2430" intensity={0.5} />
        </>
      )}
    </group>
  );
};
