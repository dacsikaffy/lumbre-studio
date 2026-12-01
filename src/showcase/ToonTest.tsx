/** Comparación de estilos de personaje en el mismo plano: A = cristal actual con cara, D = "Toon Glass". */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {SvgStage} from '../components/SvgStage';
import {EnvironmentBack, EnvironmentFront, SceneLightProvider, type EnvironmentSpec} from '../environment/Environment';
import {DepthContext} from '../environment/depth';
import {ToonRig} from '../characters/ToonRig';

const ENV: EnvironmentSpec = {mood: 'sunset'};
const Z = 1.35;
const FOCUS = {x: 540, y: 1130};

export const ToonTest: React.FC<{variant: 'A' | 'D'}> = ({variant}) => (
  <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translate(540px, 960px) scale(${Z}) translate(${-FOCUS.x}px, ${-FOCUS.y}px)`, transformOrigin: '0 0'}}>
      <DepthContext.Provider value={{zoom: Z, progress: 0.3}}>
        <SceneLightProvider spec={ENV}>
          <EnvironmentBack spec={{...ENV, bokeh: false}} />
          <SvgStage>
            {variant === 'A' ? (
              <>
                <SilhouetteRig role="male" outfit="tshirt-jeans" x={330} y={1480} scale={0.95} headScale={1.35} pose="shrug" face={{expr: 'doubt', gaze: [0.8, 0], blink: false}} />
                <SilhouetteRig role="female" outfit="dress" x={760} y={1480} scale={0.95} headScale={1.35} flipHorizontal pose="beckon" face={{expr: 'smile', gaze: [-0.8, 0], blink: false}} heartGlow={0.6} />
              </>
            ) : (
              <>
                <ToonRig who="doubter" x={320} y={1480} scale={1.12} backArm={[-40, 120]} frontArm={[38, 72]} lean={-3} headTilt={-5} hip={-10} face={{expr: 'doubt', gaze: [0.8, 0], blink: false}} heartGlow={0.55} />
                <ToonRig who="friend" x={770} y={1480} scale={1.08} flip backArm={[12, -20]} frontArm={[70, -40]} lean={4} headTilt={6} hip={12} face={{expr: 'smile', gaze: [0.8, 0], blink: false}} heartGlow={0.75} />
              </>
            )}
          </SvgStage>
        </SceneLightProvider>
      </DepthContext.Provider>
    </AbsoluteFill>
    <EnvironmentFront spec={ENV} />
    <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 3px 10px #000'}}>
      {variant === 'A' ? 'A · actual (cristal + cara)' : 'D · Toon Glass'}
    </div>
  </AbsoluteFill>
);
