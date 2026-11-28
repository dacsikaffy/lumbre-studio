import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import type {SceneSpec, SceneTiming} from '../data/types';
import {SceneRenderer, LOOP_SAFE_SCENES} from './SceneRenderer';
import {EnvironmentBack, EnvironmentFront, SceneLightProvider} from '../environment/Environment';
import {DepthContext} from '../environment/depth';
import {TRANSITION_SECONDS, transitionFrame, type TransitionFrame, type TransitionName} from '../engine/transitions';
import {blendDeep, clamp01, easeInOut, lin} from '../utils/animation';
import {SPRING_ELASTIC} from '../utils/theme';
import {secToFrame} from '../utils/time';

const Overlay: React.FC<{o: NonNullable<TransitionFrame['overlay']>}> = ({o}) =>
  o.kind === 'white' ? (
    <AbsoluteFill style={{background: '#FFF8EC', opacity: o.opacity}} />
  ) : (
    <div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: o.x - 160,
        width: 320,
        opacity: o.opacity,
        background: 'linear-gradient(90deg, rgba(255,240,200,0) 0%, rgba(255,240,200,0.85) 50%, rgba(255,240,200,0) 100%)',
        filter: 'blur(6px)',
      }}
    />
  );

const SceneFrame: React.FC<{opacity: number; scale?: number; spec: SceneSpec; focus?: number; tr?: TransitionFrame; camZoom?: number; progress?: number; children: React.ReactNode}> = ({
  opacity,
  scale = 1,
  spec,
  focus = 0,
  tr,
  camZoom = 1,
  progress = 0,
  children,
}) =>
  opacity <= 0.001 ? null : (
    <AbsoluteFill style={{opacity}}>
      <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '50% 58%', ...tr?.style}}>
        {/* Profundidad: el mundo sabe cuánto zoom recibe la escena y cuánto lleva (paralaje + deriva + bokeh). */}
        <DepthContext.Provider value={{zoom: camZoom * scale, progress}}>
          {spec.environment && (
            <AbsoluteFill style={focus > 0.3 ? {filter: `blur(${focus.toFixed(1)}px)`} : undefined}>
              <EnvironmentBack spec={spec.environment} />
            </AbsoluteFill>
          )}
          <SceneLightProvider spec={spec.environment}>{children}</SceneLightProvider>
          {spec.environment && <EnvironmentFront spec={spec.environment} />}
        </DepthContext.Provider>
      </AbsoluteFill>
      {tr?.overlay && <Overlay o={tr.overlay} />}
    </AbsoluteFill>
  );

export interface SceneLayerProps {
  scenes: SceneSpec[];
  frame: number;
  fps: number;
  /** durationInFrames del video (= período del loop). */
  total: number;
  /** Frames del puente de loop (0 = sin loop). */
  bridgeFrames: number;
  /** Zoom de la cámara global (para el paralaje de las capas del mundo). */
  camZoom?: number;
  /** Zoom de dolly por escena (0.05 = de 1.00 a 1.05). 0 lo desactiva. */
  dollyAmount?: number;
  /** Desenfoque del fondo (foco de cámara), en px. */
  focus?: number;
}

const transitionOf = (s: SceneSpec): TransitionName => s.transition ?? 'crossfade';
const transitionFrames = (s: SceneSpec, fps: number) => Math.max(1, Math.round((s.transitionSec ?? TRANSITION_SECONDS[transitionOf(s)]) * fps));

/**
 * Renderiza la escena activa con su transición de entrada y aplica el PUENTE DE LOOP
 * en los últimos `bridgeFrames`:
 *  - Si la última y la primera escena son del mismo tipo "estacionario": morph de props
 *    (posiciones, ángulos, poses…) hacia las props de la primera escena.
 *  - Si no: crossfade hacia la primera escena evaluada en frames negativos
 *    (-bridge..-1), que desemboca exactamente en su frame 0.
 * Todo lo periódico usa el reloj de loop global, así que el frame `total` ≡ frame 0.
 */
