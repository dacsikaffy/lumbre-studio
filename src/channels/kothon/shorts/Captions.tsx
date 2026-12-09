/**
 * Kothon Shorts captions: 1–3 words at a time, synced to the voice, Anton caps, cream with a heavy ink outline and a
 * hard drop shadow; key words in red. They sit at y ≈ 1350, under the faces and clear of the Shorts UI (the bottom
 * ~380 px and the right-hand buttons). Each chunk pops in.
 */
import React from 'react';
import {Easing} from 'remotion';
import {FONT} from '../look';
import type {Word} from './timeline';

export type Chunk = {text: string[]; a: number; b: number};

/** group words into chunks: break after punctuation, at 3 words, or when a chunk gets long */
export const chunkWords = (words: Word[], V: (nt: number) => number): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({text: cur.map((w) => w.text), a: V(cur[0].start), b: V(cur[cur.length - 1].end)});
    cur = [];
  };
  for (const w of words) {
    if (cur.length && (cur.length >= 3 || cur.map((c) => c.text).join(' ').length + w.text.length > 15)) flush();
    cur.push(w);
    if (/[.,!?:;…]["”]?$/.test(w.text)) flush();
  }
  flush();
  // each chunk stays up until the next one starts (or a short tail after its last word)
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    out[i].b = next ? Math.min(next.a, out[i].b + 0.7) : out[i].b + 0.9;
  }
  return out;
};

const RED = '#ff4433';
const clean = (w: string) => w.toUpperCase().replace(/[.,!?:;…"“”]/g, '');

export const Captions: React.FC<{chunks: Chunk[]; t: number; keys: Set<string>; top?: number}> = ({chunks, t, keys, top = 1290}) => {
  const c = chunks.find((x, i) => (i === 0 ? t >= 0 : t >= x.a) && t < x.b);
  if (!c) return null;
  // the first chunk is already up on frame 0 (text on the opening frame), the rest pop in
  const first = c.a <= 0.05;
  const k = first ? 1 : Easing.out(Easing.back(2.2))(Math.min(1, (t - c.a) / 0.12));
  const scale = 0.82 + 0.18 * k;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          fontFamily: FONT.stamp,
          fontSize: 122,
          lineHeight: 1.04,
          letterSpacing: 2,
          textAlign: 'center',
          color: '#fbf3df',
          WebkitTextStroke: '14px #0d0b10',
          paintOrder: 'stroke fill',
          textShadow: '0 10px 0 rgba(0,0,0,0.55)',
          transform: `scale(${scale}) rotate(${(c.a * 7) % 2 > 1 ? -1.2 : 1.2}deg)`,
          opacity: first ? 1 : Math.min(1, (t - c.a) / 0.05),
        }}
      >
        {c.text.map((w, i) => (
          <span key={i} style={{color: keys.has(clean(w).replace(/'S$/, '')) || keys.has(clean(w)) ? RED : undefined}}>
            {clean(w)}
            {i < c.text.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};
