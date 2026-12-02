/**
 * Set: the Parisian boutique. A sunlit cream salon: a row of display niches each holding one handbag on a
 * plinth (the clasp the only brass), a tall arched mirror, wainscot, a French cabochon stone floor in true
 * perspective, an obsidian counter with a brass edge (its own layer, so staff stand behind it), and the
 * glass-door frame with a brass push bar passing near the lens.
 */
import React from 'react';
import {Layer, project, useCam, type Cam} from '../camera';
import {poly, v, type V} from '../characters/geom';
import {HS} from '../style';
import {BlindPatch, blindBands, Motes, Panel, Rect} from './kit';

export const BOUTIQUE_WALL_D = 0.84;
/** The counter's layer: in front of the wall, just behind the cast plane (staff behind it at ~0.95). */
export const COUNTER_D = 0.97;
const X0 = -2400, X1 = 4200, TOP = -2400;
export const BOUTIQUE = {niches: [-640, -160, 320], mirror: 1500, counter: {x: 880, w: 980}, door: 430};
const PATCHES = [-1500, 700];
const shiftAt = (frame: number) => (frame * 0.16) % 80;
const PATCH = (px: number, i: number, sh: number) => blindBands(px, 1500, -1700 + i * 70, 13, 80, 36, 0.34, sh);

/** Blind light as it falls on the cast plane (see corridorSunOnCast). */
export const boutiqueSunOnCast = (c: Cam, frame: number): V[][] => {
  const k = BOUTIQUE_WALL_D;
  const m = (p: V) => v(c.x + (p.x - c.x) * k, c.y + (p.y - c.y) * k);
  return PATCHES.flatMap((px, i) => PATCH(px, i, shiftAt(frame)).map((q) => q.map(m)));
};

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

/** One handbag on a plinth inside a niche (old small drawing, kept for distant shots). */
export const Bag: React.FC<{x: number; y: number; s?: number; tone?: string}> = ({x, y, s = 1, tone = HS.cognac}) => {
  const P = (dx: number, dy: number) => v(x + dx * s, y + dy * s);
  return (
    <g>
      {/* handle */}
      <path d={poly([P(-34, -74), P(34, -74), P(40, -36), P(28, -36), P(24, -62), P(-24, -62), P(-28, -36), P(-40, -36)])} fill={HS.espresso} />
      <path d={poly([P(-70, -40), P(70, -40), P(80, 40), P(-80, 40)])} fill={tone} />
      <path d={poly([P(-80, 40), P(-70, -40), P(-30, -40), P(-38, 40)])} fill={HS.espresso} />
      <path d={poly([P(-72, -42), P(72, -42), P(64, 4), P(-64, 4)])} fill={HS.espresso} />
      <path d={poly([P(-8, -2), P(8, -2), P(8, 12), P(-8, 12)])} fill={HS.brass} />
    </g>
  );
};

const Niche: React.FC<{x: number; i: number}> = ({x, i}) => {
  const w = 320, top = -1500, h = 660;
  return (
    <g>
      {/* reveal: lit left jamb, shadow top lip */}
      <Rect x={x - 22} y={top - 22} w={w + 44} h={h + 44} fill={HS.ivory} />
      <Rect x={x} y={top} w={w} h={h} fill={HS.espresso} />
      <path d={poly([v(x, top), v(x + 36, top + 30), v(x + 36, top + h), v(x, top + h)])} fill={HS.roomLit} />
      <Rect x={x} y={top} w={w} h={30} fill={HS.obsidian} />
      {/* a pool of light on the plinth from a hidden lamp: flat, hard-edged */}
      <path d={poly([v(x + 90, top + 30), v(x + w - 60, top + 30), v(x + w - 20, top + h - 140), v(x + 50, top + h - 140)])} fill={HS.roomLit} />
      <Rect x={x + 70} y={top + h - 140} w={w - 120} h={140} fill={HS.ivory} />
      <Rect x={x + 70} y={top + h - 140} w={w - 120} h={12} fill={HS.cream} />
      <path d={poly([v(x + 70, top + h - 128), v(x + 92, top + h - 128), v(x + 92, top + h), v(x + 70, top + h)])} fill={HS.wallDeep} />
      <g transform={`translate(0 ${top + h - 140})`}>
        <HeroBag x={x + w / 2 + 4} s={0.42} tone={i === 1 ? HS.obsidian : i === 2 ? HS.camel : HS.cognac} shade={i === 2 ? HS.cognac : HS.espresso} />
      </g>
    </g>
  );
};

