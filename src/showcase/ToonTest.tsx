/** Comparación de estilos de personaje en el mismo plano: A = cristal neón anterior con cara, D = elenco Toon Glass. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {SvgStage} from '../components/SvgStage';
import {EnvironmentBack, EnvironmentFront, SceneLightProvider, type EnvironmentSpec} from '../environment/Environment';
import {DepthContext} from '../environment/depth';
import {CastContext} from '../characters/castContext';

const ENV: EnvironmentSpec = {mood: 'sunset'};
const Z = 1.22;
const FOCUS = {x: 540, y: 1130};

export const ToonTest: React.FC<{variant: 'A' | 'D'; label?: boolean}> = ({variant, label = true}) => (
  <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translate(540px, 960px) scale(${Z}) translate(${-FOCUS.x}px, ${-FOCUS.y}px)`, transformOrigin: '0 0'}}>
      <DepthContext.Provider value={{zoom: Z, progress: 0.3}}>
        <SceneLightProvider spec={ENV}>
          <EnvironmentBack spec={{...ENV, bokeh: false}} />
          <SvgStage>
            {variant === 'A' ? (
              <>
                <SilhouetteRig role="male" outfit="tshirt-jeans" look="glass" x={330} y={1480} scale={0.95} headScale={1.35} pose="shrug" face={{expr: 'doubt', gaze: [0.8, 0], blink: false}} />
                <SilhouetteRig role="female" outfit="dress" look="glass" x={760} y={1480} scale={0.95} headScale={1.35} flipHorizontal pose="beckon" face={{expr: 'smile', gaze: [-0.8, 0], blink: false}} heartGlow={0.6} />
              </>
            ) : (
              <CastContext.Provider value="modern">
                <SilhouetteRig role="male" x={355} y={1480} scale={0.92} pose="shrug" headTilt={-6} torsoLean={-3} face={{expr: 'doubt', gaze: [0.8, 0], blink: false}} heartGlow={0} />
                <SilhouetteRig role="female" x={790} y={1480} scale={0.9} flipHorizontal pose="offer" headTilt={7} torsoLean={4} face={{expr: 'smile', gaze: [0.8, 0], blink: false}} heartGlow={0.8} />
              </CastContext.Provider>
            )}
          </SvgStage>
        </SceneLightProvider>
      </DepthContext.Provider>
    </AbsoluteFill>
    <EnvironmentFront spec={ENV} />
    {label && (
      <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 3px 10px #000'}}>
        {variant === 'A' ? 'A · anterior (cristal + cara)' : 'D · Toon Glass'}
      </div>
    )}
  </AbsoluteFill>
);
