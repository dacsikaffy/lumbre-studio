/**
 * HauteSaint cut-paper parts (pass 2): no outlines anywhere. Every form is a flat lit plane
 * carved by hard obsidian/espresso shadow planes; layered pieces separate with a crisp
 * paper drop toward the lower left (light from the upper right).
 */
import React from 'react';
import {HS} from '../style';
import {add, alongBone, dir, lerpV, limbPoly, mul, norm, poly, sub, v, xf, type V} from './geom';
import {shadeFacets, type Chain, type LegChain, type Rig} from './rig';

export const DROP = v(-6, 6);
const tr = (pts: V[], d: V) => pts.map((p) => add(p, d));

/* ───────────── Generic two-tone plane ───────────── */

export const Cut: React.FC<{id: string; pts: V[]; fill: string; shade?: string; planes?: V[][]; children?: React.ReactNode}> = ({id, pts, fill, shade = HS.obsidian, planes = [], children}) => (
  <g>
    <defs>
      <clipPath id={id}>
        <path d={poly(pts)} />
      </clipPath>
    </defs>
    <path d={poly(pts)} fill={fill} />
    <g clipPath={`url(#${id})`}>
      {planes.map((p, i) => (
        <path key={i} d={poly(p)} fill={shade} />
      ))}
      {children}
    </g>
  </g>
);

/** Paper drop: the same shape, offset toward the lower left, clipped to what it lies on. */
export const Drop: React.FC<{pts: V[]; clip: string; fill?: string; d?: V}> = ({pts, clip, fill = HS.obsidian, d = DROP}) => (
  <g clipPath={`url(#${clip})`}>
    <path d={poly(tr(pts, d))} fill={fill} />
  </g>
);

/* ───────────── Limbs ───────────── */

export const armGeom = (A: Chain, w: readonly [number, number, number]) => {
  const top = sub(A.root, mul(norm(sub(A.mid, A.root)), w[0] * 0.9));
  const pts = [top, A.root, A.mid, A.end];
  const ws = [w[0] * 0.86, w[0], w[1], w[2]];
  return {pts, ws, outline: limbPoly(pts, ws), facets: shadeFacets(pts, ws)};
};

export const Sleeve: React.FC<{id: string; A: Chain; w: readonly [number, number, number]; lit: string; shade: string; cuff?: string; dropOn?: string}> = ({id, A, w, lit, shade, cuff, dropOn}) => {
  const g = armGeom(A, w);
  const d = norm(sub(A.end, A.mid));
  const n = v(-d.y, d.x);
  const cw = w[2] * 0.82;
  const cuffPts = [add(A.end, mul(n, cw)), add(add(A.end, mul(d, 9)), mul(n, cw * 0.92)), sub(add(A.end, mul(d, 9)), mul(n, cw * 0.92)), sub(A.end, mul(n, cw))];
  return (
    <g>
      {dropOn ? <Drop pts={g.outline} clip={dropOn} /> : null}
      {cuff ? <Cut id={`${id}-cuff`} pts={cuffPts} fill={cuff} planes={shadeFacets([A.end, add(A.end, mul(d, 9))], [cw, cw])} /> : null}
      <Cut id={id} pts={g.outline} fill={lit} shade={shade} planes={g.facets} />
    </g>
  );
};

/** Wrist point just past the cuff. */
export const wristOf = (A: Chain, cuff = true) => add(A.end, mul(norm(sub(A.end, A.mid)), cuff ? 8 : 0));
export const foreAngle = (A: Chain) => A.a + A.b;

/** Hanging hand (local: +y along the forearm, +x forward). */
export const Hand: React.FC<{id: string; at: V; theta: number; s?: number; fill: string; shade?: string; kind?: 'hang' | 'fist'}> = ({id, at, theta, s = 1, fill, shade = HS.obsidian, kind = 'hang'}) => {
  const palm: Array<[number, number]> = kind === 'hang' ? [[-9, -2], [9, -2], [12, 18], [9, 36], [2, 44], [-5, 38], [-10, 18]] : [[-10, -2], [10, -2], [14, 14], [10, 28], [-6, 30], [-13, 16]];
  const thumb: Array<[number, number]> = kind === 'hang' ? [[7, 2], [17, 16], [13, 26], [6, 14]] : [[8, 4], [17, 14], [12, 22]];
  const P = alongBone(palm, at, theta, s);
  const Tm = alongBone(thumb, at, theta, s);
  const sh = alongBone([[-12, -4], [0, -4], [-1, 46], [-14, 40]], at, theta, s);
  return (
    <g>
      <Cut id={id} pts={P} fill={fill} shade={shade} planes={[sh]} />
      <path d={poly(Tm)} fill={fill} />
    </g>
  );
};

