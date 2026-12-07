/**
 * FIRST FRAME set: THE STUDIO, HERO VERSION (Dec 2026, visual upgrade look-dev; variant `hero` of `udm-studio`).
 * Same room and anchors as `Studio.tsx` (STUDIO.front / chair / window / monitors / neon), so every studio shot
 * works in both. Rebuilt to the polish level of the user's references: full, lit and readable wherever you look.
 *   · a steel-framed city window behind the desk with real depth: two near towers and a far skyline (parallax when
 *     the camera moves), rain on the glass and outside, blinking aviation lights;
 *   · a loaded creator desk: oak top with bevels, two monitors on an arm (a generic AI chat and an edit timeline,
 *     no product UI), laptop with a retention graph, keyboard, mic on a boom with a pop filter, headphones on a
 *     stand, articulated lamp, steaming mug, plant, notebooks, sticky notes with words, cables;
 *   · the room: oak plank floor, patterned rug, plaster walls, wood slat wall with the lime "+1" neon, a stocked
 *     bookcase with shelf LEDs, a monstera, a story pinboard (thumbnails, cards, red string), acoustic panels,
 *     side window with blinds, ring light, softbox, pendant lamp, dust in the air.
 * Built for the film look (`ff/film.ts` → 'udm-studio-hero'): standard materials, practical lights, soft area light
 * from the screens and the window.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, LightShaft, type V3} from '../../../world3d/core';
import {UDM} from '../characters/VinylPerson';
import {canvasTex, rainTex, rng, rr} from './tex';
import {AreaLight, Box, Cyl, Mat, RBox, SpotAt, Tube, usePbr} from './kit';
import {STUDIO} from './Studio';

const FONT = (w: number, px: number) => `${w} ${px}px "Inter Tight", "Arial", sans-serif`;
const MONO = (px: number) => `600 ${px}px "JetBrains Mono", "Courier New", monospace`;
const HAND = (px: number) => `700 ${px}px "Permanent Marker", "Comic Sans MS", "Marker Felt", cursive`;

/* window opening in the back wall (z = −2.6) */
const WIN = {x0: -2.0, x1: 1.2, y0: 0.85, y1: 2.75};
const WZ = -2.6;

