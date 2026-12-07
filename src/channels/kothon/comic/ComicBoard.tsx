/**
 * Kothon Files: comic-board engine (test, Dec 2026).
 *
 * A stage is a comic PAGE laid out in code: cream paper, black-bordered panels, Flow stills cropped into each panel.
 * The camera glides from panel to panel on narration words, pulls back to show the whole page, and a page turn starts
 * the next stage. Narration boxes (typed, cream) carry only key phrases; speech bubbles appear only when a character
 * speaks; SFX lettering is rare. Everything is drawn in board space, so text moves with the page like printed ink.
 */
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadComicNeue} from '@remotion/google-fonts/ComicNeue';
import {loadFont as loadBangers} from '@remotion/google-fonts/Bangers';
import {C, FONT, Paper} from '../look';

const LETTER = loadComicNeue('normal', {weights: ['700']}).fontFamily;
const SFXFONT = loadBangers().fontFamily;

const SW = 1920;
const SH = 1080;
const IMG_AR = 2752 / 1536;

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

export type NarrBox = {panel: string; corner: 'tl' | 'tr' | 'bl' | 'br'; text: string; t: number; width?: number};
export type SfxText = {panel: string; at: [number, number]; text: string; t: number; rotate?: number; size?: number; color?: string};

export type Page = {
  w: number;
  h: number;
  panels: Panel[];
  bubbles?: Bubble[];
  boxes?: NarrBox[];
  sfx?: SfxText[];
};

/** Camera key: at time t (seconds) start moving to a panel (or the whole page). */
export type CamKey = {t: number; page: number; to: string | 'page'; move?: number};

type Rect = {x: number; y: number; w: number; h: number};

const MARGIN = 70;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

const pageRect = (p: Page): Rect => ({x: 0, y: 0, w: p.w, h: p.h});
const fit = (r: Rect, m: number) => {
  const s = Math.min(SW / (r.w + 2 * m), SH / (r.h + 2 * m));
  return {s, cx: r.x + r.w / 2, cy: r.y + r.h / 2};
};

// ---------- drawing ----------

const PanelView: React.FC<{p: Panel; t: number}> = ({p, t}) => {
  const [fx, fy] = p.focus ?? [0.5, 0.5];
  const z = p.zoom ?? 1;
  // cover-fit the 16:9 still into the panel, then zoom around the focus point
  const coverW = Math.max(p.w, p.h * IMG_AR) * z;
  const coverH = coverW / IMG_AR;
  // a slow drift inside every panel so nothing ever sits still (the camera does the big moves)
  const drift = 1 + 0.025 * (0.5 + 0.5 * Math.sin(t * 0.35 + p.x * 0.001));
  const w = coverW * drift;
  const h = coverH * drift;
  let left = p.w / 2 - fx * w;
  let top = p.h / 2 - fy * h;
  left = Math.min(0, Math.max(p.w - w, left));
  top = Math.min(0, Math.max(p.h - h, top));
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, overflow: 'hidden', background: C.black, boxShadow: `0 0 0 7px ${C.ink}`}}>
      <Img src={staticFile(p.src)} style={{position: 'absolute', left, top, width: w, height: h}} />
    </div>
  );
};

const pop = (frame: number, start: number, fps: number) => {
  const k = interpolate(frame, [start, start + 0.22 * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.2))});
  return k;
};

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
  // tail: a wedge from the bubble centre to the tip, drawn under the bubble so only the part outside shows
  const ang = Math.atan2(ty - cy, tx - cx);
  const base = 34;
  const bx1 = cx + Math.cos(ang + Math.PI / 2) * base;
  const by1 = cy + Math.sin(ang + Math.PI / 2) * base;
  const bx2 = cx + Math.cos(ang - Math.PI / 2) * base;
  const by2 = cy + Math.sin(ang - Math.PI / 2) * base;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: out}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>
          <polygon points={`${bx1},${by1} ${tx},${ty} ${bx2},${by2}`} fill="#fffdf6" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          width,
          transform: `translate(-50%, -50%) scale(${k})`,
          background: '#fffdf6',
          border: `7px solid ${C.ink}`,
          borderRadius: '50%',
          padding: '44px 54px',
          textAlign: 'center',
          fontFamily: LETTER,
          fontWeight: 700,
          fontSize: 58,
          lineHeight: 1.08,
          color: C.ink,
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}
      >
        {b.text}
      </div>
    </div>
  );
};

