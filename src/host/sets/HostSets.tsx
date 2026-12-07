/**
 * LUMBRE host sets — three options for the user to choose from (Dec 2026). Host stands at the origin facing +z;
 * camera on the +z side. Metres, floor y = 0.
 *   stage      «Escenario»   modern mega-church stage at night: LED wall in ember/gold, a tall cross of light,
 *                            sweeping beams through haze, overhead truss, acrylic pulpit.
 *   sanctuary  «Santuario»   minimal modern sanctuary: warm concrete wall with a cross cut out of it and light
 *                            pouring through, wooden slat walls, olive tree, pendant bulbs.
 *   upper      «Aposento»    the upper room at night: brick, an arched stained-glass window behind the host,
 *                            candles, shelves of old books, an open Bible on a table, a string of bulbs.
 * Everything animates from the frame number only (deterministic).
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from '../../world3d/core';

export type HostSetName = 'stage' | 'sanctuary' | 'upper';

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

/** Soft round pool of light (for the floor under beams, candle light on a table). */
const usePoolTex = () =>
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

const Pool: React.FC<{tex: THREE.Texture; at: V3; size: number; color: string; opacity?: number}> = ({tex, at, size, color, opacity = 0.35}) => (
  <mesh position={[at[0], at[1] + 0.005, at[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[size, size]} />
    <meshBasicMaterial map={tex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
  </mesh>
);

const useGeo = () =>
  useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      sphere: new THREE.SphereGeometry(0.5, 20, 14),
    }),
    [],
  );

/* ═══════════════════════ A · ESCENARIO (mega-church stage) ═══════════════════════ */
const useLedTex = () =>
  useMemo(
    () =>
      canvasTex(512, 256, (g) => {
        const r = g.createRadialGradient(256, 150, 10, 256, 150, 300);
        r.addColorStop(0, '#FFB25A');
        r.addColorStop(0.25, '#E0602A');
        r.addColorStop(0.6, '#5A1A10');
        r.addColorStop(1, '#14080A');
        g.fillStyle = r;
        g.fillRect(0, 0, 512, 256);
        // LED pixel grid
        g.fillStyle = 'rgba(0,0,0,0.35)';
        for (let x = 0; x < 512; x += 4) g.fillRect(x, 0, 1, 256);
        for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 512, 1);
        // panel seams
        g.fillStyle = 'rgba(0,0,0,0.5)';
        for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 2, 256);
        for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 512, 2);
      }),
    [],
  );

