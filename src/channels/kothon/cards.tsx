/**
 * Kothon Files: small "Files" graphics drawn in code, same language as graphics.tsx (flat palette, no outlines, one lamp,
 * hard flat shadows, paper texture). Index cards, the 11-day calendar, the 1965 map, text on the passport page.
 */
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, Paper, Stamp, Typed, hardShadow, shake} from './look';
import {LampTable} from './graphics';

const ease = Easing.bezier(0.33, 0, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type CardLine = {
  t: string;
  /** frame the typing starts (default: right after the previous line) */
  at?: number;
  size?: number;
  color?: string;
  /** frame an oxblood pen stroke crosses the line out */
  strike?: number;
  /** draw a black redaction bar instead of text, `t` sets its length */
  redact?: boolean;
  font?: 'type' | 'stamp' | 'body';
  cps?: number;
  gap?: number;
};

export type CardProps = {
  lines: CardLine[];
  stamp?: {text: string; at: number; x?: number; y?: number; rotate?: number; size?: number};
  /** index card (cream, red rule), newspaper clipping, or airline ticket */
  kind?: 'card' | 'clipping' | 'ticket';
  w?: number;
  h?: number;
  tilt?: number;
  align?: 'left' | 'center';
};

const lineHeight = (l: CardLine) => (l.size ?? 64) * 1.25 + (l.gap ?? 10);

/** A single card under the lamp, typed line by line, optional stamp. */
export const IndexCard: React.FC<CardProps> = ({lines, stamp, kind = 'card', w = 1200, h = 640, tilt = -1.6, align = 'left'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: ease, ...clamp});
  const sh = stamp ? shake(frame, stamp.at, 7, 8) : {x: 0, y: 0};
  const total = lines.reduce((a, l) => a + lineHeight(l), 0);
  let y = (h - total) / 2 + (kind === 'card' ? 24 : 0);
  let next = 3;
  const bg = kind === 'clipping' ? C.newsprint : C.cream;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) scale(${1.0 + 0.07 * t}) rotate(${0.5 * t}deg)`}}>
        <LampTable pool={{x: 960, y: 540, r: 660}}>
          <div
            style={{
              position: 'absolute',
              left: 960 - w / 2,
              top: 540 - h / 2,
              width: w,
              height: h,
              background: bg,
              transform: `rotate(${tilt}deg)`,
              boxShadow: hardShadow(30, 36),
              overflow: 'hidden',
            }}
          >
            <Paper opacity={kind === 'clipping' ? 0.7 : 0.45} />
            {kind === 'card' ? <div style={{position: 'absolute', left: 0, right: 0, top: 86, height: 5, background: C.oxblood, opacity: 0.55}} /> : null}
            {kind === 'ticket' ? (
              <>
                <div style={{position: 'absolute', left: 0, top: 0, width: 70, height: '100%', background: C.oxblood, opacity: 0.85}} />
                <div style={{position: 'absolute', right: 230, top: 0, width: 0, height: '100%', borderLeft: `4px dashed ${C.camelShade}`}} />
              </>
            ) : null}
            {lines.map((l, i) => {
              const at = l.at ?? next;
              const cps = l.cps ?? (l.font === 'stamp' ? 1.6 : 3.4);
              next = at + Math.ceil(l.t.length / cps) + 3;
              const size = l.size ?? 64;
              const top = y;
              y += lineHeight(l);
              const pad = kind === 'ticket' ? 130 : 70;
              const fam = l.font === 'stamp' ? FONT.stamp : l.font === 'body' ? FONT.body : FONT.type;
              const strike = l.strike === undefined ? 0 : interpolate(frame, [l.strike, l.strike + 7], [0, 1], {easing: ease, ...clamp});
              const bar = l.redact ? interpolate(frame, [at, at + 8], [0, 1], {easing: ease, ...clamp}) : 0;
              const textW = l.t.length * size * 0.6;
              return (
                <div key={i} style={{position: 'absolute', left: pad, right: pad, top, height: size * 1.25, textAlign: align}}>
                  {l.redact ? (
                    <div style={{display: 'inline-block', width: textW * bar, height: size * 0.95, marginTop: size * 0.12, background: C.ink}} />
                  ) : l.font === 'stamp' ? (
                    <div
                      style={{
                        fontFamily: fam,
                        fontSize: size,
                        lineHeight: 1.2,
                        color: l.color ?? C.typeInk,
                        opacity: interpolate(frame, [at, at + 3], [0, 1], clamp),
                        transform: `scale(${interpolate(frame, [at, at + 4], [1.25, 1], clamp)})`,
                        transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
                        letterSpacing: 2,
                      }}
                    >
                      {l.t}
                    </div>
                  ) : (
                    <Typed
                      text={l.t}
                      start={at}
                      cps={cps}
                      style={{fontFamily: fam, fontSize: size, lineHeight: 1.25, color: l.color ?? C.typeInk, display: 'inline-block'}}
                    />
                  )}
                  {strike > 0 ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: align === 'center' ? `calc(50% - ${textW / 2 + 12}px)` : -12,
                        top: size * 0.58,
                        width: (textW + 24) * strike,
                        height: Math.max(5, size * 0.09),
                        background: C.oxblood,
                        transform: 'rotate(-2deg)',
                        opacity: 0.9,
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
            {stamp ? <Stamp text={stamp.text} at={stamp.at} x={stamp.x ?? w * 0.68} y={stamp.y ?? h * 0.7} rotate={stamp.rotate ?? -8} size={stamp.size ?? 96} /> : null}
          </div>
        </LampTable>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Eleven days crossed off, the twelfth circled. */
export const Calendar: React.FC<{days?: number; first?: number; every?: number}> = ({days = 11, first = 8, every = 6}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: ease, ...clamp});
  const W = 1240;
  const H = 640;
  const cell = 170;
  const ringAt = first + days * every + 4;
  const ring = interpolate(frame, [ringAt, ringAt + 10], [0, 1], {easing: ease, ...clamp});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.02 + 0.07 * t})`, transformOrigin: '62% 60%'}}>
        <LampTable pool={{x: 960, y: 540, r: 700}}>
          <div style={{position: 'absolute', left: 960 - W / 2, top: 540 - H / 2, width: W, height: H, background: C.cream, transform: 'rotate(1.2deg)', boxShadow: hardShadow(30, 36)}}>
            <Paper opacity={0.45} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: C.oxblood, opacity: 0.88}} />
            {Array.from({length: 12}).map((_, i) => {
              const col = i % 6;
              const row = Math.floor(i / 6);
              const x = 70 + col * (cell + 14);
              const yy = 150 + row * (cell + 30);
              const at = first + i * every;
              const k = interpolate(frame, [at, at + 4], [0, 1], {easing: ease, ...clamp});
              return (
                <div key={i} style={{position: 'absolute', left: x, top: yy, width: cell, height: cell, border: `4px solid ${C.camelShade}`, opacity: 0.95}}>
                  <div style={{position: 'absolute', left: 12, top: 4, fontFamily: FONT.type, fontSize: 40, color: C.typeInk, opacity: 0.75}}>{i + 1}</div>
                  {i < days && k > 0 ? (
                    <svg width={cell} height={cell} viewBox="0 0 100 100" style={{position: 'absolute', left: 0, top: 0}}>
                      <path d="M18 20 L84 84" stroke={C.oxblood} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, k * 2)} />
                      <path d="M82 18 L20 82" stroke={C.oxblood} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, k * 2 - 1)} />
                    </svg>
                  ) : null}
                  {i === days && ring > 0 ? (
                    <svg width={cell + 60} height={cell + 60} viewBox="0 0 100 100" style={{position: 'absolute', left: -30, top: -30, overflow: 'visible'}}>
                      <path
                        d="M50 6 C 80 5, 96 26, 94 52 C 92 80, 70 95, 46 94 C 20 92, 5 72, 7 47 C 9 22, 30 6, 58 8"
                        fill="none"
                        stroke={C.oxblood}
                        strokeWidth={4}
                        strokeLinecap="round"
                        pathLength={1}
                        strokeDasharray={1}
                        strokeDashoffset={1 - ring}
                      />
                    </svg>
                  ) : null}
                </div>
              );
            })}
          </div>
        </LampTable>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- 1965 map: Egypt, the Levant coast, Syria (no borders drawn, only the coast, the Nile and the cities) ----
