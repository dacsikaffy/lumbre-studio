/** Hoja de revisión: todas las expresiones de cara en el elenco moderno y en el de túnica (1080x1920). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {SceneLightProvider} from '../environment/Environment';
import {FACE_PRESETS, type FaceExpr} from '../characters/Face';

const EXPRS = Object.keys(FACE_PRESETS) as FaceExpr[];

export const FaceSheet: React.FC<{robe?: boolean; headScale?: number}> = ({robe = false, headScale = 1.45}) => (
  <AbsoluteFill style={{background: 'linear-gradient(#2a2350, #6b3a6e 60%, #e0875a)'}}>
    <SceneLightProvider spec={{mood: 'sunset'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {EXPRS.map((e, i) => {
          const cx = (i % 4) * 270 + 135;
          const cy = Math.floor(i / 4) * 480;
          const fx = e === 'furious' ? [{kind: 'steam' as const, at: -0.5}] : e === 'worried' ? [{kind: 'sweat' as const, at: -0.3}] : e === 'cry' ? [{kind: 'tear' as const, at: -0.4}] : e === 'joy' ? [{kind: 'sparkle' as const, at: -0.4}] : e === 'love' ? [{kind: 'hearts' as const, at: -0.4}] : [];
          return (
            <g key={e}>
              <clipPath id={`fs-${i}`}>
                <rect x={cx - 135} y={cy} width={270} height={480} />
              </clipPath>
              <g clipPath={`url(#fs-${i})`}>
                <SilhouetteRig
                  role={i % 2 ? 'female' : 'male'}
                  outfit={robe ? 'robe' : i % 2 ? 'dress' : 'tshirt-jeans'}
                  x={cx}
                  y={cy + 1500}
                  scale={2.1}
                  headScale={headScale}
                  face={{expr: e, gaze: [0, 0], blink: false, fx, fill: e === 'furious' ? {color: '#8E4BD8', amount: 0.7} : e === 'peace' ? {color: '#FFC14D', amount: 0.45} : undefined}}
                />
              </g>
              <text x={cx} y={cy + 465} fill="#fff" fontSize={30} fontFamily="sans-serif" fontWeight={700} textAnchor="middle">
                {e}
              </text>
            </g>
          );
        })}
      </svg>
    </SceneLightProvider>
  </AbsoluteFill>
);
