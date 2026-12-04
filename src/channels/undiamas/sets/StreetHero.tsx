/**
 * FIRST FRAME set: THE STREET, HERO VERSION (Dec 2026, visual upgrade look-dev; variant `hero` of `udm-street`).
 * Same block and anchors as `Street.tsx` (so every shot works in both), rebuilt to the polish level of the user's
 * references: a frame that is full, lit and readable everywhere you look.
 *   · four real buildings (brick / stone, window frames and sills, cornices, fire escapes, AC units, pipes),
 *     lit apartments with curtains and plants, a skyline and a water tower behind;
 *   · storefronts with depth (an interior box behind the glass), painted lettering, blade signs, awnings, lanterns;
 *   · a wet street: low-roughness asphalt, light streaks under every source, puddles, steam from a manhole;
 *   · street life: lamp posts with light beams, overhead cables, bikes, bins and bags, an A-board, bollards,
 *     a hydrant, a crosswalk.
 * Built for the film look (MeshStandardMaterial with per-surface roughness); see `ff/film.ts`.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, LightShaft, type V3} from '../../../world3d/core';
import {UDM} from '../characters/VinylPerson';
import {canvasTex, rainTex, rng, rr} from './tex';
import {STREET} from './Street';

const SW = 0.12; // sidewalk height
const FZ = -2.2; // facade plane

/* ───────── textures ───────── */
const brickTex = (base: string, mortar: string, seed: number, w = 512, h = 512) =>
  canvasTex(
    w,
    h,
    (g) => {
      const r = rng(seed);
      g.fillStyle = mortar;
      g.fillRect(0, 0, w, h);
      const bw = 42;
      const bh = 16;
      const c = new THREE.Color(base);
      for (let y = 0, row = 0; y < h; y += bh, row++)
        for (let x = (row % 2) * -bw * 0.5; x < w; x += bw) {
          const k = 0.82 + r() * 0.3;
          g.fillStyle = `rgb(${Math.min(255, c.r * 255 * k) | 0},${Math.min(255, c.g * 255 * k) | 0},${Math.min(255, c.b * 255 * k) | 0})`;
          g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
        }
      // grime: darker toward the bottom and in streaks under the sills
      const grd = g.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, 'rgba(0,0,0,0)');
      grd.addColorStop(1, 'rgba(10,8,12,0.35)');
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        g.fillStyle = `rgba(12,10,14,${0.08 + r() * 0.1})`;
        g.fillRect(r() * w, r() * h, 6 + r() * 18, 40 + r() * 120);
      }
    },
    [2, 2],
  );
