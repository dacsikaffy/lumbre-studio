/**
 * Terrenos de los ambientes bíblicos: dunas, hierba con flores, olas de lago, suelo de piedra,
 * murallas con puerta, campamento de tiendas, cordillera grande, templo (bloques, columnas, cortinas)
 * y cueva con abertura iluminada.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {MoodPreset} from './moods';
import {useSvgId} from '../utils/svg';
import {loopPhase, rand, randRange} from '../utils/animation';
import {mixHex} from '../utils/color';

const W = 1080;
const H = 1920;

const silhouette = (fn: (x: number) => number, bottom: number, step = 20) => {
  let d = `M -20 ${bottom} L -20 ${fn(-20).toFixed(1)}`;
  for (let x = -20 + step; x <= W + 20; x += step) d += ` L ${x} ${fn(x).toFixed(1)}`;
  return `${d} L ${W + 20} ${bottom} Z`;
};

const VGrad: React.FC<{id: string; top: number; bottom: number; a: string; b: string}> = ({id, top, bottom, a, b}) => (
  <linearGradient id={id} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
    <stop offset="0%" stopColor={a} />
    <stop offset="100%" stopColor={b} />
  </linearGradient>
);

/* ── Capas lejanas ── */

export const CityWalls: React.FC<{mood: MoodPreset; color: string; lights?: string}> = ({mood, color, lights = '#FFC56B'}) => {
  const hy = mood.horizonY;
  const top = hy - 150;
  return (
    <g>
      <rect x={-20} y={top} width={W + 40} height={170} fill={color} />
      {Array.from({length: 24}).map((_, i) => (
        <rect key={i} x={i * 46 - 10} y={top - 22} width={28} height={24} fill={color} />
      ))}
      {[180, 900].map((x) => (
        <g key={x}>
          <rect x={x - 60} y={top - 90} width={120} height={260} fill={mixHex(color, '#000000', 0.1)} />
          {Array.from({length: 4}).map((_, k) => (
            <rect key={k} x={x - 60 + k * 32} y={top - 112} width={22} height={24} fill={mixHex(color, '#000000', 0.1)} />
          ))}
          <rect x={x - 8} y={top - 50} width={16} height={26} fill={lights} opacity={0.8} />
        </g>
      ))}
      <path d={`M 470 ${hy + 20} L 470 ${top + 40} A 70 70 0 0 1 610 ${top + 40} L 610 ${hy + 20} Z`} fill="#140C08" />
      <path d={`M 470 ${hy + 20} L 470 ${top + 40} A 70 70 0 0 1 610 ${top + 40} L 610 ${hy + 20} Z`} fill={lights} opacity={0.18} />
      {Array.from({length: 10}).map((_, i) =>
        rand(`wl-${i}`) > 0.4 ? <rect key={i} x={90 + i * 95} y={top + 40 + (i % 3) * 30} width={8} height={10} fill={lights} opacity={0.7} /> : null,
      )}
    </g>
  );
};

export const Tents: React.FC<{mood: MoodPreset; color: string; lights?: string}> = ({mood, color, lights = '#FFB067'}) => {
  const hy = mood.horizonY;
  const tents = [
    {x: 120, w: 220, h: 150},
    {x: 380, w: 160, h: 110},
    {x: 700, w: 240, h: 170},
    {x: 960, w: 170, h: 120},
  ];
  return (
    <g>
      {tents.map((t, i) => (
        <g key={i}>
          <path d={`M ${t.x - t.w / 2} ${hy + 10} L ${t.x} ${hy - t.h} L ${t.x + t.w / 2} ${hy + 10} Z`} fill={mixHex(color, '#FFFFFF', 0.05 * i)} />
          <path d={`M ${t.x - 22} ${hy + 10} L ${t.x} ${hy - t.h * 0.45} L ${t.x + 22} ${hy + 10} Z`} fill={lights} opacity={0.75} />
          <line x1={t.x} y1={hy - t.h} x2={t.x} y2={hy - t.h - 20} stroke={color} strokeWidth={5} />
        </g>
      ))}
    </g>
  );
};

