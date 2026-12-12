/**
 * «Así murieron los 12 apóstoles»: code-drawn comic panels. Each fills its panel (w × h board px) on parchment and is
 * driven by video time `t`: scripture quotes reveal word by word and get their BIBLIA / TRADICIÓN stamp, ledgers type
 * and strike, years count, the roster of the twelve dims to the one who lived, the old-world map draws its routes,
 * ἀνθρακιά lights its two verses, and the red wall under St Peter's gets its Greek letters scratched in.
 * Specs are plain data (script.ts), so the mix script can read the same timings.
 */
import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import {C, FONT, Paper} from './look';
import {ATLANTIC, BLACK, CASPIAN, ISLANDS, LL, MARMARA, MED, OCEAN, RIVERS, mapBox, proj} from './geo';

const cl = (v: number) => Math.min(1, Math.max(0, v));
const eo = Easing.out(Easing.cubic);
const rnd = (i: number, salt = 0) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type Stamp = {text: string; t: number; at?: [number, number]; rot?: number; size?: number; color?: string};
export type Line = {text: string; t: number; big?: boolean; strike?: number; color?: string; hl?: number};
export type NodeSpec =
  | {k: 'quote'; text: string; ref?: string; t: number; t1?: number; stamp?: Stamp; dark?: boolean; size?: number}
  | {k: 'doc'; title?: string; head?: string; lines: Line[]; stamps?: Stamp[]; bars?: number; barsAt?: number; t0: number; dark?: boolean}
  | {k: 'year'; prefix?: string; value: number | string; from?: number; t: number; t1?: number; label?: string; sub?: string; stamp?: Stamp}
  | {k: 'word'; text: string; sub?: string; t: number; stamp?: Stamp}
  | {k: 'roster'; t0: number; dim?: {t: number; except: number[]; stagger?: number}; dimOne?: {i: number; t: number}[]; gold?: {i: number; t: number}; swap?: {i: number; src: string; t: number}; sweep?: {t0: number; t1: number}; title?: string}
  | {k: 'map'; origin: {name: string; lon: number; lat: number; t: number}; pins: {name: string; sub?: string; lon: number; lat: number; t: number; route?: boolean; dx?: number; dy?: number}[]}
  | {k: 'greek'; word: string; translit: string; gloss: string; t0: number; refs: {text: string; sub: string; t: number}[]}
  | {k: 'wall'; src: string; t0: number; letters: string; trans: string; tTrans: number}
  | {k: 'legend'; t0: number; items: {text: string; color: string; t: number; note: string}[]}
  | {k: 'portraits'; srcs: string[]; names: string[]; t0: number};

/** the twelve, in the order of the roster (cast portraits from batch 1) */
export const TWELVE: {name: string; src: string}[] = [
  {name: 'Pedro', src: 'longform/apostoles/cast/p01-pedro.jpg'},
  {name: 'Andrés', src: 'longform/apostoles/cast/p02-andres.jpg'},
  {name: 'Santiago', src: 'longform/apostoles/cast/p03-santiago.jpg'},
  {name: 'Juan', src: 'longform/apostoles/cast/p04-juan.jpg'},
  {name: 'Felipe', src: 'longform/apostoles/cast/p05-felipe.jpg'},
  {name: 'Bartolomé', src: 'longform/apostoles/cast/p06-bartolome.jpg'},
  {name: 'Tomás', src: 'longform/apostoles/cast/p07-tomas.jpg'},
  {name: 'Mateo', src: 'longform/apostoles/cast/p12-mateo.jpg'},
  {name: 'Santiago de Alfeo', src: 'longform/apostoles/cast/p08-santiago-alfeo.jpg'},
  {name: 'Judas Tadeo', src: 'longform/apostoles/cast/p09-tadeo.jpg'},
  {name: 'Simón', src: 'longform/apostoles/cast/p10-simon.jpg'},
  {name: 'Judas Iscariote', src: 'longform/apostoles/cast/p11-judas.jpg'},
];

// ---------- shared pieces ----------