const StageSet: React.FC<{t: number}> = ({t}) => {
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const G = useGeo();
  const led = useLedTex();
  const pool = usePoolTex();
  const O = 0;
  const breathe = 0.5 + 0.05 * Math.sin(t * 0.7);
  const fixtures = [-3.2, -1.9, -0.65, 0.65, 1.9, 3.2];
  const beamCol = (i: number) => (i === 1 || i === 4 ? '#FFF1DA' : '#FFB25E');
  return (
    <group>
      <ambientLight color="#6A4048" intensity={0.8} />
      <pointLight color="#FF9A50" intensity={6} distance={9} decay={1.3} position={[0, 2.2, -3.6]} />
      <pointLight color="#FFE2C0" intensity={3} distance={8} decay={1.3} position={[1.5, 3.5, 2.5]} />
      <hemisphereLight color="#FFB890" groundColor="#1A1014" intensity={0.45} />
      {/* stage deck: black, a little sheen */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshToonMaterial color="#141013" gradientMap={soft} />
      </mesh>
      {/* far black box (the auditorium dark) */}
      <mesh position={[0, 4, -6]}>
        <planeGeometry args={[18, 9]} />
        <meshBasicMaterial color="#07050A" />
      </mesh>
      {/* LED wall */}
      <group position={[0, 2.35, -4.6]}>
        <mesh>
          <planeGeometry args={[8.4, 4.2]} />
          <meshBasicMaterial map={led} color={new THREE.Color(breathe, breathe, breathe)} />
        </mesh>
        {/* slow drifting light shapes on the wall */}
        {[0, 1, 2, 3].map((i) => (
          <Glow key={i} position={[Math.sin(t * 0.18 + i * 1.7) * 3.2, Math.cos(t * 0.13 + i * 2.1) * 1.2, 0.05]} size={2.6} color={i % 2 ? '#FFCF8A' : '#FF7A3D'} opacity={0.22} />
        ))}
        <ToonMesh geometry={G.box} color="#0B090C" position={[0, -2.15, 0.05]} scale={[8.6, 0.1, 0.1]} ramp={hard} outline={O} />
      </group>
      {/* side LED pillars */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 4.2, 2.3, -3.6]} rotation={[0, -sd * 0.45, 0]}>
          <mesh>
            <planeGeometry args={[0.9, 4.4]} />
            <meshBasicMaterial map={led} color={new THREE.Color(0.75, 0.75, 0.75)} />
          </mesh>
        </group>
      ))}
      {/* cross of light, in front of the wall */}
      <group position={[0, 0, -4.3]}>
        <mesh position={[0, 2.45, 0]}>
          <boxGeometry args={[0.13, 3.7, 0.06]} />
          <meshBasicMaterial color="#FFF0D0" />
        </mesh>
        <mesh position={[0, 3.25, 0]}>
          <boxGeometry args={[1.7, 0.13, 0.06]} />
          <meshBasicMaterial color="#FFF0D0" />
        </mesh>
        {[1.0, 1.9, 2.8, 3.25, 3.9].map((y, i) => (
          <Glow key={i} position={[0, y, 0.1]} size={1.3} color="#FFD9A0" opacity={0.42} />
        ))}
        {[-0.6, 0.6].map((x) => (
          <Glow key={x} position={[x, 3.25, 0.1]} size={1.0} color="#FFD9A0" opacity={0.38} />
        ))}
      </group>
      {/* overhead truss + fixtures */}
      <group position={[0, 4.7, -3.4]}>
        {[-0.18, 0.18].map((y) =>
          [-0.18, 0.18].map((z) => <ToonMesh key={`${y}${z}`} geometry={G.cyl} color="#1C1A1E" position={[0, y, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 9.5, 0.05]} ramp={hard} outline={O} />),
        )}
        {fixtures.map((x) => (
          <ToonMesh key={x} geometry={G.cyl} color="#121014" position={[x, -0.35, 0]} scale={[0.22, 0.3, 0.22]} ramp={hard} outline={O} />
        ))}
      </group>
      {/* sweeping beams through haze */}
      {fixtures.map((x, i) => {
        const to: V3 = [x * 0.35 + 1.3 * Math.sin(t * 0.32 + i * 1.3), 0, -0.8 + 1.4 * Math.sin(t * 0.21 + i * 2.2)];
        return (
          <React.Fragment key={x}>
            <LightShaft from={[x, 4.3, -3.4]} to={to} r0={0.08} r1={0.75} color={beamCol(i)} opacity={0.2} />
            <Pool tex={pool} at={to} size={1.8} color={beamCol(i)} opacity={0.22} />
          </React.Fragment>
        );
      })}
      {/* acrylic pulpit (behind-left of the host) */}
      <group position={[-1.35, 0, -1.0]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[0.55, 1.1, 0.4]} />
          <meshBasicMaterial color="#D8E4FF" transparent opacity={0.1} depthWrite={false} />
        </mesh>
        {[-0.275, 0.275].map((x) => (
          <ToonMesh key={x} geometry={G.box} color="#F2C14E" position={[x, 0.55, 0.2]} scale={[0.015, 1.1, 0.015]} ramp={hard} outline={O} />
        ))}
        <ToonMesh geometry={G.box} color="#F2C14E" position={[0, 1.1, 0.2]} scale={[0.57, 0.015, 0.015]} ramp={hard} outline={O} />
      </group>
      {/* stage-edge wash line on the back riser */}
      <mesh position={[0, 0.03, -4.0]}>
        <boxGeometry args={[8, 0.04, 0.04]} />
        <meshBasicMaterial color="#FFB25E" />
      </mesh>
      <Dust t={t} box={[[-4, 0.3, -4.2], [4, 4.5, 1.5]]} count={160} color="#FFD8A8" size={0.016} />
    </group>
  );
};

