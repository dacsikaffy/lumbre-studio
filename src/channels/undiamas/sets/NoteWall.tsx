/**
 * «Day 47»: the wall above the apartment desk, one sticky note per day (`count` of 45), handwritten words from
 * `NOTE_WORDS` (the same notes as the 2D board). Drawn as one canvas once the marker font has loaded, lit by the room
 * (standard material) with a little emissive so it reads at night; `glow` adds a soft light in front of it (the turn).
 * Use with `<ApartmentSet stickyWall={false} />`.
 */
import React, {useEffect, useMemo, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {NOTE_WORDS} from '../ff/BeatsStory';
import {mulberry} from '../ff/kit';

const {fontFamily: MARKER, waitUntilDone} = loadMarker('normal', {subsets: ['latin']});
const COLS = ['#E9F06A', '#C6FF3D', '#FF9EB0', '#8FD8F2', '#FFD27A'];
/** Wall rect in the apartment (metres): centred over the desk, just in front of the back wall. */
export const NOTE_WALL = {x: 0.75, y: 1.55, z: -1.574, w: 1.36, h: 0.8};
const PX = 1000;

let fontReady: Promise<unknown> | null = null;

const W = PX;
const H = Math.round((PX * NOTE_WALL.h) / NOTE_WALL.w);
const drawWall = (c: HTMLCanvasElement, count: number) => {
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, W, H);
  const cols = 9;
  const rows = 5;
  const cw = W / cols;
  const ch = H / rows;
  const s = Math.min(cw, ch) * 0.8;
  for (let i = 0; i < Math.min(45, count); i++) {
    const r = mulberry(900 + i);
    const x = (i % cols) * cw + cw / 2 + (r() - 0.5) * 10;
    const y = Math.floor(i / cols) * ch + ch / 2 + (r() - 0.5) * 10;
    const rot = ((r() - 0.5) * 12 * Math.PI) / 180;
    const col = COLS[Math.floor(r() * COLS.length)];
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.shadowColor = 'rgba(0,0,0,0.45)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;
    g.fillStyle = col;
    g.fillRect(-s / 2, -s / 2, s, s);
    g.shadowColor = 'transparent';
    g.fillStyle = '#1A1A1A';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // wrap the words into up to three lines
    const words = NOTE_WORDS[i].split(' ');
    const lines: string[] = [];
    let cur = '';
    g.font = `${Math.round(s * 0.2)}px "${MARKER}"`;
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (g.measureText(test).width > s * 0.84 && cur) {
        lines.push(cur);
        cur = w;
      } else cur = test;
    }
    lines.push(cur);
    const lh = s * 0.22;
    lines.forEach((l, j) => g.fillText(l, 0, (j - (lines.length - 1) / 2) * lh));
    g.restore();
  }
};

/** `glow` may be a function of the shot's local time (s). */
export const NoteWall: React.FC<{count: number; glow?: number | ((t: number) => number)}> = ({count, glow: glowIn = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const glow = typeof glowIn === 'function' ? glowIn(frame / fps) : glowIn;
  const advance = useThree((st) => st.advance);
  // the mesh exists from the first frame (a fresh page renders one frame: a mesh mounted later misses it); the notes
  // are drawn at once and redrawn when the marker font has loaded, then the frame is released
  const [canvas] = useState(() => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  });
  const tex = useMemo(() => {
    drawWall(canvas, count);
    const tx = new THREE.CanvasTexture(canvas);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 8;
    return tx;
  }, [canvas, count]);
  useEffect(() => {
    const h = delayRender('note wall font');
    let done = false;
    const finish = () => {
      if (!done) continueRender(h);
      done = true;
    };
    fontReady ??= waitUntilDone().then(() => document.fonts.load(`40px "${MARKER}"`));
    fontReady.then(() => {
      if (done) return;
      drawWall(canvas, count);
      tex.needsUpdate = true;
      advance(performance.now());
      requestAnimationFrame(() => requestAnimationFrame(finish));
    });
    return finish;
  }, [canvas, count, tex, advance]);
  return (
    <group>
      <mesh position={[NOTE_WALL.x, NOTE_WALL.y, NOTE_WALL.z]}>
        <planeGeometry args={[NOTE_WALL.w, NOTE_WALL.h]} />
        <meshStandardMaterial map={tex} transparent roughness={0.92} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.12 + 0.1 * glow} />
      </mesh>
      {glow > 0 && <pointLight color="#FFF1C8" intensity={0.9 * glow} distance={1.6} decay={1.6} position={[NOTE_WALL.x, NOTE_WALL.y - 0.05, NOTE_WALL.z + 0.55]} />}
    </group>
  );
};
