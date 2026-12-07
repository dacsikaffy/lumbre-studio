/**
 * FILE 002 graphics drawn in code: the Middle East flight map (Cairo to the Gulf, coast and rivers only, no borders)
 * and the "007" painted on the stolen MiG's nose (B7-10, laid out in image space).
 */
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, Paper, Typed, hardShadow} from '../look';

const ease = Easing.bezier(0.33, 0, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---- projection: lon 30.3–48.3, lat 29.1–37.6 on 1920×1080 ----
const LON0 = 30.3;
const LAT0 = 37.6;
const PX_LON = 106.67;
const PX_LAT = 127.2;
type LL = [number, number];
const P = (lon: number, lat: number): [number, number] => [(lon - LON0) * PX_LON, (LAT0 - lat) * PX_LAT];
const path = (pts: LL[], close = true) => pts.map(([lo, la], i) => `${i ? 'L' : 'M'}${P(lo, la).join(' ')}`).join(' ') + (close ? ' Z' : '');

const SEA = path([
  [30.3, 31.38], [30.42, 31.46], [30.8, 31.52], [31.0, 31.6], [31.4, 31.55], [31.84, 31.52], [32.0, 31.35], [32.3, 31.27], [32.6, 31.1],
  [33.1, 31.15], [33.8, 31.13], [34.24, 31.31], [34.44, 31.52], [34.57, 31.67], [34.64, 31.8], [34.77, 32.08], [34.85, 32.33], [34.89, 32.5],
  [34.95, 32.83], [35.07, 32.93], [35.1, 33.09], [35.2, 33.27], [35.37, 33.56], [35.48, 33.9], [35.6, 34.1], [35.75, 34.3], [35.9, 35.0],
  [35.78, 35.52], [35.95, 35.9], [36.15, 36.4], [36.2, 36.62], [35.9, 36.85], [35.4, 36.6], [34.6, 36.8], [34.0, 36.25], [33.4, 36.15],
  [32.5, 36.1], [31.5, 36.6], [30.6, 36.8], [30.3, 36.7],
]);
const CYPRUS = path([[32.3, 34.95], [32.9, 34.65], [33.6, 34.85], [34.0, 35.0], [34.6, 35.68], [33.9, 35.4], [33.0, 35.35], [32.3, 35.1]]);
const SUEZ_GULF = path([[32.5, 29.98], [32.6, 29.95], [32.75, 29.6], [33.0, 29.1], [32.8, 29.1], [32.55, 29.6]]);
const AQABA = path([[34.93, 29.55], [35.0, 29.52], [34.9, 29.1], [34.7, 29.1]]);
const DEAD_SEA = path([[35.47, 31.77], [35.57, 31.75], [35.6, 31.4], [35.53, 31.07], [35.43, 31.1], [35.4, 31.5]]);
const GALILEE = path([[35.55, 32.9], [35.64, 32.88], [35.65, 32.76], [35.58, 32.7], [35.53, 32.8]]);
const GULF = path([[48.3, 29.1], [48.2, 29.1], [48.05, 29.35], [47.75, 29.38], [47.95, 29.55], [48.1, 29.95], [48.3, 29.98]]);
const RIVERS = [
  // Nile and delta
  path([[31.25, 29.1], [31.22, 29.5], [31.23, 30.04], [31.13, 30.2], [30.9, 30.6], [30.6, 31.0], [30.42, 31.45]], false),
  path([[31.13, 30.2], [31.3, 30.6], [31.5, 31.0], [31.82, 31.5]], false),
  // Euphrates
  path([[38.0, 37.0], [38.1, 36.6], [38.3, 36.2], [39.0, 35.95], [40.15, 35.33], [40.9, 34.45], [41.5, 34.4], [42.35, 34.13], [43.3, 33.42], [43.78, 33.35], [44.3, 32.5], [45.0, 31.9], [46.25, 31.05], [47.43, 31.0], [47.8, 30.5], [48.3, 30.05]], false),
  // Tigris
  path([[42.2, 37.4], [42.6, 36.9], [43.13, 36.34], [43.4, 35.9], [43.6, 35.5], [43.68, 34.6], [43.87, 34.2], [44.2, 33.7], [44.38, 33.32], [44.9, 33.1], [45.8, 32.5], [46.6, 32.1], [47.15, 31.84], [47.43, 31.0]], false),
];
const LANDS: [string, number, number, number?][] = [
  ['EGYPT', 31.0, 29.5],
  ['ISRAEL', 34.25, 30.75, 30],
  ['JORDAN', 36.6, 30.6],
  ['SYRIA', 37.6, 34.7],
  ['IRAQ', 42.4, 32.2],
  ['IRAN', 46.6, 34.6],
  ['TURKEY', 38.6, 37.35],
];

export type MapPin2 = {name: string; ll: LL; at: number; dx?: number; dy?: number; big?: boolean};
export type MapRoute2 = {pts: LL[]; at: number; dur: number; jet?: boolean; label?: string; labelLL?: LL};
export type FlightMapProps = {pins: MapPin2[]; routes?: MapRoute2[]; caption?: string; captionAt?: number; cam?: [LL, number, LL, number]};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Partial polyline (screen px) up to fraction `u` of its length, and the head position + heading. */
const partial = (pts: [number, number][], u: number) => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let left = total * u;
  const out: [number, number][] = [pts[0]];
  let head = pts[0];
  let ang = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]);
  for (let i = 0; i < seg.length; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (left >= seg[i]) {
      out.push(b);
      head = b;
      left -= seg[i];
      continue;
    }
    const t = seg[i] ? left / seg[i] : 0;
    head = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    out.push(head);
    break;
  }
  return {d: out.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' '), head, ang};
};

