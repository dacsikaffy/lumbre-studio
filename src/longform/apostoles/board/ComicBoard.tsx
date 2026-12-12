/**
 * Lumbre · Largo 01 (apóstoles): a fork of the Kothon comic-board engine (src/channels/kothon/comic/ComicBoard.tsx),
 * re-skinned for the Bible channel: parchment pages on a candle-lit wooden table, a leather book cover under the page with
 * the chapter on its tab, book type (Alegreya / Cinzel) instead of the typewriter, warm halftone, embers and dust motes.
 * Kept as a fork so Kothon renders never change. Original notes follow.
 *
 * Kothon Files: comic-board engine (Dec 2026).
 *
 * Each stage is a comic PAGE laid out in code (cream paper, ink-bordered panels, Flow stills cropped into them), lying on
 * the case-file desk. The camera glides panel to panel on narration words, banks into the move with print
 * misregistration, motion blur and action lines, tilts back to show the whole page, and turns pages on the spine.
 *
 * The look, beyond the camera:
 * - pencil → ink: panels not reached yet are blue-pencil sketches; ink wipes in as the camera arrives (`ink`);
 * - living panels: rain, falling leaves, steam, flickering lamps and candles drawn over the still (`fx`);
 * - break-outs: a figure cut-out spills over the panel border on a beat (`breakout`);
 * - spot colour: panels drain to navy duotone with only the oxblood reds left (`duo`);
 * - dossier cards clipped onto panels (`cards`), narration boxes with redaction reveals, speech bubbles, SFX lettering;
 * - halftone print dots over every panel, paper tooth on the page.
 * Assets: scripts/kothon-comic-prep.py (pencil / duo / cut).
 */
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadBangers} from '@remotion/google-fonts/Bangers';
import {C, FONT, Paper} from '../look';

export const SFXFONT = loadBangers().fontFamily;

/**
 * Screen size in px. 16:9 episodes are 1920×1080; the vertical Shorts (comic scroll) are 1080×1920. ComicBoard sets it
 * from the composition at the start of every render, before any camera maths runs (one composition per render).
 */
let SW = 1920;
let SH = 1080;
const IMG_AR = 2752 / 1536;

// ---------- types ----------

/** Living-panel effects. Coordinates are fractions of the IMAGE (they move with it), not of the panel. */
export type Fx =
  /** `mask`: a window mask from `kothon-comic-prep.py glass`, so rain only falls where the glass shows the outside. */
  | {kind: 'rain'; box?: [number, number, number, number]; n?: number; slant?: number; mask?: string}
  | {kind: 'leaves'; n?: number}
  | {kind: 'steam'; at: [number, number]}
  | {kind: 'glow'; at: [number, number]; r?: number; color?: string; strength?: number}
  | {kind: 'flicker'; strength?: number}
  /** sparks rising from a fire at (x, y) image fractions, spread over `w` */
  | {kind: 'embers'; at: [number, number]; w?: number; n?: number; h?: number}
  /** dust motes drifting in a light beam (box in image fractions) */
  | {kind: 'motes'; box?: [number, number, number, number]; n?: number}
  /** a slow sea shimmer: light glints over a band of water (box in image fractions) */
  | {kind: 'shimmer'; box: [number, number, number, number]; n?: number};

export type Panel = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  src: string;
  /** Point of the image (0–1) kept at the panel centre when the image is cropped to the panel shape. */
  focus?: [number, number];
  /** Extra zoom of the image inside the panel (1 = cover). */
  zoom?: number;
  /** Time the ink wipes in over the pencil sketch (omit: inked from the start). */
  ink?: number;
  /** Time the panel drains to navy duotone (reds kept). */
  duo?: number;
  /** Figure cut-out that spills over the border at `at`, while image and figure push in together. */
  breakout?: {src: string; at: number; push?: number};
  fx?: Fx[];
  /** Image aspect ratio (w/h) when it isn't Flow's 16:9 2K (portrait takes: 1536/2752). */
  ar?: number;
  /** Code-drawn panel: drawn instead of `src` (letters, maps, documents), wiped in like ink. */
  node?: React.FC<{t: number; w: number; h: number}>;
};

export type Bubble = {
  panel: string;
  /** Box centre, as a fraction of the panel. */
  at: [number, number];
  /** Tail tip, as a fraction of the panel. */
  tail: [number, number];
  text: string;
  t: number;
  until?: number;
  width?: number;
};

export type NarrBox = {
  panel: string;
  corner: 'tl' | 'tr' | 'bl' | 'br';
  text: string;
  t: number;
  width?: number;
  /** A word shown under a black redaction bar that slides off at `at`. */
  redact?: {word: string; at: number};
};
export type SfxText = {panel: string; at: [number, number]; text: string; t: number; rotate?: number; size?: number; color?: string};

/** A dossier card clipped onto a panel: a crop of a still as the photo, typed lines, optional stamp. */
export type Card = {
  panel: string;
  /** Card centre, as a fraction of the panel. */
  at: [number, number];
  t: number;
  photo: {src: string; c: [number, number]; z: number};
  lines: string[];
  stamp?: {text: string; at: number; color?: string};
  rotate?: number;
};

export type Page = {
  w: number;
  h: number;
  panels: Panel[];
  bubbles?: Bubble[];
  boxes?: NarrBox[];
  sfx?: SfxText[];
  cards?: Card[];
  /** Anything else drawn in board space on top of the page (covers, titles). */
  extra?: React.FC<{t: number; fps: number}>;
  /** Folder tab text on the case file under the page. */
  tab?: string;
};