/* ───────── textures ───────── */
const plankTex = () =>
  canvasTex(
    1024,
    1024,
    (g) => {
      const r = rng(41);
      const N = 7;
      const bw = 1024 / N;
      for (let i = 0; i < N; i++) {
        let y = -r() * 600;
        while (y < 1024) {
          const len = 320 + r() * 420;
          const k = 0.78 + r() * 0.32;
          const base = [118 * k, 82 * k, 56 * k];
          g.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`;
          g.fillRect(i * bw, y, bw, len);
          // grain: long wavy darker lines
          for (let l = 0; l < 16; l++) {
            const x0 = i * bw + 4 + r() * (bw - 8);
            g.strokeStyle = `rgba(40,24,14,${0.08 + r() * 0.16})`;
            g.lineWidth = 0.8 + r() * 1.6;
            g.beginPath();
            g.moveTo(x0, y);
            for (let s = 0; s <= len; s += 24) g.lineTo(x0 + Math.sin((s + l * 40) * 0.012) * (2 + r() * 2), y + s);
            g.stroke();
          }
          // a knot now and then
          if (r() < 0.35) {
            const kx = i * bw + 10 + r() * (bw - 20);
            const ky = y + 30 + r() * (len - 60);
            g.fillStyle = 'rgba(50,28,16,0.5)';
            g.beginPath();
            g.ellipse(kx, ky, 4 + r() * 4, 9 + r() * 8, 0, 0, Math.PI * 2);
            g.fill();
          }
          // end joint
          g.fillStyle = 'rgba(16,10,6,0.85)';
          g.fillRect(i * bw, y + len - 2, bw, 3);
          y += len;
        }
        // long seam between boards
        g.fillStyle = 'rgba(14,8,5,0.9)';
        g.fillRect(i * bw - 1.5, 0, 3, 1024);
      }
    },
    [4, 3],
  );

const plasterTex = (seed: number) =>
  canvasTex(
    512,
    512,
    (g) => {
      const r = rng(seed);
      g.fillStyle = '#E6E6E6';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) {
        const v = 200 + r() * 55;
        g.fillStyle = `rgba(${v | 0},${v | 0},${v | 0},0.35)`;
        g.beginPath();
        g.arc(r() * 512, r() * 512, 4 + r() * 26, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`;
        g.fillRect(r() * 512, r() * 512, 1.5, 1.5);
      }
    },
    [3, 2],
  );

const rugTex = () =>
  canvasTex(
    1024,
    768,
    (g) => {
      const r = rng(9);
      g.fillStyle = '#1E3A3E';
      g.fillRect(0, 0, 1024, 768);
      // berber knots
      for (let i = 0; i < 26000; i++) {
        const v = r();
        g.fillStyle = v < 0.5 ? 'rgba(10,24,26,0.35)' : 'rgba(80,120,118,0.18)';
        g.fillRect(r() * 1024, r() * 768, 2, 2);
      }
      // rust border + cream diamond lattice
      g.strokeStyle = '#B4552E';
      g.lineWidth = 26;
      g.strokeRect(40, 40, 944, 688);
      g.strokeStyle = '#E8DCC2';
      g.lineWidth = 5;
      g.strokeRect(70, 70, 884, 628);
      g.save();
      g.beginPath();
      g.rect(80, 80, 864, 608);
      g.clip();
      g.lineWidth = 4;
      for (let k = -800; k < 1800; k += 96) {
        g.beginPath();
        g.moveTo(k, 80);
        g.lineTo(k + 608, 688);
        g.stroke();
        g.beginPath();
        g.moveTo(k, 688);
        g.lineTo(k + 608, 80);
        g.stroke();
      }
      g.fillStyle = '#B4552E';
      for (let y = 80 + 48; y < 688; y += 96)
        for (let x = 80 + ((y / 96) % 2 ? 0 : 48); x < 944; x += 96) {
          g.beginPath();
          g.moveTo(x, y - 9);
          g.lineTo(x + 9, y);
          g.lineTo(x, y + 9);
          g.lineTo(x - 9, y);
          g.fill();
        }
      g.restore();
    },
  );

/** Far skyline (outside the big window): layered towers, lit floors, a warm glow on the horizon. */
const skylineTex = () =>
  canvasTex(2048, 1024, (g) => {
    const r = rng(23);
    const sky = g.createLinearGradient(0, 0, 0, 1024);
    sky.addColorStop(0, '#060818');
    sky.addColorStop(0.55, '#141838');
    sky.addColorStop(0.85, '#3A2A58');
    sky.addColorStop(1, '#6A3A5A');
    g.fillStyle = sky;
    g.fillRect(0, 0, 2048, 1024);
    // low cloud glow
    for (let i = 0; i < 12; i++) {
      const cg = g.createRadialGradient(r() * 2048, 380 + r() * 260, 10, r() * 2048, 420 + r() * 200, 260 + r() * 200);
      cg.addColorStop(0, 'rgba(120,80,140,0.18)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cg;
      g.fillRect(0, 0, 2048, 1024);
    }
    const layers = [
      {n: 40, minH: 140, maxH: 340, c: [30, 30, 62], lit: 0.12},
      {n: 26, minH: 220, maxH: 520, c: [20, 20, 44], lit: 0.2},
      {n: 14, minH: 320, maxH: 700, c: [12, 12, 28], lit: 0.28},
    ];
    for (const L of layers) {
      for (let i = 0; i < L.n; i++) {
        const w = 2048 / L.n + r() * 60;
        const x = (i * 2048) / L.n - 20 + r() * 20;
        const h = L.minH + r() * (L.maxH - L.minH);
        const top = 1024 - h;
        g.fillStyle = `rgb(${L.c[0]},${L.c[1]},${L.c[2]})`;
        g.fillRect(x, top, w, h);
        if (r() < 0.3) g.fillRect(x + w / 2 - 2, top - 40, 4, 40);
        // stepped crowns
        if (r() < 0.4) g.fillRect(x + w * 0.2, top - 18, w * 0.6, 18);
        for (let yy = top + 10; yy < 1018; yy += 11)
          for (let xx = x + 5; xx < x + w - 5; xx += 9)
            if (r() < L.lit) {
              g.fillStyle = r() < 0.2 ? 'rgba(168,216,255,0.9)' : 'rgba(255,214,150,0.9)';
              g.fillRect(xx, yy, 4.5, 6);
            }
      }
    }
    const hz = g.createLinearGradient(0, 800, 0, 1024);
    hz.addColorStop(0, 'rgba(255,160,110,0)');
    hz.addColorStop(1, 'rgba(255,160,110,0.3)');
    g.fillStyle = hz;
    g.fillRect(0, 800, 2048, 224);
  });

/** A nearby tower's facade: window grid, some lit (curtains, a lamp, a TV's blue). */
const towerTex = (seed: number, tint: string) =>
  canvasTex(512, 1024, (g) => {
    const r = rng(seed);
    g.fillStyle = tint;
    g.fillRect(0, 0, 512, 1024);
    // floors of small windows, lit in clusters (whole apartments on, not random pixels)
    for (let y = 14, row = 0; y < 1010; y += 26, row++)
      for (let x = 10, col = 0; x < 500; x += 30, col++) {
        const apt = Math.sin(row * 3.1 + Math.floor(col / 3) * 7.7 + seed) * 0.5 + 0.5;
        const lit = apt > 0.72 && r() < 0.85;
        if (lit) {
          const warm = (row + Math.floor(col / 3)) % 5 !== 0;
          const grd = g.createLinearGradient(x, y, x, y + 16);
          grd.addColorStop(0, warm ? '#FFDCA8' : '#A8CCFF');
          grd.addColorStop(1, warm ? '#C8823E' : '#4A6AAA');
          g.fillStyle = grd;
          g.fillRect(x, y, 20, 16);
          if (r() < 0.4) {
            g.fillStyle = 'rgba(70,36,30,0.6)';
            g.fillRect(x + (r() < 0.5 ? 0 : 12), y, 8, 16);
          }
        } else {
          g.fillStyle = '#1C2036';
          g.fillRect(x, y, 20, 16);
          g.fillStyle = 'rgba(110,130,200,0.12)';
          g.fillRect(x + 2, y + 2, 7, 9);
        }
      }
    g.fillStyle = 'rgba(0,0,0,0.35)';
    for (let y = 8; y < 1024; y += 26) g.fillRect(0, y, 512, 3);
    for (let x = 0; x < 512; x += 90) g.fillRect(x, 0, 4, 1024);
  });

const chatTex = () =>
  canvasTex(768, 440, (g) => {
    g.fillStyle = '#16181D';
    g.fillRect(0, 0, 768, 440);
    g.fillStyle = '#1E2127';
    g.fillRect(0, 0, 150, 440);
    g.fillStyle = '#E8EAEE';
    g.font = FONT(800, 18);
    g.fillText('Chats', 18, 34);
    const items = ['Hook ideas', 'Script v3', 'Loop ending', 'Thumbnail text', 'Retention notes', 'Day 31 plan'];
    g.font = FONT(500, 14);
    items.forEach((s, i) => {
      g.fillStyle = i === 1 ? '#2C3038' : 'transparent';
      if (i === 1) rr(g, 8, 52 + i * 34, 134, 28, 6);
      g.fillStyle = i === 1 ? '#FFFFFF' : '#8A90A0';
      g.fillText(s, 18, 71 + i * 34);
    });
    // the user's message (right) and the answer
    g.fillStyle = '#2E333C';
    rr(g, 400, 26, 340, 50, 14);
    g.fillStyle = '#F2F3F5';
    g.font = FONT(600, 16);
    g.fillText('Make my first second impossible', 416, 47);
    g.fillText('to scroll past.', 416, 67);
    g.fillStyle = '#E8EAEE';
    g.font = FONT(700, 17);
    g.fillText('Three openings, strongest first:', 176, 112);
    g.font = FONT(500, 15);
    const lines = ['1. Start mid-action. No intro, no "hey guys".', '2. Show the result, then rewind to day one.', '3. Ask the question your viewer is already', '    asking, in six words or fewer.'];
    lines.forEach((s, i) => {
      g.fillStyle = '#C9CCD3';
      g.fillText(s, 176, 146 + i * 28);
    });
    g.fillStyle = UDM.lime;
    g.font = FONT(700, 15);
    g.fillText('Cut everything before the hook.', 176, 272);
    g.fillStyle = '#C9CCD3';
    g.font = FONT(500, 15);
    g.fillText('Want me to rewrite yours with each one?', 176, 300);
    g.fillStyle = '#23262D';
    rr(g, 176, 378, 566, 42, 21);
    g.fillStyle = '#6A7080';
    g.font = FONT(500, 15);
    g.fillText('Reply…', 198, 404);
    g.fillStyle = UDM.lime;
    g.beginPath();
    g.arc(718, 399, 13, 0, Math.PI * 2);
    g.fill();
  });

const editTex = () =>
  canvasTex(768, 440, (g) => {
    g.fillStyle = '#121418';
    g.fillRect(0, 0, 768, 440);
    // bins
    g.fillStyle = '#1A1D22';
    g.fillRect(8, 8, 230, 230);
    const thumbs = ['#3A4A80', '#E08A5A', '#2A6A5A', '#8A3A5A', '#C6A23A', '#4A5A6A'];
    thumbs.forEach((c, i) => {
      g.fillStyle = c;
      rr(g, 18 + (i % 3) * 72, 20 + Math.floor(i / 3) * 70, 64, 56, 4);
    });
    g.fillStyle = '#8A90A0';
    g.font = MONO(11);
    g.fillText('SHOT_A  SHOT_B  SHOT_C', 18, 176);
    g.fillText('VO_take3.wav', 18, 196);
    // viewer: a vertical frame
    g.fillStyle = '#08090B';
    g.fillRect(250, 8, 510, 230);
    const grd = g.createLinearGradient(0, 14, 0, 232);
    grd.addColorStop(0, '#2A3A78');
    grd.addColorStop(1, '#E0805A');
    g.fillStyle = grd;
    g.fillRect(445, 14, 120, 218);
    g.fillStyle = '#FFFFFF';
    g.font = FONT(900, 22);
    g.textAlign = 'center';
    g.fillText('DAY 1', 505, 190);
    g.textAlign = 'left';
    g.fillStyle = UDM.lime;
    rr(g, 470, 200, 70, 6, 3);
    // tracks
    const tracks = [
      {y: 262, c: '#6A7BD8', clips: [[10, 120], [134, 90], [228, 170], [402, 140], [546, 210]]},
      {y: 296, c: '#D86A9A', clips: [[40, 70], [180, 50], [320, 110], [600, 90]]},
      {y: 330, c: '#E0A43A', clips: [[70, 26], [250, 22], [420, 30], [640, 24]]},
    ];
    for (const t of tracks) {
      for (const [x, w] of t.clips) {
        g.fillStyle = t.c;
        rr(g, x, t.y, w - 4, 26, 4);
        g.fillStyle = 'rgba(0,0,0,0.25)';
        g.fillRect(x + 4, t.y + 4, Math.min(30, w - 12), 18);
      }
    }
    // the voice: a waveform
    g.fillStyle = '#2A3A2A';
    rr(g, 10, 366, 748, 60, 4);
    const r = rng(77);
    g.fillStyle = UDM.lime;
    for (let x = 14; x < 754; x += 3) {
      const a = (Math.sin(x * 0.05) * 0.5 + 0.6) * (0.3 + r() * 0.7) * 24;
      g.fillRect(x, 396 - a, 2, a * 2);
    }
  });

const retentionTex = () =>
  canvasTex(512, 320, (g) => {
    g.fillStyle = '#F4F4F2';
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#1A1C20';
    g.font = FONT(800, 20);
    g.fillText('Audience retention', 24, 38);
    g.fillStyle = '#7A7E88';
    g.font = FONT(500, 13);
    g.fillText('Stayed to watch   72%', 24, 60);
    g.strokeStyle = '#D8D8D4';
    g.lineWidth = 1;
    for (let y = 90; y <= 290; y += 50) {
      g.beginPath();
      g.moveTo(24, y);
      g.lineTo(490, y);
      g.stroke();
    }
    const pts: [number, number][] = [[24, 92], [44, 150], [70, 168], [120, 176], [180, 182], [240, 186], [300, 196], [360, 200], [420, 214], [490, 236]];
    g.fillStyle = 'rgba(74,120,255,0.14)';
    g.beginPath();
    g.moveTo(24, 290);
    pts.forEach(([x, y]) => g.lineTo(x, y));
    g.lineTo(490, 290);
    g.fill();
    g.strokeStyle = '#3A64F0';
    g.lineWidth = 4;
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.fillStyle = '#E0402A';
    g.beginPath();
    g.arc(44, 150, 6, 0, Math.PI * 2);
    g.fill();
    g.font = FONT(700, 13);
    g.fillText('← the first second', 56, 140);
  });

const keyboardTex = () =>
  canvasTex(512, 160, (g) => {
    g.fillStyle = '#1A1B1F';
    g.fillRect(0, 0, 512, 160);
    const rows = [15, 14, 13, 12];
    rows.forEach((n, ri) => {
      const kw = (492 - (15 - n) * 14) / n;
      for (let i = 0; i < n; i++) {
        g.fillStyle = ri === 0 && i === 0 ? UDM.lime : (ri + i) % 7 === 0 ? '#3A3D45' : '#2A2C32';
        rr(g, 10 + ((15 - n) * 14) / 2 + i * kw, 8 + ri * 30, kw - 4, 26, 4);
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.fillRect(12 + ((15 - n) * 14) / 2 + i * kw, 10 + ri * 30, kw - 8, 3);
      }
    });
    g.fillStyle = '#2A2C32';
    rr(g, 130, 128, 250, 26, 4);
  });

const corkTex = () =>
  canvasTex(1024, 700, (g) => {
    const r = rng(61);
    g.fillStyle = '#A4784E';
    g.fillRect(0, 0, 1024, 700);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(90,56,30,0.4)' : 'rgba(200,160,110,0.3)';
      g.fillRect(r() * 1024, r() * 700, 2 + r() * 2, 2 + r() * 2);
    }
    type Card = {x: number; y: number; w: number; h: number; rot: number; draw: (g: CanvasRenderingContext2D) => void};
    const thumb = (bg: string, text: string, ink = '#FFFFFF') => (c: CanvasRenderingContext2D) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 200, 112);
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.beginPath();
      c.arc(150, 70, 34, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = ink;
      c.font = FONT(900, 34);
      c.fillText(text, 12, 46);
    };
    const card = (title: string, lines: number, ink = '#1A1C20') => (c: CanvasRenderingContext2D) => {
      c.fillStyle = '#F6F2E6';
      c.fillRect(0, 0, 170, 120);
      c.strokeStyle = 'rgba(80,120,200,0.35)';
      c.lineWidth = 1;
      for (let y = 34; y < 120; y += 14) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(170, y);
        c.stroke();
      }
      c.fillStyle = ink;
      c.font = HAND(22);
      c.fillText(title, 12, 26);
      c.strokeStyle = 'rgba(30,30,40,0.7)';
      c.lineWidth = 2;
      for (let i = 0; i < lines; i++) {
        c.beginPath();
        c.moveTo(12, 46 + i * 14);
        c.lineTo(60 + ((i * 53) % 90), 46 + i * 14);
        c.stroke();
      }
    };
    const cards: Card[] = [
      {x: 60, y: 60, w: 200, h: 112, rot: -0.05, draw: thumb('#E0402A', 'DAY 1')},
      {x: 330, y: 40, w: 200, h: 112, rot: 0.04, draw: thumb('#1E2230', '0 → 100K', UDM.lime)},
      {x: 620, y: 70, w: 200, h: 112, rot: -0.03, draw: thumb('#F2C84A', 'HOOK?', '#1A1C20')},
      {x: 90, y: 300, w: 170, h: 120, rot: 0.06, draw: card('HOOK', 4)},
      {x: 330, y: 280, w: 170, h: 120, rot: -0.04, draw: card('OPEN LOOP', 3)},
      {x: 560, y: 310, w: 170, h: 120, rot: 0.03, draw: card('TWIST', 4, '#B02A1A')},
      {x: 800, y: 270, w: 170, h: 120, rot: -0.06, draw: card('LOOP END', 3)},
      {x: 210, y: 510, w: 200, h: 112, rot: 0.03, draw: thumb('#3A64F0', 'THE LOOP')},
      {x: 520, y: 520, w: 170, h: 120, rot: -0.02, draw: card('CUT INTRO', 2)},
      {x: 790, y: 500, w: 150, h: 150, rot: 0.05, draw: (c) => { c.fillStyle = '#F2E14E'; c.fillRect(0, 0, 150, 150); c.fillStyle = '#1A1C20'; c.font = HAND(26); c.fillText('POST', 18, 60); c.fillText('DAILY', 18, 100); }},
    ];
    const pins: [number, number][] = [];
    for (const k of cards) {
      g.save();
      g.translate(k.x + k.w / 2, k.y + k.h / 2);
      g.rotate(k.rot);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(-k.w / 2 + 5, -k.h / 2 + 7, k.w, k.h);
      g.translate(-k.w / 2, -k.h / 2);
      k.draw(g);
      g.restore();
      pins.push([k.x + k.w / 2, k.y + 10]);
    }
    // red string through the story cards
    g.strokeStyle = '#C0201A';
    g.lineWidth = 3;
    g.beginPath();
    [3, 4, 5, 6].forEach((i, j) => (j ? g.lineTo(...pins[i]) : g.moveTo(...pins[i])));
    g.stroke();
    g.beginPath();
    g.moveTo(...pins[0]);
    g.lineTo(...pins[3]);
    g.moveTo(...pins[6]);
    g.lineTo(...pins[2]);
    g.stroke();
    for (const [x, y] of pins) {
      g.fillStyle = '#D8281E';
      g.beginPath();
      g.arc(x, y, 8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.beginPath();
      g.arc(x - 2.5, y - 2.5, 2.5, 0, Math.PI * 2);
      g.fill();
    }
  });

