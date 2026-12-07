/**
 * FIRST FRAME explainer beats for «The dirty trick». Same kit and rules as «One second» (Beats.tsx): each beat is a
 * pure function of the global time `t` (seconds) and shows ONE idea with ONE hero motion. Numbers are the user's
 * real metrics (shares per view, TikTok, two ~61 s videos).
 */
import React from 'react';
import {C, MONO, SANS, Plate, clamp01, eBack, eInOut, eOut, eOutExpo, k, life, mulberry} from './kit';

const W = 1080;

/* ───────────── the open-loop tracker (top right, all video long): the trick, performed on the viewer ───────────── */
export type Loop = {label: string; open: number; close?: number; flag?: [number, number]; drop?: number};

/** Pills stack top-right. Open loops count up live; paid loops turn lime ✓ with the time they stayed open. */
export const LoopTracker: React.FC<{t: number; loops: Loop[]; hideFrom?: number; hidden?: [number, number][]; top?: number}> = ({t, loops, hideFrom = 999, hidden = [], top = 152}) => {
  const master = 1 - eOut(k(t, hideFrom, hideFrom + 0.3));
  if (master <= 0 || hidden.some(([a, b]) => t >= a && t < b)) return null;
  const vis = loops.filter((l) => t >= l.open && t < (l.close !== undefined ? l.close + 1.6 : l.drop ?? 999));
  let y = top;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: master, pointerEvents: 'none'}}>
      {vis.map((l) => {
        const inK = eBack(k(t, l.open, l.open + 0.3));
        const paid = l.close !== undefined && t >= l.close;
        const outK = l.close !== undefined ? eOut(k(t, l.close + 1.25, l.close + 1.6)) : l.drop ? eOut(k(t, l.drop - 0.3, l.drop)) : 0;
        const flash = l.flag && t >= l.flag[0] && t < l.flag[1];
        const pulse = flash ? 0.5 + 0.5 * Math.sin((t - l.flag![0]) * 18) : 0;
        const open = (paid ? l.close! : t) - l.open;
        const col = paid ? C.lime : flash ? C.lime : C.text;
        const top = y;
        y += 74 * (1 - outK);
        const pop = paid ? 1 + 0.12 * Math.sin(Math.PI * k(t, l.close!, l.close! + 0.3)) : 1;
        return (
          <div
            key={l.label}
            style={{
              position: 'absolute',
              right: 64,
              top,
              transform: `translateX(${(1 - inK) * 60}px) scale(${pop * (1 - 0.15 * outK)})`,
              transformOrigin: 'right center',
              opacity: clamp01(inK) * (1 - outK),
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '10px 18px',
              borderRadius: 14,
              background: paid ? 'rgba(198,255,61,0.16)' : `rgba(14,15,18,${0.72 + 0.2 * pulse})`,
              border: `2px solid ${paid || flash ? C.lime : 'rgba(255,255,255,0.16)'}`,
              boxShadow: flash ? `0 0 ${24 * pulse}px rgba(198,255,61,0.6)` : '0 10px 26px rgba(0,0,0,0.4)',
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 28,
              letterSpacing: 1.5,
              color: col,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{width: 34, height: 34, borderRadius: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', background: paid ? C.lime : 'transparent', border: paid ? 'none' : `3px solid ${flash ? C.lime : C.text}`, color: paid ? C.bg : col, fontSize: 22}}>
              {paid ? '✓' : '?'}
            </span>
            <span>{l.label}</span>
            <span style={{color: paid ? C.lime : C.dim, fontVariantNumeric: 'tabular-nums', minWidth: 92, textAlign: 'right'}}>{flash ? 'ON YOU' : `${open.toFixed(1)}s`}</span>
          </div>
        );
      })}
      {vis.length > 0 && (
        <div style={{position: 'absolute', right: 70, top: top - 36, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: C.dim, opacity: 0.85}}>OPEN LOOPS</div>
      )}
    </div>
  );
};

/* ───────────── 01 · a question at second 1 that stays open (video timeline) ───────────── */
export const QuestionTimeline: React.FC<{t: number; a: number; q: number; land: number; stretch: number; notYet: number; b: number}> = ({t, a, q, land, stretch, notYet, b}) => {
  const o = life(t, a, b, 0.2, 0.15);
  if (o <= 0) return null;
  const x0 = 110;
  const x1 = 970;
  const yL = 1010;
  const sx = (s: number) => x0 + ((x1 - x0) * s) / 60;
  const drop = eOutExpo(k(t, q, q + 0.35));
  const slide = eInOut(k(t, q + 0.2, land));
  const qx = sx(30 - 29 * slide); // falls in the middle, then slides to 0:01
  const qy = yL - 170 + 0 * drop - (1 - drop) * 300;
  const run = eInOut(k(t, stretch, stretch + 1.0));
  const stamp = eBack(k(t, notYet, notYet + 0.3));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.72} />
      <div style={{position: 'absolute', left: x0, top: 640, fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.dim}}>YOUR VIDEO · 60 SECONDS</div>
      <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={x0} y1={yL} x2={x1} y2={yL} stroke="rgba(255,255,255,0.25)" strokeWidth={6} strokeLinecap="round" />
        {[0, 15, 30, 45, 60].map((s) => (
          <g key={s}>
            <line x1={sx(s)} y1={yL - 16} x2={sx(s)} y2={yL + 16} stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
            <text x={sx(s)} y={yL + 64} fill={C.dim} fontFamily={MONO} fontWeight={700} fontSize={28} textAnchor="middle">
              {`0:${String(s).padStart(2, '0')}`.replace('0:60', '1:00')}
            </text>
          </g>
        ))}
        {/* the open loop: a dashed lime line from the question to the end, still unanswered */}
        <line x1={sx(1)} y1={yL - 70} x2={sx(1) + (x1 - sx(1)) * run} y2={yL - 70} stroke={C.lime} strokeWidth={7} strokeDasharray="22 16" strokeDashoffset={-t * 90} strokeLinecap="round" opacity={run > 0 ? 1 : 0} />
        {run > 0.98 && <circle cx={x1} cy={yL - 70} r={14 + 3 * Math.sin(t * 8)} fill="none" stroke={C.lime} strokeWidth={5} />}
      </svg>
      {/* the question card */}
      <div
        style={{
          position: 'absolute',
          left: qx,
          top: qy,
          transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * drop})`,
          opacity: clamp01(drop * 2),
          width: 128,
          height: 128,
          borderRadius: 28,
          background: C.lime,
          color: C.bg,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5), 0 0 60px rgba(198,255,61,0.35)',
        }}
      >
        ?
      </div>
      {slide > 0.95 && (
        <div style={{position: 'absolute', left: sx(1), top: yL - 300, transform: 'translateX(-50%)', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: C.lime, opacity: eOut(k(t, land, land + 0.25))}}>
          0:01
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          right: 110,
          top: yL - 220,
          transform: `scale(${stamp}) rotate(-6deg)`,
          transformOrigin: 'right center',
          opacity: clamp01(stamp),
          border: `5px solid ${C.lime}`,
          color: C.lime,
          borderRadius: 14,
          padding: '8px 22px',
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: 4,
        }}
      >
        ANSWER: NOT YET
      </div>
    </div>
  );
};

/* ───────────── the brain hates an open question: a ring with a gap that the eye can't leave ───────────── */
export const OpenRing: React.FC<{t: number; a: number; hate: number; wait: number; b: number}> = ({t, a, hate, wait, b}) => {
  const o = life(t, a, b, 0.3, 0.25);
  if (o <= 0) return null;
  const draw = eOut(k(t, a, a + 0.7));
  const cx = 770;
  const cy = 560;
  const r = 150;
  const gap = 0.14; // fraction of the ring left open
  const flick = t >= hate && t < hate + 0.5 ? 0.5 + 0.5 * Math.sin((t - hate) * 30) : 0;
  // the "attention" dot runs round the ring and, from `wait`, parks at the gap: waiting for the answer
  const lap = (t - a) * 1.6;
  const park = eInOut(k(t, wait, wait + 0.5));
  const free = (lap % 1) * (1 - gap) + gap / 2;
  const ang = (free * (1 - park) + (1 - gap / 2 - 0.02) * park) * Math.PI * 2 - Math.PI / 2;
  const C2 = 2 * Math.PI * r;
  return (
    <svg width={W} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={flick > 0 ? C.coral : C.lime} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${C2 * (1 - gap) * draw} ${C2}`} transform={`rotate(${-90 + gap * 180} ${cx} ${cy})`} opacity={0.9} />
      <circle cx={cx + r * Math.cos(ang)} cy={cy + r * Math.sin(ang)} r={16} fill={C.text} />
      <text x={cx} y={cy + 14} fill={C.text} fontFamily={MONO} fontWeight={700} fontSize={30} letterSpacing={3} textAnchor="middle" opacity={eOut(k(t, a + 0.4, a + 0.8))}>
        OPEN LOOP
      </text>
    </svg>
  );
};

