/**
 * Resolves the FILE 001 cue sheet against the narration's word timings: reveal pauses go back in, every cue gets a
 * video time, long image holds become ≤ 3 s reframes cut on word starts. Pure TS: used by the composition and by
 * scripts/kothon-mix.mjs (bundled with esbuild) so picture and sound share one clock.
 */
import narration from '../../../data/narration/kothon-ep01.json';
import {AMB, CUES, MUSIC, PAUSES, SFX, type BedCue, type Shot} from './cues';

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
    throw new Error(`kothon ep01: cue "${phrase}" not found after word ${pos} ("${WORDS[pos]?.text}")`);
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
export type ResolvedShot = {from: number; dur: number; shot: Shot; key: string};

const variant = (s: Extract<Shot, {kind: 'img'}>, k: number): Extract<Shot, {kind: 'img'}> => {
  if (k === 0) return s;
  const f = s.f ?? [0.5, 0.5];
  const tight = (s.z?.[0] ?? 1.04) > 1.2;
  if (k === 1) return tight ? {...s, z: [1.03, 1.1]} : {...s, z: [1.3, 1.38]};
  // medium, eased toward the centre, drifting the other way
  const mf: [number, number] = [(f[0] + 0.5) / 2, (f[1] + 0.5) / 2];
  return {...s, f: mf, z: [1.17, 1.12], d: [f[0] > 0.5 ? 18 : -18, 0]};
};

export const SHOTS: ResolvedShot[] = (() => {
  const find = finder();
  const starts = CUES.map((c) => Math.max(0, toVideo(WORDS[find(c.at)].start) + (c.off ?? 0) - CUT_LEAD));
  starts[0] = 0;
  const out: ResolvedShot[] = [];
  CUES.forEach((c, i) => {
    const a = starts[i];
    const b = i + 1 < CUES.length ? starts[i + 1] : TOTAL_SEC;
    const len = b - a;
    if (c.shot.kind !== 'img' || c.shot.hold || len <= MAX_HOLD + 0.25) {
      out.push({from: a, dur: len, shot: c.shot, key: `${i}`});
      return;
    }
    const n = Math.ceil(len / MAX_HOLD);
    const pts = [a];
    for (let k = 1; k < n; k++) {
      const target = a + (len * k) / n;
      const near = WORD_STARTS.filter((w) => Math.abs(w - target) < 0.6 && w - CUT_LEAD > pts[pts.length - 1] + 1.2 && w < b - 1.2);
      const snap = near.length ? near.reduce((x, y) => (Math.abs(y - target) < Math.abs(x - target) ? y : x)) - CUT_LEAD : target;
      pts.push(snap);
    }
    pts.push(b);
    for (let k = 0; k < n; k++) out.push({from: pts[k], dur: pts[k + 1] - pts[k], shot: variant(c.shot, k % 3), key: `${i}.${k}`});
  });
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