const stickyTex = (text: string, bg: string) =>
  canvasTex(128, 128, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.fillRect(0, 0, 128, 18);
    g.fillStyle = '#1A1C20';
    g.font = HAND(text.length > 8 ? 20 : 24);
    g.textAlign = 'center';
    text.split('\n').forEach((s, i, a) => g.fillText(s, 64, 70 + (i - (a.length - 1) / 2) * 28));
  });

const leafTex = () =>
  canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const grd = g.createLinearGradient(0, 0, 256, 256);
    grd.addColorStop(0, '#3E8A4E');
    grd.addColorStop(1, '#1E5A34');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(128, 250);
    g.bezierCurveTo(10, 210, 0, 60, 128, 8);
    g.bezierCurveTo(256, 60, 246, 210, 128, 250);
    g.fill();
    // monstera splits
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = 9;
    for (const sd of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const y = 60 + i * 44;
        g.beginPath();
        g.moveTo(128 + sd * (130 - Math.abs(150 - y) * 0.2), y + 20);
        g.lineTo(128 + sd * 40, y);
        g.stroke();
      }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(180,230,170,0.5)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(128, 248);
    g.lineTo(128, 20);
    g.stroke();
  });

const spineTex = () =>
  canvasTex(512, 64, (g) => {
    const r = rng(5);
    const cols = ['#1C2230', '#6A2A2A', '#2A2D33', '#D9A93A', '#ECE6D6', '#2A4A3A', '#3A3E6A', '#B4552E', '#E8DCC2', '#151619'];
    let x = 0;
    while (x < 512) {
      const w = 10 + r() * 20;
      g.fillStyle = cols[(r() * cols.length) | 0];
      g.fillRect(x, 0, w, 64);
      g.fillStyle = 'rgba(255,255,255,0.25)';
      g.fillRect(x + 2, 10 + r() * 6, w - 4, 3);
      g.fillRect(x + 2, 44 + r() * 6, w - 4, 2);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x + w - 1.5, 0, 1.5, 64);
      x += w;
    }
  });

const neonPoster = () =>
  canvasTex(256, 360, (g) => {
    g.fillStyle = '#E8DCC2';
    g.fillRect(0, 0, 256, 360);
    g.fillStyle = '#1A1C20';
    g.font = FONT(900, 46);
    g.fillText('ONE', 22, 74);
    g.fillText('MORE', 22, 122);
    g.fillText('DAY.', 22, 170);
    g.fillStyle = '#B4552E';
    g.fillRect(22, 196, 120, 8);
    g.fillStyle = '#1A1C20';
    g.font = FONT(600, 14);
    g.fillText('post it anyway.', 22, 236);
    g.beginPath();
    g.arc(190, 300, 40, 0, Math.PI * 2);
    g.fillStyle = '#B4552E';
    g.fill();
  });

/* ───────── pieces ───────── */