/* ───────────── 02 · I let it land: the answer ends on a full stop, and the full stop takes the screen ───────────── */
export const FullStop: React.FC<{t: number; a: number; ans: number; land: number; stop: number; b: number}> = ({t, a, ans, land, stop, b}) => {
  if (t < a || t >= b) return null;
  const o = eOut(k(t, a, a + 0.2));
  const typeQ = clamp01((t - a - 0.1) / 0.6);
  const typeA = clamp01((t - ans) / 0.7);
  const Q = 'Why do people swipe?';
  const A = 'Because the opening is slow';
  const settle = eOut(k(t, land, land + 0.35));
  // the period grows from text size to filling the frame (impact)
  const grow = eInOut(k(t, stop, b));
  const dotR = 9 + (1300 - 9) * Math.pow(grow, 2.2);
  const dotX = 760 + (540 - 760) * eOut(k(t, stop, b));
  const dotY = 1000 + (960 - 1000) * eOut(k(t, stop, b));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, background: C.bg}}>
      <Plate t={t} dim={0.74} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 560, borderRadius: 30, background: '#EDEBE5', padding: '48px 52px 60px', boxShadow: '0 40px 90px rgba(0,0,0,0.6)', transform: `scale(${1 + 0.6 * grow})`, transformOrigin: '670px 440px', opacity: 1 - eOut(k(t, stop + 0.5, b))}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: '#8A8E99', marginBottom: 26}}>MY-SCRIPT.TXT · OLD</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.2, color: '#16181D'}}>
          <span style={{color: '#8A8E99'}}>Q · </span>
          {Q.slice(0, Math.round(Q.length * typeQ))}
        </div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.2, color: '#16181D', marginTop: 26, transform: `translateY(${(1 - settle) * -8}px)`}}>
          <span style={{color: '#8A8E99'}}>A · </span>
          {A.slice(0, Math.round(A.length * typeA))}
          <span style={{display: 'inline-block', width: 22, opacity: 0}}>.</span>
        </div>
      </div>
      {typeA >= 1 && (
        <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
          <circle cx={dotX} cy={dotY} r={dotR * eBack(k(t, land, land + 0.3))} fill={t >= stop ? C.coral : '#16181D'} />
        </svg>
      )}
      {t >= land && t < stop + 0.1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: C.coral, opacity: eOut(k(t, land + 0.1, land + 0.4))}}>
          ↑ LANDED. NOTHING OPEN.
        </div>
      )}
    </div>
  );
};

