/**
 * Set: the private dining room. Dark espresso panelling and a museum frame, brass sconces, a long table in an ivory
 * cloth that falls in folds to the floor, candlesticks with cut-paper flames, plates and glasses. Candlelight is
 * flat and flickering (no glow gradients). The table is its own layer (TABLE_D), so diners sit behind it.
 */
import React from 'react';
import {Layer, project, useCam} from '../camera';
import {poly, v} from '../characters/geom';
import {HS} from '../style';
import {Artwork, BlindPatch, Rect} from './kit';

export const DINING_WALL_D = 0.84;
export const TABLE_D = 0.97;
export const TABLE = {x: -700, w: 1500, top: -380};
const X0 = -3000, X1 = 3200;

export const candle = (f: number, i = 0) => 0.5 + 0.3 * Math.sin(f / 4.1 + i * 2.3) + 0.2 * Math.sin(f / 1.7 + i);

const Sconce: React.FC<{x: number; y: number; f: number; i: number}> = ({x, y, f, i}) => {
  const fl = candle(f, i);
  return (
    <g>
      <Rect x={x - 6} y={y} w={12} h={120} fill={HS.brass} />
      <Rect x={x - 40} y={y + 100} w={80} h={14} fill={HS.brass} />
      <Rect x={x - 9} y={y - 70} w={18} h={70} fill={HS.ivory} />
      <path d={poly([v(x - 9, y - 72), v(x + 9, y - 72), v(x + 2 * fl, y - 110 - 10 * fl)])} fill={HS.cream} />
      {/* its pool of light on the panelling, flat */}
      <path d={poly([v(x - 150, y - 200), v(x + 150, y - 200), v(x + 220, y + 320), v(x - 220, y + 320)])} fill={HS.camel} opacity={0.1 + 0.05 * fl} />
    </g>
  );
};

const Wall: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <Rect x={X0} y={-2600} w={X1 - X0} h={2600} fill={HS.espresso} />
    {Array.from({length: Math.ceil((X1 - X0) / 420)}, (_, i) => (
      <g key={i}>
        <Rect x={X0 + 40 + i * 420} y={-2100} w={340} h={1500} fill={HS.obsidian} />
        <Rect x={X0 + 40 + i * 420 + 330} y={-2100} w={10} h={1500} fill={HS.roomLit} />
      </g>
    ))}
    <Rect x={X0} y={-2200} w={X1 - X0} h={22} fill={HS.roomLit} />
    <Rect x={X0} y={-560} w={X1 - X0} h={16} fill={HS.roomLit} />
    <Rect x={X0} y={-80} w={X1 - X0} h={80} fill={HS.obsidian} />
    {/* a tall window far left: the evening's last light, sliced by blinds */}
    <Rect x={-2400} y={-1900} w={420} h={1300} fill={HS.obsidian} />
    <Rect x={-2360} y={-1860} w={340} h={1220} fill={HS.cognac} />
    {Array.from({length: 24}, (_, i) => (
      <Rect key={i} x={-2360} y={-1860 + i * 51} w={340} h={14} fill={HS.obsidian} />
    ))}
    <BlindPatch x={-1900} w={900} yTop={-1700} n={9} gap={110} thick={18} slope={-0.12} fill={HS.cognac} />
    <Artwork id="dining-art" x={-240} y={-1820} w={560} h={720} variant={1} />
    <Sconce x={-620} y={-1400} f={frame} i={0} />
    <Sconce x={760} y={-1400} f={frame} i={1} />
  </g>
);

const Floor: React.FC = () => {
  const c = useCam();
  const P = (x: number, d: number) => project(c, d)(x, 0);
  return (
    <g>
      <path d={poly([P(X0, DINING_WALL_D), P(X1, DINING_WALL_D), P(X1, 1.9), P(X0, 1.9)])} fill={HS.espresso} />
      {Array.from({length: Math.ceil((X1 - X0) / 160)}, (_, i) => {
        const x = X0 + i * 160;
        return <path key={i} d={poly([P(x, DINING_WALL_D), P(x + 2, DINING_WALL_D), P(x + 3, 1.9), P(x, 1.9)])} fill={HS.obsidian} />;
      })}
      {/* a long runner of oxblood carpet under the table */}
      <path d={poly([P(TABLE.x - 300, 0.9), P(TABLE.x + TABLE.w + 300, 0.9), P(TABLE.x + TABLE.w + 300, 1.2), P(TABLE.x - 300, 1.2)])} fill={HS.oxblood} />
      <path d={poly([P(TABLE.x - 300, 0.9), P(TABLE.x + TABLE.w + 300, 0.9), P(TABLE.x + TABLE.w + 300, 0.905), P(TABLE.x - 300, 0.905)])} fill={HS.cognac} />
    </g>
  );
};

