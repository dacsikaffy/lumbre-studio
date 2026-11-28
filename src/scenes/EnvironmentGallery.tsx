import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SvgStage} from '../components/SvgStage';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {EnvironmentBack, EnvironmentFront, SceneLightProvider, type EnvironmentSpec} from '../environment/Environment';
import {MOODS, type MoodName} from '../environment/moods';
import {CastContext, type Cast} from '../characters/castContext';
import {FONT_FAMILY} from '../utils/fonts';

export type EnvironmentGalleryProps = {moods?: MoodName[]; cast?: Cast};

/** Todos los ambientes en una cuadrícula 4×4 (cada celda es un lienzo 1080×1920 a 1/4), con una pareja de referencia. */
export const EnvironmentGallery: React.FC<EnvironmentGalleryProps> = ({moods = Object.keys(MOODS) as MoodName[], cast = 'modern'}) => {
  const cols = 4;
  const s = 1080 / cols / 1080;
  return (
    <AbsoluteFill style={{background: '#050507'}}>
      <CastContext.Provider value={cast}>
        {moods.map((m, i) => {
          const spec: EnvironmentSpec = {mood: m};
          return (
            <div key={m} style={{position: 'absolute', left: (i % cols) * 270, top: Math.floor(i / cols) * 480, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: '0 0', overflow: 'hidden'}}>
              <EnvironmentBack spec={spec} />
              <SceneLightProvider spec={spec}>
                <SvgStage>
                  <SilhouetteRig role="male" x={380} y={1440} scale={0.95} pose="offer" />
                  <SilhouetteRig role="female" x={700} y={1440} scale={0.92} flipHorizontal />
                </SvgStage>
              </SceneLightProvider>
              <EnvironmentFront spec={spec} />
              <div style={{position: 'absolute', top: 40, width: 1080, textAlign: 'center', fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 90, color: '#FFFFFF', textShadow: '0 6px 24px rgba(0,0,0,0.7)'}}>{m}</div>
            </div>
          );
        })}
      </CastContext.Provider>
    </AbsoluteFill>
  );
};