/* ───────────── a full stop is a door: the coral dot opens, the viewers walk out ───────────── */
export const DotDoor: React.FC<{t: number; a: number; door: number; walk: number; b: number}> = ({t, a, door, walk, b}) => {
  if (t < a || t >= b) return null;
  const out = eOut(k(t, b - 0.25, b));
  const open = eInOut(k(t, door, door + 0.6));
  const dw = 300;
  const dh = 560;
  const dx = 540 - dw / 2;
  const dy = 980 - dh / 2;
  const R = mulberry(7);
  const people = Array.from({length: 26}, (_, i) => ({x0: 120 + R() * 840, y0: 1500 + R() * 300, d: walk + i * 0.075 + R() * 0.1, s: 0.8 + R() * 0.4}));
  const left = people.filter((p) => t < p.d + 0.55).length / people.length;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.coral, opacity: 1 - out}}>
      {/* the door: a dark doorway with light spilling from behind, the leaf swings open */}
      <div style={{position: 'absolute', left: dx, top: dy, width: dw, height: dh, background: '#FFF4DC', boxShadow: `0 0 ${160 * open}px rgba(255,236,190,${0.9 * open})`, borderRadius: '10px 10px 0 0'}} />
      <div style={{position: 'absolute', left: dx, top: dy, width: dw, height: dh, background: '#3B1513', transformOrigin: 'left center', transform: `perspective(900px) rotateY(${-78 * open}deg)`, borderRadius: '10px 10px 0 0', boxShadow: 'inset 0 0 0 10px #5A211D'}}>
        <div style={{position: 'absolute', right: 28, top: dh / 2, width: 22, height: 22, borderRadius: 11, background: C.gold}} />
      </div>
      <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
        {people.map((p, i) => {
          const u = eInOut(k(t, p.d, p.d + 0.55));
          if (u >= 1) return null;
          const x = p.x0 + (540 - p.x0) * u;
          const y = p.y0 + (dy + dh - 40 - p.y0) * u;
          const sc = p.s * (1 - 0.55 * u);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${sc})`} opacity={1 - k(u, 0.8, 1)}>
              <circle cx={0} cy={-62} r={22} fill={C.bg} />
              <rect x={-24} y={-38} width={48} height={64} rx={20} fill={C.bg} />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1700, opacity: eOut(k(t, walk - 0.2, walk))}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.bg, marginBottom: 14}}>STILL WATCHING</div>
        <div style={{height: 22, borderRadius: 11, background: 'rgba(14,15,18,0.25)'}}>
          <div style={{height: 22, borderRadius: 11, width: `${100 * left}%`, background: C.bg}} />
        </div>
      </div>
    </div>
  );
};

/* ───────────── every answer opens the next question: ✓ → ? chain (overlay on Leo) ───────────── */
export const Chain: React.FC<{t: number; at: number[]; b: number}> = ({t, at, b}) => {
  const o = 1 - eOut(k(t, b - 0.25, b));
  if (t < at[0] - 0.05 || o <= 0) return null;
  const items = ['✓', '?', '✓', '?'];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: o}}>
      {items.map((s, i) => {
        const p = eBack(k(t, at[i], at[i] + 0.3));
        const q = s === '?';
        return (
          <React.Fragment key={i}>
            {i > 0 && <div style={{width: 60 * clamp01(p * 1.4), height: 6, borderRadius: 3, background: C.lime, opacity: 0.8}} />}
            <div style={{width: 120, height: 120, borderRadius: 60, transform: `scale(${p})`, background: q ? 'rgba(14,15,18,0.8)' : C.lime, border: q ? `6px solid ${C.lime}` : 'none', color: q ? C.lime : C.bg, fontFamily: SANS, fontWeight: 900, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>
              {s}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ───────────── the bridges, written as script lines (the trick, on the page) ───────────── */
export const Bridges: React.FC<{t: number; a: number; l1: [number, number]; l2: [number, number]; b: number}> = ({t, a, l1, l2, b}) => {
  const o = life(t, a, b, 0.2, 0.12);
  if (o <= 0) return null;
  const line = (text: string, [s, e]: [number, number], i: number) => {
    const n = Math.round(text.length * clamp01((t - s) / (e - s)));
    const on = t >= s - 0.05;
    const glow = eOut(k(t, e, e + 0.3));
    return (
      <div key={i} style={{opacity: on ? 1 : 0, transform: `translateY(${on ? 0 : 20}px)`, display: 'flex', alignItems: 'flex-start', gap: 22, marginTop: i ? 44 : 0}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.dim, paddingTop: 14, width: 60}}>{String(14 + i * 2).padStart(2, '0')}</div>
        <div style={{flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 78, lineHeight: 1.08, letterSpacing: -1.5, color: C.text, textShadow: glow ? `0 0 ${30 * glow}px rgba(198,255,61,0.35)` : undefined}}>
          <span style={{color: C.lime}}>“</span>
          {text.slice(0, n)}
          {n >= text.length && <span style={{color: C.lime}}>”</span>}
        </div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.7} />
      <div style={{position: 'absolute', left: 90, top: 560, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.lime}}>BRIDGE LINES · END EVERY ANSWER ON ONE</div>
      <div style={{position: 'absolute', left: 90, right: 80, top: 680}}>
        {line('But the second one hurts more.', l1, 0)}
        {line('And it gets worse.', l2, 1)}
      </div>
    </div>
  );
};

/* ───────────── rewind (on "Notice I just did it to you") ───────────── */
export const Rewind: React.FC<{t: number; a: number; dur?: number}> = ({t, a, dur = 0.4}) => {
  if (t < a || t >= a + dur) return null;
  const u = (t - a) / dur;
  const R = mulberry(Math.floor(t * 60));
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(14,15,18,${0.35 * (1 - u)})`}} />
      {Array.from({length: 7}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: R() * 1920, height: 6 + R() * 18, background: 'rgba(242,242,238,0.22)', transform: `translateX(${(R() - 0.5) * 80}px)`}} />
      ))}
      <div style={{position: 'absolute', left: 72, top: 250, fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.text, opacity: 1 - u}}>◀◀ REWIND</div>
    </div>
  );
};

