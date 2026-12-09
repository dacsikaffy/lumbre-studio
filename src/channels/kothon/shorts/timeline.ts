/**
 * Kothon Shorts: narration word timings → one video timeline. Anchors are named words found in order (`'hired a
 * ^Nazi'`, `^` = the word; each search starts after the previous anchor). Beats put a moment of silence back before an
 * anchor, in the middle of the gap before its word, like FILE 004's anchors.ts.
 * Works on estimated timings (scripts/kothon-short-estimate.mjs) until Whisper's replace them.
 */
export type Word = {text: string; start: number; end: number};

const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '');

export const makeTimeline = (words: Word[], list: [string, string][], beats: [string, number][] = []) => {
  const N: Record<string, number> = {};
  const idx: Record<string, number> = {};
  let pos = 0;
  for (const [key, phrase] of list) {
    const raw = phrase.split(/\s+/).filter(Boolean);
    const anchor = Math.max(0, raw.findIndex((w) => w.startsWith('^')));
    const toks = raw.map((w) => norm(w.replace(/^\^/, '')));
    let found = -1;
    for (let i = pos; i < words.length && found < 0; i++) if (toks.every((tk, j) => norm(words[i + j]?.text ?? '') === tk)) found = i;
    if (found < 0) throw new Error(`short: "${phrase}" (${key}) not found after word ${pos} ("${words[pos]?.text}")`);
    pos = found;
    idx[key] = found + anchor;
    N[key] = words[found + anchor].start;
  }
  const pauses = beats
    .map(([k, d]) => {
      const i = idx[k];
      if (i === undefined) throw new Error(`short: beat on unknown anchor ${k}`);
      const gap = i > 0 ? words[i].start - words[i - 1].end : 0;
      return {nt: words[i].start - Math.max(0, gap) / 2, d};
    })
    .sort((a, b) => a.nt - b.nt);
  /** video seconds of a narration time */
  const V = (nt: number) => nt + pauses.reduce((a, p) => (p.nt <= nt ? a + p.d : a), 0);
  /** video seconds of an anchor word, plus an offset in video seconds */
  const A = (k: string, off = 0) => {
    if (!(k in N)) throw new Error(`short: no anchor ${k}`);
    return +(V(N[k]) + off).toFixed(3);
  };
  const end = V(words[words.length - 1].end);
  return {N, V, A, pauses, end};
};