/** the stamp: carved capitals in a ruled box, slammed in (scale 1.8 → 1 with a bounce), ink texture, multiplied */
export const StampMark: React.FC<{s: Stamp; t: number; u: number}> = ({s, t, u}) => {
  const d = t - s.t;
  if (d < -0.1) return null;
  const k = d < 0 ? 1.8 - ((d + 0.1) / 0.1) * 0.8 : d < 0.07 ? 1 - 0.05 * Math.sin((d / 0.07) * Math.PI) : 1;
  const col = s.color ?? C.oxblood;
  const size = (s.size ?? 1) * u * 86;
  const [x, y] = s.at ?? [0.5, 0.5];
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        transform: `translate(-50%, -50%) rotate(${s.rot ?? -10}deg) scale(${k})`,
        opacity: cl((d + 0.1) / 0.08) * 0.9,
        color: col,
        border: `${size * 0.09}px solid ${col}`,
        outline: `${size * 0.035}px solid ${col}`,
        outlineOffset: size * 0.07,
        padding: `${size * 0.1}px ${size * 0.26}px ${size * 0.02}px`,
        fontFamily: FONT.stamp,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: size * 0.08,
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

/** parchment with a ruled double border (gold and ink), the base of every document panel */
const Sheet: React.FC<{w: number; h: number; dark?: boolean; children?: React.ReactNode}> = ({w, h, dark, children}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  return (
    <div style={{position: 'absolute', inset: 0, background: dark ? C.deepNavy : C.cream, overflow: 'hidden'}}>
      <Paper opacity={dark ? 0.35 : 0.85} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: dark
            ? 'radial-gradient(ellipse 70% 70% at 50% 45%, rgba(227,176,75,0.12), rgba(0,0,0,0) 70%)'
            : 'radial-gradient(ellipse 75% 75% at 50% 45%, rgba(255,250,235,0.5), rgba(160,110,50,0.18) 100%)',
        }}
      />
      <div style={{position: 'absolute', inset: 34 * u, border: `${5 * u}px solid ${dark ? C.goldDeep : C.camelDark}`}} />
      <div style={{position: 'absolute', inset: 50 * u, border: `${2 * u}px solid ${dark ? C.goldDeep : C.camelDark}`, opacity: 0.7}} />
      {children}
    </div>
  );
};

/** words fade up one by one between t and t1 */
const WordReveal: React.FC<{text: string; t: number; at: number; until: number}> = ({text, t, at, until}) => {
  const words = text.split(' ');
  const per = (until - at) / Math.max(1, words.length);
  return (
    <>
      {words.map((w, i) => {
        const k = cl((t - at - i * per) / 0.28);
        return (
          <span key={i} style={{opacity: 0.08 + 0.92 * k, display: 'inline-block', transform: `translateY(${(1 - eo(k)) * 0.18}em)`, marginRight: '0.26em'}}>
            {w}
          </span>
        );
      })}
    </>
  );
};

// ---------- quote: a verse or a line from the fathers ----------

