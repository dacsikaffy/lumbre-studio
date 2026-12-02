/**
 * HauteSaint figure rig: mid-century flat illustration, about 8 heads tall, body in three-quarter
 * view (turn 1) or profile (turn 0), head in profile, everyone faces +x (mirror the group to face left).
 *
 * Coordinates: ground at y = 0, up is −y, units ≈ px at scale 1 (a man is ~860 tall).
 * A pose is plain numbers (angles or hand targets), so it can be keyed and interpolated per frame.
 * Draw the cast shadow with <CastShadow> (same figure, sheared onto the floor, flat ink).
 */
import React from 'react';
import {HS} from '../style';
import {add, dir, fmt, len, mul, norm, perp, place, ribbon, smooth, sub, v, type Pt, type V} from './geom';

/* ───────────── Pose ───────────── */

/** a = upper-bone screen angle (0 down, +90 forward), b = bend of the lower bone, c = hand/foot tweak. */
/** k = foreshortening of the lower bone (1 = full length; ~0.55 when the forearm points at the camera). */
export type Limb = {a: number; b: number; c?: number; k?: number; ku?: number} | {to: V; bend?: 1 | -1; c?: number; k?: number; ku?: number};

export type HandKind = 'relaxed' | 'pocket' | 'hip' | 'grip' | 'palmUp' | 'pinch' | 'none';

export interface Pose {
  /** Torso lean in degrees, + forward. */
  lean?: number;
  /** 0 = profile, 1 = three-quarter (default). */
  turn?: number;
  legL: Limb;
  legR: Limb;
  armL: Limb;
  armR: Limb;
  /** Pelvis height above the ground when sitting (otherwise the lowest foot touches the ground). */
  seat?: number;
  /** Head tilt, + = chin down. */
  head?: number;
  /** Absolute foot angles, 0 = flat, + = toes down. */
  footL?: number;
  footR?: number;
  /** Leg drawn in front. */
  frontLeg?: 'L' | 'R';
  /** Arms drawn behind the torso. */
  armBehind?: Array<'L' | 'R'>;
  handL?: HandKind;
  handR?: HandKind;
}

/* ───────────── Look ───────────── */

export interface Look {
  build: 'man' | 'woman';
  skin?: string;
  skinShade?: string;
  /** Outer garment. coat = overcoat/trench to `hem` (height above ground); jacket = tux; sweater = to the hip. */
  top: {
    kind: 'coat' | 'jacket' | 'sweater';
    color: string;
    shade: string;
    line: string;
    hem?: number;
    doubleBreasted?: boolean;
    lapel?: string;
    wideLapels?: boolean;
  };
  /** What shows in the neck V. */
  under: {kind: 'shirtTie' | 'turtleneck' | 'shirtBow' | 'collar'; color?: string; tie?: string};
  legs: {kind: 'trousers'; color: string; shade: string} | {kind: 'bare'; skirt?: string};
  shoes: {kind: 'oxford' | 'pump'; color: string};
  gloves?: string;
  head: {
    hat?: {kind: 'fedora' | 'cap'; color: string; band?: string};
    scarf?: string;
    hair?: string;
    shades?: boolean;
    lips?: string;
    eyes?: 'open' | 'closed' | 'down';
    age?: 'old';
    nose?: number;
    jaw?: number;
  };
}

/* ───────────── Builds ───────────── */

const BUILDS = {
  man: {thigh: 224, shin: 216, ankle: 22, torso: 258, neck: 24, head: 1.06, upper: 164, fore: 148, sh: 78, hip: 28, legW: [33, 25, 19], armW: [25, 21, 18], foot: 76, hand: 0.95},
  woman: {thigh: 216, shin: 210, ankle: 26, torso: 232, neck: 30, head: 0.96, upper: 148, fore: 136, sh: 62, hip: 28, legW: [28, 19, 10], armW: [21, 17, 14], foot: 60, hand: 0.82},
} as const;
type Build = (typeof BUILDS)[keyof typeof BUILDS];

/* ───────────── Solve ───────────── */