/* ───────────── two of my videos (same length): one pays off, one makes you wait → shares ───────────── */
export const TwoVideos: React.FC<{
  t: number;
  a: number;
  same: number;
  aOn: number;
  aPay: number;
  bOn: number;
  bWait: number;
  bars: number;
  n1: number;
  n2: number;
  x14: number;
  b: number;
}> = ({t, a, same, aOn, aPay, bOn, bWait, bars, n1, n2, x14, b}) => {
  const o = life(t, a, b, 0.25, 0.2);
  if (o <= 0) return null;
  const inA = eOutExpo(k(t, a, a + 0.45));
  const inB = eOutExpo(k(t, a + 0.15, a + 0.6));
  const focusA = eInOut(k(t, aOn, aOn + 0.35)) * (1 - eInOut(k(t, bOn, bOn + 0.35)));
  const focusB = eInOut(k(t, bOn, bOn + 0.35));
  const up = eInOut(k(t, bars - 0.1, bars + 0.5)); // cards shrink up, bars come in
  const cardTop = 520 - 230 * up;
  const cardH = 760 - 430 * up;
  const card = (side: 0 | 1, inK: number, focus: number) => {
    const x = side ? 560 : 80;
    const good = side === 0;
    const dimmed = (side ? focusA : focusB) > 0.5 ? 0.45 : 1;
    const lineW = 360;
    // mini retention line inside the card
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      let y: number;
      if (good) {
        const prog = clamp01((t - aOn) / (aPay - aOn + 0.6));
        y = 0.18 + 0.16 * u + 0.05 * Math.sin(u * 18); // stays up, heartbeat of payoffs
        if (u > prog) y = NaN;
      } else {
        const prog = clamp01((t - bOn) / (bWait - bOn + 0.5));
        y = 0.18 + 0.55 * (1 - Math.exp(-u * 5)); // slides down while you wait
        if (u > prog) y = NaN;
      }
      if (!Number.isNaN(y)) pts.push(`${(u * lineW).toFixed(1)},${(y * 260).toFixed(1)}`);
    }
    return (
      <div
        key={side}
        style={{
          position: 'absolute',
          left: x,
          top: cardTop,
          width: 440,
          height: cardH,
          borderRadius: 30,
          background: C.panel,
          border: `3px solid ${focus > 0.5 ? (good ? C.lime : C.coral) : C.line}`,
          transform: `translateY(${(1 - inK) * 200}px) scale(${1 + 0.04 * focus})`,
          opacity: clamp01(inK) * dimmed * (1 - up),
          overflow: 'hidden',
          boxShadow: '0 30px 70px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{position: 'absolute', left: 36, top: 32, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.dim}}>VIDEO {good ? 'A' : 'B'}</div>
        <div style={{position: 'absolute', right: 30, top: 26, padding: '6px 14px', borderRadius: 10, background: C.panel2, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.text, transform: `scale(${1 + 0.18 * Math.sin(Math.PI * k(t, same, same + 0.35))})`, border: `2px solid ${t >= same ? C.text : 'transparent'}`}}>
          ~61 s
        </div>
        {up < 0.6 && (
          <div style={{position: 'absolute', left: 36, right: 36, top: 110, opacity: 1 - up * 1.6}}>
            <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 52, lineHeight: 1.05, color: good ? C.lime : C.text, letterSpacing: -1}}>{good ? 'Opens a question' : 'Opens on something small'}</div>
            <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.dim, marginTop: 14, letterSpacing: 1}}>{good ? 'pays it off · opens the next' : 'then makes you wait'}</div>
            <svg width={lineW} height={300} style={{marginTop: 40, overflow: 'visible'}}>
              <line x1={0} y1={290} x2={lineW} y2={290} stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
              <polyline points={pts.join(' ')} fill="none" stroke={good ? C.lime : C.coral} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
              {good &&
                [0.25, 0.5, 0.75].map((u, i) => {
                  const p = eBack(k(t, aOn + 0.5 + i * 0.6, aOn + 0.8 + i * 0.6));
                  return p > 0 ? (
                    <g key={i} transform={`translate(${u * lineW} ${(0.18 + 0.16 * u) * 260 - 50}) scale(${p})`}>
                      <circle r={24} fill={C.lime} />
                      <text y={10} fill={C.bg} fontFamily={SANS} fontWeight={900} fontSize={30} textAnchor="middle">
                        {i % 2 ? '?' : '✓'}
                      </text>
                    </g>
                  ) : null;
                })}
              {!good && t >= bWait && (
                <text x={lineW} y={250} fill={C.coral} fontFamily={MONO} fontWeight={700} fontSize={34} textAnchor="end" opacity={eOut(k(t, bWait, bWait + 0.3))}>
                  {'…'.repeat(1 + (Math.floor(t * 3) % 3))} wait
                </text>
              )}
            </svg>
          </div>
        )}
      </div>
    );
  };
  // bars: shares per view (A 2.4 %, B 0.17 %), linear scale so the gap is honest
  const hA = 620 * eOutExpo(k(t, n1 - 0.25, n1 + 0.5));
  const hB = 620 * (0.17 / 2.4) * eOutExpo(k(t, n2 - 0.1, n2 + 0.4));
  const base = 1500;
  const roll = (to: number, at: number, dp: number) => (to * eOutExpo(k(t, at - 0.2, at + 0.45))).toFixed(dp);
  const stamp = eBack(k(t, x14, x14 + 0.3));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.74} />
      <div style={{position: 'absolute', left: 80, top: 430 - 230 * up, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.dim, opacity: 1 - up}}>TWO OF MY VIDEOS · SAME LENGTH</div>
      {card(0, inA, focusA)}
      {card(1, inB, focusB)}
      {up > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: up}}>
          <div style={{position: 'absolute', left: 80, top: 560, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.dim}}>SHARED · PER VIEW · TIKTOK</div>
          {[
            {x: 170, h: hA, col: C.lime, label: `${roll(2.4, n1, 1)}%`, show: t >= n1 - 0.25},
            {x: 650, h: Math.max(hB, t >= n2 - 0.1 ? 6 : 0), col: C.coral, label: `${roll(0.17, n2, 2)}%`, show: t >= n2 - 0.1},
          ].map((bar, i) => (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: bar.x, top: base - bar.h, width: 260, height: bar.h, borderRadius: '18px 18px 4px 4px', background: bar.col, boxShadow: i === 0 ? '0 0 60px rgba(198,255,61,0.25)' : undefined}} />
              {bar.show && (
                <div style={{position: 'absolute', left: bar.x - 40, width: 340, top: base - bar.h - 150, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 112, letterSpacing: -4, color: bar.col, fontVariantNumeric: 'tabular-nums'}}>{bar.label}</div>
              )}
            </React.Fragment>
          ))}
          <div style={{position: 'absolute', left: 0, right: 0, top: base, height: 4, background: 'rgba(255,255,255,0.3)'}} />
          {['A · PAYS OFF', 'B · MAKES YOU WAIT'].map((s, i) => (
            <div key={s} style={{position: 'absolute', left: i ? 600 : 120, width: 360, top: base + 30, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: C.dim}}>
              {s}
            </div>
          ))}
          {stamp > 0 && (
            <div style={{position: 'absolute', left: 700, top: 980, transform: `scale(${stamp}) rotate(-8deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -4, color: C.lime, textShadow: '0 14px 40px rgba(0,0,0,0.6)'}}>×14</div>
          )}
        </div>
      )}
    </div>
  );
};

/* ───────────── the twist: "dirty" is struck out, "promise kept" stamps in ───────────── */
export const Twist: React.FC<{t: number; a: number; strike: number; promise: number; b: number}> = ({t, a, strike, promise, b}) => {
  const o = life(t, a, b, 0.08, 0.2);
  if (o <= 0) return null;
  const hit = eBack(k(t, a, a + 0.3));
  const line = eOut(k(t, strike, strike + 0.3));
  const fall = eInOut(k(t, strike + 0.45, strike + 1.0));
  const kept = eBack(k(t, promise, promise + 0.32));
  const glow = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, background: C.bg}}>
      <Plate t={t} dim={0.8} />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 46%, rgba(217,169,58,${0.22 * kept}) 0%, rgba(0,0,0,0) 60%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', transform: `scale(${0.7 + 0.3 * hit})`}}>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: SANS, fontWeight: 900, fontSize: 230, letterSpacing: -9, lineHeight: 0.9, color: C.text, transform: `translateY(${fall * 520}px) rotate(${fall * 14}deg)`, opacity: 1 - fall}}>
          DIRTY
          <div style={{position: 'absolute', left: -20, top: '50%', height: 26, width: `${(100 + 8) * line}%`, background: C.coral, borderRadius: 13, transform: 'rotate(-4deg)'}} />
        </div>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 230, letterSpacing: -9, lineHeight: 0.95, color: C.lime}}>TRICK</div>
      </div>
      {kept > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${kept}) rotate(-5deg)`, border: `8px solid ${C.lime}`, borderRadius: 22, padding: '18px 40px', fontFamily: MONO, fontWeight: 700, fontSize: 76, letterSpacing: 6, color: C.lime, boxShadow: `0 0 ${50 * glow}px rgba(198,255,61,0.35)`, background: 'rgba(14,15,18,0.6)'}}>
            ✓ PROMISE KEPT
          </div>
        </div>
      )}
    </div>
  );
};

