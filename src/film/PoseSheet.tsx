/** Hoja de poses del kit (revisión): poses, expresiones, la Voz, la vela y los estados de CULPA (mancha, chaqueta, lavado). */
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Candle, DayCounter, Figure, Voice} from './kit';

export const PoseSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#22303f'}}>
      <Img src={staticFile('film/plate-bedroom-flat.webp')} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35}} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {/* fila 1: poses de SOLEDAD */}
        <Figure id="a" pose="stand" x={170} y={480} s={0.5} t={t} expr="neutral" />
        <Figure id="b" pose="walk" x={400} y={480} s={0.5} t={t} expr="sad" stain={0.35} />
        <Figure id="c" pose="sitBed" x={630} y={480} s={0.5} t={t} expr="sad" phone />
        <Figure id="d" pose="floorHug" x={860} y={480} s={0.5} t={t} expr="cry" tear={0.5} />
        <Figure id="e" pose="kneel" x={1100} y={480} s={0.5} t={t} expr="sad" heart={0.8} />
        <Voice x={1350} y={480} s={0.5} body={0.85} eyes={1} />
        <Candle x={1500} y={480} s={0.7} t={t} />
        {/* fila 2: CULPA */}
        <Figure id="g" pose="sitBed" x={170} y={1000} s={0.55} t={t} expr="sad" stain={0.35} rub />
        <Figure id="h" pose="sitBed" x={420} y={1000} s={0.55} t={t} expr="sad" stain={0.7} jacket />
        <Figure id="i" pose="floorHug" x={670} y={1000} s={0.55} t={t} expr="cry" stain={0.95} />
        <Figure id="j" pose="kneel" x={930} y={1000} s={0.55} t={t} expr="sad" stain={0.85} openArms={0} />
        <Figure id="k" pose="kneel" x={1200} y={1000} s={0.55} t={t} expr="sad" stain={0.85} openArms={1} />
        <Figure id="l" pose="kneel" x={1450} y={1000} s={0.55} t={t} expr="neutral" stain={0.85} openArms={1} wash={0.5} heart={0.7} />
        <Figure id="m" pose="stand" x={1720} y={1000} s={0.55} t={t} expr="smile" openArms={1} heart={1} />
      </svg>
      <DayCounter day={47} />
    </AbsoluteFill>
  );
};