const Quote: React.FC<{s: Extract<NodeSpec, {k: 'quote'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const len = s.text.length;
  const fs = Math.min(h * 0.15, Math.sqrt((w * 0.74 * h * 0.5) / (len * 0.5))) * (s.size ?? 1);
  const until = s.t1 ?? s.t + s.text.split(' ').length / 2.7;
  const refK = cl((t - until + 0.2) / 0.4);
  return (
    <Sheet w={w} h={h} dark={s.dark}>
      <div style={{position: 'absolute', left: w * 0.1, top: h * 0.08, fontFamily: FONT.stamp, fontWeight: 900, fontSize: fs * 2.2, color: s.dark ? C.gold : C.camel, opacity: 0.55, lineHeight: 1}}>“</div>
      <div
        style={{
          position: 'absolute',
          left: w * 0.12,
          right: w * 0.1,
          top: 0,
          bottom: h * 0.12,
          display: 'flex',
          alignItems: 'center',
          fontFamily: FONT.body,
          fontStyle: 'italic',
          fontSize: fs,
          lineHeight: 1.18,
          color: s.dark ? C.lampCream : C.typeInk,
        }}
      >
        <div>
          <WordReveal text={s.text} t={t} at={s.t} until={until} />
        </div>
      </div>
      {s.ref && (
        <div
          style={{
            position: 'absolute',
            right: w * 0.1,
            bottom: h * 0.11,
            opacity: refK,
            transform: `translateX(${(1 - eo(refK)) * 30 * u}px)`,
            fontFamily: FONT.stamp,
            fontWeight: 700,
            fontSize: Math.max(44 * u, fs * 0.42),
            letterSpacing: 3 * u,
            color: s.dark ? C.gold : C.brown,
          }}
        >
          — {s.ref}
        </div>
      )}
      {s.stamp && <StampMark s={{at: [0.24, 0.84], rot: -8, size: 0.85, ...s.stamp}} t={t} u={u} />}
    </Sheet>
  );
};

// ---------- doc: a ledger / card with typed lines, strikes, stamps, redaction bars ----------

const Doc: React.FC<{s: Extract<NodeSpec, {k: 'doc'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const fs = Math.min(86 * u, (h * 0.62) / Math.max(4, s.lines.length + (s.title ? 1.6 : 0)) / 1.3);
  const titleK = cl((t - s.t0) / 0.35);
  return (
    <Sheet w={w} h={h} dark={s.dark}>
      <div style={{position: 'absolute', left: w * 0.1, right: w * 0.1, top: h * 0.12}}>
        {s.head && <div style={{fontFamily: FONT.stamp, fontWeight: 700, fontSize: fs * 0.55, letterSpacing: 4 * u, color: s.dark ? C.gold : C.brown, opacity: titleK}}>{s.head}</div>}
        {s.title && (
          <div
            style={{
              fontFamily: FONT.stamp,
              fontWeight: 900,
              fontSize: fs * 1.35,
              letterSpacing: 3 * u,
              color: s.dark ? C.gold : C.typeInk,
              borderBottom: `${4 * u}px solid ${s.dark ? C.goldDeep : C.camelDark}`,
              paddingBottom: 10 * u,
              marginBottom: 26 * u,
              opacity: titleK,
              transform: `translateY(${(1 - eo(titleK)) * 20 * u}px)`,
            }}
          >
            {s.title}
          </div>
        )}
        {s.lines.map((l, i) => {
          const n = Math.floor(cl(((t - l.t) * 30) / Math.max(1, l.text.length)) * l.text.length);
          const st = l.strike !== undefined ? eo(cl((t - l.strike) / 0.3)) : 0;
          const hl = l.hl !== undefined ? eo(cl((t - l.hl) / 0.4)) : 0;
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                fontFamily: l.big ? FONT.stamp : FONT.type,
                fontWeight: l.big ? 900 : 700,
                fontSize: l.big ? fs * 1.15 : fs,
                lineHeight: 1.32,
                color: l.color ?? (s.dark ? C.lampCream : C.typeInk),
                opacity: t >= l.t ? (st > 0 ? 1 - 0.45 * st : 1) : 0,
                width: 'max-content',
                maxWidth: '100%',
              }}
            >
              {hl > 0 && <span style={{position: 'absolute', left: -8 * u, top: '18%', height: '70%', width: `calc(${hl * 100}% + ${16 * u}px)`, background: 'rgba(227,176,75,0.45)', zIndex: 0}} />}
              <span style={{position: 'relative'}}>
                {l.text.slice(0, n)}
                <span style={{opacity: 0}}>{l.text.slice(n) || ' '}</span>
              </span>
              {st > 0 && <span style={{position: 'absolute', left: -10 * u, top: '52%', height: 9 * u, width: `calc(${st * 100}% + ${20 * u}px)`, background: C.oxblood, transform: 'rotate(-1.5deg)'}} />}
            </div>
          );
        })}
        {s.bars !== undefined && (
          <div style={{display: 'flex', flexDirection: 'column', gap: 26 * u, marginTop: 30 * u}}>
            {Array.from({length: s.bars}, (_, i) => {
              const k = cl((t - (s.barsAt ?? s.t0) - i * 0.12) / 0.3);
              return <div key={i} style={{height: 44 * u, width: `${(0.62 + rnd(i, 3) * 0.36) * 100 * eo(k)}%`, background: C.ink}} />;
            })}
          </div>
        )}
      </div>
      {(s.stamps ?? []).map((st, i) => (
        <StampMark key={i} s={st} t={t} u={u} />
      ))}
    </Sheet>
  );
};

// ---------- year / big word ----------

