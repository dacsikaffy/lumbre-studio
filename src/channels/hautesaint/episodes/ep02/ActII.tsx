/**
 * Episode #2 — ACT II: the three proofs (shots 06–11).
 */
import React, {useMemo} from 'react';
import {PLAYFAIR} from '../../captions';
import {GATEKEEPER, INSIDER, OBSERVER, PAPER_DROP, PATRON, SEATED} from '../../characters/cast';
import {breathe, lerpPose, toFK, walk} from '../../characters/motion';
import {rnd} from '../../sets/kit';
import {HS} from '../../style';
import {back, BlindBands, Canvas, clamp01, expo, Fig, H, lerp, sine, Type, useT, W, win} from './kit';
import {TIMINGS as T} from './timings';

const f60 = (t: number) => Math.round(t * 60);

/* ───────────── shot 06: I · the cluttered reply ───────────── */

export const S06ClutteredReply: React.FC = () => {
  const {t} = useT();
  const lines = 24;
  const p = clamp01(t / 3.6) * lines; // dense blocks fill fast, left to right, line after line
  return (
    <Canvas bg={HS.espresso} scale={1 + 0.012 * sine(t / 5)}>
      <rect x={0} y={1180} width={W} height={H - 1180} fill={HS.obsidian} />
      <g transform="rotate(-1.4 540 830)">
        <rect x={168} y={432} width={760} height={800} fill={HS.obsidian} opacity={0.6} />
        <rect x={150} y={420} width={760} height={800} fill={HS.cream} />
        {Array.from({length: lines}, (_, i) => {
          const block = Math.floor(i / 6), row = i % 6;
          const y = 480 + block * 182 + row * 26;
          const full = (0.82 + 0.17 * rnd(i, 3)) * 700;
          const k = clamp01(p - i);
          return (
            <g key={i}>
              <rect x={180} y={y} width={full * k} height={11} fill={HS.obsidian} />
              {/* revision marks: oxblood brackets and underlines, flickering */}
              {k > 0.9 && rnd(i, 7) > 0.62 ? (
                <rect x={180 + full * (0.2 + 0.5 * rnd(i, 9))} y={y + 15} width={90 + 80 * rnd(i, 4)} height={4} fill={HS.oxblood} opacity={Math.sin(t * 9 + i) > -0.3 ? 1 : 0.25} />
              ) : null}
              {k > 0.9 && row === 0 ? <rect x={164} y={y - 4} width={5} height={160} fill={HS.oxblood} opacity={0.75} /> : null}
            </g>
          );
        })}
      </g>
      <Type x={910} y={392} text={`PARAGRAPH ${Math.min(4, Math.max(1, Math.ceil(p / 6)))}/4`} size={26} weight={600} spacing={0.24} color={HS.brass} anchor="end" />
      <Type x={540} y={1330} text="MIDDLE TIER" size={34} weight={600} spacing={0.32} color={HS.cream} o={win(t, 0.6, 0.6)} />
    </Canvas>
  );
};

/* ───────────── shot 07: I · four words ───────────── */

export const S07FourWords: React.FC = () => {
  const {t} = useT();
  const wipe = win(t, 0, 0.55); // a heavy paper wipe, left to right, takes the cluttered sheet away
  return (
    <Canvas bg={HS.obsidian} scale={1 + 0.01 * sine(t / 4.5)}>
      <rect x={150} y={560} width={780} height={600} fill="none" stroke={HS.brass} strokeWidth={2} />
      {/* four words, landing one at a time (spaces reserved, so nothing reflows) */}
      {[
        ['Thursday', 'works.'],
        ['Send', 'details.'],
      ].map((ln, li) => (
        <text key={li} x={540} y={830 + li * 110} textAnchor="middle" fontFamily={PLAYFAIR} fontWeight={500} fontSize={76} fill={HS.cream}>
          {ln.map((w, wi) => {
            const k = clamp01((t - (0.55 + (li * 2 + wi) * 0.32)) / 0.22);
            return (
              <tspan key={wi} fillOpacity={k}>
                {w}
                {wi === 0 ? ' ' : ''}
              </tspan>
            );
          })}
        </text>
      ))}
      <g opacity={clamp01(back(clamp01((t - 1.95) / 0.3)))}>
        <Type x={540} y={1290} text="LEVERAGE" size={34} weight={600} spacing={0.36} color={HS.brass} />
      </g>
      {wipe < 1 ? (
        <g>
          <rect x={W * wipe} y={0} width={W} height={H} fill={HS.cream} />
          <rect x={W * wipe - 14} y={0} width={14} height={H} fill={HS.wallDeep} />
        </g>
      ) : null}
    </Canvas>
  );
};

