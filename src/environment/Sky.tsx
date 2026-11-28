import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {MoodPreset} from './moods';
import {useSvgId} from '../utils/svg';
import {loopPhase, rand, randRange} from '../utils/animation';

const W = 1080;
const H = 1920;

/** Rayos de luz suaves que giran muy despacio alrededor de una fuente (reloj de loop). */
export const GodRays: React.FC<{x: number; y: number; color: string; count?: number; length?: number; opacity?: number}> = ({x, y, color, count = 16, length = 1400, opacity = 0.35}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const id = useSvgId('rays');
  const rot = loopPhase(frame, durationInFrames, 2400) * 360;
  return (
    <g opacity={opacity}>
      <defs>
        <radialGradient id={id} cx={x} cy={y} r={length} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={color} stopOpacity={0.9} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`rotate(${rot} ${x} ${y})`}>
        {Array.from({length: count}).map((_, i) => {
          const a = (i / count) * Math.PI * 2;
          const w = 0.035 + 0.025 * rand(`ray-w-${i}`);
          const L = length * (0.75 + 0.25 * rand(`ray-l-${i}`));
          return (
            <polygon
              key={i}
              points={`${x},${y} ${x + L * Math.cos(a - w)},${y + L * Math.sin(a - w)} ${x + L * Math.cos(a + w)},${y + L * Math.sin(a + w)}`}
              fill={`url(#${id})`}
            />
          );
        })}
      </g>
    </g>
  );
};

export const Sky: React.FC<{mood: MoodPreset}> = ({mood}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const skyId = useSvgId('sky');
  const haloId = useSvgId('halo');
  const discId = useSvgId('disc');
  const cloudBlur = useSvgId('cloudblur');
  const c = mood.celestial;
  const skyBottom = mood.wall ? H : mood.horizonY + 40;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2={skyBottom} gradientUnits="userSpaceOnUse">
          {mood.sky.map(([o, col], i) => (
            <stop key={i} offset={o} stopColor={col} />
          ))}
        </linearGradient>
        {c && (
          <>
            <radialGradient id={haloId}>
              <stop offset="0%" stopColor={c.halo} stopOpacity={0.75} />
              <stop offset="35%" stopColor={c.halo} stopOpacity={0.3} />
              <stop offset="100%" stopColor={c.halo} stopOpacity={0} />
            </radialGradient>
            <radialGradient id={discId} cx="45%" cy="40%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor={c.color} />
              <stop offset="100%" stopColor={c.halo} />
            </radialGradient>
          </>
        )}
        <filter id={cloudBlur} x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation={38} />
        </filter>
      </defs>

      <rect x={0} y={0} width={W} height={H} fill={`url(#${skyId})`} />

      {mood.stars
        ? Array.from({length: mood.stars}).map((_, i) => {
            const tw = 0.5 + 0.5 * Math.sin(loopPhase(frame, durationInFrames, randRange(`st-p-${i}`, 90, 240), rand(`st-o-${i}`)) * Math.PI * 2);
            return (
              <circle
                key={i}
                cx={randRange(`st-x-${i}`, 10, W - 10)}
                cy={randRange(`st-y-${i}`, 20, mood.horizonY * 0.75)}
                r={randRange(`st-r-${i}`, 1, 2.8)}
                fill="#FFFFFF"
                opacity={randRange(`st-a-${i}`, 0.25, 0.8) * (0.5 + 0.5 * tw)}
              />
            );
          })
        : null}

      {c?.rays && <GodRays x={c.x} y={c.y} color={c.halo} opacity={0.32} />}
      {c && <circle cx={c.x} cy={c.y} r={c.r * 5.5} fill={`url(#${haloId})`} />}
      {c && <circle cx={c.x} cy={c.y} r={c.r} fill={`url(#${discId})`} />}
      {c?.kind === 'moon' && (
        <g opacity={0.12} fill="#7A7A99">
          <circle cx={c.x - c.r * 0.3} cy={c.y - c.r * 0.2} r={c.r * 0.18} />
          <circle cx={c.x + c.r * 0.25} cy={c.y + c.r * 0.3} r={c.r * 0.12} />
          <circle cx={c.x + c.r * 0.35} cy={c.y - c.r * 0.35} r={c.r * 0.08} />
        </g>
      )}

      {mood.clouds && (
        <g filter={`url(#${cloudBlur})`} opacity={mood.clouds.opacity}>
          {Array.from({length: mood.clouds.count}).map((_, i) => {
            const drift = Math.sin(loopPhase(frame, durationInFrames, randRange(`cl-p-${i}`, 1500, 3000), rand(`cl-o-${i}`)) * Math.PI * 2) * 60;
            return (
              <ellipse
                key={i}
                cx={randRange(`cl-x-${i}`, -100, W + 100) + drift}
                cy={randRange(`cl-y-${i}`, 60, 520)}
                rx={randRange(`cl-rx-${i}`, 260, 520)}
                ry={randRange(`cl-ry-${i}`, 40, 90)}
                fill={mood.clouds!.color}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};
