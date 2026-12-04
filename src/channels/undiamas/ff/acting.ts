/**
 * FIRST FRAME · acting helpers (Dec 2026, the acting pass). Pure functions of time, deterministic per seed.
 *
 *   eyeDarts      the eyes hold on the lens, then make quick saccades (3–4 frames) to a thought point and back.
 *                 "think" moments look up-and-away; "recall" looks down-and-away; quick checks glance aside.
 *   sipCurve      0..1 lift for a coffee sip: up 0.35 s, hold, down 0.45 s
 *   weightShift   slow sway (rig units) so a standing character never freezes between gestures
 *
 * Gestures themselves are poses in the shared library (`handUp`, `frameBox`, `chop`, `handsLow`, `cuffFix`,
 * `present`, `bigVision`, `temple`, `steeple`, plus the older `leanIn`, `point`, `shrug`, `beckon`,
 * `armsCrossed`, `think`), keyed with `poseAt` so every change has anticipation and overshoot.
 */

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) / 100000;
};
const smooth = (x: number) => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

export type Glance = {at: number; to: 'think' | 'recall' | 'aside' | 'other' | [number, number]; hold?: number};

const TARGET: Record<Exclude<Glance['to'], [number, number]>, [number, number]> = {
  think: [0.7, -0.55],
  recall: [-0.6, 0.5],
  aside: [-0.85, 0.05],
  other: [0.9, 0.05],
};

/**
 * Gaze over time. Without authored glances the eyes stay on the lens with tiny fixation drift and a small
 * re-fixation every ~1.6–2.6 s (what makes a face feel alive on a close-up). Authored glances jump there in
 * 3–4 frames, hold, and come back to the lens.
 */
export const eyeDarts = (t: number, seed: string, glances: Glance[] = []): [number, number] => {
  // micro re-fixations around the lens
  let base: [number, number] = [0, 0];
  let acc = 0;
  for (let i = 0; i < 400; i++) {
    const len = 1.6 + hash(`${seed}-l${i}`) * 1.0;
    if (acc + len > t) {
      const prev: [number, number] = [(hash(`${seed}-x${i - 1}`) - 0.5) * 0.16, (hash(`${seed}-y${i - 1}`) - 0.5) * 0.1];
      const cur: [number, number] = [(hash(`${seed}-x${i}`) - 0.5) * 0.16, (hash(`${seed}-y${i}`) - 0.5) * 0.1];
      const k = smooth((t - acc) / 0.06);
      base = [prev[0] + (cur[0] - prev[0]) * k, prev[1] + (cur[1] - prev[1]) * k];
      break;
    }
    acc += len;
  }
  for (const g of glances) {
    const hold = g.hold ?? 0.7;
    const dt = t - g.at;
    if (dt < 0 || dt > hold + 0.12) continue;
    const to = Array.isArray(g.to) ? g.to : TARGET[g.to];
    const k = dt < 0.06 ? smooth(dt / 0.06) : dt < hold ? 1 : 1 - smooth((dt - hold) / 0.1);
    return [base[0] + (to[0] - base[0]) * k, base[1] + (to[1] - base[1]) * k];
  }
  return base;
};

/** A sip of coffee starting at `at`: lift 0 → 1 in 0.35 s, hold 0.5 s, back in 0.45 s. */
export const sipCurve = (t: number, at: number) => {
  const d = t - at;
  if (d < 0 || d > 1.3) return 0;
  if (d < 0.35) return smooth(d / 0.35);
  if (d < 0.85) return 1;
  return 1 - smooth((d - 0.85) / 0.45);
};

/** Slow weight shift (metres) so a standing character never freezes: ±1.5 cm over ~4 s. */
export const weightShift = (t: number, seed = 'w') => 0.015 * Math.sin(t * 1.55 + hash(seed) * 6.28) + 0.006 * Math.sin(t * 0.61 + 1.3);
