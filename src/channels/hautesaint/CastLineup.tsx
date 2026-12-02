/**
 * HS-CastLineup (1920×1080 still): the five HauteSaint archetypes on archival cream paper,
 * one key light from the upper right, every figure anchored by a single hard floor shadow.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CAST, Character, characterShadow} from './characters/cast';
import {FloorShadow} from './characters/parts';
import {HS} from './style';

/** Archival cotton paper: fine tactile grain only (no gradients). */
export const PaperGrain: React.FC<{seed?: number; opacity?: number}> = ({seed = 3, opacity = 0.14}) => (
  <AbsoluteFill style={{mixBlendMode: 'multiply', opacity, pointerEvents: 'none'}}>
    <svg width="100%" height="100%">
      <filter id={`grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={seed} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.36  0 0 0 0 0.28  0 0 0 -1.7 1.15" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
    </svg>
  </AbsoluteFill>
);

/** Floor-shadow direction shared by every figure in a scene (matches the window light). */
export const LIGHT_THROW = {dx: -0.4, dy: -0.2};

const SLOTS = [215, 560, 870, 1260, 1585];

export const CastLineup: React.FC = () => {
  const floor = 980;
  const scale = 0.9;
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {CAST.map((a, i) => (
          <g key={a.name} transform={`translate(${SLOTS[i]} ${floor}) scale(${scale})`}>
            <FloorShadow groups={characterShadow(a)} {...LIGHT_THROW} />
          </g>
        ))}
        {CAST.map((a, i) => (
          <g key={a.name} transform={`translate(${SLOTS[i]} ${floor}) scale(${scale})`}>
            <Character a={a} id={`c${i}`} />
          </g>
        ))}
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};
