import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, VIDEO} from '../utils/theme';

/**
 * Lienzo global: gradiente radial profundo + grilla geométrica (3%) + viñeta.
 * `children` = capa de escenas (debajo de la viñeta). `overlay` = UI (subtítulos, HUD, cita).
 */
export const MainCanvas: React.FC<{children?: React.ReactNode; overlay?: React.ReactNode}> = ({children, overlay}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 85% 70% at 50% 46%, ${COLORS.bgCenter} 0%, ${COLORS.bgEdge} 100%)`,
      overflow: 'hidden',
    }}
  >
    <svg width={VIDEO.width} height={VIDEO.height} style={{position: 'absolute', inset: 0, opacity: 0.03}}>
      <defs>
        <pattern id="main-grid" width={72} height={72} patternUnits="userSpaceOnUse">
          <path d="M 72 0 L 0 0 0 72" fill="none" stroke="#FFFFFF" strokeWidth={2} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#main-grid)" />
    </svg>
    {/* Acabado: un poco más de contraste y color en la imagen (no en la interfaz). */}
    <AbsoluteFill style={{filter: 'contrast(1.06) saturate(1.1)'}}>{children}</AbsoluteFill>
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background: 'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)',
      }}
    />
    {overlay}
  </AbsoluteFill>
);
