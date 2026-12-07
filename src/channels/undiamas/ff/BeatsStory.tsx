/**
 * FIRST FRAME story-Short graphics (Dec 2026, first used in «Day 47»; structure notes in STORY_SHORTS.md).
 *
 *   Stamp        top-left day / time / place / views tag that changes per scene (replaces the FRAME counter in stories)
 *   DeleteDialog generic "Delete channel?" sheet on a phone: password dots type in, a finger settles on DELETE
 *   ProfileGrid  45 tiny thumbnails with tiny view counts; the best one lifts out
 *   NoteBoard    one sticky note a day: three big ones, then the wall floods to 45 while the views line stays flat
 *   ViewsLadder  a generic analytics screen: the views number rolls up step by step, delta pill, climbing line
 *   CommentCard  one comment typing in
 *
 * All generic UI (no platform logos or real interfaces). Everything stays inside the safe zone (`ff/safe.ts`): below
 * y 200, above y 1500, and left of x 920 between y 700 and 1700. Pure functions of the global time `t`.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {C, MONO, Phone, SANS, clamp01, eBack, eInOut, eOut, eOutExpo, k, life, mulberry} from './kit';

const MARKER = loadMarker('normal', {subsets: ['latin']}).fontFamily;
export const fmtN = (n: number) => Math.round(n).toLocaleString('en-US');

/** Defocused still of the story's own set (not the studio plate), slowly drifting. Needs `<src>.blur.jpg` next to it (see below). */
export const StoryPlate: React.FC<{t: number; src: string; dim?: number}> = ({t, src, dim = 0.6}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: C.bg}}>
    {/* the blur is baked into `<name>.blur.jpg` (ffmpeg: scale to 1160×2000 cover, gblur sigma 22): a live CSS blur this size costs seconds per frame in the cloud renderer */}
    <Img src={staticFile(src.replace(/\.jpg$/, '.blur.jpg'))} style={{position: 'absolute', inset: -40, width: 1160, height: 2000, objectFit: 'cover', transform: `scale(${1.06 + 0.01 * t}) translateY(${-8 * Math.sin(t * 0.21)}px)`}} />
    <div style={{position: 'absolute', inset: 0, background: `rgba(10,11,14,${dim})`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)'}} />
  </div>
);

/* ───────────── stamp ───────────── */
export type StampKey = {at: number; day?: string; time: string; place: string; views?: number; tone?: 'lime' | 'coral'};
const GLYPHS = '0123456789:·/ABCDEFGHKLMNOPRSTUVWXY';
/** Text that scrambles for `dur` s after `at`, settling left to right (a clock flipping to a new scene). */
const Scramble: React.FC<{t: number; at: number; text: string; dur?: number; seed: number}> = ({t, at, text, dur = 0.32, seed}) => {
  const u = k(t, at, at + dur);
  if (u >= 1) return <>{text}</>;
  const r = mulberry(seed + Math.floor(t * 30));
  return (
    <>
      {text
        .split('')
        .map((ch, i) => (ch === ' ' || i / text.length < u ? ch : GLYPHS[Math.floor(r() * GLYPHS.length)]))
        .join('')}
    </>
  );
};
export const Stamp: React.FC<{t: number; keys: StampKey[]; hidden?: [number, number][]}> = ({t, keys, hidden = []}) => {
  if (hidden.some(([a, b]) => t >= a && t < b)) return null;
  let i = -1;
  keys.forEach((kk, j) => {
    if (t >= kk.at) i = j;
  });
  if (i < 0) return null;
  const s = keys[i];
  const prev = keys[i - 1];
  // the views count rolls from the previous scene's count
  const from = prev?.views ?? 0;
  const vu = eOutExpo(k(t, s.at + 0.1, s.at + 0.9));
  const views = s.views === undefined ? undefined : from && s.views > from ? from + (s.views - from) * vu : s.views;
  const pop = eBack(k(t, s.at, s.at + 0.3));
  const tone = s.tone === 'coral' ? C.coral : C.lime;
  return (
    <div style={{position: 'absolute', left: 60, top: 216, padding: '14px 22px 16px', borderRadius: 16, background: 'rgba(10,11,14,0.58)', border: `1px solid ${C.line}`, fontFamily: MONO, fontWeight: 700, color: C.text, transform: `scale(${0.96 + 0.04 * pop})`, transformOrigin: '0 0'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, letterSpacing: 2}}>
        {s.day && (
          <span style={{background: C.lime, color: C.bg, padding: '3px 12px', borderRadius: 8}}>
            <Scramble t={t} at={s.at} text={s.day} seed={i * 97 + 1} />
          </span>
        )}
        <span>
          <Scramble t={t} at={s.at} text={s.time} seed={i * 97 + 2} />
        </span>
      </div>
      <div style={{fontSize: 25, letterSpacing: 5, color: C.dim, marginTop: 8}}>
        <Scramble t={t} at={s.at + 0.05} text={s.place} seed={i * 97 + 3} />
      </div>
      {views !== undefined && (
        <div style={{fontSize: 34, letterSpacing: 2, color: tone, marginTop: 6, fontVariantNumeric: 'tabular-nums'}}>
          {fmtN(views)} VIEWS
        </div>
      )}
    </div>
  );
};

