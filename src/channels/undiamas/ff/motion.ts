/**
 * FIRST FRAME · Leo's performance from the narration (Dec 2026, "motion v2").
 *
 * Why: in «One second» `face.talk` came straight from the loudness envelope, so it flipped 0 ↔ 0.55–1 between
 * syllables. The rig uses `talk` for the head nod (±3°), the lean and a hand gesture (up to 34° of arm swing),
 * so every dip in the voice made the head and arm jump for a frame, and the mouth flapped on a random 7 Hz
 * rhythm unrelated to the voice. Result: jumpy and stiff.
 *
 * Here every channel is a SMOOTH curve, precomputed once per narration (pure function of time, deterministic):
 *   talk     speech presence (rises ~0.2 s, lets go ~0.35 s, short gaps stay open) → breathing/idle mix
 *   mouth    real lip sync: voice level with a 1-frame look-ahead attack and an exponential release
 *   nod      head beats on stressed syllables: fast − slow band of the voice level (Gaussian filters)
 *   gesture  hand: low phrase energy + authored accents (anticipation → hit on the word → settle)
 * The rig receives them through the optional `gesture`, `nod` and `face.mouth` props (other channels unchanged).
 */
import {talkFromEnvelope} from '../../../host/talk';

const FPS = 60;

export type Perf = {talk: number; mouth: number; gesture: number; nod: number};

const gaussian = (src: Float32Array, sigmaFrames: number) => {
  const r = Math.ceil(sigmaFrames * 3);
  const w: number[] = [];
  for (let i = -r; i <= r; i++) w.push(Math.exp(-(i * i) / (2 * sigmaFrames * sigmaFrames)));
  const out = new Float32Array(src.length);
  for (let f = 0; f < src.length; f++) {
    let s = 0;
    let ws = 0;
    for (let i = -r; i <= r; i++) {
      const j = f + i;
      if (j < 0 || j >= src.length) continue;
      s += src[j] * w[i + r];
      ws += w[i + r];
    }
    out[f] = ws ? s / ws : 0;
  }
  return out;
};

const smooth01 = (x: number) => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/**
 * An accent = a word Leo hits with his hand (and a deeper nod).
 * Shape: small wind-up 0.32 s before (hand drops a little), up to full on the word, holds ~0.25 s, settles over 0.7 s.
 */
const accentShape = (dt: number) => {
  if (dt < -0.32 || dt > 1.0) return 0;
  if (dt < -0.16) return -0.12 * smooth01((dt + 0.32) / 0.16); // anticipation
  if (dt < 0.04) return -0.12 + 1.12 * smooth01((dt + 0.16) / 0.2);
  if (dt < 0.3) return 1;
  return 1 - smooth01((dt - 0.3) / 0.7);
};

export const makePerformance = (envDb: number[], accents: number[] = []) => {
  const n = envDb.length;
  // voice level 0..1 (−42 dB → 0, −18 dB → 1)
  const level = new Float32Array(n);
  for (let f = 0; f < n; f++) level[f] = Math.max(0, Math.min(1, ((envDb[f] ?? -90) + 42) / 24));

  // lip sync: attack with 1-frame look-ahead (mouths open just before the sound), release ≈ 0.07 s
  const mouth = new Float32Array(n);
  for (let f = 0; f < n; f++) {
    let m = 0;
    for (let k = 0; k <= 6; k++) m = Math.max(m, (level[f - k] ?? 0) * Math.pow(0.7, k));
    m = Math.max(m, 0.75 * (level[f + 1] ?? 0));
    mouth[f] = m;
  }
  const mouthS = gaussian(mouth, 0.9); // removes single-frame shimmer, keeps syllables

  // stresses: fast band minus slow band → positive on syllable onsets, negative in the valleys
  const fast = gaussian(level, 0.07 * FPS);
  const slow = gaussian(level, 0.28 * FPS);
  const phrase = gaussian(level, 0.45 * FPS); // phrase energy (for the resting hand height)

  const talk = talkFromEnvelope(envDb, 0.85);
  const acc = [...accents].sort((a, b) => a - b);
  const accentAt = (t: number) => {
    let a = 0;
    for (const x of acc) {
      if (x - t > 0.4) break;
      a = Math.max(a, accentShape(t - x));
    }
    return a;
  };

  return (t: number): Perf => {
    const f = Math.max(0, Math.min(n - 1, Math.round(t * FPS)));
    const tk = talk(t);
    const a = accentAt(t);
    const band = (fast[f] - slow[f]) * 2.4;
    return {
      talk: tk,
      mouth: Math.min(1, mouthS[f] * 1.05),
      nod: Math.max(-0.7, Math.min(0.9, band + 0.45 * Math.max(0, a))),
      gesture: Math.max(0, Math.min(1, 0.12 * tk + 0.3 * phrase[f] + 0.7 * a)),
    };
  };
};