const solveLimb = (root: V, L: Limb, l1full: number, l2full: number) => {
  let a: number, b: number;
  const l1 = l1full * (L.ku ?? 1);
  const l2 = l2full * (L.k ?? 1);
  if ('to' in L) {
    const t = L.to;
    const d = Math.max(10, Math.min(l1 + l2 - 0.5, len(t)));
    const base = Math.atan2(t.x, t.y) / (Math.PI / 180);
    const phi = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) / (Math.PI / 180);
    a = base + (L.bend ?? 1) * phi;
    const E = add(root, mul(dir(a), l1));
    const W = add(root, mul(norm(t), d));
    const w = sub(W, E);
    b = Math.atan2(w.x, w.y) / (Math.PI / 180) - a;
  } else {
    a = L.a;
    b = L.b;
  }
  const mid = add(root, mul(dir(a), l1));
  const end = add(mid, mul(dir(a + b), l2));
  return {root, mid, end, a, b, endAngle: a + b + (L.c ?? 0)};
};

export const solveFigure = (look: Look, pose: Pose) => {
  const B: Build = BUILDS[look.build];
  const turn = pose.turn ?? 1;
  const lean = pose.lean ?? 0;
  const hipHalf = B.hip * (0.35 + 0.65 * turn);
  const l0 = solveLimb(v(-hipHalf, 0), pose.legL, B.thigh, B.shin);
  const r0 = solveLimb(v(hipHalf, 0), pose.legR, B.thigh, B.shin);
  const py = pose.seat != null ? -pose.seat : -(Math.max(l0.end.y, r0.end.y) + B.ankle);
  const shift = (s: ReturnType<typeof solveLimb>) => ({...s, root: add(s.root, v(0, py)), mid: add(s.mid, v(0, py)), end: add(s.end, v(0, py))});
  const legL = shift(l0);
  const legR = shift(r0);
  const Pl = v(0, py);
  const up = dir(180 - lean);
  const right = v(Math.cos((lean * Math.PI) / 180), Math.sin((lean * Math.PI) / 180));
  /** Torso-local point: x along the shoulders, h up from the pelvis. */
  const T = (x: number, h: number) => add(Pl, add(mul(right, x), mul(up, h)));
  const shW = B.sh * (0.42 + 0.58 * turn);
  const C = T(0, B.torso);
  const SL = T(-shW + 22, B.torso - 34);
  const SR = T(shW - 22, B.torso - 34);
  const armL = solveLimb(SL, pose.armL, B.upper, B.fore);
  const armR = solveLimb(SR, pose.armR, B.upper, B.fore);
  const neckBase = T(4, B.torso + 4);
  const neckDir = dir(180 - lean - 10);
  const headC = add(add(neckBase, mul(neckDir, B.neck + 42 * B.head)), v(4 * B.head, 0));
  return {B, turn, lean, hipHalf, Pl, up, right, T, shW, C, legL, legR, armL, armR, neckBase, headC};
};
type Solved = ReturnType<typeof solveFigure>;

/* ───────────── Pieces ───────────── */

const footShape = (kind: 'oxford' | 'pump', ankle: V, ang: number, size: number): string => {
  // Local: ankle at origin, toes toward +x, sole at y ≈ ankle height.
  const pts: Pt[] =
    kind === 'oxford'
      ? [[-20, -14], [6, -16], [30, -6], [56, 2], [size - 4, 8], [size, 16, 1], [size - 8, 22, 1], [-18, 22, 1], [-24, 14], [-24, -2]]
      : [[-10, -16], [8, -12], [26, -2], [size - 10, 12], [size, 20, 1], [size - 14, 22], [20, 14], [2, 8, 1], [-4, 28, 1], [-9, 28, 1], [-12, 6], [-16, -6]];
  return smooth(place(pts, ankle, ang, 1));
};

const handShape = (kind: HandKind, W: V, ang: number, s: number): string | null => {
  if (kind === 'none' || kind === 'pocket') return null;
  // Local frame: +y along the forearm (toward the fingers), +x = forward side when the arm hangs.
  const shapes: Record<Exclude<HandKind, 'none' | 'pocket'>, Pt[]> = {
    relaxed: [[-10, -2], [10, -2], [16, 14], [14, 34], [8, 48], [0, 52], [-7, 46], [-12, 26]],
    grip: [[-11, -2], [11, -2], [17, 12], [14, 28], [2, 34], [-10, 30], [-14, 14]],
    hip: [[-11, -2], [11, -2], [15, 14], [10, 26], [-6, 28], [-14, 16]],
    palmUp: [[-10, -2], [10, -2], [16, 10], [34, 18], [44, 22], [40, 28], [12, 30], [-8, 24], [-13, 10]],
    pinch: [[-10, -2], [10, -2], [15, 14], [22, 30], [16, 40], [4, 36], [-8, 30], [-13, 14]],
  };
  const deg = -ang; // rotate(-θ) maps local +y onto dir(θ)
  return smooth(place(shapes[kind], W, deg, s));
};

