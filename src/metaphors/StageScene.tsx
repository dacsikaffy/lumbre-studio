/**
 * ESCENARIO de metáforas (tipo de escena 'stage'): una metáfora entera descrita como DATOS.
 *   items   → props de la biblioteca con claves animadas (t, x, y, escala, giro, opacidad, brillo)
 *   actors  → personajes con línea de tiempo de poses y movimiento (caminan solos al desplazarse)
 *   effects → efectos de un disparo (onda, estallido, chispas, destello, humo) en un segundo dado
 *   sounds  → sonidos sueltos (door.open, door.slam, chain.fall…) en un segundo dado
 * Todos los tiempos son segundos LOCALES de la escena. Los efectos emiten eventos (sonido + cámara).
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useSvgId} from '../utils/svg';
import {mixHex} from '../utils/color';
import type {RigConfig, SceneTiming} from '../data/types';
import type {EventType} from '../engine/types';
import {SvgStage} from '../components/SvgStage';
import {SilhouetteRig, getRigAnchors} from '../components/SilhouetteRig';
import {Prop, type PropKind} from '../props/Props';
import {Effect, type EffectKind} from '../effects/Effects';
import {keyframes, type Key} from '../engine/motion';
import {poseAt, type PoseKey} from '../characters/poses';
import {frac, lerp, loopPhase, springAt} from '../utils/animation';

type Channels<K extends string> = Partial<Record<K, Key[]>>;

export interface StageItem {
  kind: PropKind;
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  flip?: boolean;
  t?: number;
  glow?: number;
  glowColor?: string;
  opacity?: number;
  shadow?: boolean;
  /** Texto del objeto (bocadillo) y su color. */
  text?: string;
  color?: string;
  /** Dibujar detrás de los personajes. */
  behind?: boolean;
  /** Pegar el objeto a la mano de un actor (índice en `actors`). */
  inHandOf?: {actor: number; hand: 'left' | 'right'};
  /** Pegar el objeto a un punto del cuerpo de un actor (pecho, cabeza, hombros…), con desplazamiento. */
  onActor?: {actor: number; anchor: AnchorName; dx?: number; dy?: number};
  keys?: Channels<'t' | 'x' | 'y' | 'scale' | 'rotate' | 'opacity' | 'glow'>;
}

export interface StageActor extends RigConfig {
  poses?: PoseKey[];
  keys?: Channels<'x' | 'y' | 'heartGlow' | 'crouch' | 'torsoLean' | 'headTilt' | 'visible' | 'glowIntensity' | 'tintAmount' | 'crack'>;
  /** Caminar al desplazarse (perfil recomendado). */
  walkWhenMoving?: boolean;
}

export type AnchorName = 'feet' | 'hip' | 'chest' | 'head' | 'headTop' | 'shoulder' | 'leftHand' | 'rightHand';

/**
 * Viga entre dos puntos (yugo, cuerda, barra): `from` y `to` son puntos del cuerpo o fijos.
 * `toAlt` + clave `attach` (0→1) pasa el extremo de un punto fijo (arrastrando por el suelo) al de un actor.
 * Clave `t`: color de rojo pesado (0) a dorado ligero (1).
 */
export interface StageBeam {
  from: {actor: number; anchor: AnchorName; dx?: number; dy?: number};
  to: {x: number; y: number} | {actor: number; anchor: AnchorName; dx?: number; dy?: number};
  toAlt?: {actor: number; anchor: AnchorName; dx?: number; dy?: number};
  /** Cuánto sobresale la viga por cada extremo (px). */
  overhang?: number;
  width?: number;
  behind?: boolean;
  keys?: Channels<'t' | 'attach' | 'opacity'>;
}

export interface StageEffect {
  kind: EffectKind;
  at: number;
  x: number;
  y: number;
  color?: string;
  size?: number;
}

/** Sonido sin efecto visual (puerta, cadena…): `at` en segundos locales. */
export interface StageSound {
  type: EventType;
  at: number;
  intensity?: number;
  /** Para sonidos de cama (ambience.rain): duración en segundos. */
  seconds?: number;
}