const stoneTex = (seed: number) =>
  canvasTex(
    256,
    256,
    (g) => {
      const r = rng(seed);
      g.fillStyle = '#2A2C33';
      g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 64)
        for (let x = 0; x < 256; x += 64) {
          const k = 0.85 + r() * 0.25;
          g.fillStyle = `rgb(${(70 * k) | 0},${(72 * k) | 0},${(80 * k) | 0})`;
          g.fillRect(x + 2, y + 2, 60, 60);
          for (let i = 0; i < 30; i++) {
            g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + r() * 0.05})`;
            g.fillRect(x + r() * 60, y + r() * 60, 2 + r() * 4, 2 + r() * 4);
          }
        }
    },
    [10, 2],
  );
const asphaltTex = () =>
  canvasTex(
    512,
    512,
    (g) => {
      const r = rng(5);
      g.fillStyle = '#17181D';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9000; i++) {
        const v = 18 + r() * 30;
        g.fillStyle = `rgb(${v | 0},${v | 0},${(v + 4) | 0})`;
        g.fillRect(r() * 512, r() * 512, 1.5, 1.5);
      }
      // patches and cracks
      for (let i = 0; i < 6; i++) {
        g.fillStyle = `rgba(8,8,10,${0.25 + r() * 0.2})`;
        g.fillRect(r() * 480, r() * 480, 40 + r() * 90, 30 + r() * 60);
      }
      g.strokeStyle = 'rgba(5,5,7,0.6)';
      g.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        let x = r() * 512;
        let y = r() * 512;
        g.moveTo(x, y);
        for (let k = 0; k < 6; k++) g.lineTo((x += (r() - 0.5) * 50), (y += (r() - 0.5) * 50));
        g.stroke();
      }
    },
    [4, 2],
  );

/** Upper-floor window: frame, glass and (when lit) an interior with curtains / a plant / a lamp. */
const windowTex = (lit: boolean, seed: number, warm: boolean) =>
  canvasTex(128, 192, (g) => {
    const r = rng(seed);
    if (!lit) {
      const grd = g.createLinearGradient(0, 0, 128, 192);
      grd.addColorStop(0, '#1C2234');
      grd.addColorStop(1, '#0C0E16');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 192);
      g.fillStyle = 'rgba(120,140,200,0.12)';
      g.beginPath();
      g.moveTo(10, 10);
      g.lineTo(60, 10);
      g.lineTo(10, 90);
      g.fill();
    } else {
      const grd = g.createRadialGradient(64, 70, 10, 64, 90, 140);
      grd.addColorStop(0, warm ? '#FFE2B0' : '#D8E6FF');
      grd.addColorStop(1, warm ? '#B8642A' : '#4A6AA8');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 192);
      // back wall details: a frame, a shelf, a lamp
      g.fillStyle = 'rgba(60,30,20,0.35)';
      g.fillRect(70, 40, 30, 24);
      g.fillRect(14, 120, 60, 5);
      if (r() < 0.6) {
        g.fillStyle = 'rgba(40,60,30,0.85)';
        for (let i = 0; i < 7; i++) {
          g.beginPath();
          g.ellipse(30 + (r() - 0.5) * 30, 150 - r() * 30, 7, 16, (r() - 0.5) * 1.5, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#6A3A22';
        g.fillRect(20, 160, 22, 26);
      }
      // curtains
      g.fillStyle = warm ? 'rgba(170,60,50,0.85)' : 'rgba(60,80,120,0.85)';
      g.fillRect(0, 0, 18 + r() * 14, 192);
      g.fillRect(128 - 18 - r() * 14, 0, 40, 192);
      if (r() < 0.4) {
        // a blind half down
        g.fillStyle = 'rgba(240,220,190,0.85)';
        g.fillRect(0, 0, 128, 40 + r() * 50);
        g.fillStyle = 'rgba(0,0,0,0.12)';
        for (let y = 0; y < 90; y += 6) g.fillRect(0, y, 128, 2);
      }
    }
    // frame + mullion
    g.strokeStyle = '#1A1A1E';
    g.lineWidth = 8;
    g.strokeRect(4, 4, 120, 184);
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 96);
    g.lineTo(128, 96);
    g.stroke();
  });

/** Store interior back wall (seen through the glass, with depth). */
const interiorTex = (kind: string) =>
  canvasTex(512, 256, (g) => {
    const r = rng(kind.length * 13);
    if (kind === 'laundry') {
      g.fillStyle = '#DCE6F2';
      g.fillRect(0, 0, 512, 256);
      g.fillStyle = '#B8C8DC';
      g.fillRect(0, 0, 512, 20);
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 7; i++) {
          const x = 14 + i * 71;
          const y = 40 + row * 100;
          g.fillStyle = '#F6F8FC';
          rr(g, x, y, 62, 88, 6);
          g.fillStyle = '#7A8898';
          g.beginPath();
          g.arc(x + 31, y + 50, 22, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = ['#9AB8E8', '#E8A8C0', '#B8E8A0', '#E8D898', '#98E0E0'][Math.floor(r() * 5)];
          g.beginPath();
          g.arc(x + 31, y + 52, 15, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#4A5868';
          g.fillRect(x + 8, y + 10, 46, 8);
        }
    } else if (kind === 'open24') {
      g.fillStyle = '#F2F6EA';
      g.fillRect(0, 0, 512, 256);
      for (let row = 0; row < 5; row++) {
        g.fillStyle = '#B8BEB0';
        g.fillRect(0, 44 + row * 44, 512, 5);
        for (let i = 0; i < 40; i++) {
          const h = 18 + r() * 16;
          g.fillStyle = ['#E8604A', '#4A7AE8', '#F0C040', '#5AC07A', '#C060E0', '#F08A30', '#FFFFFF'][Math.floor(r() * 7)];
          g.fillRect(4 + i * 12.6, 44 + row * 44 - h, 10, h);
        }
      }
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.fillRect(0, 0, 512, 12);
    } else if (kind === 'noodle') {
      const grd = g.createRadialGradient(256, 90, 20, 256, 120, 300);
      grd.addColorStop(0, '#FFD89A');
      grd.addColorStop(1, '#A04A1E');
      g.fillStyle = grd;
      g.fillRect(0, 0, 512, 256);
      // menu boards
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#2A140A';
        g.fillRect(30 + i * 120, 24, 100, 64);
        g.fillStyle = '#F4E2C0';
        for (let k = 0; k < 5; k++) g.fillRect(40 + i * 120, 34 + k * 11, 40 + r() * 40, 4);
      }
      // counter with stools and steam
      g.fillStyle = '#4A2010';
      g.fillRect(0, 180, 512, 76);
      g.fillStyle = '#6A3018';
      g.fillRect(0, 176, 512, 8);
      for (let i = 0; i < 7; i++) {
        g.fillStyle = '#2A1008';
        g.fillRect(30 + i * 70, 206, 30, 50);
        g.fillStyle = '#C84A2A';
        g.beginPath();
        g.ellipse(45 + i * 70, 206, 20, 7, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#F2EEE6';
        g.beginPath();
        g.ellipse(80 + i * 110, 172, 18, 7, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // shutter
      g.fillStyle = '#3A3E48';
      g.fillRect(0, 0, 512, 256);
      for (let y = 0; y < 256; y += 9) {
        g.fillStyle = y % 18 ? '#464B56' : '#2C3038';
        g.fillRect(0, y, 512, 5);
      }
      // a few posters and a hand-written note
      for (let i = 0; i < 3; i++) {
        g.fillStyle = ['#E8D4A8', '#C8E0E8', '#F0C0A8'][i];
        g.save();
        g.translate(80 + i * 150, 120);
        g.rotate((r() - 0.5) * 0.12);
        g.fillRect(-40, -55, 80, 110);
        g.fillStyle = 'rgba(30,30,40,0.7)';
        g.fillRect(-30, -40, 60, 10);
        for (let k = 0; k < 5; k++) g.fillRect(-30, -20 + k * 12, 30 + r() * 30, 4);
        g.restore();
      }
    }
  });

/** Painted window lettering / signs (transparent background). */
const signTex = (text: string, color: string, opts: {w?: number; h?: number; font?: string; vertical?: boolean; glow?: boolean} = {}) =>
  canvasTex(opts.w ?? 512, opts.h ?? 128, (g) => {
    const W = opts.w ?? 512;
    const H = opts.h ?? 128;
    g.clearRect(0, 0, W, H);
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = opts.font ?? `900 ${Math.round(H * 0.62)}px "Inter Tight", "Arial Black", sans-serif`;
    if (opts.glow) {
      g.shadowColor = color;
      g.shadowBlur = H * 0.18;
    }
    if (opts.vertical) {
      const n = text.length;
      for (let i = 0; i < n; i++) g.fillText(text[i], W / 2, ((i + 0.5) * H) / n);
    } else g.fillText(text, W / 2, H / 2);
  });

const stripeTex = (a: string, b: string) =>
  canvasTex(256, 64, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? a : b;
      g.fillRect(i * 32, 0, 32, 64);
    }
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(0, 54, 256, 10);
  });

const skyTex = () =>
  canvasTex(1024, 512, (g) => {
    const r = rng(77);
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#070914');
    grd.addColorStop(0.55, '#1C1A34');
    grd.addColorStop(1, '#4A2E48');
    g.fillStyle = grd;
    g.fillRect(0, 0, 1024, 512);
    // distant towers with lit windows
    for (let i = 0; i < 26; i++) {
      const w = 30 + r() * 70;
      const h = 120 + r() * 300;
      const x = r() * 1024;
      g.fillStyle = `rgb(${14 + r() * 10},${14 + r() * 10},${26 + r() * 14})`;
      g.fillRect(x, 512 - h, w, h);
      for (let k = 0; k < h / 9; k++)
        for (let j = 0; j < w / 8; j++)
          if (r() < 0.16) {
            g.fillStyle = r() < 0.7 ? 'rgba(255,200,130,0.75)' : 'rgba(160,190,255,0.7)';
            g.fillRect(x + 3 + j * 8, 512 - h + 6 + k * 9, 3, 4);
          }
      if (r() < 0.25) {
        g.fillStyle = '#FF3A3A';
        g.fillRect(x + w / 2 - 1.5, 512 - h - 6, 3, 3);
      }
    }
  });

/* ───────── small building blocks ───────── */
type MP = {color: string; rough?: number; map?: THREE.Texture | null; bump?: THREE.Texture | null; emissive?: string; ei?: number; metal?: number};
const Mat: React.FC<MP> = ({color, rough = 0.8, map = null, bump = null, emissive, ei = 1, metal = 0}) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={metal} map={map} bumpMap={bump} bumpScale={bump ? 0.6 : 0} emissive={emissive ?? '#000000'} emissiveIntensity={emissive ? ei : 0} />
);
const Box: React.FC<{p: V3; s: V3; r?: V3} & MP> = ({p, s, r, ...m}) => (
  <mesh position={p} rotation={r} scale={s}>
    <boxGeometry args={[1, 1, 1]} />
    <Mat {...m} />
  </mesh>
);
const Cyl: React.FC<{p: V3; rad: number; h: number; r?: V3; seg?: number} & MP> = ({p, rad, h, r, seg = 18, ...m}) => (
  <mesh position={p} rotation={r}>
    <cylinderGeometry args={[rad, rad, h, seg]} />
    <Mat {...m} />
  </mesh>
);

type Bldg = {x: number; w: number; floors: number; brick: string; mortar: string; trim: string; escape?: boolean; tower?: boolean};
const BLDGS: Bldg[] = [
  {x: -3.9, w: 2.6, floors: 3, brick: '#6A3A30', mortar: '#3A2A26', trim: '#D8CCB8', escape: false},
  {x: -1.3, w: 2.6, floors: 4, brick: '#4C4E58', mortar: '#2E3038', trim: '#B8B4AC', escape: true},
  {x: 1.3, w: 2.6, floors: 3, brick: '#7A4A34', mortar: '#3E2A20', trim: '#E2D6C0', tower: true},
  {x: 3.9, w: 2.6, floors: 4, brick: '#3E4250', mortar: '#24262E', trim: '#A8AEB8', escape: true},
];
const FLOOR_H = 1.35;
const BASE_Y = 2.35; // top of the storefront band

const Building: React.FC<{b: Bldg; i: number}> = ({b, i}) => {
  const brick = useMemo(() => brickTex(b.brick, b.mortar, 11 + i * 7), [b.brick, b.mortar, i]);
  const wins = useMemo(() => {
    const r = rng(300 + i * 17);
    return Array.from({length: b.floors * 2}, (_, k) => {
      const lit = r() < 0.5;
      return {lit, tex: windowTex(lit, 500 + i * 40 + k, r() < 0.75)};
    });
  }, [b.floors, i]);
  const H = b.floors * FLOOR_H + 0.4;
  const top = BASE_Y + H;
  return (
    <group position={[b.x, 0, FZ]}>
      {/* the brick face */}
      <mesh position={[0, BASE_Y + H / 2, -0.02]}>
        <planeGeometry args={[b.w, H]} />
        <Mat color="#FFFFFF" map={brick} bump={brick} rough={0.9} />
      </mesh>
      {/* cornice + parapet */}
      <Box p={[0, top - 0.08, 0.1]} s={[b.w + 0.08, 0.16, 0.3]} color={b.trim} rough={0.7} />
      <Box p={[0, top - 0.26, 0.05]} s={[b.w, 0.08, 0.18]} color={b.trim} rough={0.7} />
      {/* windows: frame, sill, lintel */}
      {wins.map((w, k) => {
        const fl = Math.floor(k / 2);
        const col = k % 2;
        const x = (col - 0.5) * 1.15;
        const y = BASE_Y + 0.35 + fl * FLOOR_H + 0.5;
        return (
          <group key={k} position={[x, y, 0]}>
            <mesh position={[0, 0, -0.01]}>
              <planeGeometry args={[0.62, 0.92]} />
              <meshStandardMaterial map={w.tex} emissiveMap={w.lit ? w.tex : null} emissive={w.lit ? '#FFFFFF' : '#000000'} emissiveIntensity={w.lit ? 1.15 : 0} roughness={0.2} />
            </mesh>
            <Box p={[0, -0.5, 0.06]} s={[0.78, 0.06, 0.16]} color={b.trim} rough={0.7} />
            <Box p={[0, 0.5, 0.03]} s={[0.74, 0.1, 0.08]} color={b.trim} rough={0.7} />
            {/* AC units on some */}
            {!w.lit && (k + i) % 3 === 0 && (
              <group position={[0.05, -0.38, 0.2]}>
                <Box p={[0, 0, 0]} s={[0.42, 0.26, 0.32]} color="#B8BCC4" rough={0.55} />
                <Box p={[0, 0, 0.165]} s={[0.36, 0.2, 0.01]} color="#5A5E66" rough={0.6} />
              </group>
            )}
          </group>
        );
      })}
      {/* drainpipe on the right edge */}
      <Cyl p={[b.w / 2 - 0.08, BASE_Y + H / 2, 0.06]} rad={0.035} h={H} color="#2E3036" rough={0.45} metal={0.4} />
      {/* fire escape: platforms + railings + ladders */}
      {b.escape &&
        Array.from({length: b.floors - 1}, (_, fl) => {
          const y = BASE_Y + 0.33 + (fl + 1) * FLOOR_H - 0.05;
          return (
            <group key={fl} position={[0, y, 0.45]}>
              <Box p={[0, 0, 0]} s={[2.0, 0.04, 0.85]} color="#1A1B20" rough={0.5} metal={0.5} />
              <Box p={[0, 0.45, 0.42]} s={[2.0, 0.03, 0.03]} color="#1A1B20" rough={0.5} metal={0.5} />
              {Array.from({length: 11}, (_, k) => (
                <Box key={k} p={[-1 + k * 0.2, 0.22, 0.42]} s={[0.015, 0.45, 0.015]} color="#1A1B20" rough={0.5} metal={0.5} />
              ))}
              {[-1, 1].map((sx) => (
                <Box key={sx} p={[sx * 1.0, 0.22, 0]} s={[0.015, 0.45, 0.85]} color="#1A1B20" rough={0.5} metal={0.5} />
              ))}
              <Box p={[(fl % 2 ? -1 : 1) * 0.45, -FLOOR_H / 2, 0.1]} s={[0.36, FLOOR_H * 1.15, 0.03]} r={[0.55, 0, 0]} color="#1A1B20" rough={0.5} metal={0.5} />
            </group>
          );
        })}
      {/* a water tower on the roof */}
      {b.tower && (
        <group position={[0.4, top, -0.6]}>
          {[-0.35, 0.35].map((sx) =>
            [-0.35, 0.35].map((sz) => <Box key={`${sx}${sz}`} p={[sx, 0.45, sz]} s={[0.05, 0.9, 0.05]} color="#16161A" rough={0.6} />),
          )}
          <Cyl p={[0, 1.35, 0]} rad={0.55} h={1.0} color="#3A2A22" rough={0.9} />
          <mesh position={[0, 2.05, 0]}>
            <coneGeometry args={[0.6, 0.45, 18]} />
            <Mat color="#24262C" rough={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
};

type Shop = {x: number; kind: 'laundry' | 'open24' | 'shutter' | 'noodle'; name: string; band: string; ink: string; light: string};
const SHOPS: Shop[] = [
  {x: -3.9, kind: 'laundry', name: 'SPIN CITY LAUNDRY', band: '#1E3A5C', ink: '#EAF2FF', light: '#DDEBFF'},
  {x: -1.3, kind: 'open24', name: 'CORNER MARKET 24H', band: '#16181C', ink: '#F2F2EA', light: '#F4FFE0'},
  {x: 1.3, kind: 'shutter', name: 'RECORDS & REPAIR', band: '#3A2420', ink: '#E8C890', light: '#3A3E48'},
  {x: 3.9, kind: 'noodle', name: 'NIGHT NOODLE BAR', band: '#6A1E16', ink: '#FFE2B0', light: '#FFB060'},
];

const Storefront: React.FC<{s: Shop; t: number}> = ({s, t}) => {
  const inside = useMemo(() => interiorTex(s.kind), [s.kind]);
  const sign = useMemo(() => signTex(s.name, s.ink, {w: 1024, h: 96}), [s.name, s.ink]);
  const stripes = useMemo(() => (s.kind === 'noodle' ? stripeTex('#B8302A', '#F2E6D6') : s.kind === 'laundry' ? stripeTex('#2A5A8A', '#E6EEF6') : null), [s.kind]);
  const open = useMemo(() => (s.kind === 'open24' ? signTex('OPEN', UDM.lime, {w: 256, h: 96, glow: true}) : null), [s.kind]);
  const lit = s.kind !== 'shutter';
  const buzz = s.kind === 'open24' && t % 7.3 < 0.12 ? 0.35 : 1;
  return (
    <group position={[s.x, 0, FZ]}>
      {/* pilasters + plinth around the shopfront */}
      <Box p={[-1.22, 1.2, 0.08]} s={[0.16, 2.4, 0.2]} color="#2A2B31" rough={0.6} />
      <Box p={[1.22, 1.2, 0.08]} s={[0.16, 2.4, 0.2]} color="#2A2B31" rough={0.6} />
      <Box p={[0, SW + 0.2, 0.06]} s={[2.3, 0.4, 0.16]} color="#24252B" rough={0.7} />
      {/* the interior: back wall + floor + side walls, behind the glass */}
      <mesh position={[0, 1.25, -0.85]}>
        <planeGeometry args={[2.3, 1.7]} />
        <meshStandardMaterial map={inside} emissiveMap={lit ? inside : null} emissive={lit ? '#FFFFFF' : '#000000'} emissiveIntensity={lit ? 0.95 : 0} roughness={0.9} />
      </mesh>
      {lit && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.42, -0.45]}>
            <planeGeometry args={[2.3, 0.8]} />
            <meshStandardMaterial color={s.light} emissive={s.light} emissiveIntensity={0.35} roughness={0.4} />
          </mesh>
          {[-1.15, 1.15].map((x) => (
            <mesh key={x} position={[x, 1.25, -0.45]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
              <planeGeometry args={[0.8, 1.7]} />
              <meshStandardMaterial color={s.light} emissive={s.light} emissiveIntensity={0.25} roughness={0.8} />
            </mesh>
          ))}
          <pointLight color={s.light} intensity={4.5} distance={4.2} decay={1.6} position={[0, 1.4, 0.2]} />
        </>
      )}
      {/* glass with a soft sheen (transparent) + frame */}
      <mesh position={[0, 1.25, 0.0]}>
        <planeGeometry args={[2.28, 1.7]} />
        <meshStandardMaterial color="#AFC4E0" transparent opacity={lit ? 0.12 : 0.05} roughness={0.14} metalness={0.2} depthWrite={false} />
      </mesh>
      <Box p={[0, 1.25, 0.02]} s={[0.05, 1.7, 0.05]} color="#121316" rough={0.4} metal={0.5} />
      <Box p={[0, 2.12, 0.04]} s={[2.32, 0.06, 0.08]} color="#121316" rough={0.4} metal={0.5} />
      {/* sign band with lettering */}
      <Box p={[0, 2.32, 0.1]} s={[2.5, 0.34, 0.12]} color={s.band} rough={0.6} />
      <mesh position={[0, 2.32, 0.165]}>
        <planeGeometry args={[2.3, 0.22]} />
        <meshStandardMaterial map={sign} transparent emissiveMap={sign} emissive="#FFFFFF" emissiveIntensity={0.55} roughness={0.6} depthWrite={false} />
      </mesh>
      {/* awnings */}
      {stripes && (
        <mesh position={[0, 2.05, 0.5]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[2.4, 0.03, 1.0]} />
          <meshStandardMaterial map={stripes} roughness={0.85} />
        </mesh>
      )}
      {/* per-shop dressing */}
      {s.kind === 'noodle' && (
        <>
          {[-0.8, 0, 0.8].map((x, k) => (
            <group key={x} position={[x, 1.72 - (k % 2) * 0.05, 0.75]}>
              <Cyl p={[0, 0.2, 0]} rad={0.005} h={0.3} color="#111" />
              <mesh scale={[1, 1.25, 1]}>
                <sphereGeometry args={[0.13, 18, 14]} />
                <meshStandardMaterial color="#D8281E" emissive="#FF3A1E" emissiveIntensity={2.2} roughness={0.6} />
              </mesh>
              <Glow position={[0, 0, 0.05]} size={0.9} color="#FF4A2A" opacity={0.45} />
            </group>
          ))}
          <BladeSign x={1.35} text="NOODLE" color="#FFB060" />
        </>
      )}
      {s.kind === 'laundry' && <BladeSign x={-1.35} text="WASH" color="#9FD0FF" />}
      {s.kind === 'open24' && (
        <>
          <mesh position={[0.55, 0.85, 0.02]}>
            <planeGeometry args={[0.7, 0.28]} />
            <meshBasicMaterial map={open} transparent opacity={buzz} depthWrite={false} toneMapped={false} />
          </mesh>
          <pointLight color={UDM.lime} intensity={1.6 * buzz} distance={2.2} decay={1.6} position={[0.55, 0.8, 0.4]} />
        </>
      )}
      {s.kind === 'shutter' && <Glow position={[0.6, 1.9, 0.3]} size={0.6} color="#FFE0A0" opacity={0.5} />}
      {s.kind === 'shutter' && <Box p={[0.6, 1.95, 0.18]} s={[0.22, 0.05, 0.12]} color="#2A2A2E" emissive="#FFE0A0" ei={1.6} />}
    </group>
  );
};

const BladeSign: React.FC<{x: number; text: string; color: string}> = ({x, text, color}) => {
  const tex = useMemo(() => signTex(text, color, {w: 96, h: 96 * text.length, vertical: true, glow: true}), [text, color]);
  const H = 0.22 * text.length;
  return (
    <group position={[x, 3.0, 0.45]}>
      <Box p={[0, 0, -0.2]} s={[0.04, 0.04, 0.4]} color="#16161A" rough={0.5} metal={0.6} />
      <Box p={[0, -H / 2 - 0.1, 0]} s={[0.3, H + 0.16, 0.1]} color="#121216" rough={0.5} />
      {[-0.052, 0.052].map((z) => (
        <mesh key={z} position={[0, -H / 2 - 0.1, z]} rotation={[0, z < 0 ? Math.PI : 0, 0]}>
          <planeGeometry args={[0.22, H]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
      <Glow position={[0, -H / 2 - 0.1, 0.2]} size={1.4} color={color} opacity={0.35} />
    </group>
  );
};

/** Wet-street reflection: a stretched, wavy streak of a light source on the ground. */
const Streak: React.FC<{x: number; z: number; color: string; len?: number; w?: number; opacity?: number}> = ({x, z, color, len = 2.2, w = 0.5, opacity = 0.5}) => {
  const tex = useMemo(
    () =>
      canvasTex(64, 256, (g) => {
        const r = rng(Math.round(x * 100 + z * 10) + 999);
        g.clearRect(0, 0, 64, 256);
        for (let y = 0; y < 256; y += 3) {
          const a = Math.pow(1 - y / 256, 1.4) * (0.5 + r() * 0.5);
          const wv = 18 + Math.sin(y * 0.2) * 4 + r() * 6;
          const grd = g.createLinearGradient(32 - wv, 0, 32 + wv, 0);
          grd.addColorStop(0, 'rgba(255,255,255,0)');
          grd.addColorStop(0.5, `rgba(255,255,255,${a})`);
          grd.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = grd;
          g.fillRect(0, y, 64, 3);
        }
      }),
    [x, z],
  );
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.006, z + len / 2]}>
      <planeGeometry args={[w, len]} />
      <meshBasicMaterial map={tex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

/* ───────── the set ───────── */
export const StreetHeroSet: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const asphalt = useMemo(asphaltTex, []);
  const pave = useMemo(() => stoneTex(3), []);
  const sky = useMemo(skyTex, []);
  const rainA = useMemo(() => {
    const r = rainTex(11, 120);
    r.repeat.set(2, 1.5);
    return r;
  }, []);
  const rainB = useMemo(() => {
    const r = rainTex(29, 70);
    r.repeat.set(2, 1);
    return r;
  }, []);
  rainA.offset.set(0.05 * t, t * 1.6);
  rainB.offset.set(0.03 * t, t * 1.15);
  const board = useMemo(
    () =>
      canvasTex(128, 192, (g) => {
        g.fillStyle = '#1C1E1A';
        g.fillRect(0, 0, 128, 192);
        g.fillStyle = '#F2EEE2';
        g.font = '900 22px "Inter Tight", sans-serif';
        g.textAlign = 'center';
        g.fillText('TONIGHT', 64, 34);
        g.font = '600 14px sans-serif';
        ['spicy miso', 'shoyu', 'tonkotsu', 'gyoza x6'].forEach((s, i) => g.fillText(s, 64, 70 + i * 26));
        g.strokeStyle = '#F2EEE2';
        g.lineWidth = 2;
        g.strokeRect(8, 8, 112, 176);
      }),
    [],
  );
  const cables = useMemo(
    () =>
      [
        [[-6, 4.4, FZ + 0.1], [-3, 3.75, -0.6], [-2.3, 3.6, 0.6]],
        [[-2.3, 3.62, 0.6], [0.4, 3.2, 0.4], [3.0, 3.6, 0.6]],
        [[3.0, 3.62, 0.6], [4.5, 3.9, -0.6], [6.5, 4.6, FZ + 0.1]],
        [[-5, 5.2, FZ + 0.1], [0, 4.5, 1.4], [5, 5.0, 3.8]],
      ].map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...(p as V3)))), 40, 0.012, 6, false)),
    [],
  );
  const steam = Array.from({length: 7}, (_, i) => {
    const k = ((t * 0.35 + i / 7) % 1 + 1) % 1;
    return {y: 0.1 + k * 1.6, x: 1.6 + Math.sin(i * 2.1 + t * 0.8) * 0.15 * k, s: 0.35 + k * 0.9, o: 0.22 * Math.sin(Math.PI * k)};
  });

  return (
    <group>
      {/* sky + skyline far behind */}
      <mesh position={[0, 6.5, -16]}>
        <planeGeometry args={[48, 22]} />
        <meshBasicMaterial map={sky} toneMapped={false} />
      </mesh>

      {/* road (wet asphalt), sidewalk, curb */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4.2]}>
        <planeGeometry args={[18, 7]} />
        <meshStandardMaterial color="#FFFFFF" map={asphalt} roughness={0.32} metalness={0.05} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SW, -0.7]}>
        <planeGeometry args={[18, 3.0]} />
        <meshStandardMaterial color="#FFFFFF" map={pave} bumpMap={pave} bumpScale={0.5} roughness={0.45} />
      </mesh>
      <Box p={[0, SW / 2, 0.82]} s={[18, SW + 0.01, 0.16]} color="#6A6C72" rough={0.6} />
      {/* crosswalk + lane dashes */}
      {Array.from({length: 7}, (_, i) => (
        <Box key={i} p={[5.6, 0.004, 1.3 + i * 0.6]} s={[1.6, 0.004, 0.32]} color="#D8D6CC" rough={0.5} />
      ))}
      {[-5, -2.4, 0.2, 2.8].map((x) => (
        <Box key={x} p={[x, 0.004, 4.2]} s={[1.3, 0.004, 0.1]} color="#C8B860" rough={0.5} />
      ))}
      {/* puddles: near-mirror patches */}
      {[
        [-1.8, 1.6, 1.1, 0.5],
        [0.9, 2.3, 1.5, 0.6],
        [-3.6, 2.8, 0.9, 0.4],
        [0.4, -0.3, 0.7, 0.3],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, i === 3 ? SW + 0.003 : 0.003, z]} scale={[w, d, 1]}>
          <circleGeometry args={[0.5, 32]} />
          <meshStandardMaterial color="#0A0B10" roughness={0.14} metalness={0.5} />
        </mesh>
      ))}
      {/* manhole with steam */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.6, 0.005, 2.6]}>
        <circleGeometry args={[0.32, 28]} />
        <meshStandardMaterial color="#2A2B30" roughness={0.4} metalness={0.6} />
      </mesh>
      {steam.map((s, i) => (
        <Glow key={i} position={[s.x, s.y, 2.6]} size={s.s} color="#C8CCD8" opacity={s.o} />
      ))}

      {/* buildings + storefronts */}
      {BLDGS.map((b, i) => (
        <Building key={i} b={b} i={i} />
      ))}
      {/* side buildings that close the frame */}
      {[-7.8, 7.8].map((x) => (
        <mesh key={x} position={[x, 4, FZ - 0.1]}>
          <planeGeometry args={[5.2, 8]} />
          <meshStandardMaterial color="#1E2028" roughness={0.9} />
        </mesh>
      ))}
      {SHOPS.map((s) => (
        <Storefront key={s.kind} s={s} t={t} />
      ))}

      {/* street lamps: post, arm, head, beam, light pool */}
      {[-2.3, 3.0].map((x, i) => (
        <group key={x} position={[x, SW, 0.6]}>
          <Cyl p={[0, 0.2, 0]} rad={0.09} h={0.4} color="#18191D" rough={0.45} metal={0.5} />
          <Cyl p={[0, 1.75, 0]} rad={0.05} h={3.3} color="#18191D" rough={0.45} metal={0.5} />
          <Box p={[0, 3.35, -0.25]} s={[0.05, 0.05, 0.55]} color="#18191D" rough={0.45} metal={0.5} />
          <Box p={[0, 3.3, -0.5]} s={[0.26, 0.1, 0.34]} color="#22242A" rough={0.4} metal={0.4} />
          <Box p={[0, 3.24, -0.5]} s={[0.2, 0.02, 0.28]} color="#FFE0B0" emissive="#FFC48A" ei={6} />
          <LightShaft from={[0, 3.22, -0.5]} to={[0, -0.1, -0.35]} r0={0.12} r1={1.15} color="#FFB870" opacity={0.11} />
          <Glow position={[0, 3.18, -0.5]} size={1.6} color="#FFB870" opacity={0.6} />
          <pointLight color="#FFB870" intensity={i ? 7 : 9} distance={7} decay={1.4} position={[0, 3.05, -0.5]} />
        </group>
      ))}
      {cables.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color="#0C0C10" roughness={0.6} />
        </mesh>
      ))}

      {/* street life */}
      {/* hydrant */}
      <group position={[1.9, SW, 0.45]}>
        <Cyl p={[0, 0.28, 0]} rad={0.1} h={0.5} color="#C03A2A" rough={0.45} />
        <mesh position={[0, 0.56, 0]}>
          <sphereGeometry args={[0.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Mat color="#C03A2A" rough={0.45} />
        </mesh>
        <Cyl p={[0, 0.34, 0]} rad={0.04} h={0.3} r={[0, 0, Math.PI / 2]} color="#C03A2A" rough={0.45} />
      </group>
      {/* bins + bags */}
      <group position={[-4.9, SW, -1.6]}>
        <Box p={[0, 0.45, 0]} s={[0.7, 0.9, 0.55]} color="#2E4A3A" rough={0.6} />
        <Box p={[0, 0.92, 0]} s={[0.74, 0.06, 0.6]} color="#24382C" rough={0.6} />
        {[
          [0.55, 0.18, 0.15, 0.24],
          [0.85, 0.15, -0.05, 0.2],
          [0.62, 0.42, 0.1, 0.18],
        ].map(([x, y, z, rr2], k) => (
          <mesh key={k} position={[x, y, z]} scale={[1, 0.85, 1]}>
            <sphereGeometry args={[rr2, 14, 10]} />
            <meshStandardMaterial color="#0E0F12" roughness={0.18} metalness={0.1} />
          </mesh>
        ))}
      </group>
      {/* A-board menu outside the noodle bar */}
      <group position={[3.1, SW, -0.9]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.48, 0.06]} rotation={[-0.16, 0, 0]}>
          <boxGeometry args={[0.48, 0.82, 0.03]} />
          <meshStandardMaterial map={board} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.48, -0.06]} rotation={[0.16, 0, 0]}>
          <boxGeometry args={[0.48, 0.82, 0.03]} />
          <Mat color="#2A1E14" rough={0.7} />
        </mesh>
      </group>
      {/* bike rack with two bikes */}
      <group position={[-0.4, SW, 0.45]}>
        {[0, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.35, 0]}>
            <torusGeometry args={[0.32, 0.025, 8, 24, Math.PI]} />
            <Mat color="#8A8E96" rough={0.35} metal={0.7} />
          </mesh>
        ))}
        {[0.05, 0.6].map((x, k) => (
          <group key={x} position={[x, 0, 0.05]} rotation={[0, Math.PI / 2 + (k ? 0.12 : -0.08), 0]}>
            {[-0.42, 0.42].map((z) => (
              <mesh key={z} position={[z, 0.34, 0]}>
                <torusGeometry args={[0.32, 0.03, 8, 28]} />
                <Mat color="#111216" rough={0.5} />
              </mesh>
            ))}
            <Box p={[0, 0.55, 0]} s={[0.84, 0.035, 0.035]} r={[0, 0, -0.08]} color={k ? '#C8402A' : '#2A6AB8'} rough={0.35} metal={0.3} />
            <Box p={[-0.2, 0.45, 0]} s={[0.5, 0.035, 0.035]} r={[0, 0, 0.75]} color={k ? '#C8402A' : '#2A6AB8'} rough={0.35} metal={0.3} />
            <Box p={[-0.08, 0.72, 0]} s={[0.2, 0.05, 0.1]} color="#111" rough={0.6} />
            <Box p={[0.38, 0.8, 0]} s={[0.04, 0.04, 0.42]} color="#222" rough={0.4} metal={0.5} />
          </group>
        ))}
      </group>
      {/* bollards along the curb */}
      {[-5.5, -3.2, 4.6, 6.2].map((x) => (
        <Cyl key={x} p={[x, SW + 0.4, 0.62]} rad={0.07} h={0.8} color="#1C1D22" rough={0.4} metal={0.4} />
      ))}
      {/* traffic light at the corner (red) */}
      <group position={[6.6, SW, 0.7]}>
        <Cyl p={[0, 1.6, 0]} rad={0.05} h={3.2} color="#18191D" rough={0.45} metal={0.5} />
        <Box p={[0, 2.9, 0.1]} s={[0.24, 0.66, 0.2]} color="#1C1D20" rough={0.5} />
        <mesh position={[0, 3.1, 0.21]}>
          <circleGeometry args={[0.07, 20]} />
          <meshBasicMaterial color="#FF3020" toneMapped={false} />
        </mesh>
        <Glow position={[0, 3.1, 0.3]} size={0.9} color="#FF3020" opacity={0.5} />
      </group>

      {/* reflections on the wet ground: lamps, shops, lanterns, the OPEN neon */}
      <Streak x={-2.3} z={0.3} color="#FFB870" len={3.2} w={0.7} opacity={0.42} />
      <Streak x={3.0} z={0.3} color="#FFB870" len={3.0} w={0.7} opacity={0.36} />
      <Streak x={-3.9} z={-1.9} color="#BFD8FF" len={2.6} w={1.6} opacity={0.18} />
      <Streak x={-1.3} z={-1.9} color="#F4FFE0" len={2.6} w={1.6} opacity={0.2} />
      <Streak x={-0.75} z={-1.9} color={UDM.lime} len={1.6} w={0.4} opacity={0.4} />
      <Streak x={3.9} z={-1.9} color="#FFB060" len={2.6} w={1.6} opacity={0.24} />
      <Streak x={4.7} z={-1.4} color="#FF4A2A" len={1.8} w={0.35} opacity={0.35} />
      <Streak x={6.6} z={0.9} color="#FF3020" len={3.0} w={0.3} opacity={0.4} />

      {/* rain: two layers that scroll down */}
      <mesh position={[0, 2.2, 1.6]}>
        <planeGeometry args={[9, 5]} />
        <meshBasicMaterial map={rainA} transparent opacity={0.26} depthWrite={false} />
      </mesh>
      <mesh position={[0, 2.6, -1.0]}>
        <planeGeometry args={[14, 6]} />
        <meshBasicMaterial map={rainB} transparent opacity={0.3} depthWrite={false} />
      </mesh>

      {/* light: moonlit sky fill (cool) against warm practicals */}
      <hemisphereLight color="#5A66A8" groundColor="#1A1418" intensity={0.55} />
      <directionalLight color="#7A8AD8" intensity={0.6} position={[-3, 6, 4]} />
      <ambientLight color="#2A2E48" intensity={0.35} />
    </group>
  );
};

export {STREET};
