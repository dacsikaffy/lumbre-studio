/**
 * Set: the furnace room. A dark stockroom: brick in obsidian, racks of luxury boxes, a roller conveyor
 * carrying boxes into an open iron furnace. The fire is cut paper (oxblood → cognac → camel → cream tongues,
 * hard-edged, no glow gradients); its light falls as flat flickering planes on the floor and the boxes.
 * Figures here are backlit by the fire (light from the right).
 */
import React from 'react';
import {Layer, project, useCam} from '../camera';
import {poly, v, type V} from '../characters/geom';
import {HS} from '../style';
import {Rect, rnd} from './kit';

export const FURNACE = {mouth: {x: 470, w: 480, top: -980, bot: -260}, conveyor: {x0: -1300, y: -300}};
const X0 = -3000, X1 = 3000;

/** 0..1 flicker shared by flames and the light they throw. */
export const flicker = (f: number) => 0.5 + 0.25 * Math.sin(f / 5.3) + 0.15 * Math.sin(f / 2.1 + 1.3) + 0.1 * Math.sin(f / 9.7 + 0.4);

const Box: React.FC<{x: number; y: number; w?: number; h?: number; ribbon?: boolean; lit?: number}> = ({x, y, w = 170, h = 120, ribbon, lit = 0}) => (
  <g>
    <Rect x={x} y={y - h} w={w} h={h} fill={HS.ivory} />
    <Rect x={x} y={y - h} w={w} h={26} fill={HS.cream} />
    <Rect x={x} y={y - h + 26} w={w} h={5} fill={HS.wallDeep} />
    <Rect x={x} y={y - h} w={26} h={h} fill={HS.wallDeep} />
    {ribbon ? <Rect x={x + w / 2 - 9} y={y - h} w={18} h={h} fill={HS.oxblood} /> : null}
    {lit > 0 ? <Rect x={x + w - 14} y={y - h} w={14} h={h} fill={HS.camel} opacity={lit} /> : null}
  </g>
);

const Room: React.FC<{frame: number}> = ({frame}) => {
  const fl = flicker(frame);
  return (
    <Layer d={0.82}>
      <Rect x={X0} y={-3600} w={X1 - X0} h={3600} fill={HS.obsidian} />
      {/* brick courses */}
      {Array.from({length: 19}, (_, i) => (
        <Rect key={i} x={X0} y={-3600 + i * 190} w={X1 - X0} h={3} fill={HS.espresso} opacity={0.6} />
      ))}
      {/* racks of boxes on the left */}
      {[-560, -1060, -1560, -2060].map((sy, r) => (
        <g key={r}>
          <Rect x={-2600} y={sy} w={2000} h={24} fill={HS.espresso} />
          <Rect x={-2600} y={sy} w={2000} h={5} fill={HS.roomLit} />
          {Array.from({length: 9}, (_, k) => {
            const bx = -2560 + k * 214 + rnd(r * 10 + k, 2) * 20;
            if (rnd(r * 10 + k, 5) < 0.18) return null;
            const bh = 110 + Math.round(rnd(r * 10 + k, 8) * 3) * 30;
            return <Box key={k} x={bx} y={sy} h={bh} ribbon={rnd(r * 10 + k, 9) > 0.7} lit={0.12 + 0.25 * fl * (k / 9)} />;
          })}
        </g>
      ))}
      {[-2620, -620].map((x, i) => (
        <Rect key={i} x={x} y={-2400} w={30} h={2400} fill={HS.espresso} />
      ))}
    </Layer>
  );
};

