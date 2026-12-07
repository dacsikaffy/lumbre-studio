/** Vista previa de un set y su variante (revisión): órbita lenta, primer plano, figurantes y personajes opcionales. */
import React from 'react';
import {Stage3D, type Actor3D} from './Stage3D';
import {CamPath} from './camera';
import {SETS, setVariant, shadowsOf, type SetDef, type SetName} from './sets';
import type {V3} from './core';
import {Weather, withMood, type Mood, type WeatherSpec} from './kits';
import {Bus, type BusSpec} from './Bus';

type PreviewActor = {at: V3; role: 'male' | 'female'; sit?: number; kneel?: number; facing?: V3; name?: string; reach?: Actor3D['reach']; pose?: string};

export const SetPreview: React.FC<{set: SetName; variant?: string; cam?: {pos: V3; target: V3; fov: number}; actor?: V3; actors?: PreviewActor[]; noFg?: boolean; weather?: WeatherSpec; mood?: Mood; noPolish?: boolean; noBloom?: boolean; noShadows?: boolean; bus?: BusSpec}> = ({set, variant, cam, actor, actors, noFg, weather, mood, noPolish, noBloom, noShadows, bus}) => {
  const v = setVariant(set, variant);
  const def = SETS[set] as SetDef;
  const L = def.look(v);
  const c = cam ?? {pos: [0.6, 1.5, 3.6] as V3, target: [0, 1.0, -1.0] as V3, fov: 50};
  const path = new CamPath(c).orbit(5, {center: c.target, degrees: 10});
  const list: PreviewActor[] = actors ?? (actor ? [{at: actor, role: 'female'}] : []);
  return (
    <Stage3D
      path={path}
      set={<>{def.node(v)}{weather && <Weather spec={weather} />}{bus && <Bus spec={bus} />}</>}
      foreground={noFg ? undefined : weather || bus ? <>{def.fg?.(v) ?? def.lightsOnly?.(v)}{weather && <Weather spec={weather} />}</> : def.fg?.(v)}
      extras={def.extras?.(v)}
      fog={L.fog}
      light={L.light}
      grade={withMood(L.grade, mood)}
      shadows={noPolish || noShadows ? undefined : shadowsOf(L)}
      bloom={noPolish || noBloom ? false : L.bloom}
      cast={(): Actor3D[] => list.map((a) => ({at: a.at, facing: a.facing, name: a.name, reach: a.reach, height: a.role === 'male' ? 1.8 : 1.65, rig: {role: a.role, sit: a.sit, kneel: a.kneel, pose: a.pose as Actor3D['rig']['pose'], face: {expr: 'smile'}, heartGlow: 0.4}}))}
    />
  );
};