export const BigMountains: React.FC<{mood: MoodPreset; color: string; snow?: string}> = ({mood, color, snow}) => {
  const hy = mood.horizonY;
  const fn = (x: number) => hy + 30 - 380 * Math.max(0, 1 - Math.abs(x - 620) / 520) ** 1.4 - 60 * Math.abs(Math.sin(x * 0.012 + 1));
  const back = (x: number) => hy + 30 - 240 * Math.max(0, 1 - Math.abs(x - 220) / 420) ** 1.3 - 40 * Math.abs(Math.sin(x * 0.015));
  return (
    <g>
      <path d={silhouette(back, hy + 80)} fill={mixHex(color, '#FFFFFF', 0.12)} />
      <path d={silhouette(fn, hy + 80)} fill={color} />
      {snow && <path d={`M 560 ${fn(560)} L 620 ${fn(620)} L 690 ${fn(690)} L 660 ${fn(660) + 40} L 620 ${fn(620) + 60} L 590 ${fn(590) + 38} Z`} fill={snow} opacity={0.8} />}
    </g>
  );
};

/* ── Suelos ── */

export const Sand: React.FC<{mood: MoodPreset; color: string; color2: string; rim?: string}> = ({mood, color, color2, rim}) => {
  const id = useSvgId('sand');
  const fn = (x: number) => 1390 + 40 * Math.sin(x * 0.005 + 1.2) + Math.pow((x - 540) / 540, 2) * 40;
  return (
    <g>
      <defs>
        <VGrad id={id} top={1360} bottom={H} a={color} b={color2} />
      </defs>
      <path d={silhouette(fn, H + 20)} fill={`url(#${id})`} />
      {Array.from({length: 14}).map((_, i) => {
        const y = 1470 + i * 32;
        return <path key={i} d={`M -20 ${y} Q 270 ${y - 18 + (i % 3) * 6} 540 ${y} T 1100 ${y}`} fill="none" stroke={mixHex(color, '#FFFFFF', 0.2)} strokeWidth={3} opacity={0.3} />;
      })}
      <path d={Array.from({length: 56}).map((_, i) => `${i ? 'L' : 'M'} ${-20 + i * 20} ${fn(-20 + i * 20).toFixed(1)}`).join(' ')} fill="none" stroke={rim ?? '#FFF0C8'} strokeWidth={4} opacity={0.5} />
    </g>
  );
};

export const Grass: React.FC<{mood: MoodPreset; color: string; color2: string}> = ({mood, color, color2}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const id = useSvgId('grass');
  const fn = (x: number) => 1395 + Math.pow((x - 540) / 540, 2) * 60 + 6 * Math.sin(x * 0.03);
  const wind = Math.sin(loopPhase(frame, durationInFrames, 200) * Math.PI * 2);
  const flowers = ['#F472B6', '#FDE68A', '#FFFFFF', '#F87171', '#C4B5FD'];
  return (
    <g>
      <defs>
        <VGrad id={id} top={1380} bottom={H} a={color} b={color2} />
      </defs>
      <path d={silhouette(fn, H + 20)} fill={`url(#${id})`} />
      {Array.from({length: 70}).map((_, i) => {
        const x = randRange(`gr-x-${i}`, 0, W);
        const y = fn(x) + randRange(`gr-y-${i}`, 6, 480);
        const h = randRange(`gr-h-${i}`, 14, 30) * (1 + (y - 1400) / 700);
        const lean = wind * 6 + randRange(`gr-l-${i}`, -4, 4);
        return <path key={i} d={`M ${x} ${y} q ${lean / 2} ${-h / 2} ${lean} ${-h} M ${x + 5} ${y} q ${lean / 2 + 3} ${-h / 2} ${lean + 6} ${-h * 0.8}`} fill="none" stroke={mixHex(color, '#FFFFFF', 0.18)} strokeWidth={3} strokeLinecap="round" opacity={0.6} />;
      })}
      {Array.from({length: 26}).map((_, i) => {
        const x = randRange(`fl-x-${i}`, 20, W - 20);
        const y = fn(x) + randRange(`fl-y-${i}`, 20, 420);
        const r = randRange(`fl-r-${i}`, 5, 9) * (1 + (y - 1400) / 600);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={flowers[i % flowers.length]} />
            <circle cx={x} cy={y} r={r * 0.4} fill="#FDE68A" />
          </g>
        );
      })}
    </g>
  );
};

