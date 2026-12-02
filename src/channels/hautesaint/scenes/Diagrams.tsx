/**
 * Archival micro-diagrams (Episode blueprint §2): pure-code editorial graphics that alternate with the character
 * vignettes every 3–5 s. Cream archival paper, ink hairlines, crop marks, a "FIG." index, a slow 1.5–3 % push-in.
 * Brass for measures, oxblood for the counterpoint, obsidian for inversions. Bold 1–3 word labels, no clutter.
 *
 * Every diagram is a shot (own clock from 0); `at*` props are frames inside the shot, usually from `ctx.wordAt()`.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {PLAYFAIR} from '../captions';
import {Character, characterShadow, type Archetype} from '../characters/cast';
import {breathe, clamp01, easeInOut, easeOut, toFK} from '../characters/motion';
import {FloorShadow} from '../characters/parts';
import type {Pose} from '../characters/rig';
import {SHADOW} from './Actor';
import {HS} from '../style';

const W = 1080, H = 1920;
const T = (f: number, a: number, d: number) => clamp01((f - a) / d);

/* ───────────── the archival page ───────────── */

/** Paper ground, crop marks, the figure index and a slow push-in; `dark` inverts to obsidian. */
const Page: React.FC<{fig: string; dark?: boolean; children: React.ReactNode; push?: number}> = ({fig, dark, children, push = 0.025}) => {
  const f = useCurrentFrame();
  const s = 1 + push * easeInOut(f / 360);
  const ink = dark ? HS.cream : HS.obsidian;
  const crop = (x: number, y: number, sx: number, sy: number) => (
    <g key={`${x}-${y}`} stroke={dark ? HS.espressoLit : HS.wallDeep} strokeWidth={2}>
      <line x1={x} y1={y} x2={x + 40 * sx} y2={y} />
      <line x1={x} y1={y} x2={x} y2={y + 40 * sy} />
    </g>
  );
  return (
    <AbsoluteFill style={{background: dark ? HS.obsidian : HS.cream}}>
      <AbsoluteFill style={{transform: `scale(${s})`}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {crop(70, 160, 1, 1)}
          {crop(W - 70, 160, -1, 1)}
          {crop(70, H - 300, 1, -1)}
          {crop(W - 70, H - 300, -1, -1)}
          <text x={96} y={214} fontFamily={PLAYFAIR} fontSize={22} letterSpacing={5} fill={ink} opacity={0.55}>
            {`HS · FIG. ${fig}`}
          </text>
          {children}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A bold label set on a hard-edged plate (ink on paper, or paper on ink). */
export const Label: React.FC<{x: number; y: number; text: string; size?: number; dark?: boolean; o?: number; anchor?: 'middle' | 'start'}> = ({x, y, text, size = 64, dark, o = 1, anchor = 'middle'}) => {
  // bold capitals run wide: ~0.74 em per character plus side padding
  const w = text.length * size * 0.74 + size * 0.9;
  const x0 = anchor === 'middle' ? x - w / 2 : x;
  return (
    <g opacity={o}>
      <rect x={x0} y={y - size * 0.95} width={w} height={size * 1.35} fill={dark ? HS.cream : HS.obsidian} />
      <text x={x0 + w / 2} y={y} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={700} fontSize={size} letterSpacing={size * 0.04} fill={dark ? HS.obsidian : HS.cream} style={{fontVariantNumeric: 'lining-nums'}}>
        {text}
      </text>
    </g>
  );
};

const Small: React.FC<{x: number; y: number; text: string; dark?: boolean; o?: number; anchor?: 'middle' | 'start' | 'end'}> = ({x, y, text, dark, o = 1, anchor = 'middle'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={PLAYFAIR} fontWeight={500} fontSize={30} letterSpacing={7} fill={dark ? HS.cream : HS.espresso} opacity={o}>
    {text}
  </text>
);

/* ───────────── timer ───────────── */

/** A brass stopwatch dial and numerals counting up to `to` seconds over `runFrames` (e.g. "they read you in ten seconds"). */
export const TimerShot: React.FC<{to?: number; startAt?: number; runFrames?: number; caption?: string; fig?: string}> = ({to = 10, startAt = 6, runFrames = 150, caption = 'TIME TO READ YOU', fig = '1'}) => {
  const f = useCurrentFrame();
  const k = easeInOut(T(f, startAt, runFrames));
  const secs = Math.min(to, Math.floor(k * to + 0.0001));
  const cx = 540, cy = 860, r = 300;
  const a = -Math.PI / 2 + 2 * Math.PI * k * (to / 60);
  return (
    <Page fig={fig}>
      <circle cx={cx} cy={cy} r={r + 18} fill={HS.brass} />
      <circle cx={cx} cy={cy} r={r} fill={HS.ivory} />
      {Array.from({length: 60}, (_, i) => {
        const t = (i / 60) * 2 * Math.PI - Math.PI / 2, l = i % 5 === 0 ? 34 : 14;
        return <line key={i} x1={cx + Math.cos(t) * (r - 20)} y1={cy + Math.sin(t) * (r - 20)} x2={cx + Math.cos(t) * (r - 20 - l)} y2={cy + Math.sin(t) * (r - 20 - l)} stroke={i / 60 <= k * (to / 60) + 1e-6 ? HS.oxblood : HS.espresso} strokeWidth={i % 5 === 0 ? 6 : 3} />;
      })}
      {/* the swept sector, then the hand */}
      <path d={`M ${cx} ${cy} L ${cx} ${cy - r + 60} A ${r - 60} ${r - 60} 0 ${k * (to / 60) > 0.5 ? 1 : 0} 1 ${cx + Math.cos(a) * (r - 60)} ${cy + Math.sin(a) * (r - 60)} Z`} fill={HS.oxblood} opacity={0.14} />
      <line x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 50)} y2={cy + Math.sin(a) * (r - 50)} stroke={HS.obsidian} strokeWidth={8} />
      <circle cx={cx} cy={cy} r={18} fill={HS.brass} />
      <rect x={cx - 30} y={cy - r - 78} width={60} height={60} fill={HS.brass} />
      <Label x={cx} y={1360} text={`00:${String(secs).padStart(2, '0')}`} size={120} />
      <Small x={cx} y={1470} text={caption} />
    </Page>
  );
};

/* ───────────── meter ───────────── */

/** A muted brass gauge that fills step by step as items are named (`items[i].at` frames). */
export const MeterShot: React.FC<{title?: string; items?: Array<{label: string; at: number}>; fig?: string}> = ({title = 'STATUS = DISPLAY', items = [{label: 'THE WATCH', at: 30}, {label: 'THE CAR', at: 80}, {label: 'THE NAME', at: 130}], fig = '2'}) => {
  const f = useCurrentFrame();
  const x0 = 160, x1 = 920, y = 1060;
  const filled = items.reduce((n, it, i) => n + easeOut(T(f, it.at, 24)) / items.length, 0);
  return (
    <Page fig={fig}>
      <Label x={540} y={560} text={title} size={76} />
      <rect x={x0} y={y - 40} width={x1 - x0} height={80} fill={HS.ivory} />
      <rect x={x0} y={y - 40} width={(x1 - x0) * filled} height={80} fill={HS.brass} />
      <rect x={x0} y={y + 40} width={x1 - x0} height={4} fill={HS.espresso} />
      {items.map((it, i) => {
        const xx = x0 + ((x1 - x0) * (i + 1)) / items.length;
        const o = easeOut(T(f, it.at, 16));
        return (
          <g key={i}>
            <rect x={xx - 2} y={y - 60} width={4} height={140} fill={HS.espresso} />
            <Small x={xx - (x1 - x0) / items.length / 2} y={y + 130} text={it.label} o={o} />
          </g>
        );
      })}
      <Small x={540} y={1330} text="HOW MOST PEOPLE READ WEALTH" o={0.7} />
    </Page>
  );
};

/* ───────────── inversion ───────────── */

/** The reframe: cream paper, then a hard cut to obsidian at `cutAt`, the label inverting with it. */
export const InversionShot: React.FC<{before?: string; after?: string; cutAt?: number; fig?: string}> = ({before = 'STATUS = SHOWN', after = 'STATUS ≠ SHOWN', cutAt = 60, fig = '3'}) => {
  const f = useCurrentFrame();
  const dark = f >= cutAt;
  const draw = easeInOut(T(f, cutAt + 8, 26));
  return (
    <Page fig={fig} dark={dark} push={0.03}>
      <Label x={540} y={900} text={dark ? after : before} size={92} dark={dark} />
      {dark ? <rect x={540 - 330 * draw} y={1010} width={660 * draw} height={5} fill={HS.brass} /> : <rect x={210} y={1010} width={660} height={5} fill={HS.wallDeep} />}
      <Small x={540} y={1120} text={dark ? 'AT THE TOP' : 'WHAT MOST PEOPLE THINK'} dark={dark} o={0.8} />
    </Page>
  );
};

/* ───────────── split screen ───────────── */

export interface SplitSide {
  label: string;
  a?: Archetype;
  pose?: Pose;
  /** A bar value 0–1 instead of a figure (for measured comparisons). */
  bar?: number;
  dark?: boolean;
}

/** Vertical split A | B: two archival panels with a brass divider. Figures stand in each, or brass bars compare. */
export const SplitShot: React.FC<{left: SplitSide; right: SplitSide; title?: string; fig?: string; revealAt?: number}> = ({left, right, title, fig = '4', revealAt = 0}) => {
  const f = useCurrentFrame();
  const panel = (side: SplitSide, x0: number, i: number) => {
    const cx = x0 + 270;
    const o = easeOut(T(f, revealAt + i * 14, 20));
    const fill = side.dark ? HS.espresso : HS.ivory;
    const pose = side.a ? breathe(toFK(side.a.build, side.pose ?? side.a.pose), f, 60, i * 1.7, 0.6) : undefined;
    return (
      <g key={i}>
        <clipPath id={`split-clip-${i}`}>
          <rect x={x0 + 20} y={420} width={500} height={1120} />
        </clipPath>
        <rect x={x0 + 20} y={420} width={500} height={1120} fill={fill} />
        <g clipPath={`url(#split-clip-${i})`}>
        {side.dark ? <rect x={x0 + 160} y={520} width={220} height={760} fill={HS.cream} opacity={0.12} /> : null}
        {side.a && pose ? (
          <g transform={`translate(${cx - (side.a.pose?.seat ? 70 : 0)} 1430) scale(0.86)`} opacity={o}>
            <FloorShadow groups={characterShadow(side.a, pose)} {...SHADOW} />
            <Character a={side.a} id={`split-${i}`} pose={pose} />
          </g>
        ) : null}
        {side.bar != null ? (
          <g opacity={o}>
            <rect x={cx - 70} y={1430 - 820 * side.bar * easeOut(T(f, revealAt + 10 + i * 14, 40))} width={140} height={820 * side.bar * easeOut(T(f, revealAt + 10 + i * 14, 40))} fill={i ? HS.oxblood : HS.brass} />
            <rect x={x0 + 60} y={1430} width={420} height={4} fill={HS.espresso} />
          </g>
        ) : null}
        </g>
        <Label x={cx} y={1520 + 0} text={side.label} size={50} dark={side.dark} o={o} />
      </g>
    );
  };
  return (
    <Page fig={fig}>
      {title ? <Label x={540} y={330} text={title} size={62} /> : null}
      {panel(left, 0, 0)}
      {panel(right, 540, 1)}
      <rect x={537} y={400} width={6} height={1160} fill={HS.brass} />
    </Page>
  );
};

/* ───────────── trend lines ───────────── */

/** Two lines drawing on and crossing: `a` rises (brass), `b` falls (oxblood), the crossing marked. */
export const TrendShot: React.FC<{a?: string; b?: string; xLabel?: string; fig?: string; drawAt?: number; title?: string}> = ({a = 'EFFORT SHOWN', b = 'STATUS READ', xLabel = 'THE MORE YOU TRY →', fig = '5', drawAt = 10, title = 'COUNTER-SIGNALLING'}) => {
  const f = useCurrentFrame();
  const k = easeInOut(T(f, drawAt, 150));
  const x0 = 170, x1 = 910, y0 = 1320, y1 = 620;
  const line = (from: number, to: number) => {
    const n = 40, pts: string[] = [];
    for (let i = 0; i <= n * k; i++) {
      const u = i / n;
      const y = from + (to - from) * (u * u * (3 - 2 * u));
      pts.push(`${x0 + (x1 - x0) * u},${y}`);
    }
    return pts.join(' ');
  };
  const cross = k > 0.5 ? easeOut(T(f, drawAt + 80, 24)) : 0;
  return (
    <Page fig={fig}>
      <Label x={540} y={430} text={title} size={58} />
      <rect x={x0} y={y1 - 20} width={3} height={y0 - y1 + 20} fill={HS.espresso} />
      <rect x={x0} y={y0} width={x1 - x0} height={3} fill={HS.espresso} />
      {[0.25, 0.5, 0.75].map((g) => (
        <rect key={g} x={x0} y={y0 - (y0 - y1) * g} width={x1 - x0} height={1.5} fill={HS.wallDeep} />
      ))}
      <polyline points={line(y0 - 60, y1 + 30)} fill="none" stroke={HS.brass} strokeWidth={10} />
      <polyline points={line(y1 + 30, y0 - 60)} fill="none" stroke={HS.oxblood} strokeWidth={10} />
      <circle cx={(x0 + x1) / 2} cy={(y0 + y1) / 2 - 15} r={26 * cross} fill="none" stroke={HS.obsidian} strokeWidth={5} />
      <Small x={x1} y={y1 - 20} text={a} anchor="end" o={k} />
      <Small x={x1} y={y0 - 90} text={b} anchor="end" o={k} />
      <Small x={540} y={y0 + 80} text={xLabel} o={0.8} />
    </Page>
  );
};

/* ───────────── rule header ───────────── */

/** Full-frame numbered rule: a large numeral on a paper plate, the rule's name in spaced capitals. */
export const RuleHeaderShot: React.FC<{numeral: string; name: string; fig?: string}> = ({numeral, name, fig = 'I'}) => {
  const f = useCurrentFrame();
  const o = easeOut(T(f, 0, 14));
  const rule = easeInOut(T(f, 8, 30));
  return (
    <Page fig={fig} dark push={0.02}>
      <g opacity={o}>
        <rect x={380} y={640} width={320} height={320} fill={HS.cream} />
        <text x={540} y={880} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={600} fontSize={230} fill={HS.obsidian}>
          {numeral}
        </text>
        <text x={540} y={1110} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={600} fontSize={66} letterSpacing={20} fill={HS.cream}>
          {name}
        </text>
      </g>
      <rect x={540 - 120 * rule} y={1160} width={240 * rule} height={5} fill={HS.brass} />
    </Page>
  );
};