const LON0 = 27.6;
const LAT0 = 34.3;
const PX_LON = 170;
const PX_LAT = 202;
const P = (lon: number, lat: number): [number, number] => [(lon - LON0) * PX_LON, (LAT0 - lat) * PX_LAT];
const path = (pts: [number, number][], close = true) => pts.map(([lo, la], i) => `${i ? 'L' : 'M'}${P(lo, la).join(' ')}`).join(' ') + (close ? ' Z' : '');
const COAST: [number, number][] = [
  [27.6, 31.2], [28.0, 31.05], [28.95, 30.83], [29.6, 31.0], [29.92, 31.2], [30.06, 31.32], [30.42, 31.46], [30.8, 31.52], [31.0, 31.6],
  [31.4, 31.55], [31.84, 31.52], [32.0, 31.35], [32.3, 31.27], [32.6, 31.1], [33.1, 31.15], [33.8, 31.13], [34.24, 31.31], [34.44, 31.52],
  [34.57, 31.67], [34.64, 31.8], [34.77, 32.08], [34.85, 32.33], [34.89, 32.5], [34.95, 32.83], [35.02, 32.82], [35.07, 32.93], [35.1, 33.09],
  [35.2, 33.27], [35.37, 33.56], [35.48, 33.9], [35.6, 34.1], [35.75, 34.3],
];
const SEA = path([[27.6, 34.4], ...COAST, [35.8, 34.4]]);
const SUEZ_GULF = path([[32.5, 29.98], [32.6, 29.95], [32.75, 29.6], [33.15, 28.9], [32.85, 28.9], [32.55, 29.6]]);
const AQABA = path([[34.93, 29.55], [35.0, 29.52], [34.85, 28.9], [34.62, 28.9]]);
const DEAD_SEA = path([[35.47, 31.77], [35.57, 31.75], [35.6, 31.4], [35.53, 31.07], [35.43, 31.1], [35.4, 31.5]]);
const GALILEE = path([[35.55, 32.9], [35.64, 32.88], [35.65, 32.76], [35.58, 32.7], [35.53, 32.8]]);
const NILE = [
  path([[31.25, 28.9], [31.22, 29.5], [31.23, 30.04], [31.13, 30.2]], false),
  path([[31.13, 30.2], [30.9, 30.6], [30.6, 31.0], [30.42, 31.45]], false),
  path([[31.13, 30.2], [31.3, 30.6], [31.5, 31.0], [31.82, 31.5]], false),
];
const CANAL = path([[32.3, 31.27], [32.33, 30.6], [32.55, 29.97]], false);

