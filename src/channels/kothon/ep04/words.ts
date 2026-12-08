/**
 * FILE 004 word timings (public/kothon/ep04.mp3, tightened) and a phrase finder, like ep01's cues: `'five other files
 * on this ^wall'` gives the start of "wall". Finders search forward from the last match, so a list of phrases in script
 * order resolves even where a phrase repeats.
 */
import narration from '../../../data/narration/kothon-ep04.json';

export type Word = {text: string; start: number; end: number};
export const WORDS = (narration as {words: Word[]}).words;
export const NARR_END = WORDS[WORDS.length - 1].end;
const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '');

/** A forward-searching finder: returns the start time (s) of the ^anchor word (default: the first word). */
export const finder = (from = 0) => {
  let pos = WORDS.findIndex((w) => w.start >= from);
  return (phrase: string, edge: 'start' | 'end' = 'start'): number => {
    const raw = phrase.split(/\s+/).filter(Boolean);
    const anchor = Math.max(0, raw.findIndex((w) => w.startsWith('^')));
    const toks = raw.map((w) => norm(w.replace(/^\^/, '')));
    for (let i = pos; i < WORDS.length; i++) {
      if (toks.every((tk, j) => norm(WORDS[i + j]?.text ?? '') === tk)) {
        pos = i;
        return WORDS[i + anchor][edge];
      }
    }
    throw new Error(`kothon ep04: "${phrase}" not found after word ${pos} ("${WORDS[pos]?.text}")`);
  };
};
