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
          opacity: 0.14,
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

/** A camera key on a Flow image: frame (relative to the shot), zoom, and the image point to centre (0–1). */
export type CamKey = {t: number; s: number; x: number; y: number};

/** Monotone cubic (Fritsch–Carlson): smooth velocity through the keys, never overshoots between them. */
const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length;
  if (n === 1) return () => ys[0];
  const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const h = a * a + b * b;
    if (h > 9) {
      const k = 3 / Math.sqrt(h);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
};

/** Parallax settings for a CameraShot drawn from cut-out layers: sideways slide (output px at p = 1) and extra push. */
export type Parallax = {amp?: number; dir?: [number, number]; dolly?: number};

/**
 * One continuous camera move over a Flow image: zoom and centre glide smoothly through the keys (no jumps), always
 * clamped so the image fills the frame. `children` are laid out in image space and move with it (on the front layer).
 * With `layers` (scripts/kothon-layers.py cut-outs) the same move becomes 2.5D: nearer layers slide further and grow a
 * little more over the shot, like a camera moving through a pop-up book. Layers are rigid, so edges stay crisp.
 */
export const CameraShot: React.FC<{
  src: string;
  keys: CamKey[];
  flicker?: number;
  filter?: string;
  layers?: DepthLayer[];
  par?: Parallax;
  children?: React.ReactNode;
}> = ({src, keys, flicker = 0, filter, layers, par, children}) => {
  const frame = useCurrentFrame();
  const xs = keys.map((k) => k.t);
  const amp = par?.amp ?? 40;
  const dir = par?.dir ?? [1, 0.12];
  const dolly = par?.dolly ?? 0.06;
  const pad = layers ? amp * 1.15 : 0; // room so a sliding layer never shows its own edge
  const minS = layers ? (1920 + 2 * pad) / IMG_W + 0.004 : 1;
  const s = Math.max(minS, monotone(xs, keys.map((k) => k.s))(frame));
  const W = IMG_W;
  const H = 1080;
  const hw = (960 + pad) / s;
  const hh = (540 + pad * Math.abs(dir[1])) / s;
  const cx = Math.min(W - hw - (W - 1920) / 2, Math.max(hw + (W - 1920) / 2, monotone(xs, keys.map((k) => k.x))(frame) * W));
  const cy = Math.min(H - hh, Math.max(hh, monotone(xs, keys.map((k) => k.y))(frame) * H));
  const fl = flicker ? 1 + flicker * (Math.sin(frame * 0.9) * 0.5 + Math.sin(frame * 2.3 + 1) * 0.3 + Math.sin(frame * 5.1) * 0.2) : 1;
  const filters = [fl !== 1 ? `brightness(${fl})` : '', filter ?? ''].join(' ').trim();
  const box = (transform: string, content: React.ReactNode, key?: number) => (
    <div key={key} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform}}>
      {content}
    </div>
  );
  if (!layers) {
    return (
      <AbsoluteFill style={{overflow: 'hidden', filter: filters || undefined}}>
        {box(
          `translate(960px, 540px) scale(${s}) translate(${-cx}px, ${-cy}px)`,
          <>
            <Img src={staticFile(src)} style={{width: '100%', height: '100%', display: 'block'}} />
            {children}
          </>,
        )}
      </AbsoluteFill>
    );
  }
  const end = xs[xs.length - 1] || 1;
  const u = interpolate(frame, [0, end], [0, 1], {easing: Easing.bezier(0.37, 0, 0.42, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sweep = (u - 0.5) * 2 * amp;
  const top = layers.length - 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', filter: filters || undefined}}>
      {layers.map((l, i) => {
        const sk = s * (1 + dolly * l.p * u);
        const ox = (sweep * dir[0] * l.p) / sk;
        const oy = (sweep * dir[1] * l.p) / sk;
        return box(
          `translate(960px, 540px) scale(${sk}) translate(${-cx + ox}px, ${-cy + oy}px)`,
          <>
            <Img src={staticFile(l.src)} style={{width: '100%', height: '100%', display: 'block'}} />
            {i === top ? children : null}
          </>,
          i,
        );
      })}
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

/** One cut-out layer of a Flow image (scripts/kothon-layers.py): full image size, `p` = how much it moves (0 back, 1 front). */
export type DepthLayer = {src: string; p: number};

/**
 * 2.5D shot: rigid paper-cutout layers, a pop-up book under a moving camera. Every layer shares the base push-in;
 * nearer layers slide further sideways (`amp`, output px at p = 1) and grow a little more (`dolly`), so the room
 * opens up behind the figure. Layers never warp, so edges stay as crisp as the illustration.
 */
export const DepthShot: React.FC<{
  layers: DepthLayer[];
  from?: number;
  to?: number;
  focus?: [number, number];
  amp?: number;
  dir?: [number, number];
  dolly?: number;
}> = ({layers, from = 1.05, to = 1.11, focus = [0.5, 0.45], amp = 40, dir = [1, 0.15], dolly = 0.06}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames - 1], [0, 1], {easing: Easing.bezier(0.37, 0, 0.42, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = from + (to - from) * t;
  const W = IMG_W;
  const H = 1080;
  const hw = 960 / s;
  const hh = 540 / s;
  const cx = Math.min(W - hw - (W - 1920) / 2, Math.max(hw + (W - 1920) / 2, focus[0] * W));
  const cy = Math.min(H - hh, Math.max(hh, focus[1] * H));
  const sweep = (t - 0.5) * 2 * amp; // output px at p = 1
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {layers.map((l, i) => {
        const sk = s * (1 + dolly * l.p * t);
        const ox = (sweep * dir[0] * l.p) / sk;
        const oy = (sweep * dir[1] * l.p) / sk;
        return (
          <Img
            key={i}
            src={staticFile(l.src)}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: W,
              height: H,
              transformOrigin: '0 0',
              transform: `translate(960px, 540px) scale(${sk}) translate(${-cx + ox}px, ${-cy + oy}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