/* ═══════════════════════ B · SANTUARIO (minimal modern sanctuary) ═══════════════════════ */
const SanctuarySet: React.FC<{t: number}> = ({t}) => {
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const G = useGeo();
  const pool = usePoolTex();
  const concrete = useCanvasTexture('plaster', '#8C8178', [3, 2]);
  const floorT = useCanvasTexture('wood', '#6E4E36', [4, 6]);
  const slat = useCanvasTexture('wood', '#8A6240', [1, 3]);
  const O = 0;
  const glow = 0.95 + 0.05 * Math.sin(t * 0.6);
  const ZW = -3.2;
  return (
    <group>
      <ambientLight color="#FFE6D0" intensity={1.0} />
      <pointLight color="#FFE2B8" intensity={7} distance={8} decay={1.2} position={[0, 2.4, -2.6]} />
      <pointLight color="#FFC070" intensity={3} distance={5} decay={1.4} position={[-2.2, 2.7, -1.6]} />
      <pointLight color="#FFC070" intensity={3} distance={5} decay={1.4} position={[2.2, 2.7, -1.6]} />
      <directionalLight color="#FFE0C0" intensity={0.8} position={[2, 4, 3]} />
      <hemisphereLight color="#FFF0E0" groundColor="#6A4A34" intensity={0.55} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshToonMaterial color="#6A4A34" map={floorT} gradientMap={soft} />
      </mesh>
      {/* concrete back wall with the cross cut out (lit from behind) */}
      <mesh position={[0, 2.2, ZW]}>
        <planeGeometry args={[9, 4.4]} />
        <meshToonMaterial color="#5E554F" map={concrete} gradientMap={soft} />
      </mesh>
      <group position={[0, 0, ZW + 0.01]}>
        <mesh position={[0, 2.3, 0]}>
          <planeGeometry args={[0.16, 3.4]} />
          <meshBasicMaterial color={new THREE.Color(1.0 * glow, 0.95 * glow, 0.85 * glow)} />
        </mesh>
        <mesh position={[0, 3.05, 0]}>
          <planeGeometry args={[1.5, 0.16]} />
          <meshBasicMaterial color={new THREE.Color(1.0 * glow, 0.95 * glow, 0.85 * glow)} />
        </mesh>
        {[0.9, 1.7, 2.5, 3.05, 3.7].map((y, i) => (
          <Glow key={i} position={[0, y, 0.1]} size={1.1} color="#FFE6C0" opacity={0.4} />
        ))}
        {[-0.5, 0.5].map((x) => (
          <Glow key={x} position={[x, 3.05, 0.1]} size={0.9} color="#FFE6C0" opacity={0.35} />
        ))}
      </group>
      {/* light pouring through the cross onto the floor */}
      <LightShaft from={[0, 2.6, ZW + 0.05]} to={[0.15, 0, -0.6]} r0={0.25} r1={1.1} color="#FFE2B8" opacity={0.18} />
      <Pool tex={pool} at={[0.1, 0, -0.9]} size={2.4} color="#FFD9A8" opacity={0.3} />
      {/* wooden slat side walls */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 2.5, 0, 0]}>
          <mesh position={[sd * 0.05, 2.2, -0.2]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
            <planeGeometry args={[7, 4.4]} />
            <meshToonMaterial color="#2A1E16" gradientMap={soft} />
          </mesh>
          {Array.from({length: 26}, (_, i) => (
            <ToonMesh key={i} geometry={G.box} color="#A07450" map={slat} position={[0, 2.2, ZW + 0.2 + i * 0.26]} scale={[0.06, 4.4, 0.12]} ramp={hard} outline={O} />
          ))}
        </group>
      ))}
      {/* pendant bulbs, at different heights */}
      {[
        [-1.5, 2.45, -1.6],
        [-1.0, 2.8, -2.4],
        [-1.9, 3.05, -0.4],
        [1.6, 2.55, -1.5],
        [1.0, 2.9, -2.5],
        [2.0, 3.0, -0.5],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <ToonMesh geometry={G.cyl} color="#1A1410" position={[0, (4.4 - y) / 2, 0]} scale={[0.008, 4.4 - y, 0.008]} ramp={hard} outline={O} />
          <mesh>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshBasicMaterial color="#FFE2B0" />
          </mesh>
          <Glow position={[0, 0, 0]} size={0.7 + 0.04 * Math.sin(t * 2 + i)} color="#FFC070" opacity={0.55} />
        </group>
      ))}
      {/* olive tree in a stone pot (right), a wooden lectern (left) */}
      <group position={[1.35, 0, -2.3]}>
        <ToonMesh geometry={G.cyl} color="#B8ADA2" position={[0, 0.3, 0]} scale={[0.6, 0.6, 0.6]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.cyl} color="#5A4232" position={[0, 1.0, 0]} rotation={[0, 0, 0.12]} scale={[0.07, 1.0, 0.07]} ramp={hard} outline={O} />
        {[
          [0, 1.75, 0, 0.75],
          [-0.35, 1.55, 0.1, 0.55],
          [0.35, 1.6, -0.1, 0.6],
          [0.1, 2.05, 0.1, 0.5],
        ].map(([x, y, z, s], i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#6E7A4A' : '#59663C'} position={[x, y, z]} scale={[s, s * 0.8, s]} ramp={hard} outline={O} />
        ))}
      </group>
      <group position={[-1.25, 0, -1.9]} rotation={[0, 0.4, 0]}>
        <ToonMesh geometry={G.box} color="#8A6240" map={slat} position={[0, 0.5, 0]} scale={[0.5, 1.0, 0.35]} ramp={hard} outline={O} />
        <ToonMesh geometry={G.box} color="#9A7050" position={[0, 1.04, 0.02]} rotation={[0.35, 0, 0]} scale={[0.58, 0.04, 0.45]} ramp={hard} outline={O} />
      </group>
      <Dust t={t} box={[[-1.2, 0.3, -3.0], [1.4, 3.4, 0.5]]} count={90} color="#FFE6C0" size={0.014} />
    </group>
  );
};

