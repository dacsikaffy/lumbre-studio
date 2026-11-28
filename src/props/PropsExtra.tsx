/**
 * Props adicionales (Fase 3, segunda tanda): barca y redes de Galilea, roca, cartel de cruce,
 * puente, cuerda, muro de ladrillos, piezas de puzle, regadera, planta marchita, escudo.
 * Misma convención que Props.tsx: base en (0,0), objeto hacia arriba, `t` = estado animable.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useSvgId} from '../utils/svg';
import {clamp01, lerp, loopPhase, randRange} from '../utils/animation';
import {mixHex} from '../utils/color';
import type {PropProps} from './Props';

const OUT = '#3A2414';
const useIdle = (period: number, offset = 0) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return loopPhase(frame, durationInFrames, period, offset);
};
const LG: React.FC<{id: string; a: string; b: string; horizontal?: boolean}> = ({id, a, b, horizontal}) => (
  <linearGradient id={id} x1={0} y1={0} x2={horizontal ? 1 : 0} y2={horizontal ? 0 : 1}>
    <stop offset="0%" stopColor={a} />
    <stop offset="100%" stopColor={b} />
  </linearGradient>
);

/** Barca de pesca de Galilea. `t` = oleaje (0 calma, 1 tormenta): se mece más. */
export const Boat: React.FC<PropProps> = ({t = 0}) => {
  const id = useSvgId('boat');
  const p = useIdle(lerp(160, 60, clamp01(t)));
  const rock = Math.sin(p * Math.PI * 2) * lerp(3, 14, clamp01(t));
  const bob = Math.cos(p * Math.PI * 2) * lerp(4, 16, clamp01(t));
  return (
    <g transform={`translate(0 ${bob}) rotate(${rock} 0 -60)`}>
      <defs>
        <LG id={id} a="#A0683A" b="#5A3418" />
      </defs>
      <path d="M -230 -110 L 230 -110 Q 200 -20 120 0 L -120 0 Q -200 -20 -230 -110 Z" fill={`url(#${id})`} stroke={OUT} strokeWidth={4} />
      {[-150, -60, 30, 120].map((x) => (
        <line key={x} x1={x} y1={-108} x2={x + 10} y2={-6} stroke="#4A2C18" strokeWidth={3} opacity={0.6} />
      ))}
      <path d="M -230 -110 L 230 -110" stroke="#C9925A" strokeWidth={8} strokeLinecap="round" />
      <line x1={-20} y1={-110} x2={-20} y2={-430} stroke="#6B4123" strokeWidth={10} strokeLinecap="round" />
      <path d="M -14 -420 Q 140 -330 160 -140 L -14 -140 Z" fill="#F3E9D2" stroke="#BFAE8C" strokeWidth={3} opacity={0.95} />
      <line x1={-20} y1={-140} x2={170} y2={-140} stroke="#6B4123" strokeWidth={6} />
    </g>
  );
};

/** Red de pesca. `t` = 0 vacía → 1 llena de peces. */
export const Net: React.FC<PropProps> = ({t = 0}) => {
  const full = clamp01(t);
  const sag = 40 + 70 * full;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= 8; i++) {
    const x = -180 + i * 45;
    lines.push(<path key={`v${i}`} d={`M ${x} -220 Q ${x * 0.9} ${-110 + sag * 0.5} ${x * 0.7} ${-20}`} fill="none" stroke="#C9B48E" strokeWidth={2.5} opacity={0.8} />);
  }
  for (let k = 0; k <= 5; k++) {
    const y = -220 + k * 40;
    lines.push(<path key={`h${k}`} d={`M -180 ${y} Q 0 ${y + sag * (k / 5)} 180 ${y}`} fill="none" stroke="#C9B48E" strokeWidth={2.5} opacity={0.8} />);
  }
  return (
    <g>
      {full > 0.05 &&
        Array.from({length: Math.round(16 * full)}).map((_, i) => {
          const x = randRange(`net-x-${i}`, -130, 130);
          const y = randRange(`net-y-${i}`, -150, -40) + sag * 0.3;
          const r = randRange(`net-r-${i}`, -40, 40);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <path d="M -30 0 Q -10 -16 14 -4 L 30 -16 L 26 0 L 30 16 L 14 4 Q -10 16 -30 0 Z" fill={mixHex('#9FC3DD', '#5A7E99', (i % 3) / 3)} stroke="#2A3E50" strokeWidth={2} />
            </g>
          );
        })}
      {lines}
      <line x1={-190} y1={-224} x2={190} y2={-224} stroke="#8A6A3A" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Roca grande (cimiento firme). */
