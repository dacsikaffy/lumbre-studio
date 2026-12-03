/**
 * Episode #2 — ACT I: the hook & inversion (shots 01–05).
 */
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Layer, Stage} from '../../camera';
import {OBSERVER, PATRON, SEATED} from '../../characters/cast';
import {breathe, toFK} from '../../characters/motion';
import {Actor} from '../../scenes/Actor';
import {CorridorBack} from '../../sets/Corridor';
import {HS} from '../../style';
import {back, BlindBands, Canvas, clamp01, expo, Fig, H, lerp, quartInOut, sine, Type, useT, W, win} from './kit';
import {TIMINGS as T} from './timings';

/* ───────────── shots 01–02: the split contrast and the match-cut sweep ───────────── */

/**
 * The split at episode time `ts`: left obsidian (the Patron stiff in a spotlight cone, gauge trembling at 98 %),
 * right cream (the Seated Figure at ease under blind light, gauge calm at 12 %). `sweep` 0 → 1 drives the brass
 * hairline off to the left so the right half takes the frame; `fade` clears the headline and gauges.
 */
const Split: React.FC<{ts: number; sweep: number; fade: number; fps: number}> = ({ts, sweep, fade, fps}) => {
  const hx = lerp(540, -24, sweep);
  const patron = useMemo(() => toFK(PATRON.build, {...PATRON.pose, lean: 0, hipTilt: 0, shTilt: 0, head: 0}), []);
  const seated = useMemo(() => toFK(SEATED.build, SEATED.pose), []);
  // opposing parallax already running on frame 0: left pushes in, right drifts
  const lp = 1.004 + 0.02 * clamp01(ts / T.s01.end);
  const rd = -16 * clamp01(ts / T.s01.end);
  // the right half becomes the whole frame: the seated man slides to centre and the camera keeps pushing (2.5 %)
  const push = 1 + 0.025 * sine((ts - T.s02.start) / (T.s02.end - T.s02.start));
  // kept inside the safe area (x ≤ 920): his crossed legs reach ~330 rig units forward
  const sx = lerp(690, 590, sweep), ss = lerp(0.62, 0.84, sweep);
  const chin = 3 * win(ts, T.s02.start + 0.6, 1.6);
  const tremble = 0.6 * Math.sin(ts * 38) + 0.3 * Math.sin(ts * 23);
  // the gauges count up from frame 0 (motion already active), then the left one trembles at the top
  const g = expo(clamp01((ts - 0.05) / 1.1));
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <clipPath id="ep2-left">
            <rect x={0} y={0} width={Math.max(0, hx)} height={H} />
          </clipPath>
          <clipPath id="ep2-right">
            <rect x={hx} y={0} width={W - hx} height={H} />
          </clipPath>
        </defs>
        {/* RIGHT: cream, blind shadows drifting over the wall, the seated man at ease */}
        <g clipPath="url(#ep2-right)">
          <rect x={0} y={0} width={W} height={H} fill={HS.cream} />
          <g transform={`translate(${rd} 0) translate(540 960) scale(${push}) translate(-540 -960)`}>
            <rect x={-200} y={1290} width={W + 400} height={700} fill={HS.ivory} />
            <BlindBands x={-200} y={0} w={W + 400} h={1290} tone={HS.wall} shift={ts * 22} gap={110} thick={52} slope={0.36} />
            <Fig a={SEATED} id="e2s-sp" x={sx} y={1250} s={ss} pose={breathe({...seated, head: (seated.head ?? 0) + chin}, Math.round(ts * 60), 60, 1.2, 0.5)} />
          </g>
          <g opacity={1 - fade}>
            <rect x={600} y={1326} width={300} height={12} fill={HS.wall} />
            <rect x={600} y={1326} width={300 * 0.12 * g} height={12} fill={HS.brass} />
            <Type x={600} y={1372} text={`${Math.round(12 * g)}% EFFORT`} size={26} weight={500} spacing={0.24} anchor="start" color={HS.espresso} />
          </g>
        </g>
        {/* LEFT: obsidian, a harsh spotlight cone trapping the Patron, standing stiffly */}
        <g clipPath="url(#ep2-left)">
          <rect x={0} y={0} width={W} height={H} fill={HS.obsidian} />
          <g transform={`translate(${hx - 540} 0) translate(270 900) scale(${lp}) translate(-270 -900)`}>
            <path d="M 236 240 L 304 240 L 470 1290 L 70 1290 Z" fill={HS.cream} opacity={0.13} />
            <ellipse cx={270} cy={1290} rx={210} ry={34} fill={HS.cream} opacity={0.2} />
            <Fig a={PATRON} id="e2s-pt" x={270} y={1270} s={0.7} pose={breathe(patron, Math.round(ts * 60), 60, 0.3, 0.25)} />
            <g opacity={1 - fade}>
              <rect x={100} y={1326} width={340} height={12} fill={HS.espresso} />
              <rect x={100} y={1326} width={340 * (0.98 * g + (g > 0.98 ? tremble / 100 : 0))} height={12} fill={HS.brass} />
              <Type x={100} y={1372} text={`${Math.round(98 * g)}% EFFORT`} size={26} weight={500} spacing={0.24} anchor="start" color={HS.cream} />
            </g>
          </g>
        </g>
        {/* the brass hairline */}
        <rect x={hx - 1.5} y={0} width={3} height={H} fill={HS.brass} />
        {/* headline: split typography, cream over obsidian, obsidian over cream */}
        <g opacity={1 - fade}>
          <g clipPath="url(#ep2-left)">
            <Type x={540} y={312} text="THE MIDDLE-TIER TRAP" size={60} color={HS.cream} />
          </g>
          <g clipPath="url(#ep2-right)">
            <Type x={540} y={312} text="THE MIDDLE-TIER TRAP" size={60} color={HS.obsidian} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const S01SplitContrast: React.FC = () => {
  const {t, fps} = useT();
  return <Split ts={T.s01.start + t} sweep={0} fade={0} fps={fps} />;
};

export const S02MatchSweep: React.FC = () => {
  const {t, fps} = useT();
  const ts = T.s02.start + t;
  const sweep = quartInOut((t - T.s02.sweep) / T.s02.sweepDur);
  const fade = win(t, T.s02.sweep + 0.3, 0.9, sine);
  return <Split ts={ts} sweep={sweep} fade={fade} fps={fps} />;
};

/* ───────────── shot 03: the corridor entrance ───────────── */

export const S03CorridorEntrance: React.FC = () => {
  const {t, f, fps} = useT();
  const d = T.s03.end - T.s03.start;
  const k = sine(t / d);
  const obs = useMemo(() => toFK(OBSERVER.build, {...OBSERVER.pose, head: -1}), []);
  const archS = 1 + 0.06 * k, figS = 1 + 0.02 * k;
  const frame60 = Math.round(t * 60);
  return (
    <AbsoluteFill style={{background: HS.cream}}>
      {/* midground: the corridor and the Observer at the threshold (scales slower than the arch) */}
      <AbsoluteFill style={{transform: `scale(${figS})`}}>
        <Stage cam={{x: 1180, y: -640, zoom: 0.96}} bg={HS.cream}>
          <CorridorBack frame={frame60} />
          <Layer d={1}>
            <Actor a={OBSERVER} id="e2-obs3" x={1010} pose={breathe(obs, frame60, 60, 0.6, 0.6)} />
          </Layer>
        </Stage>
      </AbsoluteFill>
      {/* foreground: a tall espresso archway framing the shot, scaling outward faster (2.5D) */}
      <AbsoluteFill style={{transform: `scale(${archS})`}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <path
            fillRule="evenodd"
            d={`M -60 -60 L ${W + 60} -60 L ${W + 60} ${H + 60} L -60 ${H + 60} Z M 150 ${H + 60} L 150 640 A 390 390 0 0 1 930 640 L 930 ${H + 60} Z`}
            fill={HS.espresso}
          />
          <path d={`M 150 ${H + 60} L 150 640 L 172 640 L 172 ${H + 60} Z`} fill={HS.roomLit} />
          <path d={`M 908 ${H + 60} L 908 640 L 930 640 L 930 ${H + 60} Z`} fill={HS.obsidian} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── shot 04: the inspection stamps ───────────── */

const STAMPS = ['PREPARED', 'REHEARSED', 'FLAWLESS'];

export const S04InspectionStamps: React.FC = () => {
  const {t} = useT();
  const push = 1 + 0.015 * sine(t / (T.s04.end - T.s04.start));
  return (
    <Canvas bg={HS.cream} scale={push}>
      {/* dossier grid + registration marks */}
      {Array.from({length: 19}, (_, i) => (
        <rect key={`v${i}`} x={i * 60} y={0} width={1} height={H} fill={HS.wallDeep} opacity={0.5} />
      ))}
      {Array.from({length: 33}, (_, i) => (
        <rect key={`h${i}`} x={0} y={i * 60} width={W} height={1} fill={HS.wallDeep} opacity={0.5} />
      ))}
      {[
        [130, 300],
        [950, 300],
        [130, 1320],
        [950, 1320],
      ].map(([x, y], i) => (
        <g key={i} stroke={HS.espresso} strokeWidth={2} fill="none">
          <circle cx={x} cy={y} r={16} />
          <line x1={x - 30} y1={y} x2={x + 30} y2={y} />
          <line x1={x} y1={y - 30} x2={x} y2={y + 30} />
        </g>
      ))}
      <Type x={540} y={380} text="HS · FILE 02 · ASSESSMENT" size={28} weight={500} spacing={0.3} color={HS.espresso} />
      {STAMPS.map((label, i) => {
        const at = T.s04.stamps[i] - T.s04.start;
        const e = back(clamp01((t - at) / 0.32));
        const c = win(t, at + 0.18, 0.4);
        const y = 520 + i * 260;
        if (e <= 0) return null;
        return (
          <g key={label} transform={`translate(0 ${-24 * (1 - e)})`} opacity={clamp01(e * 1.6)}>
            <rect x={170} y={y} width={740} height={170} fill={HS.espresso} />
            <rect x={170} y={y} width={740} height={6} fill={HS.roomLit} />
            <Type x={230} y={y + 108} text={label} size={64} color={HS.cream} anchor="start" spacing={0.08} />
            <g transform={`translate(830 ${y + 85}) scale(${1.25 - 0.25 * c})`} opacity={c}>
              <path d="M -42 0 L -12 30 L 44 -36" fill="none" stroke={HS.brass} strokeWidth={14} strokeLinecap="square" />
            </g>
          </g>
        );
      })}
    </Canvas>
  );
};

/* ───────────── shot 05: the audition reveal ───────────── */

export const S05AuditionReveal: React.FC = () => {
  const {t} = useT();
  const flip = T.s05.flip - T.s05.start, aud = T.s05.audition - T.s05.start;
  const slats = clamp01(t / 0.42); // the blinds slam shut into obsidian
  const pol = T.s05.polish - T.s05.start, stp = T.s05.stops - T.s05.start, sta = T.s05.starts - T.s05.start;
  const strike = win(t, stp, 0.4);
  const out = win(t, aud, 0.5);
  // "flips": the word turns over on its horizontal axis; "over-polishing": a brass sheen crosses it;
  // "starts": the struck word sinks and dims while the stage light flickers awake beneath it
  const turn = flip > 0.3 ? Math.cos(Math.PI * 2 * win(t, flip, 0.55, quartInOut)) : 1;
  const sheen = clamp01((t - pol) / 0.7);
  const sink = win(t, sta, 1.2, sine);
  const pre = t > sta && t < aud + 0.12 ? (Math.sin(t * 31) > 0.55 ? 0.05 : 0.015) * sink : 0;
  const inn = back(clamp01((t - aud - 0.08) / 0.38));
  const cone = t >= aud + 0.12 ? 1 : 0;
  const patron = useMemo(() => toFK(PATRON.build, {...PATRON.pose, lean: 0, head: 2}), []);
  return (
    <Canvas bg={HS.obsidian}>
      {slats < 1
        ? Array.from({length: 16}, (_, i) => {
            const g = H / 16, k = clamp01(slats * 1.3 - (i / 16) * 0.3);
            return <rect key={i} x={0} y={i * g + (g * (1 - expo(k))) / 2} width={W} height={g * expo(k) + 1} fill={HS.obsidian} />;
          })
        : null}
      {slats < 1 ? <rect x={0} y={0} width={W} height={H} fill={HS.cream} opacity={0} /> : null}
      {/* COMPETENCE, then the razor strike, then it slides into the dark */}
      {pre > 0 ? <path d="M 500 470 L 580 470 L 760 1300 L 320 1300 Z" fill={HS.cream} opacity={pre} /> : null}
      <g transform={`translate(${-420 * out} ${70 * sink})`} opacity={(1 - out) * clamp01((t - 0.35) / 0.3) * (1 - 0.45 * sink)}>
        <g transform={`translate(0 868) scale(1 ${Math.max(0.02, Math.abs(turn))}) translate(0 -868)`}>
          <Type x={540} y={900} text="COMPETENCE" size={104} color={turn < 0 ? HS.brass : HS.cream} />
        </g>
        {sheen > 0 && sheen < 1 ? (
          <g>
            <clipPath id="e2-sheen">
              <rect x={150} y={790} width={780} height={130} />
            </clipPath>
            {(() => {
              const sx = lerp(80, 1000, quartInOut(sheen));
              return <path clipPath="url(#e2-sheen)" d={`M ${sx + 40} 780 L ${sx + 86} 780 L ${sx + 46} 930 L ${sx} 930 Z`} fill={HS.brass} opacity={0.55} />;
            })()}
          </g>
        ) : null}
        <path d={`M ${150} ${960} L ${150 + 780 * strike} ${960 - 150 * strike}`} stroke={HS.brass} strokeWidth={10} />
      </g>
      {/* AUDITION in the upper third, and the stage light switching on beneath it */}
      {cone ? (
        <g>
          <path d="M 500 470 L 580 470 L 760 1300 L 320 1300 Z" fill={HS.cream} opacity={0.12 + 0.015 * Math.sin(t * 50)} />
          <ellipse cx={540} cy={1300} rx={230} ry={34} fill={HS.cream} opacity={0.2} />
          <Fig a={PATRON} id="e2-pat5" x={540} y={1290} s={0.42} pose={breathe(patron, Math.round(t * 60), 60, 0.5, 0.3)} />
        </g>
      ) : null}
      <g opacity={clamp01(inn)} transform={`translate(540 420) scale(${0.9 + 0.1 * inn}) translate(-540 -420)`}>
        <Type x={540} y={420} text="AUDITION" size={120} color={HS.cream} />
      </g>
    </Canvas>
  );
};
