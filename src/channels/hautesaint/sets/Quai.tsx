/**
 * Set: a Paris quai at dusk. Sky in hard stepped bands (no gradients) with a low sun, the far bank's
 * mansard skyline with a few lit windows, the river's broken reflections, a stone parapet with lamp posts
 * throwing hard pools of light, the pavement, and a mid-century saloon parked in the foreground.
 * Everything near is seen against the light: figures here are `backlit`.
 */
import React from 'react';
import {Layer, project, useCam} from '../camera';
import {poly, v, type V} from '../characters/geom';
import {HS} from '../style';
import {Rect, rnd} from './kit';

export const PARAPET_D = 0.9;
const X0 = -4000, X1 = 6000;
export const QUAI = {lamps: [-700, 600, 1900, 3200], car: -300};

/** Sky: stepped bands, darkest at the top, the sun low and half behind the far bank. */
const Sky: React.FC = () => (
  <Layer d={0.22}>
    {/* seven gentle steps instead of four hard bands: each step a half-tone between its neighbours */}
    <Rect x={-9000} y={-12000} w={18000} h={12000} fill={HS.espresso} />
    <Rect x={-9000} y={-5200} w={18000} h={700} fill={HS.cognac} opacity={0.5} />
    <Rect x={-9000} y={-4500} w={18000} h={800} fill={HS.cognac} />
    <Rect x={-9000} y={-3700} w={18000} h={500} fill={HS.camel} opacity={0.55} />
    <Rect x={-9000} y={-3700} w={18000} h={500} fill={HS.cognac} opacity={0.45} />
    <Rect x={-9000} y={-3200} w={18000} h={700} fill={HS.camel} />
    <Rect x={-9000} y={-2500} w={18000} h={500} fill={HS.ivory} opacity={0.5} />
    <Rect x={-9000} y={-2500} w={18000} h={500} fill={HS.camel} opacity={0.5} />
    <Rect x={-9000} y={-2000} w={18000} h={2000} fill={HS.ivory} />
    <circle cx={900} cy={-2300} r={760} fill={HS.cream} />
  </Layer>
);

/** The far bank: Haussmann blocks with mansard roofs and chimneys; sparse warm windows. */
const FarBank: React.FC = () => {
  const blocks: V[][] = [];
  const wins: Array<[number, number]> = [];
  let x = -7000;
  let i = 0;
  while (x < 8000) {
    const w = 620 + rnd(i, 3) * 640;
    const h = 300 + rnd(i, 5) * 300;
    const m = 120 + rnd(i, 7) * 80; // mansard
    const base = -330;
    blocks.push([v(x, base), v(x, base - h), v(x + 60, base - h - m), v(x + w - 60, base - h - m), v(x + w, base - h), v(x + w, base)]);
    // chimneys
    for (let c = 0; c < 2; c++) {
      const cx = x + 120 + rnd(i * 3 + c, 9) * (w - 260);
      blocks.push([v(cx, base - h - m + 4), v(cx, base - h - m - 70), v(cx + 40, base - h - m - 70), v(cx + 40, base - h - m + 4)]);
    }
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < Math.floor(w / 130); k++)
        if (rnd(i * 50 + r * 7 + k, 11) > 0.8) wins.push([x + 50 + k * 130, base - h + 70 + r * 110]);
    x += w + 10;
    i++;
  }
  return (
    <Layer d={0.45}>
      {blocks.map((b, k) => (
        <path key={k} d={poly(b)} fill={HS.espresso} />
      ))}
      {wins.map(([wx, wy], k) => (
        <Rect key={k} x={wx} y={wy} w={40} h={64} fill={HS.camel} />
      ))}
      <Rect x={-7000} y={-350} w={15000} h={40} fill={HS.obsidian} />
    </Layer>
  );
};

/** The river between the far bank and the parapet: obsidian water, the sun broken into hard streaks. */
const River: React.FC<{frame: number}> = ({frame}) => {
  const c = useCam();
  const top = project(c, 0.45)(0, -312).y;
  const bot = project(c, PARAPET_D)(0, -240).y;
  const sunX = project(c, 0.22)(900, 0).x;
  return (
    <g>
      <rect x={0} y={top} width={1080} height={Math.max(0, bot - top)} fill={HS.obsidian} />
      {Array.from({length: 14}, (_, i) => {
        const y = top + 10 + i * ((bot - top - 20) / 14);
        const w = 260 - i * 6 + 60 * Math.sin(frame / (34 + i * 3) + i * 1.7);
        const off = 40 * Math.sin(frame / (51 + i * 5) + i);
        return w > 30 ? <rect key={i} x={sunX - w / 2 + off} y={y} width={w} height={3 + i * 0.35} fill={i % 3 === 0 ? HS.cream : HS.camel} /> : null;
      })}
    </g>
  );
};