/* ───────────── Legs & shoes ───────────── */

export const legGeom = (L: LegChain, w: readonly [number, number, number], bare = false) => {
  const top = sub(L.root, mul(norm(sub(L.mid, L.root)), 40));
  const pts = bare ? [top, L.root, L.mid, lerpV(L.mid, L.end, 0.32), L.end] : [top, L.root, L.mid, L.end];
  const ws = bare ? [w[0], w[0], w[1] * 0.9, w[1] * 1.05, w[2]] : [w[0], w[0], w[1], w[2]];
  return {pts, ws, outline: limbPoly(pts, ws)};
};

const OXFORD = (F: number): Array<[number, number]> => [[-16, -14], [10, -12], [F * 0.6, 2], [F - 10, 8], [F, 15], [F - 4, 20], [-20, 20], [-22, 4]];
const OXFORD_LIT = (F: number): Array<[number, number]> => [[10, -12], [F * 0.6, 2], [F - 10, 8], [F - 16, 9], [F * 0.5, 4], [6, -5]];
const STILETTO = (F: number): Array<[number, number]> => [[-12, -12], [6, -8], [F * 0.55, 22], [F - 4, 33], [F, 36], [F * 0.62, 33], [8, 22], [-4, 18], [-9, 36], [-13, 36], [-15, 10]];
const STILETTO_LIT = (F: number): Array<[number, number]> => [[6, -8], [F * 0.55, 22], [F - 4, 33], [F - 10, 32], [F * 0.5, 24], [4, -2]];

export const shoeGeom = (L: LegChain, kind: 'oxford' | 'stiletto', F: number) => {
  const len = F * L.fl;
  return {
    outline: xf(kind === 'oxford' ? OXFORD(len) : STILETTO(len), L.end, L.foot),
    lit: xf(kind === 'oxford' ? OXFORD_LIT(len) : STILETTO_LIT(len), L.end, L.foot),
  };
};

export const LegPart: React.FC<{
  id: string;
  L: LegChain;
  w: readonly [number, number, number];
  lit: string;
  shade: string;
  back?: boolean;
  bare?: boolean;
  shoe: 'oxford' | 'stiletto';
  shoeLit: string;
  F: number;
}> = ({id, L, w, lit, shade, back, bare, shoe, shoeLit, F}) => {
  const g = legGeom(L, w, bare);
  const s = shoeGeom(L, shoe, F);
  // Back leg sits in the front leg's shadow: mostly dark, a thin lit edge on the light side.
  const facets = shadeFacets(g.pts, g.ws, back ? -0.55 : 0.1);
  return (
    <g>
      <Cut id={id} pts={g.outline} fill={lit} shade={shade} planes={facets} />
      <path d={poly(s.outline)} fill={HS.obsidian} />
      <path d={poly(s.lit)} fill={shoeLit} />
    </g>
  );
};

/* ───────────── Head ───────────── */

export interface HeadCfg {
  nose?: number;
  chin?: number;
  jawX?: number;
  jawY?: number;
  crown?: number;
  back?: number;
}

/** Rounded back of the skull: elliptical arc from the nape, round the occiput, up to the crown. */
const skullBack = (bk: number, cr: number): Array<[number, number]> => {
  const out: Array<[number, number]> = [];
  for (let i = 0; i <= 12; i++) {
    const th = ((128 + (i / 12) * (266 - 128)) * Math.PI) / 180;
    out.push([-5 + (46 + bk) * Math.cos(th), -10 + (46 + cr * 0.5) * Math.sin(th)]);
  }
  return out;
};

export const headOutline = (c: HeadCfg): Array<[number, number]> => {
  const n = c.nose ?? 0, ch = c.chin ?? 0, jx = c.jawX ?? 0, jy = c.jawY ?? 0, cr = c.crown ?? 0, bk = c.back ?? 0;
  return [
    [10, -55 - cr], [24, -47 - cr], [33, -32], [36, -18], [39, -11], [37, -6], [47 + n, 10 + n * 0.4], [40, 16], [42, 21], [38.5, 25.5],
    [40.5, 29], [39 + ch, 38], [34 + ch, 47 + jy * 0.3], [10 + jx, 46 + jy], [-6 + jx, 36 + jy], [-18, 30],
    ...skullBack(bk, cr),
  ];
};