export const SceneLayer: React.FC<SceneLayerProps> = ({scenes, frame, fps, total, bridgeFrames, dollyAmount = 0, focus = 0, camZoom = 1}) => {
  if (scenes.length === 0) return null;
  const p = bridgeFrames > 0 ? clamp01((frame - (total - bridgeFrames)) / bridgeFrames) : 0;
  const e = easeInOut(p);
  const first = scenes[0];
  const last = scenes[scenes.length - 1];
  const morph = bridgeFrames > 0 && scenes.length > 1 && first.type === last.type && LOOP_SAFE_SCENES.has(first.type);

  const layers: React.ReactNode[] = [];
  scenes.forEach((s, i) => {
    const start = secToFrame(s.start, fps);
    const end = secToFrame(s.end, fps);
    const isLast = i === scenes.length - 1;
    const next = scenes[i + 1];
    const nextTr = next ? transitionFrames(next, fps) : 0;
    const visibleEnd = isLast ? total : end + nextTr;
    if (frame < start || frame >= visibleEnd) return;
    const local = frame - start;
    const dur = Math.max(1, end - start);
    const skipIntro = start <= 0;
    const name = transitionOf(s);
    const trF = transitionFrames(s, fps);

    // Entrada
    let opacity = 1;
    let tr: TransitionFrame | undefined;
    if (!skipIntro && local < trF) {
      if (name === 'crossfade') opacity = lin(local, 0, trF, 0, 1);
      else tr = transitionFrame(name, local / trF);
    }
    // Salida: si la siguiente escena la cubre (mundo opaco o transición no-fundido), se queda debajo
    // a opacidad completa → sin "bajón" a negro a mitad del cambio.
    const nextCovers = !isLast && !!next && (!!next.environment || transitionOf(next) !== 'crossfade') && secToFrame(next.start, fps) <= end;
    if (!isLast && !nextCovers) opacity *= lin(local, dur, dur + nextTr, 1, 0);

    const introScale = skipIntro || name !== 'crossfade' ? 1 : 0.94 + 0.06 * spring({frame: local, fps, config: SPRING_ELASTIC});
    // Dolly zoom lento y continuo: 1.00 → 1.05 a lo largo de cada escena.
    let dolly = 1 + dollyAmount * clamp01(local / dur);
    let spec = s;
    let progress = clamp01(local / dur);
    if (isLast && bridgeFrames > 0 && p > 0) {
      if (morph) {
        spec = {...s, props: blendDeep(s.props ?? {}, first.props ?? {}, e)} as SceneSpec;
        dolly = dolly + (1 - dolly) * e; // vuelve al encuadre del frame 0
        progress *= 1 - e; // la deriva de paralaje también vuelve
      } else opacity *= 1 - e;
    }
    const scale = introScale * dolly;
    const timing: SceneTiming = {frame: local, durationInFrames: dur, fps, globalFrame: frame, loopTotal: total, skipIntro};
    layers.push(
      <SceneFrame key={`${i}-${s.type}`} opacity={opacity} scale={scale} spec={spec} focus={focus} tr={tr} camZoom={camZoom} progress={progress}>
        <SceneRenderer spec={spec} timing={timing} />
      </SceneFrame>,
    );
  });

  if (bridgeFrames > 0 && !morph && p > 0) {
    const firstDur = Math.max(1, secToFrame(first.end, fps) - secToFrame(first.start, fps));
    const timing: SceneTiming = {frame: frame - total, durationInFrames: firstDur, fps, globalFrame: frame, loopTotal: total, skipIntro: true};
    layers.push(
      <SceneFrame key="loop-in" opacity={e} spec={first} focus={focus} camZoom={camZoom} progress={0}>
        <SceneRenderer spec={first} timing={timing} />
      </SceneFrame>,
    );
  }

  return <>{layers}</>;
};
