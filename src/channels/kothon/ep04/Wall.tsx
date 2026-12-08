/**
 * FILE 004 · the wanted wall: the list's hub (Dec 2026).
 *
 * A cork board in a dark office, six dossier cards (the Flow portraits as aged prints, paper-clipped, red-pinned,
 * typed), red string from Eichmann to every other man, and one desk lamp that clicks on and swings to whatever the
 * camera looks at. Between entries the camera comes back here, the finished card gets its stamp, and the camera
 * dives into the next card's photo, which comes to colour (the hand-off to that entry's comic pages).
 *
 * Depth without a 3D engine: every layer has a depth `z` and slides against the camera by it (parallax); the whole
 * board turns a few degrees toward where the camera is (it's a real wall, seen from a real room); soft shadows fall
 * away from the lamp, so they swing when the lamp does. Screen layers on top: the lamp's beam with dust in it,
 * cigarette smoke, motion blur on whips, grain and vignette.
 *
 * Everything is timed in NARRATION seconds (`nt`); the episode maps video time to narration time.
 */
import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile} from 'remotion';
import {C, FONT, Paper} from '../look';
import {MotionFilter} from '../comic/ComicBoard';

const SW = 1920;
const SH = 1080;
export const BW = 3200;
export const BH = 1800;
const IMG_AR = 2752 / 1536;

const ease = Easing.bezier(0.65, 0, 0.35, 1);
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- data ----------

export type WallCard = {
  n: number;
  name: string;
  sub: string;
  born: string;
  /** portrait (16:9 Flow bust) or, for the one they missed, a transparent cut-out drawn as a silhouette */
  img?: string;
  silhouette?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  z: number;
};

export const CARDS: WallCard[] = [
  {n: 1, name: 'ADOLF EICHMANN', sub: 'alias RICARDO KLEMENT', born: 'b. 1906', img: 'kothon/thumbs/ep04-p1.jpg', x: 1600, y: 650, w: 600, h: 790, rot: -1.5, z: 14},
  {n: 2, name: 'HERBERTS CUKURS', sub: '"THE BUTCHER OF RIGA"', born: 'b. 1900', img: 'kothon/thumbs/ep04-p2.jpg', x: 610, y: 1290, w: 520, h: 690, rot: 2.6, z: 11},
  {n: 3, name: 'HEINRICH MÜLLER', sub: 'CHIEF OF THE GESTAPO', born: 'b. 1900', img: 'kothon/thumbs/ep04-p3.jpg', x: 640, y: 500, w: 520, h: 690, rot: -4, z: 10},
  {n: 4, name: 'ALOIS BRUNNER', sub: 'alias GEORG FISCHER', born: 'b. 1912', img: 'kothon/thumbs/ep04-p4.jpg', x: 2560, y: 510, w: 520, h: 690, rot: 3.4, z: 12},
  {n: 5, name: 'OTTO SKORZENY', sub: '"SCARFACE"', born: 'b. 1908', img: 'kothon/thumbs/ep04-p5.jpg', x: 1560, y: 1400, w: 520, h: 690, rot: -2.2, z: 13},
  {n: 6, name: 'JOSEF MENGELE', sub: '"THE ANGEL OF DEATH"', born: 'b. 1911', silhouette: 'kothon/comic/cut/ep04-p6.png', x: 2590, y: 1310, w: 520, h: 690, rot: -3.2, z: 9},
];

/** Loose paper on the board between the cards (all invented, nothing legible beyond a few typed words). */
type Scrap = {kind: 'note' | 'clip'; x: number; y: number; w: number; h: number; rot: number; z: number; lines: string[]};
const SCRAPS: Scrap[] = [
  {kind: 'note', x: 2130, y: 1000, w: 360, h: 210, rot: -6, z: 6, lines: ['BUS 203', 'GARIBALDI ST.', '19:40 ?']},
  {kind: 'clip', x: 1060, y: 1130, w: 420, h: 330, rot: 5, z: 5, lines: ['NAZI FUGITIVES', 'STILL AT LARGE']},
  {kind: 'note', x: 1090, y: 270, w: 330, h: 190, rot: 4, z: 7, lines: ['SÃO PAULO', 'MONTEVIDEO', 'DAMASCUS']},
];