/** Smooth a route through its points (Catmull-Rom, 8 steps per span) so the flight reads as a curve. */
const smooth = (ll: LL[]): [number, number][] => {
  const p = ll.map(([a, b]) => P(a, b));
  if (p.length < 3) return p;
  const out: [number, number][] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)) as [number, number]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
};

export const FlightMap: React.FC<FlightMapProps> = ({pins, routes = [], caption, captionAt = 30, cam}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: ease, ...clamp});
  const [c0, s0, c1, s1] = cam ?? [[39.3, 33.35] as LL, 1.0, [39.3, 33.35] as LL, 1.06];
  const a = P(...c0);
  const b = P(...c1);
  const cx = lerp(a[0], b[0], t);
  const cy = lerp(a[1], b[1], t);
  const s = lerp(s0, s1, t);
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${s}) translate(${-cx}px, ${-cy}px)`}}>
        <div style={{position: 'absolute', left: -400, top: -300, width: 2720, height: 1680, background: C.cream}}>
          <Paper opacity={0.55} />
        </div>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {[30, 31, 32, 33, 34, 35, 36, 37].map((la) => (
            <line key={`la${la}`} x1={-400} x2={2320} y1={P(0, la)[1]} y2={P(0, la)[1]} stroke={C.camelShade} strokeWidth={1.5} opacity={0.3} />
          ))}
          {[30, 32, 34, 36, 38, 40, 42, 44, 46, 48].map((lo) => (
            <line key={`lo${lo}`} y1={-300} y2={1380} x1={P(lo, 0)[0]} x2={P(lo, 0)[0]} stroke={C.camelShade} strokeWidth={1.5} opacity={0.3} />
          ))}
          {LANDS.map(([n, lo, la, size]) => {
            const [x, y] = P(lo, la);
            return (
              <text key={n} x={x} y={y} fontFamily={FONT.stamp} fontSize={size ?? 54} letterSpacing={14} fill={C.camelShade} opacity={0.42} textAnchor="middle">
                {n}
              </text>
            );
          })}
          {[SEA, SUEZ_GULF, AQABA, DEAD_SEA, GALILEE, GULF].map((d, i) => (
            <g key={i}>
              {i < 1 ? <path d={d} fill={C.navy} opacity={0.3} transform="translate(10 12)" /> : null}
              <path d={d} fill={C.navy} />
            </g>
          ))}
          {/* Cyprus is land: cream on the sea, with the sea's hard shadow */}
          <path d={CYPRUS} fill="rgba(2,2,22,0.45)" transform="translate(6 7)" />
          <path d={CYPRUS} fill={C.cream} />
          {RIVERS.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {routes.map((r, i) => {
            const u = interpolate(frame, [r.at, r.at + r.dur], [0, 1], {easing: Easing.bezier(0.45, 0, 0.55, 1), ...clamp});
            if (u <= 0) return null;
            const {d, head, ang} = partial(smooth(r.pts), u);
            const deg = (ang * 180) / Math.PI;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke="rgba(2,2,22,0.35)" strokeWidth={7} strokeDasharray="18 12" transform="translate(5 6)" />
                <path d={d} fill="none" stroke={C.oxblood} strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" />
                {r.jet ? (
                  <g transform={`translate(${head[0]} ${head[1]}) rotate(${deg})`}>
                    <path d="M26 0 L-14 -20 L-6 0 L-14 20 Z" fill="rgba(2,2,22,0.4)" transform="translate(5 6)" />
                    <path d="M26 0 L-14 -20 L-6 0 L-14 20 Z" fill={C.ink} />
                  </g>
                ) : (
                  <circle cx={head[0]} cy={head[1]} r={u < 1 ? 9 : 0} fill={C.oxblood} />
                )}
              </g>
            );
          })}
        </svg>
        {routes.map((r, i) =>
          r.label && r.labelLL ? (
            <div key={`rl${i}`} style={{position: 'absolute', left: P(...r.labelLL)[0], top: P(...r.labelLL)[1], padding: '8px 18px', background: C.ink, boxShadow: hardShadow(8, 10, 'rgba(2,2,22,0.35)'), opacity: interpolate(frame, [r.at + r.dur * 0.6, r.at + r.dur * 0.6 + 3], [0, 1], clamp)}}>
              <Typed text={r.label} start={r.at + r.dur * 0.6} cps={4} style={{fontSize: 40, color: C.cream, opacity: 1}} />
            </div>
          ) : null,
        )}
        {pins.map((p) => {
          const [x, y] = P(...p.ll);
          const k = interpolate(frame, [p.at, p.at + 5], [0, 1], {easing: ease, ...clamp});
          const pulse = interpolate(frame, [p.at, p.at + 16], [0, 1], clamp);
          if (k <= 0) return null;
          const r = p.big ? 20 : 13;
          return (
            <div key={p.name} style={{position: 'absolute', left: x, top: y}}>
              <div style={{position: 'absolute', left: -r * (1 + 2 * pulse), top: -r * (1 + 2 * pulse), width: r * 2 * (1 + 2 * pulse), height: r * 2 * (1 + 2 * pulse), borderRadius: '50%', border: `4px solid ${C.oxblood}`, opacity: 1 - pulse}} />
              <div style={{position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: '50%', background: p.big ? C.oxblood : C.typeInk, transform: `scale(${k})`, boxShadow: hardShadow(5, 6, 'rgba(2,2,22,0.5)')}} />
              <Typed text={p.name} start={p.at + 2} cps={3} style={{position: 'absolute', left: p.dx ?? 30, top: p.dy ?? -26, fontSize: p.big ? 46 : 36, color: C.typeInk, whiteSpace: 'nowrap'}} />
            </div>
          );
        })}
      </AbsoluteFill>
      {caption ? (
        <div style={{position: 'absolute', left: 90, top: 90, padding: '14px 26px', background: C.ink, boxShadow: hardShadow(10, 12, 'rgba(2,2,22,0.4)'), opacity: interpolate(frame, [captionAt, captionAt + 3], [0, 1], clamp)}}>
          <Typed text={caption} start={captionAt} cps={4} style={{fontSize: 50, color: C.cream, opacity: 1}} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** "007" painted onto the blank white patch of B7-10 (image space). `start` < 0 shows it already painted. */
export const NoseNumber: React.FC<{start?: number}> = ({start = 10}) => {
  const frame = useCurrentFrame();
  const u = interpolate(frame, [start, start + 26], [0, 1], {easing: Easing.bezier(0.4, 0, 0.6, 1), ...clamp});
  return (
    <div style={{position: 'absolute', left: '39.6%', top: '52.6%', width: '15.2%', height: '14.4%', transform: 'rotate(-3deg)', overflow: 'hidden', clipPath: `inset(0 ${100 - u * 100}% 0 0)`}}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.stamp, fontSize: 150, letterSpacing: 6, color: '#121216', mixBlendMode: 'multiply', opacity: 0.92}}>
        007
      </div>
    </div>
  );
};