/** The furnace's tongues of fire inside the mouth (clipped), layered back to front. */
const Flames: React.FC<{frame: number}> = ({frame}) => {
  const {x, w, top, bot} = FURNACE.mouth;
  const layers: Array<[string, number, number]> = [
    [HS.oxblood, 0.95, 0],
    [HS.cognac, 0.72, 1.7],
    [HS.camel, 0.5, 3.1],
    [HS.cream, 0.26, 4.6],
  ];
  const H = bot - top;
  return (
    <g>
      {layers.map(([col, hk, ph], li) => {
        const n = 7;
        const pts: V[] = [v(x - 20, bot)];
        for (let i = 0; i <= n; i++) {
          const bx = x + (w * i) / n;
          const amp = H * hk * (0.62 + 0.38 * Math.abs(Math.sin(frame / (6 + i * 0.9 + li) + i * 1.9 + ph)));
          const sway = 18 * Math.sin(frame / (11 + i) + ph + i);
          if (i > 0) pts.push(v(bx - w / n / 2 + sway * 0.4, bot - amp * 0.35));
          pts.push(v(bx + sway, bot - amp));
        }
        pts.push(v(x + w + 20, bot));
        return <path key={li} d={poly(pts)} fill={col} />;
      })}
    </g>
  );
};

const Furnace: React.FC<{frame: number}> = ({frame}) => {
  const {x, w, top, bot} = FURNACE.mouth;
  const arch = (inset: number): V[] => {
    const r = w / 2 - inset, cx = x + w / 2, cy = top + w / 2;
    const pts: V[] = [v(x + inset, bot)];
    for (let k = 0; k <= 14; k++) {
      const a = Math.PI + (Math.PI * k) / 14;
      pts.push(v(cx + r * Math.cos(a), cy + r * Math.sin(a)));
    }
    pts.push(v(x + w - inset, bot));
    return pts;
  };
  const fl = flicker(frame);
  return (
    <Layer d={0.9}>
      {/* housing: iron block, panels, rivets */}
      <Rect x={x - 260} y={-1650} w={w + 520} h={1650} fill={HS.obsidian} />
      <Rect x={x - 260} y={-1650} w={w + 520} h={22} fill={HS.espresso} />
      {[-1500, -1100, -700].map((py, i) => (
        <Rect key={i} x={x - 220} y={py} w={w + 440} h={6} fill={HS.espresso} />
      ))}
      {Array.from({length: 10}, (_, i) => (
        <g key={i}>
          <circle cx={x - 220 + i * ((w + 440) / 9)} cy={-1590} r={9} fill={HS.roomLit} />
          <circle cx={x - 220 + i * ((w + 440) / 9)} cy={-90} r={9} fill={HS.roomLit} />
        </g>
      ))}
      {/* the mouth: a thick lit lip, then the fire inside */}
      <path d={poly(arch(-40))} fill={HS.espresso} />
      <path d={poly(arch(-40))} fill={HS.cognac} opacity={0.25 + 0.2 * fl} />
      <clipPath id="hs-furnace-mouth">
        <path d={poly(arch(0))} />
      </clipPath>
      <path d={poly(arch(0))} fill={HS.obsidian} />
      <g clipPath="url(#hs-furnace-mouth)">
        <Flames frame={frame} />
      </g>
      {/* the door, swung open on its right hinge */}
      <path d={poly([v(x + w + 40, top - 40), v(x + w + 300, top + 40), v(x + w + 300, bot - 20), v(x + w + 40, bot + 30)])} fill={HS.obsidian} />
      <path d={poly([v(x + w + 40, top - 40), v(x + w + 60, top - 34), v(x + w + 60, bot + 26), v(x + w + 40, bot + 30)])} fill={HS.camel} opacity={0.35 + 0.3 * fl} />
      <Rect x={x + w + 230} y={(top + bot) / 2 - 10} w={50} h={20} fill={HS.espresso} />
    </Layer>
  );
};

