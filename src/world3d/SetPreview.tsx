/** Vista previa de un set y su variante (revisión): plano general con órbita lenta y Sofía de pie. */
import React from 'react';
import {Stage3D} from './Stage3D';
import {CamPath} from './camera';
import {SETS, setVariant, type SetName} from './sets';
import type {V3} from './core';

export const SetPreview: React.FC<{set: SetName; variant?: string; cam?: {pos: V3; target: V3; fov: number}; actor?: V3}> = ({set, variant, cam, actor}) => {
  const v = setVariant(set, variant);
  const L = SETS[set].look(v);
  const c = cam ?? {pos: [0.6, 1.5, 3.6] as V3, target: [0, 1.0, -1.0] as V3, fov: 50};
  const path = new CamPath(c).orbit(5, {center: c.target, degrees: 10});
  return (
    <Stage3D
      path={path}
      set={SETS[set].node(v)}
      fog={L.fog}
      light={L.light}
      grade={L.grade}
      cast={() => (actor ? [{at: actor, height: 1.65, rig: {role: 'female', face: {expr: 'neutral'}, heartGlow: 0.5}}] : [])}
    />
  );
};