/* ───────────── a hook you never pay off isn't a trick, it's a lie (card flip) ───────────── */
export const TrickLie: React.FC<{t: number; a: number; flip: number; feel: number; b: number}> = ({t, a, flip, feel, b}) => {
  const o = life(t, a, b, 0.2, 0.18);
  if (o <= 0) return null;
  const f = eInOut(k(t, flip - 0.12, flip + 0.25));
  const rot = 180 * f;
  const front = rot < 90;
  const comments = ['clickbait.', 'so… what was it?', 'skip.'];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.74} />
      <div style={{position: 'absolute', left: 540, top: 820, width: 760, height: 420, transform: `translate(-50%,-50%) perspective(1600px) rotateX(${front ? rot : rot - 180}deg)`, borderRadius: 34, background: front ? C.panel2 : C.coral, border: `4px solid ${front ? C.line : C.coral}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 40px 90px rgba(0,0,0,0.55)'}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: front ? C.dim : C.bg}}>{front ? 'A HOOK YOU NEVER PAY OFF' : 'IS NOT A TRICK. IT IS A'}</div>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 200, letterSpacing: -6, lineHeight: 1, color: front ? C.text : C.bg, marginTop: 10}}>{front ? 'TRICK?' : 'LIE.'}</div>
      </div>
      {comments.map((c, i) => {
        const p = eBack(k(t, feel + i * 0.22, feel + i * 0.22 + 0.3));
        if (p <= 0) return null;
        return (
          <div key={c} style={{position: 'absolute', left: [120, 470, 220][i], top: [1180, 1290, 1420][i], transform: `scale(${p})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 16, background: C.panel, border: `2px solid ${C.line}`, borderRadius: 24, padding: '16px 26px', fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.text, boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>
            <span style={{width: 40, height: 40, borderRadius: 20, background: ['#5A6A88', '#7A5A6A', '#5A7A6A'][i]}} />
            {c}
          </div>
        );
      })}
    </div>
  );
};

