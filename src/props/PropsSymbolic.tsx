/**
 * Props SIMBÓLICOS (video "ChosenMan"): estados interiores que se ven.
 *   mindHead   → corte "rayos X" de una cabeza de perfil: ruido rojo (confusión) → onda dorada → calma
 *   chaosCloud → maraña de estática roja (para poner sobre la cabeza de un personaje)
 *   chestFlame → llama de luz en el pecho: brillante → comprimida → expandida con rayos
 *   bellJar    → campana de cristal con sombra que encierra y apaga
 *   aura       → aura protectora dorada detrás de un personaje
 * Misma convención que Props.tsx: base en (0,0), objeto hacia arriba, `t` = estado animable.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useSvgId} from '../utils/svg';
import {clamp01, lerp, loopPhase, randRange} from '../utils/animation';
import {mixHex} from '../utils/color';
import type {PropProps} from './Props';
import {FONT_FAMILY} from '../utils/fonts';

const GOLD = '#FBBF24';
const GOLD_LIGHT = '#FEF3C7';
const RED = '#EF4444';
const PINK_EDGE = '#F9A8D4';

const useIdle = (period: number, offset = 0) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return loopPhase(frame, durationInFrames, period, offset);
};

/** Líneas quebradas al azar dentro de un círculo; cambian cada `step` frames (estática). */
const scribbles = (seed: string, count: number, r: number, amount: number, frame: number, step = 3) => {
  const k = Math.floor(frame / step);
  return Array.from({length: count}).map((_, i) => {
    const n = 5 + Math.floor(randRange(`${seed}-n-${i}`, 0, 4));
    const pts: string[] = [];
    for (let j = 0; j < n; j++) {
      const a = randRange(`${seed}-a-${i}-${j}-${k}`, 0, Math.PI * 2);
      const d = Math.sqrt(randRange(`${seed}-d-${i}-${j}-${k}`, 0, 1)) * r * (0.4 + 0.6 * amount);
      pts.push(`${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d * 0.85).toFixed(1)}`);
    }
    return pts.join(' ');
  });
};

/**
 * Cabeza de perfil (mira a la derecha) con el interior visible.
 * `t` 0→1: el caos crece (ruido rojo más rápido y denso). 1→2: una onda dorada barre de izquierda a
 * derecha y deja detrás un interior sereno. 2 = calma total.
 */
