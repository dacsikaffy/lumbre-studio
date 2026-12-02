/**
 * HS-StyleFrame (1080×1920 still): the reference video's look rebuilt in code —
 * a man in profile walking past a cream wall with venetian-blind light, a dark doorway,
 * a long hard shadow thrown toward the viewer, paper grain.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LOOKS, PaperGrain} from './CastLineup';
import {Figure, SilhouetteFilter, shadowMatrix, type Pose} from './characters/Figure';
import {smooth} from './characters/geom';
import {HS} from './style';

export const WALK: Pose = {
  turn: 0,
  lean: 3,
  legL: {a: 24, b: -6},
  legR: {a: -20, b: 16},
  frontLeg: 'L',
  footL: -12,
  footR: 22,
  armL: {a: -16, b: 10},
  armR: {a: 18, b: 14},
  armBehind: ['L'],
  handL: 'relaxed',
  handR: 'relaxed',
  head: -2,
};

/** Diagonal slats of light on the wall (rising to the right). */
const Blinds: React.FC<{x: number; y: number; w: number; n: number; gap: number; thick: number; slope: number}> = ({x, y, w, n, gap, thick, slope}) => (
  <g fill="#F6EEDB" opacity={0.75}>
    {Array.from({length: n}, (_, i) => {
      const y0 = y + i * gap;
      return <path key={i} d={smooth([[x, y0, 1], [x + w, y0 - w * slope, 1], [x + w, y0 - w * slope + thick, 1], [x, y0 + thick, 1]])} />;
    })}
  </g>
);

export const StyleFrame: React.FC = () => {
  const W = 1080, H = 1920;
  const floorY = 1380;
  const ground = 1700;
  const scale = 1.5;
  return (
    <AbsoluteFill style={{background: HS.wall}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <SilhouetteFilter id="sf-sil" />
          <linearGradient id="sf-wall" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#CDBE9F" />
            <stop offset="0.55" stopColor={HS.wall} />
            <stop offset="1" stopColor="#E4D6B9" />
          </linearGradient>
          <g id="sf-man">
            <Figure id="sf-man-fig" look={LOOKS.fedora} pose={WALK} />
          </g>
        </defs>
        {/* wall + floor */}
        <rect width={W} height={floorY} fill="url(#sf-wall)" />
        <Blinds x={120} y={760} w={980} n={9} gap={62} thick={30} slope={0.42} />
        {/* doorway (right) with a waiting silhouette */}
        <path d={smooth([[820, 420, 1], [1080, 420, 1], [1080, floorY, 1], [820, floorY, 1]])} fill="#3A2418" />
        <path d={smooth([[866, 560, 1], [1080, 560, 1], [1080, floorY, 1], [866, floorY, 1]])} fill="#8B6A43" opacity={0.55} />
        <g transform={`translate(965 ${floorY}) scale(0.62)`} opacity={0.95}>
          <Figure id="sf-door" look={{...LOOKS.fedora, skin: '#1A120D', skinShade: '#1A120D', top: {...LOOKS.fedora.top, color: '#1A120D', shade: '#1A120D', line: '#1A120D'}, legs: {kind: 'trousers', color: '#1A120D', shade: '#1A120D'}, under: {kind: 'turtleneck', color: '#1A120D'}, head: {hat: {kind: 'fedora', color: '#1A120D', band: '#1A120D'}, hair: '#1A120D'}}} pose={{legL: {a: -2, b: 1}, legR: {a: 2, b: -1}, armL: {a: -3, b: 2}, armR: {a: 3, b: -2}, turn: 0.5}} />
        </g>
        <rect y={floorY} width={W} height={H - floorY} fill={HS.floor} />
        <rect y={floorY} width={W} height={6} fill="#D6C6A6" />
        {/* light on the floor from the blinds */}
        <g fill="#FBF4E4" opacity={0.6}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={smooth([[420 + i * 90, floorY + 40 + i * 60, 1], [1080, floorY + 10 + i * 60, 1], [1080, floorY + 34 + i * 60, 1], [440 + i * 90, floorY + 70 + i * 60, 1]])} />
          ))}
        </g>
        {/* cast shadow toward the viewer, then the man */}
        <g transform={`translate(430 ${ground}) scale(${scale})`}>
          <use href="#sf-man" transform={shadowMatrix(-0.75, 0.34, 0)} filter="url(#sf-sil)" />
          <use href="#sf-man" />
        </g>
      </svg>
      <PaperGrain seed={5} opacity={0.2} />
    </AbsoluteFill>
  );
};