export type WallKey = {
  t: number;
  /** a card number (1–6), 'all', or an explicit framing in board px */
  to: number | 'all' | {cx: number; cy: number; s: number};
  /** 'card' frames the whole card; 'photo' fills the screen with its photo (the dive) */
  on?: 'card' | 'photo';
  /** seconds to get there (0 = cut) */
  move?: number;
  /** extra zoom on the target */
  zoom?: number;
};

export type WallProps = {
  nt: number;
  keys: WallKey[];
  /** narration time the lamp clicks on (dark before) */
  lampOn?: number;
  /** narration time each pin pops (card order) */
  pins?: number[];
  /** narration time the strings start drawing */
  strings?: number;
  /** narration time the grease-pencil circle and "?" go round card 6 */
  circle?: number;
  /** stamps: card number, text, narration time of the slam */
  stamps?: {n: number; text: string; t: number}[];
  /** narration time a dive starts bringing its photo to colour (per card) */
  colour?: {n: number; t: number}[];
};

// ---------- camera ----------

type Cam = {cx: number; cy: number; s: number};

const photoRect = (c: WallCard) => {
  const pad = c.w * 0.07;
  const top = c.h * 0.11;
  const pw = c.w - pad * 2;
  const ph = pw * 0.86;
  return {x: c.x - c.w / 2 + pad, y: c.y - c.h / 2 + top, w: pw, h: ph};
};

const frameOf = (k: WallKey): Cam => {
  if (k.to === 'all') return {cx: BW / 2, cy: BH / 2, s: (SH / (BH + 320)) * (k.zoom ?? 1)};
  if (typeof k.to === 'object') return k.to;
  const c = CARDS[k.to - 1];
  if (k.on === 'photo') {
    const p = photoRect(c);
    return {cx: p.x + p.w / 2, cy: p.y + p.h / 2, s: Math.max(SW / p.w, SH / p.h) * 1.04 * (k.zoom ?? 1)};
  }
  return {cx: c.x, cy: c.y, s: ((SH * 0.86) / c.h) * (k.zoom ?? 1)};
};

const cameraAt = (keys: WallKey[], t: number): Cam & {k: number} => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const cur = frameOf(keys[i]);
  if (i === 0 || (keys[i].move ?? 0.6) === 0) return {...cur, k: 1};
  // the move starts from wherever the previous move had got to (so a new key can interrupt a slow one)
  const prev = cameraAt(keys.slice(0, i), keys[i].t);
  const move = keys[i].move ?? 0.6;
  const k = ease(clamp01((t - keys[i].t) / move));
  // slow push while holding, so the wall never sits still
  const held = Math.max(0, t - keys[i].t - move);
  const push = 1 + 0.035 * Math.min(1, held / 5);
  const s = Math.exp(Math.log(prev.s) + (Math.log(cur.s) - Math.log(prev.s)) * k) * (k >= 1 ? push : 1 + (push - 1) * k);
  return {cx: prev.cx + (cur.cx - prev.cx) * k, cy: prev.cy + (cur.cy - prev.cy) * k, s, k};
};

/** The lamp follows the camera's target, slower than the camera (someone swings it over). */
const lampAt = (keys: WallKey[], t: number) => {
  // fast card-to-card moves (the litany) keep the light nearly on the camera, or the card lands in the dark
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const lag = (keys[i].move ?? 0.6) < 0.6 ? 0.07 : 0.28;
  const a = cameraAt(keys, t - lag);
  const b = cameraAt(keys, t - lag * 2);
  return {x: (a.cx * 2 + b.cx) / 3 - 120, y: (a.cy * 2 + b.cy) / 3 - 160};
};

