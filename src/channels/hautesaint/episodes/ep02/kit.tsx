/**
 * Episode #2 kit: time in seconds, Saul-Bass easing, figure placement, editorial type, the print finish
 * (static grain at 0.04 + a soft vignette) and the safe-zone debug overlay.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {PLAYFAIR} from '../../captions';
import {type Archetype, type PropState} from '../../characters/cast';
import type {Pose} from '../../characters/rig';
import {Actor, type Backlight} from '../../scenes/Actor';
import {HS} from '../../style';
import {SAFE} from './timings';

export const W = 1080, H = 1920;

/** Local shot time in seconds (inside a Sequence the frame starts at 0). */
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {t: f / fps, f, fps};
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** Heavy, sculptural, damped: the house curve (≈ cubic-bezier(0.16, 1, 0.3, 1)). */
export const expo = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const quartInOut = (x: number) => {
  const u = clamp01(x);
  return u < 0.5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2;
};
export const sine = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
/** A restrained overshoot (~4 %): elements land and settle, never bounce. */
export const back = (x: number, s = 1.15) => {
  const u = clamp01(x) - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};
/** Progress of a window [a, a + d] (seconds), eased. */
export const win = (t: number, a: number, d: number, ease = expo) => ease(clamp01((t - a) / d));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** A locked Pass 2 figure at screen position (x, y = floor line), scale s. */
export const Fig: React.FC<{a: Archetype; id: string; x: number; y: number; s: number; pose: Pose; st?: PropState; flip?: boolean; backlit?: boolean | Backlight; shadow?: boolean}> = ({a, id, x, y, s, pose, st, flip, backlit, shadow = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Actor a={a} id={id} x={0} pose={pose} st={st} flip={flip} backlit={backlit} shadow={shadow ? undefined : {dx: 0, dy: 0}} />
  </g>
);

/** A bold serif headline or label: `plate` puts it on a hard-edged plate. */
export const Type: React.FC<{x: number; y: number; text: string; size?: number; color?: string; plate?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; spacing?: number; o?: number; italic?: boolean}> = ({x, y, text, size = 64, color = HS.obsidian, plate, weight = 700, anchor = 'middle', spacing = 0.02, o = 1, italic}) => {
  const w = text.length * size * (weight >= 700 ? 0.7 : 0.58) + size * 0.8;
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return (
    <g opacity={o}>
      {plate ? <rect x={x0} y={y - size * 0.95} width={w} height={size * 1.32} fill={plate} /> : null}
      <text x={plate ? x0 + w / 2 : x} y={y} textAnchor={plate ? 'middle' : anchor} fontFamily={PLAYFAIR} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} letterSpacing={size * spacing} fill={color} style={{fontVariantNumeric: 'lining-nums'}}>
        {text}
      </text>
    </g>
  );
};

/** A full-frame svg canvas, optionally pushed in (scale about a point) for 2.5D camera moves. */
export const Canvas: React.FC<{bg: string; scale?: number; ox?: number; oy?: number; dx?: number; dy?: number; children: React.ReactNode}> = ({bg, scale = 1, ox = W / 2, oy = H / 2, dx = 0, dy = 0, children}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <g transform={`translate(${dx} ${dy}) translate(${ox} ${oy}) scale(${scale}) translate(${-ox} ${-oy})`}>{children}</g>
    </svg>
  </AbsoluteFill>
);

/** Diagonal window-blind shadows (bands of `tone` over the wall), drifting by `shift` px. */
export const BlindBands: React.FC<{x: number; y: number; w: number; h: number; tone: string; shift?: number; gap?: number; thick?: number; slope?: number; o?: number}> = ({x, y, w, h, tone, shift = 0, gap = 96, thick = 40, slope = 0.42, o = 1}) => (
  <g opacity={o}>
    <clipPath id={`bb-${x}-${y}-${w}`}>
      <rect x={x} y={y} width={w} height={h} />
    </clipPath>
    <g clipPath={`url(#bb-${x}-${y}-${w})`} fill={tone}>
      {Array.from({length: Math.ceil((h + w * slope) / gap) + 3}, (_, i) => {
        const y0 = y - w * slope + i * gap + (shift % gap) - gap;
        return <path key={i} d={`M ${x} ${y0 + w * slope} L ${x + w} ${y0} L ${x + w} ${y0 + thick} L ${x} ${y0 + w * slope + thick} Z`} />;
      })}
    </g>
  </g>
);

/** Rule-header pill (top-left safe zone). */
export const Pill: React.FC<{text: string; o?: number}> = ({text, o = 1}) => (
  <div style={{position: 'absolute', left: SAFE.x0, top: SAFE.y0 + 10, opacity: o, display: 'flex', fontFamily: PLAYFAIR}}>
    <div style={{background: HS.obsidian, color: HS.cream, fontWeight: 600, fontSize: 30, letterSpacing: '0.28em', padding: '14px 26px 14px 30px', borderLeft: `6px solid ${HS.brass}`}}>{text}</div>
  </div>
);

/** Print finish: static archival grain (multiply, 0.04) and a soft vignette, so cream and obsidian share one stock. */
export const Ep02Finish: React.FC = () => (
  <>
    <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 0.04, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="ep02-grain" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={42} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.26  0 0 0 0 0.2  0 0 0 1.8 -0.25" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ep02-grain)" />
      </svg>
    </AbsoluteFill>
    <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 78% 62% at 50% 46%, rgba(20,17,15,0) 60%, rgba(20,17,15,0.18) 100%)'}} />
  </>
);

/** SHOW_SAFE_ZONES: shade everything outside the safe area and label the platform UI zones. */
export const SafeZones: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg width={W} height={H}>
      <g fill="#ff2a2a" opacity={0.22}>
        <rect x={0} y={0} width={W} height={SAFE.y0} />
        <rect x={0} y={SAFE.y1} width={W} height={H - SAFE.y1} />
        <rect x={0} y={SAFE.y0} width={SAFE.x0} height={SAFE.y1 - SAFE.y0} />
        <rect x={SAFE.x1} y={SAFE.y0} width={W - SAFE.x1} height={SAFE.y1 - SAFE.y0} />
      </g>
      <rect x={SAFE.x0} y={SAFE.y0} width={SAFE.x1 - SAFE.x0} height={SAFE.y1 - SAFE.y0} fill="none" stroke="#ff2a2a" strokeWidth={3} strokeDasharray="18 10" />
      <g fill="#ff2a2a" fontFamily="monospace" fontSize={26}>
        <text x={24} y={120}>TOP BAR (Following / For You)</text>
        <text x={24} y={SAFE.y1 + 60}>BOTTOM 25 % — caption, handle, audio</text>
        <text x={SAFE.x1 + 8} y={900} transform={`rotate(90 ${SAFE.x1 + 8} 900)`}>RIGHT RAIL (like / comment / share)</text>
      </g>
    </svg>
  </AbsoluteFill>
);
