import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useSvgId} from '../utils/svg';
import {loopPhase} from '../utils/animation';

/** Vela con llama que parpadea (reloj de loop) y halo cálido. (x, y) = base de la vela. */
export const Candle: React.FC<{x: number; y: number; scale?: number; height?: number; seed?: number}> = ({x, y, scale = 1, height = 110, seed = 0}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const halo = useSvgId('candle-halo');
  const wax = useSvgId('candle-wax');
  const flame = useSvgId('candle-flame');
  const p1 = loopPhase(frame, durationInFrames, 23, seed * 0.13);
  const p2 = loopPhase(frame, durationInFrames, 37, seed * 0.29);
  const flick = 1 + 0.08 * Math.sin(p1 * Math.PI * 2) + 0.05 * Math.sin(p2 * Math.PI * 2);
  const sway = 3 * Math.sin(p2 * Math.PI * 2);
  const h = height;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={halo}>
          <stop offset="0%" stopColor="#FFE3A3" stopOpacity={0.7} />
          <stop offset="40%" stopColor="#FFB067" stopOpacity={0.25} />
          <stop offset="100%" stopColor="#FFB067" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={wax} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E9DCC0" />
          <stop offset="50%" stopColor="#FFF8E6" />
          <stop offset="100%" stopColor="#CDBB96" />
        </linearGradient>
        <radialGradient id={flame} cx="50%" cy="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FFE08A" />
          <stop offset="100%" stopColor="#FF8A2A" />
        </radialGradient>
      </defs>
      <circle cx={0} cy={-h - 26} r={150 * flick} fill={`url(#${halo})`} />
      <rect x={-14} y={-h} width={28} height={h} rx={5} fill={`url(#${wax})`} />
      <ellipse cx={0} cy={-h} rx={14} ry={4} fill="#FFF8E6" />
      <line x1={0} y1={-h} x2={0} y2={-h - 8} stroke="#3A2414" strokeWidth={2} />
      <path
        d={`M 0 ${-h - 6} Q ${-10 * flick} ${-h - 20} ${sway} ${-h - 44 * flick} Q ${10 * flick} ${-h - 20} 0 ${-h - 6} Z`}
        fill={`url(#${flame})`}
      />
      <ellipse cx={0} cy={-h - 14} rx={3} ry={5} fill="#7FB2FF" opacity={0.7} />
    </g>
  );
};

/** Casa sencilla con ventana iluminada y siluetas de familia (y luz que sale por la puerta). */
export const LitHouse: React.FC<{x: number; y: number; scale?: number; family?: number; doorOpen?: boolean}> = ({x, y, scale = 1, family = 3, doorOpen = true}) => {
  const winGlow = useSvgId('house-win');
  const spill = useSvgId('house-spill');
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={winGlow} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE3A3" />
          <stop offset="100%" stopColor="#FFB067" />
        </linearGradient>
        <linearGradient id={spill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD08A" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#FFD08A" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* cuerpo */}
      <rect x={-200} y={-230} width={400} height={230} fill="#3A2418" />
      <rect x={-215} y={-248} width={430} height={24} fill="#24140C" />
      {/* ventana con siluetas */}
      <rect x={-170} y={-190} width={190} height={110} fill={`url(#${winGlow})`} />
      {Array.from({length: family}).map((_, i) => {
        const cx = -145 + i * (150 / Math.max(1, family - 1));
        const s = i === family - 1 ? 0.7 : 1;
        return (
          <g key={i} transform={`translate(${cx} -80) scale(${s})`} fill="#1A0E08">
            <circle cx={0} cy={-62} r={14} />
            <path d="M -20 0 Q -20 -44 0 -46 Q 20 -44 20 0 Z" />
          </g>
        );
      })}
      <rect x={-170} y={-190} width={190} height={110} fill="none" stroke="#24140C" strokeWidth={8} />
      {/* puerta */}
      <rect x={70} y={-170} width={80} height={170} fill={doorOpen ? '#FFE3A3' : '#24140C'} />
      {doorOpen && <polygon points="70,0 150,0 230,220 -10,220" fill={`url(#${spill})`} />}
    </g>
  );
};

/** Haz de luz cónico desde arriba (abertura en el techo, foco divino). */
export const SpotCone: React.FC<{x: number; topY: number; bottomY: number; topW?: number; bottomW?: number; color?: string; opacity?: number}> = ({
  x,
  topY,
  bottomY,
  topW = 160,
  bottomW = 620,
  color = '#FFF0C8',
  opacity = 0.35,
}) => {
  const id = useSvgId('spot');
  return (
    <g opacity={opacity}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.9} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${x - topW / 2},${topY} ${x + topW / 2},${topY} ${x + bottomW / 2},${bottomY} ${x - bottomW / 2},${bottomY}`} fill={`url(#${id})`} />
    </g>
  );
};