/** The lime "+1" neon: emissive tubes on a dark acrylic plate, with its own light. */
const Neon: React.FC<{position: V3; on: number}> = ({position, on}) => {
  const tube = (from: [number, number], to: [number, number], k: string) => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.hypot(dx, dy);
    return (
      <mesh key={k} position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0.03]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
        <capsuleGeometry args={[0.02, len, 6, 12]} />
        <meshStandardMaterial color="#C6FF3D" emissive="#D8FF7A" emissiveIntensity={on > 0.5 ? 3.2 : 0.15} roughness={0.3} toneMapped={false} />
      </mesh>
    );
  };
  return (
    <group position={position}>
      <RBox p={[0, 0, 0]} s={[0.8, 0.56, 0.02]} radius={0.008} color="#0C0D10" rough={0.12} />
      {[[-0.36, 0.24], [0.36, 0.24], [-0.36, -0.24], [0.36, -0.24]].map(([x, y], i) => (
        <Cyl key={i} p={[x, y, 0.02]} rad={0.012} h={0.04} r={[Math.PI / 2, 0, 0]} color="#B8B8B8" rough={0.3} metal={0.9} />
      ))}
      {tube([-0.28, 0], [-0.06, 0], 'h')}
      {tube([-0.17, -0.11], [-0.17, 0.11], 'v')}
      {tube([0.12, 0.13], [0.2, 0.19], 'f')}
      {tube([0.2, 0.19], [0.2, -0.19], 'o')}
      {tube([0.12, -0.19], [0.28, -0.19], 'b')}
      {on > 0.01 && (
        <>
          <Glow position={[-0.02, 0, 0.06]} size={1.7} color={UDM.lime} opacity={0.4 * on} />
          <pointLight color={UDM.lime} intensity={2.6 * on} distance={3.5} decay={2} position={[0, 0, 0.35]} />
        </>
      )}
    </group>
  );
};