export const MindHead: React.FC<PropProps> = ({t = 0}) => {
  const frame = useCurrentFrame();
  const id = {
    glass: useSvgId('mh-glass'),
    clip: useSvgId('mh-clip'),
    calmClip: useSvgId('mh-calm'),
    chaosClip: useSvgId('mh-chaos'),
    glow: useSvgId('mh-glow'),
    red: useSvgId('mh-red'),
    wave: useSvgId('mh-wave'),
    calmGrad: useSvgId('mh-calmgrad'),
  };
  const chaos = clamp01(t);
  const wave = clamp01(t - 1);
  // Ventana del "cerebro".
  const CX = -10;
  const CY = -600;
  const RX = 250;
  const RY = 215;
  const waveX = lerp(CX - RX - 80, CX + RX + 80, wave);
  const head =
    'M -150 0 L -150 -180 C -260 -230 -330 -380 -320 -560 C -310 -780 -150 -880 30 -870 C 220 -860 330 -740 330 -580 ' +
    'C 330 -520 342 -490 366 -450 L 388 -402 C 394 -386 378 -376 356 -373 C 366 -352 362 -332 350 -320 C 362 -302 352 -282 332 -272 ' +
    'C 332 -232 302 -200 242 -196 C 182 -192 142 -180 132 -150 L 132 0 Z';
  const hair =
    'M -40 -880 C -230 -880 -360 -760 -360 -560 C -360 -380 -300 -230 -230 -120 C -200 -70 -260 -20 -300 10 L -170 10 C -150 -60 -140 -150 -150 -200 C -250 -260 -300 -400 -290 -560 C -280 -740 -160 -840 -40 -880 Z';
  const lines = scribbles('mind', 16, Math.min(RX, RY), chaos, frame, chaos > 0.7 ? 2 : 3);
  const idle = useIdle(150);
  const calmAmt = wave;
  return (
    <g>
      <defs>
        <linearGradient id={id.glass} x1={0} y1={0} x2={1} y2={1}>
          <stop offset="0%" stopColor="#F9A8D4" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#831843" stopOpacity={0.55} />
        </linearGradient>
        <clipPath id={id.clip}>
          <ellipse cx={CX} cy={CY} rx={RX} ry={RY} />
        </clipPath>
        <clipPath id={id.chaosClip}>
          <rect x={waveX} y={CY - RY - 10} width={2 * RX + 200} height={2 * RY + 20} />
        </clipPath>
        <clipPath id={id.calmClip}>
          <rect x={CX - RX - 200} y={CY - RY - 10} width={Math.max(0, waveX - (CX - RX - 200))} height={2 * RY + 20} />
        </clipPath>
        <filter id={id.glow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={10} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={id.red} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={4} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={id.wave} x1={0} y1={0} x2={1} y2={0}>
          <stop offset="0%" stopColor={GOLD} stopOpacity={0} />
          <stop offset="70%" stopColor={GOLD} stopOpacity={0.55} />
          <stop offset="100%" stopColor={GOLD_LIGHT} stopOpacity={0.95} />
        </linearGradient>
        <radialGradient id={id.calmGrad}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.75} />
          <stop offset="60%" stopColor={GOLD} stopOpacity={0.3} />
          <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* pelo detrás, cabeza de cristal */}
      <path d={hair} fill="#9D174D" opacity={0.55} />
      <path d={head} fill={`url(#${id.glass})`} stroke={PINK_EDGE} strokeWidth={6} filter={`url(#${id.glow})`} />
      {/* ventana interior */}
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="#1A0612" opacity={0.72} />
      <g clipPath={`url(#${id.clip})`}>
        {/* CAOS (a la derecha de la onda) */}
        <g clipPath={`url(#${id.chaosClip})`}>
        <g transform={`translate(${CX} ${CY}) rotate(${(frame * lerp(0.5, 4, chaos)) % 360})`}>
          <circle r={RX} fill={RED} opacity={0.12 + 0.18 * chaos} />
          <g filter={`url(#${id.red})`}>
            {lines.map((p, i) => (
              <polyline key={i} points={p} fill="none" stroke={i % 3 ? RED : '#FCA5A5'} strokeWidth={i % 4 ? 3 : 5} strokeLinejoin="bevel" opacity={(0.25 + 0.75 * chaos) * (i % 2 ? 0.8 : 1)} />
            ))}
          </g>
          {Array.from({length: 40}).map((_, i) => (
            <rect
              key={`s${i}`}
              x={randRange(`sx-${i}-${Math.floor(frame / 2)}`, -RX, RX)}
              y={randRange(`sy-${i}-${Math.floor(frame / 2)}`, -RY, RY)}
              width={randRange(`sw-${i}`, 6, 22)}
              height={3}
              fill="#FECACA"
              opacity={0.6 * chaos}
            />
          ))}
        </g>
        </g>
        {/* CALMA (detrás de la onda) */}
        <g clipPath={`url(#${id.calmClip})`}>
          <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill={`url(#${id.calmGrad})`} opacity={0.9} />
          {[0, 1, 2, 3, 4].map((i) => {
            const y = CY - 120 + i * 60;
            const amp = 10 + 4 * Math.sin(idle * Math.PI * 2 + i);
            return (
              <path
                key={i}
                d={`M ${CX - RX} ${y} C ${CX - RX / 2} ${y - amp}, ${CX - RX / 4} ${y + amp}, ${CX} ${y} S ${CX + RX / 2} ${y - amp}, ${CX + RX} ${y}`}
                fill="none"
                stroke={GOLD_LIGHT}
                strokeWidth={3}
                opacity={0.55 * calmAmt + 0.2}
              />
            );
          })}
        </g>
        {/* frente de la onda */}
        {wave > 0 && wave < 1 && <rect x={waveX - 160} y={CY - RY} width={170} height={2 * RY} fill={`url(#${id.wave})`} />}
      </g>
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke={mixHex('#FCA5A5', GOLD, wave)} strokeWidth={4} opacity={0.7} />
      {/* corazón de luz en el pecho (abajo, cuello) cuando hay calma */}
      <circle cx={0} cy={-60} r={lerp(10, 26, calmAmt)} fill={mixHex('#F472B6', GOLD_LIGHT, calmAmt)} opacity={0.5 + 0.4 * calmAmt} filter={`url(#${id.glow})`} />
    </g>
  );
};