export interface StageProps {
  items?: StageItem[];
  actors?: StageActor[];
  effects?: StageEffect[];
  sounds?: StageSound[];
  beams?: StageBeam[];
  /**
   * Reacción a las palabras clave (segundos locales): el actor asiente un poco, se inclina y su luz interior
   * late. `actor` = índice (por defecto 0); `off: true` lo apaga. defineVideo lo rellena solo.
   */
  react?: {times: number[]; actor?: number; off?: boolean};
}

const val = <K extends string>(keys: Channels<K> | undefined, k: K, t: number, base: number) => {
  const ks = keys?.[k];
  return ks && ks.length ? keyframes(t, ks) : base;
};

/** Pulso de reacción (0..1) en el segundo `t` para unas palabras clave: sube y baja en ~0.55 s. */
const reactPulse = (t: number, times: number[]) => {
  let v = 0;
  for (const b of times) {
    const dt = t - b;
    if (dt >= 0 && dt < 0.55) v = Math.max(v, Math.sin((Math.PI * dt) / 0.55));
  }
  return v;
};

export const resolveActor = (a: StageActor, t: number, intro: number, breathe: number, react = 0): RigConfig => {
  const x = val(a.keys, 'x', t, a.x);
  const moving = a.walkWhenMoving && a.keys?.x ? Math.abs(val(a.keys, 'x', t + 0.05, a.x) - x) > 0.5 : false;
  return {
    ...a,
    x,
    y: val(a.keys, 'y', t, a.y),
    pose: a.poses ? poseAt(t, a.poses) : a.pose,
    posture: moving ? 'walking' : a.posture,
    walkPhase: moving ? frac(x / 170) : a.walkPhase,
    heartGlow: Math.min(1, val(a.keys, 'heartGlow', t, Number(a.heartGlow ?? 0)) + 0.35 * react),
    crouch: a.keys?.crouch ? val(a.keys, 'crouch', t, 0) : a.crouch,
    // La reacción se suma encima de lo que haya (pose o claves): asiente ~7° y se inclina ~2.5°.
    ...(react > 0
      ? {
          torsoLean: (a.keys?.torsoLean ? val(a.keys, 'torsoLean', t, 0) : (a.torsoLean ?? 0)) + 2.5 * react,
          headTilt: (a.keys?.headTilt ? val(a.keys, 'headTilt', t, 0) : (a.headTilt ?? 0)) + 7 * react,
        }
      : {
          torsoLean: a.keys?.torsoLean ? val(a.keys, 'torsoLean', t, 0) : a.torsoLean,
          headTilt: a.keys?.headTilt ? val(a.keys, 'headTilt', t, 0) : a.headTilt,
        }),
    glowIntensity: val(a.keys, 'glowIntensity', t, a.glowIntensity ?? 1),
    tintAmount: val(a.keys, 'tintAmount', t, a.tintAmount ?? 0),
    crack: val(a.keys, 'crack', t, a.crack ?? 0),
    visible: intro * val(a.keys, 'visible', t, a.visible ?? 1),
    breathe,
  };
};

