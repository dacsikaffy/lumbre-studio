/** First Frame profile picture: Leo, head and shoulders, centered for the circle crop. Render as a still (1080×1080). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {VinylPerson, UDM} from './characters/VinylPerson';

export const Avatar: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #2A2F3A 0%, #15171C 55%, #0B0C0F 100%)`}}>
    {/* lime ring just inside the circle crop */}
    <div style={{position: 'absolute', left: 60, top: 60, width: 960, height: 960, borderRadius: '50%', border: `10px solid ${UDM.lime}`, opacity: 0.9, boxShadow: `0 0 60px ${UDM.lime}55`}} />
    <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{position: 'absolute'}}>
      <defs>
        <clipPath id="avatar-circle">
          <circle cx={540} cy={540} r={470} />
        </clipPath>
      </defs>
      <g clipPath="url(#avatar-circle)">
        <VinylPerson role="male" x={540} y={2290} scale={2.95} rigStyle="udm-vinyl" lively={0} breathe={0} face={{expr: 'smug', gaze: [0.15, 0], blink: false}} />
      </g>
    </svg>
  </AbsoluteFill>
);
