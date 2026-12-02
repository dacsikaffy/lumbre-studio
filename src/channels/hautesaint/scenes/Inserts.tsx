/**
 * Close-up inserts (macro shots) for character videos: objects that prove a line of the script.
 * - PriceTagShot: a bag on the boutique counter, its cream price tag turned face-down as a shadow passes.
 * - PriceCardShot: a display card whose year and price roll upward (e.g. 2016 · $4,900 → 2023 · $10,200).
 * - BoxShot: a ribboned box slides into the pool of light on the counter.
 * - BookShot: a book under the lounge lamp (title, author, year on its cover).
 * Same light as the boutique and lounge sets: blinds from the upper right, hard flat planes, no gradients.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift, type Cam} from '../camera';
import {PLAYFAIR} from '../captions';
import {poly, v} from '../characters/geom';
import {clamp01, easeInOut, easeOut, lerp} from '../characters/motion';
import {BlindPatch, Motes, Rect} from '../sets/kit';
import {HS} from '../style';

/* ───────────── the hero bag (close-up scale) ───────────── */

/**
 * A structured top-handle bag drawn for close-ups: tapered body, a flap with straps and a turn-lock,
 * an arched handle, the near side in shade, a lit edge toward the window. Origin = bottom centre.
 */
export const HeroBag: React.FC<{x?: number; s?: number; tone?: string; shade?: string}> = ({x = 0, s = 1, tone = HS.cognac, shade = HS.espresso}) => {
  const P = (dx: number, dy: number) => v(x + dx * s, dy * s);
  const W = 230, H = 300, T = 30;
  const arch = (r: number, cy: number, th: number) => {
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI + (Math.PI * k) / 12;
      pts.push(P(r * Math.cos(a), cy + r * 0.9 * Math.sin(a)));
    }
    for (let k = 12; k >= 0; k--) {
      const a = Math.PI + (Math.PI * k) / 12;
      pts.push(P((r - th) * Math.cos(a), cy + (r - th) * 0.9 * Math.sin(a)));
    }
    return pts;
  };
  return (
    <g>
      <path d={poly(arch(118, -H + 4, 22))} fill={shade} />
      <path d={poly([P(-122, -H + 4), P(-96, -H + 4), P(-96, -H - 14), P(-122, -H - 14)])} fill={HS.obsidian} />
      <path d={poly([P(96, -H + 4), P(122, -H + 4), P(122, -H - 14), P(96, -H - 14)])} fill={HS.obsidian} />
      <path d={poly([P(-W + T, -H), P(W - T, -H), P(W, 0), P(-W, 0)])} fill={tone} />
      <path d={poly([P(-W + T, -H), P(-W + T + 70, -H), P(-W + 60, 0), P(-W, 0)])} fill={shade} />
      <path d={poly([P(-W, -14), P(W, -14), P(W, 0), P(-W, 0)])} fill={shade} />
      <path d={poly([P(W - T - 8, -H), P(W - T, -H), P(W, 0), P(W - 8, 0)])} fill={HS.camel} />
      <path d={poly([P(-W + T - 6, -H + 10), P(W - T + 6, -H + 10), P(W - T + 16, -H + 132), P(-W + T - 16, -H + 132)].map((q) => v(q.x - 5, q.y + 7)))} fill={HS.obsidian} opacity={0.6} />
      <path d={poly([P(-W + T - 6, -H - 2), P(W - T + 6, -H - 2), P(W - T + 16, -H + 126), P(-W + T - 16, -H + 126)])} fill={tone} />
      <path d={poly([P(-W + T - 6, -H - 2), P(-W + T + 60, -H - 2), P(-W + T + 50, -H + 126), P(-W + T - 16, -H + 126)])} fill={shade} />
      <path d={poly([P(-72, -H + 40), P(-48, -H + 40), P(-48, -H + 160), P(-72, -H + 160)])} fill={shade} />
      <path d={poly([P(48, -H + 40), P(72, -H + 40), P(72, -H + 160), P(48, -H + 160)])} fill={shade} />
      <path d={poly([P(-90, -H + 118), P(90, -H + 118), P(90, -H + 136), P(-90, -H + 136)])} fill={shade} />
      <path d={poly([P(-22, -H + 108), P(22, -H + 108), P(22, -H + 148), P(-22, -H + 148)])} fill={HS.brass} />
      <path d={poly([P(-6, -H + 116), P(6, -H + 116), P(6, -H + 140), P(-6, -H + 140)])} fill={HS.obsidian} />
      <path d={poly([P(-W + T - 2, -H + 112), P(W - T + 2, -H + 112), P(W - T + 3, -H + 115), P(-W + T - 3, -H + 115)])} fill={shade} opacity={0.7} />
    </g>
  );
};

