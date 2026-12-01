/** Hoja del elenco moderno Toon Glass: personajes (vestuario = personaje) y poses/posturas. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {EnvironmentBack, SceneLightProvider, type EnvironmentSpec} from '../environment/Environment';
import type {RigConfig} from '../data/types';
import {CastContext} from '../characters/castContext';

const CAST: (RigConfig & {label: string})[] = [
  {role: 'male', outfit: 'tshirt-jeans', x: 0, y: 0, label: 'Mateo', face: {expr: 'smug'}},
  {role: 'female', outfit: 'dress', x: 0, y: 0, label: 'Sofía', face: {expr: 'smile'}},
  {role: 'male', outfit: 'hoodie-jeans', x: 0, y: 0, label: 'Dani', face: {expr: 'joy'}},
  {role: 'female', outfit: 'top-skirt', x: 0, y: 0, label: 'Lucía', face: {expr: 'laugh'}},
  {role: 'male', outfit: 'jacket-jeans', x: 0, y: 0, label: 'Tomás', face: {expr: 'determined'}},
  {role: 'female', outfit: 'jacket-jeans', x: 0, y: 0, label: 'Vale', face: {expr: 'doubt'}},
  {role: 'female', outfit: 'hoodie-jeans', x: 0, y: 0, label: 'Noa', face: {expr: 'peace'}},
  {role: 'female', outfit: 'tshirt-jeans', x: 0, y: 0, label: 'Ana', face: {expr: 'love'}},
];

const POSES: (RigConfig & {label: string})[] = [
  {role: 'male', x: 0, y: 0, pose: 'kneelPray', label: 'kneelPray', face: {expr: 'pray'}},
  {role: 'female', x: 0, y: 0, pose: 'praise', label: 'praise', face: {expr: 'joy'}, heartGlow: 1},
  {role: 'male', x: 0, y: 0, pose: 'think', label: 'think', face: {expr: 'doubt'}},
  {role: 'female', x: 0, y: 0, posture: 'sitting', leftArmAngle: 20, rightArmAngle: 20, leftElbow: -70, rightElbow: -70, label: 'sentada', face: {expr: 'sad'}},
  {role: 'male', x: 0, y: 0, view: 'profile', posture: 'walking', walkPhase: 0.25, label: 'walk (perfil)', face: {expr: 'determined'}},
  {role: 'female', x: 0, y: 0, view: 'profile', pose: 'kneelPray', label: 'kneelPray (perfil)', face: {expr: 'pray'}},
  {role: 'male', x: 0, y: 0, posture: 'sitting', view: 'profile', label: 'sentado (perfil)', face: {expr: 'neutral'}},
  {role: 'female', x: 0, y: 0, pose: 'shrug', label: 'shrug', face: {expr: 'worried', fx: [{kind: 'sweat', at: -0.3}]}},
];

export const CastSheet: React.FC<{sheet?: 'cast' | 'poses'; mood?: EnvironmentSpec['mood']}> = ({sheet = 'cast', mood = 'sunset'}) => {
  const list = sheet === 'cast' ? CAST : POSES;
  const env: EnvironmentSpec = {mood, particles: 'none'};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CastContext.Provider value="modern">
        <SceneLightProvider spec={env}>
          <EnvironmentBack spec={{...env, bokeh: false}} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            {list.map((c, i) => {
              const cx = (i % 4) * 270 + 135;
              const cy = Math.floor(i / 4) * 900 + 860;
              return (
                <g key={i}>
                  <SilhouetteRig {...c} x={cx} y={cy} scale={0.88} />
                  <text x={cx} y={cy + 52} fill="#fff" fontSize={34} fontFamily="sans-serif" fontWeight={800} textAnchor="middle" stroke="#1D1530" strokeWidth={6} paintOrder="stroke">
                    {c.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </SceneLightProvider>
      </CastContext.Provider>
    </AbsoluteFill>
  );
};
