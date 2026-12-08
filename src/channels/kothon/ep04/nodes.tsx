/**
 * FILE 004 · code-drawn comic panels: case files, clippings, lists, letters, parcels, the South America route,
 * the travel guide with Malkin's pencil sketches, a grave marker. Each fills its panel (w × h board px) and is
 * driven by video time `t`: lines type on, markers highlight, stamps slam, numbers count, routes draw.
 * Specs are plain data (script.ts), so the mix script can read the same timings.
 */
import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import {loadFont as loadComicNeue} from '@remotion/google-fonts/ComicNeue';
import {C, FONT, Paper} from '../look';

const HAND = loadComicNeue('normal', {weights: ['700']}).fontFamily;
const cl = (v: number) => Math.min(1, Math.max(0, v));
const eo = Easing.out(Easing.cubic);
const rnd = (i: number, salt = 0) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type DocLine = {text: string; t: number; big?: boolean; hl?: number; bar?: boolean; strike?: number};
export type DocStamp = {text: string; t: number; at?: [number, number]; rot?: number; size?: number; color?: string};
export type NodeSpec =
  | {
      k: 'doc';
      style: 'file' | 'paper' | 'card' | 'clip' | 'list' | 'note';
      head?: string;
      title?: string;
      sub?: string;
      lines?: DocLine[];
      stamps?: DocStamp[];
      photo?: {src: string; c: [number, number]; z: number};
      counter?: {from: number; to: number; t0: number; t1: number};
      bars?: number;
      tilt?: number;
      t0?: number;
    }
  | {k: 'number'; value: number; t: number; label: string; tags: {text: string; t: number}[]}
  | {k: 'map'; pins: {name: string; sub: string; lon: number; lat: number; t: number}[]; title?: string}
  | {k: 'parcels'; times: [number, number]; to: string[]; marks: [string, string]}
  | {k: 'letters'; times: number[]; to: string[]; from: string}
  | {k: 'guide'; sketches: string[]; pencil?: {text: string; t: number}; t0: number}
  | {k: 'grave'; name: string; sub?: string; t: number};

// ---------- shared pieces ----------

/** the desk a document lies on: dark wood under a warm lamp pool */
const Desk: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(ellipse 60% 70% at ${48 + Math.sin(t * 0.3) * 2}% 42%, rgba(255,200,130,0.3), rgba(255,200,130,0) 75%),
        repeating-linear-gradient(${92 + (w % 7)}deg, #2a1c14 0px, #33231a ${h * 0.06}px, #251810 ${h * 0.13}px, #2e2017 ${h * 0.19}px)`,
    }}
  />
);

/** typewriter reveal: characters appear from t at cps */
const typed = (s: string, t: number, at: number, cps = 26) => {
  const n = Math.floor(cl((t - at) * cps / Math.max(1, s.length)) * s.length);
  return (
    <>
      {s.slice(0, n)}
      <span style={{opacity: 0}}>{s.slice(n) || ' '}</span>
    </>
  );
};

const StampMark: React.FC<{s: DocStamp; t: number; u: number}> = ({s, t, u}) => {
  const d = t - s.t;
  if (d < -0.1) return null;
  const k = d < 0 ? 1.8 - ((d + 0.1) / 0.1) * 0.8 : d < 0.07 ? 1 - 0.05 * Math.sin((d / 0.07) * Math.PI) : 1;
  const col = s.color ?? '#b81d16';
  const size = (s.size ?? 1) * u * 90;
  const [x, y] = s.at ?? [0.5, 0.5];
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        transform: `translate(-50%, -50%) rotate(${s.rot ?? -12}deg) scale(${k})`,
        opacity: cl((d + 0.1) / 0.08) * 0.92,
        color: col,
        border: `${size * 0.09}px solid ${col}`,
        padding: `${size * 0.04}px ${size * 0.22}px 0`,
        fontFamily: FONT.stamp,
        fontSize: size,
        letterSpacing: size * 0.06,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        mixBlendMode: 'multiply',
        WebkitMaskImage: `url(${staticFile('kothon/tex/stamp-mask.png')})`,
        WebkitMaskSize: '100% 100%',
      }}
    >
      {s.text}
    </div>
  );
};

