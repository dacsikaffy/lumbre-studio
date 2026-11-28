import React from 'react';
import {spring} from 'remotion';
import type {RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../SvgStage';
import {SilhouetteRig, getRigAnchors} from '../SilhouetteRig';
import {GlowFilter} from '../GlowFilter';
import {useSvgId} from '../../utils/svg';
import {decay, lerp, loopPhase, progress, rand, randRange, springAt, type Point} from '../../utils/animation';
import {COLORS} from '../../utils/theme';
import {mixHex} from '../../utils/color';

export interface BlockedPrayerCeilingProps {
  /** Un personaje (compatibilidad) o varios emisores. */
  character?: RigConfig;
  characters?: RigConfig[];
  /** Borde inferior del muro (y del lienzo). */
  wallY?: number;
  wallRows?: number;
  /** Segundos entre haces de luz (por emisor). */
  beamEverySec?: number;
  /** Velocidad del haz en px/frame. */
  beamSpeed?: number;
  /** Retraso del primer haz (s) si no hay `beamWindows`. */
  startOffsetSec?: number;
  /** Ventanas [inicio, fin] (s locales) en las que se emiten haces. */
  beamWindows?: [number, number][];
  /** Segundo local en que un haz grande de cada emisor choca exactamente (sincronía con SFX/cámara). */
  syncHitSec?: number;
  /** Segundo local en que los ladrillos se abren y sube una columna de luz libre. */
  openAtSec?: number;
  /** Hilo tenso entre los dos primeros personajes. */
  tether?: boolean;
  /** 0..1 vibración del hilo. */
  tetherTension?: number;
  beamColor?: string;
}

const DEFAULT_CHARACTER: RigConfig = {
  role: 'male',
  x: 520,
  y: 1440,
  scale: 0.95,
  posture: 'kneeling',
  leftArmAngle: 160,
  rightArmAngle: 160,
  leftElbow: 12,
  rightElbow: 12,
  headTilt: -14,
  torsoLean: -2,
  heartGlow: 0.55,
};

const BRICK_W = 150;
const BRICK_H = 62;
const BEAM_LEN = 200;
const BOUNCE_FRAMES = 14;
const PARTICLE_LIFE = 55;

interface Beam {
  emit: Point;
  launch: number;
  seed: string;
  big: boolean;
}

/** Oración bloqueada: haces dorados que suben, chocan con un techo de ladrillos, rebotan y se fragmentan. */
export const BlockedPrayerCeiling: React.FC<BlockedPrayerCeilingProps & {timing: SceneTiming}> = ({
  timing,
  character,
  characters,
  wallY = 600,
  wallRows = 4,
  beamEverySec = 0.7,
  beamSpeed = 26,
  startOffsetSec = 0.3,
  beamWindows,
  syncHitSec,
  openAtSec,
  tether = false,
  tetherTension = 0.5,
  beamColor = COLORS.gold,
}) => {
  const {frame, fps, globalFrame, loopTotal, skipIntro} = timing;
  const beamGlow = useSvgId('bp-glow');
  const brickGrad = useSvgId('bp-brick');
  const impactGrad = useSvgId('bp-impact');
  const columnGrad = useSvgId('bp-column');
  const tetherGlow = useSvgId('bp-tether');

  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const wallIntro = skipIntro ? 1 : springAt(frame, fps, 6);
  const breathe = loopPhase(globalFrame, loopTotal, 180);
  const rigs = (characters ?? [character ?? DEFAULT_CHARACTER]).map((c, i) => ({...c, breathe: (breathe + i * 0.37) % 1}));
  const emitters = rigs.map((r) => {
    const a = getRigAnchors(r);
    return {x: a.headTop.x, y: a.headTop.y - 30 * a.scale};
  });

  const openF = openAtSec !== undefined ? openAtSec * fps : Infinity;
  const open = frame >= openF ? spring({frame: frame - openF, fps, config: {damping: 16, stiffness: 70, mass: 1}}) : 0;

  // Programa de haces
  const interval = Math.max(1, beamEverySec * fps);
  const windows = beamWindows ?? [[startOffsetSec, Infinity] as [number, number]];
  const beams: Beam[] = [];
  emitters.forEach((emit, ei) => {
    windows.forEach(([w0, w1], wi) => {
      for (let k = 0; ; k++) {
        const launch = w0 * fps + k * interval + (ei * interval) / Math.max(1, emitters.length);
        if (launch > Math.min(w1 * fps, frame) || launch >= openF) break;
        beams.push({emit, launch, seed: `${ei}-${wi}-${k}`, big: false});
      }
    });
    if (syncHitSec !== undefined) {
      const travel = (emit.y - wallY) / beamSpeed;
      beams.push({emit, launch: syncHitSec * fps - travel, seed: `sync-${ei}`, big: true});
    }
  });

  const beamNodes: React.ReactNode[] = [];
  const impacts: React.ReactNode[] = [];
  const particles: React.ReactNode[] = [];
  let shakeAmt = 0;

  beams.forEach((b, bi) => {
    const dt = frame - b.launch;
    if (dt < 0) return;
    const travel = Math.max(1, (b.emit.y - wallY) / beamSpeed);
    if (dt > travel + BOUNCE_FRAMES + PARTICLE_LIFE) return;
    const ex = b.emit.x + randRange(`bp-ex-${b.seed}`, -20, 20);
    const tx = b.big ? b.emit.x + (540 - b.emit.x) * 0.35 : ex + randRange(`bp-tx-${b.seed}`, -110, 110);
    const xAt = (yy: number) => ex + ((tx - ex) * (b.emit.y - yy)) / (b.emit.y - wallY);
    const w = b.big ? 24 : 14;
    const len = b.big ? BEAM_LEN * 1.4 : BEAM_LEN;

    if (dt < travel) {
      const headY = b.emit.y - beamSpeed * dt;
      const tailY = Math.min(b.emit.y, headY + len);
      beamNodes.push(
        <g key={`b-${bi}`}>
          <line x1={xAt(tailY)} y1={tailY} x2={xAt(headY)} y2={headY} stroke={beamColor} strokeWidth={w} strokeLinecap="round" opacity={0.75} />
          <line x1={xAt(tailY)} y1={tailY} x2={xAt(headY)} y2={headY} stroke="#FFFBEB" strokeWidth={w * 0.3} strokeLinecap="round" />
        </g>,
      );
      return;
    }
    const dtt = dt - travel;
    shakeAmt += decay(dtt, 7) * (b.big ? 2.2 : 1);
    const rest = len - beamSpeed * dtt;
    if (rest > 0) {
      beamNodes.push(<line key={`c-${bi}`} x1={tx} y1={wallY} x2={xAt(wallY + rest)} y2={wallY + rest} stroke={beamColor} strokeWidth={w} strokeLinecap="round" opacity={0.75} />);
    }
    impacts.push(<ellipse key={`i-${bi}`} cx={tx} cy={wallY} rx={b.big ? 150 : 90} ry={b.big ? 50 : 34} fill={`url(#${impactGrad})`} opacity={decay(dtt, b.big ? 16 : 10)} />);
    if (dtt < BOUNCE_FRAMES) {
      const y1 = wallY + 8 * dtt;
      const L = 46 * (1 - dtt / BOUNCE_FRAMES);
      beamNodes.push(<line key={`r-${bi}`} x1={tx} y1={y1} x2={tx} y2={y1 + L} stroke="#FFFBEB" strokeWidth={6} strokeLinecap="round" opacity={1 - dtt / BOUNCE_FRAMES} />);
      return;
    }
    const pa = dtt - BOUNCE_FRAMES;
    const n = b.big ? 18 : 10;
    for (let p = 0; p < n; p++) {
      const vx = randRange(`bp-vx-${b.seed}-${p}`, -6, 6);
      const vy = randRange(`bp-vy-${b.seed}-${p}`, -4, 1.5);
      const px = tx + vx * pa;
      const py = wallY + 8 * BOUNCE_FRAMES + vy * pa + 0.32 * pa * pa;
      const size = randRange(`bp-s-${b.seed}-${p}`, 5, 10) * (1 - (pa / PARTICLE_LIFE) * 0.5);
      particles.push(
        <rect
          key={`p-${bi}-${p}`}
          x={px - size / 2}
          y={py - size / 2}
          width={size}
          height={size}
          transform={`rotate(${45 + pa * 8 * (p % 2 ? 1 : -1)} ${px} ${py})`}
          fill={p % 3 === 0 ? '#FFFBEB' : beamColor}
          opacity={1 - pa / PARTICLE_LIFE}
        />,
      );
    }
  });

  // Muro (vibra con los impactos, se abre hacia los lados)
  const shake = Math.min(2.5, shakeAmt) * 6;
  const rows: React.ReactNode[] = [];
  const top = wallY - wallRows * BRICK_H;
  for (let r = 0; r < wallRows; r++) {
    const off = r % 2 ? BRICK_W / 2 : 0;
    for (let c = -1; c * BRICK_W < 1080 + BRICK_W; c++) {
      const idx = r * 100 + c;
      const jx = shake * (rand(`bp-jx-${idx}`) - 0.5) * 2 * Math.sin(frame * 1.7 + idx);
      const jy = shake * (rand(`bp-jy-${idx}`) - 0.5) * Math.cos(frame * 1.3 + idx);
      let bx = c * BRICK_W - off + jx;
      let by = top + r * BRICK_H + jy - (1 - wallIntro) * 300;
      let rot = 0;
      let o = 1;
      if (open > 0) {
        const cx = bx + BRICK_W / 2 - 540;
        const dir = cx < 0 ? -1 : 1;
        bx += dir * open * (260 + Math.abs(cx) * 0.5 + rand(`bp-ox-${idx}`) * 80);
        by -= open * randRange(`bp-oy-${idx}`, 20, 140);
        rot = dir * open * randRange(`bp-or-${idx}`, 6, 30);
        o = 1 - open * 0.85;
      }
      rows.push(
        <g key={idx} opacity={o} transform={rot ? `rotate(${rot} ${bx + BRICK_W / 2} ${by + BRICK_H / 2})` : undefined}>
          <rect x={bx + 3} y={by + 3} width={BRICK_W - 6} height={BRICK_H - 6} rx={6} fill={`url(#${brickGrad})`} stroke={COLORS.mortar} strokeWidth={4} />
          <line x1={bx + 12} x2={bx + BRICK_W - 12} y1={by + 10} y2={by + 10} stroke="#94A3B8" strokeWidth={2} opacity={0.35} />
        </g>,
      );
    }
  }

  // Columna de luz libre tras abrirse el techo
  const midEmit = emitters.reduce((acc, e) => ({x: acc.x + e.x / emitters.length, y: acc.y + e.y / emitters.length}), {x: 0, y: 0});
  const colRise = openF < Infinity ? progress(frame, openF + 6, openF + 40) : 0;
  const colTop = lerp(midEmit.y, -80, colRise);
  const colW = 70 + 50 * open;

  // Hilo tenso entre los dos primeros personajes
  let tetherNode: React.ReactNode = null;
  if (tether && rigs.length >= 2) {
    const a = getRigAnchors(rigs[0]).chest;
    const b = getRigAnchors(rigs[1]).chest;
    const relax = open;
    const vib = Math.sin(frame * 1.4) * 10 * tetherTension * (1 - relax);
    const mid = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + vib + 60 * relax};
    const col = mixHex('#E2E8F0', COLORS.gold, relax);
    tetherNode = (
      <g filter={`url(#${tetherGlow})`} opacity={intro}>
        <path d={`M ${a.x} ${a.y} Q ${mid.x} ${mid.y} ${b.x} ${b.y}`} fill="none" stroke={col} strokeWidth={4 + 2 * tetherTension * (1 - relax)} strokeLinecap="round" />
      </g>
    );
  }

  return (
    <SvgStage>
      <defs>
        <GlowFilter id={beamGlow} blur={10} strength={2} color={beamColor} />
        <GlowFilter id={tetherGlow} blur={6} strength={2} color={open > 0.5 ? COLORS.gold : '#CBD5E1'} opacity={0.7} />
        <linearGradient id={brickGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={COLORS.brickLight} />
          <stop offset="100%" stopColor={COLORS.brickDark} />
        </linearGradient>
        <radialGradient id={impactGrad}>
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity={0.95} />
          <stop offset="45%" stopColor={beamColor} stopOpacity={0.6} />
          <stop offset="100%" stopColor={beamColor} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={columnGrad} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={beamColor} stopOpacity={0} />
          <stop offset="35%" stopColor={beamColor} stopOpacity={0.55} />
          <stop offset="50%" stopColor="#FFFBEB" stopOpacity={0.95} />
          <stop offset="65%" stopColor={beamColor} stopOpacity={0.55} />
          <stop offset="100%" stopColor={beamColor} stopOpacity={0} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1080} height={Math.max(0, top - (1 - wallIntro) * 300)} fill="#0F172A" opacity={0.85 * wallIntro * (1 - open)} />
      {colRise > 0 && (
        <g filter={`url(#${beamGlow})`}>
          <rect x={midEmit.x - colW / 2} y={colTop} width={colW} height={midEmit.y - colTop} fill={`url(#${columnGrad})`} opacity={open} />
        </g>
      )}
      <g opacity={wallIntro}>{rows}</g>

      {tetherNode}
      {rigs.map((r, i) => (
        <SilhouetteRig key={i} {...r} visible={intro * (r.visible ?? 1)} />
      ))}

      <g filter={`url(#${beamGlow})`}>
        {beamNodes}
        {particles}
      </g>
      {impacts}
    </SvgStage>
  );
};