const Year: React.FC<{s: Extract<NodeSpec, {k: 'year'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const k = cl((t - s.t) / 0.3);
  let shown: string;
  if (typeof s.value === 'number' && s.from !== undefined) {
    const p = Easing.inOut(Easing.cubic)(cl((t - s.t) / Math.max(0.1, (s.t1 ?? s.t + 1.5) - s.t)));
    shown = String(Math.round(s.from + (s.value - s.from) * p));
  } else shown = String(s.value);
  const big = Math.min(h * 0.4, (w * 0.8) / Math.max(2.4, (shown.length + (s.prefix ? s.prefix.length * 0.55 : 0)) * 0.68));
  return (
    <Sheet w={w} h={h} dark>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: k}}>
        {s.label && <div style={{fontFamily: FONT.stamp, fontWeight: 700, fontSize: big * 0.2, letterSpacing: 6 * u, color: C.gold, marginBottom: big * 0.04}}>{s.label}</div>}
        <div style={{fontFamily: FONT.stamp, fontWeight: 900, fontSize: big, lineHeight: 1, color: C.lampCream, transform: `scale(${1.25 - 0.25 * eo(k)})`, whiteSpace: 'nowrap', textShadow: `${8 * u}px ${8 * u}px 0 ${C.oxblood}`}}>
          {s.prefix && <span style={{fontSize: big * 0.5, marginRight: big * 0.12, color: C.gold}}>{s.prefix}</span>}
          {shown}
        </div>
        {s.sub && <div style={{fontFamily: FONT.body, fontStyle: 'italic', fontSize: big * 0.2, color: C.lampCream, marginTop: big * 0.1, opacity: cl((t - s.t - 0.4) / 0.4)}}>{s.sub}</div>}
      </div>
      {s.stamp && <StampMark s={{at: [0.78, 0.8], size: 0.8, ...s.stamp}} t={t} u={u} />}
    </Sheet>
  );
};

const Word: React.FC<{s: Extract<NodeSpec, {k: 'word'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const k = cl((t - s.t) / 0.25);
  const big = Math.min(h * 0.3, (w * 0.84) / (s.text.length * 0.78));
  return (
    <Sheet w={w} h={h}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT.stamp, fontWeight: 900, fontSize: big, color: C.typeInk, opacity: k, transform: `scale(${1.6 - 0.6 * eo(k)})`, letterSpacing: big * 0.04, textShadow: `${7 * u}px ${7 * u}px 0 ${C.gold}`}}>{s.text}</div>
        {s.sub && <div style={{fontFamily: FONT.body, fontStyle: 'italic', fontSize: big * 0.3, color: C.brown, marginTop: big * 0.15, opacity: cl((t - s.t - 0.5) / 0.4), textAlign: 'center', padding: `0 ${w * 0.08}px`}}>{s.sub}</div>}
      </div>
      {s.stamp && <StampMark s={{at: [0.76, 0.82], size: 0.8, ...s.stamp}} t={t} u={u} />}
    </Sheet>
  );
};

// ---------- roster: the twelve ----------