/* ───────────── shot 08: II · the bluff ───────────── */

export const S08Bluff: React.FC = () => {
  const {t} = useT();
  const nodAt = T.s08.nod - T.s08.start;
  const n = win(t, nodAt, 0.35) - win(t, nodAt + 0.6, 0.5);
  const pat = useMemo(() => toFK(PATRON.build, {...PATRON.pose, lean: 1, head: 2}), []);
  const obs = useMemo(() => toFK(OBSERVER.build, {...OBSERVER.pose, head: 2}), []);
  const nod = (p: ReturnType<typeof toFK>) => ({...p, head: (p.head ?? 0) + 2 * n});
  return (
    <Canvas bg={HS.espresso} scale={1 + 0.02 * sine(t / 5) + 0.1 * expo(clamp01((t - nodAt + 0.25) / 0.9))} ox={540} oy={560}>
      <BlindBands x={0} y={0} w={W} h={H} tone={HS.cognac} shift={t * 14} gap={130} thick={26} slope={0.18} o={0.45} />
      <Fig a={PATRON} id="e2-pat8" x={330} y={1720} s={1.5} pose={breathe(nod(pat), f60(t), 60, 0.2, 0.3)} />
      <Fig a={OBSERVER} id="e2-obs8" x={770} y={1720} s={1.5} pose={breathe(nod(obs), f60(t), 60, 1.4, 0.3)} flip />
      {/* the blind bars slicing across their eyes */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={0} y={430 + i * 70 + 6 * Math.sin(t / 2)} width={W} height={30} fill={HS.obsidian} opacity={0.62} />
      ))}
      {/* the foreground table edge */}
      <path d={`M 0 1190 L ${W} 1170 L ${W} ${H} L 0 ${H} Z`} fill={HS.obsidian} />
      <path d={`M 0 1190 L ${W} 1170 L ${W} 1176 L 0 1196 Z`} fill={HS.brass} />
      <g opacity={clamp01(back(clamp01((t - nodAt + 0.1) / 0.3)))}>
        <Type x={540} y={1300} text="BLUFFING" size={58} color={HS.cream} />
      </g>
    </Canvas>
  );
};

/* ───────────── shot 09: II · freezing the room ───────────── */

export const S09FreezeRoom: React.FC = () => {
  const {t} = useT();
  const freeze = T.s09.freeze - T.s09.start, quote = T.s09.quote - T.s09.start;
  const base = useMemo(() => toFK(SEATED.build, SEATED.pose), []);
  const lowered = useMemo(() => {
    const tt = SEATED.build.torso;
    return toFK(SEATED.build, {...SEATED.pose, head: (SEATED.pose.head ?? 0) - 10, armL: {toT: [156, tt - 152 - PAPER_DROP], bend: -1, k: 0.78}, armR: {toT: [104, tt - 150 - PAPER_DROP], bend: -1, k: 0.86}});
  }, []);
  const drop = win(t, freeze + 0.1, 1.3);
  // the blind shadows drift… and freeze dead still on "stops the room cold"
  const shift = 26 * Math.min(t, freeze);
  return (
    <Canvas bg={HS.cream}>
      <BlindBands x={0} y={0} w={W} h={1290} tone={HS.wall} shift={shift} gap={120} thick={56} slope={0.4} />
      <rect x={0} y={1290} width={W} height={H - 1290} fill={HS.ivory} />
      <Fig a={SEATED} id="e2-sp9" x={770} y={1265} s={0.78} pose={drop > 0 ? lerpPose(base, lowered, drop) : breathe(base, f60(t), 60, 0.8, 0.5)} st={{paperDrop: drop}} />
      <g opacity={win(t, quote, 0.45)} transform={`translate(${-16 * (1 - win(t, quote, 0.6))} 0)`}>
        <Type x={110} y={520} text="“Explain that" size={80} weight={600} color={HS.espresso} anchor="start" />
        <Type x={110} y={620} text="to me.”" size={80} weight={600} color={HS.espresso} anchor="start" />
      </g>
    </Canvas>
  );
};

