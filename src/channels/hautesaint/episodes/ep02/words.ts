/**
 * The word timings the episode is cut to.
 * - Until the full narration exists: evenly paced placeholder timings at Bradford's measured pace (~3.0 words/s,
 *   from the first 8 s he recorded).
 * - Once it exists: `npm run hs:prep -- counter-signaling <file> --script guiones/hautesaint/counter-signaling.txt`,
 *   then swap the export below for the Whisper-aligned words:
 *     import narration from '../../../../data/narration/hs-counter-signaling.json';
 *     export const WORDS = narration.words; export const VOICE_END = narration.durationSec;
 */
import {previewWords, type CapWord} from '../../captions';
import {SCRIPT} from './script';

export const WORDS: CapWord[] = previewWords(SCRIPT.replace(/\s+/g, ' ').trim(), 0.03, 3.0);
export const VOICE_END = WORDS[WORDS.length - 1].end + 0.1;