const pointAt = (pts: V[], y: number): number | null => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if ((y - a.y) * (y - b.y) <= 0 && a.y !== b.y) return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  }
  return null;
};

/* ───────────── Head (profile, facing +x; local units: head ≈ 100 tall) ───────────── */

const Head: React.FC<{look: Look; id: string}> = ({look, id}) => {
  const h = look.head;
  const skin = look.skin ?? HS.skin;
  const shade = look.skinShade ?? HS.skinShade;
  const nose = h.nose ?? 1;
  const jaw = h.jaw ?? 0;
  const face: Pt[] = [
    [-6, -52], [18, -48], [32, -36], [38, -20], [40, -10, 1], [38, -5], [44 + 6 * nose, 10 + 2 * nose, 1], [44, 16], [39, 18, 1],
    [41, 24], [38, 27, 1], [40, 31], [35, 35, 1], [38 + jaw, 43], [30 + jaw, 50], [12, 47], [-4, 38], [-12, 24], [-30, 10], [-41, -14], [-32, -42],
  ];
  const cheek: Pt[] = [[8, -22], [-4, 0], [2, 26], [12, 47], [-4, 38], [-12, 24], [-30, 10], [-41, -14], [-32, -42], [-6, -52], [4, -40]];
  const old = h.age === 'old';
  const clip = `${id}-face`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={smooth(face)} />
        </clipPath>
      </defs>
      <path d={smooth(face)} fill={skin} />
      <g clipPath={`url(#${clip})`}>
        <path d={smooth(cheek)} fill={shade} opacity={0.75} />
        {h.hat ? <rect x={-60} y={-46} width={120} height={h.hat.kind === 'fedora' ? 36 : 28} fill={shade} opacity={0.85} /> : null}
      </g>
      {/* ear */}
      {!h.scarf ? <path d={smooth([[-4, -6], [4, -2], [5, 12], [0, 22], [-8, 20], [-10, 4]])} fill={shade} /> : null}
      {/* hair */}
      {h.hair && !h.scarf ? (
        <path
          d={smooth(h.hat ? [[-30, -22], [-14, -24], [-16, -6], [-24, 8], [-34, 4], [-39, -10]] : [[-34, -40], [-12, -55], [14, -54], [31, -42], [34, -33, 1], [18, -38], [4, -33], [1, -12, 1], [-2, 4], [-7, 0, 1], [-18, 8], [-30, 9], [-42, -14]])}
          fill={h.hair}
        />
      ) : null}
      {/* eye + brow */}
      {h.shades ? (
        <g>
          <path d={smooth([[14, -14, 1], [26, -12], [41, -12, 1], [40, -4], [32, 1], [22, -1], [16, -8]])} fill={HS.ink} />
          <path d="M 14 -13 L -4 -8" stroke={HS.ink} strokeWidth={3} />
        </g>
      ) : h.eyes === 'closed' ? (
        <path d="M 22 -6 Q 28 -2 34 -6" fill="none" stroke={HS.skinLine} strokeWidth={2.6} strokeLinecap="round" />
      ) : (
        <path d={smooth(h.eyes === 'down' ? [[22, -4, 1], [30, -6], [35, -3, 1], [29, -1]] : [[23, -6, 1], [30, -9], [35, -5, 1], [29, -3]])} fill={HS.ink} />
      )}
      {!h.shades ? <path d={old ? 'M 18 -16 Q 28 -19 37 -14' : 'M 19 -15 Q 29 -19 38 -13'} fill="none" stroke={h.hair ?? HS.skinLine} strokeWidth={old ? 3 : 3.6} strokeLinecap="round" /> : null}
      {/* mouth */}
      {h.lips ? <path d={smooth([[36, 21], [42, 23], [39, 27, 1], [41, 30], [36, 32]])} fill={h.lips} /> : <path d={old ? 'M 31 28 Q 36 29 39 26' : 'M 32 27 L 39 27'} stroke={HS.skinLine} strokeWidth={2.2} strokeLinecap="round" />}
      {old ? (
        <g fill="none" stroke={HS.skinLine} strokeWidth={1.8} strokeLinecap="round" opacity={0.8}>
          <path d="M 34 18 Q 28 26 31 34" />
          <path d="M 18 -6 L 13 -2" />
          <path d="M 18 0 L 12 3" />
        </g>
      ) : null}
      {/* scarf over the head (face window stays open) */}
      {h.scarf ? (
        <path
          d={smooth([[36, -34, 1], [26, -52], [2, -62], [-26, -58], [-48, -38], [-56, -6], [-52, 26], [-44, 56], [-36, 88], [-8, 98], [22, 86], [26, 62], [16, 50, 1], [6, 34], [2, 8], [6, -16], [18, -32]])}
          fill={h.scarf}
        />
      ) : null}
      {h.scarf ? <path d="M 4 -14 Q 2 20 14 48" fill="none" stroke={HS.ink} strokeWidth={3} opacity={0.35} /> : null}
      {/* hats */}
      {h.hat?.kind === 'fedora' ? (
        <g transform="rotate(-5)">
          <path d={smooth([[-40, -30, 1], [-38, -58], [-24, -70], [-2, -64], [22, -71], [38, -60], [42, -30, 1]])} fill={h.hat.color} />
          <path d={smooth([[-40, -31, 1], [42, -31, 1], [42, -40, 1], [-39, -40, 1]])} fill={h.hat.band ?? HS.inkLine} />
          <path d={smooth([[-62, -24, 1], [-36, -33], [8, -35], [50, -33], [70, -25, 1], [52, -26], [8, -28], [-34, -27], [-60, -20, 1]])} fill={h.hat.color} />
        </g>
      ) : null}
      {h.hat?.kind === 'cap' ? (
        <g transform="rotate(-4)">
          <path d={smooth([[-46, -16, 1], [-46, -44], [-22, -60], [16, -58], [42, -46], [64, -34], [70, -30, 1], [56, -26], [30, -28], [-10, -24]])} fill={h.hat.color} />
          <path d="M 30 -30 Q 8 -44 -18 -58" fill="none" stroke={HS.espressoShade} strokeWidth={2.4} />
        </g>
      ) : null}
    </g>
  );
};