const NarrBoxView: React.FC<{b: NarrBox; p: Panel; frame: number; fps: number}> = ({b, p, frame, fps}) => {
  const start = b.t * fps;
  if (frame < start) return null;
  const k = interpolate(frame, [start, start + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  // typed on, ~28 characters a second
  const n = Math.floor(interpolate(frame, [start, start + (b.text.length / 28) * fps], [0, b.text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const inset = 26;
  const pos: React.CSSProperties = {
    ...(b.corner[0] === 't' ? {top: p.y + inset} : {top: p.y + p.h - inset}),
    ...(b.corner[1] === 'l' ? {left: p.x + inset} : {left: p.x + p.w - inset}),
    transform: `translate(${b.corner[1] === 'r' ? '-100%' : '0'}, ${b.corner[0] === 'b' ? '-100%' : '0'}) translateY(${(1 - k) * (b.corner[0] === 't' ? -20 : 20)}px)`,
  };
  return (
    <div
      style={{
        position: 'absolute',
        ...pos,
        opacity: k,
        width: 'max-content',
        maxWidth: b.width ?? 760,
        background: C.cream,
        border: `6px solid ${C.ink}`,
        boxShadow: `10px 10px 0 rgba(2,2,22,0.85)`,
        padding: '20px 30px 16px',
        fontFamily: FONT.type,
        fontSize: 50,
        lineHeight: 1.15,
        color: C.typeInk,
        textTransform: 'uppercase',
        overflow: 'hidden',
      }}
    >
      <Paper opacity={0.5} />
      <span style={{position: 'relative'}}>
        {b.text.slice(0, n)}
        <span style={{opacity: 0}}>{b.text.slice(n)}</span>
      </span>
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
        WebkitTextStroke: `8px ${C.ink}`,
        paintOrder: 'stroke fill',
        textShadow: `9px 9px 0 ${C.ink}`,
        whiteSpace: 'nowrap',
      }}
    >
      {s.text}
    </div>
  );
};

const PageView: React.FC<{page: Page; t: number; frame: number; fps: number}> = ({page, t, frame, fps}) => {
  const byId = Object.fromEntries(page.panels.map((p) => [p.id, p]));
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: page.w, height: page.h, background: C.cream, boxShadow: '30px 34px 0 rgba(0,0,0,0.55)'}}>
      <Paper opacity={0.7} />
      {page.panels.map((p) => (
        <PanelView key={p.id} p={p} t={t} />
      ))}
      {(page.sfx ?? []).map((s, i) => (
        <SfxView key={'s' + i} s={s} p={byId[s.panel]} frame={frame} fps={fps} />
      ))}
      {(page.boxes ?? []).map((b, i) => (
        <NarrBoxView key={'n' + i} b={b} p={byId[b.panel]} frame={frame} fps={fps} />
      ))}
      {(page.bubbles ?? []).map((b, i) => (
        <BubbleView key={'b' + i} b={b} p={byId[b.panel]} frame={frame} fps={fps} />
      ))}
    </div>
  );
};

// ---------- camera ----------

const targetOf = (pages: Page[], k: CamKey) => {
  const page = pages[k.page];
  if (k.to === 'page') return fit(pageRect(page), 120);
  const p = page.panels.find((x) => x.id === k.to);
  if (!p) throw new Error(`no panel ${k.to}`);
  return fit(p, MARGIN);
};

