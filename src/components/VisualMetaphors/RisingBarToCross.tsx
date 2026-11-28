import React from 'react';
import {spring} from 'remotion';
import type {RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../SvgStage';
import {SilhouetteRig} from '../SilhouetteRig';
import {GlowFilter} from '../GlowFilter';
import {useSvgId} from '../../utils/svg';
import {lerp, loopPhase, progress, springAt} from '../../utils/animation';
import {COLORS} from '../../utils/theme';

export interface RisingBarToCrossProps {
  startY?: number;
  peakY?: number;
  barWidth?: number;
  /** Fracción (0..1) de la escena en la que la barra termina de subir. */
  riseEnd?: number;
  /** Fracción (0..1) en la que empieza a extruirse el poste vertical. */
  crossStart?: number;
  character?: RigConfig | null;
  showRuler?: boolean;
}

const DEFAULT_CHARACTER: RigConfig = {
  role: 'male',
  x: 230,
  y: 1720,
  scale: 0.7,
  posture: 'standing',
  rightArmAngle: 150,
  rightElbow: 12,
  headTilt: -12,
};

const CX = 540;

/** "Poner la vara alta": barra dorada que sube midiendo altura y en la cima se convierte en cruz radiante. */
export const RisingBarToCross: React.FC<RisingBarToCrossProps & {timing: SceneTiming}> = ({
  timing,
  startY = 1560,
  peakY = 720,
  barWidth = 440,
  riseEnd = 0.5,
  crossStart = 0.56,
  character = DEFAULT_CHARACTER,
  showRuler = true,
}) => {
  const {frame, fps, durationInFrames, globalFrame, loopTotal, skipIntro} = timing;
  const D = Math.max(1, durationInFrames);
  const ids = {glow: useSvgId('rb-glow'), bar: useSvgId('rb-bar'), ray: useSvgId('rb-ray'), halo: useSvgId('rb-halo')};

  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const riseStart = D * 0.06;
  const rise = spring({
    frame: frame - riseStart,
    fps,
    config: {damping: 14, stiffness: 120, mass: 1},
    durationInFrames: Math.max(1, riseEnd * D - riseStart),
  });
  const barY = lerp(startY, peakY, rise);
  const post = spring({frame: frame - crossStart * D, fps, config: {damping: 13, stiffness: 110, mass: 1}});
  const radiance = progress(frame, crossStart * D + 10, crossStart * D + 50);
  const bw = lerp(barWidth, barWidth * 0.82, post);
  const rot = loopPhase(globalFrame, loopTotal, 1200) * 360;
  const postTop = barY - 18 - 170 * post;
  const postBottom = barY + 18 + 560 * post;

  const rulerX = 890;
  const rulerTop = peakY - 120;
  const rulerBottom = startY + 40;
  const ticks: React.ReactNode[] = [];
  for (let yy = rulerBottom, i = 0; yy >= rulerTop; yy -= 60, i++) {
    const major = i % 4 === 0;
    ticks.push(<line key={i} x1={rulerX} x2={rulerX - (major ? 44 : 22)} y1={yy} y2={yy} stroke="#FDE68A" strokeWidth={major ? 3 : 2} opacity={major ? 0.6 : 0.35} />);
  }
  const rulerOpacity = intro * (1 - 0.75 * post);

  return (
    <SvgStage>
      <defs>
        <GlowFilter id={ids.glow} blur={12} strength={2} color={COLORS.gold} />
        <linearGradient id={ids.bar} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="45%" stopColor={COLORS.gold} />
          <stop offset="100%" stopColor={COLORS.goldDeep} />
        </linearGradient>
        <radialGradient id={ids.ray} cx={CX} cy={barY} r={900} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={ids.halo}>
          <stop offset="0%" stopColor="#FEF3C7" stopOpacity={0.75} />
          <stop offset="100%" stopColor={COLORS.gold} stopOpacity={0} />
        </radialGradient>
      </defs>

      {radiance > 0.001 && (
        <g opacity={radiance * 0.55} transform={`rotate(${rot} ${CX} ${barY})`}>
          {Array.from({length: 18}).map((_, i) => {
            const ang = (i / 18) * Math.PI * 2;
            const w = 0.03;
            return (
              <polygon
                key={i}
                points={`${CX},${barY} ${CX + 900 * Math.cos(ang - w)},${barY + 900 * Math.sin(ang - w)} ${CX + 900 * Math.cos(ang + w)},${barY + 900 * Math.sin(ang + w)}`}
                fill={`url(#${ids.ray})`}
              />
            );
          })}
        </g>
      )}
      {radiance > 0.001 && <circle cx={CX} cy={barY} r={260} fill={`url(#${ids.halo})`} opacity={radiance} />}

      {showRuler && (
        <g opacity={rulerOpacity}>
          <line x1={rulerX} x2={rulerX} y1={rulerTop} y2={rulerBottom} stroke="#FDE68A" strokeWidth={3} opacity={0.6} />
          {ticks}
          <line x1={CX + bw / 2 + 16} x2={rulerX - 50} y1={barY} y2={barY} stroke="#FDE68A" strokeWidth={2} strokeDasharray="10 10" opacity={0.6} />
          <polygon points={`${rulerX + 6},${barY} ${rulerX + 34},${barY - 16} ${rulerX + 34},${barY + 16}`} fill={COLORS.gold} />
        </g>
      )}

      {/* Estela de movimiento mientras sube */}
      {[1, 2, 3].map((k) => (
        <rect key={k} x={CX - bw / 2} y={barY - 18 + k * 34 * (1 - rise)} width={bw} height={36} rx={18} fill={COLORS.gold} opacity={0.12 * (1 - rise) * intro} />
      ))}

      <g filter={`url(#${ids.glow})`} opacity={intro}>
        {post > 0.001 && <rect x={CX - 22} y={postTop} width={44} height={postBottom - postTop} rx={18} fill={`url(#${ids.bar})`} stroke="#FEF3C7" strokeWidth={2} />}
        <rect x={CX - bw / 2} y={barY - 18} width={bw} height={36} rx={18} fill={`url(#${ids.bar})`} stroke="#FEF3C7" strokeWidth={2} />
      </g>

      {character && <SilhouetteRig {...character} breathe={loopPhase(globalFrame, loopTotal, 180)} visible={intro * (character.visible ?? 1)} />}
    </SvgStage>
  );
};
