/**
 * Smooth "is talking" signal for the host (Dec 2026).
 * In the rig, `face.talk` drives the mouth (syllables are synthesised inside the face) AND the body: head nod,
 * lean and hand gestures. A value that flips 0↔1 word by word makes the whole body twitch, so `talk` must be a
 * slow speech-presence curve: it rises over ~0.2 s when the voice starts and lets go over ~0.35 s after it stops,
 * and short gaps between words (< ~0.3 s) don't close it.
 *   presence(t) = raised-cosine-weighted share of "voiced" frames in [t − 0.35, t + 0.2]
 * Pure function of t (deterministic): no state between frames.
 */
const FPS = 60;
const BACK = 0.35;
const AHEAD = 0.2;

/** `voiced(frame)` → is there voice on this frame. Returns a smooth 0..1 talk value with the given ceiling. */
export const makeTalk = (voiced: (frame: number) => boolean, ceiling = 0.85) => {
  const n0 = Math.round(BACK * FPS);
  const n1 = Math.round(AHEAD * FPS);
  const w: number[] = [];
  for (let i = -n0; i <= n1; i++) {
    const u = i < 0 ? i / n0 : i / n1; // -1..1
    w.push(0.5 + 0.5 * Math.cos(Math.PI * u));
  }
  const W = w.reduce((a, b) => a + b, 0);
  return (t: number) => {
    const f = Math.round(t * FPS);
    let s = 0;
    for (let i = -n0; i <= n1; i++) if (voiced(f + i)) s += w[i + n0];
    const p = s / W;
    // a short gap reads as speech; a long silence closes the mouth
    const u = Math.min(1, p / 0.55);
    return ceiling * u * u * (3 - 2 * u);
  };
};

/** From a narration loudness envelope (dB per frame at 60 fps), voice above −34 dB. */
export const talkFromEnvelope = (envDb: number[], ceiling = 0.85) => makeTalk((f) => (envDb[f] ?? -90) > -34, ceiling);

/** From phrase windows [start, end] in seconds (for demos without a narration yet). */
export const talkFromPhrases = (phrases: [number, number][], ceiling = 0.85) =>
  makeTalk((f) => phrases.some(([a, b]) => f >= a * FPS && f < b * FPS), ceiling);
