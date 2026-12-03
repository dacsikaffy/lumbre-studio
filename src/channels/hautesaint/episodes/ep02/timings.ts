/**
 * HauteSaint Episode #2 "Counter-Signaling": every shot boundary and sub-beat, in SECONDS,
 * derived from the narration's WORDS (./words.ts) via word anchors, so the cut follows the delivery.
 * To force a value by hand, set it in OVERRIDES (seconds); everything else stays word-synced.
 *
 * FPS can be 30 (spec) or 60: all motion is written in seconds.
 */
import {VOICE_END, WORDS} from './words';

export const FPS = 30;

/** Narration file under public/ (the tightened, approved read). */
export const AUDIO_SRC: string | null = 'hautesaint/counter-signaling.mp3';

/** Debug overlay: TikTok / Reels / Shorts UI clearance (safe area y 240–1380, x 80–920). */
export const SHOW_SAFE_ZONES = false;
export const SAFE = {x0: 80, x1: 920, y0: 240, y1: 1380};

/* ───────────── word anchors ───────────── */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Words joined by dashes ("crack—because") are split, sharing the token's time by length, so each can anchor. */
const TOKENS = WORDS.flatMap((w) => {
  const parts = w.text.split(/[—–]/).filter(Boolean);
  if (parts.length < 2) return [w];
  const total = parts.reduce((n, p) => n + p.length, 0);
  let acc = 0;
  return parts.map((p) => {
    const a = w.start + ((w.end - w.start) * acc) / total;
    acc += p.length;
    return {text: p, start: a, end: w.start + ((w.end - w.start) * acc) / total};
  });
});
let cursor = 0;
/** Start time of the next occurrence of `word` (from the running cursor). `lead` cuts slightly before the word. */
const at = (word: string, lead = 0.08) => {
  const n = norm(word);
  let j = cursor;
  while (j < TOKENS.length && norm(TOKENS[j].text) !== n) j++;
  if (j >= TOKENS.length) throw new Error(`ep02 timings: anchor "${word}" not found after word ${cursor}`);
  cursor = j + 1;
  return Math.max(0, TOKENS[j].start - lead);
};
/** End time of the next occurrence of `word`. */
const end = (word: string) => {
  const n = norm(word);
  let j = cursor;
  while (j < TOKENS.length && norm(TOKENS[j].text) !== n) j++;
  if (j >= TOKENS.length) throw new Error(`ep02 timings: anchor "${word}" not found after word ${cursor}`);
  cursor = j + 1;
  return TOKENS[j].end;
};

// shot starts and sub-beats, in script order
const s02 = at('people');
const sweep = at('top', 0.3);
const s03 = at('It');
const stamp1 = at('flawless'), stamp2 = at('rehearsed'), stamp3 = at('zero');
const s05 = at('Inside');
const flip = at('flips');
const polish = at('Over-polishing');
const stops = at('stops');
const starts = at('starts');
const audition = at('audition');
const s06 = at('Watch');
const s07 = at('person');
const s08 = at('Watch');
const nod = at('nods');
const s09 = at('top');
const freeze = at('cold');
const quote = at('Explain');
const s10 = at('Watch');
const follows = at('follows');
const mm = at('millimeter');
const s11 = at('top');
const crack = at('crack');
const walkStart = at('because');
const walkEnd = end('effortless');
const s12 = at('And');
const econ = at('Economists');
const named = at('counter-signaling');
const curve = at('Once');
const zoom = at('small');
const approval = end('approval');
const s13 = approval + 0.15; // the near-silent beat: obsidian before the closer
const line1 = at('Perfection');
const uniform = at('uniform');
const someone = at('someone');
const graded = end('graded');
const line2 = at('people');
const run = at('run');
const longer = at('longer');
const auditioning = end('auditioning');
const voiceEnd = VOICE_END;
const curtain = voiceEnd + 0.7;
const hairline = curtain + 1.7;
const total = hairline + 0.9;

export const OVERRIDES: Partial<Record<string, number>> = {};

export const TIMINGS = {
  // ACT I — the hook & inversion
  s01: {start: 0.0, end: s02},
  s02: {start: s02, end: s03, sweep: Math.max(0.05, sweep - s02), sweepDur: 0.9},
  s03: {start: s03, end: stamp1 - 0.25},
  s04: {start: stamp1 - 0.25, end: s05, stamps: [stamp1, stamp2, stamp3]},
  s05: {start: s05, end: s06, flip, polish, stops, starts, audition},
  // ACT II — the three proofs
  s06: {start: s06, end: s07},
  s07: {start: s07, end: s08},
  s08: {start: s08, end: s09, nod},
  s09: {start: s09, end: s10, freeze, quote},
  s10: {start: s10, end: s11, follows, mm},
  s11: {start: s11, end: s12, crack, walkStart, walkEnd},
  // ACT III — the hero diagram & loop close
  s12: {start: s12, end: s13, econ, named, curve, zoom},
  s13: {start: s13, end: total, line1, uniform, someone, graded, line2, run, longer, auditioning, curtain, hairline},
  pills: [
    {start: s06, end: s08, text: 'I · THE REPLY'},
    {start: s08, end: s10, text: 'II · THE BLIND SPOT'},
    {start: s10, end: s12, text: 'III · THE CRACK'},
  ],
  total,
};

export type ShotKey = 's01' | 's02' | 's03' | 's04' | 's05' | 's06' | 's07' | 's08' | 's09' | 's10' | 's11' | 's12' | 's13';
export const SHOTS: ShotKey[] = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12', 's13'];
