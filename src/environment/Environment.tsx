import React from 'react';
import {MOODS, type MoodName, type MoodPreset, type SceneLight} from './moods';
import {SvgStage} from '../components/SvgStage';
import {Sky} from './Sky';
import {FarLayer, Ground, Wall} from './Terrain';
import {Haze, Grade, Particles} from './Atmosphere';
import {Candle, LitHouse, SpotCone} from './LightProps';
import {SceneLightContext} from './lightContext';
import {Prop, type PropPlacement} from '../props/Props';
import {AmbientParticles} from '../effects/Effects';
import {Bokeh, DepthGroup} from './depth';

export type EnvPropSpec =
  | {kind: 'candle'; x: number; y: number; scale?: number; height?: number}
  | {kind: 'house'; x: number; y: number; scale?: number; family?: number; doorOpen?: boolean}
  | {kind: 'spot'; x: number; topY: number; bottomY: number; topW?: number; bottomW?: number; color?: string; opacity?: number}
  /** Cualquier objeto de la biblioteca de props (arbol, fogata, tumba...). */
  | ({kind: 'prop'; prop: PropPlacement['kind']} & Omit<PropPlacement, 'kind'>);

/** Ambiente de una escena (en scriptData: `environment: {mood: 'sunset', props: [...]}`). */
export interface EnvironmentSpec {
  mood: MoodName;
  /** Ajustes puntuales sobre el preset (cielo, sol, suelo…). */
  overrides?: Partial<Omit<MoodPreset, 'light'>>;
  /** Ajustes de la luz que reciben los personajes. */
  light?: Partial<SceneLight>;
  props?: EnvPropSpec[];
  /** Cambia o quita ('none') las partículas del preset. */
  particles?: MoodPreset['particles'] | 'none';
  /** false = sin etalonaje (lavado, viñeta, grano). */
  grade?: boolean;
  /** false = sin orbes de luz desenfocados en primer plano. */
  bokeh?: boolean;
}

export const resolveMood = (spec: EnvironmentSpec): MoodPreset => {
  const base = MOODS[spec.mood];
  return {
    ...base,
    ...spec.overrides,
    light: {...base.light, ...spec.light},
    particles: spec.particles === 'none' ? undefined : (spec.particles ?? base.particles),
  };
};

/** Capas de fondo: cielo/pared, terreno lejano, bruma, suelo y fuentes de luz. */
export const EnvironmentBack: React.FC<{spec: EnvironmentSpec}> = ({spec}) => {
  const mood = resolveMood(spec);
  return (
    <SvgStage>
      {/* Profundidad: el cielo casi no se mueve, lo lejano poco, el suelo y la escena enteros. */}
      <DepthGroup d={0.15} drift={-10} over={1.035}>
        <Sky mood={mood} />
      </DepthGroup>
      <DepthGroup d={0.45} drift={-18} over={1.03}>
        <FarLayer mood={mood} />
      </DepthGroup>
      <DepthGroup d={0.7} drift={-14} over={1.02}>
        <Wall mood={mood} />
      </DepthGroup>
      <DepthGroup d={0.55} drift={-18} over={1.03}>
        <Haze mood={mood} />
      </DepthGroup>
      <Ground mood={mood} />
      {(spec.props ?? []).map((p, i) => {
        if (p.kind === 'candle') return <Candle key={i} x={p.x} y={p.y} scale={p.scale} height={p.height} seed={i} />;
        if (p.kind === 'house') return <LitHouse key={i} x={p.x} y={p.y} scale={p.scale} family={p.family} doorOpen={p.doorOpen} />;
        if (p.kind === 'prop') {
          const {prop, kind: _k, ...rest} = p;
          return <Prop key={i} kind={prop} {...rest} />;
        }
        return <SpotCone key={i} {...p} />;
      })}
    </SvgStage>
  );
};

/** Capas delanteras: partículas y etalonaje (por encima de la escena, debajo de la interfaz). */
export const EnvironmentFront: React.FC<{spec: EnvironmentSpec}> = ({spec}) => {
  const mood = resolveMood(spec);
  return (
    <>
      {spec.bokeh !== false && (
        <SvgStage>
          <Bokeh color={mood.light.color} strength={0.6 + 0.5 * mood.light.intensity} />
        </SvgStage>
      )}
      {mood.particles && (
        <SvgStage>
          {mood.particles === 'snow' || mood.particles === 'petals' || mood.particles === 'fireflies' ? (
            <AmbientParticles kind={mood.particles} />
          ) : (
            <Particles kind={mood.particles} />
          )}
        </SvgStage>
      )}
      {spec.grade !== false && <Grade mood={mood} />}
    </>
  );
};

/** Provee la luz de la escena a los personajes que haya dentro. */
export const SceneLightProvider: React.FC<{spec?: EnvironmentSpec; children: React.ReactNode}> = ({spec, children}) => (
  <SceneLightContext.Provider value={spec ? resolveMood(spec).light : null}>{children}</SceneLightContext.Provider>
);
