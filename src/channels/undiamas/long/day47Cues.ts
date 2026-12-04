/**
 * Sound cues for «Day 47» (story Short, 62.59 s; global seconds, word-timed from src/data/narration/udm-day47.json).
 * Rules (long/sound.ts): glue = pools only; accents ≤ 3 and ≥ 20 s apart; signatures ONE use each.
 * Audit: node scripts/sfx-audit.mjs src/channels/undiamas/long/day47Cues.ts
 * Restraint on purpose: a quiet, human story. The big moments are the turn (the wall, 31.9) and the twist (52.06).
 */
import {G, M, U, auditCues, resolveCues, type CueIn} from './sound';

export {auditCues};

const RAW: CueIn[] = [
  /* ── day 46, the delete box ── */
  {at: 0.0, s: G('sv-subboom'), vol: 0.26, note: 'frame-0 hit'},
  {at: 0.75, s: '@tick', vol: 0.18, note: 'punch-in cut'},
  {at: 3.79, s: '@swish', vol: 0.2, note: 'delete sheet slides up'},
  {at: 3.9, s: G('el-typing-1'), vol: 0.14, dur: 0.8, note: 'password dots'},
  {at: 5.87, s: '@tick', vol: 0.2, note: 'finger lands on DELETE'},
  {at: 6.4, s: '@whoosh', vol: 0.2, note: 'the grid'},
  {at: 6.5, s: G('contador-1'), vol: 0.13, dur: 0.8, note: '45 rolls'},
  {at: 9.19, s: '@pop', vol: 0.22, note: 'best tile lifts: 200'},
  {at: 10.45, s: '@swish', vol: 0.16, note: 'to the window'},

  /* ── day 1 → the grind ── */
  {at: 12.85, s: '@tick', vol: 0.16, note: 'jump cut, DAY 1'},
  {at: 13.25, s: M('film-cubiertos'), vol: 0.14, dur: 0.6, note: 'mug on the table'},
  {at: 14.05, s: '@tick', vol: 0.15, note: 'jump cut, DAY 9'},
  {at: 15.25, s: '@tick', vol: 0.15, note: 'jump cut, DAY 23'},
  {at: 16.45, s: '@whoosh', vol: 0.18, note: 'the chat'},
  {at: 18.92, s: G('el-typing-2'), vol: 0.12, dur: 1.9, note: 'the question types'},
  {at: 20.8, s: M('el-send-1'), vol: 0.18, note: 'sent'},
  {at: 21.22, s: '@paper', vol: 0.24, note: 'note 1 SHORTER HOOK'},
  {at: 22.26, s: '@paper', vol: 0.22, note: 'note 2 CUT THE INTRO'},
  {at: 23.26, s: '@paper', vol: 0.22, note: 'note 3 FEWER WORDS'},
  {at: 24.86, s: G('riser-3s'), vol: 0.12, dur: 2.4, note: 'the wall floods'},
  {at: 25.5, s: '@pop', vol: 0.12, note: 'notes'},
  {at: 26.2, s: '@pop', vol: 0.13, note: 'notes'},
  {at: 26.8, s: '@pop', vol: 0.14, note: 'notes'},
  {at: 28.59, s: '@thud', vol: 0.2, note: '"never moved": FLAT'},

  /* ── the turn: the wall ── */
  {at: 29.45, s: '@swish', vol: 0.15, note: 'back to day 46'},
  {at: 31.6, s: '@swell', vol: 0.2, endOn: true, note: 'into the wall'},
  {at: 31.95, s: M('film-luz-crece'), vol: 0.22, dur: 2.6, note: 'the wall lights up'},
  {at: 35.63, s: '@tick', vol: 0.16, note: 'closes the box'},
  {at: 36.5, s: G('sv-piano-nota'), vol: 0.16, note: '"posted one more"'},
  {at: 37.55, s: U('switch-tap'), vol: 0.22, note: 'lights out'},

  /* ── the ladder ── */
  {at: 38.45, s: M('dawn-birds'), vol: 0.12, dur: 3.3, note: 'morning'},
  {at: 38.9, s: M('phone-buzz'), vol: 0.2, note: 'phone buzzes'},
  {at: 39.21, s: '@pop', vol: 0.2, note: '380'},
  {at: 41.75, s: '@whoosh', vol: 0.2, note: 'full screen ladder'},
  {at: 42.67, s: G('contador-1'), vol: 0.15, dur: 0.8, note: '6,048 rolls'},
  {at: 43.85, s: '@tick', vol: 0.16, note: 'DAY 48 stamp'},
  {at: 45.45, s: G('el-reveal-1'), vol: 0.22, note: '41,327'},
  {at: 46.6, s: '@swish', vol: 0.18, note: 'comment card'},
  {at: 47.99, s: G('el-typing-1'), vol: 0.1, dur: 1.0, note: 'the comment types'},
  {at: 49.15, s: '@shine', vol: 0.2, note: 'heart'},

  /* ── the twist ── */
  {at: 51.6, s: '@swell', vol: 0.22, endOn: true, note: 'into the match cut'},
  {at: 52.06, s: G('sv-subboom'), vol: 0.2, note: 'match cut: today'},
  {at: 55.27, s: '@thud', vol: 0.2, note: '"day 47"'},
  {at: 59.27, s: '@thud', vol: 0.16, note: '"sure no"'},
  {at: 61.75, s: '@whoosh', vol: 0.16, note: 'back to the night (loop)'},
];

export const CUES = resolveCues(RAW);
/** Deliberate repeats: the frame-0 hit returns once on the twist's match cut; the views counter rolls twice. */
export const ALLOW = {[G('sv-subboom')]: {max: 2, gap: 40}, [G('contador-1')]: {max: 2, gap: 30}};