const lampLevel = (t: number, on?: number) => {
  if (on === undefined) return 1;
  if (t < on) return 0.07;
  const d = t - on;
  // a fluorescent-style catch: two stutters, then steady with a faint breathing flicker
  const stutter = d < 0.09 ? 0.85 : d < 0.16 ? 0.25 : d < 0.24 ? 0.95 : d < 0.3 ? 0.45 : 1;
  return stutter * (0.97 + 0.03 * Math.sin(t * 37) * Math.sin(t * 13.3));
};

// ---------- pieces ----------

const Pin: React.FC<{x: number; y: number; pop: number; lx: number; ly: number}> = ({x, y, pop, lx, ly}) => {
  const sx = Math.max(-1, Math.min(1, (x - lx) / 900)) * 16;
  const sy = Math.max(-1, Math.min(1, (y - ly) / 700)) * 16 + 8;
  const k = 1 + 0.5 * Math.sin(clamp01(pop) * Math.PI);
  return (
    <svg width={120} height={120} viewBox="-60 -60 120 120" style={{position: 'absolute', left: x - 60, top: y - 60, overflow: 'visible', transform: `scale(${k})`}}>
      <ellipse cx={sx} cy={sy} rx={17} ry={15} fill="rgba(0,0,0,0.45)" style={{filter: 'blur(4px)'}} />
      <circle r={17} fill="#a3150f" />
      <circle r={13} fill="#d22a1d" />
      <ellipse cx={-5} cy={-6} rx={6} ry={4} fill="rgba(255,235,220,0.75)" />
    </svg>
  );
};

const Clip: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={70} height={170} viewBox="0 0 60 150" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <path d="M18 140 V24 a12 12 0 0 1 24 0 V120 a8 8 0 0 1 -16 0 V40" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={7} transform="translate(6,7)" />
    <path d="M18 140 V24 a12 12 0 0 1 24 0 V120 a8 8 0 0 1 -16 0 V40" fill="none" stroke="#b9b6ae" strokeWidth={7} strokeLinecap="round" />
    <path d="M20 132 V26 a10 10 0 0 1 10 -10" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2} />
  </svg>
);

const halftone: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundImage: 'radial-gradient(circle, rgba(20,14,10,0.35) 0.9px, rgba(0,0,0,0) 1.3px)',
  backgroundSize: '5px 5px',
  mixBlendMode: 'multiply',
};

