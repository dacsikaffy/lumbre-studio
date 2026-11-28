import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Role} from '../data/types';
import {SvgStage} from '../components/SvgStage';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {MainCanvas} from '../components/MainCanvas';
import {EnvironmentBack, EnvironmentFront, SceneLightProvider, type EnvironmentSpec} from '../environment/Environment';
import {POSES, type PoseName} from '../characters/poses';
import {FONT_FAMILY} from '../utils/fonts';

export type CharacterSheetProps = {
  /** Mundo de fondo (sin él se ve el estilo "neón" sobre el lienzo oscuro). */
  environment?: EnvironmentSpec | null;
  poses?: PoseName[];
  roles?: Role[];
  /** 'robe' = elenco bíblico · 'modern' = camiseta y vaqueros / vestido. */
  cast?: 'robe' | 'modern';
  view?: 'front' | 'profile';
  /** Fase de caminata (posture 'walking' en perfil). */
  walk?: boolean;
};

const ALL = Object.keys(POSES) as PoseName[];

/** Hoja de personaje: cuadrícula de poses para revisar el diseño en Studio. */
export const CharacterSheet: React.FC<CharacterSheetProps> = ({environment = {mood: 'sunset'}, poses = ALL.slice(0, 12), roles = ['male', 'female'], cast = 'robe', view = 'front', walk = false}) => {
  const cols = 3;
  const cellW = 1080 / cols;
  const rows = Math.ceil(poses.length / cols);
  const cellH = 1920 / rows;
  const sc = Math.min(cellW / 420, cellH / 760);
  const content = (
    <SvgStage>
      {poses.map((p, i) => {
        const cx = (i % cols) * cellW + cellW / 2;
        const cy = Math.floor(i / cols) * cellH + cellH - 30;
        const role = roles[i % roles.length];
        const outfit = cast === 'modern' ? (role === 'female' ? 'dress' : 'tshirt-jeans') : undefined;
        return (
          <SilhouetteRig
            key={p + i}
            role={role}
            x={cx}
            y={cy}
            scale={sc}
            pose={walk ? undefined : p}
            posture={walk ? 'walking' : undefined}
            walkPhase={walk ? (i % cols) / cols : undefined}
            outfit={outfit}
            view={view}
            heartGlow={p === 'pray' || p === 'praise' ? 0.6 : 0}
          />
        );
      })}
    </SvgStage>
  );
  return (
    <MainCanvas>
      {environment && <EnvironmentBack spec={environment} />}
      <SceneLightProvider spec={environment ?? undefined}>{content}</SceneLightProvider>
      {environment && <EnvironmentFront spec={environment} />}
      <AbsoluteFill>
        {poses.map((p, i) => (
          <div
            key={p}
            style={{
              position: 'absolute',
              left: (i % cols) * cellW,
              top: Math.floor(i / cols) * cellH + 14,
              width: cellW,
              textAlign: 'center',
              fontFamily: FONT_FAMILY,
              fontWeight: 600,
              fontSize: 26,
              color: 'rgba(255,255,255,0.8)',
            }}
          >
            {p}
          </div>
        ))}
      </AbsoluteFill>
    </MainCanvas>
  );
};

type Person = {role: Role; outfit: NonNullable<import('../data/types').SilhouetteRigProps['outfit']>; hair?: import('../data/types').SilhouetteRigProps['hair']; build?: 'slim' | 'regular' | 'broad'; label: string};

const WARDROBE: Person[] = [
  {role: 'male', outfit: 'tshirt-jeans', hair: 'short', label: 'tee · short'},
  {role: 'male', outfit: 'hoodie-jeans', hair: 'curly', build: 'slim', label: 'hoodie · curly · slim'},
  {role: 'male', outfit: 'jacket-jeans', hair: 'buzz', build: 'broad', label: 'jacket · buzz · broad'},
  {role: 'female', outfit: 'dress', hair: 'long', label: 'dress · long'},
  {role: 'female', outfit: 'top-skirt', hair: 'ponytail', label: 'top+skirt · ponytail'},
  {role: 'female', outfit: 'hoodie-jeans', hair: 'bun', build: 'slim', label: 'hoodie · bun · slim'},
  {role: 'female', outfit: 'jacket-jeans', hair: 'curly', label: 'jacket · curly'},
  {role: 'male', outfit: 'hoodie-jeans', hair: 'short', build: 'broad', label: 'hoodie · broad'},
  {role: 'female', outfit: 'top-skirt', hair: 'bun', build: 'broad', label: 'top+skirt · bun · broad'},
];

/** Hoja de vestuario del elenco moderno: atuendos, peinados y complexiones. */
export const WardrobeSheet: React.FC<{environment?: EnvironmentSpec | null; view?: 'front' | 'profile'}> = ({environment = null, view = 'front'}) => {
  const cols = 3;
  const cellW = 1080 / cols;
  const cellH = 1920 / 3;
  const sc = Math.min(cellW / 420, cellH / 760);
  return (
    <MainCanvas>
      {environment && <EnvironmentBack spec={environment} />}
      <SceneLightProvider spec={environment ?? undefined}>
        <SvgStage>
          {WARDROBE.map((w, i) => (
            <SilhouetteRig key={i} role={w.role} outfit={w.outfit} hair={w.hair} build={w.build} view={view} x={(i % cols) * cellW + cellW / 2} y={Math.floor(i / cols) * cellH + cellH - 30} scale={sc} pose={i % 3 === 1 ? 'offer' : 'idle'} />
          ))}
        </SvgStage>
      </SceneLightProvider>
      {environment && <EnvironmentFront spec={environment} />}
      <AbsoluteFill>
        {WARDROBE.map((w, i) => (
          <div key={i} style={{position: 'absolute', left: (i % cols) * cellW, top: Math.floor(i / cols) * cellH + 12, width: cellW, textAlign: 'center', fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,0.85)'}}>
            {w.label}
          </div>
        ))}
      </AbsoluteFill>
    </MainCanvas>
  );
};