/** grey bars standing in for body text (nothing legible that wasn't in the story) */
const Bars: React.FC<{n: number; u: number; seed?: number; color?: string; t?: number; at?: number}> = ({n, u, seed = 1, color = 'rgba(29,27,36,0.55)', t, at}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: u * 13, marginTop: u * 16}}>
    {Array.from({length: n}, (_, i) => {
      const full = 0.55 + rnd(i, seed) * 0.42;
      const k = t !== undefined && at !== undefined ? cl((t - at - i * 0.06) / 0.25) : 1;
      return <div key={i} style={{height: u * 11, width: `${full * 100 * k}%`, background: color, borderRadius: u * 2}} />;
    })}
  </div>
);

/** a print, paper-clipped, aged */
const Photo: React.FC<{p: {src: string; c: [number, number]; z: number}; w: number; h: number; u: number}> = ({p, w, h, u}) => (
  <div style={{position: 'relative', width: w, height: h, background: '#efe9dc', padding: u * 10, boxShadow: `${u * 6}px ${u * 8}px 0 rgba(2,2,22,0.45)`, transform: 'rotate(3deg)'}}>
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundImage: `url(${staticFile(p.src)})`,
        backgroundSize: `${p.z * 100}% auto`,
        backgroundPosition: `${p.c[0] * 100}% ${p.c[1] * 100}%`,
        filter: 'grayscale(1) sepia(0.35) contrast(1.15)',
      }}
    />
    <div style={{position: 'absolute', top: -u * 30, left: u * 26, width: u * 24, height: u * 80, border: `${u * 5}px solid #9aa3ad`, borderRadius: u * 14}} />
  </div>
);

// ---------- documents ----------

