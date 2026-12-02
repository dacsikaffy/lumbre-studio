/** Prueba del set del parque: grúa hacia atrás con Sofía en la cima al atardecer. */
import React from 'react';
import {Stage3D} from './Stage3D';
import {CamPath} from './camera';
import {PARK_SUNSET, ParkSunsetSet, parkHeight} from './ParkSunset';

const PATH = new CamPath({pos: [0.4, 1.4, 3.0], target: [0, 1.3, -0.2], fov: 40}).crane(5, {up: 1.6, back: 5.5, target: [0, 1.6, -6], fov: 46});

export const ParkTest: React.FC = () => (
  <Stage3D
    path={PATH}
    set={<ParkSunsetSet />}
    fog={{color: PARK_SUNSET.fog, near: 12, far: 70}}
    light={{pos: PARK_SUNSET.sun, color: PARK_SUNSET.sunColor, ambient: PARK_SUNSET.ambient, intensity: 0.95}}
    grade={{wash: '#FF9A5A', washOpacity: 0.1, vignette: 0.45}}
    cast={() => [{at: [0, parkHeight(0, -0.2), -0.2], rig: {role: 'female', face: {expr: 'joy'}, heartGlow: 0.8, pose: 'praise'}}]}
  />
);
