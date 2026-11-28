/**
 * BIBLIOTECA DE PROPS — objetos ilustrados planos con degradados (docs/STYLE_GUIDE.md §5).
 *
 * Convención: coordenadas locales con la BASE del objeto en (0, 0) y el objeto hacia arriba (y < 0),
 * altura nominal ≈ 200 unidades. Usa <Prop kind="..." x y scale /> para colocarlos en el lienzo.
 * `t` (0..1) es el "estado" animable de cada prop (abrir, romper, crecer, llenar…);
 * `frame` anima los detalles en reposo (llamas, alas) con el reloj de loop.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useSvgId} from '../utils/svg';
import {clamp01, lerp, loopPhase, rand, randRange} from '../utils/animation';
import {mixHex} from '../utils/color';
import {PROPS_EXTRA} from './PropsExtra';
import {PROPS_SYMBOLIC} from './PropsSymbolic';

type Stop = [number, string, number?];
const LG: React.FC<{id: string; stops: Stop[]; x2?: number; y2?: number}> = ({id, stops, x2 = 0, y2 = 1}) => (
  <linearGradient id={id} x1={0} y1={0} x2={x2} y2={y2}>
    {stops.map(([o, c, a = 1], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a} />
    ))}
  </linearGradient>
);
const RG: React.FC<{id: string; stops: Stop[]; cx?: string; cy?: string}> = ({id, stops, cx = '50%', cy = '50%'}) => (
  <radialGradient id={id} cx={cx} cy={cy}>
    {stops.map(([o, c, a = 1], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a} />
    ))}
  </radialGradient>
);

const GOLD: Stop[] = [[0, '#FFF1B8'], [0.45, '#F5C451'], [1, '#B7791F']];
const WOOD: Stop[] = [[0, '#B07A4A'], [1, '#6B4123']];
const STONE: Stop[] = [[0, '#C9C3B8'], [1, '#7D766C']];
const CLAY: Stop[] = [[0, '#D9925A'], [1, '#8A4A22']];
const OUT = '#3A2414';

export interface PropProps {
  /** Estado animable 0..1 (ver cada prop). */
  t?: number;
  /** Frame global para detalles en reposo. */
  frame?: number;
  /** Color principal opcional. */
  color?: string;
  /** Texto (bocadillos). */
  text?: string;
}

/** Resplandor suave para los props de cristal (estilo del canal: cuerpo de vidrio + luz interior). */
const GlassGlow: React.FC<{id: string; sd?: number}> = ({id, sd = 6}) => (
  <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation={sd} result="b" />
    <feMerge>
      <feMergeNode in="b" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

const useIdle = (period: number, offset = 0) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return loopPhase(frame, durationInFrames, period, offset);
};

const Flame: React.FC<{x: number; y: number; s?: number; seed?: number}> = ({x, y, s = 1, seed = 0}) => {
  const id = useSvgId('flame');
  const p = useIdle(21, seed * 0.17);
  const q = useIdle(34, seed * 0.31);
  const k = 1 + 0.09 * Math.sin(p * 6.283) + 0.05 * Math.sin(q * 6.283);
  const sway = 3 * Math.sin(q * 6.283);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <RG id={id} cy="70%" stops={[[0, '#FFFFFF'], [0.45, '#FFE08A'], [1, '#FF7A1A']]} />
      </defs>
      <circle cx={0} cy={-20} r={60 * k} fill="#FFB067" opacity={0.18} />
      <path d={`M 0 0 Q ${-12 * k} -18 ${sway} ${-48 * k} Q ${12 * k} -18 0 0 Z`} fill={`url(#${id})`} />
    </g>
  );
};

/* ───────────── Fe / Biblia ───────────── */

