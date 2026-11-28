import React from 'react';
import {spring} from 'remotion';
import type {StepsConfig} from '../data/types';
import {COLORS, SPRING_ELASTIC, SPRING_SNAPPY} from '../utils/theme';
import {FONT_FAMILY} from '../utils/fonts';
import {bezier3, clamp01, easeOut, lerp, lerpPoint, progress, type Point} from '../utils/animation';

const CENTER: Point = {x: 540, y: 980};
const HUD: Point = {x: 110, y: 420};
const POP_SIZE = 190;
const HUD_SIZE = 92;

/** Moneda dorada 3D-flat. (x, y) = centro. */
export const Coin: React.FC<{n: number; x: number; y: number; size: number; opacity?: number}> = ({n, x, y, size, opacity = 1}) => {
  if (size < 1 || opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size * 1.08,
        opacity,
        filter: 'drop-shadow(0 0 22px rgba(251, 191, 36, 0.45))',
      }}
    >
      <svg viewBox="0 0 100 108" width={size} height={size * 1.08}>
        <circle cx={50} cy={57} r={46} fill={COLORS.goldEdge} />
        <circle cx={50} cy={50} r={46} fill={COLORS.gold} stroke={COLORS.goldDeep} strokeWidth={5} />
        <circle cx={50} cy={50} r={35} fill="none" stroke={COLORS.goldLight} strokeWidth={2.5} opacity={0.8} />
        <path d="M 22 34 A 32 32 0 0 1 60 18" stroke="#FFFBEB" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
        <text
          x={50}
          y={52}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={FONT_FAMILY}
          fontWeight={800}
          fontSize={n > 9 ? 36 : 46}
          fill="#FFFFFF"
          stroke={COLORS.goldEdge}
          strokeWidth={3}
          paintOrder="stroke"
        >
          {n}
        </text>
      </svg>
    </div>
  );
};

export interface StepCoinsProps {
  config?: StepsConfig;
  time: number;
  fps: number;
  opacity?: number;
}

/**
 * Intro de lista (N monedas en fila con efecto dominó) → cada punto hace "pop" en el centro
 * y viaja por una curva Bézier hasta la esquina (110, 420) como HUD del capítulo activo.
 */
export const StepCoins: React.FC<StepCoinsProps> = ({config, time, fps, opacity = 1}) => {
  if (!config || opacity <= 0.001) return null;
  const f = time * fps;
  const n = config.count;
  const introF = config.introStart * fps;
  const chapterF = config.chapters.map((c) => c.start * fps);
  const firstCh = chapterF[0] ?? Infinity;
  const hudEndF = (config.hudEnd ?? Infinity) * fps;
  const gap = 22;
  const rowSize = Math.min(150, (900 - (n - 1) * gap) / n);
  const rowW = n * rowSize + (n - 1) * gap;
  const rowPos = (i: number): Point => ({x: 540 - rowW / 2 + rowSize / 2 + i * (rowSize + gap), y: CENTER.y});
  const fromRow = config.introStart < (config.chapters[0]?.start ?? Infinity);

  const nodes: React.ReactNode[] = [];

  // 1) Fila de introducción con dominó
  if (f >= introF && f < firstCh + 40) {
    for (let i = 0; i < n; i++) {
      if (i === 0 && f >= firstCh) continue; // la moneda 1 pasa a ser la moneda de capítulo
      const enter = spring({frame: f - introF - i * 7, fps, config: SPRING_ELASTIC});
      let s = enter;
      let o = clamp01(enter * 1.5);
      if (f >= firstCh) {
        const ex = spring({frame: f - firstCh - (n - 1 - i) * 3, fps, config: SPRING_SNAPPY});
        s *= 1 - ex;
        o *= 1 - ex;
      }
      const p = rowPos(i);
      nodes.push(<Coin key={`row-${i}`} n={i + 1} x={p.x} y={p.y + (1 - enter) * 80} size={rowSize * s} opacity={o} />);
    }
  }

  // 2) Moneda de cada capítulo: pop en el centro → viaje Bézier al HUD
  chapterF.forEach((cf, ci) => {
    if (f < cf) return;
    const nextF = Math.min(chapterF[ci + 1] ?? Infinity, hudEndF);
    if (f >= nextF + 16) return;
    const age = f - cf;
    const origin = ci === 0 && fromRow ? rowPos(0) : CENTER;
    const pop = spring({frame: age, fps, config: SPRING_ELASTIC});
    let pos = lerpPoint(origin, CENTER, progress(age, 0, 16, easeOut));
    let size = ci === 0 && fromRow ? lerp(rowSize, POP_SIZE, pop) : POP_SIZE * pop;
    const travel = progress(age, 26, 70);
    if (travel > 0) {
      pos = bezier3(CENTER, {x: 540, y: 640}, {x: 250, y: 380}, HUD, travel);
      size = lerp(POP_SIZE, HUD_SIZE, travel);
    }
    let o = 1;
    if (f >= nextF) {
      const ex = progress(f - nextF, 0, 14);
      o = 1 - ex;
      size *= 1 - 0.4 * ex;
      pos = {x: pos.x, y: pos.y - 24 * ex};
    }
    nodes.push(<Coin key={`ch-${ci}`} n={ci + 1} x={pos.x} y={pos.y} size={size} opacity={o} />);

    const label = config.chapters[ci].label;
    if (label) {
      const lo = progress(age, 62, 78) * o;
      nodes.push(
        <div
          key={`lbl-${ci}`}
          style={{
            position: 'absolute',
            left: HUD.x + HUD_SIZE / 2 + 20,
            top: HUD.y - 22,
            opacity: lo,
            transform: `translateX(${(1 - lo) * -16}px)`,
            fontFamily: FONT_FAMILY,
            fontWeight: 600,
            fontSize: 34,
            color: 'rgba(255,255,255,0.85)',
            whiteSpace: 'nowrap',
            textShadow: '0 4px 18px rgba(0,0,0,0.6)',
          }}
        >
          {label}
        </div>,
      );
    }
  });

  return <div style={{position: 'absolute', inset: 0, opacity}}>{nodes}</div>;
};