/** Monitor with a thin bezel, a glossy emissive screen and a back. */
const Monitor: React.FC<{p: V3; ry: number; tex: THREE.Texture; w?: number; h?: number; glow: number}> = ({p, ry, tex, w = 0.64, h = 0.37, glow}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <RBox p={[0, 0, 0]} s={[w + 0.02, h + 0.02, 0.022]} radius={0.008} color="#0B0C0F" rough={0.35} />
    <RBox p={[0, 0, -0.03]} s={[w * 0.6, h * 0.6, 0.04]} radius={0.015} color="#1A1B20" rough={0.5} />
    <mesh position={[0, 0, 0.0115]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color="#000000" emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={glow} roughness={0.22} />
    </mesh>
  </group>
);

const Monstera: React.FC<{p: V3; t: number; scale?: number}> = ({p, t, scale = 1}) => {
  const leaf = useMemo(() => leafTex(), []);
  const leaves = useMemo(() => {
    const r = rng(17);
    return Array.from({length: 11}, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + r() * 0.4;
      const h = 0.55 + r() * 0.75;
      const out = 0.18 + r() * 0.32;
      return {a, h, out, s: 0.32 + r() * 0.16, tilt: 0.5 + r() * 0.6, ph: r() * 6};
    });
  }, []);
  return (
    <group position={p} scale={scale}>
      <Cyl p={[0, 0.2, 0]} rad={0.2} rad2={0.16} h={0.4} seg={28} color="#D8D2C6" rough={0.55} />
      <Cyl p={[0, 0.395, 0]} rad={0.185} h={0.012} seg={28} color="#2A1E16" rough={1} />
      {leaves.map((l, i) => {
        const sway = Math.sin(t * 0.7 + l.ph) * 0.03;
        const tip: V3 = [Math.sin(l.a) * l.out, 0.4 + l.h, Math.cos(l.a) * l.out];
        return (
          <group key={i}>
            <Tube pts={[[0, 0.4, 0], [tip[0] * 0.4, 0.4 + l.h * 0.6, tip[2] * 0.4], tip]} rad={0.007} color="#2E6A3A" rough={0.7} />
            <mesh position={tip} rotation={[l.tilt * Math.cos(l.a) + sway, l.a, -l.tilt * Math.sin(l.a) * 0.3]} scale={[l.s, l.s, l.s]}>
              <planeGeometry args={[1, 1]} />
              <meshStandardMaterial map={leaf} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.55} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Books on a shelf (x from x0 to x1), seeded; some leaning, a few stacked flat. */
const Books: React.FC<{x0: number; x1: number; y: number; seed: number; depth?: number}> = ({x0, x1, y, seed, depth = 0.2}) => {
  const books = useMemo(() => {
    const r = rng(seed);
    const cols = ['#1C2230', '#6A2A2A', '#2A2D33', '#D9A93A', '#ECE6D6', '#2A4A3A', '#3A3E6A', '#B4552E', '#E8DCC2', '#151619', '#5A6A7A'];
    const out: {x: number; w: number; h: number; c: string; lean: number; flat?: boolean}[] = [];
    let x = x0;
    while (x < x1 - 0.03) {
      if (r() < 0.12 && x < x1 - 0.2) {
        // a flat stack
        for (let k = 0; k < 3; k++) out.push({x: x + 0.09, w: 0.17 - k * 0.01, h: 0.03, c: cols[(r() * cols.length) | 0], lean: 0, flat: true});
        x += 0.2;
        continue;
      }
      const w = 0.022 + r() * 0.03;
      out.push({x: x + w / 2, w, h: 0.17 + r() * 0.12, c: cols[(r() * cols.length) | 0], lean: r() < 0.08 ? 0.22 : 0});
      x += w + 0.002;
    }
    return out;
  }, [x0, x1, seed]);
  let stack = 0;
  return (
    <>
      {books.map((b, i) => {
        if (b.flat) {
          const yy = y + 0.015 + (stack++ % 3) * 0.03;
          return <RBox key={i} p={[b.x, yy, 0]} s={[b.w, 0.028, depth * 0.9]} radius={0.004} color={b.c} rough={0.75} />;
        }
        return <RBox key={i} p={[b.x + b.lean * 0.3 * b.h, y + b.h / 2, 0]} s={[b.w, b.h, depth]} r={[0, 0, -b.lean]} radius={0.004} color={b.c} rough={0.7} />;
      })}
    </>
  );
};

/* ───────── the set ───────── */
export const StudioHeroSet: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const T = useMemo(
    () => ({
      plank: plankTex(),
      plaster: plasterTex(3),
      rug: rugTex(),
      sky: skylineTex(),
      towerA: (() => {
        const x = towerTex(5, '#141626');
        x.wrapS = x.wrapT = THREE.RepeatWrapping;
        x.repeat.set(1.4, 4);
        return x;
      })(),
      towerB: (() => {
        const x = towerTex(8, '#1A1A2C');
        x.wrapS = x.wrapT = THREE.RepeatWrapping;
        x.repeat.set(2.2, 5);
        return x;
      })(),
      towerSide: towerTex(12, '#1A1A2C'),
      chat: chatTex(),
      edit: editTex(),
      retention: retentionTex(),
      keys: keyboardTex(),
      cork: corkTex(),
      spines: spineTex(),
      poster: neonPoster(),
      notes: [stickyTex('HOOK\n< 1s', '#F2E14E'), stickyTex('NO\nINTRO', '#C6FF3D'), stickyTex('LOOP\nIT', '#FF8FA8')],
      rainIn: (() => {
        const x = rainTex(7, 140);
        x.repeat.set(3, 1.5);
        return x;
      })(),
      rainOut: (() => {
        const x = rainTex(13, 120);
        x.repeat.set(4, 2);
        return x;
      })(),
      rainSide: rainTex(21, 90),
    }),
    [],
  );
  // scanned CC0 surfaces (Poly Haven)
  const floorP = usePbr('laminate_floor_02', [4, 4]);
  const wallP = usePbr('plastered_wall_04', [3, 1.5]);
  const woodP = usePbr('dark_wood', [1, 0.5]);
  const slatP = usePbr('dark_wood', [0.08, 1.6], Math.PI / 2);
  const shelfP = usePbr('dark_wood', [0.4, 0.4]);
  T.rainIn.offset.set(0, (t * 0.25) % 1);
  T.rainOut.offset.set(0, (t * 1.6) % 1);
  T.rainSide.offset.set(0, (t * 0.3) % 1);

  // the neon buzzes once every 7 s
  const flick = t % 7 < 0.16 ? (Math.sin(t * 95) > 0 ? 1 : 0.25) : 1;
  const screen = 1.15 + 0.03 * Math.sin(t * 1.7);
  const blink = (k: number) => (Math.sin(t * 2.6 + k) > 0.6 ? 1 : 0.15);
  const D = STUDIO.monitors; // [0, 1.25, -2.05]
  const deskZ = -2.05;
  const deskY = 0.74;

  // dust in the air (drifting slowly, lit by the screens and the window)
  const dust = useMemo(() => {
    const r = rng(91);
    const n = 160;
    const base = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      base[i * 3] = -1.8 + r() * 3.2;
      base[i * 3 + 1] = 0.5 + r() * 2.2;
      base[i * 3 + 2] = -2.4 + r() * 2.3;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3));
    const dot = canvasTex(32, 32, (g) => {
      const rg = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 32, 32);
    });
    return {base, geo, dot, n};
  }, []);
  {
    const a = dust.geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < dust.n; i++) {
      const ph = i * 1.37;
      a.array[i * 3] = dust.base[i * 3] + Math.sin(t * 0.21 + ph) * 0.12;
      a.array[i * 3 + 1] = dust.base[i * 3 + 1] + Math.sin(t * 0.17 + ph * 1.3) * 0.08 - ((t * 0.02 + ph) % 0.3);
      a.array[i * 3 + 2] = dust.base[i * 3 + 2] + Math.cos(t * 0.19 + ph) * 0.1;
    }
    a.needsUpdate = true;
  }

  const wallW = (x0: number, x1: number, y0: number, y1: number, k: string) => (
    <mesh key={k} position={[(x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.08]}>
      <boxGeometry args={[x1 - x0, y1 - y0, 0.16]} />
      <Mat color="#4A5060" map={T.plaster} bump={T.plaster} bumpScale={0.4} pbr={wallP} rough={1} />
    </mesh>
  );

  const winW = WIN.x1 - WIN.x0;
  const winH = WIN.y1 - WIN.y0;
  const winCx = (WIN.x0 + WIN.x1) / 2;
  const winCy = (WIN.y0 + WIN.y1) / 2;

  return (
    <group>
      {/* ── architecture ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <Mat color="#C8A486" map={T.plank} bump={T.plank} bumpScale={0.25} pbr={floorP} rough={0.75} />
      </mesh>
      {/* back wall around the window opening */}
      {wallW(-2.6, WIN.x0, 0, 3, 'l')}
      {wallW(WIN.x1, 2.6, 0, 3, 'r')}
      {wallW(WIN.x0, WIN.x1, 0, WIN.y0, 'b')}
      {wallW(WIN.x0, WIN.x1, WIN.y1, 3, 't')}
      {/* side walls + ceiling + beams */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 2.6, 1.5, 0.4]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[6, 3]} />
          <Mat color="#454B5C" map={T.plaster} bump={T.plaster} bumpScale={0.4} pbr={wallP} rough={1} />
        </mesh>
      ))}
      <mesh position={[0, 3.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <Mat color="#1C1F26" rough={0.95} />
      </mesh>
      {[-1.6, 0, 1.6].map((x) => (
        <RBox key={x} p={[x, 2.92, 0]} s={[0.16, 0.16, 6]} radius={0.01} color="#2A2420" rough={0.8} />
      ))}
      {/* skirting board */}
      <Box p={[0, 0.05, WZ + 0.01]} s={[5.2, 0.1, 0.02]} color="#20232B" rough={0.5} />
      {[-1, 1].map((sd) => (
        <Box key={sd} p={[sd * 2.59, 0.05, 0.4]} s={[0.02, 0.1, 6]} color="#20232B" rough={0.5} />
      ))}

      {/* ── the big window: steel grid, glass, rain, the city with depth ── */}
      <group>
        {/* reveal (window depth) */}
        <Box p={[winCx, WIN.y0 - 0.02, WZ - 0.08]} s={[winW, 0.04, 0.2]} color="#2A2E38" rough={0.5} />
        <Box p={[winCx, WIN.y1 + 0.02, WZ - 0.08]} s={[winW, 0.04, 0.16]} color="#2A2E38" rough={0.8} />
        {/* steel frame */}
        {[0, 1, 2, 3, 4].map((i) => (
          <Box key={'v' + i} p={[WIN.x0 + (i * winW) / 4, winCy, WZ - 0.12]} s={[0.04, winH, 0.05]} color="#0E0F12" rough={0.35} metal={0.6} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Box key={'h' + i} p={[winCx, WIN.y0 + (i * winH) / 3, WZ - 0.12]} s={[winW, 0.035, 0.05]} color="#0E0F12" rough={0.35} metal={0.6} />
        ))}
        {/* glass with rain streaks */}
        <mesh position={[winCx, winCy, WZ - 0.14]}>
          <planeGeometry args={[winW, winH]} />
          <meshBasicMaterial map={T.rainIn} transparent opacity={0.4} depthWrite={false} fog={false} />
        </mesh>
        <mesh position={[winCx, winCy, WZ - 0.145]}>
          <planeGeometry args={[winW, winH]} />
          <meshStandardMaterial color="#5A6A90" transparent opacity={0.08} roughness={0.05} metalness={0.4} depthWrite={false} />
        </mesh>
        {/* rain falling outside */}
        <mesh position={[winCx, 1.9, -3.4]}>
          <planeGeometry args={[5, 3.2]} />
          <meshBasicMaterial map={T.rainOut} transparent opacity={0.14} depthWrite={false} fog={false} />
        </mesh>
        {/* near towers (parallax) */}
        <mesh position={[-7, 6, -13]}>
          <planeGeometry args={[4.2, 24]} />
          <meshBasicMaterial map={T.towerA} color="#8E8EA0" fog={false} />
        </mesh>
        <mesh position={[8.5, 5, -17]}>
          <planeGeometry args={[6, 26]} />
          <meshBasicMaterial map={T.towerB} color="#7A7A90" fog={false} />
        </mesh>
        {/* a lit penthouse sign on the far right tower */}
        {/* far skyline */}
        <mesh position={[0, 6, -32]}>
          <planeGeometry args={[60, 30]} />
          <meshBasicMaterial map={T.sky} fog={false} />
        </mesh>
        {/* aviation lights blinking on the skyline */}
        {[[-9, 9.5, -31.8], [4.5, 12, -31.8], [13, 8.5, -31.8], [-7, 18.1, -12.9]].map((q, i) => (
          <Glow key={i} position={q as V3} size={0.9} color="#FF3A2A" opacity={0.9 * blink(i * 1.7)} />
        ))}
      </group>
      {/* inner sill */}
      <RBox p={[winCx, WIN.y0 - 0.01, WZ + 0.04]} s={[winW + 0.1, 0.04, 0.14]} radius={0.01} color="#D8D2C6" rough={0.6} />

      {/* ── slat wall (right of the window) with the neon ── */}
      <Box p={[1.9, 1.35, WZ - 0.005]} s={[1.4, 2.7, 0.01]} color="#15171C" rough={0.9} />
      {Array.from({length: 18}, (_, i) => (
        <RBox key={i} p={[1.27 + i * 0.075, 1.35, WZ + 0.025]} s={[0.045, 2.6, 0.04]} radius={0.006} color="#D8BCA0" pbr={slatP} rough={0.8} />
      ))}
      {/* warm LED wash from the top of the slats */}
      <Box p={[1.9, 2.68, WZ + 0.06]} s={[1.38, 0.025, 0.03]} color="#FFC88A" emissive="#FFB060" ei={2.4} />
      <Glow position={[1.9, 2.55, WZ + 0.1]} size={1.6} color="#FFB060" opacity={0.22} />
      <Neon position={[STUDIO.neon[0], STUDIO.neon[1], WZ + 0.1]} on={flick} />

      {/* ── bookcase in the back-left corner ── */}
      <group position={[-2.3, 0, WZ + 0.17]}>
        {[-0.28, 0.28].map((x) => (
          <RBox key={x} p={[x, 1.1, 0]} s={[0.03, 2.2, 0.32]} radius={0.006} color="#8A7060" pbr={shelfP} rough={0.8} />
        ))}
        <Box p={[0, 1.1, -0.155]} s={[0.56, 2.2, 0.01]} color="#16130F" rough={0.9} />
        {[0.04, 0.5, 0.96, 1.42, 1.88, 2.2].map((y, i) => (
          <React.Fragment key={y}>
            <RBox p={[0, y, 0]} s={[0.56, 0.03, 0.32]} radius={0.006} color="#8A7060" pbr={shelfP} rough={0.8} />
            {i > 0 && i < 5 && <Box p={[0, y - 0.022, 0.13]} s={[0.5, 0.008, 0.008]} color="#FFD8A0" emissive="#FFB870" ei={2} />}
          </React.Fragment>
        ))}
        <Books x0={-0.26} x1={0.26} y={0.055} seed={3} />
        <Books x0={-0.26} x1={0.1} y={0.515} seed={7} />
        {/* vinyl records leaning */}
        {[0, 1, 2, 3].map((k) => (
          <RBox key={k} p={[0.18 + k * 0.006, 0.66, 0.0]} s={[0.006, 0.3, 0.3]} r={[0, 0, -0.08 - k * 0.04]} radius={0.002} color={['#1A1A1E', '#C0402A', '#E8DCC2', '#2A4A6A'][k]} rough={0.4} />
        ))}
        <Books x0={-0.26} x1={0.26} y={0.975} seed={11} />
        {/* a small camera and a trophy-ish plaque */}
        <RBox p={[-0.12, 1.5, 0.02]} s={[0.13, 0.08, 0.07]} radius={0.01} color="#1A1B20" rough={0.4} />
        <Cyl p={[-0.12, 1.5, 0.08]} rad={0.03} h={0.06} r={[Math.PI / 2, 0, 0]} color="#0C0C0E" rough={0.2} metal={0.4} />
        <RBox p={[0.14, 1.56, -0.06]} s={[0.18, 0.24, 0.02]} r={[-0.12, 0, 0]} radius={0.004} color="#1A1C20" rough={0.4} />
        <mesh position={[0.14, 1.56, -0.048]} rotation={[-0.12, 0, 0]}>
          <planeGeometry args={[0.15, 0.21]} />
          <meshStandardMaterial map={T.poster} roughness={0.6} />
        </mesh>
        <Books x0={-0.26} x1={0.26} y={1.905} seed={19} />
        {/* trailing plant on top */}
        <Cyl p={[0.12, 2.29, 0]} rad={0.07} rad2={0.055} h={0.14} color="#C8784E" rough={0.7} />
        {Array.from({length: 7}, (_, k) => (
          <Tube key={k} pts={[[0.12, 2.34, 0], [0.12 + (k - 3) * 0.04, 2.3, 0.1], [0.14 + (k - 3) * 0.05, 2.0 - (k % 3) * 0.15, 0.17]]} rad={0.006} color="#3E8A4E" rough={0.6} />
        ))}
        {Array.from({length: 18}, (_, k) => (
          <mesh key={k} position={[0.14 + ((k % 7) - 3) * 0.05, 2.3 - (k % 6) * 0.07, 0.15]} rotation={[0.3, k, 0.4]}>
            <sphereGeometry args={[0.025, 8, 6]} />
            <Mat color={k % 2 ? '#3E8A4E' : '#4EA05A'} rough={0.6} />
          </mesh>
        ))}
        <pointLight color="#FFB870" intensity={1.2} distance={1.8} decay={2} position={[0, 1.2, 0.35]} />
      </group>

      {/* ── desk ── */}
      <group position={[0, 0, deskZ]}>
        <RBox p={[0, deskY, 0]} s={[2.0, 0.05, 0.8]} radius={0.018} color="#E0C8B0" map={T.plank} pbr={woodP} rough={0.7} />
        {/* steel A-frame legs */}
        {[-0.92, 0.92].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <RBox p={[0, 0.36, 0.3]} s={[0.05, 0.72, 0.05]} radius={0.008} color="#111216" rough={0.4} metal={0.5} />
            <RBox p={[0, 0.36, -0.3]} s={[0.05, 0.72, 0.05]} radius={0.008} color="#111216" rough={0.4} metal={0.5} />
            <RBox p={[0, 0.03, 0]} s={[0.05, 0.05, 0.7]} radius={0.008} color="#111216" rough={0.4} metal={0.5} />
            <RBox p={[0, 0.69, 0]} s={[0.05, 0.04, 0.7]} radius={0.008} color="#111216" rough={0.4} metal={0.5} />
          </group>
        ))}
        {/* lime LED strip under the front edge */}
        <Box p={[0, deskY - 0.035, 0.38]} s={[1.9, 0.01, 0.01]} color="#C6FF3D" emissive="#C6FF3D" ei={3} />
        <pointLight color={UDM.lime} intensity={0.6} distance={1.6} decay={2} position={[0, 0.4, 0.5]} />
        {/* desk mat, keyboard, mouse */}
        <RBox p={[0.05, deskY + 0.027, 0.17]} s={[1.0, 0.004, 0.38]} radius={0.002} color="#22252C" rough={0.95} />
        <mesh position={[0, deskY + 0.042, 0.18]} rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
          <planeGeometry args={[0.46, 0.145]} />
          <meshStandardMaterial map={T.keys} roughness={0.5} />
        </mesh>
        <RBox p={[0, deskY + 0.036, 0.18]} s={[0.48, 0.018, 0.155]} radius={0.006} color="#1A1B1F" rough={0.5} />
        <RBox p={[0.38, deskY + 0.042, 0.2]} s={[0.06, 0.03, 0.1]} radius={0.014} color="#1A1B1F" rough={0.35} />
        {/* monitor arm + monitors */}
        <Cyl p={[0, deskY + 0.25, -0.3]} rad={0.022} h={0.5} color="#18191D" rough={0.35} metal={0.6} />
        <RBox p={[0, deskY + 0.03, -0.3]} s={[0.12, 0.04, 0.12]} radius={0.01} color="#18191D" rough={0.35} metal={0.6} />
        {[-1, 1].map((sd) => (
          <RBox key={sd} p={[sd * 0.17, D[1] - 0.06, -0.22]} s={[0.34, 0.03, 0.04]} r={[0, sd * 0.25, 0]} radius={0.01} color="#18191D" rough={0.35} metal={0.6} />
        ))}
        <Monitor p={[-0.36, D[1], -0.1]} ry={0.16} tex={T.chat} glow={screen} />
        <Monitor p={[0.36, D[1], -0.1]} ry={-0.16} tex={T.edit} glow={screen} />
        {/* playhead moving across the timeline */}
        <group position={[0.36, D[1], -0.1]} rotation={[0, -0.16, 0]}>
          <mesh position={[-0.31 + ((t * 0.04) % 0.62), -0.08, 0.0125]}>
            <planeGeometry args={[0.003, 0.2]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
        </group>
        {/* sticky notes on the bezels */}
        {[[-0.68, D[1] + 0.13, 0.17, -0.08], [-0.66, D[1] + 0.0, 0.17, 0.06], [0.68, D[1] + 0.12, -0.17, 0.1]].map(([x, y, ry, rz], i) => (
          <mesh key={i} position={[x, y, -0.06 + Math.abs(ry) * 0.12]} rotation={[0, ry, rz]}>
            <planeGeometry args={[0.075, 0.075]} />
            <meshStandardMaterial map={T.notes[i]} roughness={0.85} />
          </mesh>
        ))}
        {/* laptop on a stand (left) with the retention graph */}
        <group position={[-0.78, deskY + 0.025, 0.02]} rotation={[0, 0.45, 0]}>
          <RBox p={[0, 0.05, 0]} s={[0.26, 0.012, 0.2]} r={[0.18, 0, 0]} radius={0.004} color="#B8BCC4" rough={0.3} metal={0.6} />
          <group position={[0, 0.07, -0.1]} rotation={[-0.25, 0, 0]}>
            <RBox p={[0, 0.1, 0]} s={[0.27, 0.19, 0.008]} radius={0.004} color="#B8BCC4" rough={0.3} metal={0.6} />
            <mesh position={[0, 0.1, 0.0045]}>
              <planeGeometry args={[0.25, 0.165]} />
              <meshStandardMaterial color="#000000" emissive="#FFFFFF" emissiveMap={T.retention} emissiveIntensity={0.85} roughness={0.25} />
            </mesh>
          </group>
        </group>
        {/* mic on a boom arm with a pop filter */}
        <RBox p={[-0.62, deskY + 0.04, -0.36]} s={[0.06, 0.06, 0.06]} radius={0.01} color="#18191D" rough={0.4} metal={0.5} />
        <Tube pts={[[-0.62, deskY + 0.06, -0.36], [-0.6, deskY + 0.42, -0.3], [-0.5, deskY + 0.5, -0.05], [-0.48, deskY + 0.4, 0.14]]} rad={0.011} color="#18191D" rough={0.35} metal={0.6} />
        <group position={[-0.48, deskY + 0.33, 0.17]} rotation={[0.25, 0.3, 0]}>
          <Cyl p={[0, 0, 0]} rad={0.035} h={0.16} seg={22} color="#1C1D22" rough={0.35} metal={0.4} />
          <mesh position={[0, 0.06, 0]}>
            <sphereGeometry args={[0.037, 18, 12]} />
            <Mat color="#3A3C44" rough={0.6} metal={0.6} />
          </mesh>
          <mesh position={[0.02, 0.04, 0.12]} rotation={[0, 0.2, 0]}>
            <torusGeometry args={[0.065, 0.005, 8, 32]} />
            <Mat color="#18191D" rough={0.4} />
          </mesh>
          <mesh position={[0.02, 0.04, 0.12]} rotation={[0, 0.2, 0]}>
            <circleGeometry args={[0.064, 32]} />
            <meshStandardMaterial color="#101014" transparent opacity={0.6} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {/* headphones on a stand */}
        <group position={[0.68, deskY + 0.025, -0.12]}>
          <Cyl p={[0, 0.005, 0]} rad={0.06} h={0.01} color="#18191D" rough={0.4} metal={0.5} />
          <Cyl p={[0, 0.14, 0]} rad={0.008} h={0.28} color="#18191D" rough={0.4} metal={0.5} />
          <mesh position={[0, 0.27, 0]} rotation={[0, 0.4, 0]}>
            <torusGeometry args={[0.085, 0.012, 10, 32, Math.PI]} />
            <Mat color="#26272C" rough={0.5} />
          </mesh>
          {[-1, 1].map((sd) => (
            <RBox key={sd} p={[sd * 0.085 * Math.cos(0.4), 0.21, -sd * 0.085 * Math.sin(0.4)]} s={[0.035, 0.09, 0.075]} r={[0, 0.4, 0]} radius={0.015} color="#2E3036" rough={0.5} />
          ))}
        </group>
        {/* articulated desk lamp (right), warm */}
        <group position={[0.86, deskY + 0.025, -0.28]}>
          <Cyl p={[0, 0.01, 0]} rad={0.07} h={0.02} color="#1A1B20" rough={0.4} metal={0.4} />
          <Tube pts={[[0, 0.02, 0], [-0.02, 0.24, 0.05], [-0.05, 0.42, 0.06]]} rad={0.008} color="#1A1B20" rough={0.4} metal={0.5} />
          <Tube pts={[[-0.05, 0.42, 0.06], [-0.13, 0.46, 0.14], [-0.2, 0.42, 0.22]]} rad={0.008} color="#1A1B20" rough={0.4} metal={0.5} />
          <group position={[-0.21, 0.4, 0.23]} rotation={[0.6, 0, 0.5]}>
            <Cyl p={[0, 0, 0]} rad={0.035} rad2={0.075} h={0.1} seg={24} color="#1A1B20" rough={0.4} metal={0.4} />
            <mesh position={[0, -0.045, 0]}>
              <circleGeometry args={[0.07, 24]} />
              <meshStandardMaterial color="#FFE2B0" emissive="#FFD090" emissiveIntensity={3.2} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          </group>
          <Glow position={[-0.24, 0.35, 0.27]} size={0.5} color="#FFC070" opacity={0.5} />
          <SpotAt p={[-0.22, 0.37, 0.25]} at={[-0.36, 0, 0.43]} color="#FFB870" intensity={6} distance={2.4} angle={0.75} penumbra={0.8} />
        </group>
        {/* mug with steam, notebooks, pens, plant */}
        <group position={[0.55, deskY + 0.025, 0.22]}>
          <Cyl p={[0, 0.05, 0]} rad={0.04} h={0.1} seg={22} color="#ECE6D6" rough={0.35} />
          <mesh position={[0.045, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.025, 0.007, 8, 16, Math.PI]} />
            <Mat color="#ECE6D6" rough={0.35} />
          </mesh>
          <Cyl p={[0, 0.093, 0]} rad={0.035} h={0.004} color="#2A160C" rough={0.1} />
          {[0, 1, 2, 3, 4].map((k) => {
            const ph = (t * 0.45 + k / 5) % 1;
            return <Glow key={k} position={[Math.sin(ph * 6 + k) * 0.02, 0.12 + ph * 0.22, 0]} size={0.06 + ph * 0.1} color="#FFFFFF" opacity={0.18 * Math.sin(ph * Math.PI)} />;
          })}
        </group>
        <group position={[-0.5, deskY + 0.025, 0.26]} rotation={[0, 0.25, 0]}>
          <RBox p={[0, 0.012, 0]} s={[0.2, 0.022, 0.27]} radius={0.004} color="#1A1C20" rough={0.8} />
          <RBox p={[0.01, 0.034, 0.005]} s={[0.18, 0.02, 0.25]} r={[0, 0.15, 0]} radius={0.004} color="#B4552E" rough={0.8} />
          <Cyl p={[0.03, 0.05, 0]} rad={0.004} h={0.16} r={[Math.PI / 2, 0, 0.6]} color="#F2C84A" rough={0.4} />
        </group>
        <group position={[-0.88, deskY + 0.025, -0.25]}>
          <Cyl p={[0, 0.06, 0]} rad={0.055} rad2={0.045} h={0.12} color="#2A2D35" rough={0.6} />
          {Array.from({length: 9}, (_, k) => (
            <mesh key={k} position={[Math.sin(k * 2.4) * 0.05, 0.16 + (k % 3) * 0.04, Math.cos(k * 2.4) * 0.05]} rotation={[0.6 * Math.cos(k * 2.4), k * 2.4, 0.6 * Math.sin(k * 2.4)]} scale={[1, 2.2, 0.3]}>
              <sphereGeometry args={[0.03, 10, 8]} />
              <Mat color={k % 2 ? '#3E8A4E' : '#5AAA62'} rough={0.55} />
            </mesh>
          ))}
        </group>
        {/* cables down the back */}
        <Tube pts={[[-0.2, deskY, -0.36], [-0.25, 0.4, -0.42], [-0.1, 0.02, -0.5], [0.4, 0.01, -0.45]]} rad={0.006} color="#0C0C0E" rough={0.5} />
        <Tube pts={[[0.2, deskY, -0.36], [0.28, 0.45, -0.4], [0.3, 0.02, -0.48], [0.5, 0.01, -0.45]]} rad={0.006} color="#0C0C0E" rough={0.5} />
        <RBox p={[0.5, 0.02, -0.45]} s={[0.3, 0.035, 0.06]} radius={0.008} color="#E6E6E2" rough={0.5} />
      </group>
      {/* screen light on the desk, wall and the person in front */}
      <AreaLight p={[0, D[1], deskZ - 0.08]} look={[0, 1.0, 0.8]} w={1.3} h={0.38} color="#B4C8FF" intensity={7} />

      {/* ── chair: 3/4 to camera ── */}
      <group position={[STUDIO.chair[0], 0, STUDIO.chair[2] + 0.35]} rotation={[0, 0.3, 0]}>
        <RBox p={[0, 0.5, 0]} s={[0.52, 0.09, 0.5]} radius={0.04} color="#1E2026" rough={0.75} />
        <RBox p={[0, 0.92, -0.25]} s={[0.5, 0.72, 0.08]} r={[0.1, 0, 0]} radius={0.04} color="#1E2026" rough={0.75} />
        <RBox p={[0, 0.92, -0.205]} s={[0.05, 0.6, 0.01]} r={[0.1, 0, 0]} radius={0.004} color="#C6FF3D" rough={0.6} emissive="#3A5A10" ei={0.4} />
        {[-1, 1].map((sd) => (
          <group key={sd}>
            <RBox p={[sd * 0.29, 0.67, 0]} s={[0.05, 0.04, 0.32]} radius={0.015} color="#16171C" rough={0.6} />
            <RBox p={[sd * 0.29, 0.58, -0.05]} s={[0.025, 0.18, 0.025]} radius={0.006} color="#16171C" rough={0.4} metal={0.5} />
          </group>
        ))}
        <Cyl p={[0, 0.27, 0]} rad={0.028} h={0.42} color="#B8BCC4" rough={0.25} metal={0.85} />
        {Array.from({length: 5}, (_, k) => {
          const a = (k / 5) * Math.PI * 2;
          return (
            <group key={k} rotation={[0, a, 0]}>
              <RBox p={[0, 0.07, 0.17]} s={[0.04, 0.035, 0.34]} radius={0.01} color="#16171C" rough={0.4} metal={0.4} />
              <mesh position={[0, 0.03, 0.33]}>
                <sphereGeometry args={[0.03, 12, 8]} />
                <Mat color="#0C0C0E" rough={0.3} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ── rug ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.05, 0.006, -0.85]}>
        <planeGeometry args={[2.7, 1.9]} />
        <Mat color="#FFFFFF" map={T.rug} bump={T.rug} bumpScale={0.5} rough={0.98} />
      </mesh>

      {/* ── monstera (left of the desk, catches the window) ── */}
      <Monstera p={[-1.55, 0, -2.0]} t={t} scale={1.1} />
      {/* a small floor plant on the right */}
      <group position={[1.45, 0, -2.25]}>
        <Cyl p={[0, 0.16, 0]} rad={0.13} rad2={0.11} h={0.32} color="#1E2026" rough={0.5} />
        {Array.from({length: 14}, (_, k) => (
          <mesh key={k} position={[Math.sin(k * 2.3) * 0.08, 0.5 + (k % 4) * 0.08, Math.cos(k * 2.3) * 0.08]} rotation={[0.3 * Math.cos(k * 2.3), k, 0.3 * Math.sin(k * 2.3)]} scale={[0.4, 3.2, 0.15]}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <Mat color={k % 3 ? '#4E8A3E' : '#7AAA4A'} rough={0.55} />
          </mesh>
        ))}
      </group>

      {/* ── pendant lamp over the desk ── */}
      <group position={[0.3, 0, -1.75]}>
        <Cyl p={[0, 2.76, 0]} rad={0.004} h={0.48} color="#0C0C0E" rough={0.5} />
        <mesh position={[0, 2.46, 0]}>
          <cylinderGeometry args={[0.03, 0.17, 0.14, 32, 1, true]} />
          <meshStandardMaterial color="#14151A" roughness={0.35} metalness={0.6} side={THREE.DoubleSide} />
        </mesh>
        <Cyl p={[0, 2.535, 0]} rad={0.03} h={0.012} color="#14151A" rough={0.35} metal={0.6} />
        <mesh position={[0, 2.43, 0]}>
          <sphereGeometry args={[0.045, 18, 12]} />
          <meshStandardMaterial color="#FFE6C0" emissive="#FFD8A0" emissiveIntensity={2.6} toneMapped={false} />
        </mesh>
        <Glow position={[0, 2.4, 0]} size={0.5} color="#FFC070" opacity={0.35} />
        <pointLight color="#FFC890" intensity={3.2} distance={4.5} decay={2} position={[0, 2.3, 0]} />
      </group>

      {/* ── ring light (right) and a softbox (left) ── */}
      <group position={[1.55, 0, -0.95]} rotation={[0, -0.7, 0]}>
        {Array.from({length: 3}, (_, k) => (
          <RBox key={k} p={[Math.sin((k / 3) * Math.PI * 2) * 0.18, 0.12, Math.cos((k / 3) * Math.PI * 2) * 0.18]} s={[0.025, 0.025, 0.4]} r={[-0.5, (k / 3) * Math.PI * 2, 0]} radius={0.006} color="#15161A" rough={0.4} metal={0.5} />
        ))}
        <Cyl p={[0, 0.85, 0]} rad={0.015} h={1.6} color="#15161A" rough={0.35} metal={0.6} />
        <mesh position={[0, 1.65, 0]}>
          <torusGeometry args={[0.26, 0.035, 14, 56]} />
          <Mat color="#1A1B20" rough={0.4} />
        </mesh>
        <mesh position={[0, 1.65, 0.02]}>
          <torusGeometry args={[0.26, 0.022, 12, 56]} />
          <meshStandardMaterial color="#FFF6E8" emissive="#FFF1DC" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        <RBox p={[0, 1.65, 0.0]} s={[0.07, 0.13, 0.012]} radius={0.006} color="#101114" rough={0.3} />
        <pointLight color="#FFF1DC" intensity={1.8} distance={3} decay={2} position={[0, 1.65, 0.3]} />
      </group>
      <group position={[-1.9, 0, 1.15]} rotation={[0, 2.2, 0]}>
        {Array.from({length: 3}, (_, k) => (
          <RBox key={k} p={[Math.sin((k / 3) * Math.PI * 2) * 0.2, 0.13, Math.cos((k / 3) * Math.PI * 2) * 0.2]} s={[0.025, 0.025, 0.44]} r={[-0.5, (k / 3) * Math.PI * 2, 0]} radius={0.006} color="#15161A" rough={0.4} metal={0.5} />
        ))}
        <Cyl p={[0, 0.95, 0]} rad={0.016} h={1.8} color="#15161A" rough={0.35} metal={0.6} />
        <mesh position={[0, 1.82, -0.12]} rotation={[Math.PI / 2, Math.PI / 4, 0]}>
          <cylinderGeometry args={[0.36, 0.08, 0.3, 4, 1, true]} />
          <meshStandardMaterial color="#121317" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.82, 0.03]}>
          <planeGeometry args={[0.5, 0.5]} />
          <meshStandardMaterial color="#F0EEE8" emissive="#FFF4E4" emissiveIntensity={0.6} roughness={0.9} />
        </mesh>
      </group>

      {/* ── right wall: story pinboard + acoustic panels ── */}
      <group position={[2.57, 1.55, -1.5]} rotation={[0, -Math.PI / 2, 0]}>
        <RBox p={[0, 0, 0]} s={[1.48, 1.02, 0.03]} radius={0.01} color="#2A1E16" rough={0.7} />
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[1.4, 0.95]} />
          <Mat color="#FFFFFF" map={T.cork} bump={T.cork} bumpScale={0.3} rough={0.95} />
        </mesh>
      </group>
      <group position={[2.57, 1.6, 0.1]} rotation={[0, -Math.PI / 2, 0]}>
        {Array.from({length: 6}, (_, k) => (
          <RBox key={k} p={[(k % 2) * 0.52 - 0.26, Math.floor(k / 2) * 0.52 - 0.52, 0]} s={[0.48, 0.48, 0.06]} radius={0.02} color={k % 3 === 1 ? '#B4552E' : '#1E3A3E'} rough={1} />
        ))}
      </group>

      {/* ── left wall: side window with blinds, rain, a lit apartment across ── */}
      <group position={[-2.6, 1.55, STUDIO.window[2]]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -2.4]}>
          <planeGeometry args={[4, 4]} />
          <meshBasicMaterial map={T.towerSide} color="#C8C8D4" fog={false} />
        </mesh>
        <mesh position={[0, 0, -0.04]}>
          <planeGeometry args={[1.3, 1.2]} />
          <meshBasicMaterial map={T.rainSide} transparent opacity={0.6} depthWrite={false} fog={false} />
        </mesh>
        {/* frame (a hole in the wall: four boxes around the opening) */}
        <Box p={[0, 0.66, 0.0]} s={[1.46, 0.12, 0.14]} color="#0E0F12" rough={0.4} metal={0.5} />
        <Box p={[0, -0.66, 0.02]} s={[1.5, 0.06, 0.2]} color="#D8D2C6" rough={0.6} />
        {[-0.69, 0.69].map((x) => (
          <Box key={x} p={[x, 0, 0]} s={[0.08, 1.32, 0.14]} color="#0E0F12" rough={0.4} metal={0.5} />
        ))}
        <Box p={[0, 0, 0]} s={[0.035, 1.2, 0.04]} color="#0E0F12" rough={0.4} metal={0.5} />
        {/* venetian blind, half down */}
        {Array.from({length: 13}, (_, k) => (
          <Box key={k} p={[0, 0.58 - k * 0.045, 0.06]} s={[1.3, 0.004, 0.04]} r={[0.5, 0, 0]} color="#D8D2C6" rough={0.6} />
        ))}
        {/* candle on the sill */}
        <Cyl p={[0.4, -0.58, 0.05]} rad={0.03} h={0.1} color="#ECE6D6" rough={0.6} />
        <Glow position={[0.4, -0.5, 0.06]} size={0.18} color="#FFB060" opacity={0.7 + 0.15 * Math.sin(t * 9)} />
      </group>
      {/* left wall poster frame (front) */}
      <group position={[-2.58, 1.5, 0.55]} rotation={[0, Math.PI / 2, 0]}>
        <RBox p={[0, 0, 0]} s={[0.5, 0.68, 0.03]} radius={0.006} color="#16171C" rough={0.4} />
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.42, 0.6]} />
          <meshStandardMaterial map={T.poster} roughness={0.4} />
        </mesh>
      </group>

      {/* ── atmosphere ── */}
      <LightShaft from={[-2.5, 2.05, STUDIO.window[2]]} to={[-0.8, 0.0, -0.6]} r0={0.45} r1={1.1} color="#8FA8FF" opacity={0.05} />
      <points geometry={dust.geo}>
        <pointsMaterial map={dust.dot} size={0.012} sizeAttenuation transparent opacity={0.55} color="#D8E2FF" depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>

      {/* ── lights ── */}
      <ambientLight color="#1E2434" intensity={0.35} />
      <hemisphereLight color="#4A5A88" groundColor="#1A1410" intensity={0.45} />
      <AreaLight p={[winCx, winCy, WZ - 0.1]} look={[winCx, 1.4, 1]} w={winW} h={winH} color="#5A6AB8" intensity={1.6} />
      <directionalLight color="#8A9AE0" intensity={0.35} position={[-4, 2.4, -0.9]} />
    </group>
  );
};