/** A quai lamp: obsidian post, a lantern with ivory panes, its pool of light on the stone. */
const Lamp: React.FC<{x: number; id: string}> = ({x}) => (
  <g>
    <Rect x={x - 10} y={-1180} w={20} h={940} fill={HS.obsidian} />
    <path d={poly([v(x - 34, -240), v(x + 34, -240), v(x + 24, -300), v(x - 24, -300)])} fill={HS.obsidian} />
    <path d={poly([v(x - 44, -1180), v(x + 44, -1180), v(x + 34, -1310), v(x - 34, -1310)])} fill={HS.ivory} />
    <path d={poly([v(x - 44, -1180), v(x - 8, -1180), v(x - 6, -1310), v(x - 34, -1310)])} fill={HS.camel} />
    <path d={poly([v(x - 54, -1310), v(x + 54, -1310), v(x, -1370)])} fill={HS.obsidian} />
    <Rect x={x - 50} y={-1184} w={100} h={14} fill={HS.obsidian} />
    <Rect x={x - 5} y={-1394} w={10} h={26} fill={HS.brass} />
  </g>
);

const Parapet: React.FC = () => (
  <Layer d={PARAPET_D}>
    {/* stone parapet in silhouette, its coping lit by the low sun */}
    <Rect x={X0} y={-250} w={X1 - X0} h={250} fill={HS.espresso} />
    <Rect x={X0} y={-270} w={X1 - X0} h={26} fill={HS.obsidian} />
    <Rect x={X0} y={-272} w={X1 - X0} h={6} fill={HS.camel} />
    {Array.from({length: Math.ceil((X1 - X0) / 420)}, (_, i) => (
      <Rect key={i} x={X0 + i * 420} y={-244} w={6} h={244} fill={HS.obsidian} />
    ))}
    {QUAI.lamps.map((x, i) => (
      <Lamp key={i} x={x} id={`lamp-${i}`} />
    ))}
  </Layer>
);

/** Pavement: dark stone, joints in perspective, and each lamp's hard pool of light. */
const Pavement: React.FC = () => {
  const c = useCam();
  const dB = PARAPET_D, dF = 1.9;
  const P = (x: number, d: number) => project(c, d)(x, 0);
  return (
    <g>
      <path d={poly([P(X0, dB), P(X1, dB), P(X1, dF), P(X0, dF)])} fill={HS.espresso} />
      {[0.97, 1.08, 1.24, 1.48].map((d, i) => (
        <path key={i} d={poly([P(X0, d), P(X1, d), P(X1, d + 0.003 * d), P(X0, d + 0.003 * d)])} fill={HS.obsidian} />
      ))}
      {Array.from({length: Math.ceil((X1 - X0) / 520)}, (_, i) => {
        const x = X0 + i * 520;
        return <path key={i} d={poly([P(x, dB), P(x + 3, dB), P(x + 5, dF), P(x, dF)])} fill={HS.obsidian} />;
      })}
      {QUAI.lamps.map((x, i) => (
        <path key={`l${i}`} d={poly([P(x - 120, dB), P(x + 120, dB), P(x + 300, 1.3), P(x - 260, 1.3)])} fill={HS.camel} opacity={0.34} />
      ))}
      <path d={poly([P(X0, dB), P(X1, dB), P(X1, dB + 0.008), P(X0, dB + 0.008)])} fill={HS.obsidian} />
    </g>
  );
};

export const QuaiBack: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Sky />
    <FarBank />
    <River frame={frame} />
    <Pavement />
    <Parapet />
  </>
);

/** A mid-century saloon parked at the kerb, near the lens: silhouette, a chrome sliver, an oxblood tail lamp. */
export const QuaiCar: React.FC<{d?: number; x?: number; drop?: number}> = ({d = 1.35, x = QUAI.car, drop = 150}) => {
  const body = [v(x, -120), v(x + 40, -260), v(x + 240, -290), v(x + 420, -470), v(x + 900, -480), v(x + 1100, -300), v(x + 1420, -280), v(x + 1460, -140), v(x + 1440, -60), v(x + 20, -60)];
  const glass = [v(x + 450, -450), v(x + 880, -458), v(x + 1040, -300), v(x + 320, -296)];
  const wheel = (cx: number) => (
    <g>
      <circle cx={cx} cy={-80} r={92} fill={HS.obsidian} />
      <circle cx={cx} cy={-80} r={40} fill={HS.espresso} />
    </g>
  );
  return (
    <Layer d={d}>
      <g transform={`translate(0 ${drop})`}>
      <path d={poly(body)} fill={HS.obsidian} />
      <path d={poly(glass)} fill={HS.espresso} />
      <path d={poly([v(x + 660, -456), v(x + 690, -456), v(x + 690, -300), v(x + 660, -300)])} fill={HS.obsidian} />
      {/* chrome beltline catching the sunset, and the roof's lit edge */}
      <path d={poly([v(x + 40, -232), v(x + 1440, -214), v(x + 1440, -204), v(x + 40, -222)])} fill={HS.cream} />
      <path d={poly([v(x + 420, -470), v(x + 900, -480), v(x + 904, -474), v(x + 424, -464)])} fill={HS.camel} />
      <path d={poly([v(x + 1430, -260), v(x + 1452, -258), v(x + 1452, -190), v(x + 1430, -192)])} fill={HS.oxblood} />
      {wheel(x + 290)}
      {wheel(x + 1170)}
      </g>
    </Layer>
  );
};