/** Estática roja alrededor de una cabeza. `t` = intensidad (0..1). */
export const ChaosCloud: React.FC<PropProps> = ({t = 1}) => {
  const frame = useCurrentFrame();
  const glow = useSvgId('cc-glow');
  const a = clamp01(t);
  const lines = scribbles('cloud', 10, 120, a, frame, 3);
  return (
    <g transform={`translate(0 -120) rotate(${(frame * lerp(1, 3, a)) % 360})`} opacity={a}>
      <defs>
        <filter id={glow} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={3} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${glow})`}>
        {lines.map((p, i) => (
          <polyline key={i} points={p} fill="none" stroke={i % 3 ? RED : '#FCA5A5'} strokeWidth={3} strokeLinejoin="bevel" opacity={0.8} />
        ))}
      </g>
    </g>
  );
};

/**
 * Llama de luz (para el pecho). `t` 0 = radiante · 1 = comprimida y apagada · 2 = expandida con rayos.
 */
export const ChestFlame: React.FC<PropProps> = ({t = 0}) => {
  const frame = useCurrentFrame();
  const ids = {glow: useSvgId('cf-glow'), grad: useSvgId('cf-grad'), halo: useSvgId('cf-halo'), ray: useSvgId('cf-ray')};
  const dim = clamp01(t);
  const grow = clamp01(t - 1);
  const size = grow > 0 ? lerp(0.38, 1.55, grow) : lerp(1, 0.38, dim);
  const bright = grow > 0 ? lerp(0.35, 1, grow) : lerp(1, 0.35, dim);
  const flick = 1 + 0.06 * Math.sin(frame * 0.5) + 0.04 * Math.sin(frame * 1.3);
  const sway = 5 * Math.sin(frame * 0.21);
  const col = mixHex('#B45309', GOLD, bright);
  const p = useIdle(90);
  return (
    <g>
      <defs>
        <filter id={ids.glow} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation={12} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={ids.grad} x1={0} y1={1} x2={0} y2={0}>
          <stop offset="0%" stopColor={col} />
          <stop offset="60%" stopColor={mixHex(col, GOLD_LIGHT, 0.5)} />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <radialGradient id={ids.halo}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.8} />
          <stop offset="45%" stopColor={GOLD} stopOpacity={0.35} />
          <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={ids.ray} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0} />
          <stop offset="100%" stopColor={GOLD_LIGHT} stopOpacity={0.55} />
        </linearGradient>
      </defs>
      {/* god rays al expandirse */}
      {grow > 0 &&
        Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * 360 + p * 30;
          return <path key={i} d="M -26 0 L 26 0 L 70 -620 L -70 -620 Z" fill={`url(#${ids.ray})`} transform={`translate(0 -60) rotate(${a})`} opacity={0.75 * grow} />;
        })}
      <circle cx={0} cy={-60} r={170 * size} fill={`url(#${ids.halo})`} opacity={0.4 + 0.6 * bright} />
      <g transform={`scale(${size * flick})`} filter={`url(#${ids.glow})`}>
        <path d={`M 0 0 C -60 -10 -70 -70 -40 -110 C -30 -80 -10 -80 -12 -100 C -20 -140 ${-6 + sway} -180 ${10 + sway} -210 C 20 -170 60 -140 52 -80 C 70 -90 66 -60 62 -50 C 60 -14 30 0 0 0 Z`} fill={`url(#${ids.grad})`} opacity={0.55 + 0.45 * bright} />
        <path d={`M 0 -10 C -26 -14 -30 -50 -14 -76 C ${-4 + sway / 2} -100 ${4 + sway / 2} -120 ${8 + sway / 2} -130 C 20 -100 34 -70 26 -40 C 22 -18 12 -10 0 -10 Z`} fill="#FFFFFF" opacity={0.75 * bright} />
      </g>
      {/* chispas que suben */}
      {Array.from({length: 10}).map((_, i) => {
        const ph = (p + i / 10) % 1;
        const x = randRange(`fx-${i}`, -70, 70) + 12 * Math.sin((ph + i) * 6);
        return <circle key={i} cx={x * size} cy={(-40 - ph * 260) * size} r={lerp(4, 1.5, ph)} fill={GOLD_LIGHT} opacity={(1 - ph) * bright} />;
      })}
    </g>
  );
};

/** Campana de cristal con sombra dentro. `t` = oscuridad (0 cristal limpio, 1 sombra densa). */
export const BellJar: React.FC<PropProps> = ({t = 1}) => {
  const ids = {shade: useSvgId('bj-shade'), glass: useSvgId('bj-glass')};
  const d = clamp01(t);
  const idle = useIdle(120);
  const dome = 'M -170 0 L -170 -260 C -170 -400 -90 -460 0 -460 C 90 -460 170 -400 170 -260 L 170 0 Z';
  return (
    <g>
      <defs>
        <radialGradient id={ids.shade} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#1E1035" stopOpacity={0.55 * d} />
          <stop offset="100%" stopColor="#05020C" stopOpacity={0.9 * d} />
        </radialGradient>
        <linearGradient id={ids.glass} x1={0} y1={0} x2={1} y2={0}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35} />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="100%" stopColor="#C4B5FD" stopOpacity={0.18} />
        </linearGradient>
      </defs>
      <path d={dome} fill={`url(#${ids.shade})`} />
      {/* humo de sombra que se arremolina */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={40 * Math.sin((idle + i / 3) * Math.PI * 2)} cy={-200 - i * 70} rx={120 - i * 20} ry={40} fill="#0B0618" opacity={0.35 * d} />
      ))}
      <path d={dome} fill={`url(#${ids.glass})`} stroke="#DDD6FE" strokeWidth={4} opacity={0.9} />
      <path d="M -120 -280 C -120 -360 -80 -410 -30 -425" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
      <rect x={-185} y={-12} width={370} height={18} rx={9} fill="#4C1D95" opacity={0.85} />
      <circle cx={0} cy={-478} r={18} fill="#DDD6FE" opacity={0.85} />
    </g>
  );
};

/** Aura protectora dorada (detrás de un personaje). `t` = intensidad. */
export const Aura: React.FC<PropProps> = ({t = 1}) => {
  const ids = {grad: useSvgId('aura-g')};
  const a = clamp01(t);
  const p = useIdle(150);
  const pulse = 1 + 0.04 * Math.sin(p * Math.PI * 2);
  return (
    <g opacity={a}>
      <defs>
        <radialGradient id={ids.grad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.55} />
          <stop offset="55%" stopColor={GOLD} stopOpacity={0.22} />
          <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-330} rx={260 * pulse} ry={430 * pulse} fill={`url(#${ids.grad})`} />
      {[0, 1].map((i) => {
        const q = (p + i / 2) % 1;
        return <ellipse key={i} cx={0} cy={-330} rx={170 + 120 * q} ry={330 + 120 * q} fill="none" stroke={GOLD_LIGHT} strokeWidth={3} opacity={0.35 * (1 - q)} />;
      })}
    </g>
  );
};


