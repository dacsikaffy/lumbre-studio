import React from 'react';
import {spring} from 'remotion';
import type {Point, RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../SvgStage';
import {SilhouetteRig} from '../SilhouetteRig';
import {GlowFilter} from '../GlowFilter';
import {useSvgId} from '../../utils/svg';
import {clamp01, decay, lerp, loopPhase, progress, rand, randRange, springAt} from '../../utils/animation';
import {COLORS} from '../../utils/theme';
import {mixHex} from '../../utils/color';

export interface FragileVesselProps {
  /** 'fill' = se llena de líquido dorado; 'crack' = recibe un impacto y se agrieta. */
  mode?: 'fill' | 'crack' | 'static';
  /** Nivel inicial 0..1. */
  level?: number;
  /** Nivel final en modo 'fill'. */
  fillTo?: number;
  /** Fracción de la escena en que llega el impacto (modo 'crack'). */
  impactAt?: number;
  /** Grietas ya presentes al inicio (0..1). */
  initialCracks?: number;
  /** Grietas doradas (kintsugi). Número 0..1 = mezcla rojo→oro. */
  kintsugi?: boolean | number;
  /** Ventana del llenado en segundos locales (por defecto 8%–85% de la escena). */
  fillStartSec?: number;
  fillEndSec?: number;
  center?: Point;
  scale?: number;
  character?: RigConfig | null;
}

const VASE = `M -70 -350 L 70 -350 C 70 -320, 50 -300, 52 -270 C 54 -220, 210 -160, 210 0 C 210 170, 120 300, 110 330
  L 120 350 L -120 350 L -110 330 C -120 300, -210 170, -210 0 C -210 -160, -54 -220, -52 -270 C -50 -300, -70 -320, -70 -350 Z`;

const IMPACT: Point = {x: -120, y: -20};
const CRACKS = [
  'M -120 -20 L -92 6 L -98 40 L -70 74 L -76 118',
  'M -120 -20 L -150 -40 L -160 -78 L -186 -96',
  'M -120 -20 L -96 -52 L -70 -60 L -52 -98',
  'M -98 40 L -132 64 L -150 108',
  'M -92 6 L -50 14 L -20 -4 L 12 10',
  'M -70 74 L -36 92 L -10 130',
];

/** Jarrón translúcido: se agrieta con un impacto o se llena de líquido dorado con onda sinusoidal. */
export const FragileVessel: React.FC<FragileVesselProps & {timing: SceneTiming}> = ({
  timing,
  mode = 'fill',
  level = 0.35,
  fillTo = 0.85,
  impactAt = 0.35,
  initialCracks = 0,
  kintsugi = false,
  center = {x: 540, y: 1040},
  scale = 1,
  character = null,
  fillStartSec,
  fillEndSec,
}) => {
  const {frame, fps, durationInFrames, globalFrame, loopTotal, skipIntro} = timing;
  const D = Math.max(1, durationInFrames);
  const ids = {
    clip: useSvgId('fv-clip'),
    glass: useSvgId('fv-glass'),
    liquid: useSvgId('fv-liquid'),
    glow: useSvgId('fv-glow'),
    crackGlow: useSvgId('fv-crack'),
    shardGlow: useSvgId('fv-shard'),
  };

  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const impactF = impactAt * D;
  const hitAge = frame - impactF;
  const isCrack = mode === 'crack';
  const crackP = isCrack && hitAge >= 0 ? spring({frame: hitAge, fps, config: {damping: 18, stiffness: 90, mass: 1}}) : 0;
  const cracks = Math.max(initialCracks, crackP);
  const shake = isCrack && hitAge >= 0 ? Math.sin(hitAge * 1.9) * 16 * decay(hitAge, 9) : 0;

  let lvl = level;
  if (mode === 'fill') lvl = lerp(level, fillTo, progress(frame, fillStartSec !== undefined ? fillStartSec * fps : 0.08 * D, fillEndSec !== undefined ? fillEndSec * fps : 0.85 * D));
  if (isCrack) lvl = level - 0.12 * crackP * progress(frame, impactF, D);
  lvl = clamp01(lvl);

  // Superficie con onda sinusoidal (reloj de loop)
  const ph = loopPhase(globalFrame, loopTotal, 90) * Math.PI * 2;
  const yTop = 340 - lvl * 640;
  let wave = `M -230 ${yTop}`;
  for (let xx = -230; xx <= 230; xx += 10) {
    const yy = yTop + 10 * Math.sin(xx * 0.035 + ph) + 5 * Math.sin(xx * 0.08 - ph * 2);
    wave += ` L ${xx} ${yy.toFixed(1)}`;
  }
  const surface = wave;
  wave += ' L 230 380 L -230 380 Z';

  const kAmt = typeof kintsugi === 'number' ? clamp01(kintsugi) : kintsugi ? 1 : 0;
  const crackColor = mixHex('#FFF1F2', '#FCD34D', kAmt);
  const crackGlowColor = mixHex(COLORS.danger, COLORS.gold, kAmt);

  // Proyectil (modo crack)
  const shardT = progress(frame, impactF - 22, impactF, (t) => t);
  const shardStart = {x: -620, y: -260};
  const shard = {x: lerp(shardStart.x, IMPACT.x, shardT), y: lerp(shardStart.y, IMPACT.y, shardT)};
  const showShard = isCrack && frame >= impactF - 22 && frame < impactF;

  const bubbles = Array.from({length: 12}).map((_, i) => {
    const bp = loopPhase(globalFrame, loopTotal, 120 * randRange(`fv-bs-${i}`, 0.7, 1.3), rand(`fv-bp-${i}`));
    const bx = randRange(`fv-bx-${i}`, -130, 130);
    const by = 330 - bp * (330 - yTop);
    return <circle key={i} cx={bx} cy={by} r={randRange(`fv-br-${i}`, 3, 7)} fill="#FFFBEB" opacity={0.55 * (1 - bp)} />;
  });

  const drips =
    isCrack && crackP > 0.3 && lvl > 0.05
      ? Array.from({length: 3}).map((_, i) => {
          const dp = loopPhase(globalFrame, loopTotal, 50, i / 3);
          return <ellipse key={i} cx={-76} cy={118 + dp * 320} rx={5} ry={8} fill={COLORS.gold} opacity={(1 - dp) * crackP} />;
        })
      : null;

  return (
    <SvgStage>
      <defs>
        <clipPath id={ids.clip}>
          <path d={VASE} />
        </clipPath>
        <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity={0.04} />
        </linearGradient>
        <linearGradient id={ids.liquid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="25%" stopColor={COLORS.gold} />
          <stop offset="100%" stopColor={COLORS.goldEdge} />
        </linearGradient>
        <GlowFilter id={ids.glow} blur={14} strength={2} color={COLORS.gold} opacity={0.8} />
        <GlowFilter id={ids.crackGlow} blur={6} strength={2} color={crackGlowColor} />
        <GlowFilter id={ids.shardGlow} blur={8} strength={2} color={COLORS.danger} />
      </defs>

      <g transform={`translate(${center.x + shake} ${center.y}) scale(${scale * (0.9 + 0.1 * intro)})`} opacity={intro}>
        <ellipse cx={0} cy={362} rx={220} ry={24} fill={COLORS.gold} opacity={0.08 + 0.12 * lvl} />
        <path d={VASE} fill={`url(#${ids.glass})`} />
        <g clipPath={`url(#${ids.clip})`}>
          <g filter={`url(#${ids.glow})`}>
            <path d={wave} fill={`url(#${ids.liquid})`} opacity={0.92} />
          </g>
          <path d={surface} fill="none" stroke="#FFFBEB" strokeWidth={4} opacity={0.85} />
          {bubbles}
        </g>
        <path d={VASE} fill="none" stroke="#E0F2FE" strokeWidth={3.5} strokeLinejoin="round" opacity={0.9} />
        <ellipse cx={0} cy={-350} rx={74} ry={13} fill="rgba(224,242,254,0.12)" stroke="#E0F2FE" strokeWidth={3} />
        <path d="M -172 -60 C -182 40, -152 160, -112 250" fill="none" stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={10} strokeLinecap="round" />
        <path d="M 40 -300 C 46 -270, 44 -250, 40 -232" fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />

        {cracks > 0.001 && (
          <g filter={`url(#${ids.crackGlow})`}>
            {CRACKS.map((c, i) => {
              const reveal = clamp01(cracks * 1.5 - i * 0.1);
              return reveal > 0 ? (
                <path key={i} d={c} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - reveal} fill="none" stroke={crackColor} strokeWidth={3.5 + 1.5 * kAmt} strokeLinecap="round" strokeLinejoin="round" />
              ) : null;
            })}
          </g>
        )}
        {drips}

        {isCrack && hitAge >= 0 && hitAge < 18 && (
          <circle cx={IMPACT.x} cy={IMPACT.y} r={12 + hitAge * 5} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={1 - hitAge / 18} />
        )}
        {showShard && (
          <g transform={`translate(${shard.x} ${shard.y}) rotate(${(Math.atan2(IMPACT.y - shardStart.y, IMPACT.x - shardStart.x) * 180) / Math.PI})`} filter={`url(#${ids.shardGlow})`}>
            <polygon points="26,0 -18,-12 -10,0 -18,12" fill={COLORS.danger} stroke={COLORS.dangerLight} strokeWidth={2} />
          </g>
        )}
      </g>

      {character && <SilhouetteRig {...character} breathe={loopPhase(globalFrame, loopTotal, 180)} visible={intro * (character.visible ?? 1)} />}
    </SvgStage>
  );
};