export const Rock: React.FC<PropProps> = () => {
  const id = useSvgId('rock');
  return (
    <g>
      <defs>
        <LG id={id} a="#8E8A96" b="#3E3A48" />
      </defs>
      <path d="M -260 0 L -230 -120 Q -180 -200 -60 -210 L 80 -214 Q 210 -200 250 -110 L 270 0 Z" fill={`url(#${id})`} stroke="#24212C" strokeWidth={4} />
      <path d="M -150 -170 L -100 -110 L -130 -40 M 60 -200 L 40 -130 L 90 -70" fill="none" stroke="#24212C" strokeWidth={4} opacity={0.6} />
      <path d="M -200 -150 Q -120 -196 0 -202" fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** Cartel de cruce de caminos. `t` (-1..1) inclina la flecha elegida. */
export const Signpost: React.FC<PropProps> = ({t = 0}) => {
  const id = useSvgId('sign');
  const pick = Math.max(-1, Math.min(1, t));
  const arrow = (dir: number, y: number, chosen: boolean) => (
    <g transform={`translate(0 ${y})`}>
      <path d={`M 0 -26 L ${dir * 150} -26 L ${dir * 180} 0 L ${dir * 150} 26 L 0 26 Z`} fill={chosen ? '#F5C451' : `url(#${id})`} stroke={OUT} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      <defs>
        <LG id={id} a="#B07A4A" b="#6B4123" />
      </defs>
      <rect x={-12} y={-380} width={24} height={380} fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      {arrow(-1, -320, pick < -0.3)}
      {arrow(1, -240, pick > 0.3)}
    </g>
  );
};

/** Puente que se construye tabla a tabla. `t` = 0..1 longitud construida (de izquierda a derecha). */
export const Bridge: React.FC<PropProps> = ({t = 1}) => {
  const built = clamp01(t);
  const planks = 14;
  return (
    <g>
      <path d={`M -360 -60 Q 0 0 ${lerp(-360, 360, built)} ${built < 1 ? -60 + 60 * Math.sin(built * Math.PI) : -60}`} fill="none" stroke="#8A6A3A" strokeWidth={5} />
      {Array.from({length: planks}).map((_, i) => {
        const u = (i + 0.5) / planks;
        if (u > built) return null;
        const x = lerp(-360, 360, u);
        const y = -60 + 60 * Math.sin(u * Math.PI);
        return <rect key={i} x={x - 22} y={y - 8} width={44} height={16} rx={3} fill="#A0683A" stroke={OUT} strokeWidth={2.5} />;
      })}
      <path d={`M -360 -140 Q 0 -80 ${lerp(-360, 360, built)} -140`} fill="none" stroke="#C9925A" strokeWidth={4} />
    </g>
  );
};

/** Cuerda horizontal (tira y afloja). `t` = desplazamiento del nudo central (-1..1). */
export const Rope: React.FC<PropProps> = ({t = 0}) => {
  const k = Math.max(-1, Math.min(1, t)) * 120;
  const p = useIdle(20);
  const vib = Math.sin(p * Math.PI * 2) * 4;
  return (
    <g transform="translate(0 -60)">
      <path d={`M -360 0 Q ${k / 2} ${vib} 360 0`} fill="none" stroke="#B08A5A" strokeWidth={12} strokeLinecap="round" />
      <path d={`M -360 0 Q ${k / 2} ${vib} 360 0`} fill="none" stroke="#7A5A30" strokeWidth={4} strokeDasharray="10 12" />
      <circle cx={k} cy={vib / 2} r={18} fill="#E53E3E" stroke={OUT} strokeWidth={3} />
    </g>
  );
};

/** Muro de ladrillos que se levanta (o se derriba). `t` = 0..1 altura. */
export const BrickWall: React.FC<PropProps> = ({t = 1}) => {
  const rows = 7;
  const shown = Math.round(clamp01(t) * rows * 6);
  const bricks: React.ReactNode[] = [];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 6; c++) {
      if (n++ >= shown) break;
      const x = -270 + c * 90 + (r % 2) * 45;
      bricks.push(<rect key={`${r}-${c}`} x={x} y={-56 - r * 56} width={86} height={52} rx={4} fill={mixHex('#9A4A32', '#7A3424', ((r + c) % 3) / 3)} stroke="#3A1A10" strokeWidth={3} />);
    }
  }
  return <g>{bricks}</g>;
};