/** Head-local → world for this rig. */
export const headXf = (R: Rig, pts: Array<[number, number]>) => xf(pts, R.headC, R.headTilt, R.B.head);

const FACE_PLANES: Array<Array<[number, number]>> = [
  // eye socket under the brow
  [[20, -13], [39, -11], [35, -4], [24, -2]],
  // under the nose
  [[37, 16], [46, 13], [40, 19]],
  // under the jaw line
  [[-8, 37], [36, 46], [36, 62], [-8, 62]],
];

/** Ear: lit shape with a hard inner shadow. */
const EAR: Array<[number, number]> = [[-17, -6], [-6, -8], [-3, 4], [-6, 18], [-13, 21], [-18, 10]];
const EAR_IN: Array<[number, number]> = [[-13, 0], [-9, 1], [-10, 11]];

/** Short hair: cap over the crown, a clean nape line, round the ear, ending at the temple (no sideburn). */
const HAIR_SLICK: Array<[number, number]> = [
  [36, -33], [28, -48], [12, -58], [-8, -60], [-28, -55], [-43, -42], [-52, -24], [-53, -6], [-47, 10], [-38, 22], [-28, 24], [-22, 14], [-19, 0], [-14, -11],
  [-6, -17], [2, -23], [12, -29], [30, -31],
];
/** Hair showing below a hat brim at the back and the temple. */
/** (Hairline stops at the temple, above the ear: no sideburn.) */
const HAIR_UNDER_HAT: Array<[number, number]> = [
  [-46, -26], [-52, -10], [-48, 8], [-38, 22], [-28, 24], [-22, 14], [-19, 0], [-14, -11], [-6, -17], [2, -23], [6, -27],
];

export type HeadWear =
  | {kind: 'fedora'; lit: string}
  | {kind: 'cap'; lit: string}
  | {kind: 'slick'}
  | {kind: 'scarf'; lit: string};

/** Animated head state: hat lifted off the crown (px) and tipped (deg); `turn` 0 → 1 turns the profile to look back over the shoulder (face falls into shadow). */
export interface HeadAnim {
  hatLift?: number;
  hatTip?: number;
  turn?: number;
}

