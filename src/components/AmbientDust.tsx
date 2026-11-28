import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {SvgStage} from './SvgStage';
import {loopPhase, rand, randRange} from '../utils/animation';
import {useSvgId} from '../utils/svg';

/**
 * 40 partículas de polvo luminoso que flotan lentamente.
 * Usan el reloj de loop (nº entero de ciclos) → idénticas en el frame 0 y el último.
 */
export const AmbientDust: React.FC<{count?: number; color?: string}> = ({count = 40, color = '#FDE68A'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const blurId = useSvgId('dust-blur');
  return (
    <SvgStage>
      <defs>
        <filter id={blurId} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={2.2} />
        </filter>
      </defs>
      <g filter={`url(#${blurId})`}>
        {Array.from({length: count}).map((_, i) => {
          const rise = loopPhase(frame, durationInFrames, randRange(`dust-p-${i}`, 900, 1800), rand(`dust-o-${i}`));
          const sway = Math.sin(loopPhase(frame, durationInFrames, randRange(`dust-s-${i}`, 240, 480), rand(`dust-so-${i}`)) * Math.PI * 2);
          const twinkle = 0.5 + 0.5 * Math.sin(loopPhase(frame, durationInFrames, randRange(`dust-t-${i}`, 120, 260), rand(`dust-to-${i}`)) * Math.PI * 2);
          const x = randRange(`dust-x-${i}`, 20, 1060) + sway * randRange(`dust-a-${i}`, 10, 34);
          const y = 2000 - rise * 2120;
          const r = randRange(`dust-r-${i}`, 1.5, 5.5);
          const o = randRange(`dust-op-${i}`, 0.12, 0.5) * (0.55 + 0.45 * twinkle);
          return <circle key={i} cx={x} cy={y} r={r} fill={i % 4 === 0 ? '#BAE6FD' : color} opacity={o} />;
        })}
      </g>
    </SvgStage>
  );
};