const Glow: React.FC<{id: string; sd: number}> = ({id, sd}) => (
  <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation={sd} result="b" />
    <feMerge>
      <feMergeNode in="b" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

/**
 * Reloj de arena de luz (flota). `t` 0→1: arena que cae tranquila (espera).
 * 1→2: ANSIEDAD: el chorro se acelera, el vidrio tiembla y se tiñe de rojo, la arena se vacía y el
 * cristal se agrieta con chispas rojas. Base en (0,0), alto ≈ 520.
 */
export const GlowHourglass: React.FC<PropProps> = ({t = 0}) => {
  const frame = useCurrentFrame();
  const ids = {glow: useSvgId('gh-glow'), red: useSvgId('gh-red'), glass: useSvgId('gh-glass'), halo: useSvgId('gh-halo')};
  const calm = clamp01(t);
  const anx = clamp01(t - 1);
  const crack = clamp01((t - 1.35) / 0.65);
  const bob = useIdle(200);
  const slow = useIdle(40);
  const fast = useIdle(8);
  const sandP = 0.18 + 0.32 * calm + 0.45 * anx; // fracción ya caída
  const r = 1 - sandP;
  const jx = anx * 7 * Math.sin(frame * 2.3);
  const jy = anx * 4 * Math.cos(frame * 3.1);
  const sand = mixHex(GOLD, RED, anx * 0.85);
  const edge = mixHex('#BAE6FD', '#FCA5A5', anx);
  const yTop = -268 - 215 * r;
  const w = 8 + 78 * Math.sqrt(r);
  const h = 40 + 170 * sandP;
  const bulbs = 'M -92 -500 L 92 -500 Q 92 -360 12 -268 Q 92 -176 92 -20 L -92 -20 Q -92 -176 -12 -268 Q -92 -360 -92 -500 Z';
  const cracks = ['M -78 -455 L -52 -420 L -66 -384 L -30 -344 L -40 -312', 'M 70 -170 L 40 -138 L 58 -100 L 24 -66 L 34 -36', 'M 80 -440 L 54 -414 L 66 -380', 'M -74 -120 L -46 -96 L -60 -64'];
  return (
    <g transform={`translate(${jx} ${jy - 14 * Math.sin(bob * Math.PI * 2)})`}>
      <defs>
        <Glow id={ids.glow} sd={9} />
        <Glow id={ids.red} sd={5} />
        <linearGradient id={ids.glass} x1={0} y1={0} x2={1} y2={0}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.22} />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity={0.04} />
          <stop offset="100%" stopColor={edge} stopOpacity={0.16} />
        </linearGradient>
        <radialGradient id={ids.halo}>
          <stop offset="0%" stopColor={mixHex(GOLD_LIGHT, RED, anx)} stopOpacity={0.5} />
          <stop offset="100%" stopColor={mixHex(GOLD, RED, anx)} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-262} rx={260} ry={330} fill={`url(#${ids.halo})`} opacity={0.55 + 0.3 * anx} />
      <path d={bulbs} fill={`url(#${ids.glass})`} />
      {/* arena */}
      <g filter={`url(#${ids.glow})`}>
        <path d={`M ${-w} ${yTop} L ${w} ${yTop} Q ${w * 0.35} -300 0 -270 Q ${-w * 0.35} -300 ${-w} ${yTop} Z`} fill={sand} opacity={r > 0.02 ? 0.95 : 0} />
        <path d={`M -86 -22 C -50 ${-22 - h} 50 ${-22 - h} 86 -22 Z`} fill={sand} opacity={0.95} />
        <line x1={0} y1={-266} x2={0} y2={-22 - h * 0.75} stroke={sand} strokeWidth={4} strokeDasharray="8 12" strokeDashoffset={-slow * 20} opacity={1 - anx} />
        <line x1={0} y1={-266} x2={0} y2={-22 - h * 0.75} stroke={sand} strokeWidth={8} strokeDasharray="14 6" strokeDashoffset={-fast * 20} opacity={anx} />
      </g>
      {/* vidrio */}
      <path d={bulbs} fill="none" stroke={edge} strokeWidth={4} filter={`url(#${ids.glow})`} />
      <path d="M -66 -470 C -70 -410 -50 -350 -24 -300" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.45} />
      {/* tapas de luz */}
      {[-512, -8].map((y) => (
        <rect key={y} x={-120} y={y - 10} width={240} height={20} rx={10} fill={mixHex(GOLD_LIGHT, '#FECACA', anx)} filter={`url(#${ids.glow})`} />
      ))}
      {/* grietas */}
      {crack > 0 &&
        cracks.map((d, i) => (
          <path key={i} d={d} pathLength={1} fill="none" stroke="#FECACA" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${clamp01(crack * 1.4 - i * 0.12)} 1`} filter={`url(#${ids.red})`} />
        ))}
      {/* chispas rojas en el cuello */}
      {anx > 0.25 &&
        Array.from({length: 12}).map((_, i) => {
          const ph = (fast * 0.5 + i / 12) % 1;
          const a = randRange(`ghs-${i}`, 0, Math.PI * 2);
          const d = 30 + ph * 190;
          return <circle key={i} cx={Math.cos(a) * d} cy={-268 + Math.sin(a) * d * 0.8} r={lerp(6, 1.5, ph)} fill={i % 3 ? '#FCA5A5' : '#FEF3C7'} opacity={(1 - ph) * anx} />;
        })}
    </g>
  );
};