/* ═══════════════════════ C · APOSENTO ALTO (the upper room at night) ═══════════════════════ */
const useBrickTex = () =>
  useMemo(
    () =>
      canvasTex(
        256,
        256,
        (g) => {
          const r = rng(4242);
          g.fillStyle = '#3A2420';
          g.fillRect(0, 0, 256, 256);
          const bh = 16;
          const bw = 48;
          for (let row = 0; row < 256 / bh; row++) {
            const off = row % 2 ? bw / 2 : 0;
            for (let x = -bw; x < 256 + bw; x += bw) {
              const v = r();
              g.fillStyle = `rgb(${Math.round(120 + 40 * v)},${Math.round(52 + 18 * v)},${Math.round(38 + 12 * v)})`;
              g.fillRect(x + off + 2, row * bh + 2, bw - 4, bh - 4);
            }
          }
        },
        [3, 2],
      ),
    [],
  );

const useStainedTex = () =>
  useMemo(
    () =>
      canvasTex(256, 384, (g) => {
        const r = rng(9091);
        const cols = ['#D89A44', '#B8622E', '#34506E', '#3E6A7E', '#E2B456', '#7A2E2A', '#C8843E', '#283E5E', '#A87A3A'];
        g.fillStyle = '#1A1210';
        g.fillRect(0, 0, 256, 384);
        // jittered triangle mosaic
        const N = 6;
        const M = 9;
        const P: [number, number][][] = [];
        for (let j = 0; j <= M; j++) {
          P.push([]);
          for (let i = 0; i <= N; i++) {
            const edge = i === 0 || i === N || j === 0 || j === M;
            P[j].push([(i * 256) / N + (edge ? 0 : (r() - 0.5) * 26), (j * 384) / M + (edge ? 0 : (r() - 0.5) * 26)]);
          }
        }
        g.lineWidth = 5;
        g.strokeStyle = '#140C0A';
        for (let j = 0; j < M; j++)
          for (let i = 0; i < N; i++) {
            const a = P[j][i];
            const b = P[j][i + 1];
            const c = P[j + 1][i + 1];
            const d = P[j + 1][i];
            for (const tri of [
              [a, b, c],
              [a, c, d],
            ]) {
              g.fillStyle = cols[Math.floor(r() * cols.length)];
              g.beginPath();
              g.moveTo(...tri[0]);
              g.lineTo(...tri[1]);
              g.lineTo(...tri[2]);
              g.closePath();
              g.fill();
              g.stroke();
            }
          }
        // the cross, in pale gold, at the centre
        g.fillStyle = '#FFF0C8';
        g.fillRect(118, 70, 20, 250);
        g.fillRect(70, 140, 116, 20);
        g.strokeRect(118, 70, 20, 250);
        g.strokeRect(70, 140, 116, 20);
      }),
    [],
  );

const archShape = (w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, h - w / 2);
  s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true);
  s.lineTo(w / 2, 0);
  s.lineTo(-w / 2, 0);
  return s;
};