/* ───────────── the counter close-up (shared) ───────────── */

/** Boutique counter in close-up: the far wall in blind light, the espresso top with its brass lip. */
const CounterMacro: React.FC<{frame: number; children: React.ReactNode; pool?: number}> = ({frame, children, pool = 0}) => {
  const shift = (frame * 0.3) % 90;
  return (
    <>
      <Layer d={0.62}>
        <Rect x={-3000} y={-4000} w={6000} h={4200} fill={HS.wall} />
        <BlindPatch x={-1400} w={2600} yTop={-2400} n={18} gap={110} thick={52} slope={0.3} shift={shift} />
        {/* a niche, far and out of reach */}
        <Rect x={500} y={-1500} w={420} h={760} fill={HS.ivory} />
        <Rect x={522} y={-1478} w={376} h={716} fill={HS.espresso} />
        <Rect x={522} y={-1478} w={40} h={716} fill={HS.roomLit} />
      </Layer>
      <Layer d={1}>
        {/* counter top seen from just above: the slab, its sheen, the brass lip, the dark front */}
        <path d={poly([v(-2000, -230), v(2000, -230), v(2000, 0), v(-2000, 0)])} fill={HS.espresso} />
        <path d={poly([v(-2000, -150), v(2000, -170), v(2000, -150), v(-2000, -132)])} fill={HS.roomLit} />
        <path d={poly([v(-260 + pool, -220), v(420 + pool, -220), v(300 + pool, -6), v(-420 + pool, -6)])} fill={HS.camel} opacity={0.22} />
        {children}
        <Rect x={-2000} y={-4} w={4000} h={10} fill={HS.brass} />
        <Rect x={-2000} y={6} w={4000} h={1400} fill={HS.obsidian} />
        <Rect x={-2000} y={6} w={4000} h={8} fill={HS.espressoLit} />
        {Array.from({length: 6}, (_, i) => (
          <g key={i}>
            <Rect x={-1900 + i * 640} y={70} w={560} h={600} fill={HS.espresso} />
            <Rect x={-1900 + i * 640} y={70} w={560} h={10} fill={HS.obsidian} />
            <Rect x={-1900 + i * 640 + 550} y={70} w={10} h={600} fill={HS.roomLit} />
          </g>
        ))}
        <Rect x={-2000} y={40} w={4000} h={3} fill={HS.brass} />
      </Layer>
    </>
  );
};

/** Close-up camera: objects fill the frame, the counter front leaves a dark band below for the captions. */
const macroCam = (frame: number, push = 0.08, x0 = 0): Cam => drift({x: x0 + 24 * easeInOut(frame / 420), y: -330, zoom: 1.7 * (1 + push * easeInOut(frame / 420))}, frame, 0.5);

/* ───────────── price tag ───────────── */

/**
 * A bag on the counter; its cream tag (string, brass eyelet, the price in Playfair) hangs in front of it.
 * At `turnAt` a shadow sweeps across the counter and the tag turns face-down (blank side up).
 * `faceDown` starts it already turned (the bookend).
 */
