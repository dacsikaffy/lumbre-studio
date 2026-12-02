/**
 * HS-PricedToRefuse: "That price isn't for you. That's the point."
 * Narration: public/hautesaint/priced-to-refuse.mp3 (the user's read, tightened: 64.78 s).
 * The edit comes from the word-anchored beats in ./priced-to-refuse.beats.tsx, timed by Whisper.
 */
import narration from '../../../data/narration/hs-priced-to-refuse.json';
import {shotsFromBeats, type HSVideoData} from '../video';
import {BEATS} from './priced-to-refuse.beats';
import {SCRIPT} from './priced-to-refuse.script';

const TAIL = 2.2; // 0.5 s held on the bookend, then the HAUTESAINT signature
const FRAMES = Math.ceil((narration.durationSec + TAIL) * 60);

export const VIDEO: HSVideoData = {
  id: 'PricedToRefuse',
  slug: 'priced-to-refuse',
  audio: 'hautesaint/priced-to-refuse.mp3',
  narration,
  script: SCRIPT,
  hook: 8,
  tailSec: TAIL,
  signature: true,
  shots: shotsFromBeats(narration.words, BEATS, FRAMES),
};
