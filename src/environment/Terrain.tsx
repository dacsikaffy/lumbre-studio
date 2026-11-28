import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {MoodPreset} from './moods';
import {useSvgId} from '../utils/svg';
import {loopPhase, rand, randRange} from '../utils/animation';
import {mixHex} from '../utils/color';
import {BigMountains, CaveWall, CityWalls, Grass, Sand, StoneFloor, TempleWall, Tents, Waves} from './TerrainBiblical';

const W = 1080;
const H = 1920;

/** Silueta suave a partir de una función y(x): path cerrado hasta `bottom`. */
const silhouette = (fn: (x: number) => number, bottom: number, step = 24) => {
  let d = `M -20 ${bottom} L -20 ${fn(-20).toFixed(1)}`;
  for (let x = -20 + step; x <= W + 20; x += step) d += ` L ${x} ${fn(x).toFixed(1)}`;
  return `${d} L ${W + 20} ${bottom} Z`;
};

export const FarLayer: React.FC<{mood: MoodPreset}> = ({mood}) => {
  const far = mood.far;
  if (!far || mood.wall) return null;
  const hy = mood.horizonY;
  if (far.kind === 'cityWalls') return <CityWalls mood={mood} color={far.color} lights={far.lights} />;
  if (far.kind === 'tents') return <Tents mood={mood} color={far.color} lights={far.lights} />;
  if (far.kind === 'bigMountains') return <BigMountains mood={mood} color={far.color} snow={far.snow} />;
  if (far.kind === 'city') {
    const blocks = Array.from({length: 26}).map((_, i) => {
      const w = randRange(`city-w-${i}`, 28, 70);
      const x = (i / 26) * (W + 80) - 40 + randRange(`city-x-${i}`, -10, 10);
      const h = randRange(`city-h-${i}`, 30, 120) * (i % 7 === 3 ? 1.8 : 1);
      return {x, w, h};
    });
    return (
      <g>
        {blocks.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={hy - b.h} width={b.w} height={b.h + 4} fill={far.color} />
            {Array.from({length: Math.floor(b.h / 26)}).map((_, k) =>
              rand(`city-l-${i}-${k}`) > 0.55 ? <rect key={k} x={b.x + b.w * 0.3} y={hy - b.h + 10 + k * 24} width={6} height={8} fill={far.lights ?? '#FFC56B'} opacity={0.8} /> : null,
            )}
          </g>
        ))}
      </g>
    );
  }
  const fn =
    far.kind === 'mountains'
      ? (x: number) => hy + 10 - 140 * Math.abs(Math.sin(x * 0.0042 + 0.6)) - 50 * Math.abs(Math.sin(x * 0.011 + 1.3))
      : far.kind === 'dunes'
        ? (x: number) => hy + 10 - 40 * Math.sin(x * 0.004 + 0.4) - 20 * Math.sin(x * 0.009 + 2)
        : (x: number) => hy + 20 - 55 * Math.sin(x * 0.0055 + 1) - 28 * Math.sin(x * 0.013 + 2.2);
  return <path d={silhouette(fn, hy + 80)} fill={far.color} />;
};

const Flames: React.FC<{color: string; color2: string}> = ({color, color2}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const glow = useSvgId('flameglow');
  const rows = [1420, 1560, 1720, 1880];
  return (
    <g>
      <defs>
        <linearGradient id={glow} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={color2} />
          <stop offset="60%" stopColor={color} />
          <stop offset="100%" stopColor="#FFE08A" />
        </linearGradient>
      </defs>
      <rect x={0} y={1440} width={W} height={H - 1440} fill={mixHex(color2, '#000000', 0.55)} />
      {rows.map((ry, r) =>
        Array.from({length: 12}).map((_, i) => {
          const x = (i + 0.5 * (r % 2)) * 96 - 20;
          const ph = loopPhase(frame, durationInFrames, randRange(`fl-p-${r}-${i}`, 18, 32), rand(`fl-o-${r}-${i}`));
          const h = (70 + 50 * rand(`fl-h-${r}-${i}`)) * (0.85 + 0.25 * Math.sin(ph * Math.PI * 2)) * (1 + r * 0.25);
          const w = 46 + r * 10;
          const lean = Math.sin(ph * Math.PI * 2 + i) * 8;
          return (
            <path
              key={`${r}-${i}`}
              d={`M ${x - w / 2} ${ry} Q ${x - w / 2} ${ry - h * 0.5} ${x + lean} ${ry - h} Q ${x + w / 2} ${ry - h * 0.5} ${x + w / 2} ${ry} Z`}
              fill={`url(#${glow})`}
              opacity={0.92}
            />
          );
        }),
      )}
    </g>
  );
};