/* ───────────── delete dialog ───────────── */
const DEL_BTN = {x: 760, y: 1210};
export const DeleteDialog: React.FC<{t: number; a: number; b: number; type0: number; type1: number; hover: number; plate: string}> = ({t, a, b, type0, type1, hover, plate}) => {
  const o = life(t, a, b, 0.12, 0.1);
  const dots = Math.round(12 * clamp01((t - type0) / (type1 - type0)));
  const caret = Math.floor(t * 2.4) % 2 === 0 && t < hover;
  const sheet = eOut(k(t, a, a + 0.35));
  // the finger travels from the password field to DELETE and settles; the button warms under it
  const mv = eInOut(k(t, hover - 0.55, hover));
  const fx = 540 + (DEL_BTN.x - 540) * mv;
  const fy = 1000 + (DEL_BTN.y - 1000) * mv;
  const press = k(t, hover, hover + 0.2);
  const ring = (t - hover) % 0.9;
  const push = 1 + 0.12 * eInOut(k(t, a, b));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <StoryPlate t={t} src={plate} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '62% 62%'}}>
        <Phone x={486} y={905} scale={0.53} glow="rgba(255,90,78,0.18)">
          <div style={{position: 'absolute', inset: 0, background: '#0F1014', fontFamily: SANS}}>
            <div style={{position: 'absolute', left: 80, top: 170, fontSize: 70, fontWeight: 800, color: C.text}}>Settings</div>
            {['Account', 'Channel', 'Notifications', 'Privacy', 'Advanced'].map((l, i) => (
              <div key={l} style={{position: 'absolute', left: 80, right: 80, top: 310 + i * 130, height: 100, borderBottom: `2px solid ${C.line}`, fontSize: 46, fontWeight: 600, color: C.dim, display: 'flex', alignItems: 'center'}}>
                {l}
              </div>
            ))}
            <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.62 * sheet})`}} />
            <div style={{position: 'absolute', left: 70, right: 70, top: 560 + 120 * (1 - sheet), height: 820, borderRadius: 52, background: '#1C1E25', border: `2px solid ${C.line}`, padding: '70px 70px', opacity: sheet}}>
              <div style={{fontSize: 80, fontWeight: 900, color: C.text, letterSpacing: -1}}>Delete channel?</div>
              <div style={{fontSize: 44, fontWeight: 500, color: C.dim, marginTop: 24, lineHeight: 1.3}}>All 45 videos will be removed. This can't be undone.</div>
              <div style={{fontFamily: MONO, fontSize: 32, fontWeight: 700, color: C.dim, letterSpacing: 4, marginTop: 56}}>PASSWORD</div>
              <div style={{marginTop: 16, height: 120, borderRadius: 24, background: '#0F1014', border: `3px solid ${dots ? 'rgba(255,255,255,0.28)' : C.line}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 36px'}}>
                {Array.from({length: dots}, (_, i) => (
                  <span key={i} style={{width: 30, height: 30, borderRadius: 15, background: C.text}} />
                ))}
                {caret && <span style={{width: 5, height: 64, background: C.lime}} />}
              </div>
              <div style={{position: 'absolute', left: 70, right: 70, bottom: 70, display: 'flex', gap: 30}}>
                <div style={{flex: 1, height: 130, borderRadius: 30, border: '3px solid rgba(255,255,255,0.2)', color: C.dim, fontSize: 48, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Cancel</div>
                <div style={{flex: 1, height: 130, borderRadius: 30, background: C.coral, filter: `brightness(${1 - 0.18 * press})`, color: '#fff', fontSize: 50, fontWeight: 900, letterSpacing: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${60 * press}px rgba(255,90,78,0.7)`}}>DELETE</div>
              </div>
            </div>
            {/* the finger (a touch indicator, not a pointer) */}
            {t > type1 - 0.2 && (
              <div style={{position: 'absolute', left: fx, top: fy, transform: 'translate(-50%,-50%)'}}>
                <div style={{position: 'absolute', left: -70, top: -70, width: 140, height: 140, borderRadius: 70, background: 'rgba(242,242,238,0.32)', border: '4px solid rgba(242,242,238,0.75)'}} />
                {t > hover && <div style={{position: 'absolute', left: -70, top: -70, width: 140, height: 140, borderRadius: 70, border: `4px solid ${C.coral}`, transform: `scale(${1 + ring * 1.4})`, opacity: 1 - ring / 0.9}} />}
              </div>
            )}
          </div>
        </Phone>
      </div>
    </div>
  );
};

/* ───────────── profile grid ───────────── */
const GRID = {x0: 64, y0: 600, cols: 9, rows: 5, w: 86, h: 132, gap: 8};
const TILE_VIEWS = (() => {
  const r = mulberry(4747);
  return Array.from({length: 45}, () => Math.round(r() < 0.25 ? r() * 12 : 14 + r() * 120));
})();
const BEST = 22;
TILE_VIEWS[BEST] = 200;
export const ProfileGrid: React.FC<{t: number; a: number; b: number; count: number; best: number; plate: string}> = ({t, a, b, count, best, plate}) => {
  const o = life(t, a, b, 0.15, 0.15);
  const lift = eBack(k(t, best, best + 0.4));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <StoryPlate t={t} src={plate} dim={0.7} />
      <div style={{position: 'absolute', left: GRID.x0, top: 410, display: 'flex', alignItems: 'baseline', gap: 22, fontFamily: SANS, color: C.text}}>
        <span style={{fontSize: 150, fontWeight: 900, letterSpacing: -4, fontVariantNumeric: 'tabular-nums', transform: `scale(${1 + 0.06 * Math.sin(Math.PI * k(t, count + 0.55, count + 0.85))})`, display: 'inline-block'}}>{Math.round(45 * eOutExpo(k(t, count - 0.1, count + 0.6)))}</span>
        <span style={{fontFamily: MONO, fontSize: 40, fontWeight: 700, letterSpacing: 6, color: C.dim}}>VIDEOS</span>
      </div>
      {TILE_VIEWS.map((v, i) => {
        const c = i % GRID.cols;
        const r = Math.floor(i / GRID.cols);
        const inAt = a + 0.05 + (r * GRID.cols + c) * 0.012;
        const u = eOut(k(t, inAt, inAt + 0.3));
        const isBest = i === BEST;
        const s = isBest ? 1 + 0.75 * lift : 1;
        const dimmed = !isBest && t > best ? 1 - 0.6 * eOut(k(t, best, best + 0.3)) : 1;
        const hue = (i * 47) % 360;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: GRID.x0 + c * (GRID.w + GRID.gap),
              top: GRID.y0 + r * (GRID.h + GRID.gap) + 30 * (1 - u),
              width: GRID.w,
              height: GRID.h,
              borderRadius: 10,
              overflow: 'hidden',
              opacity: u * dimmed,
              transform: `scale(${s})`,
              zIndex: isBest ? 2 : 1,
              background: `linear-gradient(160deg, hsl(${hue} 18% 26%), hsl(${hue} 14% 13%))`,
              border: isBest && t > best ? `3px solid ${C.lime}` : `1px solid ${C.line}`,
              boxShadow: isBest && t > best ? `0 0 ${40 * lift}px rgba(198,255,61,0.45)` : 'none',
            }}
          >
            <div style={{position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%,-50%)', width: 0, height: 0, borderTop: '11px solid transparent', borderBottom: '11px solid transparent', borderLeft: '18px solid rgba(255,255,255,0.35)'}} />
            <div style={{position: 'absolute', left: 8, bottom: 6, fontFamily: MONO, fontWeight: 700, fontSize: 21, color: isBest && t > best ? C.lime : 'rgba(255,255,255,0.8)'}}>{v}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ───────────── sticky-note board ───────────── */
export const NOTE_WORDS = [
  'SHORTER HOOK', 'CUT THE INTRO', 'FEWER WORDS', 'FACE ON FRAME 1', 'NO LOGO', 'LOUDER FIRST WORD', 'ONE IDEA', "SHOW, DON'T SAY", 'END FASTER',
  'NO "HEY GUYS"', 'MOVE EVERY 2s', 'BIGGER TEXT', 'START MID-STORY', 'ASK A QUESTION', 'PAY IT OFF', 'TIGHTER CUTS', 'LIGHT MY FACE', 'LOOK AT THE LENS',
  'ONE NUMBER', 'TELL A STORY', 'LOOP THE END', 'CUT MY FAVE LINE', 'SAY IT ONCE', 'NO MUSIC INTRO', 'TITLE = 3 WORDS', 'STAND UP', 'SMILE?', 'SLOWER, CLEARER', 'BETTER MIC',
  'CAPTIONS UP', 'NOT AT THE EDGE', 'TWIST LATE', 'KILL THE RECAP', 'WHY SHOULD THEY CARE', 'RE-HOOK MID', 'COLOR = MOOD', 'FRAME TIGHTER', 'POST ANYWAY', 'SAME TIME DAILY',
  'READ COMMENTS', 'ASK CLAUDE AGAIN', 'ONE SHOT, ONE JOB', 'SHORTER', 'BREATHE', 'DAY 45',
];
const NOTE_COLS = ['#E9F06A', '#C6FF3D', '#FF9EB0', '#8FD8F2', '#FFD27A'];
const BOARD = {x0: 64, y0: 470, w: 836, h: 640, cols: 9, rows: 5};
const notePos = (i: number) => {
  const r = mulberry(900 + i);
  const c = i % BOARD.cols;
  const row = Math.floor(i / BOARD.cols);
  const cw = BOARD.w / BOARD.cols;
  const ch = BOARD.h / BOARD.rows;
  return {x: BOARD.x0 + c * cw + cw / 2 + (r() - 0.5) * 10, y: BOARD.y0 + row * ch + ch / 2 + (r() - 0.5) * 10, rot: (r() - 0.5) * 12, col: NOTE_COLS[Math.floor(r() * NOTE_COLS.length)]};
};
const NoteArt: React.FC<{text: string; col: string; size: number; font: number}> = ({text, col, size, font}) => (
  <div style={{width: size, height: size, background: col, boxShadow: '0 10px 24px rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: size * 0.08, boxSizing: 'border-box', fontFamily: MARKER, fontSize: font, lineHeight: 1.05, color: '#1A1A1A'}}>
    {text}
  </div>
);
/** Views per day under the board: always low, always flat. */
const FLAT_VIEWS = (() => {
  const r = mulberry(31);
  return Array.from({length: 45}, (_, i) => (i === 22 ? 200 : Math.round(8 + r() * 90)));
})();
export const NoteBoard: React.FC<{t: number; a: number; b: number; big: number[]; flood: [number, number]; flat: number; plate: string}> = ({t, a, b, big, flood, flat, plate}) => {
  const o = life(t, a, b, 0.15, 0.15);
  // when each of the 45 notes lands on the wall
  const land = (i: number) => (i < big.length ? big[i] + 1.0 : flood[0] + (flood[1] - flood[0]) * Math.pow((i - big.length + 1) / (45 - big.length), 0.75));
  const n = NOTE_WORDS.filter((_, i) => t >= land(i)).length;
  const day = Math.max(1, n);
  const flatU = eOut(k(t, flat, flat + 0.4));
  const W = BOARD.w;
  const chartY = 1180;
  const chartH = 150;
  const pts = FLAT_VIEWS.slice(0, Math.max(2, day)).map((v, i) => [BOARD.x0 + (i / 44) * W, chartY + chartH - (v / 1000) * chartH] as const);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <StoryPlate t={t} src={plate} dim={0.66} />
      <div style={{position: 'absolute', left: BOARD.x0, top: 388, display: 'flex', alignItems: 'baseline', gap: 18, fontFamily: MONO, fontWeight: 700, color: C.text}}>
        <span style={{fontSize: 40, letterSpacing: 4, color: C.dim}}>DAY</span>
        <span style={{fontSize: 64, color: C.lime, fontVariantNumeric: 'tabular-nums'}}>{day}</span>
      </div>
      <div style={{position: 'absolute', left: BOARD.x0 - 16, top: BOARD.y0 - 16, width: W + 32, height: BOARD.h + 32, borderRadius: 18, background: 'rgba(40,42,50,0.7)', border: `1px solid ${C.line}`}} />
      {NOTE_WORDS.map((w, i) => {
        const p = notePos(i);
        const L = land(i);
        if (t < (i < big.length ? big[i] : L - 0.12)) return null;
        if (i < big.length) {
          // a big note first (readable), then it flies to its slot
          const fly = eInOut(k(t, big[i] + 0.7, L));
          const popIn = eBack(k(t, big[i], big[i] + 0.25));
          const x = 482 + (p.x - 482) * fly;
          const y = 790 + (p.y - 790) * fly;
          const s = (0.4 + 0.6 * popIn) * (1 - 0.78 * fly);
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${p.rot * fly - 3 * (1 - fly)}deg) scale(${s})`, zIndex: 3}}>
              <NoteArt text={w} col={p.col} size={360} font={64} />
            </div>
          );
        }
        const u = eBack(k(t, L - 0.12, L + 0.08));
        return (
          <div key={i} style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%,-50%) rotate(${p.rot}deg) scale(${0.25 + 0.75 * u})`, opacity: clamp01(u * 2)}}>
            <NoteArt text={w} col={p.col} size={80} font={14} />
          </div>
        );
      })}
      {/* views per day: flat */}
      <div style={{position: 'absolute', left: BOARD.x0, top: chartY - 52, fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: C.dim}}>VIEWS / DAY</div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={BOARD.x0} y1={chartY + chartH} x2={BOARD.x0 + W} y2={chartY + chartH} stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
        <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={flatU > 0 ? C.coral : 'rgba(242,242,238,0.7)'} strokeWidth={5} strokeLinejoin="round" />
        {flatU > 0 && <rect x={BOARD.x0} y={chartY + chartH - 40} width={W * flatU} height={44} fill="rgba(255,90,78,0.14)" />}
      </svg>
      {flatU > 0 && (
        <div style={{position: 'absolute', left: BOARD.x0 + W - 170, top: chartY + 4, transform: `scale(${eBack(k(t, flat + 0.2, flat + 0.5))})`, background: C.coral, color: C.bg, fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, padding: '6px 16px', borderRadius: 10}}>FLAT</div>
      )}
    </div>
  );
};

/* ───────────── views ladder ───────────── */
export type ViewStep = {at: number; v: number};
export const ViewsLadder: React.FC<{t: number; a: number; b: number; steps: ViewStep[]; plate: string; pip?: boolean; fadeIn?: number}> = ({t, a, b, steps, plate, pip = false, fadeIn = 0.15}) => {
  const o = life(t, a, b, fadeIn, 0.12);
  let i = -1;
  steps.forEach((s, j) => {
    if (t >= s.at) i = j;
  });
  const cur = steps[Math.max(0, i)];
  const from = i > 0 ? steps[i - 1].v : 0;
  const u = i < 0 ? 0 : eOutExpo(k(t, cur.at, cur.at + 0.75));
  const v = i < 0 ? 0 : from + (cur.v - from) * u;
  const delta = i < 0 ? 0 : cur.v - from;
  const pop = 1 + 0.07 * Math.sin(Math.PI * k(t, cur.at + 0.5, cur.at + 0.8));
  // chart: log-scaled, grows to the current value
  const lv = (x: number) => Math.log10(Math.max(10, x));
  const max = lv(Math.max(...steps.map((s) => s.v)) * 1.2);
  const N = 40;
  const pts = Array.from({length: N}, (_, j) => {
    const q = j / (N - 1);
    const val = 30 + (v - 30) * Math.pow(q, 2.2);
    return [100 + q * 880, 1660 - ((lv(val) - 1) / (max - 1)) * 420] as const;
  });
  const slide = pip ? eOut(k(t, a, a + 0.35)) : 1;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {!pip && <StoryPlate t={t} src={plate} dim={0.66} />}
      <Phone x={pip ? 700 + 200 * (1 - slide) : 486} y={pip ? 880 : 905} scale={pip ? 0.36 : 0.53} rot={pip ? 4 : 0} glow="rgba(198,255,61,0.16)">
        <div style={{position: 'absolute', inset: 0, background: '#0F1014', fontFamily: SANS}}>
          <div style={{position: 'absolute', left: 90, top: 190, fontFamily: MONO, fontSize: 40, fontWeight: 700, letterSpacing: 4, color: C.dim}}>VIDEO 46 · ANALYTICS</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: MONO, fontSize: 52, fontWeight: 700, letterSpacing: 8, color: C.dim}}>VIEWS</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontSize: 230, fontWeight: 900, letterSpacing: -6, color: C.text, fontVariantNumeric: 'tabular-nums', transform: `scale(${pop})`}}>{fmtN(v)}</div>
          {delta > 0 && (
            <div style={{position: 'absolute', left: '50%', top: 880, transform: `translateX(-50%) scale(${eBack(k(t, cur.at + 0.15, cur.at + 0.45))})`, background: 'rgba(198,255,61,0.16)', color: C.lime, fontFamily: MONO, fontSize: 58, fontWeight: 700, padding: '12px 34px', borderRadius: 40}}>
              +{fmtN(delta)}
            </div>
          )}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <defs>
              <linearGradient id="vl-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={C.lime} stopOpacity={0.3} />
                <stop offset="1" stopColor={C.lime} stopOpacity={0} />
              </linearGradient>
            </defs>
            <polygon points={`100,1680 ${pts.map((p) => p.join(',')).join(' ')} 980,1680`} fill="url(#vl-fill)" />
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.lime} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={pts[N - 1][0]} cy={pts[N - 1][1]} r={18} fill={C.lime} />
          </svg>
        </div>
      </Phone>
    </div>
  );
};

/* ───────────── one comment ───────────── */
export const CommentCard: React.FC<{t: number; a: number; b: number; type0: number; type1: number; text: string; handle: string; plate: string}> = ({t, a, b, type0, type1, text, handle, plate}) => {
  const o = life(t, a, b, 0.15, 0.15);
  const n = Math.round(text.length * clamp01((t - type0) / (type1 - type0)));
  const card = eBack(k(t, a, a + 0.4));
  const glow = eOut(k(t, type1 + 0.05, type1 + 0.5));
  const heart = eBack(k(t, type1 + 0.25, type1 + 0.55));
  const push = 1 + 0.08 * eInOut(k(t, a, b));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <StoryPlate t={t} src={plate} dim={0.7} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '45% 50%'}}>
        <div style={{position: 'absolute', left: 80, top: 640, fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 5, color: C.lime, opacity: card}}>1 NEW COMMENT</div>
        <div
          style={{
            position: 'absolute',
            left: 72,
            width: 820,
            top: 710,
            padding: '44px 48px 52px',
            borderRadius: 34,
            background: '#1A1C22',
            border: `2px solid ${glow > 0 ? `rgba(198,255,61,${0.2 + 0.5 * glow})` : C.line}`,
            boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${70 * glow}px rgba(198,255,61,${0.25 * glow})`,
            transform: `translateY(${40 * (1 - card)}px) scale(${0.92 + 0.08 * card})`,
            opacity: clamp01(card * 1.5),
            fontFamily: SANS,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
            <div style={{width: 84, height: 84, borderRadius: 42, background: 'linear-gradient(135deg, #8FD8F2, #6A5ACD)', color: '#fff', fontWeight: 900, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{handle.replace('@', '')[0].toUpperCase()}</div>
            <div style={{fontFamily: MONO, fontSize: 32, fontWeight: 700, color: C.dim}}>{handle} · now</div>
          </div>
          <div style={{marginTop: 30, fontSize: 72, fontWeight: 800, color: C.text, letterSpacing: -1, minHeight: 90}}>
            {text.slice(0, n)}
            {n < text.length && t >= type0 && <span style={{display: 'inline-block', width: 5, height: 64, background: C.lime, marginLeft: 6, verticalAlign: -6}} />}
          </div>
          <div style={{position: 'absolute', right: 44, bottom: 34, fontSize: 52, color: C.coral, transform: `scale(${heart})`}}>♥</div>
        </div>
      </div>
    </div>
  );
};