const Cross: React.FC<PropProps> = ({color}) => {
  const id = useSvgId('cross');
  return (
    <g>
      <defs>
        <LG id={id} x2={1} y2={0} stops={color ? [[0, mixHex(color, '#FFFFFF', 0.4)], [1, color]] : GOLD} />
      </defs>
      <rect x={-14} y={-220} width={28} height={220} rx={6} fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      <rect x={-70} y={-170} width={140} height={26} rx={6} fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      <path d="M -8 -212 L -8 -10" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

const Crown: React.FC<PropProps> = () => {
  const id = useSvgId('crown');
  return (
    <g>
      <defs>
        <LG id={id} stops={GOLD} />
      </defs>
      <path d="M -90 0 L -100 -90 L -55 -50 L -30 -110 L 0 -55 L 30 -110 L 55 -50 L 100 -90 L 90 0 Z" fill={`url(#${id})`} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-92} y={-22} width={184} height={22} rx={4} fill="#D69E2E" stroke={OUT} strokeWidth={3} />
      {[-60, 0, 60].map((x, i) => (
        <circle key={x} cx={x} cy={-11} r={7} fill={['#E53E3E', '#3182CE', '#38A169'][i]} stroke="#FFF" strokeWidth={1.5} />
      ))}
      {[-100, -30, 30, 100].map((x) => (
        <circle key={x} cx={x} cy={x === -100 || x === 100 ? -92 : -112} r={6} fill="#FFF8DC" />
      ))}
    </g>
  );
};

const ThornCrown: React.FC<PropProps> = () => (
  <g>
    {[0, 1, 2].map((k) => (
      <ellipse key={k} cx={0} cy={-36 - k * 4} rx={90 - k * 4} ry={30} fill="none" stroke={['#5C3A1E', '#7A4E2A', '#4A2E16'][k]} strokeWidth={9} transform={`rotate(${(k - 1) * 4} 0 -40)`} />
    ))}
    {Array.from({length: 16}).map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const x = Math.cos(a) * 88;
      const y = -40 + Math.sin(a) * 30;
      return <path key={i} d={`M ${x} ${y} l ${Math.cos(a + 0.6) * 20} ${Math.sin(a + 0.6) * 12 - 8}`} stroke="#3A2414" strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);

const OilLamp: React.FC<PropProps> = () => {
  const id = useSvgId('lamp');
  return (
    <g>
      <defs>
        <LG id={id} stops={CLAY} />
      </defs>
      <path d="M -90 -30 Q -90 -70 -20 -72 L 80 -60 Q 110 -56 96 -40 Q 60 -10 -10 -4 Q -90 0 -90 -30 Z" fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      <ellipse cx={-20} cy={-66} rx={26} ry={7} fill="#5C2E12" />
      <path d="M -88 -40 Q -120 -50 -112 -20 Q -104 -8 -84 -18" fill="none" stroke={OUT} strokeWidth={8} strokeLinecap="round" />
      <Flame x={92} y={-58} s={1.1} />
    </g>
  );
};

const Scroll: React.FC<PropProps> = ({t = 1}) => {
  const id = useSvgId('scroll');
  const w = lerp(20, 200, clamp01(t));
  return (
    <g>
      <defs>
        <LG id={id} stops={[[0, '#F7E7C4'], [1, '#D9BC85']]} />
      </defs>
      <rect x={-w / 2} y={-150} width={w} height={130} fill={`url(#${id})`} stroke={OUT} strokeWidth={2.5} />
      {t > 0.4 &&
        Array.from({length: 5}).map((_, i) => (
          <line key={i} x1={-w / 2 + 20} x2={w / 2 - 20 - (i % 2) * 30} y1={-128 + i * 20} y2={-128 + i * 20} stroke="#8A6A3A" strokeWidth={3} opacity={clamp01((t - 0.4) * 2)} />
        ))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${(s * w) / 2} 0)`}>
          <rect x={-14} y={-162} width={28} height={154} rx={12} fill="#E8D2A2" stroke={OUT} strokeWidth={2.5} />
          <rect x={-6} y={-178} width={12} height={186} rx={5} fill="#7A4E2A" />
        </g>
      ))}
    </g>
  );
};

const Tablets: React.FC<PropProps> = () => {
  const id = useSvgId('tab');
  const tablet = (dx: number) => (
    <g transform={`translate(${dx} 0)`}>
      <path d="M -50 0 L -50 -150 A 50 50 0 0 1 50 -150 L 50 0 Z" fill={`url(#${id})`} stroke="#4A453E" strokeWidth={3} />
      {Array.from({length: 5}).map((_, i) => (
        <line key={i} x1={-30} x2={30 - (i % 3) * 10} y1={-150 + i * 28} y2={-150 + i * 28} stroke="#5E574D" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      ))}
    </g>
  );
  return (
    <g>
      <defs>
        <LG id={id} stops={STONE} />
      </defs>
      {tablet(-56)}
      {tablet(56)}
    </g>
  );
};

const Bible: React.FC<PropProps> = () => {
  const id = useSvgId('bible');
  return (
    <g>
      <defs>
        <LG id={id} x2={1} y2={1} stops={[[0, '#7A2E2E'], [1, '#3E1414']]} />
      </defs>
      <rect x={-70} y={-170} width={140} height={170} rx={8} fill="#F3E9D2" stroke={OUT} strokeWidth={3} />
      <rect x={-78} y={-176} width={148} height={170} rx={10} fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      <rect x={-6} y={-140} width={12} height={90} fill="#F5C451" />
      <rect x={-30} y={-120} width={60} height={12} fill="#F5C451" />
      <rect x={-70} y={-170} width={6} height={160} fill="#5A1E1E" />
    </g>
  );
};

const Bread: React.FC<PropProps> = () => {
  const id = useSvgId('bread');
  return (
    <g>
      <defs>
        <LG id={id} stops={[[0, '#E8A95C'], [1, '#9A5A22']]} />
      </defs>
      <path d="M -100 0 Q -110 -70 -40 -84 Q 0 -92 40 -84 Q 110 -70 100 0 Z" fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      {[-50, -10, 30].map((x) => (
        <path key={x} d={`M ${x} -72 q 16 10 22 30`} fill="none" stroke="#FFE2B0" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      ))}
    </g>
  );
};

const Fish: React.FC<PropProps> = () => {
  const id = useSvgId('fish');
  return (
    <g>
      <defs>
        <LG id={id} stops={[[0, '#BFD7E8'], [1, '#5A7E99']]} />
      </defs>
      <path d="M -100 -50 Q -30 -110 50 -60 L 100 -95 L 90 -50 L 100 -5 L 50 -40 Q -30 10 -100 -50 Z" fill={`url(#${id})`} stroke="#2A3E50" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={-66} cy={-58} r={6} fill="#1A2632" />
      {[-30, -5, 20].map((x) => (
        <path key={x} d={`M ${x} -78 q 12 20 0 42`} fill="none" stroke="#E6F0F7" strokeWidth={3} opacity={0.7} />
      ))}
    </g>
  );
};

const Chalice: React.FC<PropProps> = () => {
  const id = useSvgId('chal');
  return (
    <g>
      <defs>
        <LG id={id} x2={1} y2={0} stops={GOLD} />
      </defs>
      <path d="M -60 -200 L 60 -200 Q 60 -120 10 -105 L 10 -40 Q 50 -30 55 0 L -55 0 Q -50 -30 -10 -40 L -10 -105 Q -60 -120 -60 -200 Z" fill={`url(#${id})`} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={0} cy={-200} rx={60} ry={10} fill="#8A1E2E" stroke={OUT} strokeWidth={2} />
      <circle cx={0} cy={-72} r={8} fill="#E53E3E" />
    </g>
  );
};

const Jar: React.FC<PropProps> = ({t = 0, color}) => {
  const id = useSvgId('jar');
  const lq = useSvgId('jarl');
  const clip = useSvgId('jarc');
  const body = 'M -40 -200 L 40 -200 L 36 -180 Q 90 -150 80 -70 Q 70 -10 40 0 L -40 0 Q -70 -10 -80 -70 Q -90 -150 -36 -180 Z';
  return (
    <g>
      <defs>
        <LG id={id} stops={CLAY} />
        <LG id={lq} stops={[[0, color ?? '#FFE08A'], [1, mixHex(color ?? '#F5C451', '#000000', 0.25)]]} />
        <clipPath id={clip}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      {t > 0 && <rect x={-90} y={-190 * clamp01(t)} width={180} height={200} fill={`url(#${lq})`} clipPath={`url(#${clip})`} opacity={0.9} />}
      <path d="M -36 -180 Q -110 -170 -84 -110 M 36 -180 Q 110 -170 84 -110" fill="none" stroke={OUT} strokeWidth={8} strokeLinecap="round" />
      <path d="M -60 -120 Q -64 -70 -46 -30" fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

const Staff: React.FC<PropProps> = () => (
  <g>
    <path d="M 0 0 L 0 -300 Q 0 -360 50 -360 Q 96 -356 92 -310 Q 88 -280 62 -286" fill="none" stroke="#6B4123" strokeWidth={14} strokeLinecap="round" />
    <path d="M -3 -20 L -3 -290" stroke="#B07A4A" strokeWidth={4} strokeLinecap="round" />
  </g>
);

const Sling: React.FC<PropProps> = () => (
  <g>
    <path d="M -120 -160 Q -60 -40 0 -30 Q 60 -40 120 -160" fill="none" stroke="#8A5A2E" strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={0} cy={-34} rx={30} ry={16} fill="#6B4123" />
    <circle cx={0} cy={-46} r={20} fill="#9A948A" stroke="#4A453E" strokeWidth={3} />
  </g>
);

const Dove: React.FC<PropProps> = () => {
  const flap = Math.sin(useIdle(26) * Math.PI * 2);
  const ids = {body: useSvgId('dove'), glow: useSvgId('dove-glow'), core: useSvgId('dove-core')};
  // Paloma de cristal con luz interior dorada (antes: dibujo plano blanco).
  const glass = {fill: `url(#${ids.body})`, stroke: '#FEF3C7', strokeWidth: 3, strokeLinejoin: 'round' as const};
  return (
    <g transform="translate(0 -100)">
      <defs>
        <LG id={ids.body} x2={1} y2={1} stops={[[0, '#FFFFFF', 0.75], [0.55, '#FDE68A', 0.4], [1, '#F59E0B', 0.3]]} />
        <RG id={ids.core} stops={[[0, '#FFFFFF', 0.95], [0.5, '#FDE68A', 0.6], [1, '#FDE68A', 0]]} />
        <GlassGlow id={ids.glow} sd={7} />
      </defs>
      <g filter={`url(#${ids.glow})`}>
        <path d={`M -20 0 Q -70 ${-60 - 40 * flap} -120 ${-30 - 50 * flap} Q -70 ${-10 - 10 * flap} -20 10 Z`} {...glass} opacity={0.75} />
        <path d="M -60 10 Q 0 -30 60 -10 Q 80 -20 92 -12 L 80 0 Q 40 30 -40 30 L -80 40 L -64 18 Z" {...glass} />
        <path d={`M 10 0 Q 50 ${-70 - 40 * flap} 100 ${-50 - 40 * flap} Q 60 ${-10 - 8 * flap} 10 12 Z`} {...glass} />
      </g>
      <ellipse cx={14} cy={4} rx={34} ry={16} fill={`url(#${ids.core})`} />
      <path d="M -30 -2 Q 10 -22 52 -12" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
      <circle cx={74} cy={-12} r={3} fill="#FFFFFF" opacity={0.9} />
    </g>
  );
};

const Sheep: React.FC<PropProps> = () => (
  <g>
    {[-40, 40].map((x) => (
      <rect key={x} x={x - 8} y={-50} width={16} height={50} rx={6} fill="#3A3A3A" />
    ))}
    {Array.from({length: 9}).map((_, i) => (
      <circle key={i} cx={-70 + (i % 5) * 35} cy={-80 - Math.floor(i / 5) * 34} r={34} fill="#F4F1EA" stroke="#CFC8BA" strokeWidth={2} />
    ))}
    <ellipse cx={92} cy={-100} rx={26} ry={32} fill="#3A3A3A" />
    <ellipse cx={74} cy={-118} rx={14} ry={7} fill="#3A3A3A" transform="rotate(-30 74 -118)" />
    <circle cx={100} cy={-106} r={3} fill="#FFFFFF" />
  </g>
);

const Tomb: React.FC<PropProps> = ({t = 0}) => {
  const id = useSvgId('tomb');
  const st = useSvgId('stone');
  const roll = clamp01(t);
  return (
    <g>
      <defs>
        <LG id={id} stops={[[0, '#8A8580'], [1, '#4A4540']]} />
        <RG id={st} stops={[[0, '#B5AFA6'], [1, '#6E6862']]} />
      </defs>
      <path d="M -220 0 Q -230 -230 0 -250 Q 230 -230 220 0 Z" fill={`url(#${id})`} stroke="#2E2A26" strokeWidth={3} />
      <path d="M -70 0 L -70 -120 A 70 70 0 0 1 70 -120 L 70 0 Z" fill="#100C0A" />
      {roll > 0.2 && <path d="M -70 0 L -70 -120 A 70 70 0 0 1 70 -120 L 70 0 Z" fill="#FFF4D6" opacity={(roll - 0.2) * 0.6} />}
      <g transform={`translate(${lerp(0, 150, roll)} 0) rotate(${roll * 140} 0 -95)`}>
        <circle cx={0} cy={-95} r={95} fill={`url(#${st})`} stroke="#2E2A26" strokeWidth={3} />
        <circle cx={0} cy={-95} r={60} fill="none" stroke="#5A544E" strokeWidth={4} opacity={0.6} />
      </g>
    </g>
  );
};

/* ───────────── Símbolos ───────────── */

const Heart: React.FC<PropProps> = ({t = 0, color = '#E53E3E'}) => {
  const id = useSvgId('heart');
  const split = clamp01(t);
  const half = (side: number) => (
    <g transform={`translate(${side * split * 30} ${split * 14}) rotate(${side * split * 14} 0 -10)`}>
      <path
        d={side < 0 ? 'M 0 -10 L -10 -40 L 4 -70 L -6 -100 L 0 -130 Q -40 -170 -80 -150 Q -120 -120 -100 -80 Q -80 -40 0 -10 Z' : 'M 0 -10 L -10 -40 L 4 -70 L -6 -100 L 0 -130 Q 40 -170 80 -150 Q 120 -120 100 -80 Q 80 -40 0 -10 Z'}
        fill={`url(#${id})`}
        stroke={mixHex(color, '#000000', 0.45)}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </g>
  );
  return (
    <g>
      <defs>
        <LG id={id} x2={1} y2={1} stops={[[0, mixHex(color, '#FFFFFF', 0.35)], [1, mixHex(color, '#000000', 0.25)]]} />
      </defs>
      {half(-1)}
      {half(1)}
      <ellipse cx={-50} cy={-128} rx={18} ry={10} fill="#FFFFFF" opacity={0.45} transform="rotate(-30 -50 -128)" />
    </g>
  );
};

const Rings: React.FC<PropProps> = () => (
  <g transform="translate(0 -90)">
    <ellipse cx={-34} cy={0} rx={62} ry={54} fill="none" stroke="#B7791F" strokeWidth={18} />
    <ellipse cx={-34} cy={0} rx={62} ry={54} fill="none" stroke="#F5C451" strokeWidth={10} />
    <ellipse cx={34} cy={0} rx={62} ry={54} fill="none" stroke="#B7791F" strokeWidth={18} />
    <ellipse cx={34} cy={0} rx={62} ry={54} fill="none" stroke="#F5C451" strokeWidth={10} />
    <path d="M -80 -30 Q -60 -56 -20 -52" fill="none" stroke="#FFF8DC" strokeWidth={4} strokeLinecap="round" />
  </g>
);

const Key: React.FC<PropProps> = () => (
  <g transform="translate(0 -60) rotate(-30)">
    <circle cx={-80} cy={0} r={40} fill="none" stroke="#D69E2E" strokeWidth={16} />
    <rect x={-44} y={-8} width={150} height={16} rx={6} fill="#D69E2E" />
    <rect x={70} y={4} width={14} height={30} fill="#D69E2E" />
    <rect x={92} y={4} width={14} height={22} fill="#D69E2E" />
    <path d="M -100 -18 Q -86 -32 -66 -26" fill="none" stroke="#FFF1B8" strokeWidth={4} strokeLinecap="round" />
  </g>
);

const Lock: React.FC<PropProps> = ({t = 0}) => {
  const id = useSvgId('lock');
  const open = clamp01(t);
  return (
    <g>
      <defs>
        <LG id={id} stops={GOLD} />
      </defs>
      <path d={`M -45 ${-110 - open * 50} L -45 ${-160 - open * 50} A 45 45 0 0 1 45 ${-160 - open * 50} L 45 ${-110 - open * 50 + open * 30}`} fill="none" stroke="#9A9AA6" strokeWidth={16} strokeLinecap="round" />
      <rect x={-75} y={-120} width={150} height={120} rx={14} fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      <circle cx={0} cy={-70} r={13} fill="#3A2414" />
      <rect x={-5} y={-66} width={10} height={30} fill="#3A2414" />
    </g>
  );
};

const Chain: React.FC<PropProps> = ({t = 0}) => {
  const broken = clamp01(t);
  return (
    <g transform="translate(0 -60)">
      {Array.from({length: 7}).map((_, i) => {
        const x = (i - 3) * 48;
        const mid = i === 3;
        const dx = mid ? 0 : Math.sign(i - 3) * broken * 40;
        const dy = mid ? broken * 30 : 0;
        return (
          <g key={i} transform={`translate(${x + dx} ${dy}) rotate(${mid ? broken * 50 : 0})`} opacity={mid ? 1 - broken * 0.7 : 1}>
            {i % 2 === 0 ? (
              <rect x={-30} y={-16} width={60} height={32} rx={16} fill="none" stroke="#8C8C99" strokeWidth={11} />
            ) : (
              <rect x={-9} y={-28} width={18} height={56} rx={9} fill="none" stroke="#6E6E7A" strokeWidth={11} />
            )}
          </g>
        );
      })}
    </g>
  );
};

const Door: React.FC<PropProps> = ({t = 0}) => {
  const ids = {panel: useSvgId('door'), spill: useSvgId('spill'), glow: useSvgId('door-glow'), light: useSvgId('door-light')};
  const open = clamp01(t);
  const w = lerp(160, 24, open);
  // Puerta de cristal: marco y hoja translúcidos con borde de luz; al abrirse sale luz dorada (antes: madera).
  return (
    <g>
      <defs>
        <LG id={ids.panel} x2={1} y2={1} stops={[[0, '#C7D2FE', 0.35], [1, '#4338CA', 0.35]]} />
        <LG id={ids.spill} stops={[[0, '#FFE3A3', 0.7], [1, '#FFE3A3', 0]]} />
        <RG id={ids.light} cy="60%" stops={[[0, '#FFFFFF', 1], [0.5, '#FEF3C7', 0.95], [1, '#FBBF24', 0.75]]} />
        <GlassGlow id={ids.glow} sd={7} />
      </defs>
      <rect x={-100} y={-300} width={200} height={300} rx={6} fill="#0B0618" fillOpacity={0.6} stroke="#A5B4FC" strokeWidth={6} filter={`url(#${ids.glow})`} />
      <rect x={-80} y={-280} width={160} height={280} fill={`url(#${ids.light})`} opacity={0.12 + 0.88 * open} />
      {open > 0.05 && <polygon points={`-80,0 80,0 ${80 + 120 * open},${120} ${-80 - 120 * open},${120}`} fill={`url(#${ids.spill})`} opacity={open} />}
      <rect x={-80} y={-280} width={w} height={280} fill={`url(#${ids.panel})`} stroke="#C7D2FE" strokeWidth={3} filter={`url(#${ids.glow})`} />
      {w > 80 && <circle cx={-80 + w - 22} cy={-140} r={8} fill="#FDE68A" filter={`url(#${ids.glow})`} />}
      {w > 80 && <path d={`M -64 -262 L ${-64 + (w - 32) * 0.4} -262`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.4} />}
    </g>
  );
};

const Mask: React.FC<PropProps> = () => {
  const id = useSvgId('mask');
  return (
    <g>
      <defs>
        <LG id={id} x2={1} y2={1} stops={[[0, '#F4EDE1'], [1, '#BFB3A0']]} />
      </defs>
      <path d="M -80 -190 Q 0 -220 80 -190 Q 96 -80 0 0 Q -96 -80 -80 -190 Z" fill={`url(#${id})`} stroke="#5E574D" strokeWidth={3} />
      <ellipse cx={-34} cy={-140} rx={18} ry={11} fill="#1A1410" />
      <ellipse cx={34} cy={-140} rx={18} ry={11} fill="#1A1410" />
      <path d="M -30 -70 Q 0 -50 30 -70" fill="none" stroke="#5E574D" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const Phone: React.FC<PropProps> = () => {
  const ids = {screen: useSvgId('phone'), glow: useSvgId('phone-glow'), halo: useSvgId('phone-halo')};
  // Móvil de cristal: cuerpo translúcido con borde de luz y pantalla que ilumina (antes: plano opaco).
  return (
    <g>
      <defs>
        <LG id={ids.screen} x2={1} y2={1} stops={[[0, '#BFDBFE', 0.95], [0.5, '#60A5FA', 0.8], [1, '#4338CA', 0.75]]} />
        <RG id={ids.halo} stops={[[0, '#93C5FD', 0.45], [1, '#93C5FD', 0]]} />
        <GlassGlow id={ids.glow} sd={6} />
      </defs>
      <ellipse cx={0} cy={-116} rx={150} ry={170} fill={`url(#${ids.halo})`} />
      <rect x={-60} y={-230} width={120} height={230} rx={20} fill="#0F172A" fillOpacity={0.55} stroke="#BFDBFE" strokeWidth={4} filter={`url(#${ids.glow})`} />
      <rect x={-50} y={-216} width={100} height={200} rx={12} fill={`url(#${ids.screen})`} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-36} y={-196 + i * 26} width={i === 1 ? 50 : 72} height={10} rx={5} fill="#FFFFFF" opacity={0.5} />
      ))}
      <path d="M -44 -206 L -10 -206" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      <rect x={-16} y={-226} width={32} height={6} rx={3} fill="#E0E7FF" opacity={0.6} />
    </g>
  );
};

const Rose: React.FC<PropProps> = () => (
  <g>
    <path d="M 0 0 Q -6 -90 4 -170" fill="none" stroke="#2F7A3A" strokeWidth={7} strokeLinecap="round" />
    <path d="M 2 -90 Q 40 -110 50 -86 Q 26 -76 2 -90 Z" fill="#3E9A4A" />
    <path d="M 0 -130 Q -40 -146 -46 -120 Q -22 -112 0 -130 Z" fill="#3E9A4A" />
    <circle cx={4} cy={-196} r={38} fill="#C53030" />
    <path d="M -24 -196 Q 4 -240 32 -196 Q 4 -168 -24 -196 Z" fill="#E53E3E" />
    <path d="M -10 -200 Q 4 -220 18 -200 Q 4 -188 -10 -200 Z" fill="#9B2C2C" />
  </g>
);

const Tree: React.FC<PropProps> = ({t = 1}) => {
  const g = clamp01(t);
  const sway = Math.sin(useIdle(240) * Math.PI * 2) * 2;
  return (
    <g transform={`scale(${0.25 + 0.75 * g}) rotate(${sway} 0 0)`}>
      <path d="M -18 0 Q -10 -120 -14 -200 L 14 -200 Q 10 -120 18 0 Z" fill="#6B4123" stroke={OUT} strokeWidth={3} />
      <path d="M 0 -150 Q 40 -180 60 -210 M -2 -170 Q -40 -200 -56 -230" fill="none" stroke="#6B4123" strokeWidth={10} strokeLinecap="round" />
      {Array.from({length: 11}).map((_, i) => (
        <circle
          key={i}
          cx={randRange(`tr-x-${i}`, -110, 110)}
          cy={randRange(`tr-y-${i}`, -340, -210)}
          r={randRange(`tr-r-${i}`, 44, 70)}
          fill={mixHex('#2F8A3E', '#9AE66E', rand(`tr-c-${i}`) * 0.5)}
          stroke="#1E5A28"
          strokeWidth={2}
          opacity={clamp01(g * 1.6 - i * 0.05)}
        />
      ))}
    </g>
  );
};

const Seedling: React.FC<PropProps> = ({t = 1}) => {
  const g = clamp01(t);
  const h = 20 + 150 * g;
  const leaf = clamp01((g - 0.3) / 0.7);
  return (
    <g>
      <ellipse cx={0} cy={-6} rx={70} ry={16} fill="#5A3A22" />
      <path d={`M 0 -6 Q -8 ${-h / 2} 0 ${-h}`} fill="none" stroke="#3E9A4A" strokeWidth={8} strokeLinecap="round" />
      <g transform={`translate(0 ${-h * 0.75}) scale(${leaf})`}>
        <path d="M 0 0 Q -50 -30 -70 0 Q -40 20 0 0 Z" fill="#4CB35A" />
        <path d="M 0 -10 Q 50 -50 74 -16 Q 40 10 0 -10 Z" fill="#5AC768" />
      </g>
    </g>
  );
};

const Anchor: React.FC<PropProps> = () => (
  <g fill="none" stroke="#7A8494" strokeWidth={16} strokeLinecap="round">
    <circle cx={0} cy={-210} r={22} />
    <path d="M 0 -188 L 0 -20" />
    <path d="M -50 -150 L 50 -150" />
    <path d="M -100 -80 Q -80 -10 0 -20 Q 80 -10 100 -80" />
    <path d="M -110 -70 L -96 -96 L -82 -72 M 110 -70 L 96 -96 L 82 -72" strokeWidth={10} />
  </g>
);

const Hourglass: React.FC<PropProps> = ({t = 0}) => {
  const p = clamp01(t);
  const fall = useIdle(30);
  return (
    <g>
      <rect x={-80} y={-260} width={160} height={18} rx={6} fill="#6B4123" />
      <rect x={-80} y={-18} width={160} height={18} rx={6} fill="#6B4123" />
      <path d="M -60 -242 L 60 -242 Q 60 -170 6 -130 Q 60 -90 60 -18 L -60 -18 Q -60 -90 -6 -130 Q -60 -170 -60 -242 Z" fill="#E0F2FE" fillOpacity={0.2} stroke="#BFD7E8" strokeWidth={3} />
      <path d={`M ${-50 * (1 - p)} ${-230 + 90 * p} L ${50 * (1 - p)} ${-230 + 90 * p} L 0 -134 Z`} fill="#F5C451" />
      <path d={`M -54 -20 Q 0 ${-20 - 90 * p} 54 -20 Z`} fill="#F5C451" />
      {p < 1 && <line x1={0} y1={-132} x2={0} y2={-22 - 90 * p} stroke="#F5C451" strokeWidth={3} strokeDasharray="6 8" strokeDashoffset={-fall * 14} />}
    </g>
  );
};

const Scales: React.FC<PropProps> = ({t = 0}) => {
  const tilt = Math.max(-1, Math.min(1, t)) * 14;
  const r = (tilt * Math.PI) / 180;
  const pan = (side: number) => {
    const px = side * 110 * Math.cos(r);
    const py = -230 + side * 110 * Math.sin(r);
    return (
      <g key={side}>
        <line x1={px} y1={py} x2={px - 40} y2={py + 80} stroke="#B7791F" strokeWidth={3} />
        <line x1={px} y1={py} x2={px + 40} y2={py + 80} stroke="#B7791F" strokeWidth={3} />
        <path d={`M ${px - 55} ${py + 80} Q ${px} ${py + 120} ${px + 55} ${py + 80} Z`} fill="#F5C451" stroke={OUT} strokeWidth={3} />
      </g>
    );
  };
  return (
    <g>
      <path d="M -60 0 L 60 0 L 20 -20 L -20 -20 Z" fill="#D69E2E" stroke={OUT} strokeWidth={3} />
      <rect x={-8} y={-240} width={16} height={222} fill="#D69E2E" stroke={OUT} strokeWidth={3} />
      <g transform={`rotate(${tilt} 0 -230)`}>
        <rect x={-120} y={-236} width={240} height={12} rx={6} fill="#D69E2E" stroke={OUT} strokeWidth={3} />
      </g>
      {pan(-1)}
      {pan(1)}
      <circle cx={0} cy={-246} r={12} fill="#F5C451" stroke={OUT} strokeWidth={3} />
    </g>
  );
};

const Ladder: React.FC<PropProps> = () => (
  <g stroke="#8A5A2E" strokeWidth={12} strokeLinecap="round">
    <line x1={-50} y1={0} x2={-40} y2={-400} />
    <line x1={50} y1={0} x2={40} y2={-400} />
    {Array.from({length: 7}).map((_, i) => (
      <line key={i} x1={-48 + i * 1.4} y1={-30 - i * 56} x2={48 - i * 1.4} y2={-30 - i * 56} strokeWidth={9} />
    ))}
  </g>
);

const Mirror: React.FC<PropProps> = () => (
  <g>
    <ellipse cx={0} cy={-160} rx={95} ry={140} fill="#C9D2FF" fillOpacity={0.25} stroke="#D69E2E" strokeWidth={16} />
    <path d="M -50 -240 Q -70 -180 -56 -120" fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={8} strokeLinecap="round" />
    <rect x={-10} y={-24} width={20} height={24} fill="#D69E2E" />
    <path d="M -50 0 L 50 0 L 30 -20 L -30 -20 Z" fill="#B7791F" />
  </g>
);

const House: React.FC<PropProps> = () => {
  const id = useSvgId('hs');
  return (
    <g>
      <defs>
        <LG id={id} stops={[[0, '#F3E2C7'], [1, '#C9AE86']]} />
      </defs>
      <rect x={-120} y={-170} width={240} height={170} fill={`url(#${id})`} stroke={OUT} strokeWidth={3} />
      <path d="M -150 -165 L 0 -280 L 150 -165 Z" fill="#B83A2A" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-90} y={-140} width={80} height={60} fill="#FFD08A" stroke={OUT} strokeWidth={3} />
      <rect x={30} y={-110} width={56} height={110} fill="#6B4123" stroke={OUT} strokeWidth={3} />
    </g>
  );
};

const Campfire: React.FC<PropProps> = () => (
  <g>
    <path d="M -80 -10 L 80 -30 M -80 -30 L 80 -10" stroke="#5A3A22" strokeWidth={16} strokeLinecap="round" />
    <Flame x={-24} y={-20} s={1.6} seed={1} />
    <Flame x={20} y={-20} s={1.9} seed={2} />
    <Flame x={0} y={-24} s={2.3} seed={3} />
  </g>
);

const Candle: React.FC<PropProps> = () => (
  <g>
    <rect x={-16} y={-130} width={32} height={130} rx={6} fill="#F3E9D2" stroke="#BFAE8C" strokeWidth={2} />
    <Flame x={0} y={-134} s={1} />
  </g>
);

/* ───────────── Registro ───────────── */

export const PROPS = {
  cross: Cross,
  crown: Crown,
  thornCrown: ThornCrown,
  oilLamp: OilLamp,
  candle: Candle,
  scroll: Scroll,
  tablets: Tablets,
  bible: Bible,
  bread: Bread,
  fish: Fish,
  chalice: Chalice,
  jar: Jar,
  staff: Staff,
  sling: Sling,
  dove: Dove,
  sheep: Sheep,
  tomb: Tomb,
  heart: Heart,
  rings: Rings,
  key: Key,
  lock: Lock,
  chain: Chain,
  door: Door,
  mask: Mask,
  phone: Phone,
  rose: Rose,
  tree: Tree,
  seedling: Seedling,
  anchor: Anchor,
  hourglass: Hourglass,
  scales: Scales,
  ladder: Ladder,
  mirror: Mirror,
  house: House,
  campfire: Campfire,
  ...PROPS_EXTRA,
  ...PROPS_SYMBOLIC,
} satisfies Record<string, React.FC<PropProps>>;

export type PropKind = keyof typeof PROPS;

export interface PropPlacement extends PropProps {
  kind: PropKind;
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  flip?: boolean;
  /** Halo de luz detrás del objeto (0..1) y su color. */
  glow?: number;
  glowColor?: string;
  /** Sombra de contacto en el suelo. */
  shadow?: boolean;
  opacity?: number;
}

/** Coloca un prop en el lienzo (dentro de un <svg>). */
export const Prop: React.FC<PropPlacement> = ({kind, x, y, scale = 1, rotate = 0, flip = false, glow = 0, glowColor = '#FFE3A3', shadow = true, opacity = 1, ...rest}) => {
  const Comp = PROPS[kind];
  const halo = useSvgId('prop-halo');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale * (flip ? -1 : 1)} ${scale})`} opacity={opacity}>
      <defs>
        <RG id={halo} stops={[[0, glowColor, 0.75], [0.4, glowColor, 0.25], [1, glowColor, 0]]} />
      </defs>
      {glow > 0 && <circle cx={0} cy={-110} r={230} fill={`url(#${halo})`} opacity={glow} />}
      {shadow && <ellipse cx={0} cy={2} rx={110} ry={14} fill="rgba(0,0,0,0.35)" />}
      <Comp {...rest} />
    </g>
  );
};