const UpperSet: React.FC<{t: number}> = ({t}) => {
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const G = useGeo();
  const pool = usePoolTex();
  const brick = useBrickTex();
  const stained = useStainedTex();
  const floorT = useCanvasTexture('wood', '#3E2A1E', [4, 6]);
  const tableT = useCanvasTexture('wood', '#5A3E2A', [2, 1]);
  const O = 0;
  const ZW = -2.8;
  const W = 1.5;
  const H = 2.6;
  const arch = useMemo(() => {
    const g = new THREE.ShapeGeometry(archShape(W, H), 32);
    // UVs 0..1 over the window's box
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) / W + 0.5;
      uv[i * 2 + 1] = pos.getY(i) / H;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }, []);
  const frameG = useMemo(() => new THREE.ShapeGeometry(archShape(W + 0.22, H + 0.11), 32), []);
  const flick = (i: number) => 0.85 + 0.1 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 3.1 + i) + 0.05 * Math.sin(t * 13 + i * 5);
  const candles: [number, number, number, number][] = [
    [-1.55, 0.82, -1.45, 0.2],
    [-1.4, 0.82, -1.6, 0.14],
    [-1.25, 0.82, -1.4, 0.26],
    [1.3, 0.92, -2.55, 0.18],
    [1.48, 0.92, -2.5, 0.24],
    [1.62, 0.92, -2.6, 0.12],
  ];
  return (
    <group>
      <ambientLight color="#7A5A60" intensity={0.85} />
      <pointLight color="#FFB45A" intensity={4 * flick(0)} distance={4.5} decay={1.4} position={[-1.4, 1.2, -1.4]} />
      <pointLight color="#FFB45A" intensity={3 * flick(3)} distance={4} decay={1.4} position={[1.45, 1.3, -2.3]} />
      <pointLight color="#FFB870" intensity={3} distance={6} decay={1.3} position={[0, 2.2, -2.3]} />
      <pointLight color="#FFD0A0" intensity={2} distance={6} decay={1.3} position={[0, 3.0, -1.5]} />
      <hemisphereLight color="#D0A890" groundColor="#2A1A14" intensity={0.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshToonMaterial color="#3A281C" map={floorT} gradientMap={soft} />
      </mesh>
      {/* brick walls */}
      <mesh position={[0, 2.0, ZW]}>
        <planeGeometry args={[8, 4]} />
        <meshToonMaterial color="#B07A62" map={brick} gradientMap={soft} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 3.2, 2.0, 0.6]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[7, 4]} />
          <meshToonMaterial color="#8A5C4A" map={brick} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshToonMaterial color="#1E1612" gradientMap={soft} />
      </mesh>
      {/* exposed beams */}
      {[-1.6, 0, 1.6].map((x) => (
        <ToonMesh key={x} geometry={G.box} color="#2A1C14" position={[x, 3.45, -0.2]} scale={[0.2, 0.22, 6]} ramp={hard} outline={O} />
      ))}
      {/* arched stained-glass window, right behind the host's head */}
      <group position={[0, 0.55, ZW + 0.01]}>
        <mesh geometry={frameG} position={[0, -0.02, -0.002]}>
          <meshToonMaterial color="#2A1C14" gradientMap={hard} />
        </mesh>
        <mesh geometry={arch} position={[0, 0.03, 0.004]}>
          <meshBasicMaterial map={stained} color={new THREE.Color(0.68, 0.64, 0.6)} />
        </mesh>
        <Glow position={[0, 1.4, 0.15]} size={3.0} color="#FFB870" opacity={0.18} />
        <ToonMesh geometry={G.box} color="#4A3424" position={[0, -0.05, 0.08]} scale={[W + 0.5, 0.08, 0.2]} ramp={hard} outline={O} />
      </group>
      {/* bookshelves (left) */}
      <group position={[-2.3, 0, -2.45]}>
        <ToonMesh geometry={G.box} color="#2E2018" position={[0, 1.2, 0]} scale={[1.2, 2.4, 0.4]} ramp={hard} outline={O} />
        {[0.45, 1.05, 1.65].map((y, r) =>
          Array.from({length: 11}, (_, i) => (
            <ToonMesh
              key={`${r}-${i}`}
              geometry={G.box}
              color={['#6A2A22', '#3A4A2E', '#8A6A3A', '#2A3A4A', '#5A3A2A'][(i + r * 2) % 5]}
              position={[-0.5 + i * 0.095, y + 0.14 + ((i * 7 + r) % 3) * 0.015, 0.06]}
              rotation={[0, 0, i === 8 ? -0.2 : 0]}
              scale={[0.08, 0.3 + ((i * 5 + r) % 3) * 0.04, 0.26]}
              ramp={hard}
              outline={O}
            />
          )),
        )}
      </group>
      {/* table (left) with an open Bible and candles */}
      <group>
        <ToonMesh geometry={G.box} color="#5A3E2A" map={tableT} position={[-1.4, 0.78, -1.5]} scale={[1.0, 0.06, 0.6]} ramp={hard} outline={O} />
        {[-0.45, 0.45].map((dx) =>
          [-0.25, 0.25].map((dz) => <ToonMesh key={`${dx}${dz}`} geometry={G.box} color="#3A281C" position={[-1.4 + dx, 0.38, -1.5 + dz]} scale={[0.05, 0.76, 0.05]} ramp={hard} outline={O} />),
        )}
        <group position={[-1.6, 0.83, -1.5]} rotation={[0, 0.3, 0]}>
          <ToonMesh geometry={G.box} color="#3A1A14" position={[0, -0.005, 0]} scale={[0.46, 0.02, 0.32]} ramp={hard} outline={O} />
          {[-1, 1].map((sd) => (
            <ToonMesh key={sd} geometry={G.box} color="#F1E6CE" position={[sd * 0.11, 0.015, 0]} rotation={[0, 0, sd * -0.08]} scale={[0.21, 0.02, 0.29]} ramp={hard} outline={O} />
          ))}
        </group>
      </group>
      {/* candles: on the table and on the window ledge */}
      <ToonMesh geometry={G.box} color="#3A281C" position={[1.45, 0.88, -2.55]} scale={[0.7, 0.06, 0.3]} ramp={hard} outline={O} />
      {candles.map(([x, y, z, h], i) => (
        <group key={i} position={[x, y, z]}>
          <ToonMesh geometry={G.cyl} color="#EFE4CC" position={[0, h / 2, 0]} scale={[0.07, h, 0.07]} ramp={hard} outline={O} />
          <mesh position={[0, h + 0.035, 0]} scale={[1, 1.6 + 0.2 * Math.sin(t * 9 + i), 1]}>
            <sphereGeometry args={[0.017, 10, 8]} />
            <meshBasicMaterial color="#FFE7A8" />
          </mesh>
          <Glow position={[0, h + 0.04, 0]} size={0.45 * flick(i)} color="#FFB45A" opacity={0.75} />
          <Glow position={[0, h + 0.04, 0]} size={1.3 * flick(i)} color="#FF8A3D" opacity={0.18} />
        </group>
      ))}
      <Pool tex={pool} at={[-1.4, 0.815, -1.5]} size={1.3} color="#FFB45A" opacity={0.3} />
      {/* string of bulbs */}
      {Array.from({length: 13}, (_, i) => {
        const u = i / 12;
        const x = -3 + 6 * u;
        const y = 3.1 - 0.35 * Math.sin(Math.PI * u);
        return (
          <group key={i} position={[x, y, -2.3]}>
            <mesh>
              <sphereGeometry args={[0.035, 10, 8]} />
              <meshBasicMaterial color="#FFE0A8" />
            </mesh>
            <Glow position={[0, 0, 0]} size={0.38} color="#FFB060" opacity={0.6} />
          </group>
        );
      })}
      <Dust t={t} box={[[-2.5, 0.5, -2.6], [2.5, 3.2, 0.8]]} count={60} color="#FFD8A0" size={0.012} />
    </group>
  );
};

