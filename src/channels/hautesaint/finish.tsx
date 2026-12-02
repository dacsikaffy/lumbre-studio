/**
 * HauteSaint print finish, laid over every frame:
 * - archival cotton paper grain (multiply), fixed to the frame like a printed page;
 * - ink fibre (screen, very faint) so obsidian reads as matte printed ink, never flat digital black.
 * No gradients, no vignette: the paper does the work.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';

export const PaperFinish: React.FC<{seed?: number; grain?: number; ink?: number}> = ({seed = 7, grain = 0.15, ink = 0.06}) => (
  <>
    <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: grain, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`hs-grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={seed} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.36  0 0 0 0 0.28  0 0 0 -1.7 1.15" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#hs-grain-${seed})`} />
      </svg>
    </AbsoluteFill>
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: ink, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`hs-ink-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.9" numOctaves={2} seed={seed + 11} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.92  0 0 0 0 0.86  0 0 0 -2.2 1.1" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#hs-ink-${seed})`} />
      </svg>
    </AbsoluteFill>
  </>
);