const Roster: React.FC<{s: Extract<NodeSpec, {k: 'roster'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const cols = w / h > 1.9 ? 6 : 4;
  const rows = Math.ceil(12 / cols);
  const top = s.title ? h * 0.13 : h * 0.07;
  const gx = w * 0.025;
  const cw = (w * 0.9 - gx * (cols - 1)) / cols;
  const ch = (h - top - h * 0.06 - gx * (rows - 1)) / rows;
  return (
    <Sheet w={w} h={h} dark>
      {s.title && <div style={{position: 'absolute', top: h * 0.035, width: '100%', textAlign: 'center', fontFamily: FONT.stamp, fontWeight: 900, fontSize: h * 0.06, letterSpacing: 8 * u, color: C.gold, opacity: cl((t - s.t0) / 0.4)}}>{s.title}</div>}
      {TWELVE.map((p, i) => {
        const cx = w * 0.05 + (i % cols) * (cw + gx);
        const cy = top + Math.floor(i / cols) * (ch + gx);
        const appear = eo(cl((t - s.t0 - i * 0.06) / 0.35));
        let dim = 0;
        if (s.dim && !s.dim.except.includes(i)) {
          const order = TWELVE.map((_, j) => j).filter((j) => !s.dim!.except.includes(j));
          dim = cl((t - s.dim.t - order.indexOf(i) * (s.dim.stagger ?? 0.12)) / 0.3);
        }
        for (const d of s.dimOne ?? []) if (d.i === i) dim = Math.max(dim, cl((t - d.t) / 0.3));
        const gold = s.gold && s.gold.i === i ? eo(cl((t - s.gold.t) / 0.5)) : 0;
        const sw = s.swap && s.swap.i === i ? cl((t - s.swap.t) / 0.6) : 0;
        const lit = s.sweep ? cl(((t - s.sweep.t0) / (s.sweep.t1 - s.sweep.t0)) * 12 - i) : 1;
        const sweepGlow = s.sweep ? Math.max(0, 1 - Math.abs(((t - s.sweep.t0) / (s.sweep.t1 - s.sweep.t0)) * 12 - i - 0.5)) : 0;
        const ph = ch * 0.8;
        return (
          <div key={i} style={{position: 'absolute', left: cx, top: cy, width: cw, height: ch, opacity: appear, transform: `translateY(${(1 - appear) * 30 * u}px) scale(${1 + gold * 0.06})`}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: cw,
                height: ph,
                border: `${6 * u}px solid ${gold > 0 ? C.gold : C.ink}`,
                boxShadow: gold > 0 ? `0 0 ${60 * u * gold}px ${20 * u * gold}px rgba(227,176,75,0.6)` : `${8 * u}px ${8 * u}px 0 rgba(0,0,0,0.6)`,
                overflow: 'hidden',
                background: C.cream,
              }}
            >
              {[p.src, ...(sw > 0 ? [s.swap!.src] : [])].map((src, j) => (
                <div
                  key={j}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `url(${staticFile(src)})`,
                    backgroundSize: '210% auto',
                    backgroundPosition: '50% 12%',
                    opacity: j === 1 ? sw : 1,
                    filter: `grayscale(${dim * 0.9 + (1 - lit) * 0.7}) brightness(${1 - dim * 0.55 - (1 - lit) * 0.25}) sepia(${dim * 0.3})`,
                  }}
                />
              ))}
              {sweepGlow > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(227,176,75,${0.35 * sweepGlow})`, mixBlendMode: 'screen'}} />}
            </div>
            <div
              style={{
                position: 'absolute',
                top: ph + 8 * u,
                width: '100%',
                textAlign: 'center',
                fontFamily: FONT.stamp,
                fontWeight: 700,
                fontSize: Math.min(ch * 0.11, cw / Math.max(8, p.name.length * 0.62)),
                letterSpacing: 1.5 * u,
                color: gold > 0 ? C.gold : dim > 0.5 ? 'rgba(242,228,196,0.45)' : C.lampCream,
                whiteSpace: 'nowrap',
              }}
            >
              {p.name}
            </div>
            {gold > 0 && (
              <svg style={{position: 'absolute', left: -cw * 0.12, top: -ph * 0.1, width: cw * 1.24, height: ph * 1.2, overflow: 'visible'}} viewBox="0 0 100 100" preserveAspectRatio="none">
                <ellipse cx={50} cy={50} rx={48} ry={48} fill="none" stroke={C.gold} strokeWidth={2.4} vectorEffect="non-scaling-stroke" style={{strokeWidth: 9 * u}} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gold} />
              </svg>
            )}
          </div>
        );
      })}
    </Sheet>
  );
};

// ---------- the map ----------

const pathOf = (pts: LL[], b: {x: number; y: number; w: number; h: number}, close = true) =>
  pts
    .map(([lon, lat], i) => {
      const [fx, fy] = proj(lon, lat);
      return `${i ? 'L' : 'M'}${(b.x + fx * b.w).toFixed(1)} ${(b.y + fy * b.h).toFixed(1)}`;
    })
    .join(' ') + (close ? ' Z' : '');

const MapNode: React.FC<{s: Extract<NodeSpec, {k: 'map'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const b = mapBox(w, h);
  const P = (lon: number, lat: number) => {
    const [fx, fy] = proj(lon, lat);
    return [b.x + fx * b.w, b.y + fy * b.h] as const;
  };
  const water = [ATLANTIC, MED, MARMARA, BLACK, CASPIAN, OCEAN];
  const [ox, oy] = P(s.origin.lon, s.origin.lat);
  const oK = eo(cl((t - s.origin.t) / 0.5));
  return (
    <div style={{position: 'absolute', inset: 0, background: '#e9d6a8', overflow: 'hidden'}}>
      <Paper opacity={0.9} />
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="mapwaves" width={60 * u} height={30 * u} patternUnits="userSpaceOnUse">
            <path d={`M0 ${15 * u} q ${15 * u} ${-8 * u} ${30 * u} 0 t ${30 * u} 0`} fill="none" stroke="rgba(28,34,68,0.22)" strokeWidth={2.2 * u} />
          </pattern>
        </defs>
        {/* graticule */}
        {Array.from({length: 11}, (_, i) => {
          const [x] = P(-10 + i * 10, 0);
          return <line key={'g' + i} x1={x} y1={b.y} x2={x} y2={b.y + b.h} stroke="rgba(126,69,35,0.18)" strokeWidth={2 * u} />;
        })}
        {Array.from({length: 5}, (_, i) => {
          const [, y] = P(0, 10 + i * 10);
          return <line key={'h' + i} x1={b.x} y1={y} x2={b.x + b.w} y2={y} stroke="rgba(126,69,35,0.18)" strokeWidth={2 * u} />;
        })}
        {water.map((pts, i) => (
          <g key={i}>
            <path d={pathOf(pts, b)} fill="#7f97a8" opacity={0.85} />
            <path d={pathOf(pts, b)} fill="url(#mapwaves)" />
            <path d={pathOf(pts, b)} fill="none" stroke={C.ink} strokeWidth={4.5 * u} strokeLinejoin="round" />
          </g>
        ))}
        {ISLANDS.map((pts, i) => (
          <path key={'i' + i} d={pathOf(pts, b)} fill="#e9d6a8" stroke={C.ink} strokeWidth={4 * u} strokeLinejoin="round" />
        ))}
        {RIVERS.map((pts, i) => (
          <path key={'r' + i} d={pathOf(pts, b, false)} fill="none" stroke="#5d7286" strokeWidth={4 * u} strokeLinecap="round" />
        ))}
        {/* routes from Jerusalem */}
        {s.pins.map((p, i) => {
          if (p.route === false) return null;
          const [px, py] = P(p.lon, p.lat);
          const k = Easing.inOut(Easing.cubic)(cl((t - p.t + 0.15) / 1.1));
          if (k <= 0) return null;
          const mx = (ox + px) / 2;
          const my = (oy + py) / 2 - Math.hypot(px - ox, py - oy) * 0.22;
          const d = `M${ox} ${oy} Q${mx} ${my} ${px} ${py}`;
          return (
            <g key={'rt' + i}>
              <path d={d} fill="none" stroke="rgba(20,12,10,0.45)" strokeWidth={13 * u} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} transform={`translate(${5 * u} ${5 * u})`} />
              <path d={d} fill="none" stroke={C.oxblood} strokeWidth={11 * u} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} />
              <path d={d} fill="none" stroke={C.gold} strokeWidth={4 * u} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} />
            </g>
          );
        })}
      </svg>
      {/* compass rose */}
      <svg style={{position: 'absolute', left: b.x + b.w * 0.06, top: b.y + b.h * 0.66, width: 220 * u, height: 220 * u}} viewBox="-50 -50 100 100">
        <circle r={34} fill="none" stroke={C.ink} strokeWidth={2} />
        <path d="M0 -46 L7 0 L0 46 L-7 0 Z" fill={C.ink} />
        <path d="M-46 0 L0 7 L46 0 L0 -7 Z" fill={C.brown} />
        <text y={-38} textAnchor="middle" fontFamily={FONT.stamp} fontWeight={900} fontSize={16} fill={C.ink} dy={-12}>
          N
        </text>
      </svg>
      {/* origin */}
      <div style={{position: 'absolute', left: ox, top: oy, transform: `translate(-50%, -50%) scale(${oK})`}}>
        <div style={{width: 46 * u, height: 46 * u, borderRadius: '50%', background: C.gold, border: `${8 * u}px solid ${C.ink}`, boxShadow: `0 0 ${40 * u}px rgba(227,176,75,0.9)`}} />
      </div>
      <Label x={ox} y={oy} u={u} k={oK} name={s.origin.name} dx={-1} dy={1} gold />
      {s.pins.map((p, i) => {
        const [px, py] = P(p.lon, p.lat);
        const k = eo(cl((t - p.t - (p.route === false ? 0 : 0.85)) / 0.35));
        return (
          <React.Fragment key={'p' + i}>
            <div style={{position: 'absolute', left: px, top: py, transform: `translate(-50%, -50%) scale(${k * (1 + 0.6 * Math.max(0, 1 - (t - p.t - 0.85) / 0.4))})`}}>
              <div style={{width: 40 * u, height: 40 * u, borderRadius: '50%', background: C.oxblood, border: `${7 * u}px solid ${C.ink}`}} />
            </div>
            <Label x={px} y={py} u={u} k={k} name={p.name} sub={p.sub} dx={p.dx ?? 1} dy={p.dy ?? -1} />
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Label: React.FC<{x: number; y: number; u: number; k: number; name: string; sub?: string; dx: number; dy: number; gold?: boolean}> = ({x, y, u, k, name, sub, dx, dy, gold}) => (
  <div
    style={{
      position: 'absolute',
      left: x + dx * 34 * u,
      top: y + dy * 30 * u,
      transform: `translate(${dx < 0 ? '-100%' : '0'}, ${dy < 0 ? '-100%' : dy === 0 ? '-50%' : '0'})`,
      opacity: k,
      background: gold ? C.ink : C.cream,
      border: `${5 * u}px solid ${C.ink}`,
      boxShadow: `${8 * u}px ${8 * u}px 0 rgba(20,12,10,0.6)`,
      padding: `${10 * u}px ${20 * u}px ${6 * u}px`,
      whiteSpace: 'nowrap',
    }}
  >
    <div style={{fontFamily: FONT.stamp, fontWeight: 900, fontSize: 52 * u, letterSpacing: 2 * u, color: gold ? C.gold : C.typeInk, lineHeight: 1.05}}>{name}</div>
    {sub && <div style={{fontFamily: FONT.body, fontStyle: 'italic', fontSize: 40 * u, color: C.brown, lineHeight: 1.1}}>{sub}</div>}
  </div>
);

// ---------- ἀνθρακιά ----------

const Greek: React.FC<{s: Extract<NodeSpec, {k: 'greek'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const k = eo(cl((t - s.t0) / 0.5));
  const glow = 0.6 + 0.4 * Math.sin(t * 5.3) * Math.sin(t * 2.1);
  return (
    <Sheet w={w} h={h} dark>
      <div style={{position: 'absolute', top: h * 0.1, width: '100%', textAlign: 'center', opacity: k}}>
        <div style={{fontFamily: FONT.body, fontStyle: 'italic', fontSize: h * 0.2, color: C.gold, textShadow: `0 0 ${40 * u * glow}px rgba(255,150,60,0.8)`, lineHeight: 1.1}}>{s.word}</div>
        <div style={{fontFamily: FONT.stamp, fontWeight: 700, fontSize: h * 0.05, letterSpacing: 6 * u, color: C.lampCream, marginTop: h * 0.01}}>
          {s.translit} · «{s.gloss}»
        </div>
      </div>
      <div style={{position: 'absolute', left: w * 0.1, right: w * 0.1, top: h * 0.56, display: 'flex', gap: w * 0.05}}>
        {s.refs.map((r, i) => {
          const rk = eo(cl((t - r.t) / 0.4));
          return (
            <div key={i} style={{flex: 1, opacity: 0.15 + 0.85 * rk, border: `${5 * u}px solid ${rk > 0.5 ? C.gold : C.goldDeep}`, padding: `${18 * u}px ${20 * u}px`, textAlign: 'center', background: `rgba(227,176,75,${0.12 * rk})`, transform: `scale(${0.96 + 0.04 * rk})`}}>
              <div style={{fontFamily: FONT.stamp, fontWeight: 900, fontSize: h * 0.065, color: C.gold}}>{r.text}</div>
              <div style={{fontFamily: FONT.body, fontStyle: 'italic', fontSize: h * 0.05, color: C.lampCream}}>{r.sub}</div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
};

// ---------- the red wall: letters scratched into the plaster ----------

const Wall: React.FC<{s: Extract<NodeSpec, {k: 'wall'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  const ar = 2752 / 1536;
  const iw = Math.max(w, h * ar) * (1.04 + 0.03 * cl((t - s.t0) / 12));
  const ih = iw / ar;
  const chars = s.letters.split('');
  const per = 0.32;
  const tk = eo(cl((t - s.tTrans) / 0.5));
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#a0442c'}}>
      <Img src={staticFile(s.src)} style={{position: 'absolute', left: (w - iw) / 2, top: (h - ih) / 2, width: iw, height: ih}} />
      {/* the letters sit on the bare plaster patch in the middle of the image */}
      <div style={{position: 'absolute', left: '50%', top: '43%', transform: 'translate(-50%, -50%) rotate(-3deg)', display: 'flex', gap: 22 * u, whiteSpace: 'nowrap'}}>
        {chars.map((c, i) => {
          const k = cl((t - s.t0 - i * per) / (per * 0.9));
          if (c === ' ') return <span key={i} style={{width: 60 * u}} />;
          return (
            <span
              key={i}
              style={{
                position: 'relative',
                fontFamily: FONT.stamp,
                fontWeight: 700,
                fontSize: h * 0.2,
                color: 'rgba(70,32,20,0.88)',
                textShadow: `${2 * u}px ${3 * u}px 0 rgba(255,245,225,0.55), ${-1 * u}px ${-1 * u}px 0 rgba(30,10,5,0.4)`,
                clipPath: `inset(0 0 ${(1 - k) * 100}% 0)`,
                transform: `rotate(${(rnd(i, 4) - 0.5) * 8}deg)`,
                display: 'inline-block',
              }}
            >
              {c}
            </span>
          );
        })}
      </div>
      {/* the scratch point: a bright fleck at the letter being cut */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          right: 0,
          bottom: h * 0.06,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            opacity: tk,
            transform: `translateY(${(1 - tk) * 30 * u}px)`,
            background: C.cream,
            border: `${7 * u}px solid ${C.ink}`,
            boxShadow: `${12 * u}px ${12 * u}px 0 rgba(20,12,10,0.8)`,
            padding: `${18 * u}px ${46 * u}px ${12 * u}px`,
            fontFamily: FONT.body,
            fontStyle: 'italic',
            fontSize: h * 0.085,
            color: C.typeInk,
          }}
        >
          {s.trans}
        </div>
      </div>
    </div>
  );
};

// ---------- legend: which stamp means what ----------

const Legend: React.FC<{s: Extract<NodeSpec, {k: 'legend'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const u = Math.min(w, h * 1.6) / 1000;
  return (
    <Sheet w={w} h={h}>
      <div style={{position: 'absolute', top: h * 0.09, width: '100%', textAlign: 'center', fontFamily: FONT.stamp, fontWeight: 900, fontSize: h * 0.07, letterSpacing: 6 * u, color: C.brown, opacity: cl((t - s.t0) / 0.4)}}>
        CUÁL ES CUÁL
      </div>
      {s.items.map((it, i) => {
        const y = h * (0.3 + i * (0.6 / s.items.length));
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: w * 0.08, top: y, width: w * 0.42, height: h * 0.16}}>
              <StampMark s={{text: it.text, t: it.t, at: [0.5, 0.5], rot: -4, size: Math.min(0.95, (w * 0.38) / (it.text.length * 70 * u)), color: it.color}} t={t} u={u} />
            </div>
            <div style={{position: 'absolute', left: w * 0.54, top: y, height: h * 0.16, right: w * 0.07, display: 'flex', alignItems: 'center', fontFamily: FONT.body, fontStyle: 'italic', fontSize: h * 0.055, lineHeight: 1.12, color: C.typeInk, opacity: cl((t - it.t - 0.2) / 0.4)}}>
              {it.note}
            </div>
          </React.Fragment>
        );
      })}
    </Sheet>
  );
};

// ---------- portraits (covers with more than one apostle) ----------

const Portraits: React.FC<{s: Extract<NodeSpec, {k: 'portraits'}>; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  const n = s.srcs.length;
  const gap = w * 0.012;
  const pw = (w - gap * (n - 1)) / n;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.cream}}>
      {s.srcs.map((src, i) => {
        const k = eo(cl((t - s.t0 - i * 0.12) / 0.45));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: i * (pw + gap),
              top: 0,
              width: pw,
              height: h,
              overflow: 'hidden',
              opacity: k,
              transform: `translateY(${(1 - k) * 60}px)`,
              borderRight: i < n - 1 ? `${gap}px solid ${C.ink}` : undefined,
              backgroundImage: `url(${staticFile(src)})`,
              backgroundSize: `auto ${n > 2 ? 118 : 104}%`,
              backgroundPosition: `50% ${n > 2 ? 0 : 20}%`,
            }}
          />
        );
      })}
    </div>
  );
};

export const NodeView: React.FC<{s: NodeSpec; t: number; w: number; h: number}> = ({s, t, w, h}) => {
  switch (s.k) {
    case 'quote':
      return <Quote s={s} t={t} w={w} h={h} />;
    case 'doc':
      return <Doc s={s} t={t} w={w} h={h} />;
    case 'year':
      return <Year s={s} t={t} w={w} h={h} />;
    case 'word':
      return <Word s={s} t={t} w={w} h={h} />;
    case 'roster':
      return <Roster s={s} t={t} w={w} h={h} />;
    case 'map':
      return <MapNode s={s} t={t} w={w} h={h} />;
    case 'greek':
      return <Greek s={s} t={t} w={w} h={h} />;
    case 'wall':
      return <Wall s={s} t={t} w={w} h={h} />;
    case 'legend':
      return <Legend s={s} t={t} w={w} h={h} />;
    case 'portraits':
      return <Portraits s={s} t={t} w={w} h={h} />;
  }
};