export const PriceTagShot: React.FC<{price?: string; turnAt?: number; faceDown?: boolean}> = ({price = '£10,200', turnAt = 100, faceDown = false}) => {
  const frame = useCurrentFrame();
  const t = faceDown ? 1 : clamp01((frame - turnAt) / 26);
  const turn = easeInOut(t);
  // the card turns about its string: width follows cos, the back shows past 90°
  const sx = Math.cos(Math.PI * turn);
  const sway = 3 * Math.sin(frame / 37);
  const tagX = 150, tagY = -250;
  // a figure's shadow passes across the counter around the turn
  const sh = faceDown ? -1 : clamp01((frame - turnAt + 24) / 60);
  const shX = lerp(1400, -1700, easeInOut(sh));
  return (
    <AbsoluteFill style={{background: HS.wall}}>
      <Stage cam={macroCam(frame, 0.1)} bg={HS.wall}>
        <CounterMacro frame={frame}>
          {/* the bag, its own hard shadow on the slab */}
          <path d={poly([v(-280, -40), v(160, -40), v(20, -4), v(-420, -4)])} fill={HS.obsidian} opacity={0.55} />
          <g transform="translate(0 -40)">
            <HeroBag x={-60} s={0.95} />
          </g>
          {/* string from the handle to the tag */}
          <path d={poly([v(44, -398), v(48, -398), v(tagX + 4, tagY + 2), v(tagX, tagY + 2)])} fill={HS.obsidian} />
          <g transform={`translate(${tagX} ${tagY}) rotate(${12 + sway})`}>
            <g transform={`scale(${Math.max(0.02, Math.abs(sx))} 1)`}>
              <path d={poly([v(-2, 8), v(170, 8), v(170, 108), v(-2, 108)])} fill={HS.obsidian} transform="translate(-6 6)" />
              <path d={poly([v(0, 0), v(176, 0), v(176, 104), v(0, 104)])} fill={sx >= 0 ? HS.cream : HS.ivory} />
              <circle cx={18} cy={18} r={7} fill={HS.brass} />
              <circle cx={18} cy={18} r={3} fill={HS.obsidian} />
              {sx >= 0 ? (
                <text x={96} y={74} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={600} fontSize={36} fill={HS.obsidian} style={{fontVariantNumeric: 'lining-nums'}}>
                  {price}
                </text>
              ) : (
                <path d={poly([v(40, 50), v(150, 50), v(150, 54), v(40, 54)])} fill={HS.wallDeep} />
              )}
            </g>
          </g>
          {/* the passing shadow (someone behind the counter, unseen) */}
          {sh > 0 && sh < 1 ? <path d={poly([v(shX, -2400), v(shX + 520, -2400), v(shX + 260, 0), v(shX - 260, 0)])} fill={HS.obsidian} opacity={0.5} /> : null}
        </CounterMacro>
      </Stage>
    </AbsoluteFill>
  );
};
export const PriceTagFaceDownShot: React.FC = () => <PriceTagShot faceDown />;

/* ───────────── price card ───────────── */

const fmt = (n: number, cur: string) => `${cur}${Math.round(n / 100) * 100 >= 1000 ? (Math.round(n / 100) * 100).toLocaleString('en-US') : Math.round(n)}`;