export const Waves: React.FC<{mood: MoodPreset; color: string; color2: string}> = ({mood, color, color2}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const id = useSvgId('waves');
  const hy = mood.horizonY;
  const c = mood.celestial;
  return (
    <g>
      <defs>
        <VGrad id={id} top={hy} bottom={H} a={color} b={color2} />
      </defs>
      <rect x={0} y={hy} width={W} height={H - hy} fill={`url(#${id})`} />
      {c && (
        <g opacity={0.7}>
          {Array.from({length: 12}).map((_, i) => {
            const sh = loopPhase(frame, durationInFrames, 80, i * 0.13);
            const w = (100 - i * 5) * (0.7 + 0.3 * Math.sin(sh * Math.PI * 2));
            return <rect key={i} x={c.x - w / 2} y={hy + 20 + i * 40} width={w} height={6} rx={3} fill={c.color} opacity={0.55 - i * 0.04} />;
          })}
        </g>
      )}
      {Array.from({length: 9}).map((_, r) => {
        const y = hy + 40 + Math.pow(r / 9, 1.4) * (H - hy - 40);
        const ph = loopPhase(frame, durationInFrames, 150, r * 0.11) * Math.PI * 2;
        const amp = 6 + r * 2;
        const len = 120 + r * 30;
        let d = `M -40 ${y}`;
        for (let x = -40; x <= W + 40; x += len / 2) d += ` q ${len / 4} ${-amp * Math.sin(ph + x * 0.01)} ${len / 2} 0`;
        return <path key={r} d={d} fill="none" stroke={mixHex(color, '#FFFFFF', 0.3)} strokeWidth={2 + r * 0.4} opacity={0.35} />;
      })}
    </g>
  );
};

export const StoneFloor: React.FC<{mood: MoodPreset; color: string; color2: string}> = ({mood, color, color2}) => {
  const id = useSvgId('stonefloor');
  const hy = mood.horizonY;
  const lines: React.ReactNode[] = [];
  const vp = {x: 540, y: hy - 500};
  for (let i = -6; i <= 6; i++) {
    const bx = 540 + i * 190;
    const tx = vp.x + (bx - vp.x) * ((hy - vp.y) / (H - vp.y));
    lines.push(<line key={`v${i}`} x1={tx} y1={hy} x2={bx} y2={H} stroke={color2} strokeWidth={3} opacity={0.6} />);
  }
  for (let k = 1; k < 7; k++) {
    const y = hy + (H - hy) * Math.pow(k / 7, 1.5);
    lines.push(<line key={`h${k}`} x1={0} y1={y} x2={W} y2={y} stroke={color2} strokeWidth={3} opacity={0.5} />);
  }
  return (
    <g>
      <defs>
        <VGrad id={id} top={hy} bottom={H} a={color} b={color2} />
      </defs>
      <rect x={0} y={hy} width={W} height={H - hy} fill={`url(#${id})`} />
      {lines}
    </g>
  );
};

/* ── Paredes de interior ── */