const CardView: React.FC<{c: WallCard; colour: number; stamp?: {text: string; t: number}; circle?: number; nt: number}> = ({c, colour, stamp, circle, nt}) => {
  const p = photoRect(c);
  const px = p.x - (c.x - c.w / 2);
  const py = p.y - (c.y - c.h / 2);
  // portrait crop: the face fills the print
  const ih = p.h * 1.55;
  const iw = ih * IMG_AR;
  const ty = c.h * 0.11 + p.h + 26;
  const grey = 1 - colour;
  return (
    <div style={{position: 'absolute', left: c.x - c.w / 2, top: c.y - c.h / 2, width: c.w, height: c.h, transform: `rotate(${c.rot}deg)`}}>
      {/* manila stock */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #e4c38b 0%, #d8b175 55%, #caa065 100%)', borderRadius: 6, overflow: 'hidden'}}>
        <Paper opacity={0.7} />
        <div style={{position: 'absolute', left: 0, right: 0, top: c.h * 0.055, height: 2, background: 'rgba(120,70,30,0.25)'}} />
      </div>
      <div style={{position: 'absolute', left: c.w * 0.07, top: c.h * 0.022, fontFamily: FONT.type, fontSize: c.w * 0.05, color: 'rgba(40,20,12,0.75)'}}>FILE 004 / {String(c.n).padStart(2, '0')}</div>
      <div style={{position: 'absolute', right: c.w * 0.06, top: -c.h * 0.006, fontFamily: FONT.stamp, fontSize: c.w * 0.1, color: 'rgba(40,20,12,0.8)'}}>{String(c.n).padStart(2, '0')}</div>
      {/* the print: white border, aged b/w, comes to colour on the dive */}
      <div style={{position: 'absolute', left: px - 12, top: py - 12, width: p.w + 24, height: p.h + 24, background: '#efe9dc', boxShadow: '4px 6px 10px rgba(0,0,0,0.35)'}}>
        <div style={{position: 'absolute', left: 12, top: 12, width: p.w, height: p.h, overflow: 'hidden', background: c.silhouette ? '#3b1e19' : '#222'}}>
          {c.img ? (
            <Img
              src={staticFile(c.img)}
              style={{position: 'absolute', height: ih, width: iw, left: p.w / 2 - iw * 0.5, top: p.h / 2 - ih * 0.4, filter: `grayscale(${grey}) sepia(${0.35 * grey}) contrast(${1 + 0.18 * grey}) brightness(${1 - 0.06 * grey})`}}
            />
          ) : null}
          {c.silhouette ? (
            <>
              <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 50% 40%, #6b2a22, #2a1210)'}} />
              <Img src={staticFile(c.silhouette)} style={{position: 'absolute', left: '50%', bottom: -p.h * 0.05, height: p.h * 1.05, transform: 'translateX(-50%)', filter: 'brightness(0)'}} />
            </>
          ) : null}
          {grey > 0.02 ? <div style={{...halftone, opacity: grey}} /> : null}
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(30,18,8,0.45) 100%)', opacity: 0.4 + 0.6 * grey}} />
        </div>
      </div>
      <Clip x={px + p.w * 0.06} y={py - 52} />
      {/* typed lines */}
      <div style={{position: 'absolute', left: c.w * 0.08, top: ty, width: c.w * 0.86, fontFamily: FONT.type, color: '#1d1b24'}}>
        <div style={{fontSize: c.w * 0.072, lineHeight: 1.15, letterSpacing: 1}}>{c.name}</div>
        <div style={{fontSize: c.w * 0.048, lineHeight: 1.4, opacity: 0.85}}>{c.sub}</div>
        <div style={{fontSize: c.w * 0.044, lineHeight: 1.3, opacity: 0.7}}>{c.born}</div>
      </div>
      {stamp ? <StampView text={stamp.text} t={stamp.t} nt={nt} w={c.w} h={c.h} /> : null}
      {circle !== undefined ? <Grease t={circle} nt={nt} w={c.w} h={c.h} /> : null}
    </div>
  );
};

/** Rubber stamp slam: drops from above, overshoots, inked through the stamp mask, a few ink specks. */
const StampView: React.FC<{text: string; t: number; nt: number; w: number; h: number}> = ({text, t, nt, w, h}) => {
  const d = nt - t;
  if (d < -0.12) return null;
  const k = d < 0 ? 1.9 - (d + 0.12) / 0.12 * 0.9 : d < 0.06 ? 1 - 0.06 * Math.sin((d / 0.06) * Math.PI) : 1;
  const o = clamp01((d + 0.12) / 0.1) * 0.93;
  const size = Math.min(w * 0.17, (w * 0.82) / (text.length * 0.55));
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: w / 2,
          top: h * 0.47,
          transform: `translate(-50%, -50%) rotate(-11deg) scale(${k})`,
          opacity: o,
          color: '#b81d16',
          border: `${size * 0.08}px solid #b81d16`,
          padding: `${size * 0.03}px ${size * 0.2}px 0`,
          fontFamily: FONT.stamp,
          fontSize: size,
          letterSpacing: size * 0.07,
          lineHeight: 1.08,
          whiteSpace: 'nowrap',
          mixBlendMode: 'multiply',
          WebkitMaskImage: `url(${staticFile('kothon/tex/stamp-mask.png')})`,
          WebkitMaskSize: '100% 100%',
        }}
      >
        {text}
      </div>
      {d > 0
        ? Array.from({length: 9}, (_, i) => {
            const a = rnd(i, 3) * Math.PI * 2;
            const r = w * (0.34 + rnd(i, 5) * 0.12);
            return <div key={i} style={{position: 'absolute', left: w / 2 + Math.cos(a) * r, top: h * 0.47 + Math.sin(a) * r * 0.45, width: 4 + rnd(i, 7) * 7, height: 4 + rnd(i, 7) * 7, borderRadius: '50%', background: '#b81d16', opacity: 0.7 * clamp01(d / 0.05), mixBlendMode: 'multiply'}} />;
          })
        : null}
    </>
  );
};

