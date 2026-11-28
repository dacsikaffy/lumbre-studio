import React from 'react';
import type {Point, RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../SvgStage';
import {SilhouetteRig} from '../SilhouetteRig';
import {GlowFilter} from '../GlowFilter';
import {useSvgId} from '../../utils/svg';
import {easeInOut, lin, loopCycle, loopPhase, progress, rand, randRange, springAt} from '../../utils/animation';
import {mixHex} from '../../utils/color';
import {COLORS} from '../../utils/theme';

export interface WeatherShieldProps {
  protector?: RigConfig | null;
  protectee?: RigConfig | null;
  shieldCenter?: Point;
  shieldRadius?: number;
  /** 0..1 → número de gotas. */
  rainIntensity?: number;
  /** Grados de inclinación de la lluvia. */
  rainAngle?: number;
  /** Período base entre relámpagos (se ajusta al loop). */
  lightningPeriodSec?: number;
  /** Desfase 0..1 del relámpago dentro de su ciclo (evita que caiga justo en el frame 0). */
  lightningOffset?: number;
  shieldColor?: string;
  /** Transformación del escudo en barra dorada horizontal (segundos locales de la escena). */
  flattenStartSec?: number;
  flattenEndSec?: number;
  /** Altura (y) y semiancho de la barra resultante. */
  flattenToY?: number;
  flattenHalfWidth?: number;
}

export const DEFAULT_PROTECTOR: RigConfig = {role: 'male', x: 610, y: 1500, posture: 'protective', scale: 1};
export const DEFAULT_PROTECTEE: RigConfig = {
  role: 'female',
  x: 430,
  y: 1500,
  posture: 'kneeling',
  scale: 0.9,
  headTilt: -6,
  leftArmAngle: 24,
  rightArmAngle: 40,
  rightElbow: 70,
};

const T1 = Math.PI * 1.04;
const T2 = Math.PI * 1.96;

/** Lluvia determinista + relámpago con destello + escudo curvo que desvía las gotas. */
export const WeatherShieldScene: React.FC<WeatherShieldProps & {timing: SceneTiming}> = ({
  timing,
  protector = DEFAULT_PROTECTOR,
  protectee = DEFAULT_PROTECTEE,
  shieldCenter = {x: 540, y: 1150},
  shieldRadius = 360,
  rainIntensity = 1,
  rainAngle = 14,
  lightningPeriodSec = 3,
  lightningOffset = 0.35,
  shieldColor = '#38BDF8',
  flattenStartSec,
  flattenEndSec,
  flattenToY = 1380,
  flattenHalfWidth = 220,
}) => {
  const {frame, fps, globalFrame, loopTotal, skipIntro} = timing;
  const flat =
    flattenStartSec !== undefined && flattenEndSec !== undefined
      ? progress(frame, flattenStartSec * fps, flattenEndSec * fps)
      : 0;
  const shieldTint = mixHex(shieldColor, COLORS.gold, flat);
  const glowId = useSvgId('ws-glow');
  const boltGlowId = useSvgId('ws-bolt');
  const fillId = useSvgId('ws-fill');

  const intro = skipIntro ? 1 : springAt(frame, fps, 2);
  const shieldIntro = skipIntro ? 1 : springAt(frame, fps, 12);
  const C = shieldCenter;
  const R = Math.max(1, shieldRadius * shieldIntro);
  const arcTopLimit = C.y + R * Math.sin(T1);

  // ── Relámpago (reloj de loop) ──
  const lc = loopCycle(globalFrame, loopTotal, lightningPeriodSec * fps, lightningOffset);
  const age = lc.phase * lc.period;
  const flicker = age > 6 && age < 9 ? 0.35 : 1;
  const bolt = age < 20 ? lin(age, 3, 20, 1, 0) * flicker : 0;
  const flash = lin(age, 0, 12, 0.26, 0);
  const tx = C.x + randRange(`ws-tx-${lc.index}`, -0.45, 0.45) * R;
  const target = {x: tx, y: C.y - Math.sqrt(Math.max(0, R * R - (tx - C.x) ** 2))};
  const bx = C.x + randRange(`ws-bx-${lc.index}`, -280, 280);
  const boltPts: Point[] = [];
  const N = 10;
  for (let j = 0; j <= N; j++) {
    const t = j / N;
    const jitter = j === 0 || j === N ? 0 : randRange(`ws-j-${lc.index}-${j}`, -46, 46);
    boltPts.push({x: bx + (target.x - bx) * t + jitter, y: -40 + (target.y + 40) * t});
  }
  const branchFrom = boltPts[4];
  const branch = [branchFrom, {x: branchFrom.x + 70, y: branchFrom.y + 90}, {x: branchFrom.x + 50, y: branchFrom.y + 170}, {x: branchFrom.x + 110, y: branchFrom.y + 250}];
  const toPts = (pts: Point[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const shieldBright = 0.75 + 0.9 * bolt;

  // ── Lluvia determinista con colisión contra el escudo ──
  const a = (rainAngle * Math.PI) / 180;
  const u = {x: Math.sin(a), y: Math.cos(a)};
  const spanY = 2350;
  const Ltot = spanY / u.y;
  const count = Math.round(170 * rainIntensity * (1 - flat));
  const drops: React.ReactNode[] = [];
  const splashes: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const speed = randRange(`ws-sp-${i}`, 0.75, 1.3);
    const ph = loopPhase(globalFrame, loopTotal, 72 / speed, rand(`ws-ph-${i}`));
    const len = randRange(`ws-len-${i}`, 40, 90);
    const P0 = {x: randRange(`ws-x-${i}`, -500, 1150), y: -250};
    const s = ph * Ltot;
    const head = {x: P0.x + u.x * s, y: P0.y + u.y * s};
    // Intersección recta–círculo
    const dx = P0.x - C.x;
    const dy = P0.y - C.y;
    const bq = u.x * dx + u.y * dy;
    const cq = dx * dx + dy * dy - R * R;
    const disc = bq * bq - cq;
    let s1 = Infinity;
    if (disc > 0 && shieldIntro > 0.2 && flat < 0.2) {
      const cand = -bq - Math.sqrt(disc);
      const iy = P0.y + u.y * cand;
      if (cand > 0 && iy < arcTopLimit) s1 = cand;
    }
    if (s <= s1) {
      drops.push(
        <line key={i} x1={head.x - u.x * len} y1={head.y - u.y * len} x2={head.x} y2={head.y} stroke={COLORS.rain} strokeWidth={2.5} strokeLinecap="round" />,
      );
      continue;
    }
    // Gota desviada: reflejo amortiguado sobre la normal + gravedad
    const imp = {x: P0.x + u.x * s1, y: P0.y + u.y * s1};
    const d = s - s1;
    const tailS = s - len;
    if (tailS < s1) {
      const t0 = {x: P0.x + u.x * tailS, y: P0.y + u.y * tailS};
      drops.push(<line key={`in-${i}`} x1={t0.x} y1={t0.y} x2={imp.x} y2={imp.y} stroke={COLORS.rain} strokeWidth={2.5} strokeLinecap="round" />);
    }
    if (d < 300) {
      const n = {x: (imp.x - C.x) / R, y: (imp.y - C.y) / R};
      const dot = u.x * n.x + u.y * n.y;
      const r = {x: u.x - 2 * dot * n.x, y: u.y - 2 * dot * n.y};
      const k = d * 0.5;
      const pos = {x: imp.x + r.x * k, y: imp.y + r.y * k + 0.0016 * d * d};
      const o = 1 - d / 300;
      drops.push(
        <line key={`out-${i}`} x1={pos.x - r.x * 14} y1={pos.y - r.y * 14} x2={pos.x} y2={pos.y} stroke="rgba(224,242,254,0.8)" strokeWidth={2.2} strokeLinecap="round" opacity={o} />,
      );
    }
    if (d < 26) {
      const o = 1 - d / 26;
      splashes.push(<circle key={`sp-${i}`} cx={imp.x} cy={imp.y} r={5 + d * 0.8} fill="none" stroke="#E0F2FE" strokeWidth={2} opacity={o * 0.85} />);
      // Chispas: 3 trazos cortos que salen a lo largo de la tangente/normal
      const nx = (imp.x - C.x) / R;
      const ny = (imp.y - C.y) / R;
      for (let sp = 0; sp < 3; sp++) {
        const ang = Math.atan2(ny, nx) + randRange(`ws-sa-${i}-${sp}`, -1.1, 1.1);
        const r0 = 4 + d * 1.6;
        const r1 = r0 + 10 * o;
        splashes.push(
          <line
            key={`sk-${i}-${sp}`}
            x1={imp.x + Math.cos(ang) * r0}
            y1={imp.y + Math.sin(ang) * r0}
            x2={imp.x + Math.cos(ang) * r1}
            y2={imp.y + Math.sin(ang) * r1}
            stroke="#FFFFFF"
            strokeWidth={2.4}
            strokeLinecap="round"
            opacity={o}
          />,
        );
      }
    }
  }

  // Arco (o arco → barra horizontal, interpolado punto a punto durante el "flatten")
  const arc = (r: number) => {
    if (flat <= 0) {
      return `M ${C.x + r * Math.cos(T1)} ${C.y + r * Math.sin(T1)} A ${r} ${r} 0 0 1 ${C.x + r * Math.cos(T2)} ${C.y + r * Math.sin(T2)}`;
    }
    const e = easeInOut(flat);
    let d = '';
    for (let k = 0; k <= 32; k++) {
      const u = k / 32;
      const th = T1 + (T2 - T1) * u;
      const ax = C.x + r * Math.cos(th);
      const ay = C.y + r * Math.sin(th);
      const bx = C.x - flattenHalfWidth + 2 * flattenHalfWidth * u;
      d += `${k === 0 ? 'M' : 'L'} ${(ax + (bx - ax) * e).toFixed(1)} ${(ay + (flattenToY - ay) * e).toFixed(1)} `;
    }
    return d;
  };
  const breathe = loopPhase(globalFrame, loopTotal, 180);

  return (
    <SvgStage>
      <defs>
        <GlowFilter id={glowId} blur={10} strength={2} color={shieldTint} />
        <GlowFilter id={boltGlowId} blur={12} strength={3} color="#BFDBFE" />
        <radialGradient id={fillId} cx={C.x} cy={C.y} r={R} gradientUnits="userSpaceOnUse">
          <stop offset="55%" stopColor={shieldColor} stopOpacity={0} />
          <stop offset="100%" stopColor={shieldColor} stopOpacity={0.3} />
        </radialGradient>
      </defs>

      <ellipse cx={540} cy={1450} rx={420} ry={26} fill="rgba(56,189,248,0.07)" />
      <g>{drops}</g>

      {protectee && <SilhouetteRig {...protectee} breathe={breathe} visible={intro * (protectee.visible ?? 1)} />}
      {protector && <SilhouetteRig {...protector} breathe={(breathe + 0.5) % 1} visible={intro * (protector.visible ?? 1)} />}

      {shieldIntro > 0.01 && (
        <g opacity={Math.min(1, shieldIntro * 1.4)}>
          {flat < 1 && <path d={`${arc(R)} Z`} fill={`url(#${fillId})`} opacity={shieldBright * (1 - flat)} />}
          <path d={arc(R)} fill="none" stroke={shieldTint} strokeWidth={12 + 24 * flat} strokeLinecap="round" filter={`url(#${glowId})`} opacity={Math.min(1, 0.9 * shieldBright)} />
          <path d={arc(R)} fill="none" stroke={flat > 0 ? '#FEF3C7' : '#E0F2FE'} strokeWidth={3 + 3 * flat} strokeLinecap="round" opacity={0.85} />
          <path d={arc(R - 26)} fill="none" stroke="#E0F2FE" strokeWidth={2.5} strokeLinecap="round" opacity={0.25 * (1 - flat)} />
          <path d={arc(R - 52)} fill="none" stroke="#E0F2FE" strokeWidth={2} strokeLinecap="round" opacity={0.12 * (1 - flat)} />
          {splashes}
        </g>
      )}

      {bolt * (1 - flat) > 0.001 && (
        <g opacity={bolt * (1 - flat)} filter={`url(#${boltGlowId})`}>
          <polyline points={toPts(boltPts)} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={toPts(branch)} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" opacity={0.8} />
          <circle cx={target.x} cy={target.y} r={26 + 30 * (1 - bolt)} fill="#FFFFFF" opacity={0.5 * bolt} />
        </g>
      )}
      {flash * (1 - flat) > 0.001 && <rect x={0} y={0} width={1080} height={1920} fill="#E0F2FE" opacity={flash * (1 - flat)} />}
    </SvgStage>
  );
};
