/**
 * FIRST FRAME motion-graphics kit (Dec 2026). The visual language grows out of Leo's studio:
 *   · surfaces: graphite (#0E0F12 → #1A1C22), hairline borders, soft 18 px radius
 *   · one accent: lime #C6FF3D = "what works"; coral #FF5A4E = "what lost viewers"; gold only on Leo
 *   · type: Inter Tight 800/900 for statements, JetBrains Mono for data, labels and frame counters
 *   · motion: ease-out entries (no linear moves), springy settle on numbers, 0.5–1 s holds on key info
 * Everything here is a pure function of the global time `t` (seconds), so it renders deterministically.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/InterTight';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

export const SANS = loadInter('normal', {weights: ['500', '700', '800', '900'], subsets: ['latin']}).fontFamily;
export const MONO = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;

export const C = {
  bg: '#0E0F12',
  panel: '#17191F',
  panel2: '#20232B',
  line: 'rgba(255,255,255,0.10)',
  text: '#F2F2EE',
  dim: 'rgba(242,242,238,0.55)',
  lime: '#C6FF3D',
  coral: '#FF5A4E',
  gold: '#D9A93A',
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const k = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const eOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const eOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
export const eInOut = (x: number) => {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
export const eBack = (x: number) => {
  const u = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
/** in→hold→out envelope (seconds). */
export const life = (t: number, a: number, b: number, fin = 0.25, fout = 0.2) => Math.min(eOut(k(t, a, a + fin)), 1 - eOut(k(t, b - fout, b)));
export const mulberry = (seed: number) => () => {
  let s = (seed += 0x6d2b79f5);
  s = Math.imul(s ^ (s >>> 15), s | 1);
  s ^= s + Math.imul(s ^ (s >>> 7), s | 61);
  return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
};

/** Background for graphic beats: Leo's studio, defocused, slowly drifting (keeps the world, never a flat slide). */
export const Plate: React.FC<{t: number; dim?: number}> = ({t, dim = 0.62}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: C.bg}}>
    <Img src={staticFile('undiamas/plate.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 + 0.012 * t}) translateY(${-6 * Math.sin(t * 0.2)}px)`}} />
    <div style={{position: 'absolute', inset: 0, background: `rgba(10,11,14,${dim})`}} />
    {/* hairline grid, like an editor's canvas */}
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.05}}>
      {Array.from({length: 13}, (_, i) => (
        <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke="#fff" strokeWidth={1} />
      ))}
      {Array.from({length: 22}, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke="#fff" strokeWidth={1} />
      ))}
    </svg>
  </div>
);

/** Small mono label ("01 / THE FIRST FRAME"). */
export const Chapter: React.FC<{t: number; a: number; b: number; n: string; label: string}> = ({t, a, b, n, label}) => {
  const o = life(t, a, b, 0.3, 0.25);
  if (o <= 0) return null;
  const w = eOutExpo(k(t, a, a + 0.5));
  return (
    <div style={{position: 'absolute', left: 72, top: 250, display: 'flex', alignItems: 'center', gap: 18, opacity: o, fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: C.text}}>
      <span style={{color: C.bg, background: C.lime, padding: '6px 14px', borderRadius: 8}}>{n}</span>
      <span style={{clipPath: `inset(0 ${100 - 100 * w}% 0 0)`}}>{label}</span>
    </div>
  );
};

/** Rolling number (eases out, lands with a tiny overshoot). */
export const Roll: React.FC<{t: number; a: number; dur?: number; from?: number; to: number; suffix?: string; style?: React.CSSProperties}> = ({t, a, dur = 0.7, from = 0, to, suffix = '', style}) => {
  const u = eOutExpo(k(t, a, a + dur));
  const v = Math.round(from + (to - from) * u);
  const pop = 1 + 0.08 * Math.sin(Math.PI * k(t, a + dur * 0.7, a + dur * 0.7 + 0.25));
  return <span style={{display: 'inline-block', transform: `scale(${pop})`, fontVariantNumeric: 'tabular-nums', ...style}}>{v}{suffix}</span>;
};

/** Phone frame: rounded screen with a thin bezel; children fill the screen (1080×1920 space, scaled). */
export const Phone: React.FC<{x: number; y: number; scale: number; rot?: number; children: React.ReactNode; glow?: string; opacity?: number}> = ({x, y, scale, rot = 0, children, glow, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 1080, height: 1920, transform: `translate(-50%,-50%) scale(${scale}) rotate(${rot}deg)`, opacity}}>
    <div style={{position: 'absolute', inset: -36, borderRadius: 150, background: '#0A0B0D', boxShadow: `0 60px 140px rgba(0,0,0,0.6)${glow ? `, 0 0 120px ${glow}` : ''}`, border: '3px solid #2C2F37'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 118, overflow: 'hidden', background: '#000'}}>{children}</div>
    <div style={{position: 'absolute', left: 540 - 110, top: 26, width: 220, height: 56, borderRadius: 30, background: '#0A0B0D'}} />
  </div>
);

/** Hand-drawn marker ellipse that draws itself on (stroke dash), coral ✗ or lime ✓ tag next to it. */
export const Callout: React.FC<{t: number; a: number; cx: number; cy: number; rx: number; ry: number; label: string; good?: boolean; tag?: {x: number; y: number}; out?: number}> = ({t, a, cx, cy, rx, ry, label, good, tag, out = 99}) => {
  const draw = eOut(k(t, a, a + 0.45));
  const o = 1 - eOut(k(t, out, out + 0.25));
  if (t < a || o <= 0) return null;
  const col = good ? C.lime : C.coral;
  const tp = tag ?? {x: cx + rx + 20, y: cy - ry - 40};
  const pop = eBack(k(t, a + 0.2, a + 0.55));
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1.08 1" strokeDashoffset={1.08 - 1.08 * draw} transform={`rotate(-4 ${cx} ${cy})`} />
      </svg>
      <div style={{position: 'absolute', left: tp.x, top: tp.y, transform: `translate(-50%,-50%) scale(${pop})`, opacity: o, background: col, color: C.bg, fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 2, padding: '10px 22px', borderRadius: 12, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.45)'}}>
        {good ? '✓ ' : '✕ '}
        {label}
      </div>
    </>
  );
};

/**
 * Persistent brand device: the frame counter (top-left), counting the real frames of this video. Sits just below the
 * apps' top bar (it used to be at y 168, under YouTube's back arrow; `ff/safe.ts`).
 */
export const FrameCounter: React.FC<{frame: number; hidden?: boolean}> = ({frame, hidden}) => (
  <div style={{position: 'absolute', left: 72, top: 206, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.text, opacity: hidden ? 0 : 0.72, display: 'flex', gap: 12, alignItems: 'center'}}>
    <span style={{width: 14, height: 14, borderRadius: 7, background: C.lime, boxShadow: `0 0 14px ${C.lime}`}} />
    FRAME {String(frame + 1).padStart(4, '0')}
  </div>
);

/** Letterbox bars (the "very cinematic" joke). */
export const Letterbox: React.FC<{amt: number}> = ({amt}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 330 * amt, background: '#000'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 330 * amt, background: '#000'}} />
  </>
);
