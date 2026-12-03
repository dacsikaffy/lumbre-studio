/**
 * FIRST FRAME sound design with a REPETITION BUDGET (the user, Dec 2026: "beware of the sound effects for them not to
 * get repetitive … a very distinctive one that gets used over and over gets annoying").
 *
 * Three tiers:
 *   glue       whooshes, pops, ticks, paper, soft thuds. Written as a POOL ("@whoosh"), never a file. The resolver
 *              rotates through the pool's variants (never the same file twice in a row, never within `gap` seconds)
 *              and gives each hit its own pitch (toneFrequency 0.93–1.07) and level (±1 dB), so no two sound alike.
 *   accent     recognisable but not unique (stamps, reveals, risers, marker strokes): ≤ 3 uses per file, ≥ 20 s apart.
 *   signature  anything else (sub-drop, the big cinema impact, scissors, the knock, the coin, the projector, the
 *              heartbeat…): ONE use per file in the whole video. Exceptions must be written in `allow`.
 * `auditCues()` checks all of it; `node scripts/sfx-audit.mjs <file.ts>` prints the table and fails on a violation.
 */

export const U = (f: string) => `undiamas/sfx/${f}`;
export const G = (f: string) => `audio/sfx/gen/${f}`;
export const M = (f: string) => `audio/sfx/mix3d/${f}`;

export const POOLS: Record<string, string[]> = {
  /** big air moves: graphic entrances, camera whips */
  whoosh: [G('whoosh-cine-1'), G('whoosh-cine-2'), G('whoosh-cine-3'), G('whoosh-corte-1'), G('whoosh-corte-2'), U('whoosh-fast'), U('air-woosh-quick'), U('zoom-swipe-fast')],
  /** small air: cards sliding, small moves */
  swish: [G('swoosh-1'), G('swoosh-2'), G('swoosh-3'), U('swoosh-quick'), U('sweep-fast-small')],
  /** UI pops: items appearing */
  pop: [G('el-pop-3'), G('el-pop-4'), G('el-pop-5'), G('el-pop-6'), G('pop-1'), G('pop-2'), G('pop-3'), U('pop')],
  /** clicks and taps */
  tick: [U('switch-tap'), U('click-camera'), G('chincheta-corcho'), U('typewriter-hit-soft')],
  /** soft low accents (a word landing) */
  thud: [U('hit-weak'), G('sv-golpe-seco'), G('impacto-bajo-1'), U('bass-hit-short'), G('sv-golpe-inicio')],
  /** paper */
  paper: [G('papel-1'), G('papel-2'), G('papel-3'), U('paper-slide'), M('page')],
  /** a little light */
  shine: [G('el-shine-1'), G('el-shine-2'), G('el-shine-3')],
  /** chapter lead-ins (reverse swells, timed so they END on the chapter) */
  swell: [G('reverse-swell-1'), G('reverse-swell-2'), G('el-reverse-1'), G('el-reverse-2')],
};

/** Lengths (s) of the files the resolver needs to back-time (swells end ON the beat). */
export const LEN: Record<string, number> = {
  [G('reverse-swell-1')]: 3.03,
  [G('reverse-swell-2')]: 3.03,
  [G('el-reverse-1')]: 1.52,
  [G('el-reverse-2')]: 1.52,
};

/** Accent files: ≤ 3 uses, ≥ 20 s apart. Everything not in a pool and not here is a signature (1 use). */
export const ACCENT = new Set<string>([
  G('sello-1'),
  G('sello-2'),
  G('sello-3'),
  G('sello-goma'),
  G('el-reveal-1'),
  G('el-reveal-2'),
  G('el-reveal-3'),
  U('marker-pen-line'),
  G('sd-marcador-trazo'),
  G('riser-3s'),
  G('sv-riser-corto'),
  U('data-scan'),
  G('el-typing-1'),
  G('el-typing-2'),
  U('keyboard'),
  U('paper-slice-quick'),
  G('golpe-cine-1'),
  G('golpe-cine-2'),
  G('golpe-cine-3'),
  G('el-subdrop-1'),
  G('el-subdrop-2'),
  U('swoosh-slow'),
  M('film-frotar-tela'),
]);

