import React from 'react';
import {spring} from 'remotion';
import type {VerseCue} from '../data/types';
import {COLORS} from '../utils/theme';
import {FONT_FAMILY} from '../utils/fonts';
import {clamp01, easeInOut} from '../utils/animation';

export const getActiveVerse = (verses: VerseCue[], time: number): VerseCue | null =>
  verses.find((v) => time >= v.start && time < v.end) ?? null;

const BookIcon: React.FC = () => (
  <svg width={46} height={46} viewBox="0 0 48 48" fill="none">
    <path d="M24 12 C 18 8, 10 8, 5 10 V 38 C 10 36, 18 36, 24 40 Z" stroke={COLORS.amber} strokeWidth={2.6} strokeLinejoin="round" fill="rgba(245,158,11,0.12)" />
    <path d="M24 12 C 30 8, 38 8, 43 10 V 38 C 38 36, 30 36, 24 40 Z" stroke={COLORS.amber} strokeWidth={2.6} strokeLinejoin="round" fill="rgba(245,158,11,0.12)" />
    <path d="M24 12 V 40" stroke={COLORS.amber} strokeWidth={2.6} />
    <path d="M10 17 C 14 16, 18 16, 20 17.5 M10 23 C 14 22, 18 22, 20 23.5" stroke={COLORS.goldLight} strokeWidth={1.8} strokeLinecap="round" opacity={0.7} />
  </svg>
);

export interface VersePillProps {
  verse: VerseCue | null;
  time: number;
  fps: number;
  /** Duración total (s): una cita que llega al final no hace animación de salida (loop). */
  totalSeconds: number;
  opacity?: number;
  bottom?: number;
  /** Si se da, la cita se ancla arriba (layout 'center'). */
  top?: number;
}

/** Insignia de cita bíblica / fuente en la parte inferior. */
export const VersePill: React.FC<VersePillProps> = ({verse, time, fps, totalSeconds, opacity = 1, bottom = 260, top}) => {
  if (!verse || opacity <= 0.001) return null;
  const enter = verse.start <= 0 ? 1 : spring({frame: (time - verse.start) * fps, fps, config: {damping: 16, stiffness: 140, mass: 1}});
  const exit = verse.end >= totalSeconds - 1e-3 ? 1 : easeInOut(clamp01(((verse.end - time) * fps) / 14));
  const o = opacity * Math.min(clamp01(enter * 1.3), exit);
  const ty = ((1 - enter) * 30 + (1 - exit) * 18) * (top !== undefined ? -1 : 1);
  const m = verse.reference.match(/^(.*?\S)(\s+[\d:.,\-–\s]+)$/);
  const book = m ? m[1] : verse.reference;
  const nums = m ? m[2] : '';

  return (
    <div style={{position: 'absolute', ...(top !== undefined ? {top} : {bottom}), left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${ty}px)`}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '16px 42px 16px 28px',
          borderRadius: 999,
          background: COLORS.pillBg,
          border: `2px solid ${COLORS.amber}`,
          boxShadow: '0 0 36px rgba(245, 158, 11, 0.25), inset 0 0 18px rgba(245, 158, 11, 0.08)',
          fontFamily: FONT_FAMILY,
          fontWeight: 600,
          fontSize: 36,
          color: '#FFFFFF',
          whiteSpace: 'nowrap',
        }}
      >
        <BookIcon />
        <span>
          {book}
          <span style={{color: COLORS.gold}}>{nums}</span>
        </span>
      </div>
    </div>
  );
};
