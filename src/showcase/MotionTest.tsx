/** Prueba de movimiento del elenco Toon Glass: vida automática (peso, respiración, gestos al hablar, pelo/falda). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {SvgStage} from '../components/SvgStage';
import {EnvironmentBack, EnvironmentFront, SceneLightProvider, type EnvironmentSpec} from '../environment/Environment';
import {DepthContext} from '../environment/depth';
import {CastContext} from '../characters/castContext';
import {poseAt} from '../characters/poses';
import type {FaceKey} from '../characters/Face';

const ENV: EnvironmentSpec = {mood: 'sunset'};
const k = (at: number, expr: FaceKey['expr']): FaceKey => ({at, expr});

export const MotionTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // cámara lenta que nunca se para
  const Z = 1.2 + 0.05 * t;
  const fx = 540 + 10 * Math.sin(t * 0.7);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(540px, 960px) scale(${Z}) translate(${-fx}px, -1130px)`, transformOrigin: '0 0'}}>
        <DepthContext.Provider value={{zoom: Z, progress: t / 6}}>
          <SceneLightProvider spec={ENV}>
            <EnvironmentBack spec={{...ENV, bokeh: false}} />
            <SvgStage>
              <CastContext.Provider value="modern">
                <SilhouetteRig
                  role="male"
                  x={350}
                  y={1480}
                  scale={0.92}
                  pose={poseAt(t, [{at: 0, pose: 'idle'}, {at: 3.1, pose: 'shrug'}, {at: 4.6, pose: 'idle'}])}
                  face={{expr: [k(0, 'neutral'), k(0.9, 'doubt'), k(3.1, 'worried'), k(4.6, 'smile'), k(5.3, 'laugh')], talk: t > 3.0 && t < 4.5 ? 1 : 0, gaze: [0.8, 0]}}
                />
                <SilhouetteRig
                  role="female"
                  x={780}
                  y={1480}
                  scale={0.9}
                  flipHorizontal
                  heartGlow={0.7}
                  face={{expr: [k(0, 'smile'), k(0.4, 'joy'), k(1.3, 'smug'), k(2.4, 'smile'), k(4.4, 'laugh')], talk: t > 0.3 && t < 2.8 ? 1 : 0, gaze: [0.8, 0]}}
                />
              </CastContext.Provider>
            </SvgStage>
          </SceneLightProvider>
        </DepthContext.Provider>
      </AbsoluteFill>
      <EnvironmentFront spec={ENV} />
    </AbsoluteFill>
  );
};