/** Dos piezas de puzle que encajan. `t` = 0 separadas → 1 unidas. */
export const Puzzle: React.FC<PropProps> = ({t = 1}) => {
  const gap = lerp(160, 0, clamp01(t));
  const piece = (color: string, dir: number) => (
    <g transform={`translate(${dir * (gap / 2)} 0)`}>
      <path
        d={
          dir < 0
            ? 'M -200 -260 L 0 -260 L 0 -180 Q 40 -200 40 -150 Q 40 -100 0 -120 L 0 -40 L -200 -40 Z'
            : 'M 0 -260 L 200 -260 L 200 -40 L 0 -40 L 0 -120 Q 40 -100 40 -150 Q 40 -200 0 -180 Z'
        }
        fill={color}
        stroke={OUT}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </g>
  );
  return (
    <g>
      {piece('#5AA6E8', -1)}
      {piece('#F47FB8', 1)}
    </g>
  );
};

/** Regadera (cuidar, nutrir). */
export const WateringCan: React.FC<PropProps> = () => {
  const id = useSvgId('can');
  return (
    <g>
      <defs>
        <LG id={id} a="#9FB4C8" b="#5A6E82" />
      </defs>
      <path d="M -80 0 L -90 -130 L 70 -130 L 60 0 Z" fill={`url(#${id})`} stroke="#2A3E50" strokeWidth={3} />
      <path d="M 66 -100 L 170 -170 L 180 -156 L 70 -70" fill={`url(#${id})`} stroke="#2A3E50" strokeWidth={3} />
      <path d="M -90 -110 Q -150 -110 -140 -60 Q -130 -20 -86 -30" fill="none" stroke="#2A3E50" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

/** Planta: `t` = 0 marchita (gris, caída) → 1 sana (verde, erguida). */
export const Plant: React.FC<PropProps> = ({t = 1}) => {
  const h = clamp01(t);
  const col = mixHex('#8A7A5A', '#3E9A4A', h);
  const leaf = mixHex('#A08A60', '#5AC768', h);
  const droop = lerp(70, 0, h);
  return (
    <g>
      <path d="M -70 0 L -60 -80 L 60 -80 L 70 0 Z" fill="#B0683A" stroke={OUT} strokeWidth={3} />
      <path d={`M 0 -80 Q ${droop * 0.3} -170 ${droop} ${-240 + droop * 1.4}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
      {[0.4, 0.65, 0.9].map((k, i) => {
        const x = droop * k * k;
        const y = -80 - 160 * k + droop * k * 1.2;
        const s = i % 2 ? 1 : -1;
        return <path key={k} d={`M ${x} ${y} q ${s * 50} ${-30 + droop * 0.6} ${s * 70} ${droop * 0.5}`} fill="none" stroke={leaf} strokeWidth={14} strokeLinecap="round" />;
      })}
      {h > 0.8 && <circle cx={droop} cy={-246} r={18 * (h - 0.8) * 5} fill="#F472B6" />}
    </g>
  );
};

/** Escudo de la fe. */
export const Shield: React.FC<PropProps> = () => {
  const id = useSvgId('shield');
  return (
    <g>
      <defs>
        <LG id={id} a="#FFF1B8" b="#B7791F" horizontal />
      </defs>
      <path d="M 0 0 Q -150 -60 -140 -260 L 0 -300 L 140 -260 Q 150 -60 0 0 Z" fill={`url(#${id})`} stroke={OUT} strokeWidth={4} />
      <path d="M 0 -250 L 0 -60 M -60 -190 L 60 -190" stroke="#8A1E2E" strokeWidth={18} strokeLinecap="round" />
    </g>
  );
};

export const PROPS_EXTRA = {
  boat: Boat,
  net: Net,
  rock: Rock,
  signpost: Signpost,
  bridge: Bridge,
  rope: Rope,
  brickWall: BrickWall,
  puzzle: Puzzle,
  wateringCan: WateringCan,
  plant: Plant,
  shield: Shield,
};