/** Red grease pencil: a rough double loop round the card and a "?" scrawled beside it, drawn on. */
const Grease: React.FC<{t: number; nt: number; w: number; h: number}> = ({t, nt, w, h}) => {
  const a = clamp01((nt - t) / 0.9);
  const q = clamp01((nt - t - 0.75) / 0.6);
  if (a <= 0) return null;
  const pts = Array.from({length: 90}, (_, i) => {
    const u = (i / 89) * Math.PI * 2 * 1.12 - 1.9;
    const rx = w * (0.66 + 0.03 * Math.sin(u * 3.1) + (i > 70 ? 0.04 : 0));
    const ry = h * (0.62 + 0.025 * Math.cos(u * 2.3));
    return `${w / 2 + Math.cos(u) * rx},${h / 2 + Math.sin(u) * ry}`;
  });
  const len = 4200;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <polyline points={pts.join(' ')} fill="none" stroke="#c8231b" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - easeOut(a))} opacity={0.92} />
      <g transform={`translate(${w * 1.02}, ${h * -0.12}) rotate(10) scale(${w / 260})`} opacity={0.95}>
        <path d="M0,-58 C2,-102 78,-104 76,-56 C74,-24 30,-22 30,18" fill="none" stroke="#c8231b" strokeWidth={14} strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 * (1 - q)} />
        {q > 0.95 ? <circle cx={30} cy={52} r={9} fill="#c8231b" /> : null}
      </g>
    </svg>
  );
};