/** Camera state on one page at time t: eased move between keys, then a slow push-in while it holds. */
const cameraAt = (pages: Page[], keys: CamKey[], pageIdx: number, t: number) => {
  const ks = keys.filter((k) => k.page === pageIdx);
  let i = 0;
  while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
  const cur = targetOf(pages, ks[i]);
  const prev = i > 0 ? targetOf(pages, ks[i - 1]) : cur;
  const move = ks[i].move ?? 0.7;
  const k = i > 0 ? ease(Math.min(1, Math.max(0, (t - ks[i].t) / move))) : 1;
  // hold push-in: +4 % over 6 s, starting when the move lands
  const held = Math.max(0, t - ks[i].t - (i > 0 ? move : 0));
  const push = 1 + 0.04 * Math.min(1, held / 6);
  // zoom in log space so the move feels even
  const s = Math.exp(Math.log(prev.s) + (Math.log(cur.s) - Math.log(prev.s)) * k) * (k >= 1 ? push : 1);
  const cx = prev.cx + (cur.cx - prev.cx) * k;
  const cy = prev.cy + (cur.cy - prev.cy) * k;
  return {s, cx, cy};
};

const PageCamera: React.FC<{pages: Page[]; keys: CamKey[]; idx: number; t: number; frame: number; fps: number; bare?: boolean}> = ({pages, keys, idx, t, frame, fps, bare}) => {
  const cam = cameraAt(pages, keys, idx, t);
  return (
    <AbsoluteFill style={{background: bare ? 'transparent' : '#14110f'}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${SW / 2}px, ${SH / 2}px) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`}}>
        <PageView page={pages[idx]} t={t} frame={frame} fps={fps} />
      </div>
    </AbsoluteFill>
  );
};

/**
 * The board: pages in order, camera keys, page turns. A page turn starts at the first key of the next page and takes
 * `turn` seconds: the old page lifts on its left edge and folds over, revealing the new page under it. Pull the old page
 * back to 'page' first and open the new one on 'page' too, so the turn reads as a real page on the desk.
 */
export const ComicBoard: React.FC<{pages: Page[]; keys: CamKey[]; turn?: number}> = ({pages, keys, turn = 0.9}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const starts = pages.map((_, i) => Math.min(...keys.filter((k) => k.page === i).map((k) => k.t)));
  let cur = 0;
  while (cur + 1 < pages.length && starts[cur + 1] <= t) cur++;
  const turning = cur > 0 && t < starts[cur] + turn;
  if (!turning) return <PageCamera pages={pages} keys={keys} idx={cur} t={t} frame={frame} fps={fps} />;
  const k = Easing.inOut(Easing.cubic)((t - starts[cur]) / turn);
  const tPrev = starts[cur]; // the old page freezes as it lifts
  // the old page turns on its own left edge (the spine), so the camera should be pulled back to 'page' when it turns
  const old = cameraAt(pages, keys, cur - 1, tPrev);
  const spine = SW / 2 - old.cx * old.s;
  const top = SH / 2 - old.cy * old.s;
  const pw = pages[cur - 1].w * old.s;
  const ph = pages[cur - 1].h * old.s;
  return (
    <AbsoluteFill style={{perspective: 2400, perspectiveOrigin: `${spine}px 50%`}}>
      <PageCamera pages={pages} keys={keys} idx={cur} t={t} frame={frame} fps={fps} />
      {/* shadow the lifting page casts on the new one */}
      <div style={{position: 'absolute', left: spine, top, width: pw, height: ph, background: `linear-gradient(90deg, rgba(0,0,0,${0.45 * Math.sin(k * Math.PI)}) 0%, rgba(0,0,0,0) ${30 + 70 * (1 - k)}%)`}} />
      <AbsoluteFill style={{transformOrigin: `${spine}px 50%`, transform: `rotateY(${-k * 180}deg)`, backfaceVisibility: 'hidden'}}>
        <PageCamera pages={pages} keys={keys} idx={cur - 1} t={tPrev} frame={Math.round(tPrev * fps)} fps={fps} bare />
        <div style={{position: 'absolute', left: spine, top, width: pw, height: ph, background: `linear-gradient(90deg, rgba(0,0,0,0) 30%, rgba(0,0,0,${0.55 * k}) 100%)`}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
