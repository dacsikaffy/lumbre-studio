/**
 * HauteSaint Episode #2 "Counter-Signaling": every shot boundary and sub-beat, in SECONDS.
 * Snap these to the final narration (ElevenLabs file) without touching any animation math:
 * every shot animates from its own local clock, and sub-beats are read from here.
 *
 * FPS can be 30 (spec) or 60: all motion is written in seconds.
 */
export const FPS = 30;

/** Narration file under public/ (null until it exists: the cut plays silent). */
export const AUDIO_SRC: string | null = null;

/** Debug overlay: TikTok / Reels / Shorts UI clearance (safe area y 240–1380, x 80–920). */
export const SHOW_SAFE_ZONES = false;
export const SAFE = {x0: 80, x1: 920, y0: 240, y1: 1380};

export const TIMINGS = {
  // ACT I — the hook & inversion
  s01: {start: 0.0, end: 4.5}, // split contrast: "Trying to look impressive… still in the middle."
  s02: {start: 4.5, end: 8.0, sweep: 0.15, sweepDur: 1.1}, // hairline sweeps left: "The people at the very top rarely look polished."
  s03: {start: 8.0, end: 13.0}, // corridor entrance: "It makes sense why ambitious people miss this. Everything that got you into the room—"
  s04: {start: 13.0, end: 17.5, stamps: [13.35, 14.6, 15.9]}, // "flawless preparation" · "rehearsed answers" · "zero mistakes"
  s05: {start: 17.5, end: 25.0, flip: 19.4, audition: 23.3}, // "…that same effort flips." · "…reading as an audition."

  // ACT II — the three proofs
  s06: {start: 25.0, end: 30.0}, // I · the cluttered reply
  s07: {start: 30.0, end: 34.5}, // I · four words
  s08: {start: 34.5, end: 39.5, nod: 37.2}, // II · the bluff (the synchronized nod)
  s09: {start: 39.5, end: 44.5, freeze: 40.5, quote: 41.6}, // II · "stops the room cold" · "Explain that to me…"
  s10: {start: 44.5, end: 49.5}, // III · the rigid grid
  s11: {start: 49.5, end: 54.5, crack: 50.0, walkStart: 50.6, walkEnd: 53.2}, // III · the deliberate crack

  // ACT III — the hero diagram & loop close
  s12: {start: 54.5, end: 67.0, curve: 58.5, zoom: 62.5}, // counter-signaling blueprint (3 sub-beats)
  s13: {start: 67.0, end: 80.0, line1: 67.6, line2: 72.0, curtain: 77.5, hairline: 79.2}, // silence · two lines · HS sign-off · loop

  // pills (rule headers), held across their proof shots
  pills: [
    {start: 25.0, end: 34.5, text: 'I · THE REPLY'},
    {start: 34.5, end: 44.5, text: 'II · THE BLIND SPOT'},
    {start: 44.5, end: 54.5, text: 'III · THE CRACK'},
  ],

  total: 80.0,
} as const;

export type ShotKey = 's01' | 's02' | 's03' | 's04' | 's05' | 's06' | 's07' | 's08' | 's09' | 's10' | 's11' | 's12' | 's13';
export const SHOTS: ShotKey[] = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12', 's13'];
