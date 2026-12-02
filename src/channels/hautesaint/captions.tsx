/**
 * HauteSaint captions (character videos): short phrases on hard-edged cut-paper labels, words typed
 * on with the voice, one emphasised word per phrase at most (italic + brass hairline).
 *
 * Input: word timings from `npm run narration` (src/data/narration/<id>.json → words[{text, start, end}]),
 * analysed on the tightened narration. Emphasis comes from the script (`*word*`) via `emphasize`.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PlayfairDisplay';
import {easeInOut, easeOut} from './characters/motion';
import {HS} from './style';

export const {fontFamily: PLAYFAIR} = loadFont('normal', {weights: ['500', '600', '700'], subsets: ['latin']});
loadFont('italic', {weights: ['500', '600'], subsets: ['latin']});

export type CapWord = {text: string; start: number; end: number; emph?: boolean};
export type Chunk = {words: CapWord[]; start: number; end: number};

export interface CaptionOpts {
  /** Max characters per phrase (two lines at most on the label). */
  maxChars?: number;
  maxWords?: number;
  /** A pause longer than this (s) always starts a new phrase. */
  gap?: number;
  /** Number of opening words shown complete on frame 0 (the hook). */
  hook?: number;
  /** Show the hook as a bold editorial headline with this text (e.g. 'OLD MONEY READS YOU IN 10 SECONDS') instead of the spoken words. */
  headline?: string;
}

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9$£€%.'’-]/g, '').replace(/[.]+$/, '');

/** Mark emphasis on words that match the script's `*starred*` words (in order of appearance). */
export const emphasize = (words: CapWord[], script: string): CapWord[] => {
  const keys = [...script.matchAll(/\*([^*]+)\*/g)].flatMap((m) => m[1].split(/\s+/).map(clean));
  let k = 0;
  return words.map((w) => {
    if (k < keys.length && clean(w.text) === keys[k]) {
      k++;
      return {...w, emph: true};
    }
    return w;
  });
};

