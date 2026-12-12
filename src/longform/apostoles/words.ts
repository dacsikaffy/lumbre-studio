/**
 * «Así murieron los 12 apóstoles»: word timings (public/longform/apostoles/narration.mp3, tightened) and a phrase finder,
 * like Kothon FILE 004's, but Spanish-safe: accents and ñ are folded (NFD) before comparing, so 'murio' finds «murió».
 * `'los hijos del ^trueno'` gives the start of «trueno». The finder searches forward from its last match, so a list of
 * phrases in narration order resolves even where a phrase repeats. Write numbers as Whisper wrote them ('30', '44').
 */
import narration from '../../data/narration/largo-apostoles.json';

export type Word = {text: string; start: number; end: number};
export const WORDS = (narration as {words: Word[]}).words;
export const NARR_END = WORDS[WORDS.length - 1].end;
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
const NW = WORDS.map((w) => norm(w.text));

export const finder = (from = 0) => {
  let pos = WORDS.findIndex((w) => w.start >= from);
  return (phrase: string, edge: 'start' | 'end' = 'start'): number => {
    const raw = phrase.split(/\s+/).filter(Boolean);
    const anchor = Math.max(0, raw.findIndex((w) => w.startsWith('^')));
    const toks = raw.map((w) => norm(w.replace(/^\^/, '')));
    for (let i = pos; i < WORDS.length; i++) {
      if (toks.every((tk, j) => NW[i + j] === tk)) {
        pos = i;
        return WORDS[i + anchor][edge];
      }
    }
    throw new Error(`apostoles: "${phrase}" not found after word ${pos} ("${WORDS[pos]?.text}")`);
  };
};
