/**
 * Episode #2 — ACT III: the hero diagram & the loop close (shots 12–13).
 */
import React, {useMemo} from 'react';
import {PLAYFAIR} from '../../captions';
import {PATRON, SEATED} from '../../characters/cast';
import {breathe, toFK} from '../../characters/motion';
import {HS} from '../../style';
import {Canvas, clamp01, expo, Fig, H, lerp, quartInOut, sine, Type, useT, W, win} from './kit';
import {TIMINGS as T} from './timings';

const f60 = (t: number) => Math.round(t * 60);

/* ───────────── shot 12: the hero blueprint (the save / screenshot artifact) ───────────── */

const BASE_Y = 1180, X_B = 220, X_M = 540, X_T = 860, APEX_Y = 660;
/** The inverted U: rising from BOTTOM to MAX POLISH at MIDDLE, then dropping decisively toward TOP. */
const curveY = (u: number) => BASE_Y - (BASE_Y - APEX_Y) * Math.pow(Math.sin(Math.PI * u), 0.85) * (u > 0.5 ? 1 - 0.35 * (u - 0.5) : 1);

export const S12Blueprint: React.FC = () => {
  const {t} = useT();
  const cv = T.s12.curve - T.s12.start, zm = T.s12.zoom - T.s12.start;
  const base = win(t, 0.2, 1.4, sine);
  const ticks = [0.9, 1.6, 2.3].map((a) => win(t, a, 0.4));
  const trace = sine((t - cv) / 3.4);
  const apex = win(t, cv + 1.6, 0.5);
  const zoom = 1 + 0.14 * sine((t - zm) / 3.6);
  const node = win(t, zm + 1.2, 0.5);
  const n = 64;
  const pts = Array.from({length: Math.max(2, Math.floor(n * trace) + 1)}, (_, i) => {
    const u = Math.min(trace, i / n);
    return `${lerp(X_B, X_T, u)},${curveY(u)}`;
  }).join(' ');
  const patron = useMemo(() => toFK(PATRON.build, {...PATRON.pose, lean: 0}), []);
  const seated = useMemo(() => toFK(SEATED.build, SEATED.pose), []);
  const endY = curveY(1);
  return (
    <Canvas bg={HS.cream} scale={zoom} ox={X_T} oy={endY}>
      {/* the blueprint sheet: faint grid, registration crosshairs */}
      {Array.from({length: 23}, (_, i) => (
        <rect key={`v${i}`} x={i * 48} y={0} width={1} height={H} fill={HS.wallDeep} opacity={0.35} />
      ))}
      {Array.from({length: 41}, (_, i) => (
        <rect key={`h${i}`} x={0} y={i * 48} width={W} height={1} fill={HS.wallDeep} opacity={0.35} />
      ))}
      {[
        [130, 300],
        [950, 300],
        [130, 1340],
        [950, 1340],
      ].map(([x, y], i) => (
        <g key={i} stroke={HS.espresso} strokeWidth={2} fill="none">
          <circle cx={x} cy={y} r={18} />
          <line x1={x - 32} y1={y} x2={x + 32} y2={y} />
          <line x1={x} y1={y - 32} x2={x} y2={y + 32} />
        </g>
      ))}
      <Type x={540} y={420} text="COUNTER-SIGNALING" size={64} color={HS.obsidian} />
      <rect x={540 - 160 * base} y={448} width={320 * base} height={4} fill={HS.brass} />
      {/* 1 · the baseline and its three ticks */}
      <rect x={140} y={BASE_Y} width={800 * base} height={4} fill={HS.obsidian} />
      {[X_B, X_M, X_T].map((x, i) => (
        <g key={x} opacity={ticks[i]}>
          <rect x={x - 2} y={BASE_Y - 22} width={4} height={48} fill={HS.obsidian} />
          <Type x={x} y={BASE_Y + 76} text={['BOTTOM', 'MIDDLE', 'TOP'][i]} size={28} weight={600} spacing={0.24} color={HS.espresso} />
        </g>
      ))}
      {/* 2 · the brass inverted U, its oxblood apex, the strained Patron perched on it */}
      {trace > 0 ? <polyline points={pts} fill="none" stroke={HS.brass} strokeWidth={9} strokeLinejoin="round" /> : null}
      <g opacity={apex}>
        <circle cx={X_M} cy={APEX_Y} r={16} fill={HS.oxblood} />
        <Type x={X_M + 44} y={APEX_Y + 10} text="MAX POLISH" size={32} weight={700} spacing={0.16} color={HS.oxblood} anchor="start" />
        <Fig a={PATRON} id="e2-pat12" x={X_M} y={APEX_Y - 18} s={0.17} pose={breathe(patron, f60(t), 60, 0.3, 0.2)} shadow={false} />
      </g>
      {/* 3 · the drop-off: a brass node and the calm Seated Figure beside it */}
      <g opacity={node}>
        <circle cx={X_T} cy={endY} r={14} fill={HS.brass} />
        <Fig a={SEATED} id="e2-sp12" x={X_T - 110} y={endY + 2} s={0.17} pose={breathe(seated, f60(t), 60, 0.9, 0.2)} shadow={false} />
        <Type x={X_T - 10} y={endY - 120} text="TOP · COUNTER-SIGNAL" size={22} weight={700} spacing={0.14} color={HS.obsidian} anchor="end" />
      </g>
    </Canvas>
  );
};

