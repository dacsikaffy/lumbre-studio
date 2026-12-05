/**
 * Kothon Files: the shared look. Everything drawn in code uses these colours (sampled from the Flow images, Dec 2026),
 * hard-edged flat shadows (box-shadow with zero blur, like the images' long shadows), paper texture on documents, and the
 * same film layer (grain + vignette) on top of every shot, generated or built, so the two never read as different sources.
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {loadFont as loadSpecialElite} from '@remotion/google-fonts/SpecialElite';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadBaskerville} from '@remotion/google-fonts/LibreBaskerville';

export const C = {
  black: '#04050a',
  ink: '#020216',
  navy: '#13243a',
  deepNavy: '#091121',
  cream: '#f3e7c9',
  lampCream: '#fcefce',
  newsprint: '#e6dcc0',
  camel: '#cd9758',
  camelDark: '#b9824a',
  camelShade: '#9c6a3a',
  brown: '#7e4523',
  darkBrown: '#231018',
  oxblood: '#8f2b22',
  typeInk: '#1d1b24',
};

export const FONT = {
  type: loadSpecialElite().fontFamily,
  stamp: loadAnton().fontFamily,
  masthead: loadPlayfair('normal', {weights: ['900']}).fontFamily,
  body: loadBaskerville('normal', {weights: ['400']}).fontFamily,
};

/** Hard flat shadow, same language as the images (no blur). */
export const hardShadow = (dx: number, dy: number, color = 'rgba(2,2,22,0.88)') => `${dx}px ${dy}px 0 ${color}`;

/** Paper texture layer to put inside a document div (neutral overlay, so the base colour stays exact). */
export const Paper: React.FC<{opacity?: number}> = ({opacity = 0.55}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${staticFile('kothon/tex/paper.png')})`,
      backgroundSize: '960px 540px',
      mixBlendMode: 'overlay',
      opacity,
      pointerEvents: 'none',
    }}
  />
);

/** Grain + vignette over the whole frame. Grain moves every 2 frames (a poster-print feel, not video noise). */
export const FilmLayer: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = Math.floor(useCurrentFrame() / 2);
  return (
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      {children}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('kothon/tex/grain.png')})`,
          backgroundPosition: `${(f * 397) % 1024}px ${(f * 613) % 1024}px`,
          mixBlendMode: 'overlay',
          opacity: 0.17,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(4,5,10,0) 60%, rgba(4,5,10,0.42) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Flow images are 2752×1536 (16:8.93); cover-fit into 1920×1080 crops a few px left and right. */
const IMG_W = 1080 * (2752 / 1536);

/**
 * A generated still with movement: eased push-in toward a focus point, slow drift, optional lamp flicker.
 * `children` are laid out in the image's own space (percent of the image) and move with it, e.g. text on a passport page.
 */
export const ImageShot: React.FC<{
  src: string;
  from?: number;
  to?: number;
  focus?: [number, number];
  drift?: [number, number];
  flicker?: number;
  filter?: string;
  children?: React.ReactNode;
}> = ({src, from = 1.04, to = 1.12, focus = [0.5, 0.5], drift = [0, 0], flicker = 0, filter, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: Easing.bezier(0.33, 0, 0.4, 1), extrapolateRight: 'clamp'});
  const s = from + (to - from) * t;
  const fl = flicker ? 1 + flicker * (Math.sin(frame * 0.9) * 0.5 + Math.sin(frame * 2.3 + 1) * 0.3 + Math.sin(frame * 5.1) * 0.2) : 1;
  // keep the scaled image covering the frame whatever the focus point
  const fx = focus[0] * IMG_W;
  const fy = focus[1] * 1080;
  const left = (1920 - IMG_W) / 2;
  const filters = [fl !== 1 ? `brightness(${fl})` : '', filter ?? ''].join(' ').trim();
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left,
          top: 0,
          width: IMG_W,
          height: 1080,
          transformOrigin: `${fx}px ${fy}px`,
          transform: `scale(${s}) translate(${drift[0] * t}px, ${drift[1] * t}px)`,
          filter: filters || undefined,
        }}
      >
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', display: 'block'}} />
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** Typewriter reveal: shows `text` up to `chars` characters. */
export const Typed: React.FC<{text: string; start: number; cps?: number; style?: React.CSSProperties}> = ({text, start, cps = 3.2, style}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - start) * cps)));
  return (
    <div style={{fontFamily: FONT.type, color: C.typeInk, opacity: 0.9, textShadow: '0 0 0.8px rgba(29,27,36,0.55)', whiteSpace: 'pre', ...style}}>
      {text.slice(0, n)}
    </div>
  );
};

/** Rubber stamp: oxblood ink, uneven pressure (mask texture), slams in at `at` with a short overshoot. */
export const Stamp: React.FC<{text: string; at: number; x: number; y: number; rotate?: number; size?: number; color?: string}> = ({
  text,
  at,
  x,
  y,
  rotate = -9,
  size = 120,
  color = C.oxblood,
}) => {
  const frame = useCurrentFrame();
  if (frame < at - 3) return null;
  const k = interpolate(frame, [at - 3, at, at + 3], [1.55, 0.97, 1], {extrapolateRight: 'clamp'});
  const o = interpolate(frame, [at - 3, at], [0, 0.92], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${k})`,
        opacity: o,
        color,
        border: `${size * 0.075}px solid ${color}`,
        padding: `${size * 0.02}px ${size * 0.22}px ${size * 0.04}px`,
        fontFamily: FONT.stamp,
        fontSize: size,
        letterSpacing: size * 0.06,
        lineHeight: 1.05,
        whiteSpace: 'nowrap',
        mixBlendMode: 'multiply',
        WebkitMaskImage: `url(${staticFile('kothon/tex/stamp-mask.png')})`,
        WebkitMaskSize: '100% 100%',
        maskImage: `url(${staticFile('kothon/tex/stamp-mask.png')})`,
        maskSize: '100% 100%',
      }}
    >
      <div style={{border: `${size * 0.03}px solid ${color}`, padding: `0 ${size * 0.12}px`}}>{text}</div>
    </div>
  );
};

/** Small decaying camera shake after an impact frame (stamps, hits). */
export const shake = (frame: number, at: number, amp = 7, len = 8) => {
  const d = frame - at;
  if (d < 0 || d > len) return {x: 0, y: 0};
  const k = (1 - d / len) * amp;
  return {x: Math.sin(d * 7.1) * k, y: Math.cos(d * 5.3) * k};
};