/** Tall arched mirror: obsidian frame, the glass a shade deeper than the wall, one reflection band. */
const Mirror: React.FC<{x: number}> = ({x}) => {
  const w = 420, top = -1760, bot = -120;
  const arch = (inset: number) => {
    const r = w / 2 - inset;
    const cx = x + w / 2, cy = top + w / 2;
    const pts: V[] = [v(x + inset, bot - inset)];
    for (let k = 0; k <= 16; k++) {
      const a = Math.PI + (Math.PI * k) / 16;
      pts.push(v(cx + r * Math.cos(a), cy + r * Math.sin(a)));
    }
    pts.push(v(x + w - inset, bot - inset));
    return pts;
  };
  return (
    <g>
      <path d={poly(arch(-18))} fill={HS.obsidian} />
      <path d={poly(arch(0))} fill={HS.wallDeep} />
      <clipPath id="hs-mirror-glass">
        <path d={poly(arch(0))} />
      </clipPath>
      <g clipPath="url(#hs-mirror-glass)">
        <path d={poly([v(x + 60, bot), v(x + 150, bot), v(x + w + 40, top + 100), v(x + w - 50, top + 100)])} fill={HS.ivory} opacity={0.55} />
        <path d={poly([v(x + 190, bot), v(x + 214, bot), v(x + w + 120, top + 180), v(x + w + 96, top + 180)])} fill={HS.ivory} opacity={0.45} />
      </g>
      <Rect x={x - 30} y={bot - 4} w={w + 60} h={24} fill={HS.obsidian} />
    </g>
  );
};

const Wall: React.FC<{frame: number}> = ({frame}) => {
  const sh = shiftAt(frame);
  return (
    <g>
      <Rect x={X0} y={TOP} w={X1 - X0} h={-TOP} fill={HS.wall} />
      {PATCHES.map((px, i) => (
        <BlindPatch key={i} x={px} w={1500} yTop={-1700 + i * 70} n={13} gap={80} thick={36} slope={0.34} shift={sh} />
      ))}
      {/* cornice and a slim gilt-free picture rail */}
      <Rect x={X0} y={-1960} w={X1 - X0} h={24} fill={HS.cream} />
      <Rect x={X0} y={-1936} w={X1 - X0} h={12} fill={HS.wallDeep} />
      {/* wainscot */}
      <Rect x={X0} y={-470} w={X1 - X0} h={12} fill={HS.cream} />
      <Rect x={X0} y={-458} w={X1 - X0} h={8} fill={HS.wallDeep} />
      {Array.from({length: Math.ceil((X1 - X0) / 400)}, (_, i) => (
        <Panel key={i} x={X0 + 40 + i * 400} y={-400} w={320} h={310} />
      ))}
      <Rect x={X0} y={-70} w={X1 - X0} h={70} fill={HS.obsidian} />
      {BOUTIQUE.niches.map((x, i) => (
        <Niche key={i} x={x} i={i} />
      ))}
      <Mirror x={BOUTIQUE.mirror} />
      <Motes frame={frame} x={-1200} w={1600} yTop={-1500} h={1300} n={20} seed={4} fill={HS.ivory} />
    </g>
  );
};