/** Camera key: at time t (seconds) start moving to a panel (or the whole page). */
/** `z`/`at`: push in on a point of the panel (fractions of the panel), for a new framing inside a long shot. */
export type CamKey = {t: number; page: number; to: string | 'page'; move?: number; z?: number; at?: [number, number]};

type Rect = {x: number; y: number; w: number; h: number};

// ---------- helpers ----------

const MARGIN = 70;
const ease = Easing.bezier(0.65, 0, 0.35, 1);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Deterministic hash noise in 0–1. */
const rnd = (i: number, salt = 0) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Smooth flicker in 0–1 (a lamp or candle). */
const flick = (t: number, seed = 0) => 0.5 + 0.22 * Math.sin(t * 11 + seed) + 0.16 * Math.sin(t * 23.7 + seed * 2) + 0.12 * Math.sin(t * 37.3 + seed * 3);

const fit = (r: Rect, m: number) => {
  const s = Math.min(SW / (r.w + 2 * m), SH / (r.h + 2 * m));
  return {s, cx: r.x + r.w / 2, cy: r.y + r.h / 2};
};

/** Where the still sits inside its panel at time t (cover-fit, focus, slow drift, breakout push). */
const imageRect = (p: Panel, t: number) => {
  const [fx, fy] = p.focus ?? [0.5, 0.5];
  let z = p.zoom ?? 1;
  if (p.breakout) z *= 1 + (p.breakout.push ?? 0.1) * Easing.out(Easing.cubic)(clamp01((t - p.breakout.at) / 0.7));
  const ar = p.ar ?? IMG_AR;
  const coverW = Math.max(p.w, p.h * ar) * z;
  const drift = 1 + 0.025 * (0.5 + 0.5 * Math.sin(t * 0.35 + p.x * 0.001));
  const w = coverW * drift;
  const h = w / ar;
  const left = Math.min(0, Math.max(p.w - w, p.w / 2 - fx * w));
  const top = Math.min(0, Math.max(p.h - h, p.h / 2 - fy * h));
  return {left, top, w, h};
};

const sub = (src: string, dir: 'pencil' | 'duo') => `longform/apostoles/comic/${dir}/${src.split('/').pop()!.replace(/\.\w+$/, '')}.jpg`;

// ---------- living-panel effects (drawn in image space, percent units) ----------