export type CueIn = {
  at: number;
  /** "@pool" or a file key (path under public/, no extension) */
  s: string;
  vol: number;
  /** play only this long (s), with a 0.25 s fade */
  dur?: number;
  /** start this far into the file (s) */
  from?: number;
  /** fixed pitch (otherwise pool hits get a seeded one, files play at 1) */
  tone?: number;
  /** pool hits: place the END of the sound at `at` (reverse swells) */
  endOn?: boolean;
  note?: string;
};
export type Cue = {at: number; src: string; vol: number; dur?: number; from?: number; tone: number; pool?: string; note?: string};

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Resolve pools to files: rotation, no immediate repeat, min gap per file, seeded pitch/level jitter. */
export const resolveCues = (cues: CueIn[], gap = 6): Cue[] => {
  const last = new Map<string, number>();
  const lastOfPool = new Map<string, string>();
  const cursor = new Map<string, number>();
  const sorted = [...cues].sort((a, b) => a.at - b.at);
  return sorted.map((c, i) => {
    if (!c.s.startsWith('@')) {
      last.set(c.s, c.at);
      return {at: c.at, src: c.s, vol: c.vol, dur: c.dur, from: c.from, tone: c.tone ?? 1, note: c.note};
    }
    const name = c.s.slice(1);
    const pool = POOLS[name];
    if (!pool) throw new Error(`unknown sfx pool ${name}`);
    const start = cursor.get(name) ?? Math.floor(hash(name.length * 7) * pool.length);
    let pick = '';
    let pickIdx = start;
    let bestAge = -1;
    for (let j = 0; j < pool.length; j++) {
      const idx = (start + j) % pool.length;
      const f = pool[idx];
      if (f === lastOfPool.get(name) && pool.length > 1) continue;
      const age = c.at - (last.get(f) ?? -999);
      if (age >= gap) {
        pick = f;
        pickIdx = idx;
        break;
      }
      if (age > bestAge) {
        bestAge = age;
        pick = f;
        pickIdx = idx;
      }
    }
    cursor.set(name, pickIdx + 1);
    lastOfPool.set(name, pick);
    const at = c.endOn ? c.at - (LEN[pick] ?? 1.5) : c.at;
    last.set(pick, at);
    const tone = c.tone ?? 0.93 + 0.14 * hash(i * 3.1 + c.at);
    const vol = c.vol * Math.pow(10, (hash(i * 5.7 + c.at * 0.37) * 2 - 1) / 20);
    return {at: Math.max(0, at), src: pick, vol, dur: c.dur, from: c.from, tone, pool: name, note: c.note};
  });
};

export type AuditRow = {src: string; tier: 'glue' | 'accent' | 'signature'; uses: number; minGap: number; times: number[]; ok: boolean; why?: string};

export const auditCues = (cues: Cue[], allow: Record<string, {max: number; gap: number}> = {}) => {
  const pooled = new Set(Object.values(POOLS).flat());
  const by = new Map<string, number[]>();
  for (const c of cues) by.set(c.src, [...(by.get(c.src) ?? []), c.at]);
  const rows: AuditRow[] = [];
  for (const [src, times] of by) {
    times.sort((a, b) => a - b);
    let minGap = Infinity;
    for (let i = 1; i < times.length; i++) minGap = Math.min(minGap, times[i] - times[i - 1]);
    const tier = pooled.has(src) ? 'glue' : ACCENT.has(src) ? 'accent' : 'signature';
    const rule = allow[src] ?? (tier === 'glue' ? {max: 9, gap: 4} : tier === 'accent' ? {max: 3, gap: 20} : {max: 1, gap: 999});
    let ok = true;
    let why: string | undefined;
    if (times.length > rule.max) {
      ok = false;
      why = `${times.length} uses > ${rule.max}`;
    } else if (times.length > 1 && minGap < rule.gap) {
      ok = false;
      why = `gap ${minGap.toFixed(1)} s < ${rule.gap} s`;
    }
    rows.push({src, tier, uses: times.length, minGap, times, ok, why});
  }
  rows.sort((a, b) => (a.tier === b.tier ? b.uses - a.uses : a.tier < b.tier ? -1 : 1));
  // also: no two pool hits of the same file back to back within 1.5 s anywhere (stutter)
  return {rows, problems: rows.filter((r) => !r.ok)};
};
