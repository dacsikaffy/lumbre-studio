/**
 * LUMBRE host-format kit (Dec 2026): the «One second» visual language re-skinned for Lumbre.
 *   · surfaces: warm black (#140E0C → #241915), hairline borders, soft radius
 *   · accents: GOLD = what God is doing / what heals; EMBER = the turn, the fire; ASH = what hurts, what they felt
 *   · type: Inter Tight 800/900 for statements; Cormorant Garamond for Scripture; Noto Serif Hebrew / Noto Serif (Greek)
 *     for the original words; JetBrains Mono for references, numbers and labels
 *   · motion: ease-out entries, springy numbers, 0.5–1 s holds; drifting embers instead of a grid
 * Everything is a pure function of the global time `t` (seconds): deterministic renders.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/InterTight';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadHebrew} from '@remotion/google-fonts/NotoSerifHebrew';
import {loadFont as loadNotoSerif} from '@remotion/google-fonts/NotoSerif';

export const SANS = loadInter('normal', {weights: ['500', '700', '800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const MONO = loadMono('normal', {weights: ['500', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const SERIF = loadCormorant('italic', {weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const SERIF_UP = loadCormorant('normal', {weights: ['600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const HEBREW = loadHebrew('normal', {weights: ['600'], subsets: ['hebrew']}).fontFamily;
export const GREEK = loadNotoSerif('normal', {weights: ['600'], subsets: ['greek']}).fontFamily;

export const L = {
  bg: '#140E0C',
  panel: '#1E1512',
  panel2: '#2A1E19',
  line: 'rgba(255,236,214,0.12)',
  text: '#F6EFE6',
  dim: 'rgba(246,239,230,0.6)',
  gold: '#F2C14E',
  ember: '#FF7A3D',
  ash: '#9A918B',
  paper: '#F3EBDD',
  ink: '#2A1E19',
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
  return 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2);
};
/** in → hold → out envelope; fout ≈ 0 = hard cut at `b`. */
export const life = (t: number, a: number, b: number, fin = 0.12, fout = 0.01) => Math.min(eOut(k(t, a, a + fin)), 1 - eOut(k(t, b - fout, b)));
export const mulberry = (seed: number) => () => {
  let s = (seed += 0x6d2b79f5);
  s = Math.imul(s ^ (s >>> 15), s | 1);
  s ^= s + Math.imul(s ^ (s >>> 7), s | 61);
  return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
};

/** Drifting embers (the brand texture): rise slowly, flicker, wrap around. Deterministic. */
export const Embers: React.FC<{t: number; n?: number; opacity?: number}> = ({t, n = 26, opacity = 0.8}) => {
  const r = mulberry(777);
  const parts = Array.from({length: n}, () => ({x: r() * 1080, y0: r() * 1920, sp: 30 + r() * 70, sz: 3 + r() * 6, ph: r() * 6.28, sway: 10 + r() * 30}));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>
      {parts.map((p, i) => {
        const y = (((p.y0 - p.sp * t) % 2000) + 2000) % 2000 - 40;
        const x = p.x + p.sway * Math.sin(t * 0.6 + p.ph);
        const fl = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.1 + p.ph * 3));
        return <circle key={i} cx={x} cy={y} r={p.sz} fill={i % 3 ? L.ember : L.gold} opacity={fl * 0.7} style={{filter: `blur(${p.sz > 6 ? 2 : 0.6}px)`}} />;
      })}
    </svg>
  );
};

/** Background for graphic beats: the host's room, defocused and warm, with embers drifting up. */
export const Plate: React.FC<{t: number; dim?: number}> = ({t, dim = 0.6}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: L.bg}}>
    <Img src={staticFile('lumbre-host/plate.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 + 0.012 * t}) translateY(${-6 * Math.sin(t * 0.2)}px)`}} />
    <div style={{position: 'absolute', inset: 0, background: `rgba(16,10,8,${dim})`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 55%, rgba(255,122,61,0.10), rgba(0,0,0,0) 60%)'}} />
    <Embers t={t} n={18} opacity={0.55} />
  </div>
);

/** Brand device (top-left): a small flame + the Scripture reference the video is on right now. */
export const RefTag: React.FC<{t: number; refs: {at: number; ref: string}[]; hidden?: boolean}> = ({t, refs, hidden}) => {
  const i = refs.reduce((acc, r, j) => (t >= r.at ? j : acc), -1);
  if (i < 0 || hidden) return null;
  const cur = refs[i];
  const p = eOut(k(t, cur.at, cur.at + 0.35));
  const flick = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 4.3);
  return (
    <div style={{position: 'absolute', left: 56, top: 156, display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 3, color: L.text, background: 'rgba(16,10,8,0.62)', padding: '10px 20px 10px 16px', borderRadius: 14, backdropFilter: 'blur(6px)'}}>
      <svg width={22} height={30} viewBox="0 0 22 30" style={{opacity: flick}}>
        <path d="M11 1 C 15 8 21 12 21 19 C 21 25 16.5 29 11 29 C 5.5 29 1 25 1 19 C 1 14 5 11 7 6 C 8 10 10 11 11 12 C 12 8 11 4 11 1 Z" fill={L.ember} />
        <path d="M11 14 C 13 17 15 19 15 22 C 15 25 13 27 11 27 C 9 27 7 25 7 22 C 7 19.5 9 18 11 14 Z" fill={L.gold} />
      </svg>
      <span style={{clipPath: `inset(0 ${100 - 100 * p}% 0 0)`}}>{cur.ref.toUpperCase()}</span>
    </div>
  );
};

/** Chapter chip ("01 · LA ESPERA"). */
export const Chapter: React.FC<{t: number; a: number; b: number; n: string; label: string}> = ({t, a, b, n, label}) => {
  const o = life(t, a, b, 0.3, 0.25);
  if (o <= 0) return null;
  const w = eOutExpo(k(t, a, a + 0.5));
  return (
    <div style={{position: 'absolute', left: 56, top: 236, display: 'flex', alignItems: 'center', gap: 18, opacity: o, fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 4, color: L.text, background: 'rgba(16,10,8,0.62)', padding: '8px 20px 8px 8px', borderRadius: 14}}>
      <span style={{color: L.bg, background: L.gold, padding: '6px 14px', borderRadius: 8}}>{n}</span>
      <span style={{clipPath: `inset(0 ${100 - 100 * w}% 0 0)`}}>{label}</span>
    </div>
  );
};

/** Rolling number. */
export const Roll: React.FC<{t: number; a: number; dur?: number; from?: number; to: number; suffix?: string}> = ({t, a, dur = 0.8, from = 0, to, suffix = ''}) => {
  const u = eOutExpo(k(t, a, a + dur));
  const pop = 1 + 0.08 * Math.sin(Math.PI * k(t, a + dur * 0.7, a + dur * 0.7 + 0.25));
  return <span style={{display: 'inline-block', transform: `scale(${pop})`, fontVariantNumeric: 'tabular-nums'}}>{Math.round(from + (to - from) * u)}{suffix}</span>;
};

/** Slow push on a graphic beat (the image never sits still > 2 s). */
export const Drift: React.FC<{t: number; a: number; b: number; amt?: number; children: React.ReactNode}> = ({t, a, b, amt = 0.05, children}) => (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + amt * eInOut(k(t, a, b))})`}}>{children}</div>
);