export const Head: React.FC<{id: string; R: Rig; cfg: HeadCfg; wear: HeadWear; shades?: boolean; lips?: string; greyHair?: boolean; turtle?: boolean; skin?: string; anim?: HeadAnim}> = ({id, R, cfg, wear, shades, lips, greyHair, turtle, skin = HS.skin, anim = {}}) => {
  const H = (pts: Array<[number, number]>) => headXf(R, pts);
  const outline = H(headOutline(cfg));
  const brim: Array<[number, number]> | null =
    wear.kind === 'fedora' ? [[-80, -44], [90, -48], [90, -4], [-80, 0]] : wear.kind === 'cap' ? [[-80, -36], [90, -40], [90, -9], [-80, -6]] : null;
  // neck: mostly in the jaw's shadow, a lit sliver on the light side
  const nb = R.neckBase;
  const neck = [H([[-30, 20]])[0], H([[16, 44]])[0], add(nb, v(20, 10)), add(nb, v(-26, 10))];
  const neckShade = [H([[-30, 20]])[0], H([[-4, 36]])[0], H([[18, 46]])[0], add(nb, v(0, 10)), add(nb, v(-26, 10))];
  // look back: a quick cut-paper flip about the skull's centre (never lingers edge-on)
  const turn = anim.turn ?? 0;
  const sx = turn <= 0 ? 1 : turn >= 1 ? -1 : Math.sign(Math.cos(Math.PI * turn)) * Math.max(0.3, Math.abs(Math.cos(Math.PI * turn)));
  const cx = R.headC.x - 8 * R.B.head;
  const flipT = sx === 1 ? undefined : `translate(${cx} 0) scale(${sx} 1) translate(${-cx} 0)`;
  const away = sx < 0;
  const pivot = H([[52, -24]])[0];
  const hatT = anim.hatLift || anim.hatTip ? `translate(0 ${-(anim.hatLift ?? 0)}) rotate(${-(anim.hatTip ?? 0)} ${pivot.x} ${pivot.y})` : undefined;
  return (
    <g>
      <path d={poly(neck)} fill={skin} />
      <path d={poly(neckShade)} fill={HS.obsidian} />
      {turtle ? (
        <g>
          <path d={poly([add(nb, v(-30, 10)), add(nb, v(28, 10)), H([[28, 50]])[0], H([[-14, 30]])[0]])} fill={HS.obsidian} />
          <path d={poly([add(nb, v(14, 10)), add(nb, v(28, 10)), H([[28, 50]])[0], H([[18, 48]])[0]])} fill={HS.espresso} />
        </g>
      ) : null}
      <g transform={flipT}>
      {wear.kind === 'scarf' ? <ScarfBack R={R} lit={wear.lit} /> : null}
      <Cut id={`${id}-face`} pts={outline} fill={skin} planes={[...FACE_PLANES.map(H), ...(brim ? [H(brim)] : []), ...(away ? [H([[4, -120], [140, -120], [140, 140], [4, 140]])] : [])]} />
      {lips ? <path d={poly(H([[36.5, 21], [42, 22.5], [39, 25.5], [41.5, 28.5], [36.5, 30.5], [35, 26]]))} fill={lips} /> : null}
      {shades ? (
        <g fill={HS.obsidian}>
          <path d={poly(H([[11, -21], [24, -15], [41, -13], [41, -6], [35, 0], [23, 0], [17, -8]]))} />
          <path d={poly(H([[16, -15], [16, -11], [-4, -8], [-4, -12]]))} />
        </g>
      ) : null}
      {wear.kind !== 'scarf' ? (
        <g>
          <path d={poly(H(EAR))} fill={skin} />
          <path d={poly(H(EAR_IN))} fill={HS.obsidian} />
        </g>
      ) : null}
      {wear.kind === 'slick' ? (
        <g>
          <path d={poly(H(HAIR_SLICK))} fill={HS.obsidian} />
          <path d={poly(H([[28, -47], [12, -56], [-8, -58], [-26, -53], [-10, -52], [8, -50], [20, -44]]))} fill={HS.espressoLit} />
        </g>
      ) : null}
      {wear.kind === 'fedora' || wear.kind === 'cap' ? <path d={poly(H(HAIR_UNDER_HAT))} fill={HS.obsidian} /> : null}
      {wear.kind === 'scarf' ? <ScarfFront R={R} lit={wear.lit} /> : null}
      {wear.kind === 'fedora' ? (
        <g transform={hatT}>
          {(() => {
            const rot = (pts: Array<[number, number]>) => H(pts.map(([x, y]) => [x * Math.cos(-0.09) - y * Math.sin(-0.09), x * Math.sin(-0.09) + y * Math.cos(-0.09)] as [number, number]));
            return (
              <>
                <Cut id={`${id}-crown`} pts={rot([[-47, -30], [-42, -64], [-18, -74], [2, -67], [22, -73], [38, -64], [42, -31]])} fill={wear.lit} planes={[rot([[-56, -20], [-52, -72], [-18, -82], [-6, -66], [-10, -20]])]} />
                <path d={poly(rot([[-47, -30], [42, -31], [42, -41], [-46, -40]]))} fill={HS.obsidian} />
                <path d={poly(rot([[-64, -23], [-34, -33], [10, -35], [54, -33], [74, -26], [58, -21], [10, -25], [-36, -24], [-60, -18]]))} fill={wear.lit} />
                <path d={poly(rot([[-60, -18], [-36, -24], [10, -25], [58, -21], [74, -26], [62, -16], [10, -19], [-36, -17]]))} fill={HS.obsidian} />
              </>
            );
          })()}
        </g>
      ) : null}
      {wear.kind === 'cap' ? (
        <g transform={hatT}>
          <Cut id={`${id}-cap`} pts={H([[-55, -12], [-54, -40], [-34, -58], [16, -62], [44, -48], [72, -30], [60, -23], [22, -26], [-14, -20]])} fill={wear.lit} planes={[H([[-66, -8], [-66, -50], [-34, -68], [-8, -68], [-18, -8]])]} />
          <path d={poly(H([[22, -26], [60, -23], [72, -30], [68, -19], [24, -20]]))} fill={HS.obsidian} />
        </g>
      ) : null}
      </g>
    </g>
  );
};