/**
 * Corazón de cristal (para el pecho, plano macro). `t` 0→1: aparecen grietas rojas que laten (heridas).
 * 1→2: hilos de luz dorada cosen cada grieta; el rojo se apaga y el corazón brilla en oro. Base en (0,0).
 */
export const HeartMend: React.FC<PropProps> = ({t = 0}) => {
  const ids = {glow: useSvgId('hm-glow'), red: useSvgId('hm-red'), fill: useSvgId('hm-fill'), halo: useSvgId('hm-halo')};
  const hurt = clamp01(t);
  const seal = clamp01(t - 1);
  const beatP = useIdle(48);
  const beat = Math.exp(-Math.pow(((beatP * 2) % 1) * 6, 2)); // doble latido
  const s = 1 + 0.05 * beat;
  const heart = 'M 0 -18 C -30 -40 -118 -74 -118 -146 C -118 -196 -80 -224 -44 -224 C -20 -224 -6 -212 0 -196 C 6 -212 20 -224 44 -224 C 80 -224 118 -196 118 -146 C 118 -74 30 -40 0 -18 Z';
  const cracks = ['M -8 -196 L 8 -166 L -12 -136 L 10 -104 L -6 -70 L 4 -44', 'M -88 -170 L -60 -150 L -70 -120 L -40 -104', 'M 84 -178 L 58 -154 L 72 -128 L 44 -110 L 52 -86', 'M -50 -96 L -26 -82 L -34 -60'];
  const halo = mixHex(RED, GOLD, seal);
  return (
    <g transform={`translate(0 -120) scale(${s}) translate(0 120)`}>
      <defs>
        <Glow id={ids.glow} sd={8} />
        <Glow id={ids.red} sd={5} />
        <radialGradient id={ids.fill} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor={mixHex('#FBCFE8', GOLD_LIGHT, seal)} stopOpacity={0.75} />
          <stop offset="100%" stopColor={mixHex('#DB2777', '#D97706', seal)} stopOpacity={0.45} />
        </radialGradient>
        <radialGradient id={ids.halo}>
          <stop offset="0%" stopColor={halo} stopOpacity={0.55} />
          <stop offset="100%" stopColor={halo} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-120} rx={230} ry={210} fill={`url(#${ids.halo})`} opacity={0.35 + 0.45 * Math.max(hurt * (1 - seal) * beat, seal)} />
      <path d={heart} fill={`url(#${ids.fill})`} stroke={mixHex(PINK_EDGE, GOLD_LIGHT, seal)} strokeWidth={5} filter={`url(#${ids.glow})`} />
      <path d="M -82 -186 C -96 -168 -96 -146 -86 -128" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.5} />
      {cracks.map((d, i) => (
        <g key={i}>
          <path d={d} pathLength={1} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${clamp01(hurt * 1.3 - i * 0.1)} 1`} opacity={(0.55 + 0.45 * beat) * (1 - seal * 0.9)} filter={`url(#${ids.red})`} />
          {seal > 0 && <path d={d} pathLength={1} fill="none" stroke={GOLD_LIGHT} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${clamp01(seal * 1.35 - i * 0.12)} 1`} filter={`url(#${ids.glow})`} />}
        </g>
      ))}
      {/* chispas doradas al coser */}
      {seal > 0 &&
        seal < 1 &&
        Array.from({length: 8}).map((_, i) => {
          const ph = (beatP * 2 + i / 8) % 1;
          return <circle key={i} cx={randRange(`hm-${i}`, -90, 90)} cy={-60 - ph * 200} r={lerp(5, 1.5, ph)} fill={GOLD_LIGHT} opacity={(1 - ph) * Math.sin(seal * Math.PI)} />;
        })}
    </g>
  );
};

/** Haz vertical de luz dorada desde arriba (god rays) con chispas que suben. Base en los pies. `t` = intensidad. */
export const LightBeam: React.FC<PropProps> = ({t = 1}) => {
  const ids = {col: useSvgId('lb-col'), ray: useSvgId('lb-ray'), floor: useSvgId('lb-floor')};
  const a = clamp01(t);
  const p = useIdle(180);
  const q = useIdle(90);
  if (a <= 0.001) return null;
  return (
    <g opacity={a}>
      <defs>
        <linearGradient id={ids.col} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.05} />
          <stop offset="55%" stopColor={GOLD_LIGHT} stopOpacity={0.32} />
          <stop offset="100%" stopColor={GOLD} stopOpacity={0.5} />
        </linearGradient>
        <linearGradient id={ids.ray} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.4} />
          <stop offset="100%" stopColor={GOLD_LIGHT} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={ids.floor}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.8} />
          <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* rayos que bajan en abanico */}
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
        const sway = 4 * Math.sin((p + k * 0.13) * Math.PI * 2);
        return <path key={k} d="M -14 -2300 L 14 -2300 L 60 -200 L -60 -200 Z" fill={`url(#${ids.ray})`} transform={`rotate(${k * 4.5 + sway} 0 -2300)`} opacity={0.35 + 0.25 * Math.sin((q + k * 0.2) * Math.PI * 2)} />;
      })}
      <path d="M -110 -2300 L 110 -2300 L 210 0 L -210 0 Z" fill={`url(#${ids.col})`} />
      <ellipse cx={0} cy={0} rx={300} ry={60} fill={`url(#${ids.floor})`} />
      {Array.from({length: 16}).map((_, i) => {
        const ph = (p * 2 + i / 16) % 1;
        const x = randRange(`lb-${i}`, -170, 170) + 14 * Math.sin((ph + i) * 5);
        return <circle key={i} cx={x} cy={-ph * 1000} r={lerp(6, 2, ph)} fill={GOLD_LIGHT} opacity={(1 - ph) * 0.9} />;
      })}
    </g>
  );
};


