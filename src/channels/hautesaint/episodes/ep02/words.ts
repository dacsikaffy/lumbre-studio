/**
 * The word timings the episode is cut to: Bradford's approved read (Dec 2026), tightened to
 * public/hautesaint/counter-signaling.mp3 and Whisper-aligned to the script by
 * `npm run hs:prep -- counter-signaling <file> --script guiones/hautesaint/counter-signaling.txt --no-scaffold`.
 * Re-run that after any new read; every shot re-syncs from these words.
 */
import type {CapWord} from '../../captions';
import narration from '../../../../data/narration/hs-counter-signaling.json';

export const WORDS: CapWord[] = narration.words;
export const VOICE_END: number = narration.durationSec;