/** Silk scarf: tight over the crown, wrapped close around the neck, a short knot tail at the nape. */
const SCARF: Array<[number, number]> = [
  [34, -36], [14, -30], [2, -12], [0, 14], [6, 38], [16, 48], [26, 54], [24, 64], [10, 70], [-12, 70], [-26, 58], [-32, 40], [-46, 20], [-55, -4], [-55, -26], [-48, -44], [-32, -57], [-12, -63], [6, -62], [24, -52],
];
const ScarfBack: React.FC<{R: Rig; lit: string}> = ({R}) => <path d={poly(headXf(R, [[-24, 52], [-40, 96], [-30, 100], [-16, 62]]))} fill={HS.obsidian} />;
const ScarfFront: React.FC<{R: Rig; lit: string}> = ({R, lit}) => (
  <Cut id={`scarf-${Math.round(R.headC.x)}`} pts={headXf(R, SCARF)} fill={lit} planes={[headXf(R, [[-4, -80], [-12, -10], [-4, 46], [-10, 90], [-90, 90], [-90, -80]]), headXf(R, [[6, 40], [16, 50], [26, 56], [24, 62], [4, 52]])]} />
);

/* ───────────── Torso garments ───────────── */

export interface TorsoOpts {
  kind: 'coat' | 'jacket' | 'sweater';
  /** Coat hem height above the floor. */
  hemH?: number;
  /** Extra half-width at the hem [near, far] (A-line). */
  flare?: [number, number];
  /** Depth of the neck V below the shoulder line. */
  vDepth?: number;
  double?: boolean;
}

export const torsoGeom = (R: Rig, o: TorsoOpts) => {
  const {T, B, Pc} = R;
  const t = B.torso;
  const [sN, sF] = B.sh;
  const [wN, wF] = B.waist;
  const fx = B.front;
  const left = [T(-14, t + 18), T(-sN * 0.5, t + 10), T(-sN - 9, t + 2), T(-sN - 7, t - 32), T(-sN + 4, t - 110), T(-wN, 112), T(-wN - 6, 24)];
  const right = [T(wF + 6, 24), T(wF, 112), T(sF - 2, t - 110), T(sF + 6, t - 32), T(sF + 8, t + 2), T(fx + sF * 0.45, t + 10), T(fx + 14, t + 18)];
  const vb = o.kind === 'jacket' ? T(fx + 2, 92) : o.kind === 'sweater' ? T(fx * 0.6, t - 30) : T(fx + (o.double ? 16 : 0), t - (o.vDepth ?? 132));
  let hem: V[];
  if (o.kind === 'coat') {
    const hy = R.floor - (o.hemH ?? 230);
    const fl = o.flare ?? [18, 12];
    hem = [v(Pc.x - wN - 8 - fl[0], hy + 7), v(Pc.x + fx * 0.8 + (o.double ? 22 : 6), hy + 3), v(Pc.x + wF + 8 + fl[1], hy - 4)];
    // in a stride the knees push the skirt of the coat: the hem corners follow them (no effect when standing)
    const kw = B.legW[1] + 12;
    const kMax = Math.max(R.legL.mid.x, R.legR.mid.x) + kw;
    const kMin = Math.min(R.legL.mid.x, R.legR.mid.x) - kw;
    if (kMax > hem[2].x) {
      const d = kMax - hem[2].x;
      hem[2] = v(kMax, hem[2].y - d * 0.12);
      hem[1] = v(hem[1].x + d * 0.55, hem[1].y);
    }
    if (kMin < hem[0].x) hem[0] = v(kMin, hem[0].y + (hem[0].x - kMin) * 0.08);
  } else if (o.kind === 'jacket') {
    hem = [T(-wN - 10, -66), T(fx - 14, -58), vb, T(fx + 22, -54), T(wF + 9, -62)];
  } else {
    hem = [T(-wN - 8, -10), T(fx, -14), T(wF + 8, -10)];
  }
  const body = [...left, ...hem, ...right];
  const hemNear = hem[0];
  const hemFar = hem[hem.length - 1];
  return {body, vb, hem, hemNear, hemFar, hemFront: o.kind === 'coat' ? hem[1] : vb};
};
export type TorsoGeom = ReturnType<typeof torsoGeom>;

