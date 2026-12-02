/**
 * Set: the private lounge. A dark espresso room: obsidian boiserie, one tall window throwing warm
 * blind-sliced afternoon light across the panelling and the plank floor, a museum frame lit by its brass
 * picture light, a side table with a drum-shade lamp and a decanter, and a heavy drape in the foreground.
 * The Seated Power Figure brings his own chair.
 */
import React from 'react';
import {Layer, project, useCam} from '../camera';
import {poly, v} from '../characters/geom';
import {HS} from '../style';
import {Artwork, BlindPatch, Motes, Rect} from './kit';

export const LOUNGE_WALL_D = 0.84;
const X0 = -2400, X1 = 3600, TOP = -2600;
/** The window (light source) on the back wall. */
export const WINDOW = {x: 700, w: 520, top: -1780, bot: -300};

const Window: React.FC<{frame: number}> = ({frame}) => {
  const {x, w, top, bot} = WINDOW;
  const h = bot - top;
  const slat = 46;
  return (
    <g>
      {/* deep reveal: the jamb on the left takes the light, the right one stays dark */}
      <Rect x={x - 60} y={top - 60} w={w + 120} h={h + 100} fill={HS.obsidian} />
      <Rect x={x} y={top} w={w} h={h} fill={HS.cream} />
      {/* blind slats, seen face-on: dark lines with the sun in between; the slats tilt a hair over time */}
      {Array.from({length: Math.floor(h / slat)}, (_, i) => {
        const y = top + 20 + i * slat;
        const t = 12 + 3 * Math.sin(frame / 160);
        return <Rect key={i} x={x} y={y} w={w} h={t} fill={HS.obsidian} />;
      })}
      <Rect x={x + w / 2 - 5} y={top} w={10} h={h} fill={HS.obsidian} />
      <Rect x={x - 60} y={top - 60} w={60} h={h + 100} fill={HS.roomLit} />
      {/* sill: lit top edge */}
      <Rect x={x - 90} y={bot + 30} w={w + 180} h={34} fill={HS.espresso} />
      <Rect x={x - 90} y={bot + 30} w={w + 180} h={8} fill={HS.camel} />
      {/* pull cord with a brass acorn */}
      <Rect x={x + w - 40} y={top} w={3} h={h * 0.72} fill={HS.obsidian} />
      <Rect x={x + w - 46} y={top + h * 0.72} w={15} h={22} fill={HS.brass} />
    </g>
  );
};

const Wall: React.FC<{frame: number}> = ({frame}) => {
  const shift = (frame * 0.16) % 92;
  return (
    <g>
      <Rect x={X0} y={TOP} w={X1 - X0} h={-TOP} fill={HS.espresso} />
      {/* boiserie: tall obsidian panels; right edge of each stile catches the window */}
      {Array.from({length: Math.ceil((X1 - X0) / 380)}, (_, i) => {
        const px = X0 + 30 + i * 380;
        return (
          <g key={i}>
            <Rect x={px} y={-1960} w={300} h={1300} fill={HS.obsidian} />
            <Rect x={px + 300} y={-1960} w={10} h={1300} fill={HS.roomLit} />
            <Rect x={px} y={-560} w={300} h={420} fill={HS.obsidian} />
            <Rect x={px + 300} y={-560} w={10} h={420} fill={HS.roomLit} />
          </g>
        );
      })}
      <Rect x={X0} y={-640} w={X1 - X0} h={16} fill={HS.roomLit} />
      <Rect x={X0} y={-2060} w={X1 - X0} h={22} fill={HS.roomLit} />
      <Rect x={X0} y={-80} w={X1 - X0} h={80} fill={HS.obsidian} />
      {/* the window's light, sliced by the blinds, raking across the panelling to the left */}
      <BlindPatch x={-620} w={1240} yTop={-1500} n={11} gap={96} thick={20} slope={0.2} shift={shift} fill={HS.cognac} />
      <Artwork id="lounge-art" x={-260} y={-1660} w={520} h={680} variant={0} />
      <Window frame={frame} />
      <Motes frame={frame} x={WINDOW.x - 500} w={560} yTop={WINDOW.top + 100} h={1200} n={18} seed={9} fill={HS.camel} />
    </g>
  );
};

