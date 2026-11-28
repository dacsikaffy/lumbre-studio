import React from 'react';
import type {RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../SvgStage';
import {SilhouetteRig, getRigAnchors} from '../SilhouetteRig';
import {GlowFilter} from '../GlowFilter';
import {useSvgId} from '../../utils/svg';
import {bezier2, decay, frac, lerp, loopPhase, springAt, type Point} from '../../utils/animation';
import {COLORS} from '../../utils/theme';

export interface SharedPainLinkProps {
  a?: RigConfig;
  b?: RigConfig;
  /** Quién recibe el golpe inicial. */
  impactOn?: 'a' | 'b';
  impactEverySec?: number;
  firstImpactSec?: number;
  /** Frames que tarda la onda en recorrer el conducto. */
  travelFrames?: number;
  linkColor?: string;
}

const DEFAULT_A: RigConfig = {role: 'male', x: 290, y: 1520, scale: 0.9};
const DEFAULT_B: RigConfig = {role: 'female', x: 790, y: 1520, scale: 0.88, flipHorizontal: true};

/** Conducto luminoso pecho-a-pecho: el dolor de uno viaja y se enciende en el otro. */
export const SharedPainLink: React.FC<SharedPainLinkProps & {timing: SceneTiming}> = ({
  timing,
  a = DEFAULT_A,
  b = DEFAULT_B,
  impactOn = 'a',
  impactEverySec = 3,
  firstImpactSec = 0.6,
  travelFrames = 40,
  linkColor = '#A78BFA',
}) => {
  const {frame, fps, globalFrame, loopTotal, skipIntro} = timing;
  const glowId = useSvgId('pl-glow');
  const redGlowId = useSvgId('pl-red');

  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const linkIntro = skipIntro ? 1 : springAt(frame, fps, 10);
  const breathe = loopPhase(globalFrame, loopTotal, 180);

  const src = impactOn === 'a' ? a : b;
  const dst = impactOn === 'a' ? b : a;
  const pSrc = getRigAnchors({...src, breathe}).chest;
  const pDst = getRigAnchors({...dst, breathe: (breathe + 0.5) % 1}).chest;
  const mid = {x: (pSrc.x + pDst.x) / 2, y: (pSrc.y + pDst.y) / 2};
  const ctrl = {x: mid.x, y: mid.y + 140};
  const ctrl2 = {x: mid.x, y: mid.y + 110 + 14 * Math.sin(breathe * Math.PI * 2)};
  const path = (c: Point) => `M ${pSrc.x} ${pSrc.y} Q ${c.x} ${c.y} ${pDst.x} ${pDst.y}`;

  // Ciclos de impacto
  const E = Math.max(1, impactEverySec * fps);
  const first = firstImpactSec * fps;
  const cyc = frame >= first ? Math.floor((frame - first) / E) : -1;
  const age = cyc >= 0 ? frame - (first + cyc * E) : Infinity;
  const nextImpact = first + (cyc + 1) * E;
  const painSrc = decay(age, 18);
  const pulseT = age / travelFrames;
  const painDst = decay(age - travelFrames, 22);

  // Proyectil que golpea al origen
  const incoming = nextImpact - frame <= 20 ? 1 - (nextImpact - frame) / 20 : -1;
  const fromSide = impactOn === 'a' ? -1 : 1;
  const shardStart = {x: pSrc.x + fromSide * 420, y: pSrc.y - 380};
  const shard = incoming >= 0 ? {x: lerp(shardStart.x, pSrc.x, incoming), y: lerp(shardStart.y, pSrc.y, incoming)} : null;
  const shardAng = (Math.atan2(pSrc.y - shardStart.y, pSrc.x - shardStart.x) * 180) / Math.PI;

  // Segmento rojo que recorre el conducto
  const pulseNodes: React.ReactNode[] = [];
  if (pulseT >= 0 && pulseT <= 1.1) {
    const pts: string[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = Math.min(1, Math.max(0, pulseT - 0.25 + (0.25 * i) / 12));
      const p = bezier2(pSrc, ctrl, pDst, t);
      pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    const head = bezier2(pSrc, ctrl, pDst, Math.min(1, pulseT));
    const fade = pulseT > 1 ? 1 - (pulseT - 1) / 0.1 : 1;
    pulseNodes.push(
      <g key="pulse" opacity={fade} filter={`url(#${redGlowId})`}>
        <polyline points={pts.join(' ')} fill="none" stroke={COLORS.danger} strokeWidth={10} strokeLinecap="round" />
        <circle cx={head.x} cy={head.y} r={16} fill="#FEE2E2" />
      </g>,
    );
  }

  const flow = Array.from({length: 8}).map((_, i) => {
    const t = frac(loopPhase(globalFrame, loopTotal, 120) + i / 8);
    const p = bezier2(pSrc, ctrl, pDst, t);
    return <circle key={i} cx={p.x} cy={p.y} r={5} fill="#EDE9FE" opacity={0.8 * Math.sin(t * Math.PI)} />;
  });

  const srcProps: RigConfig = {
    ...src,
    heartGlow: Math.max(Number(src.heartGlow ?? 0), painSrc),
    heartColor: COLORS.danger,
    tintColor: COLORS.danger,
    tintAmount: 0.7 * painSrc,
    torsoLean: (src.torsoLean ?? 0) - 10 * painSrc,
  };
  const dstProps: RigConfig = {
    ...dst,
    heartGlow: Math.max(Number(dst.heartGlow ?? 0), painDst),
    heartColor: COLORS.danger,
    tintColor: COLORS.danger,
    tintAmount: 0.7 * painDst,
    torsoLean: (dst.torsoLean ?? 0) - 8 * painDst,
    headTilt: (dst.headTilt ?? 0) + 8 * painDst,
  };

  return (
    <SvgStage>
      <defs>
        <GlowFilter id={glowId} blur={9} strength={2} color={linkColor} />
        <GlowFilter id={redGlowId} blur={10} strength={3} color={COLORS.danger} />
      </defs>
      <SilhouetteRig {...srcProps} breathe={breathe} visible={intro * (src.visible ?? 1)} />
      <SilhouetteRig {...dstProps} breathe={(breathe + 0.5) % 1} visible={intro * (dst.visible ?? 1)} />

      <g opacity={linkIntro} filter={`url(#${glowId})`}>
        <path d={path(ctrl)} fill="none" stroke={linkColor} strokeWidth={7} strokeLinecap="round" opacity={0.65} />
        <path d={path(ctrl2)} fill="none" stroke="#EDE9FE" strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />
        {flow}
      </g>
      {pulseNodes}
      {shard && (
        <g transform={`translate(${shard.x} ${shard.y}) rotate(${shardAng})`} filter={`url(#${redGlowId})`}>
          <polygon points="30,0 -16,-13 -8,0 -16,13" fill={COLORS.danger} stroke={COLORS.dangerLight} strokeWidth={2} />
        </g>
      )}
      {age < 16 && <circle cx={pSrc.x} cy={pSrc.y} r={16 + age * 6} fill="none" stroke="#FECACA" strokeWidth={4} opacity={1 - age / 16} />}
    </SvgStage>
  );
};
