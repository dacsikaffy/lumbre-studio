/**
 * FIRST FRAME long-form kit (16:9, 1920×1080). Same tokens as the Shorts (graphite, lime = what works,
 * coral = what lost viewers, gold only on Leo; Inter Tight + JetBrains Mono), laid out for a wide frame:
 *   · the FRAME counter top-left, chapter chip under it, OPEN LOOPS top-right
 *   · captions as a clean lower line (one phrase at a time, keywords in lime), not 1–3 word bursts
 *   · graphic beats sit on a LIVE defocused studio (the camera keeps drifting), never on a flat slide
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, MONO, SANS, clamp01, eBack, eOut, eOutExpo, k, life} from '../ff/kit';
import {LeoStage} from '../ff/Shots';
import {CamPath, E} from '../../../world3d/camera';
import type {Word} from '../ff/Captions';

export const W = 1920;
export const H = 1080;

/** Live backdrop for graphic beats: the empty studio, deep focus blur, camera drifting; `dim` darkens it. */
export const Backdrop: React.FC<{dur: number; seed?: number; dim?: number; variant?: 'night' | 'dawn'}> = ({dur, seed = 0, dim = 0.58, variant = 'night'}) => {
  const a = (seed * 37) % 360;
  const ox = Math.cos((a * Math.PI) / 180) * 0.4;
  const path = new CamPath({pos: [1.1 + ox, 1.45, 1.9], target: [-0.4, 1.35, -2.4], fov: 50, focus: 0.5, aperture: 20}, 0).move(Math.max(0.5, dur), {pos: [0.7 + ox, 1.52, 1.6], target: [-0.9, 1.3, -2.4], fov: 46}, E.inOut);
  return (
    <>
      <LeoStage offset={0} path={path} variant={variant} bloom cast={() => []} />
      <div style={{position: 'absolute', inset: 0, background: `rgba(10,11,14,${dim})`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.045}}>
        {Array.from({length: 22}, (_, i) => (
          <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={H} stroke="#fff" strokeWidth={1} />
        ))}
        {Array.from({length: 13}, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 90} x2={W} y2={i * 90} stroke="#fff" strokeWidth={1} />
        ))}
      </svg>
    </>
  );
};

/** Brand device: the frame counter (real frame numbers of this video). */
export const FrameCounter16: React.FC<{frame: number; hidden?: boolean}> = ({frame, hidden}) => (
  <div style={{position: 'absolute', left: 64, top: 52, fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.text, opacity: hidden ? 0 : 0.7, display: 'flex', gap: 10, alignItems: 'center'}}>
    <span style={{width: 12, height: 12, borderRadius: 6, background: C.lime, boxShadow: `0 0 12px ${C.lime}`}} />
    FRAME {String(frame + 1).padStart(5, '0')}
  </div>
);

/** Chapter: a big title that types itself top-left for ~2 s, then shrinks into a chip that stays for the chapter. */
export const Chapter16: React.FC<{t: number; a: number; b: number; n: string; label: string}> = ({t, a, b, n, label}) => {
  const o = life(t, a, b, 0.25, 0.3);
  if (o <= 0) return null;
  const big = 1 - eOut(k(t, a + 1.9, a + 2.4));
  const wipe = eOutExpo(k(t, a + 0.1, a + 0.7));
  const s = 0.5 + 0.5 * big;
  return (
    <div style={{position: 'absolute', left: 64, top: 96, opacity: o, transformOrigin: 'left top', transform: `scale(${s})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.bg, background: C.lime, padding: '6px 16px', borderRadius: 10, transform: `scale(${eBack(k(t, a, a + 0.35))})`}}>{n}</span>
        <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 64, letterSpacing: -1, color: C.text, clipPath: `inset(0 ${100 - 100 * wipe}% 0 0)`, textShadow: '0 6px 30px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>{label}</span>
      </div>
    </div>
  );
};

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%-]/g, '');

/** Phrases of up to `max` words; break on punctuation or a gap. */
export const phrases = (words: Word[], max = 7, gap = 0.4) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const prev = cur[cur.length - 1];
    if (cur.length && (cur.length >= max || w.start - prev.end > gap || /[.,?!:]$/.test(prev.text.trim()))) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) out.push(cur);
  return out;
};

/** Lower-line captions: one phrase, words light up as spoken, keywords lime. */
export const Captions16: React.FC<{t: number; words: Word[]; keywords: string[]; hide?: [number, number][]; y?: (t: number) => number; side?: (t: number) => number}> = ({t, words, keywords, hide = [], y = () => 968, side = () => 0}) => {
  const chunks = React.useMemo(() => phrases(words), [words]);
  const keys = React.useMemo(() => new Set(keywords.map(norm)), [keywords]);
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  const idx = chunks.findIndex((c, i) => t >= c[0].start - 0.05 && t < Math.min((chunks[i + 1]?.[0].start ?? 1e9) - 0.05, c[c.length - 1].end + 0.7));
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const pop = eOut(clamp01((t - chunk[0].start + 0.05) / 0.18));
  const x = side(t);
  return (
    <div style={{position: 'absolute', left: 160 + x, right: 160 - x, top: y(t), transform: `translateY(${-50 + 8 * (1 - pop)}%)`, opacity: pop, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 16px', fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.1, letterSpacing: -0.5, textAlign: 'center'}}>
      {chunk.map((w, i) => {
        const on = t >= w.start - 0.05;
        const kw = keys.has(norm(w.text));
        return (
          <span key={i} style={{color: kw ? C.lime : C.text, opacity: on ? 1 : 0.32, textShadow: '0 3px 14px rgba(0,0,0,0.85), 0 1px 2px rgba(0,0,0,0.9)'}}>
            {w.text.trim().replace(/[,.]$/, '')}
          </span>
        );
      })}
    </div>
  );
};

/** Soft floor under the captions on 3D shots. */
export const CaptionFloor: React.FC = () => <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.62))'}} />;

/** Slow push on a graphic beat (rule: the image never sits still > 2 s). */
export const Push: React.FC<{t: number; a: number; b: number; amt?: number; x?: number; children: React.ReactNode}> = ({t, a, b, amt = 0.06, x = 0, children}) => {
  const u = clamp01((t - a) / (b - a));
  const e = u * u * (3 - 2 * u);
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + amt * e}) translateX(${x * e}px)`}}>{children}</div>;
};

/** The current frame in seconds (helper for beats that don't get `t`). */
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
