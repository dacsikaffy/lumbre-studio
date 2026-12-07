/**
 * Resolves the FILE 002 cue sheet against the narration's word timings: reveal pauses go back in, every cue gets a
 * video time, long image holds become ≤ 3 s reframes cut on word starts. Pure TS: used by the composition and by
 * scripts/kothon-mix.mjs (bundled with esbuild) so picture and sound share one clock.
 */
import narration from '../../../data/narration/kothon-ep02.json';
import {AMB, CUES, MUSIC, PAUSES, SFX, SUPERS, type BedCue, type Shot} from './cues';
import {DEPTH} from './depth';
import type {DepthLayer, Parallax} from '../look';

export const FPS = 30;
const LEAD_OUT = 4.2; // seconds of end card after the last word
const MAX_HOLD = 3.0;
const CUT_LEAD = 2 / FPS; // cut a hair before the word

type Word = {text: string; start: number; end: number};
const WORDS = (narration as {words: Word[]}).words;
const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '');

const finder = () => {
  let pos = 0;
  return (phrase: string): number => {
    const raw = phrase.split(/\s+/).filter(Boolean);
    const anchor = Math.max(0, raw.findIndex((w) => w.startsWith('^')));
    const toks = raw.map((w) => norm(w.replace(/^\^/, '')));
    for (let i = pos; i < WORDS.length; i++) {
      let ok = true;
      for (let j = 0; j < toks.length; j++) {
        if (norm(WORDS[i + j]?.text ?? '') !== toks[j]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        pos = i;
        return i + anchor;
      }
    }
    throw new Error(`kothon ep02: cue "${phrase}" not found after word ${pos} ("${WORDS[pos]?.text}")`);
  };
};

// ---- pauses: narration time → video time ----
const pauseFind = finder();
const PAUSE_PTS = PAUSES.map((p) => {
  const i = pauseFind(p.at);
  const prevEnd = i > 0 ? WORDS[i - 1].end : 0;
  return {t: (prevEnd + WORDS[i].start) / 2, sec: p.sec};
});
export const toVideo = (t: number) => t + PAUSE_PTS.reduce((a, p) => a + (p.t <= t ? p.sec : 0), 0);

const NARR_END = WORDS[WORDS.length - 1].end;
export const TOTAL_SEC = toVideo(NARR_END) + LEAD_OUT;
export const TOTAL_FRAMES = Math.ceil(TOTAL_SEC * FPS);

/** Narration pieces: play narration [from, to) at video time `at`. */
export const NARR_SEGMENTS = (() => {
  const cuts = [0, ...PAUSE_PTS.map((p) => p.t), NARR_END + 0.5];
  return cuts.slice(0, -1).map((from, i) => ({from, to: cuts[i + 1], at: toVideo(from + 1e-6) - (from === 0 ? 0 : 0)}));
})();

// word starts in video time, for snapping split points
const WORD_STARTS = WORDS.map((w) => toVideo(w.start));

// ---- picture ----
export type CamKey = {t: number; s: number; x: number; y: number};
/** nose: frame (within the run) the "007" starts being painted on B7-10; negative = already painted */
/** veo: play the animated clip instead (start s, playback rate fitted to the run) */
export type ImgRun = {kind: 'cam'; src: string; keys: CamKey[]; fl?: number; filter?: string; nose?: number; layers?: DepthLayer[]; par?: Parallax; veo?: {src: string; from: number; rate: number}};
export type ResolvedShot = {from: number; dur: number; shot: Shot | ImgRun; key: string};

type Img = Extract<Shot, {kind: 'img'}>;
const GLIDE = 1.7; // seconds a camera glide to a new framing takes
const ZOOM_PER_SEC = 0.022; // slow push while holding a framing

/** Framings for a long hold on one cue: as written, then tight on the focus, then a wider look the other way. */
const framings = (s: Img, n: number): {z: [number, number]; f: [number, number]}[] => {
  const f = s.f ?? [0.5, 0.5];
  const z = s.z ?? [1.04, 1.11];
  const tight = z[0] > 1.2;
  const out = [{z, f}];
  for (let k = 1; k < n; k++) {
    if (k % 2 === 1) out.push(tight ? {z: [1.06, 1.1] as [number, number], f: [0.5, 0.5] as [number, number]} : {z: [1.24, 1.29] as [number, number], f});
    else out.push({z: [1.16, 1.2] as [number, number], f: [(f[0] + (f[0] > 0.5 ? 0.15 : 0.85)) / 2, (f[1] + 0.5) / 2] as [number, number]});
  }
  return out;
};

export const SHOTS: ResolvedShot[] = (() => {
  const find = finder();
  const starts = CUES.map((c) => Math.max(0, toVideo(WORDS[find(c.at)].start) + (c.off ?? 0) - CUT_LEAD));
  starts[0] = 0;
  const ends = starts.map((_, i) => (i + 1 < starts.length ? starts[i + 1] : TOTAL_SEC));
  const out: ResolvedShot[] = [];
  let i = 0;
  let runNo = 0;
  while (i < CUES.length) {
    const c = CUES[i];
    if (c.shot.kind !== 'img') {
      out.push({from: starts[i], dur: ends[i] - starts[i], shot: c.shot, key: `${i}`});
      i++;
      continue;
    }
    // a run: consecutive cues on the same image become one shot with one continuous camera
    const src = c.shot.src;
    let j = i;
    while (j + 1 < CUES.length && CUES[j + 1].shot.kind === 'img' && (CUES[j + 1].shot as Img).src === src) j++;
    const t0 = starts[i];
    // segments: each cue, long cues split into framings on word starts
    const segs: {a: number; b: number; z: [number, number]; f: [number, number]}[] = [];
    for (let k = i; k <= j; k++) {
      const sh = CUES[k].shot as Img;
      const a = starts[k];
      const b = ends[k];
      const len = b - a;
      const n = sh.hold || len <= MAX_HOLD + 1.5 ? 1 : Math.ceil(len / (MAX_HOLD + 1.2));
      const pts = [a];
      for (let q = 1; q < n; q++) {
        const target = a + (len * q) / n;
        const near = WORD_STARTS.filter((w) => Math.abs(w - target) < 0.7 && w > pts[pts.length - 1] + 1.6 && w < b - 1.6);
        pts.push(near.length ? near.reduce((x, y) => (Math.abs(y - target) < Math.abs(x - target) ? y : x)) : target);
      }
      pts.push(b);
      framings(sh, n).forEach((fr, q) => segs.push({a: pts[q], b: pts[q + 1], ...fr}));
    }
    // camera keys: hold framing (slow push), glide to the next one starting on its word
    const keys: CamKey[] = [];
    segs.forEach((sg, q) => {
      const len = sg.b - sg.a;
      const g = q === 0 ? 0 : Math.min(GLIDE, len * 0.55);
      const push = Math.max(sg.z[1] - sg.z[0], ZOOM_PER_SEC * len * (sg.z[1] >= sg.z[0] ? 1 : -1));
      const zEnd = sg.z[0] + push;
      const zArrive = sg.z[0] + push * (g / len);
      keys.push({t: (sg.a + g - t0) * FPS, s: zArrive, x: sg.f[0], y: sg.f[1]});
      keys.push({t: (sg.b - t0) * FPS, s: zEnd, x: sg.f[0], y: sg.f[1]});
    });
    const first = c.shot;
    const shots = CUES.slice(i, j + 1).map((x) => x.shot as Img);
    const id = src.replace(/^.*\//, '').replace(/\.jpg$/, '');
    const dep = DEPTH[id];
    runNo++;
    out.push({
      from: t0,
      dur: ends[j] - t0,
      key: `${i}-${j}`,
      shot: {
        kind: 'cam',
        src,
        keys,
        fl: shots.find((x) => x.fl)?.fl,
        filter: first.filter,
        veo: (() => {
          const v = shots[0].veo;
          if (!v) return undefined;
          const from = v.from ?? 0;
          const len = (v.len ?? 7.85) - from;
          const run = ends[j] - t0;
          const rate = Math.min(1, len / run);
          if (rate < 0.5) throw new Error(`kothon ep02: veo clip for ${id} too short for a ${run.toFixed(1)} s run`);
          return {src: `kothon/ep02/veo/${id}.mp4`, from, rate};
        })(),
        nose: (() => {
          const k = shots.findIndex((x) => x.nose);
          if (k < 0) return undefined;
          return k === 0 ? -100 : Math.round((starts[i + k] - t0) * FPS) + 6;
        })(),
        ...(dep
          ? {
              layers: dep.p.map((p, k) => ({src: `kothon/ep02/layers/${id}/${dep.files[k]}`, p})),
              par: {amp: dep.amp ?? 38, dolly: dep.dolly ?? 0.06, dir: [runNo % 2 ? 1 : -1, dep.dy ?? 0.12] as [number, number]},
            }
          : {}),
      },
    });
    i = j + 1;
  }
  return out.map((s) => {
    const from = Math.round(s.from * FPS);
    const to = Math.round((s.from + s.dur) * FPS);
    return {...s, from, dur: Math.max(1, to - from)};
  });
})();

// ---- sound ----
const bedResolve = (list: BedCue[]) => {
  const find = finder();
  const pts = list.map((c) => ({...c, t: Math.max(0, toVideo(WORDS[find(c.at)].start) + (c.off ?? 0))}));
  return pts.map((c, i) => ({file: c.file, vol: c.vol ?? 0.4, from: c.from ?? 0, at: c.t, end: i + 1 < pts.length ? pts[i + 1].t : TOTAL_SEC}));
};
export const MUSIC_SEGMENTS = bedResolve(MUSIC);
export const AMB_SEGMENTS = bedResolve(AMB);

export const SFX_EVENTS = (() => {
  const find = finder();
  return SFX.map((s) => ({file: s.file, vol: s.vol ?? 0.5, dur: s.dur, at: Math.max(0, toVideo(WORDS[find(s.at)].start) + (s.off ?? 0) - CUT_LEAD)}));
})();

/** Place / date supers, in frames. */
export const SUPER_EVENTS = (() => {
  const find = finder();
  return SUPERS.map((s) => ({text: s.text, from: Math.round(Math.max(0, toVideo(WORDS[find(s.at)].start) + (s.off ?? 0)) * FPS)}));
})();
