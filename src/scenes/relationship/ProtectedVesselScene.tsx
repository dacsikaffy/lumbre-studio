import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import type {RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../../components/SvgStage';
import {SilhouetteRig} from '../../components/SilhouetteRig';
import {GlowFilter} from '../../components/GlowFilter';
import {FragileVessel} from '../../components/VisualMetaphors/FragileVessel';
import {useSvgId} from '../../utils/svg';
import {easeInOut, lerp, loopPhase, progress, springAt, type Point} from '../../utils/animation';
import {COLORS} from '../../utils/theme';

export interface ProtectedVesselProps {
  /** Segundo local en que aparecen las 3 flechas amenazantes ("munición"). */
  arrowsSec?: number;
  /** Segundo local en que los brazos rodean el jarrón ("El amor real"). */
  protectSec?: number;
  /** Segundo local en que las flechas se retiran. */
  retreatSec?: number;
  /** Ventana del llenado dorado. */
  fillStartSec?: number;
  fillEndSec?: number;
  protector?: RigConfig;
}

const VASE_CENTER: Point = {x: 540, y: 1090};
const ARROWS: {from: Point; hover: Point}[] = [
  {from: {x: -200, y: 820}, hover: {x: 170, y: 900}},
  {from: {x: 1280, y: 1080}, hover: {x: 920, y: 1060}},
  {from: {x: 1200, y: 420}, hover: {x: 860, y: 640}},
];

/** Punto 2: jarrón frágil con grieta; flechas apuntan ("munición"); los brazos lo protegen y se llena de oro. */
export const ProtectedVesselScene: React.FC<ProtectedVesselProps & {timing: SceneTiming}> = ({
  timing,
  arrowsSec = 3,
  protectSec = 8,
  retreatSec,
  fillStartSec = 9,
  fillEndSec = 13,
  protector = {role: 'male', x: 540, y: 1480, scale: 1.3},
}) => {
  const {frame, fps, globalFrame, loopTotal, skipIntro} = timing;
  const arrowGlow = useSvgId('pv-arrow');
  const auraId = useSvgId('pv-aura');
  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const breathe = loopPhase(globalFrame, loopTotal, 180);

  const wrap = spring({frame: frame - protectSec * fps, fps, config: {damping: 15, stiffness: 90, mass: 1}});
  const fill = progress(frame, fillStartSec * fps, fillEndSec * fps);
  // El protector aparece justo antes de abrazar el jarrón (antes sólo están el jarrón y las flechas).
  const appear = progress(frame, protectSec * fps - 18, protectSec * fps + 6);
  const rig: RigConfig = {
    ...protector,
    breathe,
    leftArmAngle: lerp(40, 18, wrap),
    rightArmAngle: lerp(40, 18, wrap),
    leftElbow: lerp(10, -72, wrap),
    rightElbow: lerp(10, -72, wrap),
    headTilt: lerp(0, 14, wrap),
    torsoLean: 4 * wrap,
    heartGlow: 0.65 * wrap,
    heartColor: COLORS.gold,
  };

  const retreatF = (retreatSec ?? protectSec + 0.9) * fps;
  const arrows = ARROWS.map((a, i) => {
    const appear = spring({frame: frame - arrowsSec * fps - i * 5, fps, config: {damping: 14, stiffness: 120, mass: 1}});
    if (appear <= 0.001) return null;
    const retreat = progress(frame, retreatF + i * 3, retreatF + 26 + i * 3, easeInOut);
    const tremble = Math.sin(frame * 0.9 + i * 2) * 4 * (1 - retreat);
    const base = {x: lerp(a.from.x, a.hover.x, appear), y: lerp(a.from.y, a.hover.y, appear)};
    const pos = {x: lerp(base.x, a.from.x, retreat) + tremble, y: lerp(base.y, a.from.y, retreat) + tremble * 0.5};
    const ang = (Math.atan2(VASE_CENTER.y - pos.y, VASE_CENTER.x - pos.x) * 180) / Math.PI;
    const aim = 0.6 + 0.4 * Math.sin(frame * 0.25 + i);
    return (
      <g key={i} transform={`translate(${pos.x} ${pos.y}) rotate(${ang})`} opacity={Math.min(1, appear * 1.3) * (1 - retreat)} filter={`url(#${arrowGlow})`}>
        <line x1={-120} y1={0} x2={10} y2={0} stroke={COLORS.dangerLight} strokeWidth={6} strokeLinecap="round" />
        <polygon points="46,0 4,-20 14,0 4,20" fill={COLORS.danger} stroke={COLORS.dangerLight} strokeWidth={2} strokeLinejoin="round" />
        <polygon points="-120,0 -140,-14 -130,0 -140,14" fill={COLORS.danger} opacity={0.8} />
        <line x1={52} y1={0} x2={52 + 160 * aim} y2={0} stroke={COLORS.danger} strokeWidth={2} strokeDasharray="6 10" opacity={0.5 * aim} />
      </g>
    );
  });

  return (
    <AbsoluteFill>
      <SvgStage>
        <defs>
          <radialGradient id={auraId}>
            <stop offset="0%" stopColor={COLORS.gold} stopOpacity={0.35} />
            <stop offset="100%" stopColor={COLORS.gold} stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={VASE_CENTER.x} cy={VASE_CENTER.y} rx={360} ry={380} fill={`url(#${auraId})`} opacity={wrap * (0.6 + 0.4 * fill)} />
        <SilhouetteRig {...rig} layer="body" visible={intro * appear} />
      </SvgStage>
      <FragileVessel
        timing={timing}
        mode="fill"
        level={0.22}
        fillTo={0.86}
        fillStartSec={fillStartSec}
        fillEndSec={fillEndSec}
        initialCracks={0.65}
        kintsugi={fill}
        center={VASE_CENTER}
        scale={0.8}
      />
      <SvgStage>
        <defs>
          <GlowFilter id={arrowGlow} blur={7} strength={2} color={COLORS.danger} />
        </defs>
        <SilhouetteRig {...rig} layer="arms" visible={intro * appear} />
        {arrows}
      </SvgStage>
    </AbsoluteFill>
  );
};