/** Group words into short phrases: punctuation, pauses and length decide the breaks. */
export const chunkWords = (words: CapWord[], o: CaptionOpts = {}): Chunk[] => {
  // the hook: the opening words form one phrase, fully lit from frame 0
  if (o.hook && o.hook > 0 && words.length > o.hook) {
    const head = words.slice(0, o.hook);
    return [{words: head, start: 0, end: head[head.length - 1].end}, ...chunkWords(words.slice(o.hook), {...o, hook: 0})];
  }
  const maxChars = o.maxChars ?? 24, maxWords = o.maxWords ?? 5, gap = o.gap ?? 0.3;
  const out: Chunk[] = [];
  let cur: CapWord[] = [];
  const flush = () => {
    if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    const len = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    // never orphan a sentence's last word: it may stretch the phrase by about a third
    const ends = /[.?!…,;:—]["”’]?$/.test(w.text);
    const over = len > maxChars && !(ends && len <= maxChars * 1.35);
    // a figure stays with its unit: "$4.2 billion", "38 percent"
    const glue = cur.length > 0 && /^[$£€]?[\d.,]+$/.test(cur[cur.length - 1].text) && /^(thousand|million|billion|trillion|percent|per|times|years?)\b/i.test(w.text);
    if (cur.length && !glue && (over || cur.length >= maxWords + (ends ? 1 : 0))) flush();
    cur.push(w);
    const next = words[i + 1];
    const strong = /[.?!…]["”’]?$/.test(w.text);
    const soft = /[,;:—–]["”’]?$/.test(w.text) && cur.length >= 2;
    const pause = next ? next.start - w.end > gap : true;
    if (strong || soft || pause) flush();
  });
  flush();
  // merge fragments: a one- or two-word phrase joins its neighbour (up to two label lines) when no sentence
  // ends between them and the pause is under a second ("Since | 2016, Chanel's" → "Since 2016, Chanel's")
  const chars = (c: Chunk) => c.words.reduce((n, w) => n + w.text.length + 1, -1);
  for (let i = 0; i < out.length - 1; ) {
    const a = out[i], b = out[i + 1];
    const endsSentence = /[.?!…]["”’]?$/.test(a.words[a.words.length - 1].text);
    const small = a.words.length <= 2 || b.words.length <= 2;
    if (!endsSentence && small && b.start - a.end < 1.0 && chars(a) + 1 + chars(b) <= maxChars * 1.7) {
      out.splice(i, 2, {words: [...a.words, ...b.words], start: a.start, end: b.end});
    } else i++;
  }
  // rebalance: a phrase cut mid-sentence hands its last word on when the next phrase is very short
  // ("to clients with the / right history." → "to clients with / the right history.")
  for (let i = 0; i < out.length - 1; i++) {
    const a = out[i], b = out[i + 1];
    const cut = !/[.?!…,;:—–]["”’]?$/.test(a.words[a.words.length - 1].text);
    const n = a.words.length;
    const unit = n >= 2 && /^[$£€]?[\d.,]+$/.test(a.words[n - 2].text) && /^(thousand|million|billion|trillion|percent|per|times|years?)\b/i.test(a.words[n - 1].text);
    const last = a.words[n - 1].text, first = b.words[0].text;
    // never end a phrase on a weak word, never split a name ("called / Thorstein Veblen")
    const weak = /^(a|an|the|of|to|in|on|by|for|and|or|but|called|with|from|that|its|their|his|her|is|was)$/i.test(last.replace(/[^a-z]/gi, ''));
    const name = /^[A-Z]/.test(last) && /^[A-Z]/.test(first) && n > 1 && !/[.?!:;,—]$/.test(last);
    if (cut && !unit && n >= 2 && (weak || name) && b.start - a.end < 0.6) {
      const w = a.words.pop() as CapWord;
      b.words.unshift(w);
      a.end = a.words[a.words.length - 1].end;
      b.start = w.start;
      continue;
    }
    if (cut && !unit && n >= 4 && b.words.length <= 2 && b.start - a.end < (o.gap ?? 0.3)) {
      const w = a.words.pop() as CapWord;
      b.words.unshift(w);
      a.end = a.words[a.words.length - 1].end;
      b.start = w.start;
    }
  }
  return out;
};

export interface CaptionStyle {
  /** Top of the caption block (px). Default: the negative space above the figures, below the platforms' top bar. */
  y?: number;
  /** ink = obsidian label, cream type (default); paper = cream label, obsidian type (for dark scenes). */
  plate?: 'ink' | 'paper';
  size?: number;
}

/** Captions overlay for a whole narration. `offset` shifts the timings (s) if the voice starts later. */
export const Captions: React.FC<{words: CapWord[]; opts?: CaptionOpts; style?: CaptionStyle | ((t: number) => CaptionStyle); offset?: number}> = ({words, opts, style, offset = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps - offset;
  const chunks = React.useMemo(() => chunkWords(words, opts), [words, opts]);
  const i = chunks.findIndex((c, k) => t >= c.start - 0.1 && t < (chunks[k + 1] ? Math.min(chunks[k + 1].start - 0.1, c.end + 1.4) : c.end + 0.9));
  if (i < 0) return null;
  const c = chunks[i];
  if (i === 0 && opts?.headline && (opts.hook ?? 0) > 0) return <Headline text={opts.headline} until={c.end + 0.25} t={t} />;
  // a phrase keeps the placement it started with, even if the shot changes under it
  const st = typeof style === 'function' ? style(c.start) : style ?? {};
  const ink = (st.plate ?? 'ink') === 'ink';
  const size = st.size ?? 64;
  const nextStart = chunks[i + 1] ? Math.min(chunks[i + 1].start - 0.1, c.end + 1.4) : c.end + 0.9;
  // label wipes in from the left (cut-paper), fades out quickly
  const isHook = (opts?.hook ?? 0) > 0 && i === 0;
  const wipe = isHook ? 1 : easeOut((t - (c.start - 0.1)) / 0.16);
  const out = 1 - easeInOut((t - (nextStart - 0.1)) / 0.1);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: st.y ?? 330, left: 96, right: 120, textAlign: 'center', opacity: out, clipPath: `inset(-20% ${(1 - wipe) * 100}% -20% -2%)`}}>
        <span
          style={{
            fontFamily: PLAYFAIR,
            fontWeight: 500,
            fontSize: size,
            lineHeight: 1.5,
            letterSpacing: '0.005em',
            fontVariantNumeric: 'lining-nums',
            fontFeatureSettings: '"lnum" 1, "kern" 1',
            color: ink ? HS.cream : HS.obsidian,
            background: ink ? HS.obsidian : HS.cream,
            padding: '0.1em 0.36em 0.14em',
            boxDecorationBreak: 'clone',
            WebkitBoxDecorationBreak: 'clone',
          }}
        >
          {c.words.map((w, k) => {
            // unspoken words wait on the label at low opacity, then come up with the voice
            const a = isHook ? 1 : 0.3 + 0.7 * easeOut((t - (w.start - 0.04)) / 0.16);
            const u = easeOut((t - w.start) / Math.max(0.2, w.end - w.start));
            return (
              <React.Fragment key={k}>
                <span style={{display: 'inline-block', position: 'relative', opacity: a, transform: `translateY(${((1 - a) / 0.7) * 0.08}em)`, fontStyle: w.emph ? 'italic' : 'normal', fontWeight: w.emph ? 600 : 500}}>
                  {w.text}
                  {w.emph ? <span style={{position: 'absolute', left: '0.04em', right: '0.04em', bottom: '0.06em', height: 3, background: HS.brass, transformOrigin: 'left', transform: `scaleX(${u})`}} /> : null}
                </span>
                {k < c.words.length - 1 ? ' ' : null}
              </React.Fragment>
            );
          })}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * The hook headline (Episode rules §1): large, bold, high-contrast, fully visible on frame 0 and readable in
 * half a second. Wide ink labels, cream Playfair Bold in capitals, a brass rule under. Leaves on a quick cut-fade.
 */
export const Headline: React.FC<{text: string; until: number; t: number; y?: number}> = ({text, until, t, y = 250}) => {
  const out = 1 - easeInOut((t - until) / 0.12);
  if (out <= 0) return null;
  // break into two balanced lines
  const ws = text.split(/\s+/);
  let best = 1, diff = Infinity;
  for (let k = 1; k < ws.length; k++) {
    const d = Math.abs(ws.slice(0, k).join(' ').length - ws.slice(k).join(' ').length);
    if (d < diff) (diff = d), (best = k);
  }
  const lines = [ws.slice(0, best).join(' '), ws.slice(best).join(' ')];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', opacity: out}}>
        {lines.map((l, k) => (
          <div key={k} style={{marginBottom: 10}}>
            <span
              style={{
                fontFamily: PLAYFAIR,
                fontWeight: 600,
                fontSize: 84,
                lineHeight: 1.18,
                letterSpacing: '0.015em',
                fontVariantNumeric: 'lining-nums',
                fontFeatureSettings: '"lnum" 1, "kern" 1',
                color: HS.cream,
                background: HS.obsidian,
                padding: '0.04em 0.32em 0.1em',
              }}
            >
              {l}
            </span>
          </div>
        ))}
        <div style={{margin: '18px auto 0', width: 150, height: 4, background: HS.brass}} />
      </div>
    </AbsoluteFill>
  );
};

/**
 * Preview helper only (no narration yet): evenly paced word timings for a line of text,
 * `*starred*` words emphasised. Real videos use Whisper timings from the tightened narration.
 */
export const previewWords = (text: string, start: number, wps = 2.7): CapWord[] => {
  const toks = text.split(/\s+/).filter(Boolean);
  let t = start;
  return toks.map((raw) => {
    const emph = /^\*.*\*[.,;:?!—]*$/.test(raw);
    const txt = raw.replace(/\*/g, '');
    const d = Math.max(0.22, txt.length * 0.055);
    const w = {text: txt, start: t, end: t + d, emph};
    t += 1 / wps + (/[.?!]$/.test(txt) ? 0.42 : /[,;:—]$/.test(txt) ? 0.18 : 0);
    return w;
  });
};