/* ───────────── shot 13: the editorial close and the invisible loop ───────────── */

export const S13Close: React.FC = () => {
  const {t} = useT();
  const l1 = T.s13.line1 - T.s13.start, l2 = T.s13.line2 - T.s13.start, cu = T.s13.curtain - T.s13.start, hl = T.s13.hairline - T.s13.start;
  const door = win(t, l1 - 0.25, 0.7);
  const seated = useMemo(() => toFK(SEATED.build, {...SEATED.pose, head: (SEATED.pose.head ?? 0) + 2}), []);
  const curtain = quartInOut((t - cu) / 0.8);
  const mono = win(t, cu + 0.55, 0.6) * (1 - win(t, hl, 0.4, sine));
  const hair = expo(clamp01((t - hl) / 0.45));
  const half = quartInOut((t - hl - 0.25) / 0.5);
  const line = (txt: string, y: number, o: number) => <Type x={100} y={y} text={txt} size={52} weight={500} color={HS.cream} anchor="start" o={o} />;
  const o1 = win(t, l1, 0.5) * (t > l2 ? 0.45 : 1);
  const o2 = win(t, l2, 0.5);
  return (
    <Canvas bg={HS.obsidian}>
      {/* the half-open private office door: one tall shaft of warm light, its spill on the floor */}
      <g opacity={door}>
        <rect x={680} y={240} width={110} height={1060} fill={HS.cream} opacity={0.9} />
        <path d="M 680 1300 L 790 1300 L 960 1380 L 520 1380 Z" fill={HS.cream} opacity={0.22} />
        <Fig a={SEATED} id="e2-sp13" x={770} y={1300} s={0.56} pose={breathe(seated, f60(t), 60, 1.1, 0.4)} backlit={{depth: 0.6, rim: 8, side: 'left'}} />
      </g>
      {line('Perfection is', 450, o1)}
      {line('the uniform of', 520, o1)}
      {line('someone being graded.', 590, o1)}
      {line('The people who', 740, o2)}
      {line('run the room are no', 810, o2)}
      {line('longer auditioning.', 880, o2)}
      {/* sign-off: a vertical shadow curtain sweeps across, the brass HS over HAUTESAINT */}
      {curtain > 0 ? (
        <g>
          <rect x={-40} y={0} width={(W + 80) * curtain} height={H} fill={HS.obsidian} />
          <rect x={(W + 80) * curtain - 44} y={0} width={4} height={H} fill={HS.brass} opacity={curtain < 1 ? 1 : 0} />
        </g>
      ) : null}
      <g opacity={mono}>
        <text x={540} y={900} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={600} fontSize={150} letterSpacing={10} fill={HS.brass}>
          HS
        </text>
        <text x={540} y={990} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={500} fontSize={34} letterSpacing={16} fill={HS.cream}>
          HAUTESAINT
        </text>
      </g>
      {/* the loop: the brass hairline re-forms at centre and the right half returns to cream, as on frame 0 */}
      {half > 0 ? <rect x={540} y={0} width={540 * half} height={H} fill={HS.cream} /> : null}
      {hair > 0 ? <rect x={538.5} y={960 - 960 * hair} width={3} height={1920 * hair} fill={HS.brass} /> : null}
    </Canvas>
  );
};