export interface TorsoStyle {
  lit: string;
  shade: string;
  /** shirtV: open V of white dress shirt between the lapels, dark tie down the centre (drawn over the lapels' inner edges). */
  under: 'shirtTie' | 'shirtV' | 'shirtBow' | 'turtleneck' | 'crew';
  lapel?: 'notch' | 'wide' | 'peak' | 'none';
  lapelLit?: string;
  buttons?: string;
  belt?: boolean;
  epaulette?: boolean;
  pocketSlit?: 'far' | 'near';
  flaps?: boolean;
  /** Uncluttered chest: near lapel as one shadow plane, far lapel lit, no epaulette. */
  clean?: boolean;
}

export const Torso: React.FC<{id: string; R: Rig; o: TorsoOpts; s: TorsoStyle; g: TorsoGeom}> = ({id, R, o, s, g}) => {
  const {T, B} = R;
  const t = B.torso;
  const [sN, sF] = B.sh;
  const [wN, wF] = B.waist;
  const fx = B.front;
  const {vb, hemNear, hemFar, hemFront} = g;
  const clip = `${id}-clip`;
  const L = (a: number) => lerpV(hemNear, hemFar, a);
  const planes: V[][] = [
    // side away from the light, widening toward the hem
    [T(-sN - 40, t + 40), T(-sN * 0.46, t - 26), T(-wN * 0.5, 112), add(L(o.kind === 'coat' ? 0.27 : 0.22), v(0, 30)), add(hemNear, v(-60, 30))],
  ];
  if (o.kind === 'coat') planes.push([T(-wN * 0.12, 96), add(L(0.47), v(0, 12)), add(L(0.37), v(0, 12))]);
  const wideK = s.lapel === 'wide' ? 1.32 : 1;
  const lapelNear =
    s.lapel === 'peak'
      ? [T(-10, t + 20), T(-sN * 0.64, t - 2), T(-sN * 0.46, t - 30), T(-sN * 0.52, t - 42), vb, T(-2, t + 6)]
      : [T(-10, t + 20), T(-sN * 0.5 * wideK, t - 16), T(-sN * 0.36 * wideK, t - 28), T(-sN * 0.54 * wideK, t - 46), vb, T(-2, t + 6)];
  const lapelFar =
    s.lapel === 'peak'
      ? [T(fx + 12, t + 18), T(fx + sF * 0.6, t), T(fx + sF * 0.44, t - 26), T(fx + sF * 0.5, t - 38), add(vb, v(5, 5)), T(fx + 4, t + 4)]
      : [T(fx + 12, t + 18), T(fx + sF * 0.48 * wideK, t - 12), T(fx + sF * 0.36 * wideK, t - 24), T(fx + sF * 0.52 * wideK, t - 42), add(vb, v(5, 5)), T(fx + 4, t + 4)];
  const vee = [T(-18, t + 22), T(fx + 26, t + 20), vb];
  const underFill = s.under === 'turtleneck' ? HS.obsidian : HS.shirt;
  const buttons: V[] = [];
  if (o.kind === 'coat' && s.buttons) {
    for (let i = 0; i < 5; i++) {
      const p = lerpV(vb, hemFront, 0.06 + i * 0.17);
      if (p.y > hemFront.y - 50) break;
      buttons.push(add(p, v(o.double ? 4 : 14, 0)));
      if (o.double) buttons.push(add(p, v(-38, 2)));
    }
  }
  return (
    <g>
      <Cut id={clip} pts={g.body} fill={s.lit} shade={s.shade} planes={planes}>
        {/* neck V */}
        {s.under !== 'crew' ? <path d={poly(vee)} fill={underFill} /> : null}
        {s.under === 'shirtTie' || s.under === 'shirtBow' ? (
          <>
            <path d={poly([T(-12, t + 22), T(-2, t + 22), vb])} fill={HS.obsidian} />
            <Cut id={`${id}-collar`} pts={[T(-14, t + 22), T(6, t - 6), T(-22, t - 14)]} fill={HS.shirt} planes={[[T(-30, t + 30), T(-8, t + 6), T(-24, t - 20)]]} />
            <path d={poly([T(fx + 20, t + 20), T(fx + 2, t - 6), T(fx + 26, t - 12)])} fill={HS.shirt} />
          </>
        ) : null}
        {s.under === 'shirtTie' ? <path d={poly([T(fx * 0.5 - 7, t + 4), T(fx * 0.5 + 9, t + 4), T(fx * 0.5 + 8, t - 12), add(vb, v(5, -4)), add(vb, v(-2, -8)), T(fx * 0.5 - 6, t - 12)])} fill={HS.obsidian} /> : null}
        {s.under === 'shirtBow' ? (
          <g fill={HS.obsidian}>
            {[T(fx * 0.5 - 2, t + 2)].map((c, i) => (
              <g key={i}>
                <path d={poly([add(c, v(-26, -11)), add(c, v(-2, -3)), add(c, v(-2, 3)), add(c, v(-26, 11))])} />
                <path d={poly([add(c, v(24, -12)), add(c, v(2, -3)), add(c, v(2, 3)), add(c, v(24, 12))])} />
                <path d={poly([add(c, v(-5, -6)), add(c, v(5, -6)), add(c, v(5, 6)), add(c, v(-5, 6))])} />
              </g>
            ))}
            <circle cx={lerpV(T(fx * 0.5, t), vb, 0.35).x + 4} cy={lerpV(T(fx * 0.5, t), vb, 0.35).y} r={3.4} />
            <circle cx={lerpV(T(fx * 0.5, t), vb, 0.62).x + 4} cy={lerpV(T(fx * 0.5, t), vb, 0.62).y} r={3.4} />
          </g>
        ) : null}
        {/* lapels: paper drop first, then the lit lapel. clean: the near lapel is one flat shadow plane (no drop), the far one a single lit plane */}
        {s.lapel && s.lapel !== 'none' ? (
          <>
            {s.clean ? null : <path d={poly(tr(lapelNear, DROP))} fill={HS.obsidian} />}
            <path d={poly(lapelNear)} fill={s.clean ? s.shade : s.lapelLit ?? s.lit} />
            <path d={poly(tr(lapelFar, DROP))} fill={HS.obsidian} />
            <path d={poly(lapelFar)} fill={s.lapelLit ?? s.lit} />
          </>
        ) : null}
        {s.under === 'shirtV' ? (
          (() => {
            // open dress-shirt V between the lapels; the far lapel throws a sliver of shadow onto it
            const c = fx * 0.5 + 3;
            const vS = lerpV(T(c, t + 18), vb, 0.68);
            const V = [T(-12, t + 20), T(fx + 18, t + 19), vS];
            return (
              <Cut id={`${id}-shirtV`} pts={V} fill={HS.shirt} planes={[[T(fx + 18, t + 19), T(fx + 9, t + 19), add(vS, v(1, -6)), add(vS, v(4, 2))]]}>
                <path d={poly([T(c - 5, t + 3), T(c + 5, t + 3), T(c + 10, t - 66), T(c + 1, t - 110), T(c - 8, t - 66)])} fill={HS.obsidian} />
                <path d={poly([T(c - 10, t + 18), T(c + 10, t + 18), T(c + 6, t + 2), T(c - 6, t + 2)])} fill={HS.obsidian} />
              </Cut>
            );
          })()
        ) : null}
        {/* front opening: the overlapping panel throws a tapering shadow */}
        {o.kind === 'coat' ? <path d={poly([add(vb, v(-2, 0)), add(vb, v(4, 0)), add(hemFront, v(1, 0)), add(hemFront, v(-9, 0))])} fill={HS.obsidian} /> : null}
        {buttons.map((b, i) => (
          <path key={i} d={poly([add(b, v(-5, -5)), add(b, v(5, -5)), add(b, v(5, 5)), add(b, v(-5, 5))])} fill={s.buttons} />
        ))}
        {o.kind === 'jacket' ? <path d={poly([add(vb, v(-5, -5)), add(vb, v(5, -5)), add(vb, v(5, 5)), add(vb, v(-5, 5))])} fill={HS.obsidian} /> : null}
        {s.belt ? (
          <>
            <path d={poly([T(-wN - 20, 132), T(wF + 20, 136), T(wF + 20, 110), T(-wN - 20, 106)].map((p) => add(p, DROP)))} fill={HS.obsidian} />
            <Cut id={`${id}-belt`} pts={[T(-wN - 20, 132), T(wF + 20, 136), T(wF + 20, 110), T(-wN - 20, 106)]} fill={s.lit} shade={s.shade} planes={[[T(-wN - 40, 140), T(-wN * 0.4, 140), T(-wN * 0.4, 100), T(-wN - 40, 100)]]} />
            <path d={poly([T(fx - 4, 136), T(fx + 20, 137), T(fx + 20, 104), T(fx - 4, 103)])} fill={s.shade} />
            <path d={poly([T(fx + 2, 128), T(fx + 14, 129), T(fx + 14, 112), T(fx + 2, 111)])} fill={s.lit} />
          </>
        ) : null}
        {s.flaps ? (
          <>
            <path d={poly([T(-wN + 6, 46), T(-wN * 0.15, 52), T(-wN * 0.15 - 3, 40), T(-wN + 3, 34)])} fill={s.shade} />
            {s.pocketSlit !== 'far' ? <path d={poly([T(fx + 26, 54), T(wF - 4, 48), T(wF - 6, 36), T(fx + 24, 42)])} fill={s.shade} /> : null}
          </>
        ) : null}
      </Cut>
      {s.under === 'crew' ? (
        // white crewneck peek: one clean band wrapping the base of the neck, a little wider than the sweater's neckline
        <path d={poly([T(-26, t + 15), T(-14, t + 19), T(fx + 14, t + 19), T(fx + 28, t + 14), T(fx + 22, t + 7), T(fx * 0.5 + 4, t + 2), T(-18, t + 7)])} fill={HS.shirt} />
      ) : null}
      {s.epaulette && !s.clean ? (
        <>
          <path d={poly([T(-sN * 0.42, t + 10), T(-sN + 4, t + 3), T(-sN + 4, t - 6), T(-sN * 0.42, t + 1)])} fill={s.shade} />
        </>
      ) : null}
    </g>
  );
};