export type MapPin = {name: string; lon: number; lat: number; at: number; main?: boolean; dx?: number; dy?: number};

export const MapRoute: React.FC<{pins: MapPin[]; from?: [number, number]; routeAt?: number; caption?: string; captionAt?: number; title?: string}> = ({
  pins,
  from,
  routeAt = 10,
  caption,
  captionAt = 40,
  title,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: ease, ...clamp});
  const route = interpolate(frame, [routeAt, routeAt + 18], [0, 1], {easing: ease, ...clamp});
  const o = from ? P(from[0], from[1]) : null;
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.03 + 0.06 * t})`, transformOrigin: '60% 45%'}}>
        <Paper opacity={0.55} />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
          {/* graticule */}
          {[29, 30, 31, 32, 33, 34].map((la) => (
            <line key={`la${la}`} x1={0} x2={1920} y1={P(0, la)[1]} y2={P(0, la)[1]} stroke={C.camelShade} strokeWidth={1.5} opacity={0.35} />
          ))}
          {[28, 30, 32, 34, 36, 38].map((lo) => (
            <line key={`lo${lo}`} y1={0} y2={1080} x1={P(lo, 0)[0]} x2={P(lo, 0)[0]} stroke={C.camelShade} strokeWidth={1.5} opacity={0.35} />
          ))}
          <path d={SEA} fill={C.navy} transform="translate(10 12)" opacity={0.35} />
          <path d={SEA} fill={C.navy} />
          {[SUEZ_GULF, AQABA, DEAD_SEA, GALILEE].map((d, i) => (
            <path key={i} d={d} fill={C.navy} />
          ))}
          {NILE.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
          ))}
          <path d={CANAL} fill="none" stroke={C.navy} strokeWidth={3} strokeDasharray="10 6" />
          {o
            ? pins
                .filter((p) => !p.main)
                .map((p) => {
                  const q = P(p.lon, p.lat);
                  return (
                    <path
                      key={p.name}
                      d={`M${o[0]} ${o[1]} L${o[0] + (q[0] - o[0]) * route} ${o[1] + (q[1] - o[1]) * route}`}
                      stroke={C.oxblood}
                      strokeWidth={6}
                      strokeDasharray="18 12"
                      fill="none"
                      opacity={route > 0 ? 0.85 : 0}
                    />
                  );
                })
            : null}
        </svg>
        {pins.map((p) => {
          const [x, y] = P(p.lon, p.lat);
          const k = interpolate(frame, [p.at, p.at + 5], [0, 1], {easing: ease, ...clamp});
          const pulse = interpolate(frame, [p.at, p.at + 16], [0, 1], clamp);
          if (k <= 0) return null;
          const r = p.main ? 14 : 20;
          return (
            <div key={p.name} style={{position: 'absolute', left: x, top: y}}>
              {!p.main ? (
                <div style={{position: 'absolute', left: -r * (1 + 2 * pulse), top: -r * (1 + 2 * pulse), width: r * 2 * (1 + 2 * pulse), height: r * 2 * (1 + 2 * pulse), borderRadius: '50%', border: `4px solid ${C.oxblood}`, opacity: 1 - pulse}} />
              ) : null}
              <div style={{position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: '50%', background: p.main ? C.typeInk : C.oxblood, transform: `scale(${k})`, boxShadow: hardShadow(5, 6, 'rgba(2,2,22,0.5)')}} />
              <Typed
                text={p.name}
                start={p.at + 2}
                cps={3}
                style={{position: 'absolute', left: (p.dx ?? 30), top: (p.dy ?? -26), fontSize: p.main ? 34 : 44, color: p.main ? C.cream : C.typeInk, background: p.main ? 'transparent' : 'rgba(243,231,201,0.0)'}}
              />
            </div>
          );
        })}
        {title ? <Typed text={title} start={2} cps={4} style={{position: 'absolute', left: 90, top: 190, fontSize: 40, opacity: 0.8}} /> : null}
        {caption ? (
          <div style={{position: 'absolute', left: 90, top: 90, padding: '14px 26px', background: C.ink, boxShadow: hardShadow(10, 12, 'rgba(2,2,22,0.4)'), opacity: interpolate(frame, [captionAt, captionAt + 3], [0, 1], clamp)}}>
            <Typed text={caption} start={captionAt} cps={4} style={{fontSize: 50, color: C.cream, opacity: 1}} />
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Typed details on the blank right page of B6-02 (laid out in image space, see ImageShot children). */
export const PassportText: React.FC<{start?: number}> = ({start = 6}) => {
  const rows: [string, number, number?][] = [
    ['RÉPUBLIQUE FRANÇAISE', 18],
    ['PASSEPORT', 30, 8],
    ['Nom  RÉNAUD', 20, 14],
    ['Prénoms  PAUL', 20],
    ['Né le  14 MARS 1938', 20],
    ['à  MARSEILLE', 20],
    ['Profession', 20, 10],
    ['REPRÉSENTANT EN VINS', 20],
  ];
  let y = 0;
  let at = start;
  return (
    <div style={{position: 'absolute', left: '57.2%', top: '25%', width: '17%', transform: 'rotate(-1.2deg)', transformOrigin: '0 0'}}>
      {rows.map(([txt, size, gap], i) => {
        y += (gap ?? 4) + (i ? rows[i - 1][1] * 1.3 : 0);
        const el = (
          <Typed key={i} text={txt} start={at} cps={6} style={{position: 'absolute', left: 0, top: y, fontSize: size, color: '#2a2433', opacity: 0.78, mixBlendMode: 'multiply'}} />
        );
        at += Math.ceil(txt.length / 6) + 1;
        return el;
      })}
    </div>
  );
};