export const TempleWall: React.FC<{mood: MoodPreset; color: string; color2: string; curtain?: string}> = ({mood, color, color2, curtain = '#5B2A86'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const id = useSvgId('temple');
  const col = useSvgId('column');
  const cur = useSvgId('curtain');
  const hy = mood.horizonY;
  const sway = Math.sin(loopPhase(frame, durationInFrames, 300) * Math.PI * 2) * 6;
  const blocks: React.ReactNode[] = [];
  for (let r = 0; r * 90 < hy; r++) {
    for (let c = 0; c < 8; c++) {
      const x = c * 160 + (r % 2) * 80 - 80;
      blocks.push(<rect key={`${r}-${c}`} x={x + 3} y={r * 90 + 3} width={154} height={84} fill="none" stroke={color2} strokeWidth={4} opacity={0.5} />);
    }
  }
  const column = (x: number) => (
    <g key={x}>
      <rect x={x - 46} y={0} width={92} height={hy} fill={`url(#${col})`} />
      <rect x={x - 62} y={hy - 40} width={124} height={40} fill={mixHex(color, '#FFFFFF', 0.25)} />
      <rect x={x - 62} y={60} width={124} height={36} fill={mixHex(color, '#FFFFFF', 0.25)} />
      {[-24, 0, 24].map((dx) => (
        <line key={dx} x1={x + dx} y1={96} x2={x + dx} y2={hy - 40} stroke={mixHex(color, '#000000', 0.2)} strokeWidth={4} opacity={0.5} />
      ))}
    </g>
  );
  const curtainPanel = (x: number, w: number, dir: number) => {
    let d = `M ${x} 40 L ${x + w} 40 `;
    d += `Q ${x + w + dir * 10 + sway} ${hy * 0.6} ${x + w - dir * 30 + sway} ${hy - 60} L ${x - dir * 10 + sway * 0.5} ${hy - 60} Z`;
    return (
      <g>
        <path d={d} fill={`url(#${cur})`} />
        {[0.25, 0.5, 0.75].map((k) => (
          <path key={k} d={`M ${x + w * k} 50 Q ${x + w * k + sway} ${hy * 0.6} ${x + w * k + sway * 0.6 - dir * 10} ${hy - 70}`} fill="none" stroke={mixHex(curtain, '#000000', 0.35)} strokeWidth={6} opacity={0.6} />
        ))}
      </g>
    );
  };
  return (
    <g>
      <defs>
        <VGrad id={id} top={0} bottom={hy} a={mixHex(color2, '#000000', 0.3)} b={color} />
        <linearGradient id={col} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={mixHex(color, '#000000', 0.25)} />
          <stop offset="45%" stopColor={mixHex(color, '#FFFFFF', 0.3)} />
          <stop offset="100%" stopColor={mixHex(color, '#000000', 0.3)} />
        </linearGradient>
        <linearGradient id={cur} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={mixHex(curtain, '#000000', 0.3)} />
          <stop offset="50%" stopColor={mixHex(curtain, '#FFFFFF', 0.15)} />
          <stop offset="100%" stopColor={mixHex(curtain, '#000000', 0.3)} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={hy} fill={`url(#${id})`} />
      {blocks}
      {curtainPanel(120, 260, -1)}
      {curtainPanel(700, 260, 1)}
      {column(110)}
      {column(970)}
    </g>
  );
};

export const CaveWall: React.FC<{mood: MoodPreset; color: string; color2: string; opening?: string}> = ({mood, color, color2, opening = '#FFE9B8'}) => {
  const id = useSvgId('cave');
  const op = useSvgId('cave-op');
  const hy = mood.horizonY;
  const arch = `M 330 ${hy} L 330 ${hy - 420} Q 540 ${hy - 760} 750 ${hy - 420} L 750 ${hy} Z`;
  return (
    <g>
      <defs>
        <VGrad id={id} top={0} bottom={hy} a={mixHex(color2, '#000000', 0.4)} b={color} />
        <radialGradient id={op} cx="50%" cy="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor={opening} />
          <stop offset="100%" stopColor={mixHex(opening, '#FF9A4D', 0.4)} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={W} height={hy} fill={`url(#${id})`} />
      {Array.from({length: 26}).map((_, i) => {
        const x = randRange(`cv-x-${i}`, 0, W);
        const y = randRange(`cv-y-${i}`, 0, hy);
        return <path key={i} d={`M ${x} ${y} q ${randRange(`cv-a-${i}`, -60, 60)} ${randRange(`cv-b-${i}`, 20, 60)} ${randRange(`cv-c-${i}`, -30, 30)} ${randRange(`cv-d-${i}`, 60, 120)}`} fill="none" stroke={color2} strokeWidth={4} opacity={0.45} />;
      })}
      <path d={arch} fill={`url(#${op})`} />
      <polygon points={`330,${hy} 750,${hy} 960,${H} 120,${H}`} fill={opening} opacity={0.18} />
      <path d={arch} fill="none" stroke={mixHex(color2, '#000000', 0.3)} strokeWidth={26} />
    </g>
  );
};
