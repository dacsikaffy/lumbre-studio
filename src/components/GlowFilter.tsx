import React from 'react';

/**
 * Neon glow suave: feGaussianBlur + feMerge (opcionalmente teñido con `color`).
 * Úsalo dentro de <defs>.
 */
export const GlowFilter: React.FC<{id: string; blur?: number; strength?: number; color?: string; opacity?: number}> = ({
  id,
  blur = 8,
  strength = 2,
  color,
  opacity = 1,
}) => (
  <filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blur" />
    {color ? (
      <>
        <feFlood floodColor={color} floodOpacity={opacity} result="tint" />
        <feComposite in="tint" in2="blur" operator="in" result="glow" />
      </>
    ) : null}
    <feMerge>
      {Array.from({length: strength}).map((_, i) => (
        <feMergeNode key={i} in={color ? 'glow' : 'blur'} />
      ))}
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);