export const DiningBack: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Layer d={DINING_WALL_D}>
      <Wall frame={frame} />
    </Layer>
    <Floor />
  </>
);

/** Tall-backed dining chair seen from the side (behind the table), origin = the seated pelvis x on the floor. */
export const DiningChair: React.FC<{x: number; flip?: boolean}> = ({x, flip}) => (
  <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
    <path d={poly([v(-150, -1060), v(-108, -1060), v(-96, -250), v(-140, -250)])} fill={HS.obsidian} />
    <path d={poly([v(-150, -1060), v(-128, -1060), v(-118, -250), v(-140, -250)])} fill={HS.espressoLit} />
    <Rect x={-150} y={-270} w={300} h={40} fill={HS.obsidian} />
  </g>
);

/** The table: cloth, its folds to the floor, candlesticks, plates, glasses. Draw after the diners. */
export const DiningTable: React.FC<{frame: number}> = ({frame}) => {
  const {x, w, top} = TABLE;
  // candles stand off the diners' faces: one at the near end, one between diner and waiter's tray side
  const sticks = [x + w * 0.1, x + w * 0.62];
  return (
    <Layer d={TABLE_D}>
      {/* the table's shadow on the carpet, toward the lens and left */}
      <path d={poly([v(x, 0), v(x + w, 0), v(x + w - 0.7 * 430, 0.3 * 430), v(x - 0.7 * 430, 0.3 * 430)])} fill={HS.obsidian} opacity={0.7} />
      {/* cloth: top surface, front drop with folds */}
      <path d={poly([v(x - 30, top - 24), v(x + w + 30, top - 24), v(x + w + 30, top), v(x - 30, top)])} fill={HS.cream} />
      <path d={poly([v(x - 30, top), v(x + w + 30, top), v(x + w + 44, -6), v(x - 44, -6)])} fill={HS.ivory} />
      {Array.from({length: 12}, (_, i) => {
        const fx = x + 40 + i * (w / 12);
        return <path key={i} d={poly([v(fx, top + 10), v(fx + 22, top + 10), v(fx + 30, -6), v(fx + 4, -6)])} fill={i % 2 ? HS.wallDeep : HS.stone} />;
      })}
      <path d={poly([v(x - 30, top), v(x + 60, top), v(x + 46, -6), v(x - 44, -6)])} fill={HS.stoneDeep} />
      <Rect x={x - 30} y={top - 24} w={w + 60} h={5} fill={HS.cream} />
      {/* plates and glasses */}
      {[x + 160, x + w * 0.5, x + w - 160].map((px, i) => (
        <g key={i}>
          <path d={poly([v(px - 90, top - 22), v(px + 90, top - 22), v(px + 70, top - 34), v(px - 70, top - 34)])} fill={HS.ivory} />
          <path d={poly([v(px - 60, top - 30), v(px + 60, top - 30), v(px + 48, top - 38), v(px - 48, top - 38)])} fill={HS.cream} />
          <Rect x={px + 110} y={top - 110} w={4} h={86} fill={HS.obsidian} />
          <path d={poly([v(px + 92, top - 170), v(px + 132, top - 170), v(px + 124, top - 112), v(px + 100, top - 112)])} fill={HS.oxblood} opacity={0.85} />
          <path d={poly([v(px + 92, top - 170), v(px + 98, top - 170), v(px + 104, top - 112), v(px + 100, top - 112)])} fill={HS.cream} opacity={0.7} />
        </g>
      ))}
      {/* candlesticks: brass base, ivory candle, a cut-paper flame */}
      {sticks.map((sx, i) => {
        const fl = candle(frame, i + 3);
        return (
          <g key={i}>
            <Rect x={sx - 40} y={top - 44} w={80} h={20} fill={HS.obsidian} />
            <Rect x={sx - 12} y={top - 260} w={24} h={220} fill={HS.obsidian} />
            <Rect x={sx - 16} y={top - 268} w={32} h={10} fill={HS.brass} />
            <Rect x={sx - 12} y={top - 420} w={24} h={152} fill={HS.ivory} />
            <path d={poly([v(sx - 13, top - 422), v(sx + 13, top - 422), v(sx + 3 * fl, top - 480 - 14 * fl)])} fill={HS.cream} />
            <path d={poly([v(sx - 6, top - 422), v(sx + 6, top - 422), v(sx + 1 * fl, top - 450 - 6 * fl)])} fill={HS.camel} />
          </g>
        );
      })}
    </Layer>
  );
};