/** Coat collar standing behind the neck. */
export const CollarBack: React.FC<{R: Rig; lit: string}> = ({R, lit}) => {
  const {T, B} = R;
  const t = B.torso;
  return (
    <g>
      <path d={poly([T(-28, t + 10), T(-24, t + 34), T(16, t + 36), T(26, t + 10)])} fill={lit} />
      <path d={poly([T(-28, t + 10), T(-24, t + 34), T(-6, t + 35), T(-6, t + 10)])} fill={HS.obsidian} />
    </g>
  );
};

/** Pelvis block so the trouser tops never show a gap between the legs. */
export const pelvisGeom = (R: Rig) => {
  const {T, B} = R;
  const [wN, wF] = B.waist;
  return [T(-wN - 4, 70), T(wF + 4, 70), T(wF + 2, -30), T(4, -64), T(-wN - 2, -30)];
};

/* ───────────── Floor shadows ───────────── */

/**
 * Hard floor shadow: the flat silhouette sheared along the light, each group anchored on its own
 * floor line g (the exact contact line of its shoes or chair legs). dx < 0 throws it left,
 * dy < 0 throws it back.
 */
export const shadowMatrix = (dx: number, dy: number, g = 0) => `matrix(1 0 ${-dx} ${-dy} ${dx * g} ${g + dy * g})`;
export type ShadowGroup = {g: number; polys: V[][]};