/**
 * Bocadillo de cristal con una FRASE (lo que "él" dice). La punta está en (0,0) y el bocadillo arriba.
 * `text`: la frase ('\n' = salto de línea; '…' = puntos de "escribiendo").
 * `t` 0→1: aparece (dulce, rosa). 1→2: se vuelve ROJO y tiembla. 2→3: se agrieta.
 * `color`: tono dulce (por defecto rosa); si se da, salen corazoncitos mientras es dulce ("suena a amor").
 */
export const SpeechBubble: React.FC<PropProps & {text?: string}> = ({t = 1, text = '…', color}) => {
  const frame = useCurrentFrame();
  const ids = {glow: useSvgId('sb-glow'), fill: useSvgId('sb-fill')};
  const appear = clamp01(t);
  const red = clamp01(t - 1);
  const crack = clamp01(t - 2);
  const sweet = color ?? PINK_EDGE;
  const dots = text === '…';
  const lines = dots ? [''] : text.split('\n');
  const FS = 46;
  const longest = Math.max(...lines.map((l) => l.length));
  const W = dots ? 230 : Math.min(820, Math.max(280, longest * FS * 0.56 + 100));
  const H = dots ? 120 : 64 + lines.length * FS * 1.18;
  const x0 = -W * 0.36;
  const y1 = -46; // borde inferior
  const y0 = y1 - H;
  // pop con rebote al aparecer
  const back = (p: number) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  const s = appear <= 0 ? 0 : 0.55 + 0.45 * back(appear);
  const jitter = red * (1 - crack * 0.7) * 5 * Math.sin(frame * 2.7);
  const edge = mixHex(sweet, RED, red);
  const fillTop = mixHex('#FFFFFF', '#7F1D1D', red);
  const idle = useIdle(90);
  const body = `M ${x0 + 34} ${y0} L ${x0 + W - 34} ${y0} Q ${x0 + W} ${y0} ${x0 + W} ${y0 + 34} L ${x0 + W} ${y1 - 34} Q ${x0 + W} ${y1} ${x0 + W - 34} ${y1} L 46 ${y1} L 0 0 L 6 ${y1} L ${x0 + 34} ${y1} Q ${x0} ${y1} ${x0} ${y1 - 34} L ${x0} ${y0 + 34} Q ${x0} ${y0} ${x0 + 34} ${y0} Z`;
  // grietas que parten de un punto de impacto
  const cx = x0 + W * 0.62;
  const cy = y0 + H * 0.4;
  const rays = [
    [cx, cy, cx - W * 0.3, y0 + 6],
    [cx, cy, x0 + 10, cy + H * 0.25],
    [cx, cy, cx + W * 0.25, y1 - 4],
    [cx, cy, x0 + W - 6, y0 + H * 0.2],
    [cx, cy, cx - W * 0.12, y1 - 2],
  ];
  if (appear <= 0) return null;
  return (
    <g transform={`translate(${jitter} 0) scale(${s})`} opacity={clamp01(appear * 2)}>
      <defs>
        <Glow id={ids.glow} sd={7} />
        <linearGradient id={ids.fill} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor={fillTop} stopOpacity={0.26 + 0.3 * red} />
          <stop offset="100%" stopColor={mixHex(sweet, '#450A0A', red)} stopOpacity={0.16 + 0.4 * red} />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#${ids.fill})`} stroke={edge} strokeWidth={5} strokeLinejoin="round" filter={`url(#${ids.glow})`} />
      <path d={`M ${x0 + 30} ${y0 + 22} L ${x0 + W * 0.45} ${y0 + 22}`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.35 * (1 - red)} />
      {dots
        ? [0, 1, 2].map((i) => {
            const b = Math.max(0, Math.sin((idle * 2 - i * 0.18) * Math.PI * 2));
            return <circle key={i} cx={x0 + W / 2 + (i - 1) * 48} cy={(y0 + y1) / 2 - 14 * b} r={14} fill={mixHex('#FFFFFF', sweet, 0.3)} />;
          })
        : lines.map((l, i) => (
            <text
              key={i}
              x={x0 + W / 2}
              y={y0 + 32 + FS * 0.92 + i * FS * 1.18}
              textAnchor="middle"
              fontFamily={FONT_FAMILY}
              fontWeight={800}
              fontSize={FS}
              fill={mixHex('#FFFFFF', '#FECACA', red)}
              style={{letterSpacing: -0.5}}
            >
              {l}
            </text>
          ))}
      {crack > 0 &&
        rays.map(([ax, ay, bx, by], i) => {
          const mx = (ax + bx) / 2 + (i % 2 ? 14 : -14);
          const my = (ay + by) / 2 + (i % 2 ? -10 : 10);
          return <path key={i} d={`M ${ax} ${ay} L ${mx} ${my} L ${bx} ${by}`} pathLength={1} fill="none" stroke="#FFE4E6" strokeWidth={4} strokeLinejoin="round" strokeDasharray={`${clamp01(crack * 1.6 - i * 0.12)} 1`} filter={`url(#${ids.glow})`} />;
        })}
      {/* corazoncitos mientras es dulce */}
      {color &&
        red < 1 &&
        Array.from({length: 6}).map((_, i) => {
          const ph = (idle + i / 6) % 1;
          const hx = x0 + randRange(`sbh-${i}`, 0.1, 0.9) * W;
          const hy = y0 - ph * 150;
          return <path key={i} d="M 0 6 C -12 -4 -14 -14 -6 -16 C -2 -17 0 -14 0 -12 C 0 -14 2 -17 6 -16 C 14 -14 12 -4 0 6 Z" transform={`translate(${hx} ${hy}) scale(${lerp(1.6, 0.8, ph)})`} fill={sweet} opacity={(1 - ph) * (1 - red)} />;
        })}
    </g>
  );
};