export const HostSet: React.FC<{name: HostSetName}> = ({name}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (name === 'stage') return <StageSet t={t} />;
  if (name === 'sanctuary') return <SanctuarySet t={t} />;
  return <UpperSet t={t} />;
};

/** Fog, character light, grade and bloom for each option. */
export const HOST_SET_LOOK = {
  stage: {fog: {color: '#120A0C', near: 6, far: 18}, light: {pos: [0.9, 3.0, 2.6] as V3, color: '#FFD9A8', ambient: '#3A2430', intensity: 1.0}, grade: {wash: '#FF8A3D', washOpacity: 0.05, vignette: 0.5}, bloom: {threshold: 0.6}},
  sanctuary: {fog: {color: '#2A201A', near: 7, far: 16}, light: {pos: [1.4, 2.6, 2.2] as V3, color: '#FFE6C8', ambient: '#5A4A44', intensity: 0.95}, grade: {wash: '#FFC890', washOpacity: 0.05, vignette: 0.4}, bloom: {threshold: 0.7}},
  upper: {fog: {color: '#1A100C', near: 6, far: 14}, light: {pos: [-1.3, 1.6, 1.6] as V3, color: '#FFBE80', ambient: '#3A2A38', intensity: 0.95}, grade: {wash: '#FF9A5A', washOpacity: 0.06, vignette: 0.5}, bloom: {threshold: 0.65}},
} as const;