const FxView: React.FC<{fx: Fx; t: number; seed: number}> = ({fx, t, seed}) => {
  if (fx.kind === 'rain') {
    const [bx, by, bw, bh] = fx.box ?? [0, 0, 1, 1];
    const n = fx.n ?? 70;
    const slant = fx.slant ?? 0.12;
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          ...(fx.mask ? {WebkitMaskImage: `url(${staticFile(fx.mask)})`, WebkitMaskSize: '100% 100%', maskImage: `url(${staticFile(fx.mask)})`, maskSize: '100% 100%'} : {}),
        }}
      >
        <defs>
          <clipPath id={`rc${seed}`}>
            <rect x={bx * 100} y={by * 100} width={bw * 100} height={bh * 100} />
          </clipPath>
        </defs>
        <g clipPath={`url(#rc${seed})`}>
          {Array.from({length: n}, (_, i) => {
            const sp = 0.9 + rnd(i, seed) * 0.8;
            const ph = ((t * sp + rnd(i, seed + 1)) % 1) * 1.2 - 0.1;
            const x = (bx + rnd(i, seed + 2) * bw) * 100;
            const y = (by + ph * bh) * 100;
            const len = 3 + rnd(i, seed + 3) * 5;
            return <line key={i} x1={x} y1={y} x2={x - slant * len} y2={y + len} stroke="rgba(214,226,255,0.5)" strokeWidth={1.6 + rnd(i, 9) * 1.4} vectorEffect="non-scaling-stroke" strokeLinecap="round" />;
          })}
        </g>
      </svg>
    );
  }
  if (fx.kind === 'leaves') {
    const n = fx.n ?? 12;
    const cols = [C.camel, C.oxblood, C.brown, '#d9a441'];
    return (
      <>
        {Array.from({length: n}, (_, i) => {
          const sp = 0.06 + rnd(i, seed) * 0.05;
          const ph = (t * sp + rnd(i, seed + 1)) % 1;
          const x = rnd(i, seed + 2) * 100 + Math.sin(t * 1.3 + i) * 4 + ph * 10;
          const y = ph * 115 - 10;
          const rot = t * (90 + rnd(i, 5) * 160) + i * 40;
          const flip = Math.cos(t * 3 + i);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: 26,
                height: 15,
                borderRadius: '60% 0 60% 0',
                background: cols[i % cols.length],
                border: `2.5px solid ${C.ink}`,
                transform: `rotate(${rot}deg) scaleY(${0.35 + 0.65 * Math.abs(flip)})`,
              }}
            />
          );
        })}
      </>
    );
  }
  if (fx.kind === 'steam') {
    return (
      <>
        {[0, 1, 2].map((i) => {
          const ph = (t * 0.45 + i / 3) % 1;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${fx.at[0] * 100}%`,
                top: `${fx.at[1] * 100}%`,
                width: 46,
                height: 110,
                transform: `translate(-50%, -100%) translate(${Math.sin(t * 2.2 + i * 2) * 14}px, ${-ph * 120}px) scale(${0.7 + ph * 0.8})`,
                background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,250,235,0.55), rgba(255,250,235,0) 70%)',
                opacity: Math.sin(ph * Math.PI) * 0.9,
              }}
            />
          );
        })}
      </>
    );
  }
  if (fx.kind === 'glow') {
    const r = (fx.r ?? 0.1) * 100;
    const k = (fx.strength ?? 0.6) * (0.75 + 0.5 * (flick(t, seed) - 0.5));
    return (
      <div
        style={{
          position: 'absolute',
          left: `${fx.at[0] * 100 - r}%`,
          top: `calc(${fx.at[1] * 100}% - ${r * IMG_AR}% * 0)`,
          width: `${r * 2}%`,
          aspectRatio: '1',
          transform: 'translateY(-50%)',
          background: `radial-gradient(circle, ${fx.color ?? 'rgba(255,196,110,0.85)'} 0%, rgba(255,170,80,0.25) 35%, rgba(255,160,60,0) 70%)`,
          mixBlendMode: 'screen',
          opacity: k,
        }}
      />
    );
  }
  if (fx.kind === 'embers') {
    const n = fx.n ?? 26;
    const w = (fx.w ?? 0.08) * 100;
    const H = (fx.h ?? 0.35) * 100;
    return (
      <>
        {Array.from({length: n}, (_, i) => {
          const sp = 0.35 + rnd(i, seed) * 0.5;
          const ph = (t * sp + rnd(i, seed + 1)) % 1;
          const x = fx.at[0] * 100 + (rnd(i, seed + 2) - 0.5) * w + Math.sin(t * 2.3 + i * 1.7) * 1.4 * ph + ph * 2.2;
          const y = fx.at[1] * 100 - ph * H;
          const sz = 5 + rnd(i, seed + 3) * 7;
          const o = Math.sin(Math.PI * Math.min(1, ph * 1.3)) * (0.6 + 0.4 * Math.sin(t * 17 + i));
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: sz,
                height: sz,
                borderRadius: '50%',
                background: i % 3 ? '#ffd27a' : '#ff8a3a',
                boxShadow: `0 0 ${sz * 1.6}px ${sz * 0.5}px rgba(255,150,60,0.75)`,
                opacity: Math.max(0, o),
              }}
            />
          );
        })}
      </>
    );
  }
  if (fx.kind === 'motes') {
    const [bx, by, bw, bh] = fx.box ?? [0, 0, 1, 1];
    const n = fx.n ?? 30;
    return (
      <>
        {Array.from({length: n}, (_, i) => {
          const x = (bx + bw * ((rnd(i, seed) + t * 0.012 * (rnd(i, seed + 4) - 0.3)) % 1)) * 100 + Math.sin(t * 0.6 + i) * 0.8;
          const y = (by + bh * ((rnd(i, seed + 1) + t * 0.018 * (rnd(i, seed + 5) - 0.5) + 1) % 1)) * 100 + Math.cos(t * 0.5 + i * 2) * 0.8;
          const sz = 3 + rnd(i, seed + 2) * 5;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: sz,
                height: sz,
                borderRadius: '50%',
                background: 'rgba(255,240,200,0.9)',
                boxShadow: `0 0 ${sz * 2}px rgba(255,230,170,0.7)`,
                opacity: 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 3.1)),
              }}
            />
          );
        })}
      </>
    );
  }
  if (fx.kind === 'shimmer') {
    const [bx, by, bw, bh] = fx.box;
    const n = fx.n ?? 40;
    return (
      <>
        {Array.from({length: n}, (_, i) => {
          const life = (t * (0.5 + rnd(i, seed) * 0.6) + rnd(i, seed + 1)) % 1;
          const cyc = Math.floor(t * (0.5 + rnd(i, seed) * 0.6) + rnd(i, seed + 1));
          const x = (bx + bw * rnd(i * 7 + cyc, seed + 2)) * 100;
          const y = (by + bh * rnd(i * 11 + cyc, seed + 3)) * 100;
          const len = 14 + rnd(i, seed + 4) * 30;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: len,
                height: 4,
                borderRadius: 2,
                background: 'rgba(255,248,220,0.95)',
                opacity: Math.sin(Math.PI * life) * 0.8,
                mixBlendMode: 'screen',
              }}
            />
          );
        })}
      </>
    );
  }
  // flicker: projector light on the whole image
  const s = fx.strength ?? 0.12;
  return <div style={{position: 'absolute', inset: 0, background: '#000', opacity: s * (1 - flick(t * 1.7, seed)) + (rnd(Math.floor(t * 12), seed) > 0.93 ? s : 0)}} />;
};

// ---------- panels ----------

const halftone: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundImage: 'radial-gradient(circle, rgba(60,30,12,0.95) 1.7px, rgba(0,0,0,0) 2.6px), radial-gradient(circle, rgba(60,30,12,0.95) 1.7px, rgba(0,0,0,0) 2.6px)',
  backgroundSize: '13px 13px, 13px 13px',
  backgroundPosition: '0 0, 6.5px 6.5px',
  mixBlendMode: 'multiply',
  opacity: 0.1,
};

const PanelView: React.FC<{p: Panel; t: number; idx: number}> = ({p, t, idx}) => {
  const r = imageRect(p, t);
  const duo = p.duo === undefined ? 0 : clamp01((t - p.duo) / 0.5);
  // ink wipe: a soft diagonal edge sweeping from top-left to bottom-right over 0.8 s
  const inkK = p.ink === undefined ? 1 : Easing.inOut(Easing.quad)(clamp01((t - p.ink) / 0.8));
  const edge = -20 + inkK * 140;
  const imgStyle: React.CSSProperties = {position: 'absolute', left: r.left, top: r.top, width: r.w, height: r.h};
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, overflow: 'hidden', background: C.cream}}>
      {p.node && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: inkK < 1 ? `linear-gradient(120deg, #000 ${edge - 12}%, rgba(0,0,0,0) ${edge}%)` : undefined,
            maskImage: inkK < 1 ? `linear-gradient(120deg, #000 ${edge - 12}%, rgba(0,0,0,0) ${edge}%)` : undefined,
          }}
        >
          <p.node t={t} w={p.w} h={p.h} />
        </div>
      )}
      {!p.node && inkK > 0 && (
        <div style={imgStyle}>
          <Img src={staticFile(p.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
          {duo > 0 && <Img src={staticFile(sub(p.src, 'duo'))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: duo}} />}
          {(p.fx ?? []).map((f, i) => (
            <FxView key={i} fx={f} t={t} seed={idx * 10 + i} />
          ))}
        </div>
      )}
      <div style={halftone} />
      {p.node && inkK < 1 && (
        // the document's pencil stage: itself shortly after it lands, as a faint blue-pencil ghost (no reveals yet)
        <div
          className="kth-sketch"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.5,
            mixBlendMode: 'multiply',
            filter: 'grayscale(1) contrast(1.5) brightness(1.15) sepia(1) hue-rotate(172deg) saturate(2.4)',
            WebkitMaskImage: `linear-gradient(120deg, rgba(0,0,0,0) ${edge - 12}%, #000 ${edge}%)`,
            maskImage: `linear-gradient(120deg, rgba(0,0,0,0) ${edge - 12}%, #000 ${edge}%)`,
          }}
        >
          <style>{'.kth-sketch, .kth-sketch * {color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important}'}</style>
          <p.node t={(p.ink ?? 0) + 0.9} w={p.w} h={p.h} />
        </div>
      )}
      {!p.node && inkK < 1 && (
        <div
          style={{
            ...imgStyle,
            WebkitMaskImage: `linear-gradient(120deg, rgba(0,0,0,0) ${edge - 12}%, #000 ${edge}%)`,
            maskImage: `linear-gradient(120deg, rgba(0,0,0,0) ${edge - 12}%, #000 ${edge}%)`,
          }}
        >
          <Img src={staticFile(sub(p.src, 'pencil'))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
        </div>
      )}
      <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 8px ${C.ink}`}} />
    </div>
  );
};

/** The figure that spills over the border: same transform as the panel's still, unclipped, drawn above the borders. */
const BreakoutView: React.FC<{p: Panel; t: number}> = ({p, t}) => {
  if (!p.breakout || t < p.breakout.at) return null;
  const r = imageRect(p, t);
  const k = clamp01((t - p.breakout.at) / 0.25);
  // only what lies outside the panel is drawn (inside, the panel already shows the same pixels), so no seams or doubled shadows
  // the hole stops short of the 8 px ink border, so the figure is drawn over the border too
  const ix = -r.left + 8;
  const iy = -r.top + 8;
  const iw = p.w - 16;
  const ih = p.h - 16;
  const hole = `polygon(evenodd, -9999px -9999px, 99999px -9999px, 99999px 99999px, -9999px 99999px, -9999px -9999px, ${ix}px ${iy}px, ${ix + iw}px ${iy}px, ${ix + iw}px ${iy + ih}px, ${ix}px ${iy + ih}px, ${ix}px ${iy}px)`;
  const base: React.CSSProperties = {position: 'absolute', left: p.x + r.left, top: p.y + r.top, width: r.w, height: r.h, opacity: k};
  return (
    <>
      <div style={{...base, transform: 'translate(16px, 16px)', clipPath: hole, filter: 'brightness(0)', opacity: 0.75 * k}}>
        <Img src={staticFile(p.breakout.src)} style={{width: '100%', height: '100%'}} />
      </div>
      <div style={{...base, clipPath: hole}}>
        <Img src={staticFile(p.breakout.src)} style={{width: '100%', height: '100%'}} />
      </div>
    </>
  );
};

const pop = (frame: number, start: number, fps: number) =>
  interpolate(frame, [start, start + 0.22 * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.2))});

const BUBBLE_FILL = '#fffaee';

const BubbleView: React.FC<{b: Bubble; p: Panel; frame: number; fps: number}> = ({b, p, frame, fps}) => {
  const start = b.t * fps;
  if (frame < start) return null;
  const out = b.until ? interpolate(frame, [b.until * fps, b.until * fps + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const k = pop(frame, start, fps);
  const cx = p.x + b.at[0] * p.w;
  const cy = p.y + b.at[1] * p.h;
  const tx = p.x + b.tail[0] * p.w;
  const ty = p.y + b.tail[1] * p.h;
  const width = b.width ?? 520;
  // a curved tail: wide where it joins the bubble, bent like a hand-drawn one
  const ang = Math.atan2(ty - cy, tx - cx);
  const base = 40;
  const nx = Math.cos(ang + Math.PI / 2);
  const ny = Math.sin(ang + Math.PI / 2);
  const mx = (cx + tx) / 2 + nx * 30;
  const my = (cy + ty) / 2 + ny * 30;
  const tail = `M ${cx + nx * base} ${cy + ny * base} Q ${mx} ${my} ${tx} ${ty} Q ${mx - nx * 20} ${my - ny * 20} ${cx - nx * base} ${cy - ny * base} Z`;
  const tf = `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`;
  // the bubble text sways a hair, like it is being said
  const wob = Math.sin(frame / fps * 5) * 0.8;
  const textStyle: React.CSSProperties = {
          position: 'absolute',
          left: cx,
          top: cy,
          width,
          transform: `translate(-50%, -50%) scale(${k}) rotate(${wob}deg)`,
          background: BUBBLE_FILL,
          border: `8px solid ${C.ink}`,
          borderRadius: '50%',
          padding: '48px 58px',
          textAlign: 'center',
          fontFamily: FONT.type,
          fontWeight: 700,
          fontSize: 68,
          lineHeight: 1.08,
          color: C.ink,
          letterSpacing: 0.5,
          boxShadow: '12px 12px 0 rgba(20,12,10,0.35)',
        };
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: out}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={tail} transform={tf} fill={BUBBLE_FILL} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={textStyle}>
        {b.text}
      </div>
      {/* fill-only tail on top hides the bubble's border where the tail joins it; the text is drawn again above it */}
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={tail} transform={`${tf} translate(${cx} ${cy}) scale(0.93) translate(${-cx} ${-cy})`} fill={BUBBLE_FILL} />
      </svg>
      <div style={{...textStyle, background: 'transparent', borderColor: 'transparent', boxShadow: 'none'}}>{b.text}</div>
    </div>
  );
};

const NarrBoxView: React.FC<{b: NarrBox; p: Panel; frame: number; fps: number}> = ({b, p, frame, fps}) => {
  const start = b.t * fps;
  if (frame < start) return null;
  const k = interpolate(frame, [start, start + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const n = Math.floor(interpolate(frame, [start, start + (b.text.length / 28) * fps], [0, b.text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const inset = 30;
  const pos: React.CSSProperties = {
    ...(b.corner[0] === 't' ? {top: p.y + inset} : {top: p.y + p.h - inset}),
    ...(b.corner[1] === 'l' ? {left: p.x + inset} : {left: p.x + p.w - inset}),
    transform: `translate(${b.corner[1] === 'r' ? '-100%' : '0'}, ${b.corner[0] === 'b' ? '-100%' : '0'}) translateY(${(1 - k) * (b.corner[0] === 't' ? -20 : 20)}px)`,
  };
  let body: React.ReactNode = (
    <>
      {b.text.slice(0, n)}
      <span style={{opacity: 0}}>{b.text.slice(n)}</span>
    </>
  );
  if (b.redact) {
    const i = b.text.indexOf(b.redact.word);
    const bar = 1 - Easing.inOut(Easing.cubic)(clamp01((frame - b.redact.at * fps) / 8));
    body = (
      <>
        {b.text.slice(0, i)}
        <span style={{position: 'relative', display: 'inline-block'}}>
          {b.redact.word}
          <span style={{position: 'absolute', left: -6, right: -6, top: 4, bottom: 2, background: C.ink, transformOrigin: '100% 50%', transform: `scaleX(${bar})`}} />
        </span>
        {b.text.slice(i + b.redact.word.length)}
      </>
    );
  }
  return (
    <div
      style={{
        position: 'absolute',
        ...pos,
        opacity: k,
        width: 'max-content',
        maxWidth: b.width ?? 800,
        background: C.cream,
        border: `6px solid ${C.ink}`,
        boxShadow: `10px 10px 0 rgba(20,12,10,0.85)`,
        padding: '20px 34px 18px',
        fontFamily: FONT.type,
        fontWeight: 700,
        fontSize: 58,
        lineHeight: 1.15,
        color: C.typeInk,
        overflow: 'hidden',
      }}
    >
      <Paper opacity={0.5} />
      <span style={{position: 'relative'}}>{body}</span>
    </div>
  );
};

const SfxView: React.FC<{s: SfxText; p: Panel; frame: number; fps: number}> = ({s, p, frame, fps}) => {
  const start = s.t * fps;
  if (frame < start) return null;
  const k = pop(frame, start, fps);
  const size = s.size ?? 150;
  return (
    <div
      style={{
        position: 'absolute',
        left: p.x + s.at[0] * p.w,
        top: p.y + s.at[1] * p.h,
        transform: `translate(-50%, -50%) rotate(${s.rotate ?? -8}deg) scale(${k})`,
        fontFamily: SFXFONT,
        fontSize: size,
        letterSpacing: 4,
        color: s.color ?? C.camel,
        WebkitTextStroke: `${size * 0.07}px ${C.ink}`,
        paintOrder: 'stroke fill',
        textShadow: `${size * 0.06}px ${size * 0.06}px 0 ${C.ink}`,
        whiteSpace: 'nowrap',
      }}
    >
      {s.text}
    </div>
  );
};

const CardView: React.FC<{c: Card; p: Panel; frame: number; fps: number}> = ({c, p, frame, fps}) => {
  const start = c.t * fps;
  if (frame < start) return null;
  const k = Easing.out(Easing.back(1.4))(clamp01((frame - start) / (0.45 * fps)));
  const W = 560;
  const rot = (c.rotate ?? -4) + (1 - k) * 18;
  const lineStart = start + 0.35 * fps;
  return (
    <div
      style={{
        position: 'absolute',
        left: p.x + c.at[0] * p.w,
        top: p.y + c.at[1] * p.h,
        width: W,
        transform: `translate(-50%, -50%) translate(${(1 - k) * -300}px, ${(1 - k) * 200}px) rotate(${rot}deg)`,
        opacity: clamp01(k * 2),
        background: C.cream,
        border: `5px solid ${C.ink}`,
        boxShadow: '16px 16px 0 rgba(20,12,10,0.8)',
        padding: 26,
      }}
    >
      <Paper opacity={0.6} />
      <div
        style={{
          position: 'relative',
          height: 400,
          border: `5px solid ${C.ink}`,
          backgroundImage: `url(${staticFile(c.photo.src)})`,
          backgroundSize: `${c.photo.z * 100}% auto`,
          backgroundPosition: `${c.photo.c[0] * 100}% ${c.photo.c[1] * 100}%`,
          filter: 'sepia(0.25) contrast(1.05)',
        }}
      />
      <div style={{position: 'relative', marginTop: 18, fontFamily: FONT.type, fontWeight: 500, color: C.typeInk, fontSize: 38, lineHeight: 1.25}}>
        {c.lines.map((l, i) => {
          const n = Math.floor(clamp01((frame - lineStart - i * 0.45 * fps) / (0.04 * fps * l.length)) * l.length);
          return (
            <div key={i} style={{fontSize: i === 0 ? 54 : 38, fontFamily: i === 0 ? FONT.stamp : FONT.type, fontWeight: i === 0 ? 900 : 500, letterSpacing: i === 0 ? 2 : 0, fontStyle: i === 0 ? 'normal' : 'italic'}}>
              {l.slice(0, n)}
              <span style={{opacity: 0}}>{l.slice(n) || ' '}</span>
            </div>
          );
        })}
      </div>
      {/* paper clip */}
      <div style={{position: 'absolute', top: -46, left: 70, width: 40, height: 120, border: '7px solid #b08a4a', borderRadius: 22, boxShadow: '4px 4px 0 rgba(0,0,0,0.4)'}} />
      {c.stamp && frame >= c.stamp.at * fps && (
        <div
          style={{
            position: 'absolute',
            right: 20,
            bottom: 150,
            transform: `rotate(-14deg) scale(${interpolate(frame, [c.stamp.at * fps, c.stamp.at * fps + 4], [1.6, 1], {extrapolateRight: 'clamp'})})`,
            color: c.stamp.color ?? C.oxblood,
            border: `6px solid ${c.stamp.color ?? C.oxblood}`,
            padding: '6px 18px 0',
            fontFamily: FONT.stamp,
            fontWeight: 900,
            fontSize: c.stamp.text.length > 12 ? 44 : 58,
            letterSpacing: 3,
            whiteSpace: 'nowrap',
            mixBlendMode: 'multiply',
            opacity: 0.9,
          }}
        >
          {c.stamp.text}
        </div>
      )}
    </div>
  );
};

const PageView: React.FC<{page: Page; t: number; frame: number; fps: number}> = ({page, t, frame, fps}) => {
  const byId = Object.fromEntries(page.panels.map((p) => [p.id, p]));
  const Extra = page.extra;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: page.w, height: page.h}}>
      <div style={{position: 'absolute', inset: 0, background: C.cream, boxShadow: '26px 30px 0 rgba(0,0,0,0.55)'}}>
        <Paper opacity={0.75} />
      </div>
      {page.panels.map((p, i) => (
        <PanelView key={p.id} p={p} t={t} idx={i} />
      ))}
      {page.panels.map((p) => (
        <BreakoutView key={'bo' + p.id} p={p} t={t} />
      ))}
      {(page.sfx ?? []).map((s, i) => (
        <SfxView key={'s' + i} s={s} p={byId[s.panel]} frame={frame} fps={fps} />
      ))}
      {(page.cards ?? []).map((c, i) => (
        <CardView key={'c' + i} c={c} p={byId[c.panel]} frame={frame} fps={fps} />
      ))}
      {(page.boxes ?? []).map((b, i) => (
        <NarrBoxView key={'n' + i} b={b} p={byId[b.panel]} frame={frame} fps={fps} />
      ))}
      {(page.bubbles ?? []).map((b, i) => (
        <BubbleView key={'b' + i} b={b} p={byId[b.panel]} frame={frame} fps={fps} />
      ))}
      {Extra && <Extra t={t} fps={fps} />}
    </div>
  );
};

// ---------- camera ----------

const targetOf = (pages: Page[], k: CamKey) => {
  const page = pages[k.page];
  if (k.to === 'page') return fit({x: 0, y: 0, w: page.w, h: page.h}, 150);
  const p = page.panels.find((x) => x.id === k.to);
  if (!p) throw new Error(`no panel ${k.to}`);
  const f = fit(p, MARGIN);
  if (!k.z && !k.at) return f;
  const s = f.s * (k.z ?? 1);
  const [ax, ay] = k.at ?? [0.5, 0.5];
  // keep the view inside the panel where it can be
  const hw = SW / 2 / s;
  const hh = SH / 2 / s;
  const clampTo = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
  return {s, cx: clampTo(p.x + ax * p.w, p.x + hw - 20, p.x + p.w - hw + 20), cy: clampTo(p.y + ay * p.h, p.y + hh - 20, p.y + p.h - hh + 20)};
};

const cameraAt = (pages: Page[], keys: CamKey[], pageIdx: number, t: number) => {
  const ks = keys.filter((k) => k.page === pageIdx);
  let i = 0;
  while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
  const cur = targetOf(pages, ks[i]);
  const prev = i > 0 ? targetOf(pages, ks[i - 1]) : cur;
  const move = ks[i].move ?? 0.7;
  const k = i > 0 ? ease(clamp01((t - ks[i].t) / move)) : 1;
  const held = Math.max(0, t - ks[i].t - (i > 0 ? move : 0));
  const push = 1 + 0.045 * Math.min(1, held / 6);
  // zoom in log space; the move arcs out a little (a pull-out mid-move) so long moves read as travel
  const arc = i > 0 && ks[i].to !== 'page' && ks[i - 1].to !== 'page' ? Math.sin(k * Math.PI) * 0.1 : 0;
  const s = Math.exp(Math.log(prev.s) + (Math.log(cur.s) - Math.log(prev.s)) * k) * (k >= 1 ? push : 1) * (1 - arc);
  const cx = prev.cx + (cur.cx - prev.cx) * k;
  const cy = prev.cy + (cur.cy - prev.cy) * k;
  return {s, cx, cy, pageS: targetOf(pages, {t: 0, page: pageIdx, to: 'page'}).s};
};

/** Directional motion blur + red/cyan print misregistration, driven by camera speed (screen px per frame). */
export const MotionFilter: React.FC<{id: string; vx: number; vy: number}> = ({id, vx, vy}) => {
  const sp = Math.hypot(vx, vy);
  const bl = Math.min(16, sp * 0.13);
  const bx = sp > 0 ? (Math.abs(vx) / sp) * bl : 0;
  const by = sp > 0 ? (Math.abs(vy) / sp) * bl : 0;
  const off = Math.min(12, sp * 0.08);
  const ox = sp > 0 ? (vx / sp) * off : 0;
  const oy = sp > 0 ? (vy / sp) * off : 0;
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} result="b" />
        <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={ox} dy={oy} result="ro" />
        <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
        <feBlend in="ro" in2="gb" mode="screen" />
      </filter>
    </svg>
  );
};

/** Comic action lines along the move. */
const SpeedLines: React.FC<{vx: number; vy: number; frame: number}> = ({vx, vy, frame}) => {
  const sp = Math.hypot(vx, vy);
  const o = clamp01((sp - 18) / 40);
  if (o <= 0) return null;
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  return (
    <AbsoluteFill style={{opacity: o * 0.55, pointerEvents: 'none'}}>
      <svg viewBox="-1100 -1100 2200 2200" style={{position: 'absolute', left: SW / 2 - 1100, top: SH / 2 - 1100, width: 2200, height: 2200, transform: `rotate(${ang}deg)`}}>
        {Array.from({length: 26}, (_, i) => {
          const y = (rnd(i, Math.floor(frame / 2)) - 0.5) * 1400;
          const x = (rnd(i + 50, Math.floor(frame / 2)) - 0.5) * 1600;
          const len = 300 + rnd(i + 99, 3) * 600;
          return <line key={i} x1={x - len / 2} y1={y} x2={x + len / 2} y2={y} stroke={i % 3 ? C.cream : C.ink} strokeWidth={2 + rnd(i, 7) * 5} strokeLinecap="round" opacity={0.7} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** The desk the case file lies on: dark wood under a warm lamp pool, in board space so it moves with the camera. */
const Desk: React.FC<{page: Page}> = ({page}) => (
  <>
  <div
    style={{
      position: 'absolute',
      left: -page.w * 1.5,
      top: -page.h * 1.5,
      width: page.w * 4,
      height: page.h * 4,
      background: `radial-gradient(ellipse 30% 34% at 52% 46%, rgba(255,186,100,0.26), rgba(255,186,100,0) 100%),
        repeating-linear-gradient(91deg, #1f130b 0px, #28180d 70px, #1b1009 150px, #241509 210px),
        #1c1108`,
    }}
  />
    {/* the case file under the page */}
      {/* the leather book under the page, gold-tooled border, the chapter on a ribbon tab */}
      <div style={{position: 'absolute', left: -150, top: 70, width: page.w + 260, height: page.h + 120, background: '#5a2f17', transform: 'rotate(-2.2deg)', boxShadow: '40px 46px 0 rgba(0,0,0,0.5)'}}>
        <Paper opacity={0.9} />
        <div style={{position: 'absolute', inset: 34, border: `6px solid ${C.goldDeep}`, opacity: 0.55}} />
        {page.tab && (
          <div style={{position: 'absolute', right: 200, top: -130, minWidth: 820, padding: '0 50px', height: 140, background: C.oxblood, borderRadius: '18px 18px 0 0', fontFamily: FONT.stamp, fontWeight: 900, fontSize: 76, color: C.gold, textAlign: 'center', lineHeight: '150px', letterSpacing: 6, whiteSpace: 'nowrap'}}>
            {page.tab}
          </div>
        )}
      </div>
  </>
);