/* ───────────── Figure ───────────── */

export interface FigureProps {
  look: Look;
  pose: Pose;
  id: string;
  /** Extra drawing in hand space: called with the solved rig (props such as cups, trays, papers). */
  props?: (s: Solved) => React.ReactNode;
  /** Drawn behind everything (e.g. a handbag strap behind the arm). */
  under?: (s: Solved) => React.ReactNode;
}

export const Figure: React.FC<FigureProps> = ({look, pose, id, props, under}) => {
  const s = solveFigure(look, pose);
  const {B, T, Pl, shW, legL, legR, armL, armR, headC, hipHalf} = s;
  const top = look.top;
  const torsoH = B.torso;

  /* legs */
  const leg = (L: typeof legL, footAng: number | undefined, key: string) => {
    const pts = [L.root, L.mid, L.end];
    const bare = look.legs.kind === 'bare';
    const w = bare ? B.legW : B.legW;
    const color = look.legs.kind === 'trousers' ? look.legs.color : look.skin ?? HS.skin;
    const shadeC = look.legs.kind === 'trousers' ? look.legs.shade : look.skinShade ?? HS.skinShade;
    const foot = footShape(look.shoes.kind, L.end, footAng ?? 0, B.foot);
    const shadeRib = ribbon(pts.map((p) => add(p, v(-w[1] * 0.5, 0))), [w[0] * 0.5, w[1] * 0.45, w[2] * 0.4], false);
    return (
      <g key={key}>
        <path d={ribbon(pts, [...w], false)} fill={color} />
        <path d={shadeRib} fill={shadeC} opacity={0.55} />
        <path d={foot} fill={look.shoes.color} />
      </g>
    );
  };
  const legs = pose.frontLeg === 'L' ? [leg(legR, pose.footR, 'r'), leg(legL, pose.footL, 'l')] : [leg(legL, pose.footL, 'l'), leg(legR, pose.footR, 'r')];

  /* arms */
  const arm = (A: typeof armL, kind: HandKind, side: 'L' | 'R') => {
    const capDir = norm(sub(A.mid, A.root));
    const pts = [sub(A.root, mul(capDir, 2)), A.root, A.mid, A.end];
    const sleeve = top.color;
    const cuffDir = norm(sub(A.end, A.mid));
    const wrist = add(A.end, mul(cuffDir, 4));
    const hand = handShape(kind, wrist, A.endAngle, B.hand);
    const isShade = side === 'L';
    return (
      <g key={side}>
        <path d={ribbon(pts, [B.armW[0] * 0.55, B.armW[0] * 0.9, B.armW[1], B.armW[2]], false, true)} fill={isShade ? top.shade : sleeve} stroke={top.line} strokeWidth={2.5} />
        {look.under.kind !== 'turtleneck' && kind !== 'pocket' && !look.gloves && top.kind !== 'sweater' ? (
          <path d={ribbon([sub(A.end, mul(cuffDir, 2)), add(A.end, mul(cuffDir, 7))], [B.armW[2] - 3, B.armW[2] - 4], false)} fill={HS.shirt} />
        ) : null}
        {hand ? <path d={hand} fill={look.gloves ?? look.skin ?? HS.skin} /> : null}
      </g>
    );
  };
  const behind = pose.armBehind ?? [];
  const armsBack = [behind.includes('L') ? arm(armL, pose.handL ?? 'relaxed', 'L') : null, behind.includes('R') ? arm(armR, pose.handR ?? 'relaxed', 'R') : null];
  const armsFront = [!behind.includes('L') ? arm(armL, pose.handL ?? 'relaxed', 'L') : null, !behind.includes('R') ? arm(armR, pose.handR ?? 'relaxed', 'R') : null];

  /* torso garment */
  const ground = 0;
  const hemY = top.kind === 'coat' ? ground - (top.hem ?? 230) : top.kind === 'jacket' ? Pl.y + 70 : Pl.y + 14;
  const legXs = [legL, legR].map((L) => pointAt([L.root, L.mid, L.end], hemY)).filter((x): x is number => x != null);
  const sitting = pose.seat != null;
  const flare = top.kind === 'coat' ? 12 : top.kind === 'jacket' ? 4 : 0;
  const hemL = Math.min(Pl.x - hipHalf - B.legW[0] - flare, ...(legXs.length ? [Math.min(...legXs) - B.legW[1] * 0.4 - flare] : []));
  const hemR = Math.max(Pl.x + hipHalf + B.legW[0] + flare, ...(legXs.length ? [Math.max(...legXs) + B.legW[1] * 0.4 + flare] : []));
  const hy = sitting && top.kind === 'coat' ? Pl.y + 40 : hemY;
  const body: Pt[] = [
    [T(-22, torsoH + 14).x, T(-22, torsoH + 14).y],
    [T(-shW * 0.55, torsoH + 2).x, T(-shW * 0.55, torsoH + 2).y],
    [T(-shW, torsoH - 20).x, T(-shW, torsoH - 20).y, 1],
    [T(-shW + 2, torsoH - 80).x, T(-shW + 2, torsoH - 80).y],
    [T(-shW + 10, 120).x, T(-shW + 10, 120).y],
    [T(-shW + 8, 10).x, T(-shW + 8, 10).y],
    [hemL, hy, 1],
    [hemR, hy, 1],
    [T(shW - 6, 10).x, T(shW - 6, 10).y],
    [T(shW - 8, 120).x, T(shW - 8, 120).y],
    [T(shW, torsoH - 80).x, T(shW, torsoH - 80).y],
    [T(shW + 2, torsoH - 20).x, T(shW + 2, torsoH - 20).y, 1],
    [T(shW * 0.55, torsoH + 2).x, T(shW * 0.55, torsoH + 2).y],
    [T(22, torsoH + 14).x, T(22, torsoH + 14).y],
  ];
  const profile = s.turn < 0.5;
  const x0 = profile ? shW * 0.7 : shW * (top.doubleBreasted ? 0.34 : 0.22);
  const vBottom = top.kind === 'sweater' ? T(x0 * 0.4, torsoH - 46) : T(x0, torsoH - (top.kind === 'jacket' ? 150 : top.wideLapels ? 150 : 120));
  const vee: Pt[] = profile
    ? [[T(10, torsoH + 10).x, T(10, torsoH + 10).y, 1], [T(shW + 10, torsoH + 10).x, T(shW + 10, torsoH + 10).y, 1], [vBottom.x, vBottom.y, 1]]
    : [[T(-20, torsoH + 10).x, T(-20, torsoH + 10).y, 1], [T(22, torsoH + 10).x, T(22, torsoH + 10).y, 1], [vBottom.x, vBottom.y, 1]];
  const clipId = `${id}-body`;
  const lw = top.wideLapels ? 1.35 : 1;
  const lapelL: Pt[] = [
    [T(-20, torsoH + 12).x, T(-20, torsoH + 12).y, 1],
    [T(-46 * lw, torsoH - 34).x, T(-46 * lw, torsoH - 34).y, 1],
    [T(-34 * lw, torsoH - 44).x, T(-34 * lw, torsoH - 44).y, 1],
    [vBottom.x - 6, vBottom.y, 1],
    [T(-6, torsoH - 10).x, T(-6, torsoH - 10).y, 1],
  ];
  const lapelR: Pt[] = [
    [T(22, torsoH + 12).x, T(22, torsoH + 12).y, 1],
    [T(44 * lw + x0 * 0.4, torsoH - 40).x, T(44 * lw + x0 * 0.4, torsoH - 40).y, 1],
    [T(36 * lw + x0 * 0.4, torsoH - 52).x, T(36 * lw + x0 * 0.4, torsoH - 52).y, 1],
    [vBottom.x + 4, vBottom.y + 4, 1],
    [T(12, torsoH - 4).x, T(12, torsoH - 4).y, 1],
  ];
  const opening = [vBottom, v(vBottom.x + (top.doubleBreasted ? 18 : 6), hy)];
  const buttons: V[] = [];
  if (top.kind !== 'sweater') {
    const n = top.kind === 'jacket' ? 1 : 4;
    for (let i = 0; i < n; i++) {
      const y = vBottom.y + 30 + i * 62;
      if (y > hy - 30) break;
      buttons.push(v(vBottom.x + 16, y));
      if (top.doubleBreasted) buttons.push(v(vBottom.x - 34, y));
    }
  }
  const neckW = 19 * B.head;
  const neck = ribbon([s.neckBase, add(headC, v(-4, 30 * B.head))], [neckW, neckW * 0.92], false);
  const collarBack = smooth([
    [T(-34, torsoH - 4).x, T(-34, torsoH - 4).y, 1],
    [T(-30, torsoH + 30).x, T(-30, torsoH + 30).y],
    [T(4, torsoH + 34).x, T(4, torsoH + 34).y],
    [T(30, torsoH - 4).x, T(30, torsoH - 4).y, 1],
  ]);

  const underColor = look.under.kind === 'turtleneck' ? look.under.color ?? HS.ink : HS.shirt;
  const shadeBand: Pt[] = [
    [T(-shW - 80, torsoH + 60).x, T(-shW - 80, torsoH + 60).y, 1],
    [T(-shW * 0.42, torsoH + 60).x, T(-shW * 0.42, torsoH + 60).y, 1],
    [T(-shW * 0.5, 120).x, T(-shW * 0.5, 120).y],
    [hemL + (hemR - hemL) * 0.3, hy + 20, 1],
    [hemL - 80, hy + 20, 1],
  ];

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={smooth(body)} />
        </clipPath>
      </defs>
      {under?.(s)}
      {armsBack}
      {legs}
      {look.legs.kind === 'bare' && look.legs.skirt ? (
        <path d={smooth([[hemL + 16, hy - 40, 1], [hemR - 16, hy - 40, 1], [hemR - 30, hy + 60, 1], [hemL + 30, hy + 60, 1]])} fill={look.legs.skirt} />
      ) : null}
      {top.kind === 'coat' ? <path d={collarBack} fill={top.shade} /> : null}
      <path d={neck} fill={look.under.kind === 'turtleneck' ? underColor : look.skin ?? HS.skin} />
      <path d={smooth(body)} fill={top.color} />
      <g clipPath={`url(#${clipId})`}>
        <path d={smooth(shadeBand)} fill={top.shade} />
        <path d={smooth(vee)} fill={underColor} />
        {look.under.kind === 'shirtTie' ? (
          <path d={smooth([[T(-2, torsoH + 8).x, T(-2, torsoH + 8).y, 1], [T(12, torsoH + 8).x, T(12, torsoH + 8).y, 1], [vBottom.x + 1, vBottom.y + 6, 1], [vBottom.x - 9, vBottom.y - 2, 1]])} fill={look.under.tie ?? HS.inkLine} />
        ) : null}
        {look.under.kind === 'shirtBow' ? (
          <path d={smooth(place([[-20, -9, 1], [0, -3], [20, -9, 1], [20, 9, 1], [0, 3], [-20, 9, 1]], T(4, torsoH + 2), 0, 1))} fill={HS.ink} />
        ) : null}
        {look.under.kind === 'collar' ? (
          <g fill={HS.shirt}>
            <path d={smooth([[T(-22, torsoH + 8).x, T(-22, torsoH + 8).y, 1], [T(2, torsoH - 22).x, T(2, torsoH - 22).y, 1], [T(-30, torsoH - 26).x, T(-30, torsoH - 26).y, 1]])} />
            <path d={smooth([[T(24, torsoH + 8).x, T(24, torsoH + 8).y, 1], [T(4, torsoH - 22).x, T(4, torsoH - 22).y, 1], [T(32, torsoH - 24).x, T(32, torsoH - 24).y, 1]])} />
          </g>
        ) : null}
        {top.kind !== 'sweater' ? (
          <>
            {profile ? null : <path d={smooth(lapelL)} fill={top.lapel ?? top.color} stroke={top.line} strokeWidth={2.5} />}
            <path d={smooth(lapelR)} fill={top.lapel ?? top.color} stroke={top.line} strokeWidth={2.5} />
            <path d={`M ${fmt(opening[0])} L ${fmt(opening[1])}`} stroke={top.line} strokeWidth={3} />
            {buttons.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={top.kind === 'jacket' ? 5 : 6.5} fill={top.line} />
            ))}
            {top.kind === 'coat' ? (
              <g stroke={top.line} strokeWidth={3} fill="none">
                <path d={`M ${fmt(T(-shW + 18, 40))} L ${fmt(T(-shW * 0.15, 46))}`} />
                <path d={`M ${fmt(T(shW * 0.5, 46))} L ${fmt(T(shW - 14, 40))}`} />
              </g>
            ) : null}
          </>
        ) : (
          <>
            <path d={smooth([[T(-shW, 22).x, T(-shW, 22).y, 1], [T(shW, 22).x, T(shW, 22).y, 1], [T(shW, -4).x, T(shW, -4).y, 1], [T(-shW, -4).x, T(-shW, -4).y, 1]])} fill={top.shade} />
            <path d={smooth([[T(-24, torsoH + 12).x, T(-24, torsoH + 12).y], [T(4, torsoH - 14).x, T(4, torsoH - 14).y], [T(28, torsoH + 12).x, T(28, torsoH + 12).y]], false)} fill="none" stroke={top.shade} strokeWidth={8} />
          </>
        )}
      </g>
      <g transform={`translate(${fmt(headC)}) rotate(${(pose.head ?? 0) + s.lean * 0.4}) scale(${B.head})`}>
        <Head look={look} id={id} />
      </g>
      {armsFront}
      {props?.(s)}
    </g>
  );
};

/* ───────────── Cast shadow ───────────── */

/**
 * Same figure, flat ink, sheared onto the floor. `dx`/`dy` = shadow offset per unit of height
 * (dx < 0 throws it left, dy < 0 throws it back/up, dy > 0 toward the viewer).
 */
export const shadowMatrix = (dx: number, dy: number, groundY = 0) => `matrix(1 0 ${-dx} ${-dy} ${dx * groundY} ${groundY + dy * groundY})`;

export const SilhouetteFilter: React.FC<{id: string; color?: string}> = ({id, color = HS.shadow}) => {
  const c = color.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  return (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 1 0`} />
    </filter>
  );
};

export {perp};