/** Muro de cristal oscuro que sube del suelo (aislar). Base en (0,0), alto ≈ 900. `t` 0→1 = sube. */
export const GlassWall: React.FC<PropProps> = ({t = 1}) => {
  const ids = {glow: useSvgId('gw-glow'), fill: useSvgId('gw-fill'), sheen: useSvgId('gw-sheen')};
  const p = clamp01(t);
  const h = 980 * p;
  const W = 170;
  if (p <= 0) return null;
  return (
    <g>
      <defs>
        <Glow id={ids.glow} sd={10} />
        <linearGradient id={ids.fill} x1={0} y1={0} x2={1} y2={0}>
          <stop offset="0%" stopColor="#2E1065" stopOpacity={0.5} />
          <stop offset="50%" stopColor="#0B0618" stopOpacity={0.72} />
          <stop offset="100%" stopColor="#2E1065" stopOpacity={0.5} />
        </linearGradient>
        <linearGradient id={ids.sheen} x1={0} y1={0} x2={1} y2={1}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-W / 2} y={-h} width={W} height={h} rx={10} fill={`url(#${ids.fill})`} />
      <rect x={-W / 2} y={-h} width={W} height={h} rx={10} fill={`url(#${ids.sheen})`} />
      <rect x={-W / 2} y={-h} width={W} height={h} rx={10} fill="none" stroke="#A78BFA" strokeWidth={5} filter={`url(#${ids.glow})`} />
      <line x1={-W / 2 + 26} y1={-h + 40} x2={-W / 2 + 26} y2={-40} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.3} />
    </g>
  );
};


/**
 * Hilos de oro que se tejen solos (Dios obrando donde no ves). Base en (0,0), tapiz de 640×900 hacia arriba.
 * `t` 0→0.5: urdimbre (verticales); 0.5→1: trama (horizontales, por encima y por debajo); 1→1.5: brilla entero.
 */
export const GoldWeave: React.FC<PropProps> = ({t = 0}) => {
  const ids = {glow: useSvgId('gw2-glow'), halo: useSvgId('gw2-halo')};
  const warp = clamp01(t / 0.5);
  const weft = clamp01((t - 0.5) / 0.5);
  const shine = clamp01((t - 1) / 0.5);
  const p = useIdle(120);
  const W = 640;
  const H = 900;
  const N = 7;
  const cols = Array.from({length: N}, (_, i) => -W / 2 + ((i + 0.5) * W) / N);
  const rows = Array.from({length: N}, (_, i) => -H + ((i + 0.5) * H) / N);
  if (t <= 0) return null;
  return (
    <g>
      <defs>
        <Glow id={ids.glow} sd={6} />
        <radialGradient id={ids.halo}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.45} />
          <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-H / 2} rx={W * 0.75} ry={H * 0.62} fill={`url(#${ids.halo})`} opacity={0.25 + 0.6 * shine} />
      <g filter={`url(#${ids.glow})`}>
        {cols.map((x, i) => {
          const sway = 10 * Math.sin((p + i * 0.13) * Math.PI * 2);
          return <path key={`v${i}`} d={`M ${x} 0 C ${x + sway} ${-H * 0.33} ${x - sway} ${-H * 0.66} ${x} ${-H}`} pathLength={1} fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${clamp01(warp * 1.6 - i * 0.09)} 1`} opacity={0.75 + 0.25 * shine} />;
        })}
        {rows.map((y, j) => {
          // pasa por encima y por debajo de los hilos verticales
          const d = cols.reduce((acc, x, i) => acc + ` Q ${x} ${y + ((i + j) % 2 === 0 ? -12 : 12)} ${x + W / N / 2} ${y}`, `M ${-W / 2} ${y}`);
          return <path key={`h${j}`} d={d} pathLength={1} fill="none" stroke={GOLD_LIGHT} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${clamp01(weft * 1.6 - j * 0.09)} 1`} opacity={0.8 + 0.2 * shine} />;
        })}
      </g>
      {/* chispa que recorre el tapiz */}
      {weft > 0 && weft < 1 && <circle cx={-W / 2 + W * ((weft * 1.6) % 1)} cy={rows[Math.min(N - 1, Math.floor(weft * N))]} r={9} fill="#FFFFFF" filter={`url(#${ids.glow})`} />}
    </g>
  );
};

