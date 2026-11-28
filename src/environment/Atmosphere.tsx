import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {MoodPreset} from './moods';
import {SvgStage} from '../components/SvgStage';
import {useSvgId} from '../utils/svg';
import {loopPhase, rand, randRange} from '../utils/animation';

const W = 1080;
const H = 1920;

/** Bruma sobre el horizonte + partículas del ambiente. Va DELANTE del fondo y DETRÁS de los personajes. */
export const Haze: React.FC<{mood: MoodPreset}> = ({mood}) => {
  const id = useSvgId('haze');
  const y = mood.horizonY;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1={y - 320} x2="0" y2={y + 140} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={mood.haze.color} stopOpacity={0} />
          <stop offset="70%" stopColor={mood.haze.color} stopOpacity={mood.haze.opacity} />
          <stop offset="100%" stopColor={mood.haze.color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={y - 320} width={W} height={460} fill={`url(#${id})`} />
    </g>
  );
};

export const Particles: React.FC<{kind: NonNullable<MoodPreset['particles']>; color?: string}> = ({kind, color}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const blur = useSvgId('pblur');
  const n = kind === 'embers' ? 46 : kind === 'sparkles' ? 34 : kind === 'rain' ? 120 : 26;
  const col = color ?? (kind === 'embers' ? '#FFB067' : kind === 'sparkles' ? '#FFF4D6' : kind === 'rain' ? '#C9D2FF' : '#FFE3B8');
  return (
    <g>
      <defs>
        <filter id={blur} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation={kind === 'dust' ? 1.6 : 1} />
        </filter>
      </defs>
      <g filter={kind === 'rain' ? undefined : `url(#${blur})`}>
        {Array.from({length: n}).map((_, i) => {
          if (kind === 'rain') {
            const ph = loopPhase(frame, durationInFrames, 60 / randRange(`rn-s-${i}`, 0.8, 1.3), rand(`rn-o-${i}`));
            const x0 = randRange(`rn-x-${i}`, -300, W);
            const y = -100 + ph * (H + 200);
            const x = x0 + y * 0.28;
            return <line key={i} x1={x} y1={y} x2={x - 14} y2={y - 50} stroke={col} strokeWidth={2} opacity={0.35} />;
          }
          const rise = loopPhase(frame, durationInFrames, randRange(`pt-p-${i}`, kind === 'embers' ? 140 : 700, kind === 'embers' ? 260 : 1500), rand(`pt-o-${i}`));
          const sway = Math.sin(loopPhase(frame, durationInFrames, randRange(`pt-s-${i}`, 120, 300), rand(`pt-so-${i}`)) * Math.PI * 2);
          const x = randRange(`pt-x-${i}`, 0, W) + sway * randRange(`pt-a-${i}`, 8, 40);
          const y = H + 40 - rise * (H + 120);
          const r = kind === 'embers' ? randRange(`pt-r-${i}`, 2, 5) : randRange(`pt-r-${i}`, 1.5, 4);
          const tw = kind === 'sparkles' ? 0.5 + 0.5 * Math.sin((rise * 9 + i) * Math.PI) : 1;
          const fade = kind === 'embers' ? 1 - rise : Math.sin(rise * Math.PI);
          return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={randRange(`pt-op-${i}`, 0.35, 0.85) * tw * fade} />;
        })}
      </g>
    </g>
  );
};

/**
 * Etalonaje por mood: lavado de color (soft-light), viñeta teñida y grano de película.
 * El grano cambia de patrón cada 2 frames (semilla determinista → render reproducible).
 */
export const Grade: React.FC<{mood: MoodPreset}> = ({mood}) => {
  const frame = useCurrentFrame();
  const grainId = useSvgId('grain');
  const seed = Math.floor(frame / 2) % 97;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: mood.grade.wash, opacity: mood.grade.washOpacity, mixBlendMode: 'soft-light'}} />
      {/* Bloom: halo de la fuente de luz (sol, luna, ventana) que "quema" un poco el aire a su alrededor. */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${mood.light.x}px ${mood.light.y}px, ${mood.light.color} 0%, rgba(0,0,0,0) 34%)`,
          opacity: 0.16 + 0.22 * mood.light.intensity,
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 62% at 50% 52%, rgba(0,0,0,0) 50%, ${mood.grade.vignette} 100%)`}} />
      {mood.grade.grain > 0 && (
        <SvgStage style={{opacity: mood.grade.grain, mixBlendMode: 'overlay'}}>
          <defs>
            <filter id={grainId} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={seed} stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <rect x={0} y={0} width={W} height={H} filter={`url(#${grainId})`} />
        </SvgStage>
      )}
    </AbsoluteFill>
  );
};