/** Floor: dark concrete, the fire's light thrown forward and left as a flat flickering plane. */
const Floor: React.FC<{frame: number}> = ({frame}) => {
  const c = useCam();
  const P = (x: number, d: number) => project(c, d)(x, 0);
  const fl = flicker(frame);
  const {x, w} = FURNACE.mouth;
  return (
    <g>
      <path d={poly([P(X0, 0.82), P(X1, 0.82), P(X1, 1.9), P(X0, 1.9)])} fill={HS.espresso} />
      {[0.9, 1.05, 1.3].map((d, i) => (
        <path key={i} d={poly([P(X0, d), P(X1, d), P(X1, d + 0.003), P(X0, d + 0.003)])} fill={HS.obsidian} />
      ))}
      <path d={poly([P(x - 60, 0.9), P(x + w + 60, 0.9), P(x + w - 700, 1.6), P(x - 1500, 1.6)])} fill={HS.cognac} opacity={0.28 + 0.14 * fl} />
      <path d={poly([P(x + 40, 0.9), P(x + w - 40, 0.9), P(x + w - 380, 1.25), P(x - 700, 1.25)])} fill={HS.camel} opacity={0.14 + 0.12 * fl} />
    </g>
  );
};

/** Roller conveyor running into the furnace, boxes riding it at `speed` units/frame. */
const Conveyor: React.FC<{frame: number; speed?: number}> = ({frame, speed = 1.5}) => {
  const {x0, y} = FURNACE.conveyor;
  const end = FURNACE.mouth.x + 80;
  const fl = flicker(frame);
  const gap = 420;
  const boxes = Array.from({length: 8}, (_, i) => {
    const bx = x0 - 300 + ((i * gap + frame * speed) % (gap * 8));
    return {bx, i};
  }).filter((b) => b.bx < end);
  return (
    <Layer d={0.96}>
      <clipPath id="hs-conveyor-clip">
        <rect x={-4000} y={-3000} width={end + 4000} height={4000} />
      </clipPath>
      {/* boxes (they vanish into the mouth) */}
      <g clipPath="url(#hs-conveyor-clip)">
        {boxes.map(({bx, i}) => (
          <Box key={i} x={bx} y={y - 16} w={200} h={130 + (i % 3) * 30} ribbon={i % 3 === 1} lit={0.2 + 0.3 * fl * Math.max(0, (bx - x0) / (end - x0))} />
        ))}
      </g>
      {/* rails, rollers, legs */}
      <Rect x={x0 - 300} y={y - 16} w={end - x0 + 300} h={16} fill={HS.espresso} />
      <Rect x={x0 - 300} y={y} w={end - x0 + 300} h={30} fill={HS.obsidian} />
      {Array.from({length: Math.ceil((end - x0 + 300) / 70)}, (_, i) => (
        <circle key={i} cx={x0 - 280 + i * 70 + ((frame * speed) % 70)} cy={y - 4} r={12} fill={HS.roomLit} />
      ))}
      {Array.from({length: 5}, (_, i) => (
        <Rect key={`l${i}`} x={x0 - 260 + i * ((end - x0) / 4)} y={y + 30} w={22} h={-y - 30} fill={HS.obsidian} />
      ))}
      <Rect x={x0 - 300} y={y} w={end - x0 + 300} h={5} fill={HS.camel} opacity={0.3 + 0.25 * fl} />
    </Layer>
  );
};

/** Embers rising from the mouth, nearer the lens than the furnace. */
export const Embers: React.FC<{frame: number}> = ({frame}) => {
  const {x, w, top} = FURNACE.mouth;
  return (
    <Layer d={0.95}>
      {Array.from({length: 22}, (_, i) => {
        const life = 160 + rnd(i, 3) * 140;
        const t = ((frame + rnd(i, 4) * life) % life) / life;
        const ex = x + rnd(i, 5) * w + 120 * t * (rnd(i, 6) - 0.4) + 14 * Math.sin(frame / 13 + i);
        const ey = top + 80 - t * 900;
        const s = 4 + rnd(i, 7) * 5;
        return <rect key={i} x={ex} y={ey} width={s} height={s} fill={i % 3 ? HS.camel : HS.cream} opacity={1 - t} transform={`rotate(45 ${ex} ${ey})`} />;
      })}
    </Layer>
  );
};

export const FurnaceBack: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Room frame={frame} />
    <Floor frame={frame} />
    <Furnace frame={frame} />
    <Conveyor frame={frame} />
    <Embers frame={frame} />
  </>
);