/**
 * Sepulcro de cristal (Lázaro). Base en (0,0). `t` 0→1: la piedra rueda y sale luz dorada;
 * 0 = cerrado con una rendija de luz.
 */
export const GlassTomb: React.FC<PropProps> = ({t = 0}) => {
  const ids = {glow: useSvgId('gt-glow'), rock: useSvgId('gt-rock'), inner: useSvgId('gt-in'), ray: useSvgId('gt-ray')};
  const open = clamp01(t);
  const roll = Math.min(1, open * 1.15);
  const p = useIdle(150);
  const rock = 'M -300 0 C -320 -180 -240 -330 -40 -350 C 180 -370 310 -240 300 0 Z';
  const door = 'M -95 0 L -95 -160 A 95 95 0 0 1 95 -160 L 95 0 Z';
  return (
    <g>
      <defs>
        <Glow id={ids.glow} sd={8} />
        <linearGradient id={ids.rock} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor="#312E81" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#0B0618" stopOpacity={0.85} />
        </linearGradient>
        <radialGradient id={ids.inner} cx="50%" cy="70%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="45%" stopColor={GOLD_LIGHT} stopOpacity={0.95} />
          <stop offset="100%" stopColor={GOLD} stopOpacity={0.7} />
        </radialGradient>
        <linearGradient id={ids.ray} x1={0} y1={1} x2={0} y2={0}>
          <stop offset="0%" stopColor={GOLD_LIGHT} stopOpacity={0.55} />
          <stop offset="100%" stopColor={GOLD_LIGHT} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* rayos que salen al abrirse */}
      {open > 0.35 &&
        Array.from({length: 9}).map((_, i) => {
          const a = -80 + i * 20 + 3 * Math.sin((p + i * 0.1) * Math.PI * 2);
          return <path key={i} d="M -30 0 L 30 0 L 120 -1100 L -120 -1100 Z" fill={`url(#${ids.ray})`} transform={`translate(0 -110) rotate(${a})`} opacity={clamp01((open - 0.35) / 0.4) * 0.8} />;
        })}
      <path d={rock} fill={`url(#${ids.rock})`} stroke="#A5B4FC" strokeWidth={4} filter={`url(#${ids.glow})`} />
      <path d="M -220 -200 C -180 -280 -100 -320 -20 -326" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.3} />
      <path d={door} fill="#05030A" />
      <path d={door} fill={`url(#${ids.inner})`} opacity={0.12 + 0.88 * open} />
      {/* piedra de cristal que rueda */}
      <g transform={`translate(${lerp(0, 230, roll)} 0) rotate(${roll * 150} 0 -115)`} opacity={1 - clamp01((open - 0.8) / 0.2) * 0.3}>
        <circle cx={0} cy={-115} r={115} fill="#1E1B4B" fillOpacity={0.75} stroke="#C7D2FE" strokeWidth={4} filter={`url(#${ids.glow})`} />
        <circle cx={0} cy={-115} r={72} fill="none" stroke="#C7D2FE" strokeWidth={3} opacity={0.4} />
        <path d="M -60 -170 C -40 -195 -10 -205 20 -200" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
      </g>
      {/* rendija de luz con la piedra puesta */}
      {open < 0.3 && <path d="M 96 -30 L 112 -150" stroke={GOLD_LIGHT} strokeWidth={5} strokeLinecap="round" opacity={(0.3 - open) * 2.5 * (0.6 + 0.4 * Math.sin(p * Math.PI * 4))} filter={`url(#${ids.glow})`} />}
    </g>
  );
};

export const PROPS_SYMBOLIC = {
  mindHead: MindHead,
  chaosCloud: ChaosCloud,
  chestFlame: ChestFlame,
  bellJar: BellJar,
  aura: Aura,
  glowHourglass: GlowHourglass,
  heartMend: HeartMend,
  lightBeam: LightBeam,
  speechBubble: SpeechBubble,
  glassWall: GlassWall,
  goldWeave: GoldWeave,
  glassTomb: GlassTomb,
};