/** A brass-edged display card beside a bag; the year and the price roll up together. */
export const PriceCardShot: React.FC<{from?: [number, number]; to?: [number, number]; cur?: string; rollAt?: number; rollFrames?: number}> = ({from = [2016, 4900], to = [2023, 10200], cur = '$', rollAt = 40, rollFrames = 170}) => {
  const frame = useCurrentFrame();
  const k = easeInOut(clamp01((frame - rollAt) / rollFrames));
  const year = Math.round(lerp(from[0], to[0], k));
  const price = lerp(from[1], to[1], k);
  const cx = 0;
  return (
    <AbsoluteFill style={{background: HS.wall}}>
      <Stage cam={macroCam(frame, 0.1, 10)} bg={HS.wall}>
        <CounterMacro frame={frame} pool={-120}>
          <g transform="translate(0 -40)">
            <HeroBag x={-150} s={0.5} tone={HS.obsidian} shade={HS.espresso} />
          </g>
          {/* easel card */}
          <path d={poly([v(cx - 4, -40), v(cx + 330, -40), v(cx + 250, -4), v(cx - 84, -4)])} fill={HS.obsidian} opacity={0.55} />
          <path d={poly([v(cx + 30, -40), v(cx + 46, -40), v(cx + 120, -20), v(cx + 104, -20)])} fill={HS.obsidian} />
          <Rect x={cx - 8} y={-468} w={296} h={428} fill={HS.brass} />
          <Rect x={cx} y={-460} w={280} h={412} fill={HS.cream} />
          <Rect x={cx} y={-460} w={280} h={14} fill={HS.wallDeep} />
          <text x={cx + 140} y={-350} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={500} fontSize={44} letterSpacing={6} fill={HS.espresso} style={{fontVariantNumeric: 'lining-nums'}}>
            {year}
          </text>
          <Rect x={cx + 95} y={-325} w={90} h={3} fill={HS.oxblood} />
          <text x={cx + 140} y={-196} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={600} fontSize={60} fill={HS.obsidian} style={{fontVariantNumeric: 'lining-nums tabular-nums'}}>
            {fmt(price, cur)}
          </text>
        </CounterMacro>
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────────── the box ───────────── */

/** A cream box with an espresso ribbon slides into the pool of light and settles: the "yes". */
export const BoxShot: React.FC<{slideAt?: number}> = ({slideAt = 30}) => {
  const frame = useCurrentFrame();
  const x = lerp(1500, 0, easeOut(clamp01((frame - slideAt) / 80)));
  const w = 520, h = 300, top = -60;
  return (
    <AbsoluteFill style={{background: HS.wall}}>
      <Stage cam={macroCam(frame, 0.1)} bg={HS.wall}>
        <CounterMacro frame={frame}>
          <g transform={`translate(${x} 0)`}>
            <path d={poly([v(-w / 2, top + 20), v(w / 2, top + 20), v(w / 2 - 120, -4), v(-w / 2 - 120, -4)])} fill={HS.obsidian} opacity={0.6} />
            {/* box: lid band, body, the lit lid edge */}
            <Rect x={-w / 2} y={top - h} w={w} h={h} fill={HS.ivory} />
            <Rect x={-w / 2} y={top - h} w={w} h={80} fill={HS.cream} />
            <Rect x={-w / 2} y={top - h + 80} w={w} h={8} fill={HS.wallDeep} />
            <Rect x={-w / 2} y={top - h} w={60} h={h} fill={HS.wallDeep} />
            {/* ribbon and bow */}
            <Rect x={-30} y={top - h} w={56} h={h} fill={HS.espresso} />
            <path d={poly([v(-6, top - h), v(-150, top - h - 80), v(-170, top - h - 24), v(-20, top - h + 6)])} fill={HS.espresso} />
            <path d={poly([v(6, top - h), v(150, top - h - 84), v(176, top - h - 30), v(20, top - h + 6)])} fill={HS.espressoLit} />
            <Rect x={-22} y={top - h - 20} w={44} h={36} fill={HS.obsidian} />
          </g>
        </CounterMacro>
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────────── the book under the lamp ───────────── */

/** A cloth-bound book on the lounge side table, the lamp's pool of light on its cover. */
export const BookShot: React.FC<{title?: [string, string]; author?: string; year?: string}> = ({title = ['THE THEORY OF', 'THE LEISURE CLASS'], author = 'THORSTEIN VEBLEN', year = '1899'}) => {
  const frame = useCurrentFrame();
  const cam: Cam = drift({x: 20 + 30 * easeInOut(frame / 420), y: -250, zoom: 1.2 * (1 + 0.1 * easeInOut(frame / 420))}, frame, 0.5);
  const shift = (frame * 0.2) % 90;
  // cover in light perspective (lying on the table, seen from above at an angle)
  const A = v(-330, -330), B = v(360, -350), C = v(420, -40), D = v(-380, -30);
  const Q = (u: number, w: number) => v(lerp(lerp(A.x, B.x, u), lerp(D.x, C.x, u), w), lerp(lerp(A.y, B.y, u), lerp(D.y, C.y, u), w));
  const line = (u0: number, u1: number, w0: number, w1: number) => [Q(u0, w0), Q(u1, w0), Q(u1, w1), Q(u0, w1)];
  const tc = Q(0.54, 0.22);
  return (
    <AbsoluteFill style={{background: HS.espresso}}>
      <Stage cam={cam} bg={HS.espresso}>
        <Layer d={0.6}>
          <Rect x={-3000} y={-4000} w={6000} h={4200} fill={HS.espresso} />
          {Array.from({length: 6}, (_, i) => (
            <Rect key={i} x={-2600 + i * 900} y={-3400} w={760} h={2200} fill={HS.obsidian} />
          ))}
          <BlindPatch x={-900} w={2000} yTop={-2600} n={12} gap={120} thick={22} slope={0.2} shift={shift} fill={HS.cognac} />
        </Layer>
        <Layer d={1}>
          {/* table top, its camel edge, the lamp base and stem at the left */}
          <path d={poly([v(-2000, -420), v(2000, -420), v(2000, 0), v(-2000, 0)])} fill={HS.cognac} />
          <path d={poly([v(-2000, -300), v(2000, -330), v(2000, -310), v(-2000, -282)])} fill={HS.camel} opacity={0.5} />
          <Rect x={-2000} y={-6} w={4000} h={10} fill={HS.camel} />
          <Rect x={-2000} y={4} w={4000} h={1400} fill={HS.obsidian} />
          <Rect x={-760} y={-480} w={160} h={70} fill={HS.obsidian} />
          <Rect x={-700} y={-2400} w={34} h={1930} fill={HS.obsidian} />
          {/* the lamp's pool of light */}
          <path d={poly([v(-640, -420), v(760, -420), v(900, -4), v(-760, -4)])} fill={HS.ivory} opacity={0.16} />
          {/* book: page block, cover, spine band, title */}
          <path d={poly([D, C, v(C.x + 8, C.y + 26), v(D.x - 6, D.y + 26)])} fill={HS.ivory} />
          <path d={poly([v(D.x - 6, D.y + 26), v(C.x + 8, C.y + 26), v(C.x - 160, C.y + 60), v(D.x - 160, D.y + 60)])} fill={HS.obsidian} opacity={0.5} />
          <path d={poly([A, B, C, D])} fill={HS.oxblood} />
          <path d={poly(line(0, 0.09, 0, 1))} fill={HS.obsidian} />
          <path d={poly(line(0.17, 0.92, 0.12, 0.88))} fill={HS.cream} />
          <path d={poly(line(0.34, 0.76, 0.53, 0.545))} fill={HS.oxblood} />
          {/* ribbon bookmark */}
          <path d={poly([Q(0.62, 1), Q(0.66, 1), v(Q(0.66, 1).x + 10, Q(0.66, 1).y + 130), v(Q(0.62, 1).x + 4, Q(0.62, 1).y + 120)])} fill={HS.brass} />
          <g transform={`translate(${tc.x} ${tc.y}) rotate(-1.2)`} fontFamily={PLAYFAIR} textAnchor="middle" fill={HS.obsidian}>
            <text y={20} fontSize={30} fontWeight={600} letterSpacing={3}>{title[0]}</text>
            <text y={62} fontSize={30} fontWeight={600} letterSpacing={3}>{title[1]}</text>
            <text y={150} fontSize={20} fontWeight={500} letterSpacing={5} fill={HS.espresso}>{author}</text>
            <text y={196} fontSize={24} fontWeight={500} letterSpacing={7} fill={HS.oxblood} style={{fontVariantNumeric: 'lining-nums'}}>{year}</text>
          </g>
        </Layer>
        <Layer d={1.05}>
          <Motes frame={frame} x={-600} w={1300} yTop={-1500} h={1200} n={14} seed={13} fill={HS.camel} />
        </Layer>
      </Stage>
    </AbsoluteFill>
  );
};
