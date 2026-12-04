/**
 * FIRST FRAME captions: 1–3 words at a time, revealed word by word with the voice.
 * Inter Tight 900, white with a soft dark shadow (no heavy outline), keywords in lime.
 * Effective cap height ≈ 64 px (aesthetic rule Q11: ≥ 56 px). Hidden where the graphic already shows the words.
 */
import React from 'react';
import {C, SANS, clamp01, eBack} from './kit';
import {CAP_BOX, captionLines, safeCaptionY} from './safe';

export interface Word {
  text: string;
  start: number;
  end: number;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%-]/g, '');

export const buildChunks = (words: Word[], maxWords = 3, maxGap = 0.32) => {
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const prev = cur[cur.length - 1];
    const breakBefore = cur.length >= maxWords || (prev && (w.start - prev.end > maxGap || /[.,?!:]$/.test(prev.text.trim())));
    if (breakBefore && cur.length) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) chunks.push(cur);
  return chunks;
};

export const Captions: React.FC<{
  t: number;
  words: Word[];
  keywords: string[];
  hide?: [number, number][];
  /** Vertical centre of the caption line (px) at time t. */
  y?: (t: number) => number;
  /** Keyword colour (default: First Frame lime). */
  accent?: string;
  /** Font family (default: Inter Tight). */
  font?: string;
  /**
   * Keep the block inside the platform safe zone (default, Dec 2026; `ff/safe.ts`): the centre is clamped so no line
   * falls under the title row or the top bar, and the box stops short of the right-side buttons. The videos published
   * before the guard pass `safe={false}` so a re-render matches what went out.
   */
  safe?: boolean;
}> = ({t, words, keywords, hide = [], y = () => 1430, accent = C.lime, font = SANS, safe = true}) => {
  const chunks = React.useMemo(() => buildChunks(words), [words]);
  const keys = React.useMemo(() => new Set(keywords.map(norm)), [keywords]);
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  const idx = chunks.findIndex((c, i) => t >= c[0].start - 0.04 && t < (chunks[i + 1]?.[0].start ?? c[c.length - 1].end + 0.6) - 0.04);
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const since = t - chunk[0].start;
  const pop = eBack(clamp01((since + 0.04) / 0.16));
  const labels = chunk.map((w) => w.text.trim().replace(/[,.]$/, ''));
  const cy = safe ? safeCaptionY(y(t), captionLines(labels)) : y(t);
  return (
    <div data-ff-caption="" style={{position: 'absolute', left: safe ? CAP_BOX.left : 60, right: safe ? CAP_BOX.right : 60, top: cy, transform: `translateY(-50%) scale(${0.92 + 0.08 * pop})`, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', fontFamily: font, fontWeight: 900, fontSize: 88, lineHeight: 1.05, letterSpacing: -1.5, textAlign: 'center'}}>
      {chunk.map((w, i) => {
        const on = t >= w.start - 0.04;
        const kw = keys.has(norm(w.text));
        return (
          <span
            key={i}
            style={{
              color: kw ? accent : C.text,
              opacity: on ? 1 : 0.0,
              transform: `translateY(${on ? 0 : 12}px)`,
              textShadow: '0 4px 18px rgba(0,0,0,0.75), 0 2px 3px rgba(0,0,0,0.9)',
            }}
          >
            {labels[i]}
          </span>
        );
      })}
    </div>
  );
};
