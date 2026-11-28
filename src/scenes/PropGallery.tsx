import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SvgStage} from '../components/SvgStage';
import {MainCanvas} from '../components/MainCanvas';
import {EnvironmentBack, EnvironmentFront, type EnvironmentSpec} from '../environment/Environment';
import {PROPS, Prop, type PropKind} from '../props/Props';
import {FONT_FAMILY} from '../utils/fonts';

export type PropGalleryProps = {kinds?: PropKind[]; environment?: EnvironmentSpec | null};

/** Galería de props para revisar la biblioteca en Studio (el estado `t` se anima de 0 a 1 en bucle). */
export const PropGallery: React.FC<PropGalleryProps> = ({kinds = Object.keys(PROPS) as PropKind[], environment = {mood: 'interior', particles: 'none'}}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = 0.5 - 0.5 * Math.cos((frame / durationInFrames) * Math.PI * 2);
  const cols = 5;
  const rows = Math.ceil(kinds.length / cols);
  const cw = 1080 / cols;
  const ch = 1920 / rows;
  const sc = Math.min(cw / 300, ch / 330);
  return (
    <MainCanvas>
      {environment && <EnvironmentBack spec={environment} />}
      <SvgStage>
        {kinds.map((k, i) => (
          <Prop key={k} kind={k} x={(i % cols) * cw + cw / 2} y={Math.floor(i / cols) * ch + ch - 30} scale={sc} t={t} />
        ))}
      </SvgStage>
      {environment && <EnvironmentFront spec={{...environment, grade: false}} />}
      <AbsoluteFill>
        {kinds.map((k, i) => (
          <div key={k} style={{position: 'absolute', left: (i % cols) * cw, top: Math.floor(i / cols) * ch + 8, width: cw, textAlign: 'center', fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,0.85)'}}>
            {k}
          </div>
        ))}
      </AbsoluteFill>
    </MainCanvas>
  );
};