/** Red yarn from card 1's pin to the others, sagging, drawn on one after another; its shadow follows the lamp. */
const Strings: React.FC<{t?: number; nt: number; lx: number; ly: number}> = ({t, nt, lx, ly}) => {
  if (t === undefined || nt < t) return null;
  const order = [2, 1, 3, 4, 5];
  return (
    <svg width={BW} height={BH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {order.map((ci, j) => {
        const p = pinOf(CARDS[ci]);
        const hub = hubFor(CARDS[ci]);
        const k = easeOut(clamp01((nt - t - j * 0.16) / 0.55));
        if (k <= 0) return null;
        const mx = (hub.x + p.x) / 2;
        const my = (hub.y + p.y) / 2 + Math.hypot(p.x - hub.x, p.y - hub.y) * 0.09;
        const d = `M${hub.x},${hub.y} Q${mx},${my} ${p.x},${p.y}`;
        const len = Math.hypot(p.x - hub.x, p.y - hub.y) * 1.08;
        const sx = Math.max(-1, Math.min(1, (mx - lx) / 1200)) * 18;
        const sy = 14;
        const dash = {strokeDasharray: len, strokeDashoffset: len * (1 - k)};
        return (
          <g key={ci}>
            <path d={d} fill="none" stroke="rgba(0,0,0,0.38)" strokeWidth={6} transform={`translate(${sx},${sy})`} {...dash} />
            <path d={d} fill="none" stroke={ci === 5 ? '#9e1b14' : '#c22419'} strokeWidth={5} strokeLinecap="round" strokeDasharray={ci === 5 ? `${len * 0.02} ${len * 0.012}` : len} strokeDashoffset={ci === 5 ? 0 : len * (1 - k)} opacity={ci === 5 ? k : 1} />
          </g>
        );
      })}
    </svg>
  );
};

const pinOf = (c: WallCard, bottom = false) => {
  const a = (c.rot * Math.PI) / 180;
  const dy = bottom ? c.h / 2 - 30 : -c.h / 2 + 30;
  return {x: c.x - Math.sin(a) * dy, y: c.y + Math.cos(a) * dy};
};
/** cards below card 1 hang off a second pin at its bottom edge, so no string crosses its photo */
const hubFor = (c: WallCard) => pinOf(CARDS[0], c.y > CARDS[0].y + CARDS[0].h / 2);

const ScrapView: React.FC<{s: Scrap}> = ({s}) => (
  <div style={{position: 'absolute', left: s.x - s.w / 2, top: s.y - s.h / 2, width: s.w, height: s.h, transform: `rotate(${s.rot}deg)`, background: s.kind === 'clip' ? '#e2d9c2' : '#f1e9d2', boxShadow: '6px 9px 14px rgba(0,0,0,0.4)', padding: s.kind === 'clip' ? 22 : 26, boxSizing: 'border-box', overflow: 'hidden'}}>
    <Paper opacity={0.6} />
    {s.kind === 'clip' ? (
      <>
        <div style={{fontFamily: FONT.masthead, fontSize: 40, lineHeight: 1.0, color: '#1d1b24'}}>{s.lines[0]}</div>
        <div style={{fontFamily: FONT.masthead, fontSize: 30, lineHeight: 1.1, color: '#1d1b24', marginBottom: 12}}>{s.lines[1]}</div>
        {Array.from({length: 9}, (_, i) => (
          <div key={i} style={{height: 9, marginBottom: 9, width: `${(i % 2 ? 46 : 47) - (i === 8 ? 20 : 0)}%`, float: i % 2 ? 'right' : 'left', background: 'rgba(29,27,36,0.32)'}} />
        ))}
      </>
    ) : (
      s.lines.map((l, i) => (
        <div key={i} style={{fontFamily: FONT.type, fontSize: 36, lineHeight: 1.3, color: '#1d1b24'}}>{l}</div>
      ))
    )}
  </div>
);

// ---------- the scene ----------

export const Wall: React.FC<WallProps & {frame: number}> = ({nt, keys, lampOn, pins, strings, circle, stamps = [], colour = [], frame}) => {
  const cam = cameraAt(keys, nt);
  const was = cameraAt(keys, nt - 1 / 30);
  const lamp = lampAt(keys, nt);
  const level = lampLevel(nt, lampOn);

  // stamp impact: a short shake of the whole wall
  const hit = stamps.reduce((a, s) => {
    const d = nt - s.t;
    return d >= 0 && d < 0.3 ? Math.max(a, 1 - d / 0.3) : a;
  }, 0);
  const shx = hit * Math.sin(nt * 90) * 9;
  const shy = hit * Math.cos(nt * 71) * 7;

  // handheld drift; the wall turns toward where the camera is
  const hx = Math.sin(nt * 0.7) * 5 + Math.sin(nt * 1.31) * 2.5;
  const hy = Math.cos(nt * 0.53) * 4 + Math.sin(nt * 1.7) * 2;
  const ry = ((cam.cx - BW / 2) / BW) * -7;
  const rx = ((cam.cy - BH / 2) / BH) * 5;

  const vx = -(cam.cx - was.cx) * cam.s;
  const vy = -(cam.cy - was.cy) * cam.s;
  const vz = Math.abs(Math.log(cam.s / Math.max(1e-6, was.s))) * 900;
  const vzx = vx + Math.sign(vx || 1) * vz * 0.3;
  const moving = Math.hypot(vzx, vy) > 2;
  const bank = Math.max(-1.4, Math.min(1.4, vx / 50));

  // parallax: a layer at depth z slides by (its position - camera) * z * P
  const P = 0.0016;
  const par = (x: number, y: number, z: number) => `translate(${(x - cam.cx) * z * P}px, ${(y - cam.cy) * z * P}px)`;

  const colourOf = (n: number) => {
    const c = colour.find((q) => q.n === n);
    return c && nt < c.t + 6 ? clamp01((nt - c.t) / 1.2) : 0;
  };

  const dark = 1 - level;
  return (
    <AbsoluteFill style={{background: '#07060a', overflow: 'hidden', perspective: 2400}}>
      {moving ? <MotionFilter id="wallmb" vx={vzx} vy={vy} /> : null}
      <AbsoluteFill style={{filter: moving ? 'url(#wallmb)' : undefined}}>
        <AbsoluteFill style={{transform: `translate(${hx + shx}px, ${hy + shy}px) rotate(${bank}deg) rotateY(${ry}deg) rotateX(${rx}deg)`}}>
          <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${SW / 2}px, ${SH / 2}px) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`}}>
            {/* office wall, frame, cork */}
            <div style={{position: 'absolute', left: -1600, top: -1100, width: BW + 3200, height: BH + 2200, backgroundImage: `url(${staticFile('kothon/ep04/wall/plaster.jpg')})`, backgroundSize: '1200px 675px'}} />
            <div style={{position: 'absolute', left: -70, top: -70, width: BW + 140, height: BH + 140, background: 'linear-gradient(135deg, #4a2c17, #2c180c)', boxShadow: '30px 40px 60px rgba(0,0,0,0.7)'}} />
            <div style={{position: 'absolute', left: -46, top: -46, width: BW + 92, height: BH + 92, background: 'linear-gradient(135deg, #6b4022, #3d2310)'}} />
            <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, backgroundImage: `url(${staticFile('kothon/ep04/wall/cork.jpg')})`, backgroundSize: `${BW}px ${BH}px`, boxShadow: 'inset 0 0 40px rgba(0,0,0,0.6)'}} />
            {/* scraps */}
            {SCRAPS.map((s, i) => (
              <div key={i} style={{position: 'absolute', left: 0, top: 0, transform: par(s.x, s.y, s.z)}}>
                <ScrapView s={s} />
              </div>
            ))}
            {/* cards with soft shadows thrown away from the lamp */}
            {CARDS.map((c) => {
              const sx = Math.max(-1, Math.min(1, (c.x - lamp.x) / 1100)) * c.z * 2.6;
              const sy = Math.max(-0.4, Math.min(1, (c.y - lamp.y) / 900)) * c.z * 2.6 + c.z;
              const st = stamps.find((s) => s.n === c.n);
              return (
                <div key={c.n} style={{position: 'absolute', left: 0, top: 0, transform: par(c.x, c.y, c.z)}}>
                  <div style={{position: 'absolute', left: c.x - c.w / 2 + sx, top: c.y - c.h / 2 + sy, width: c.w, height: c.h, transform: `rotate(${c.rot}deg)`, background: 'rgba(0,0,0,0.55)', filter: `blur(${8 + c.z * 0.8}px)`, borderRadius: 8}} />
                  <CardView c={c} colour={colourOf(c.n)} stamp={st} circle={c.n === 6 ? circle : undefined} nt={nt} />
                </div>
              );
            })}
            {/* string and pins above the cards */}
            <div style={{position: 'absolute', left: 0, top: 0, transform: par(BW / 2, BH / 2, 16)}}>
              <Strings t={strings} nt={nt} lx={lamp.x} ly={lamp.y} />
            </div>
            <div style={{position: 'absolute', left: 0, top: 0, transform: par(CARDS[0].x, CARDS[0].y, CARDS[0].z + 6)}}>
              <Pin x={pinOf(CARDS[0], true).x} y={pinOf(CARDS[0], true).y} pop={pins?.[0] !== undefined ? clamp01((nt - pins[0] - 0.8) / 0.22) : 0} lx={lamp.x} ly={lamp.y} />
            </div>
            {CARDS.map((c, i) => {
              const p = pinOf(c);
              const pt = pins?.[i];
              const pop = pt !== undefined ? clamp01((nt - pt) / 0.22) : 0;
              return (
                <div key={c.n} style={{position: 'absolute', left: 0, top: 0, transform: par(p.x, p.y, c.z + 6)}}>
                  <Pin x={p.x} y={p.y} pop={pop} lx={lamp.x} ly={lamp.y} />
                </div>
              );
            })}
            {/* the lamp: a warm pool where it points, the room falling off into dark around it */}
            <div
              style={{
                position: 'absolute',
                left: lamp.x - 3200,
                top: lamp.y - 2400,
                width: 6400,
                height: 4800,
                background: `radial-gradient(ellipse 1300px 1000px at 50% 50%, rgba(255,214,150,${0.16 * level}) 0%, rgba(255,190,120,${0.05 * level}) 45%, rgba(0,0,0,0) 70%)`,
                mixBlendMode: 'screen',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: lamp.x - 3200,
                top: lamp.y - 2400,
                width: 6400,
                height: 4800,
                background: `radial-gradient(ellipse 1850px 1400px at 50% 50%, rgba(6,5,10,${0.08 + dark * 0.82}) 0%, rgba(6,5,10,${0.42 + dark * 0.48}) 55%, rgba(6,5,10,0.9) 88%)`,
              }}
            />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Beam nt={nt} level={level} cam={cam} frame={frame} />
    </AbsoluteFill>
  );
};

/** Screen layers: the lamp's beam from the top left, dust turning in it, cigarette smoke drifting up from the right. */
const Beam: React.FC<{nt: number; level: number; cam: Cam; frame: number}> = ({nt, level, cam, frame}) => {
  const px = -(cam.cx - BW / 2) * 0.05;
  const py = -(cam.cy - BH / 2) * 0.05;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(118deg, rgba(255,214,150,0.0) 18%, rgba(255,214,150,0.11) 30%, rgba(255,214,150,0.05) 44%, rgba(255,214,150,0) 58%)',
          opacity: level,
          mixBlendMode: 'screen',
          transform: `translate(${px * 0.4}px, ${py * 0.4}px)`,
        }}
      />
      {Array.from({length: 70}, (_, i) => {
        const z = rnd(i, 1);
        const x = ((rnd(i, 2) * 2200 + nt * (6 + z * 14) + Math.sin(nt * 0.6 + i) * 30 + px * (1 + z * 3)) % 2200) - 140;
        const y = ((rnd(i, 4) * 1300 - nt * (4 + z * 9) + py * (1 + z * 3)) % 1300 + 1300) % 1300 - 110;
        // only motes inside the beam band catch light
        const band = Math.abs((x * 0.47 - y) - 300) / 520;
        const lit = clamp01(1 - band) * level;
        if (lit < 0.05) return null;
        const r = 1.5 + z * z * 7;
        const twinkle = 0.6 + 0.4 * Math.sin(frame * 0.2 + i * 1.7);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: '#ffe9c4', opacity: lit * twinkle * (0.25 + 0.5 * (1 - z)), filter: z > 0.7 ? `blur(${(z - 0.7) * 14}px)` : undefined}} />;
      })}
      {[1, 2, 3].map((i) => {
        const cyc = 14 + i * 3;
        const u = ((nt + i * 5.3) % cyc) / cyc;
        const o = Math.sin(u * Math.PI) * 0.16 * (0.4 + 0.6 * level);
        return (
          <Img
            key={i}
            src={staticFile(`kothon/ep04/wall/smoke-${i}.png`)}
            style={{position: 'absolute', left: 1380 + i * 120 + Math.sin(nt * 0.3 + i) * 40 + px * 2, top: 1080 - u * 900 + py * 2, width: 520, opacity: o, mixBlendMode: 'screen', transform: `rotate(${(i - 2) * 8}deg)`}}
          />
        );
      })}
    </AbsoluteFill>
  );
};