const PageCamera: React.FC<{pages: Page[]; keys: CamKey[]; idx: number; t: number; frame: number; fps: number; bare?: boolean; fxOn?: boolean; tilt?: number}> = ({
  pages,
  keys,
  idx,
  t,
  frame,
  fps,
  bare,
  fxOn = true,
  tilt = 1,
}) => {
  const cam = cameraAt(pages, keys, idx, t);
  const was = cameraAt(pages, keys, idx, t - 1 / fps);
  // screen-space velocity of the board centre point plus zoom speed
  const vx = fxOn ? -(cam.cx - was.cx) * cam.s : 0;
  const vy = fxOn ? -(cam.cy - was.cy) * cam.s : 0;
  const vz = fxOn ? Math.abs(Math.log(cam.s / was.s)) * 900 : 0;
  const vzx = vx + Math.sign(vx || 1) * vz * 0.3;
  // pulled back = the page tilts on the desk; zoomed in = flat
  const zout = tilt * clamp01((Math.log(0.8) - Math.log(cam.s)) / (Math.log(0.8) - Math.log(cam.pageS)));
  const bank = Math.max(-1.6, Math.min(1.6, vx / 45));
  const hand = bare ? 0 : 1;
  const hx = hand * (Math.sin(t * 0.7) * 6 + Math.sin(t * 1.31) * 3);
  const hy = hand * (Math.cos(t * 0.53) * 5 + Math.sin(t * 1.7) * 2);
  const hr = hand * Math.sin(t * 0.41) * 0.25;
  const fid = `mb${idx}`;
  const moving = Math.hypot(vzx, vy) > 1.5;
  return (
    <AbsoluteFill style={{background: bare ? 'transparent' : '#140b06', perspective: 1900}}>
      {moving && <MotionFilter id={fid} vx={vzx} vy={vy} />}
      <AbsoluteFill style={{filter: moving ? `url(#${fid})` : undefined}}>
        <AbsoluteFill style={{transform: `translate(${hx}px, ${hy}px) rotate(${hr + bank}deg) rotateX(${zout * 16}deg) rotateZ(${-zout * 3}deg) scale(${1 + zout * 0.12})`}}>
          <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${SW / 2}px, ${SH / 2}px) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`}}>
            {!bare && <Desk page={pages[idx]} />}
            <PageView page={pages[idx]} t={t} frame={frame} fps={fps} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {fxOn && <SpeedLines vx={vzx} vy={vy} frame={frame} />}
    </AbsoluteFill>
  );
};

/**
 * The board: pages in order, camera keys, page turns. A page turn starts at the first key of the next page and takes
 * `turn` seconds: the old page lifts on its left edge and folds over, revealing the new page under it. Pull the old page
 * back to 'page' first and open the new one on 'page' too, so the turn reads as a real page on the desk.
 */
export const ComicBoard: React.FC<{pages: Page[]; keys: CamKey[]; turn?: number; time?: number}> = ({pages, keys, turn = 0.9, time}) => {
  const curFrame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  SW = width;
  SH = height;
  const t = time ?? curFrame / fps;
  const frame = Math.round(t * fps);
  const starts = pages.map((_, i) => Math.min(...keys.filter((k) => k.page === i).map((k) => k.t)));
  let cur = 0;
  while (cur + 1 < pages.length && starts[cur + 1] <= t) cur++;
  const turning = cur > 0 && t < starts[cur] + turn;
  // the desk tilt eases out before a page turn and back in after it, so the turning page lines up with the flat maths
  let tilt = 1;
  for (let i = 1; i < starts.length; i++) {
    const a = starts[i];
    if (t < a) tilt = Math.min(tilt, clamp01((a - t) / 0.7));
    else if (t < a + turn) tilt = 0;
    else tilt = Math.min(tilt, clamp01((t - a - turn) / 0.7));
  }
  tilt = Easing.inOut(Easing.quad)(tilt);
  if (!turning) return <PageCamera pages={pages} keys={keys} idx={cur} t={t} frame={frame} fps={fps} tilt={tilt} />;
  const k = Easing.inOut(Easing.cubic)((t - starts[cur]) / turn);
  const tPrev = starts[cur];
  const old = cameraAt(pages, keys, cur - 1, tPrev);
  // the turning page is drawn flat (no desk tilt) so its spine lines up with the screen maths below
  const spine = SW / 2 - old.cx * old.s;
  const top = SH / 2 - old.cy * old.s;
  const pw = pages[cur - 1].w * old.s;
  const ph = pages[cur - 1].h * old.s;
  return (
    <AbsoluteFill style={{perspective: 2400, perspectiveOrigin: `${spine}px 50%`}}>
      <PageCamera pages={pages} keys={keys} idx={cur} t={t} frame={frame} fps={fps} tilt={0} />
      <div style={{position: 'absolute', left: spine, top, width: pw, height: ph, background: `linear-gradient(90deg, rgba(0,0,0,${0.5 * Math.sin(k * Math.PI)}) 0%, rgba(0,0,0,0) ${30 + 70 * (1 - k)}%)`}} />
      <AbsoluteFill style={{transformOrigin: `${spine}px 50%`, transform: `rotateY(${-k * 180}deg)`, backfaceVisibility: 'hidden'}}>
        <PageCamera pages={pages} keys={keys} idx={cur - 1} t={tPrev} frame={Math.round(tPrev * fps)} fps={fps} bare fxOn={false} tilt={0} />
        {/* light sliding across the curling paper */}
        <div
          style={{
            position: 'absolute',
            left: spine,
            top,
            width: pw,
            height: ph,
            background: `linear-gradient(90deg, rgba(0,0,0,0) 20%, rgba(255,240,210,${0.35 * Math.sin(k * Math.PI)}) ${60 + 30 * k}%, rgba(0,0,0,${0.55 * k}) 100%)`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