/** Viga luminosa: roja y pesada (t=0, late lento) → dorada y ligera (t=1, con brillo). */
const Beam: React.FC<{a: {x: number; y: number}; b: {x: number; y: number}; t: number; overhang: number; width: number; opacity: number}> = ({a, b, t, overhang, width, opacity}) => {
  const glow = useSvgId('beam-glow');
  const frame = useCurrentFrame();
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const col = mixHex('#DC2626', '#FBBF24', t);
  const core = mixHex('#FCA5A5', '#FEF3C7', t);
  const pulse = 0.75 + 0.25 * Math.sin(frame * lerp(0.08, 0.2, t));
  return (
    <g transform={`translate(${a.x} ${a.y}) rotate(${ang})`} opacity={opacity}>
      <defs>
        <filter id={glow} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation={lerp(10, 14, t)} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${glow})`}>
        <rect x={-overhang} y={-width / 2} width={len + 2 * overhang} height={width} rx={width / 2} fill={col} opacity={0.85 * pulse} />
        <rect x={-overhang + 10} y={-width / 6} width={len + 2 * overhang - 20} height={width / 3} rx={width / 6} fill={core} opacity={0.9} />
      </g>
      {/* abrazaderas del yugo */}
      {[0, len].map((x, i) => (
        <path key={i} d={`M ${x - 26} ${-width / 2 - 4} Q ${x} ${width + 26} ${x + 26} ${-width / 2 - 4}`} fill="none" stroke={col} strokeWidth={7} opacity={0.8} />
      ))}
    </g>
  );
};

export const StageScene: React.FC<StageProps & {timing: SceneTiming}> = ({timing, items = [], actors = [], effects = [], beams = [], react}) => {
  const {frame, fps, globalFrame, loopTotal, skipIntro} = timing;
  const t = frame / fps;
  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const breathe = loopPhase(globalFrame, loopTotal, 180);
  const reactIdx = react && !react.off ? (react.actor ?? 0) : -1;
  const pulse = reactIdx >= 0 ? reactPulse(t, react!.times) : 0;
  const rigs = actors.map((a, i) => resolveActor(a, t, intro, (breathe + i * 0.37) % 1, i === reactIdx ? pulse : 0));

  const item = (it: StageItem, i: number) => {
    let x = val(it.keys, 'x', t, it.x);
    let y = val(it.keys, 'y', t, it.y);
    if (it.onActor && rigs[it.onActor.actor]) {
      const p = getRigAnchors(rigs[it.onActor.actor])[it.onActor.anchor];
      x = p.x + (it.onActor.dx ?? 0);
      y = p.y + (it.onActor.dy ?? 0);
    } else if (it.inHandOf && rigs[it.inHandOf.actor]) {
      const anc = getRigAnchors(rigs[it.inHandOf.actor]);
      const h = it.inHandOf.hand === 'left' ? anc.leftHand : anc.rightHand;
      x = h.x;
      y = h.y + 20 * (it.scale ?? 1);
    }
    return (
      <Prop
        key={`it-${i}`}
        kind={it.kind}
        x={x}
        y={y}
        flip={it.flip}
        shadow={it.shadow ?? !(it.inHandOf || it.onActor)}
        glowColor={it.glowColor}
        text={it.text}
        color={it.color}
        scale={val(it.keys, 'scale', t, it.scale ?? 1)}
        rotate={val(it.keys, 'rotate', t, it.rotate ?? 0)}
        t={val(it.keys, 't', t, it.t ?? 0)}
        glow={val(it.keys, 'glow', t, it.glow ?? 0)}
        opacity={intro * val(it.keys, 'opacity', t, it.opacity ?? 1)}
      />
    );
  };

  const point = (ref: StageBeam['to']) => {
    if ('actor' in ref) {
      const r = rigs[ref.actor];
      const p = r ? getRigAnchors(r)[ref.anchor] : {x: 0, y: 0};
      return {x: p.x + (ref.dx ?? 0), y: p.y + (ref.dy ?? 0)};
    }
    return ref;
  };
  const beam = (b: StageBeam, i: number) => {
    const a = point(b.from);
    const z0 = point(b.to);
    const k = b.toAlt ? val(b.keys, 'attach', t, 0) : 0;
    const z1 = b.toAlt ? point(b.toAlt) : z0;
    const z = {x: lerp(z0.x, z1.x, k), y: lerp(z0.y, z1.y, k)};
    return <Beam key={`bm-${i}`} a={a} b={z} t={val(b.keys, 't', t, 0)} overhang={b.overhang ?? 60} width={b.width ?? 26} opacity={intro * val(b.keys, 'opacity', t, 1)} />;
  };

  return (
    <SvgStage>
      {beams.map((b, i) => (b.behind ? beam(b, i) : null))}
      {items.map((it, i) => (it.behind ? item(it, i) : null))}
      {rigs.map((r, i) => (
        <SilhouetteRig key={`a-${i}`} {...r} />
      ))}
      {items.map((it, i) => (!it.behind ? item(it, i) : null))}
      {beams.map((b, i) => (!b.behind ? beam(b, i) : null))}
      {effects.map((e, i) => (
        <Effect key={`fx-${i}`} kind={e.kind} x={e.x} y={e.y} age={t - e.at} color={e.color} size={e.size} seed={i} />
      ))}
    </SvgStage>
  );
};