/** French cabochon floor: pale stone tiles, a small obsidian diamond at every corner, in perspective. */
const Floor: React.FC<{frame: number}> = ({frame}) => {
  const c = useCam();
  const dB = BOUTIQUE_WALL_D, dF = 1.9;
  const P = (x: number, d: number) => project(c, d)(x, 0);
  const sh = shiftAt(frame);
  const rows = [dB, 0.9, 0.97, 1.05, 1.15, 1.28, 1.44, 1.64, 1.9];
  const tile = 300;
  const cols = Array.from({length: Math.ceil((X1 - X0) / tile) + 1}, (_, i) => X0 + i * tile);
  return (
    <g>
      <path d={poly([P(X0, dB), P(X1, dB), P(X1, dF), P(X0, dF)])} fill={HS.stone} />
      {/* sun bars on the stone */}
      {PATCHES.map((px, i) =>
        Array.from({length: 7}, (_, k) => {
          const x = px + 260 + k * 150 + sh * 1.4;
          const q = (xx: number, d: number) => P(xx - 2100 * (d - dB), d);
          return <path key={`${i}-${k}`} d={poly([q(x, dB), q(x + 64, dB), q(x + 64, dF), q(x, dF)])} fill={HS.cream} />;
        }),
      )}
      {/* joints */}
      {rows.map((d, i) => (
        <path key={`r${i}`} d={poly([P(X0, d), P(X1, d), P(X1, d + 0.0025 * d), P(X0, d + 0.0025 * d)])} fill={HS.stoneDeep} />
      ))}
      {cols.map((x, i) => (
        <path key={`c${i}`} d={poly([P(x, dB), P(x + 2, dB), P(x + 3, dF), P(x, dF)])} fill={HS.stoneDeep} />
      ))}
      {/* cabochons: obsidian diamonds at the tile corners, foreshortened by depth */}
      {rows.slice(1).map((d, i) =>
        cols.map((x, j) => {
          const o = P(x, d);
          const s = 15 * c.zoom * d, sy = s * 0.42 * (d - 0.7);
          return <path key={`k${i}-${j}`} d={poly([v(o.x - s, o.y), v(o.x, o.y - sy), v(o.x + s, o.y), v(o.x, o.y + sy)])} fill={HS.obsidian} />;
        }),
      )}
      <path d={poly([P(X0, dB), P(X1, dB), P(X1, dB + 0.006), P(X0, dB + 0.006)])} fill={HS.wallDeep} />
    </g>
  );
};

export const BoutiqueBack: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Layer d={BOUTIQUE_WALL_D}>
      <Wall frame={frame} />
    </Layer>
    <Floor frame={frame} />
  </>
);

/** The counter (draw after staff standing behind it, before the cast in front). */
export const BoutiqueCounter: React.FC = () => {
  const {x, w} = BOUTIQUE.counter;
  const h = 360;
  return (
    <Layer d={COUNTER_D}>
      {/* floor shadow of the counter, thrown toward the lens and left like every shadow */}
      <path d={poly([v(x, 0), v(x + w, 0), v(x + w - 0.7 * h, 0.3 * h), v(x - 0.7 * h, 0.3 * h)])} fill={HS.obsidian} />
      <Rect x={x} y={-h} w={w} h={h} fill={HS.obsidian} />
      <Rect x={x + w - 20} y={-h} w={20} h={h} fill={HS.espresso} />
      {/* panelled front */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Rect x={x + 40 + i * ((w - 80) / 3)} y={-h + 70} w={(w - 80) / 3 - 30} h={h - 120} fill={HS.espresso} />
          <Rect x={x + 40 + i * ((w - 80) / 3)} y={-h + 70} w={(w - 80) / 3 - 30} h={8} fill={HS.obsidian} />
        </g>
      ))}
      {/* top slab with a brass edge */}
      <Rect x={x - 26} y={-h - 30} w={w + 52} h={30} fill={HS.espresso} />
      <Rect x={x - 26} y={-h - 30} w={w + 52} h={6} fill={HS.roomLit} />
      <Rect x={x - 26} y={-h - 6} w={w + 52} h={4} fill={HS.brass} />
      {/* folded scarves */}
      <Rect x={x + 120} y={-h - 62} w={170} h={32} fill={HS.oxblood} />
      <Rect x={x + 120} y={-h - 62} w={170} h={6} fill={HS.cognac} />
      <Rect x={x + 136} y={-h - 88} w={150} h={26} fill={HS.camel} />
      <Rect x={x + 136} y={-h - 88} w={150} h={5} fill={HS.ivory} />
    </Layer>
  );
};

/** Foreground: the glass door's obsidian frame and its brass push bar, near the lens. */
export const BoutiqueFront: React.FC<{d?: number}> = ({d = 1.9}) => (
  <Layer d={d}>
    <Rect x={BOUTIQUE.door} y={-3200} w={120} h={4400} fill={HS.obsidian} />
    <Rect x={BOUTIQUE.door + 104} y={-3200} w={16} h={4400} fill={HS.espresso} />
    {/* push bar: obsidian, brass only on its two small end caps */}
    <Rect x={BOUTIQUE.door + 120} y={-824} w={96} h={12} fill={HS.obsidian} />
    <Rect x={BOUTIQUE.door + 120} y={-830} w={10} h={24} fill={HS.brass} />
    <Rect x={BOUTIQUE.door + 206} y={-830} w={10} h={24} fill={HS.brass} />
  </Layer>
);
