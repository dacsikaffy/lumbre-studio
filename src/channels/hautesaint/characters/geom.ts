/** Small 2D helpers for the HauteSaint rig: smooth outlines with optional sharp corners, ribbons, vectors. */
export type V = {x: number; y: number};
/** Outline point: [x, y] smooth, or [x, y, 1] for a sharp corner. */
export type Pt = [number, number] | [number, number, 1];

export const DEG = Math.PI / 180;
export const v = (x: number, y: number): V => ({x, y});
export const add = (a: V, b: V): V => ({x: a.x + b.x, y: a.y + b.y});
export const sub = (a: V, b: V): V => ({x: a.x - b.x, y: a.y - b.y});
export const mul = (a: V, k: number): V => ({x: a.x * k, y: a.y * k});
export const lerpV = (a: V, b: V, t: number): V => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
export const len = (a: V) => Math.hypot(a.x, a.y);
export const norm = (a: V): V => mul(a, 1 / (len(a) || 1));
/** Unit vector for a screen angle: 0 = straight down, +90 = forward (+x), 180 = up. */
export const dir = (deg: number): V => ({x: Math.sin(deg * DEG), y: Math.cos(deg * DEG)});
/** Left-hand normal of a direction (for a downward bone it points to +x). */
export const perp = (d: V): V => ({x: -d.y, y: d.x});
const r = (n: number) => Math.round(n * 10) / 10;
export const fmt = (p: V) => `${r(p.x)} ${r(p.y)}`;

/** Catmull-Rom outline through points (closed by default); points flagged 1 stay sharp. */
export const smooth = (pts: Pt[], closed = true, tension = 1): string => {
  const P = pts.map((p) => ({x: p[0], y: p[1], c: p[2] === 1}));
  const n = P.length;
  if (n < 2) return '';
  const at = (i: number) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${r(P[0].x)} ${r(P[0].y)}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const k = tension / 6;
    const c1 = p1.c ? p1 : {x: p1.x + (p2.x - p0.x) * k, y: p1.y + (p2.y - p0.y) * k};
    const c2 = p2.c ? p2 : {x: p2.x - (p3.x - p1.x) * k, y: p2.y - (p3.y - p1.y) * k};
    d += ` C ${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(p2.x)} ${r(p2.y)}`;
  }
  return closed ? d + ' Z' : d;
};

/** Points from world vectors. */
export const P = (p: V, sharp = false): Pt => (sharp ? [p.x, p.y, 1] : [p.x, p.y]);

/** Tapered ribbon along a polyline (limbs, sleeves, trouser legs). `w` = half-widths per point. */
export const ribbon = (pts: V[], w: number[], roundEnd = true, roundStart = false): string => {
  const n = pts.length;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const nn = perp(norm(sub(b, a)));
    left.push(P(add(pts[i], mul(nn, w[i])), i === 0 && !roundStart));
    right.push(P(sub(pts[i], mul(nn, w[i])), i === 0 && !roundStart));
  }
  const endDir = norm(sub(pts[n - 1], pts[n - 2]));
  const tip: Pt[] = roundEnd ? [P(add(pts[n - 1], mul(endDir, w[n - 1] * 0.6)))] : [];
  if (!roundEnd) {
    left[n - 1] = [left[n - 1][0], left[n - 1][1], 1];
    right[n - 1] = [right[n - 1][0], right[n - 1][1], 1];
  }
  const startDir = norm(sub(pts[0], pts[1]));
  const base: Pt[] = roundStart ? [P(add(pts[0], mul(startDir, w[0] * 0.7)))] : [];
  return smooth([...left, ...tip, ...right.reverse(), ...base]);
};

/** Transform a list of local points (x right, y down) by origin + rotation + scale (+ optional mirror). */
export const place = (pts: Pt[], o: V, deg = 0, s = 1, flip = false): Pt[] => {
  const c = Math.cos(deg * DEG), sn = Math.sin(deg * DEG);
  return pts.map((p) => {
    const x = (flip ? -p[0] : p[0]) * s, y = p[1] * s;
    const q: Pt = [o.x + x * c - y * sn, o.y + x * sn + y * c];
    if (p[2] === 1) (q as number[]).push(1);
    return q;
  });
};