/** Plank floor in perspective with the window's light bars reaching toward the viewer. */
const Floor: React.FC<{frame: number}> = ({frame}) => {
  const c = useCam();
  const dB = LOUNGE_WALL_D, dF = 1.9;
  const P = (x: number, d: number) => project(c, d)(x, 0);
  const quad = (xa: number, xb: number, da: number, db: number, skew = 0) => [P(xa, da), P(xb, da), P(xb + skew * (db - da), db), P(xa + skew * (db - da), db)];
  const shift = (frame * 0.16) % 92;
  return (
    <g>
      <path d={poly(quad(X0, X1, dB, dF))} fill={HS.espresso} />
      {Array.from({length: 9}, (_, k) => {
        const x = WINDOW.x - 80 + k * 64 - shift * 0.7;
        return <path key={k} d={poly(quad(x, x + 30, dB, dF, -2300))} fill={HS.cognac} />;
      })}
      {Array.from({length: Math.ceil((X1 - X0) / 150)}, (_, i) => {
        const x = X0 + i * 150;
        return <path key={i} d={poly([P(x, dB), P(x + 2, dB), P(x + 3, dF), P(x, dF)])} fill={HS.obsidian} />;
      })}
      <path d={poly(quad(X0, X1, dB, dB + 0.008))} fill={HS.obsidian} />
    </g>
  );
};

/** Side table with a drum-shade lamp (the shade glows flat ivory, its brass finial the one spark) and a decanter. */
export const SideTable: React.FC<{x: number}> = ({x}) => (
  <g>
    <Rect x={x - 120} y={-520} w={240} h={22} fill={HS.cognac} />
    <Rect x={x - 120} y={-520} w={240} h={6} fill={HS.camel} />
    <path d={poly([v(x - 12, -498), v(x + 12, -498), v(x + 20, 0), v(x - 20, 0)])} fill={HS.obsidian} />
    <path d={poly([v(x - 90, 0), v(x + 90, 0), v(x + 70, -16), v(x - 70, -16)])} fill={HS.obsidian} />
    {/* lamp */}
    <Rect x={x - 66} y={-560} w={44} h={40} fill={HS.obsidian} />
    <Rect x={x - 48} y={-860} w={8} h={300} fill={HS.obsidian} />
    <path d={poly([v(x - 130, -1000), v(x + 40, -1000), v(x + 58, -860), v(x - 148, -860)])} fill={HS.ivory} />
    <path d={poly([v(x - 130, -1000), v(x - 70, -1000), v(x - 82, -860), v(x - 148, -860)])} fill={HS.camel} />
    <Rect x={x - 50} y={-1022} w={12} h={22} fill={HS.brass} />
    {/* decanter, brass stopper */}
    <path d={poly([v(x + 40, -520), v(x + 104, -520), v(x + 110, -600), v(x + 84, -650), v(x + 84, -690), v(x + 60, -690), v(x + 60, -650), v(x + 34, -600)])} fill={HS.obsidian} />
    <path d={poly([v(x + 84, -650), v(x + 110, -600), v(x + 104, -520), v(x + 92, -520), v(x + 98, -598)])} fill={HS.roomLit} />
    <Rect x={x + 62} y={-712} w={20} h={22} fill={HS.brass} />
  </g>
);

export const LoungeBack: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Layer d={LOUNGE_WALL_D}>
      <Wall frame={frame} />
    </Layer>
    <Floor frame={frame} />
  </>
);

/** A heavy drape at the left edge of frame, much nearer the lens. */
export const LoungeFront: React.FC<{x?: number; d?: number}> = ({x = -1000, d = 1.9}) => (
  <Layer d={d}>
    <Rect x={x - 900} y={-3200} w={900} h={4400} fill={HS.obsidian} />
    {[0, 1, 2, 3].map((i) => (
      <Rect key={i} x={x - 860 + i * 230} y={-3200} w={60} h={4400} fill={HS.espresso} />
    ))}
    <Rect x={x - 14} y={-3200} w={14} h={4400} fill={HS.roomLit} />
  </Layer>
);