export const Ground: React.FC<{mood: MoodPreset}> = ({mood}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const gid = useSvgId('ground');
  const g = mood.ground;
  const hy = mood.horizonY;
  const lightX = mood.light.x;

  const gradient = (top: number) => (
    <linearGradient id={gid} x1="0" y1={top} x2="0" y2={H} gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor={g.color} />
      <stop offset="100%" stopColor={g.color2} />
    </linearGradient>
  );

  if (g.kind === 'flames') return <Flames color={g.color} color2={g.color2} />;
  if (g.kind === 'sand') return <Sand mood={mood} color={g.color} color2={g.color2} rim={g.rim} />;
  if (g.kind === 'grass') return <Grass mood={mood} color={g.color} color2={g.color2} />;
  if (g.kind === 'waves') return <Waves mood={mood} color={g.color} color2={g.color2} />;
  if (g.kind === 'stoneFloor') return <StoneFloor mood={mood} color={g.color} color2={g.color2} />;

  if (g.kind === 'floor') {
    const vp = {x: 540, y: hy - 420};
    const lines: React.ReactNode[] = [];
    for (let i = -8; i <= 8; i++) {
      const bx = 540 + i * 150;
      const tx = vp.x + (bx - vp.x) * ((hy - vp.y) / (H - vp.y));
      lines.push(<line key={`v${i}`} x1={tx} y1={hy} x2={bx} y2={H} stroke={g.color2} strokeWidth={3} opacity={0.55} />);
    }
    for (let k = 1; k < 9; k++) {
      const y = hy + (H - hy) * Math.pow(k / 9, 1.6);
      lines.push(<line key={`h${k}`} x1={0} y1={y} x2={W} y2={y} stroke={g.color2} strokeWidth={2} opacity={0.35} />);
    }
    return (
      <g>
        <defs>{gradient(hy)}</defs>
        <rect x={0} y={hy} width={W} height={H - hy} fill={`url(#${gid})`} />
        {lines}
        <rect x={0} y={hy - 6} width={W} height={12} fill={mixHex(g.color, '#000000', 0.3)} />
      </g>
    );
  }

  if (g.kind === 'water' || g.kind === 'plain') {
    const c = mood.celestial;
    const shimmer = loopPhase(frame, durationInFrames, 90);
    return (
      <g>
        <defs>{gradient(hy)}</defs>
        <rect x={0} y={hy} width={W} height={H - hy} fill={`url(#${gid})`} />
        {c && g.kind === 'water' && (
          <g opacity={0.8}>
            {Array.from({length: 14}).map((_, i) => {
              const y = hy + 16 + i * 34;
              const w = (90 - i * 4) * (0.7 + 0.3 * Math.sin((shimmer + i * 0.17) * Math.PI * 2));
              return <rect key={i} x={c.x - w / 2} y={y} width={w} height={5} rx={2.5} fill={c.color} opacity={0.6 - i * 0.035} />;
            })}
          </g>
        )}
        <line x1={0} y1={hy} x2={W} y2={hy} stroke={g.rim ?? g.color} strokeWidth={2} opacity={0.35} />
      </g>
    );
  }

  if (g.kind === 'rock') {
    const top = 1395;
    const d = `M 40 ${H} L 90 ${top + 40} Q 120 ${top} 200 ${top - 6} L 880 ${top - 10} Q 960 ${top} 990 ${top + 40} L 1040 ${H} Z`;
    return (
      <g>
        <defs>{gradient(top)}</defs>
        <rect x={0} y={hy} width={W} height={H - hy} fill={mixHex(g.color2, '#0A1030', 0.4)} />
        {Array.from({length: 6}).map((_, i) => {
          const ph = loopPhase(frame, durationInFrames, 180, i / 6);
          const y = hy + 30 + i * 22;
          return <path key={i} d={`M -20 ${y} Q 270 ${y - 14 + 8 * Math.sin(ph * 6.28)} 540 ${y} T 1100 ${y}`} fill="none" stroke="#6F7FC0" strokeWidth={3} opacity={0.18} />;
        })}
        <path d={d} fill={`url(#${gid})`} />
        <path d={`M 200 ${top - 6} L 880 ${top - 10}`} stroke={g.rim ?? '#FFFFFF'} strokeWidth={3} opacity={0.4} />
        {Array.from({length: 14}).map((_, i) => {
          const x = randRange(`rk-x-${i}`, 140, 940);
          const y = randRange(`rk-y-${i}`, top + 40, H - 80);
          return <path key={i} d={`M ${x} ${y} l ${randRange(`rk-a-${i}`, -40, 40)} ${randRange(`rk-b-${i}`, 20, 60)}`} stroke={g.color2} strokeWidth={3} opacity={0.5} />;
        })}
      </g>
    );
  }

  // hills
  const fn = (x: number) => 1385 + Math.pow((x - 540) / 540, 2) * 70 + 8 * Math.sin(x * 0.02);
  return (
    <g>
      <defs>
        {gradient(1380)}
        <linearGradient id={`${gid}-rim`} x1="0" y1="0" x2={W} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={g.rim ?? '#FFFFFF'} stopOpacity={0.08} />
          <stop offset={`${Math.max(0, Math.min(100, (lightX / W) * 100))}%`} stopColor={g.rim ?? '#FFFFFF'} stopOpacity={0.6} />
          <stop offset="100%" stopColor={g.rim ?? '#FFFFFF'} stopOpacity={0.08} />
        </linearGradient>
      </defs>
      <path d={silhouette(fn, H + 20, 20)} fill={`url(#${gid})`} />
      {Array.from({length: 30}).map((_, i) => {
        const x = randRange(`hl-x-${i}`, 20, W - 20);
        const y = fn(x) + randRange(`hl-y-${i}`, 30, 460);
        const w = randRange(`hl-w-${i}`, 20, 70);
        return <path key={i} d={`M ${x} ${y} q ${w / 2} -8 ${w} 0`} fill="none" stroke={mixHex(g.color, '#FFFFFF', 0.12)} strokeWidth={3} strokeLinecap="round" opacity={0.35} />;
      })}
      <path
        d={Array.from({length: 55})
          .map((_, i) => {
            const x = -20 + i * 20;
            return `${i ? 'L' : 'M'} ${x} ${fn(x).toFixed(1)}`;
          })
          .join(' ')}
        fill="none"
        stroke={`url(#${gid}-rim)`}
        strokeWidth={4}
      />
    </g>
  );
};