/* ───────────── Claude's answer (generic chat UI): every question this video opened, and where it pays off ───────────── */
export type QRow = {q: string; where: string; ok: boolean; at: number};
export const ChatAnswer: React.FC<{t: number; a: number; rows: QRow[]; find: number; broken: number; b: number}> = ({t, a, rows, find, broken, b}) => {
  const o = life(t, a, b, 0.15, 0.2);
  if (o <= 0) return null;
  const hl = eOut(k(t, find, find + 0.3));
  const stamp = eBack(k(t, broken, broken + 0.3));
  const zoom = 1 + 0.03 * eInOut(k(t, a, b));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, background: '#121318', transform: `scale(${zoom})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, borderBottom: `2px solid ${C.line}`}} />
      <div style={{position: 'absolute', left: 72, top: 260, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.dim}}>REPLY · MY-SCRIPT.TXT</div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 330, display: 'flex', flexDirection: 'column', gap: 22}}>
        {rows.map((r, i) => {
          const p = eOutExpo(k(t, r.at, r.at + 0.35));
          const bad = !r.ok;
          const mark = bad ? hl : 0;
          return (
            <div key={i} style={{opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${1 + 0.02 * mark})`, transformOrigin: 'center center', borderRadius: 24, background: bad ? `rgba(255,90,78,${0.08 + 0.14 * mark})` : C.panel2, border: `3px solid ${bad && mark > 0.3 ? C.coral : C.line}`, padding: '26px 30px', display: 'flex', alignItems: 'center', gap: 24}}>
              <div style={{width: 60, height: 60, flex: '0 0 60px', borderRadius: 30, background: r.ok ? C.lime : C.coral, color: C.bg, fontFamily: SANS, fontWeight: 900, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{r.ok ? '✓' : '✕'}</div>
              <div style={{flex: 1}}>
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, lineHeight: 1.12, color: C.text}}>“{r.q}”</div>
                <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 1, color: r.ok ? C.lime : C.coral, marginTop: 8}}>{r.where}</div>
              </div>
            </div>
          );
        })}
      </div>
      {stamp > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${stamp}) rotate(-5deg)`, border: `7px solid ${C.coral}`, borderRadius: 18, padding: '12px 30px', fontFamily: MONO, fontWeight: 700, fontSize: 58, letterSpacing: 5, color: C.coral, background: 'rgba(18,19,24,0.85)'}}>✕ BROKEN PROMISE</div>
        </div>
      )}
    </div>
  );
};
