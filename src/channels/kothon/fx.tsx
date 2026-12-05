/**
 * Kothon Files finishing layer: place/date supers, chapter light leaks, practical-light glows.
 * Drawn over the picture (inside FilmLayer, so the same grain sits on top).
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {C, FONT} from './look';

/** Typed lower-left super: an oxblood tick, then the text typed in, a rule drawing under it; holds, then fades. */
export const Super: React.FC<{text: string; dur?: number}> = ({text, dur = 110}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((f - 4) * 1.4)));
  const rule = interpolate(f, [0, 16], [0, 1], {easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp'});
  const o = interpolate(f, [0, 3, dur - 14, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cursor = f < 4 + text.length / 1.4 + 10 && Math.floor(f / 6) % 2 === 0;
  return (
    <AbsoluteFill style={{opacity: o, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: 1100, height: 260, background: 'linear-gradient(20deg, rgba(4,5,10,0.55) 0%, rgba(4,5,10,0.25) 45%, rgba(4,5,10,0) 75%)'}} />
      <div style={{position: 'absolute', left: 96, top: 908, display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{width: 16, height: 16, background: C.oxblood, boxShadow: '3px 3px 0 rgba(2,2,22,0.8)'}} />
        <div
          style={{
            fontFamily: FONT.type,
            fontSize: 44,
            letterSpacing: 5,
            color: C.lampCream,
            whiteSpace: 'pre',
            textShadow: '3px 3px 0 rgba(2,2,22,0.85)',
          }}
        >
          {text.slice(0, n)}
          <span style={{opacity: cursor ? 1 : 0}}>▌</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 134, top: 972, height: 3, width: 26 * text.length * rule, background: C.oxblood, opacity: 0.9}} />
    </AbsoluteFill>
  );
};

/** Warm light leak / film burn over a cut (centred on frame `dur/2`): an amber bloom sweeping across, then gone. */
export const LightLeak: React.FC<{dur?: number; flip?: boolean}> = ({dur = 22, flip = false}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, dur * 0.45, dur], [0, 1, 0], {easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x = interpolate(f, [0, dur], flip ? [85, 15] : [15, 85]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: k}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 55% 85% at ${x}% 45%, rgba(255,190,110,0.95) 0%, rgba(214,110,50,0.55) 35%, rgba(143,43,34,0.25) 60%, rgba(0,0,0,0) 80%)`}} />
      <AbsoluteFill style={{background: `rgba(252,239,206,${0.35 * Math.max(0, k - 0.6) / 0.4})`}} />
    </AbsoluteFill>
  );
};

/** Flickering practical light (match flame, lamp) at a point in frame px: warm screen glow. */
export const Glow: React.FC<{x: number; y: number; r?: number; strength?: number}> = ({x, y, r = 260, strength = 0.5}) => {
  const f = useCurrentFrame();
  const fl = 0.75 + 0.25 * (Math.sin(f * 1.7) * 0.5 + Math.sin(f * 3.1 + 2) * 0.3 + Math.sin(f * 7.3) * 0.2);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <div
        style={{
          position: 'absolute',
          left: x - r,
          top: y - r,
          width: 2 * r,
          height: 2 * r,
          borderRadius: '50%',
          opacity: strength * fl,
          background: 'radial-gradient(circle, rgba(255,196,120,0.9) 0%, rgba(230,130,60,0.35) 35%, rgba(0,0,0,0) 70%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** The same flicker glow, placed in image space (a CameraShot child): x, y = 0–1 of the image, r in image px. */
export const ImgGlow: React.FC<{x: number; y: number; r?: number; strength?: number}> = ({x, y, r = 170, strength = 0.55}) => {
  const f = useCurrentFrame();
  const fl = 0.72 + 0.28 * (Math.sin(f * 1.7) * 0.5 + Math.sin(f * 3.1 + 2) * 0.3 + Math.sin(f * 7.3) * 0.2);
  return (
    <div
      style={{
        position: 'absolute',
        left: `calc(${x * 100}% - ${r}px)`,
        top: `calc(${y * 100}% - ${r}px)`,
        width: 2 * r,
        height: 2 * r,
        borderRadius: '50%',
        mixBlendMode: 'screen',
        opacity: strength * fl,
        background: 'radial-gradient(circle, rgba(255,200,120,0.95) 0%, rgba(235,140,60,0.4) 32%, rgba(0,0,0,0) 70%)',
        pointerEvents: 'none',
      }}
    />
  );
};

/**
 * Eyelid blink on a close-up (scripts/kothon-blink.py patches, a CameraShot child in image space): half, closed,
 * closed, half over 4 frames, first at ~0.8 s, then every 2.6–4.2 s (a fixed pseudo-random rhythm per shot).
 */
export const Blink: React.FC<{dir: string; box: [number, number, number, number]; seed?: number}> = ({dir, box, seed = 1}) => {
  const f = useCurrentFrame();
  const starts: number[] = [];
  let t = 22 + (seed * 7) % 12;
  for (let i = 0; i < 40; i++) {
    starts.push(t);
    t += 78 + ((seed * 37 + i * 53) % 48);
  }
  const s = starts.find((x) => f >= x && f < x + 4);
  if (s === undefined) return null;
  const k = f - s;
  const name = k === 0 || k === 3 ? 'half' : 'closed';
  return (
    <Img
      src={staticFile(`${dir}/blink-${name}.png`)}
      style={{position: 'absolute', left: `${box[0] * 100}%`, top: `${box[1] * 100}%`, width: `${box[2] * 100}%`, height: `${box[3] * 100}%`}}
    />
  );
};