export const FloorShadow: React.FC<{groups: ShadowGroup[]; dx: number; dy: number; fill?: string}> = ({groups, dx, dy, fill = HS.obsidian}) => (
  // same-color hairline stroke seals anti-aliasing seams where the pieces meet (one solid silhouette)
  <g fill={fill} stroke={fill} strokeWidth={2.5} strokeLinejoin="miter">
    {groups.map((gr, i) => (
      <g key={i} transform={shadowMatrix(dx, dy, gr.g)}>
        {gr.polys.map((p, j) => (
          <path key={j} d={poly(p)} />
        ))}
      </g>
    ))}
  </g>
);

/** Standard standing silhouette for the floor shadow: legs + shoes on their own floor lines, body + head on the mean line. */
export const standingShadow = (R: Rig, body: V[], head: V[][], leg: {w: readonly [number, number, number]; bare?: boolean; shoe: 'oxford' | 'stiletto'}): ShadowGroup[] =>
  [R.legL, R.legR]
    .map((L) => ({g: L.z, polys: [legGeom(L, leg.w, leg.bare).outline, shoeGeom(L, leg.shoe, R.B.foot).outline]}))
    .concat([{g: R.floor, polys: [body, ...head, [R.legL.root, R.legR.root, R.legR.mid, R.legL.mid], [R.legL.mid, R.legR.mid, R.legR.end, R.legL.end]]}]);

export {dir};