/* ───────────── shots 10–11: III · the rigid grid, and the deliberate crack ───────────── */

const GRID_X = Array.from({length: 13}, (_, i) => 108 + i * 72);
const CRACK_X = GRID_X[7];

const Grid: React.FC<{t: number; o?: number; crack?: number; draw?: boolean}> = ({t, o = 1, crack = 0, draw}) => (
  <g opacity={o}>
    {GRID_X.map((x, i) =>
      x === CRACK_X && crack > 0 ? (
        <g key={x}>
          {/* the lower half holds; the upper half tilts toward the diagonal */}
          <rect x={x - 1} y={810} width={2} height={H - 810} fill={HS.brass} />
          <rect x={x - 1} y={0} width={2} height={810} fill={HS.brass} transform={`rotate(${-55 * crack} ${x} 810)`} />
        </g>
      ) : (
        <rect key={x} x={x - 1} y={draw ? (H / 2) * (1 - expo(clamp01((t - 0.06 * Math.abs(i - 6)) / 0.55))) : 0} width={2} height={draw ? H * expo(clamp01((t - 0.06 * Math.abs(i - 6)) / 0.55)) : H} fill={HS.brass} />
      ),
    )}
    {/* millimetre edge ticks */}
    {Array.from({length: 75}, (_, i) => (
      <g key={i}>
        <rect x={90 + i * 12} y={252} width={1.5} height={i % 5 ? 14 : 28} fill={HS.espresso} />
        <rect x={90 + i * 12} y={1366 - (i % 5 ? 14 : 28)} width={1.5} height={i % 5 ? 14 : 28} fill={HS.espresso} />
      </g>
    ))}
    {/* the columns that box the figure in */}
    {[170, 790].map((x) => (
      <g key={x}>
        <rect x={x} y={-100} width={120} height={H + 200} fill={HS.obsidian} />
        <rect x={x + 112} y={-100} width={8} height={H + 200} fill={HS.espressoLit} />
      </g>
    ))}
  </g>
);

export const S10RigidGrid: React.FC = () => {
  const {t} = useT();
  const gk = useMemo(() => toFK(GATEKEEPER.build, {...GATEKEEPER.pose, hipTilt: 0, shTilt: 0, lean: 0}), []);
  const glide = lerp(-36, 36, sine(t / (T.s10.end - T.s10.start)));
  return (
    <Canvas bg={HS.wall} dy={glide}>
      <rect x={0} y={1290} width={W} height={800} fill={HS.stone} />
      <Grid t={t} draw />
      <Fig a={GATEKEEPER} id="e2-gk10" x={500} y={1270} s={0.8} pose={breathe(gk, f60(t), 60, 0.4, 0.2)} />
      <Type x={540} y={420} text="COMPLIANCE" size={58} color={HS.cream} plate={HS.obsidian} o={win(t, 0.5, 0.5)} />
      {/* "follows every detail": a brass plumb line drops onto him; "to the millimeter": the dimension callout lands */}
      {(() => {
        const fo = T.s10.follows - T.s10.start, mm = T.s10.mm - T.s10.start;
        const plumb = win(t, fo, 0.6);
        const dim = win(t, mm - 0.15, 0.5);
        const tag = clamp01(back(clamp01((t - mm) / 0.35)));
        return (
          <g>
            <rect x={498} y={500} width={4} height={770 * plumb} fill={HS.brass} opacity={0.8} />
            {plumb > 0 ? <path d={`M 492 ${500 + 770 * plumb} L 508 ${500 + 770 * plumb} L 500 ${516 + 770 * plumb} Z`} fill={HS.brass} /> : null}
            <g stroke={HS.brass} strokeWidth={5} opacity={dim}>
              <line x1={800} y1={1270 - 800 * dim} x2={800} y2={1270} />
              <line x1={780} y1={1270} x2={820} y2={1270} />
              <line x1={780} y1={1270 - 800 * dim} x2={820} y2={1270 - 800 * dim} />
            </g>
            <g opacity={tag} transform={`translate(800 880) scale(${0.85 + 0.15 * tag}) translate(-800 -880)`}>
              <Type x={800} y={892} text="± 0.0 MM" size={34} weight={700} spacing={0.12} color={HS.obsidian} plate={HS.cream} />
            </g>
          </g>
        );
      })()}
    </Canvas>
  );
};