/** Pared de interior (tablas o ladrillos) con ventana en arco y su cono de luz. */
export const Wall: React.FC<{mood: MoodPreset}> = ({mood}) => {
  const wall = mood.wall;
  const gid = useSvgId('wall');
  const wid = useSvgId('win');
  const cone = useSvgId('cone');
  if (!wall) return null;
  if (wall.kind === 'temple') return <TempleWall mood={mood} color={wall.color} color2={wall.color2} curtain={wall.curtain} />;
  if (wall.kind === 'cave') return <CaveWall mood={mood} color={wall.color} color2={wall.color2} opening={wall.opening} />;
  const hy = mood.horizonY;
  const win = wall.window;
  const lines: React.ReactNode[] = [];
  if (wall.kind === 'planks') {
    for (let x = 0; x <= W; x += 90) lines.push(<line key={x} x1={x} y1={0} x2={x} y2={hy} stroke={wall.color2} strokeWidth={4} opacity={0.6} />);
  } else {
    for (let r = 0; r * 70 < hy; r++) {
      lines.push(<line key={`r${r}`} x1={0} y1={r * 70} x2={W} y2={r * 70} stroke={wall.color2} strokeWidth={4} opacity={0.6} />);
      for (let c = 0; c < 8; c++) {
        const x = c * 150 + (r % 2) * 75;
        lines.push(<line key={`c${r}-${c}`} x1={x} y1={r * 70} x2={x} y2={r * 70 + 70} stroke={wall.color2} strokeWidth={4} opacity={0.6} />);
      }
    }
  }
  const arch = win
    ? `M ${win.x} ${win.y + win.h} L ${win.x} ${win.y + win.w / 2} A ${win.w / 2} ${win.w / 2} 0 0 1 ${win.x + win.w} ${win.y + win.w / 2} L ${win.x + win.w} ${win.y + win.h} Z`
    : '';
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2={hy} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={mixHex(wall.color2, '#000000', 0.35)} />
          <stop offset="100%" stopColor={wall.color} />
        </linearGradient>
        {win && (
          <>
            <linearGradient id={wid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={win.sky[0]} />
              <stop offset="100%" stopColor={win.sky[1]} />
            </linearGradient>
            <linearGradient id={cone} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9D2FF" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#C9D2FF" stopOpacity={0} />
            </linearGradient>
          </>
        )}
      </defs>
      <rect x={0} y={0} width={W} height={hy} fill={`url(#${gid})`} />
      {lines}
      {win && (
        <g>
          <path d={arch} fill={`url(#${wid})`} />
          {win.moon && <circle cx={win.x + win.w * 0.62} cy={win.y + win.w * 0.55} r={win.w * 0.13} fill="#F4F1E6" />}
          {win.moon && <circle cx={win.x + win.w * 0.62} cy={win.y + win.w * 0.55} r={win.w * 0.3} fill="#F4F1E6" opacity={0.12} />}
          <path d={arch} fill="none" stroke={mixHex(wall.color2, '#000000', 0.4)} strokeWidth={22} />
          <polygon
            points={`${win.x},${win.y + win.h} ${win.x + win.w},${win.y + win.h} ${win.x + win.w - 160},${H} ${win.x - 420},${H}`}
            fill={`url(#${cone})`}
          />
        </g>
      )}
    </g>
  );
};