const Doc: React.FC<{s: Extract<NodeSpec, {k: 'doc'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const clip = s.style === 'clip';
  const card = s.style === 'card' || s.style === 'note';
  // sheet proportions: clippings and cards are landscape, files and lists portrait-ish, fitted to the panel
  const ar = clip ? 1.25 : card ? 1.6 : 0.82;
  const sh = Math.min(h * 0.9, (w * 0.86) / ar);
  const sw = sh * ar;
  const u = sh / 1000;
  const drop = s.t0 !== undefined ? eo(cl((t - s.t0) / 0.5)) : 1;
  const bg = clip ? C.newsprint : s.style === 'file' ? '#f4ecd8' : s.style === 'card' ? '#f6f0de' : '#f1e9d2';
  const tilt = (s.tilt ?? -2) + (1 - drop) * 6;
  const lines = s.lines ?? [];
  return (
    <>
      <Desk w={w} h={h} t={t} />
      {s.style === 'file' && (
        <div style={{position: 'absolute', left: (w - sw) / 2 - u * 40, top: (h - sh) / 2 + u * 30, width: sw + u * 60, height: sh, background: C.camel, transform: `rotate(${tilt + 3}deg)`, boxShadow: `${u * 18}px ${u * 22}px 0 rgba(0,0,0,0.45)`}}>
          <Paper opacity={0.8} />
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: (w - sw) / 2,
          top: (h - sh) / 2 - (1 - drop) * u * 120,
          width: sw,
          height: sh,
          background: bg,
          transform: `rotate(${tilt}deg)`,
          boxShadow: `${u * 16}px ${u * 20}px 0 rgba(2,2,22,0.55)`,
          overflow: 'hidden',
          padding: `${u * 60}px ${u * 70}px`,
          boxSizing: 'border-box',
          fontFamily: FONT.type,
          color: C.typeInk,
        }}
      >
        <Paper opacity={0.7} />
        {s.style === 'card' && (
          <>
            {Array.from({length: 9}, (_, i) => (
              <div key={i} style={{position: 'absolute', left: 0, right: 0, top: u * (190 + i * 92), height: u * 3, background: 'rgba(80,120,190,0.35)'}} />
            ))}
            <div style={{position: 'absolute', left: 0, right: 0, top: u * 150, height: u * 4, background: 'rgba(190,40,40,0.55)'}} />
          </>
        )}
        <div style={{position: 'relative'}}>
          {clip ? (
            <>
              <div style={{borderTop: `${u * 6}px solid ${C.typeInk}`, borderBottom: `${u * 2}px solid ${C.typeInk}`, padding: `${u * 6}px 0`, textAlign: 'center', fontFamily: FONT.masthead, fontSize: u * 60, letterSpacing: u * 4}}>{s.head}</div>
              <div style={{marginTop: u * 30, fontFamily: FONT.stamp, fontSize: u * 128, lineHeight: 1.0, textTransform: 'uppercase', textAlign: 'center'}}>{s.title ? typed(s.title, t, s.t0 ?? 0, 40) : null}</div>
              {s.sub && <div style={{marginTop: u * 20, fontFamily: FONT.body, fontStyle: 'italic', fontSize: u * 50, textAlign: 'center'}}>{typed(s.sub, t, (s.t0 ?? 0) + 0.5, 34)}</div>}
              <div style={{display: 'flex', gap: u * 36, marginTop: u * 20}}>
                {s.photo ? (
                  <div style={{flex: '0 0 38%', height: u * 330, marginTop: u * 20, backgroundImage: `url(${staticFile(s.photo.src)})`, backgroundSize: `${s.photo.z * 100}% auto`, backgroundPosition: `${s.photo.c[0] * 100}% ${s.photo.c[1] * 100}%`, filter: 'grayscale(1) contrast(1.3) brightness(1.05)'}} />
                ) : null}
                {[0, 1].slice(0, s.photo ? 1 : 2).map((c) => (
                  <div key={c} style={{flex: 1}}>
                    <Bars n={9} u={u} seed={c + 3} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              {s.head && <div style={{fontSize: u * 40, letterSpacing: u * 3, opacity: 0.75, borderBottom: `${u * 3}px solid rgba(29,27,36,0.5)`, paddingBottom: u * 10, marginBottom: u * 26}}>{s.head}</div>}
              {s.title && <div style={{fontFamily: FONT.stamp, fontSize: u * (card ? 100 : 116), letterSpacing: u * 3, lineHeight: 1.05}}>{typed(s.title, t, s.t0 ?? 0, 30)}</div>}
              {s.photo && (
                <div style={{position: 'absolute', right: -u * 10, top: u * 80}}>
                  <Photo p={s.photo} w={u * 270} h={u * 330} u={u} />
                </div>
              )}
              {s.counter && (
                <div style={{fontFamily: FONT.stamp, fontSize: u * 150, color: C.oxblood, marginTop: u * 10, lineHeight: 1}}>
                  {Math.round(s.counter.from + (s.counter.to - s.counter.from) * Easing.inOut(Easing.quad)(cl((t - s.counter.t0) / (s.counter.t1 - s.counter.t0))))}
                </div>
              )}
              <div style={{marginTop: u * 24, width: s.photo ? '66%' : '100%'}}>
                {lines.map((l, i) => {
                  const hl = l.hl !== undefined ? eo(cl((t - l.hl) / 0.35)) : 0;
                  const st = l.strike !== undefined ? eo(cl((t - l.strike) / 0.3)) : 0;
                  const size = u * (l.big ? 80 : s.style === 'list' ? 64 : 58);
                  return (
                    <div key={i} style={{position: 'relative', fontSize: size, lineHeight: 1.35, marginBottom: u * (s.style === 'list' ? 14 : 8)}}>
                      {hl > 0 && <div style={{position: 'absolute', left: -u * 12, top: size * 0.18, height: size * 1.05, width: `calc(${hl * 100}% + ${u * 24}px)`, background: 'rgba(214,60,40,0.42)', transform: 'skewX(-8deg)', borderRadius: u * 6}} />}
                      {l.bar ? (
                        <div style={{height: size * 0.85, marginTop: size * 0.25, width: `${50 + rnd(i, 9) * 40}%`, background: C.typeInk, opacity: t >= l.t ? 0.92 : 0}} />
                      ) : (
                        <span style={{position: 'relative'}}>{typed(l.text, t, l.t)}</span>
                      )}
                      {st > 0 && <div style={{position: 'absolute', left: -u * 8, top: '55%', height: u * 8, width: `${st * 100}%`, background: C.typeInk}} />}
                    </div>
                  );
                })}
              </div>
              {s.bars ? <Bars n={s.bars} u={u} seed={7} /> : null}
            </>
          )}
        </div>
        {(s.stamps ?? []).map((st, i) => (
          <StampMark key={i} s={st} t={t} u={u * 1.6} />
        ))}
      </div>
    </>
  );
};

// ---------- 128,000 ----------

const NumberNode: React.FC<{s: Extract<NodeSpec, {k: 'number'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = h / 1000;
  const k = Easing.out(Easing.quad)(cl((t - s.t) / 1.6));
  const v = Math.round(s.value * k);
  return (
    <div style={{position: 'absolute', inset: 0, background: C.cream, overflow: 'hidden'}}>
      <Paper opacity={0.7} />
      {/* rows of small marks behind the number: a crowd counted */}
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, opacity: 0.22}}>
        {Array.from({length: 900}, (_, i) => {
          const cols = 60;
          const x = ((i % cols) + 0.5) * (w / cols);
          const y = (Math.floor(i / cols) + 0.5) * (h / 15);
          const on = i / 900 < k;
          return on ? <line key={i} x1={x} y1={y - u * 18} x2={x} y2={y + u * 18} stroke={C.typeInk} strokeWidth={u * 5} /> : null;
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '42%',
          transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * k})`,
          fontFamily: FONT.stamp,
          fontSize: u * 430,
          lineHeight: 1,
          color: C.oxblood,
          WebkitTextStroke: `${u * 14}px ${C.ink}`,
          paintOrder: 'stroke fill',
          textShadow: `${u * 18}px ${u * 18}px 0 ${C.ink}`,
          letterSpacing: u * 8,
          whiteSpace: 'nowrap',
        }}
      >
        {v.toLocaleString('en-US')}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: '70%', textAlign: 'center', fontFamily: FONT.type, fontSize: u * 64, color: C.typeInk, letterSpacing: u * 4}}>{typed(s.label, t, s.t + 0.8)}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: '82%', display: 'flex', justifyContent: 'center', gap: u * 40}}>
        {s.tags.map((g, i) => {
          const d = t - g.t;
          const sc = d < 0 ? 0 : d < 0.12 ? 1.6 - (d / 0.12) * 0.6 : 1;
          return (
            <div key={i} style={{fontFamily: FONT.stamp, fontSize: u * 74, color: C.cream, background: C.ink, padding: `${u * 6}px ${u * 26}px 0`, transform: `rotate(${(i % 2 ? 3 : -3)}deg) scale(${sc})`, opacity: d < 0 ? 0 : 1, boxShadow: `${u * 8}px ${u * 8}px 0 ${C.oxblood}`}}>
              {g.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- the route: Argentina → Paraguay → Brazil ----------

const SA: [number, number][] = [
  [-77.3, 8.6], [-75.5, 10.4], [-71.6, 12.4], [-71.2, 11.0], [-68.0, 10.6], [-64.0, 10.7], [-61.0, 10.4], [-60.0, 8.5], [-57.0, 6.0], [-54.0, 5.8],
  [-51.5, 4.2], [-50.0, 1.8], [-49.0, -0.6], [-44.5, -2.5], [-41.0, -2.9], [-38.5, -3.7], [-35.2, -5.5], [-34.8, -7.5], [-35.5, -9.8], [-37.0, -11.5],
  [-38.5, -13.0], [-39.0, -15.5], [-39.7, -19.5], [-41.0, -22.0], [-43.2, -23.0], [-46.3, -24.0], [-48.5, -26.0], [-48.8, -28.5], [-50.5, -31.0], [-52.5, -33.5],
  [-54.0, -34.8], [-56.0, -34.9], [-57.6, -34.3], [-58.5, -34.3], [-57.3, -35.8], [-56.7, -36.5], [-57.6, -38.2], [-62.3, -38.8], [-62.1, -40.6], [-65.0, -41.0],
  [-64.5, -42.5], [-65.0, -45.0], [-67.5, -46.5], [-65.8, -47.8], [-68.3, -50.2], [-69.0, -51.6], [-68.4, -53.0], [-66.5, -55.0], [-68.5, -55.6], [-71.0, -54.2],
  [-74.5, -52.0], [-75.5, -48.0], [-74.0, -45.0], [-73.5, -42.0], [-73.6, -38.0], [-72.5, -35.5], [-71.6, -33.0], [-71.5, -30.0], [-70.4, -23.6], [-70.3, -18.5],
  [-71.5, -17.2], [-76.2, -13.5], [-77.2, -12.0], [-79.0, -8.0], [-81.2, -5.5], [-80.3, -3.4], [-80.9, -1.0], [-80.0, 1.0], [-78.9, 1.6], [-77.6, 4.0], [-77.4, 6.6],
];

const MapNode: React.FC<{s: Extract<NodeSpec, {k: 'map'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = h / 1000;
  // fit lon -84..-30, lat -42..6 (the southern tip runs off the bottom, like a cropped wall map)
  const L0 = -86, L1 = -28, A0 = -44, A1 = 8;
  const sc = Math.max(w / (L1 - L0), h / (A1 - A0));
  const ox = (w - (L1 - L0) * sc) / 2;
  const oy = (h - (A1 - A0) * sc) / 2;
  const P = (lon: number, lat: number): [number, number] => [ox + (lon - L0) * sc, oy + (A1 - lat) * sc];
  const land = 'M' + SA.map(([a, b]) => P(a, b).map((v) => v.toFixed(1)).join(',')).join(' L') + ' Z';
  const pts = s.pins.map((p) => P(p.lon, p.lat));
  return (
    <div style={{position: 'absolute', inset: 0, background: '#cdd6d3', overflow: 'hidden'}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="seaHatch" width={u * 22} height={u * 22} patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1={0} y1={0} x2={0} y2={u * 22} stroke={C.navy} strokeWidth={u * 3} opacity={0.25} />
          </pattern>
        </defs>
        <rect width={w} height={h} fill={C.navy} opacity={0.82} />
        <rect width={w} height={h} fill="url(#seaHatch)" />
        {Array.from({length: 14}, (_, i) => {
          const lon = -85 + i * 5;
          const [x] = P(lon, 0);
          return <line key={'g' + i} x1={x} x2={x} y1={0} y2={h} stroke={C.cream} strokeWidth={u * 2} opacity={0.12} />;
        })}
        {Array.from({length: 12}, (_, i) => {
          const lat = 5 - i * 5;
          const [, y] = P(0, lat);
          return <line key={'a' + i} y1={y} y2={y} x1={0} x2={w} stroke={C.cream} strokeWidth={u * 2} opacity={0.12} />;
        })}
        <path d={land} fill={C.ink} transform={`translate(${u * 16} ${u * 18})`} opacity={0.6} />
        <path d={land} fill={C.camel} stroke={C.ink} strokeWidth={u * 7} strokeLinejoin="round" />
        {/* the route, drawn on leg by leg */}
        {pts.slice(1).map((q, i) => {
          const p = pts[i];
          const k = Easing.inOut(Easing.cubic)(cl((t - s.pins[i + 1].t + 0.2) / 0.8));
          if (k <= 0) return null;
          const mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.25;
          const my = (p[1] + q[1]) / 2 - (q[0] - p[0]) * 0.25;
          const len = Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.2;
          return (
            <path
              key={i}
              d={`M${p[0]},${p[1]} Q${mx},${my} ${q[0]},${q[1]}`}
              fill="none"
              stroke={C.oxblood}
              strokeWidth={u * 12}
              strokeLinecap="round"
              strokeDasharray={`${len * k} ${len}`}
            />
          );
        })}
      </svg>
      {s.pins.map((p, i) => {
        const [x, y] = pts[i];
        const d = t - p.t;
        if (d < 0) return null;
        const k = Easing.out(Easing.back(2))(cl(d / 0.3));
        const ring = cl(d / 0.7);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y}}>
            <div style={{position: 'absolute', left: -u * 60 * ring, top: -u * 60 * ring, width: u * 120 * ring, height: u * 120 * ring, borderRadius: '50%', border: `${u * 6}px solid ${C.oxblood}`, opacity: 1 - ring}} />
            <div style={{position: 'absolute', left: -u * 22, top: -u * 22, width: u * 44, height: u * 44, borderRadius: '50%', background: C.oxblood, border: `${u * 7}px solid ${C.ink}`, transform: `scale(${k})`}} />
            <div style={{position: 'absolute', left: u * 40, top: -u * 52, background: C.cream, border: `${u * 6}px solid ${C.ink}`, boxShadow: `${u * 8}px ${u * 8}px 0 ${C.ink}`, padding: `${u * 8}px ${u * 20}px ${u * 4}px`, whiteSpace: 'nowrap', transform: `scale(${k})`, transformOrigin: '0 50%'}}>
              <div style={{fontFamily: FONT.stamp, fontSize: u * 58, color: C.typeInk, lineHeight: 1.05}}>{p.name}</div>
              <div style={{fontFamily: FONT.type, fontSize: u * 40, color: C.oxblood}}>{typed(p.sub, t, p.t + 0.25)}</div>
            </div>
          </div>
        );
      })}
      {s.title && (
        <div style={{position: 'absolute', left: u * 40, top: u * 40, background: C.ink, color: C.cream, fontFamily: FONT.type, fontSize: u * 52, padding: `${u * 10}px ${u * 26}px`}}>{s.title}</div>
      )}
    </div>
  );
};

// ---------- parcels addressed to "Georg Fischer" ----------

const Parcel: React.FC<{u: number; to: string[]; mark: string; t: number; at: number; x: number; y: number; rot: number}> = ({u, to, mark, t, at, x, y, rot}) => {
  const k = eo(cl((t - at) / 0.45));
  if (k <= 0) return null;
  const W = u * 760;
  const H = u * 520;
  return (
    <div style={{position: 'absolute', left: x, top: y - (1 - k) * u * 260, width: W, height: H, transform: `translate(-50%, -50%) rotate(${rot + (1 - k) * 8}deg)`, opacity: cl(k * 2), background: '#b48a5a', boxShadow: `${u * 18}px ${u * 22}px 0 rgba(2,2,22,0.6)`, overflow: 'hidden'}}>
      <Paper opacity={0.9} />
      {/* string */}
      <div style={{position: 'absolute', left: '58%', top: 0, bottom: 0, width: u * 9, background: '#e8dcc0', boxShadow: `${u * 2}px 0 0 rgba(0,0,0,0.25)`}} />
      <div style={{position: 'absolute', top: '46%', left: 0, right: 0, height: u * 9, background: '#e8dcc0', boxShadow: `0 ${u * 2}px 0 rgba(0,0,0,0.25)`}} />
      {/* label */}
      <div style={{position: 'absolute', left: u * 50, top: u * 70, width: u * 330, padding: `${u * 20}px ${u * 22}px`, background: '#f3ecd9', fontFamily: FONT.type, fontSize: u * 36, lineHeight: 1.3, color: C.typeInk, transform: 'rotate(-2deg)'}}>
        {to.map((l, i) => (
          <div key={i} style={{fontSize: i === 0 ? u * 40 : u * 34}}>
            {typed(l, t, at + 0.35 + i * 0.25, 30)}
          </div>
        ))}
      </div>
      {/* postage + postmark */}
      <div style={{position: 'absolute', right: u * 50, top: u * 40, width: u * 120, height: u * 140, background: '#c9563f', border: `${u * 8}px dotted #f3ecd9`}} />
      <div style={{position: 'absolute', right: u * 110, top: u * 110, width: u * 170, height: u * 170, borderRadius: '50%', border: `${u * 6}px solid rgba(20,20,40,0.7)`, fontFamily: FONT.stamp, fontSize: u * 50, color: 'rgba(20,20,40,0.75)', textAlign: 'center', lineHeight: `${u * 160}px`, transform: 'rotate(-14deg)'}}>
        {mark}
      </div>
    </div>
  );
};

const ParcelsNode: React.FC<{s: Extract<NodeSpec, {k: 'parcels'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(h / 1000, w / 1400);
  return (
    <>
      <Desk w={w} h={h} t={t} />
      <Parcel u={u} to={s.to} mark={s.marks[0]} t={t} at={s.times[0]} x={w * 0.38} y={h * 0.44} rot={-6} />
      <Parcel u={u} to={s.to} mark={s.marks[1]} t={t} at={s.times[1]} x={w * 0.63} y={h * 0.6} rot={7} />
    </>
  );
};

// ---------- airmail letters ----------

const LettersNode: React.FC<{s: Extract<NodeSpec, {k: 'letters'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(h / 1000, w / 1400);
  return (
    <>
      <Desk w={w} h={h} t={t} />
      {s.times.map((at, i) => {
        const k = eo(cl((t - at) / 0.4));
        if (k <= 0) return null;
        const x = w * (0.32 + i * 0.12) + rnd(i, 4) * u * 40;
        const y = h * (0.36 + i * 0.1);
        const W = u * 820;
        const H = u * 470;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y - (1 - k) * u * 200, width: W, height: H, transform: `translate(-50%, -50%) rotate(${(rnd(i, 2) - 0.5) * 16 + (1 - k) * 10}deg)`, opacity: cl(k * 2), background: '#f6f1e6', boxShadow: `${u * 14}px ${u * 18}px 0 rgba(2,2,22,0.55)`, overflow: 'hidden'}}>
            {/* airmail chevrons */}
            <div style={{position: 'absolute', inset: 0, border: `${u * 26}px solid transparent`, borderImage: `repeating-linear-gradient(45deg, #b8322a 0 ${u * 26}px, #f6f1e6 ${u * 26}px ${u * 40}px, #24407a ${u * 40}px ${u * 66}px, #f6f1e6 ${u * 66}px ${u * 80}px) ${Math.round(u * 26)}`}} />
            <Paper opacity={0.5} />
            <div style={{position: 'absolute', left: u * 70, top: u * 60, fontFamily: FONT.stamp, fontSize: u * 40, color: '#24407a', letterSpacing: u * 3}}>PAR AVION</div>
            <div style={{position: 'absolute', right: u * 70, top: u * 54, width: u * 100, height: u * 120, background: '#3d6b4f', border: `${u * 7}px dotted #f6f1e6`}} />
            <div style={{position: 'absolute', left: u * 300, top: u * 200, fontFamily: HAND, fontSize: u * 46, color: '#1d2f5c', lineHeight: 1.25, transform: 'rotate(-3deg)'}}>
              {s.to.map((l, j) => (
                <div key={j}>{l}</div>
              ))}
            </div>
            <div style={{position: 'absolute', left: u * 70, bottom: u * 54, fontFamily: HAND, fontSize: u * 32, color: '#1d2f5c', opacity: 0.8}}>{s.from}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- the travel guide with pencil sketches in the margins ----------

const GuideNode: React.FC<{s: Extract<NodeSpec, {k: 'guide'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const bh = Math.min(h * 0.86, w * 0.9 / 1.45);
  const bw = bh * 1.45;
  const u = bh / 1000;
  const pw = bw / 2;
  return (
    <>
      <Desk w={w} h={h} t={t} />
      <div style={{position: 'absolute', left: (w - bw) / 2, top: (h - bh) / 2, width: bw, height: bh, transform: 'rotate(-3deg)', boxShadow: `${u * 20}px ${u * 26}px 0 rgba(2,2,22,0.55)`}}>
        {[0, 1].map((side) => (
          <div key={side} style={{position: 'absolute', left: side * pw, top: 0, width: pw, height: bh, background: '#efe5c8', overflow: 'hidden', padding: `${u * 70}px ${u * 60}px`, boxSizing: 'border-box'}}>
            <Paper opacity={0.8} />
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${side ? 90 : 270}deg, rgba(60,40,20,0.35) 0%, rgba(60,40,20,0) 14%)`}} />
            <div style={{position: 'relative', fontFamily: FONT.body, fontSize: u * 34, color: C.typeInk, opacity: 0.85, letterSpacing: u * 2}}>{side ? 'BUENOS AIRES' : 'ARGENTINA'}</div>
            <div style={{position: 'relative', width: side ? '100%' : '55%'}}>
              <Bars n={side ? 14 : 16} u={u * 0.9} seed={side + 11} color="rgba(29,27,36,0.4)" />
            </div>
          </div>
        ))}
        {/* sketches in the margins */}
        {s.sketches.map((src, i) => {
          const k = cl((t - s.t0 - i * 0.6) / 0.6);
          const pos = i === 0 ? {left: pw * 0.6, top: bh * 0.12, width: pw * 0.36, height: bh * 0.5} : {left: pw * 1.08, top: bh * 0.58, width: pw * 0.42, height: bh * 0.34};
          return (
            <div key={i} style={{position: 'absolute', ...pos, overflow: 'hidden', mixBlendMode: 'multiply', opacity: 0.4 + 0.6 * k, WebkitMaskImage: `linear-gradient(180deg, #000 ${k * 100}%, rgba(0,0,0,0) ${k * 100 + 8}%)`}}>
              <Img src={staticFile(src)} style={{position: 'absolute', height: '100%', left: '50%', transform: 'translateX(-50%)', filter: 'grayscale(1) contrast(1.4) brightness(1.05)'}} />
            </div>
          );
        })}
        {s.pencil && (
          <div style={{position: 'absolute', left: pw * 0.08, top: bh * 0.7, width: pw * 0.9, fontFamily: HAND, fontSize: u * 66, color: 'rgba(60,62,80,0.88)', transform: 'rotate(-5deg)', whiteSpace: 'nowrap'}}>
            {typed(s.pencil.text, t, s.pencil.t, 14)}
            <div style={{height: u * 6, marginTop: u * 4, width: `${cl((t - s.pencil.t - 1.3) / 0.4) * 92}%`, background: 'rgba(60,62,80,0.7)', borderRadius: u * 3}} />
          </div>
        )}
      </div>
    </>
  );
};

// ---------- the false name on a grave marker ----------

const GraveNode: React.FC<{s: Extract<NodeSpec, {k: 'grave'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = h / 1000;
  const sw = Math.min(w * 0.7, u * 1100);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #9fb0a8 0%, #c8c39f 55%, #6f7d4a 56%, #4e5c33 100%)', overflow: 'hidden'}}>
      {/* trees */}
      {Array.from({length: 6}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: `${i * 18 - 4}%`, top: '18%', width: u * 260, height: u * 400, borderRadius: '50%', background: '#5d6d45', border: `${u * 7}px solid ${C.ink}`, opacity: 0.85}} />
      ))}
      <div style={{position: 'absolute', left: (w - sw) / 2, top: h * 0.2, width: sw, height: h * 0.62, background: 'linear-gradient(160deg, #b9b6ad, #8f8c84)', border: `${u * 9}px solid ${C.ink}`, borderRadius: `${sw * 0.12}px ${sw * 0.12}px 0 0`, boxShadow: `${u * 22}px ${u * 18}px 0 rgba(2,2,22,0.5)`}}>
        <Paper opacity={0.6} />
        <div style={{position: 'absolute', left: 0, right: 0, top: '24%', textAlign: 'center', fontFamily: FONT.stamp, fontSize: u * 100, letterSpacing: u * 6, color: '#3e3b37', textShadow: `${u * 3}px ${u * 3}px 0 rgba(255,255,255,0.35), ${-u * 2}px ${-u * 2}px 0 rgba(0,0,0,0.35)`}}>
          {typed(s.name, t, s.t, 16)}
        </div>
        {s.sub && <div style={{position: 'absolute', left: 0, right: 0, top: '52%', textAlign: 'center', fontFamily: FONT.type, fontSize: u * 56, color: '#3e3b37'}}>{typed(s.sub, t, s.t + 1.0, 14)}</div>}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.8, height: h * 0.2, background: '#4a5730', borderTop: `${u * 8}px solid ${C.ink}`}} />
    </div>
  );
};

// ---------- registry ----------

export const NodeView: React.FC<{s: NodeSpec; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  switch (s.k) {
    case 'doc':
      return <Doc s={s} t={t} w={w} h={h} />;
    case 'number':
      return <NumberNode s={s} t={t} w={w} h={h} />;
    case 'map':
      return <MapNode s={s} t={t} w={w} h={h} />;
    case 'parcels':
      return <ParcelsNode s={s} t={t} w={w} h={h} />;
    case 'letters':
      return <LettersNode s={s} t={t} w={w} h={h} />;
    case 'guide':
      return <GuideNode s={s} t={t} w={w} h={h} />;
    case 'grave':
      return <GraveNode s={s} t={t} w={w} h={h} />;
  }
};
