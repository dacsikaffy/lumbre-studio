import React from 'react';
import {spring} from 'remotion';
import type {RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../../components/SvgStage';
import {SilhouetteRig, getRigAnchors} from '../../components/SilhouetteRig';
import {GlowFilter} from '../../components/GlowFilter';
import {useSvgId} from '../../utils/svg';
import {bezier2, decay, easeInOut, frac, lerp, loopPhase, progress, springAt, type Point} from '../../utils/animation';
import {mixHex} from '../../utils/color';
import {COLORS} from '../../utils/theme';

export interface SharedBurdenProps {
  /** Segundo local en que la esfera pesada aterriza sobre B ("duele"). */
  fallSec?: number;
  /** Frames que tarda el pulso de dolor en viajar de B a A. */
  travelFrames?: number;
  /** Ambos se levantan juntos ("la persona correcta"). */
  riseSec?: number;
  /** La carga se despega de B ("tus cargas"). */
  liftSec?: number;
  /** La carga se transforma en aura dorada compartida ("a solas"). */
  auraSec?: number;
  a?: RigConfig;
  b?: RigConfig;
}

const FALL_FRAMES = 30;

/** Punto 4: la carga cae sobre uno, el dolor viaja al otro, se levantan juntos y la carga se vuelve un aura dorada. */
export const SharedBurdenScene: React.FC<SharedBurdenProps & {timing: SceneTiming}> = ({
  timing,
  fallSec = 1.3,
  travelFrames = 40,
  riseSec = 3.8,
  liftSec = 5.8,
  auraSec = 8,
  a = {role: 'male', x: 300, y: 1440, scale: 0.9},
  b = {role: 'female', x: 780, y: 1440, scale: 0.88, flipHorizontal: true},
}) => {
  const {frame, fps, globalFrame, loopTotal, skipIntro} = timing;
  const linkGlow = useSvgId('sb-link');
  const redGlow = useSvgId('sb-red');
  const orbGrad = useSvgId('sb-orb');
  const auraGrad = useSvgId('sb-aura');

  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const linkIntro = skipIntro ? 1 : springAt(frame, fps, 10);
  const breathe = loopPhase(globalFrame, loopTotal, 180);

  const landF = fallSec * fps;
  const riseF = riseSec * fps;
  const liftF = liftSec * fps;
  const auraF = auraSec * fps;

  const crushB = frame >= landF ? spring({frame: frame - landF, fps, config: {damping: 12, stiffness: 140, mass: 1}}) : 0;
  const rise = frame >= riseF ? spring({frame: frame - riseF, fps, config: {damping: 16, stiffness: 90, mass: 1}}) : 0;
  const painArrive = landF + travelFrames;
  const crushA = frame >= painArrive ? spring({frame: frame - painArrive, fps, config: {damping: 14, stiffness: 120, mass: 1}}) : 0;
  const aura = frame >= auraF ? spring({frame: frame - auraF, fps, config: {damping: 18, stiffness: 70, mass: 1}}) : 0;

  const pain = 1 - rise;
  const cB = 0.85 * crushB * pain;
  const cA = 0.35 * crushA * pain;
  const painB = Math.max(decay(frame - landF, 26), 0.45 * crushB * pain);
  const painA = Math.max(decay(frame - painArrive, 26), 0.3 * crushA * pain);

  const rigB: RigConfig = {
    ...b,
    breathe: (breathe + 0.5) % 1,
    crouch: cB,
    torsoLean: 14 * cB,
    headTilt: 16 * cB,
    leftArmAngle: lerp(10, 40, cB) + 30 * aura,
    rightArmAngle: lerp(10, 50, cB) + 30 * aura,
    leftElbow: lerp(8, 60, cB),
    rightElbow: lerp(8, 70, cB),
    tintColor: COLORS.danger,
    tintAmount: 0.65 * painB * (1 - aura),
    heartGlow: Math.max(painB * (1 - aura), aura),
    heartColor: aura > 0.4 ? COLORS.gold : COLORS.danger,
  };
  const rigA: RigConfig = {
    ...a,
    breathe,
    crouch: cA,
    torsoLean: 8 * cA,
    headTilt: 10 * cA,
    leftArmAngle: 10 + 30 * aura,
    rightArmAngle: 10 + 30 * aura,
    tintColor: COLORS.danger,
    tintAmount: 0.6 * painA * (1 - aura),
    heartGlow: Math.max(painA * (1 - aura), aura),
    heartColor: aura > 0.4 ? COLORS.gold : COLORS.danger,
  };

  const pA = getRigAnchors(rigA).chest;
  const pB = getRigAnchors(rigB).chest;
  const mid = {x: (pA.x + pB.x) / 2, y: (pA.y + pB.y) / 2};
  const ctrl = {x: mid.x, y: mid.y + 130 * (1 - aura) - 30 * aura};
  const linkCol = mixHex('#A78BFA', COLORS.gold, aura);

  // Esfera / carga
  const headB = getRigAnchors(rigB).headTop;
  const restOnB: Point = {x: headB.x, y: headB.y - 50};
  const hover: Point = {x: mid.x, y: mid.y - 300};
  let orb: Point;
  let orbR = 74;
  if (frame < landF) {
    const t = progress(frame, landF - FALL_FRAMES, landF, (x) => x * x);
    orb = {x: restOnB.x, y: lerp(-120, restOnB.y, t)};
  } else {
    const l = progress(frame, liftF, liftF + 40, easeInOut);
    orb = {x: lerp(restOnB.x, hover.x, l), y: lerp(restOnB.y, hover.y, l)};
    orbR = lerp(74, 52, l);
  }
  const orbColorT = progress(frame, liftF, auraF);
  const orbCol = mixHex(COLORS.danger, COLORS.gold, orbColorT);
  const orbScale = 1 - aura;
  const showOrb = frame >= landF - FALL_FRAMES && orbScale > 0.02;
  const landRing = frame - landF;

  // Pulso de dolor B → A
  const pulseT = (frame - landF) / travelFrames;
  let pulse: React.ReactNode = null;
  if (pulseT >= 0 && pulseT <= 1.1) {
    const pts: string[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = Math.min(1, Math.max(0, pulseT - 0.25 + (0.25 * i) / 12));
      const p = bezier2(pB, ctrl, pA, t);
      pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    const head = bezier2(pB, ctrl, pA, Math.min(1, pulseT));
    pulse = (
      <g opacity={pulseT > 1 ? 1 - (pulseT - 1) / 0.1 : 1} filter={`url(#${redGlow})`}>
        <polyline points={pts.join(' ')} fill="none" stroke={COLORS.danger} strokeWidth={10} strokeLinecap="round" />
        <circle cx={head.x} cy={head.y} r={16} fill="#FEE2E2" />
      </g>
    );
  }

  const flow = Array.from({length: 10}).map((_, i) => {
    const t = frac(loopPhase(globalFrame, loopTotal, 120) + i / 10);
    const p = bezier2(pA, ctrl, pB, t);
    return <circle key={i} cx={p.x} cy={p.y} r={5 + 2 * aura} fill={aura > 0.3 ? '#FEF3C7' : '#EDE9FE'} opacity={0.8 * Math.sin(t * Math.PI)} />;
  });

  return (
    <SvgStage>
      <defs>
        <GlowFilter id={linkGlow} blur={9} strength={2} color={linkCol} />
        <GlowFilter id={redGlow} blur={10} strength={2} color={orbCol} />
        <radialGradient id={orbGrad} cx="38%" cy="35%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
          <stop offset="30%" stopColor={orbCol} />
          <stop offset="100%" stopColor={mixHex('#450A0A', COLORS.goldEdge, orbColorT)} />
        </radialGradient>
        <radialGradient id={auraGrad}>
          <stop offset="0%" stopColor={COLORS.goldLight} stopOpacity={0.45} />
          <stop offset="60%" stopColor={COLORS.gold} stopOpacity={0.18} />
          <stop offset="100%" stopColor={COLORS.gold} stopOpacity={0} />
        </radialGradient>
      </defs>

      {aura > 0.001 && <ellipse cx={mid.x} cy={mid.y - 40} rx={480 * (0.6 + 0.4 * aura)} ry={520 * (0.6 + 0.4 * aura)} fill={`url(#${auraGrad})`} opacity={aura} />}

      <SilhouetteRig {...rigA} visible={intro * (a.visible ?? 1)} />
      <SilhouetteRig {...rigB} visible={intro * (b.visible ?? 1)} />

      <g opacity={linkIntro} filter={`url(#${linkGlow})`}>
        <path d={`M ${pA.x} ${pA.y} Q ${ctrl.x} ${ctrl.y} ${pB.x} ${pB.y}`} fill="none" stroke={linkCol} strokeWidth={7 + 3 * aura} strokeLinecap="round" opacity={0.7} />
        {flow}
      </g>
      {pulse}

      {showOrb && (
        <g filter={`url(#${redGlow})`} transform={`translate(${orb.x} ${orb.y}) scale(${orbScale})`}>
          <circle r={orbR} fill={`url(#${orbGrad})`} />
          <circle r={orbR} fill="none" stroke={mixHex(COLORS.dangerLight, '#FEF3C7', orbColorT)} strokeWidth={3} opacity={0.7} />
        </g>
      )}
      {landRing >= 0 && landRing < 20 && (
        <circle cx={restOnB.x} cy={restOnB.y + 40} r={30 + landRing * 7} fill="none" stroke="#FECACA" strokeWidth={4} opacity={1 - landRing / 20} />
      )}
      {aura > 0.001 && aura < 0.98 && (
        <circle cx={hover.x} cy={hover.y} r={60 + 500 * aura} fill="none" stroke={COLORS.goldLight} strokeWidth={6 * (1 - aura)} opacity={1 - aura} />
      )}
    </SvgStage>
  );
};