export const S11BreakGrid: React.FC = () => {
  const {t} = useT();
  const crackT = T.s11.crack - T.s11.start, ws = T.s11.walkStart - T.s11.start, we = T.s11.walkEnd - T.s11.start;
  const crack = win(t, crackT, 0.7);
  const shaft = win(t, crackT + 0.35, 0.8);
  const gridO = 1 - win(t, we - 0.4, 1.2, sine);
  // the Insider glides into the light lane: phase follows distance, so the planted foot never slides
  const S = 0.8, x0 = -80, x1 = 400;
  const k = sine((t - ws) / (we - ws));
  const x = lerp(x0, x1, k);
  const base = useMemo(() => toFK(INSIDER.build, INSIDER.pose), []);
  const walking = walk(INSIDER.build, INSIDER.pose, (x - x0) / S / 260 + 0.1, {stride: 260, holdArms: ['L'], swing: 10});
  const settle = win(t, we, 0.6, sine);
  const pose = t < ws ? base : t < we ? walking : lerpPose(toFK(INSIDER.build, walk(INSIDER.build, INSIDER.pose, (x1 - x0) / S / 260 + 0.1, {stride: 260, holdArms: ['L'], swing: 10})), base, settle);
  const gk = useMemo(() => toFK(GATEKEEPER.build, {...GATEKEEPER.pose, hipTilt: 0, shTilt: 0, lean: 0}), []);
  // the 35° shaft of warm light, through the crack point and across the columns
  const cx = CRACK_X, cy = 810, ang = (35 * Math.PI) / 180, L = 2400, w = 230 * shaft;
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const shaftPts = [
    [cx - dx * L + (nx * w) / 2, cy - dy * L + (ny * w) / 2],
    [cx + dx * L + (nx * w) / 2, cy + dy * L + (ny * w) / 2],
    [cx + dx * L - (nx * w) / 2, cy + dy * L - (ny * w) / 2],
    [cx - dx * L - (nx * w) / 2, cy - dy * L - (ny * w) / 2],
  ];
  return (
    <Canvas bg={HS.wall} dy={36}>
      <rect x={0} y={1290} width={W} height={800} fill={HS.stone} />
      <Grid t={t} o={gridO} crack={crack} />
      <g opacity={gridO}>
        <Fig a={GATEKEEPER} id="e2-gk11" x={500} y={1270} s={0.8} pose={breathe(gk, f60(t), 60, 0.4, 0.2)} />
      </g>
      <path d={`M ${shaftPts.map((p) => p.join(' ')).join(' L ')} Z`} fill={HS.cream} opacity={0.92 * shaft} />
      {t >= ws - 0.01 ? <Fig a={INSIDER} id="e2-ins11" x={x} y={1270} s={S} pose={breathe(pose, f60(t), 60, 0.9, t > we ? 0.5 : 0)} /> : null}
    </Canvas>
  );
};
