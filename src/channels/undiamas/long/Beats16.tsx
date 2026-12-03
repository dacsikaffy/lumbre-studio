/**
 * FIRST FRAME long-form beats (16:9) for «YouTube Automation Doesn't Work (What Actually Does)».
 * Each beat is drawn from the global time `t` (seconds) over a live Backdrop and shows ONE idea with ONE hero motion.
 * Numbers are the user's real metrics; everything else is illustration (no brands, no logos, no real UI).
 */
import React from 'react';
import {C, MONO, SANS, clamp01, eBack, eInOut, eOut, eOutExpo, k, life, mulberry} from '../ff/kit';
import wave from './wave.json';

const W = 1920;
const H = 1080;
const shadow = '0 30px 80px rgba(0,0,0,0.55)';
const pop = (t: number, a: number, d = 0.32) => eBack(k(t, a, a + d));
const fade = (t: number, a: number, d = 0.25) => eOut(k(t, a, a + d));

const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.dim, size = 26, style}) => (
  <div style={{fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 4, color, ...style}}>{children}</div>
);
export const Stamp: React.FC<{t: number; a: number; text: string; color?: string; x: number; y: number; size?: number; rot?: number}> = ({t, a, text, color = C.coral, x, y, size = 58, rot = -6}) => {
  const p = eBack(k(t, a, a + 0.28));
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.4 + 0.6 * p}) rotate(${rot}deg)`, opacity: clamp01(p * 1.5), border: `7px solid ${color}`, borderRadius: 16, padding: '8px 28px', fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 6, color, background: 'rgba(14,15,18,0.72)', whiteSpace: 'nowrap', boxShadow: shadow}}>
      {text}
    </div>
  );
};

/* ───────────── cold open · SCRIPT / VOICE / EDIT, each stamped "AI" ───────────── */
export const AllOfIt: React.FC<{t: number; a: number; at: [number, number, number]; b: number}> = ({t, a, at, b}) => {
  const o = life(t, a, b, 0.15, 0.2);
  const items = ['SCRIPT', 'VOICE', 'EDIT'];
  const icons = [
    <svg key="s" width={90} height={90} viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z" fill="none" stroke={C.text} strokeWidth={1.6} /><path d="M9 9h6M9 12h6M9 15h4" stroke={C.text} strokeWidth={1.6} /></svg>,
    <svg key="v" width={90} height={90} viewBox="0 0 24 24"><rect x={9} y={3} width={6} height={11} rx={3} fill="none" stroke={C.text} strokeWidth={1.6} /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke={C.text} strokeWidth={1.6} fill="none" /></svg>,
    <svg key="e" width={90} height={90} viewBox="0 0 24 24"><rect x={3} y={6} width={18} height={12} rx={2} fill="none" stroke={C.text} strokeWidth={1.6} /><path d="M3 10h18M8 6v12M15 10v8" stroke={C.text} strokeWidth={1.4} /></svg>,
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 60}}>
        {items.map((s, i) => {
          const p = pop(t, at[i]);
          const chk = pop(t, at[i] + 0.18, 0.25);
          return (
            <div key={s} style={{width: 380, height: 380, borderRadius: 36, background: C.panel, border: `3px solid ${chk > 0.5 ? C.lime : C.line}`, transform: `translateY(${(1 - p) * 60}px) scale(${0.7 + 0.3 * p})`, opacity: clamp01(p * 1.6), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, boxShadow: shadow, position: 'relative'}}>
              {icons[i]}
              <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.text, letterSpacing: -1}}>{s}</div>
              <div style={{position: 'absolute', top: -26, right: -26, transform: `scale(${chk})`, background: C.lime, color: C.bg, fontFamily: MONO, fontWeight: 700, fontSize: 30, padding: '10px 18px', borderRadius: 14}}>AI ✓</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ───────────── cold open · 70 % gone in one second (kinetic, over Leo) ───────────── */
export const SeventyType: React.FC<{t: number; a: number; one: number; b: number}> = ({t, a, one, b}) => {
  const o = life(t, a, b, 0.12, 0.2);
  if (o <= 0) return null;
  const p = eBack(k(t, a, a + 0.3));
  const n = Math.round(70 * eOutExpo(k(t, a, a + 0.45)));
  return (
    <div style={{position: 'absolute', left: 110, top: 250, opacity: o}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 330, lineHeight: 0.86, letterSpacing: -14, color: C.coral, transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: 'left center', textShadow: '0 16px 60px rgba(0,0,0,0.6)'}}>{n}%</div>
      <div style={{marginTop: 18, fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 7, color: C.text, opacity: fade(t, a + 0.5)}}>OF EVERYONE WHO SAW IT</div>
      <div style={{marginTop: 8, fontFamily: SANS, fontWeight: 900, fontSize: 120, letterSpacing: -4, color: C.text, opacity: fade(t, one - 0.05), transform: `translateY(${(1 - fade(t, one - 0.05)) * 20}px)`}}>
        GONE IN <span style={{color: C.lime}}>ONE SECOND.</span>
      </div>
    </div>
  );
};

/* ───────────── cold open · YOUTUBE AUTOMATION — DOESN'T WORK (right side, over Leo) ───────────── */
export const AutomationTitle: React.FC<{t: number; a: number; stamp: number; b: number}> = ({t, a, stamp, b}) => {
  const o = life(t, a, b, 0.15, 0.2);
  if (o <= 0) return null;
  const w = eOutExpo(k(t, a, a + 0.5));
  return (
    <div style={{position: 'absolute', left: 950, top: 300, opacity: o}}>
      <Label color={C.dim} size={30}>THE PITCH YOU'VE SEEN</Label>
      <div style={{marginTop: 14, fontFamily: SANS, fontWeight: 900, fontSize: 118, lineHeight: 0.95, letterSpacing: -4, color: C.text, clipPath: `inset(0 ${100 - 100 * w}% 0 0)`}}>
        YOUTUBE
        <br />
        AUTOMATION
      </div>
      <Stamp t={t} a={stamp} text="DOESN'T WORK" x={380} y={330} size={64} />
    </div>
  );
};

/* ───────────── cold open · the part you were trying to skip (a SKIP button that won't work) ───────────── */
export const SkipButton: React.FC<{t: number; a: number; skip: number; b: number}> = ({t, a, skip, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const cur = eInOut(k(t, a + 0.2, skip - 0.1));
  const press = Math.sin(Math.PI * k(t, skip - 0.1, skip + 0.15));
  const shake = t > skip && t < skip + 0.45 ? Math.sin((t - skip) * 60) * 10 * (1 - (t - skip) / 0.45) : 0;
  const locked = t >= skip;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 1300 + shake, top: 600, display: 'flex', alignItems: 'center', gap: 18, padding: '20px 34px', borderRadius: 14, background: 'rgba(14,15,18,0.82)', border: `3px solid ${locked ? C.coral : 'rgba(255,255,255,0.4)'}`, transform: `scale(${1 - 0.06 * press})`, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.text, boxShadow: shadow}}>
        {locked ? '🔒' : ''} Skip the hard part
        <svg width={44} height={44} viewBox="0 0 24 24"><path d="M5 5l9 7-9 7zM16 5v14" fill={C.text} stroke={C.text} strokeWidth={1.5} /></svg>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${1760 - 200 * cur} ${860 - 190 * cur}) scale(${1 - 0.1 * press})`}>
          <path d="M0 0 L0 46 L12 35 L21 56 L29 52 L20 32 L36 32 Z" fill="#fff" stroke="#111" strokeWidth={3} />
        </g>
      </svg>
    </div>
  );
};

/* ───────────── 01 · the pitch: a faceless-channel ad, then the pipeline ───────────── */
export const Pitch: React.FC<{t: number; a: number; nodes: number[]; b: number}> = ({t, a, nodes, b}) => {
  const o = life(t, a, b, 0.2, 0.01);
  if (o <= 0) return null;
  // nodes: write, voice, edit, upload, sleep, pays
  const labels = ['WRITES', 'VOICES', 'EDITS', 'UPLOAD', 'SLEEP', 'PAYS'];
  const glyph = ['✎', '◉', '✂', '⇪', '☾', '$'];
  const ad = 1 - eOut(k(t, nodes[0] - 0.6, nodes[0] - 0.2));
  const x0 = 140;
  const gap = 320;
  const N = 160;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* the ad */}
      {ad > 0 && (
        <div style={{position: 'absolute', left: W / 2, top: 520, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * eBack(k(t, a, a + 0.4))})`, opacity: ad * fade(t, a), width: 900, height: 506, borderRadius: 28, background: 'linear-gradient(135deg,#2B2140,#14161C)', border: `3px solid ${C.line}`, boxShadow: shadow, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 30, top: 26, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.bg, background: '#F2C94C', padding: '4px 12px', borderRadius: 6}}>AD</div>
          <div style={{position: 'absolute', left: 60, top: 110, width: 220, height: 220, borderRadius: 110, background: '#2E3442', border: '4px dashed rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 120, color: 'rgba(255,255,255,0.35)'}}>?</div>
          <div style={{position: 'absolute', left: 320, top: 110, right: 40, fontFamily: SANS, fontWeight: 900, fontSize: 70, lineHeight: 1, color: C.text, letterSpacing: -2}}>
            FACELESS
            <br />
            CHANNEL
          </div>
          <div style={{position: 'absolute', left: 320, top: 270, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: '#F2C94C'}}>100% AI. zero effort.*</div>
          <div style={{position: 'absolute', left: 60, bottom: 40, fontFamily: MONO, fontWeight: 500, fontSize: 18, color: C.dim}}>*results not typical. or real.</div>
        </div>
      )}
      {/* the pipeline */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {nodes.slice(1).map((n, i) => {
          const u = eInOut(k(t, n - 0.25, n + 0.05));
          const xa = x0 + i * gap + N;
          const xb = xa + (gap - N) * u;
          return u > 0 ? <line key={i} x1={xa} y1={540} x2={xb} y2={540} stroke={C.lime} strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-t * 70} /> : null;
        })}
      </svg>
      {labels.map((l, i) => {
        const p = pop(t, nodes[i]);
        if (p <= 0) return null;
        const money = i === 5;
        return (
          <div key={l} style={{position: 'absolute', left: x0 + i * gap, top: 540 - N / 2, width: N, height: N, borderRadius: i < 3 ? 32 : N / 2, background: money ? C.lime : C.panel2, border: `4px solid ${money ? C.lime : C.line}`, transform: `scale(${p})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 78, color: money ? C.bg : C.text, boxShadow: shadow}}>
            {glyph[i]}
            <div style={{position: 'absolute', top: N + 24, left: -80, right: -80, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: i < 3 ? C.text : C.dim}}>
              {i < 3 ? `AI ${l}` : l}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ───────────── a delivery truck (side view) ───────────── */
export const Truck: React.FC<{x: number; y: number; s?: number; wheel: number; label?: string; boxOut?: number}> = ({x, y, s = 1, wheel, label = 'AI FULFILLMENT', boxOut = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={150} rx={430} ry={22} fill="rgba(0,0,0,0.45)" />
      <rect x={-420} y={-210} width={560} height={330} rx={20} fill="#ECEAE4" />
      <rect x={-420} y={60} width={560} height={26} fill={C.lime} />
      <path d="M140 -120 L300 -120 L380 -20 L400 20 L400 120 L140 120 Z" fill="#20242E" />
      <path d="M170 -100 L290 -100 L350 -20 L170 -20 Z" fill="#5F7A9A" opacity={0.85} />
      <rect x={-420} y={100} width={820} height={30} rx={10} fill="#16181D" />
      <text x={-140} y={-40} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={62} fill="#16181D" letterSpacing={-1}>
        {label}
      </text>
      <text x={-140} y={10} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={24} fill="#5A5E68" letterSpacing={3}>
        SCRIPT · VOICE · EDIT
      </text>
      {[-280, 260].map((wx) => (
        <g key={wx} transform={`translate(${wx} 132) rotate(${wheel})`}>
          <circle r={64} fill="#0E0F12" />
          <circle r={30} fill="#8A8E99" />
          <rect x={-4} y={-30} width={8} height={60} fill="#0E0F12" />
        </g>
      ))}
      {boxOut > 0 && (
        <g transform={`translate(${-470 - 40 * boxOut} ${40 - 10 * boxOut})`} opacity={boxOut}>
          <rect x={-60} y={-60} width={120} height={110} rx={6} fill="#C9A06A" />
          <rect x={-10} y={-60} width={20} height={110} fill="#E3C58E" />
        </g>
      )}
    </g>
  </svg>
);

/* ───────────── 01 · "It sounds like a business. It's a delivery truck." ───────────── */
export const TruckReveal: React.FC<{t: number; a: number; biz: number; truck: number; b: number}> = ({t, a, biz, truck, b}) => {
  const o = life(t, a, b, 0.15, 0.2);
  if (o <= 0) return null;
  const card = eBack(k(t, a, a + 0.35)) * (1 - eOut(k(t, truck - 0.35, truck - 0.05)));
  const drive = eOutExpo(k(t, truck - 0.45, truck + 0.35));
  const tx = 2400 - 1400 * drive;
  const brake = Math.sin(Math.PI * k(t, truck + 0.15, truck + 0.55)) * 4;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {card > 0 && (
        <div style={{position: 'absolute', left: W / 2, top: 470, transform: `translate(-50%,-50%) scale(${card})`, padding: '40px 70px', borderRadius: 30, background: C.panel, border: `3px solid ${C.line}`, textAlign: 'center', boxShadow: shadow}}>
          <Label>IT SOUNDS LIKE A</Label>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 120, letterSpacing: -4, color: C.text}}>BUSINESS</div>
          <div style={{fontFamily: MONO, fontSize: 24, color: C.dim, opacity: fade(t, biz)}}>CEO · passive income · empire</div>
        </div>
      )}
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${-brake * 0.3}deg)`, transformOrigin: `${tx}px 750px`}}>
        <Truck x={tx} y={700} wheel={-drive * 720} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', opacity: fade(t, truck + 0.1)}}>
        <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.lime, letterSpacing: -3}}>IT'S A DELIVERY TRUCK.</span>
      </div>
    </div>
  );
};

/* ───────────── 02 · warehouse → door: everybody thought the trick was the supplier ───────────── */
const Box: React.FC<{x: number; y: number; s?: number; label?: string; rot?: number}> = ({x, y, s = 1, label, rot = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 150 * s, height: 130 * s, transform: `translate(-50%,-50%) rotate(${rot}deg)`, borderRadius: 8 * s, background: '#C9A06A', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
    <div style={{position: 'absolute', left: '43%', width: '14%', top: 0, bottom: 0, background: '#E3C58E'}} />
    {label && <div style={{position: 'absolute', left: 0, right: 0, top: '58%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26 * s, color: '#3A2A14', letterSpacing: 2}}>{label}</div>}
  </div>
);
const Door: React.FC<{x: number; y: number; open?: number; label?: string; glow?: number}> = ({x, y, open = 0, label, glow = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 230, height: 400, transform: 'translate(-50%,-100%)'}}>
    <div style={{position: 'absolute', inset: 0, background: '#FFF4DC', borderRadius: '10px 10px 0 0', boxShadow: `0 0 ${120 * glow}px rgba(255,236,190,${0.8 * glow})`}} />
    <div style={{position: 'absolute', inset: 0, background: '#3A2A3E', borderRadius: '10px 10px 0 0', transformOrigin: 'left center', transform: `perspective(900px) rotateY(${-70 * open}deg)`, boxShadow: 'inset 0 0 0 8px #4E3A52'}}>
      <div style={{position: 'absolute', right: 22, top: 200, width: 18, height: 18, borderRadius: 9, background: C.gold}} />
    </div>
    <div style={{position: 'absolute', left: -40, right: -40, bottom: -12, height: 12, background: '#2A2D36'}} />
    {label && <div style={{position: 'absolute', left: -100, right: -100, top: -56, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.text}}>{label}</div>}
  </div>
);
export const Route: React.FC<{t: number; a: number; supplier: number; ship: number; never: number; b: number}> = ({t, a, supplier, ship, never, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const glow = 0.5 + 0.5 * Math.sin((t - supplier) * 6);
  const go = eInOut(k(t, ship, ship + 1.6));
  const bx = 520 + (1380 - 520) * go;
  const by = 640 - Math.sin(Math.PI * go) * 120;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* warehouse */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d="M260 760 L260 520 L420 420 L580 520 L580 760 Z" fill={C.panel2} stroke={t >= supplier ? C.lime : C.line} strokeWidth={5} />
        <rect x={360} y={620} width={120} height={140} fill="#0E0F12" />
        <path d="M560 700 Q 960 520 1360 700" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={5} strokeDasharray="16 14" />
      </svg>
      {t >= supplier && <div style={{position: 'absolute', left: 260, top: 380, width: 320, height: 400, boxShadow: `0 0 ${60 + 40 * glow}px rgba(198,255,61,0.25)`, borderRadius: 20, pointerEvents: 'none'}} />}
      <Label color={t >= supplier ? C.lime : C.text} size={28} style={{position: 'absolute', left: 230, top: 800, width: 380, textAlign: 'center'}}>
        THE SUPPLIER
      </Label>
      <Door x={1420} y={760} label="CUSTOMER" />
      {t >= ship - 0.1 && <Box x={bx} y={by} s={0.8} rot={go * 8} />}
      {t >= never && (
        <div style={{position: 'absolute', left: 860, top: 240, display: 'flex', alignItems: 'center', gap: 20, opacity: fade(t, never), transform: `scale(${pop(t, never)})`}}>
          <svg width={110} height={110} viewBox="0 0 24 24">
            <path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5a1.5 1.5 0 0 1 3 0v8M8 13l-2-2a1.5 1.5 0 0 0-2 2l4 5a5 5 0 0 0 4 2h2a5 5 0 0 0 5-5v-2" fill="none" stroke={C.text} strokeWidth={1.4} />
            <path d="M3 3l18 18" stroke={C.coral} strokeWidth={2.4} />
          </svg>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 54, color: C.text}}>never touch the product</div>
        </div>
      )}
    </div>
  );
};

/* ───────────── 02 · they were good at SELLING: product · ad · why someone stops and buys ───────────── */
export const Selling: React.FC<{t: number; a: number; pick: number; ad: number; why: number; stop: number; buy: number; b: number}> = ({t, a, pick, ad, why, stop, buy, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const AD = 'This changed my mornings.';
  const typed = Math.round(AD.length * clamp01((t - ad - 0.1) / 0.7));
  // feed scroll that stops
  const scroll = (t - why) * 900 * (1 - eOut(k(t, stop - 0.3, stop + 0.2)));
  const press = Math.sin(Math.PI * k(t, buy - 0.05, buy + 0.25));
  const col = (i: number, at: number) => ({position: 'absolute' as const, left: 150 + i * 560, top: 300, width: 500, height: 560, opacity: fade(t, at - 0.1), transform: `translateY(${(1 - eOutExpo(k(t, at - 0.1, at + 0.35))) * 60}px)`});
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 90, letterSpacing: -3, color: C.lime, transform: `scale(${pop(t, a, 0.35)})`}}>SELLING.</div>
      {/* 1 · picking the product */}
      <div style={col(0, pick)}>
        <Label size={24} style={{marginBottom: 18}}>PICK THE PRODUCT</Label>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16}}>
          {Array.from({length: 9}, (_, i) => {
            const sel = i === 4 && t >= pick + 0.35;
            return <div key={i} style={{height: 140, borderRadius: 16, background: sel ? '#2C3A1A' : C.panel2, border: `3px solid ${sel ? C.lime : C.line}`, transform: sel ? `scale(${1 + 0.08 * pop(t, pick + 0.35)})` : undefined, opacity: sel || t < pick + 0.35 ? 1 : 0.4}} />;
          })}
        </div>
      </div>
      {/* 2 · writing the ad */}
      <div style={col(1, ad)}>
        <Label size={24} style={{marginBottom: 18}}>WRITE THE AD</Label>
        <div style={{height: 440, borderRadius: 22, background: C.panel, border: `2px solid ${C.line}`, padding: 34}}>
          <div style={{height: 200, borderRadius: 14, background: 'linear-gradient(135deg,#3A4256,#1E222C)'}} />
          <div style={{marginTop: 26, fontFamily: SANS, fontWeight: 800, fontSize: 40, lineHeight: 1.15, color: C.text}}>
            {AD.slice(0, typed)}
            {typed < AD.length && t > ad && <span style={{color: C.lime}}>|</span>}
          </div>
        </div>
      </div>
      {/* 3 · knowing why somebody stops scrolling and clicks buy */}
      <div style={col(2, why)}>
        <Label size={24} style={{marginBottom: 18}}>KNOW WHY THEY STOP</Label>
        <div style={{position: 'relative', height: 440, borderRadius: 22, background: '#0B0C0F', border: `2px solid ${C.line}`, overflow: 'hidden'}}>
          {Array.from({length: 7}, (_, i) => {
            const y = ((i * 160 - scroll) % 1120 + 1120) % 1120 - 280;
            const hero = i === 3;
            return <div key={i} style={{position: 'absolute', left: 24, right: 24, top: y, height: 140, borderRadius: 14, background: hero ? '#24301A' : C.panel2, border: hero ? `3px solid ${C.lime}` : 'none'}} />;
          })}
          {t >= buy - 0.4 && (
            <div style={{position: 'absolute', left: '50%', bottom: 40, transform: `translateX(-50%) scale(${pop(t, buy - 0.4) * (1 - 0.08 * press)})`, background: C.lime, color: C.bg, fontFamily: SANS, fontWeight: 900, fontSize: 44, padding: '14px 56px', borderRadius: 999}}>BUY</div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ───────────── 02 · "Dropshipping was just how the box got to the door." ───────────── */
export const Doorstep: React.FC<{t: number; a: number; land: number; b: number}> = ({t, a, land, b}) => {
  const o = life(t, a, b, 0.15, 0.2);
  if (o <= 0) return null;
  const drop = eOutExpo(k(t, a, land));
  const by = 200 + (680 - 200) * drop;
  const squash = Math.sin(Math.PI * k(t, land, land + 0.25)) * 0.12;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Door x={1080} y={760} glow={0.3} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 770, height: 14, background: '#2A2D36'}} />
      <div style={{position: 'absolute', left: 780, top: by, transform: `scaleY(${1 - squash}) scaleX(${1 + squash})`, transformOrigin: 'center bottom'}}>
        <Box x={0} y={0} s={1.2} />
      </div>
      <div style={{position: 'absolute', left: 200, top: 300, width: 520}}>
        <Label>DROPSHIPPING WAS</Label>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 78, lineHeight: 1.02, letterSpacing: -2, color: C.text, marginTop: 10, opacity: fade(t, land - 0.3)}}>
          just how the <span style={{color: C.lime}}>box</span> got to the door.
        </div>
      </div>
    </div>
  );
};

/* ───────────── 02 · the ones who failed had the same everything ───────────── */
export const SameStores: React.FC<{t: number; a: number; ticks: number[]; never: number; b: number}> = ({t, a, ticks, never, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const rows = ['SAME WAREHOUSE', 'SAME APPS', 'SAME SUPPLIER'];
  const store = (i: number) => {
    const failed = i === 1;
    const lost = failed ? eOut(k(t, never, never + 0.5)) : 0;
    const sold = !failed && t >= never ? eOutExpo(k(t, never, never + 0.7)) : 0;
    return (
      <div key={i} style={{position: 'absolute', left: i ? 1000 : 160, top: 230, width: 760, height: 620, borderRadius: 30, background: C.panel, border: `3px solid ${lost > 0.5 ? C.coral : sold > 0.5 ? C.lime : C.line}`, padding: 46, boxShadow: shadow, opacity: fade(t, a + i * 0.15), filter: `saturate(${1 - 0.6 * lost})`}}>
        <Label size={26} color={C.text}>STORE {i ? 'B' : 'A'}</Label>
        <div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 22}}>
          {rows.map((r, j) => (
            <div key={r} style={{display: 'flex', alignItems: 'center', gap: 20, fontFamily: SANS, fontWeight: 800, fontSize: 42, color: C.text, opacity: fade(t, ticks[j] - 0.05)}}>
              <span style={{width: 50, height: 50, borderRadius: 25, background: C.lime, color: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, transform: `scale(${pop(t, ticks[j])})`}}>✓</span>
              {r.replace('SAME ', '').toLowerCase()}
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 46, right: 46, bottom: 50}}>
          <Label size={22}>SALES</Label>
          <div style={{marginTop: 12, height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.08)'}}>
            <div style={{height: 24, borderRadius: 12, width: `${failed ? 6 : 8 + 82 * sold}%`, background: failed ? C.coral : C.lime}} />
          </div>
          {failed && lost > 0 && <div style={{marginTop: 14, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: C.coral, opacity: lost}}>never learned to sell</div>}
        </div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {store(0)}
      {store(1)}
      <div style={{position: 'absolute', left: 920, top: 500, fontFamily: SANS, fontWeight: 900, fontSize: 90, color: C.dim}}>=</div>
    </div>
  );
};

/* ───────────── 02 · AI is fulfillment: the box is the video, the door is a phone, and the viewer swipes ───────────── */
export const AiBox: React.FC<{t: number; a: number; screen: number; swipe: number; b: number}> = ({t, a, screen, swipe, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const go = eInOut(k(t, a + 0.3, screen));
  const bx = 420 + (1220 - 420) * go;
  const by = 560 - Math.sin(Math.PI * go) * 120;
  const inside = t >= screen;
  const sw = eInOut(k(t, swipe, swipe + 0.45));
  const thumb = eInOut(k(t, swipe - 0.2, swipe + 0.4));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 200, top: 200, width: 560}}>
        <Label>AI IS</Label>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 100, letterSpacing: -3, color: C.lime, lineHeight: 1}}>FULFILLMENT.</div>
        <div style={{marginTop: 16, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.text, opacity: fade(t, screen - 0.2)}}>It gets the video onto the screen.</div>
      </div>
      {/* phone */}
      <div style={{position: 'absolute', left: 1220, top: 540, width: 330, height: 640, transform: 'translate(-50%,-50%)', borderRadius: 50, background: '#0A0B0D', border: '6px solid #2C2F37', boxShadow: shadow, overflow: 'hidden'}}>
        {inside && (
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${-sw * 640}px)`}}>
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#20263A,#0E0F12)'}} />
            <div style={{position: 'absolute', left: 30, right: 30, top: 260, height: 120, borderRadius: 10, background: '#C9A06A', opacity: 0.9}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, color: '#3A2A14'}}>YOUR VIDEO</div>
          </div>
        )}
        {inside && <div style={{position: 'absolute', inset: 0, transform: `translateY(${640 - sw * 640}px)`, background: 'linear-gradient(160deg,#3A2030,#0E0F12)'}} />}
      </div>
      {!inside && <Box x={bx} y={by} s={0.9} label="AI" rot={go * 10} />}
      {t >= swipe - 0.25 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${1300} ${760 - thumb * 380}) rotate(-10)`} opacity={1 - k(t, swipe + 0.5, swipe + 0.7)}>
            <rect x={-38} y={-10} width={76} height={170} rx={38} fill="#D9A27E" />
            <rect x={-28} y={-2} width={56} height={52} rx={22} fill="#F3D2BC" />
          </g>
        </svg>
      )}
      {t >= swipe + 0.3 && (
        <div style={{position: 'absolute', left: 1420, top: 290, transform: `scale(${pop(t, swipe + 0.3)})`, fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: C.coral, background: 'rgba(14,15,18,0.8)', padding: '8px 18px', borderRadius: 10, border: `3px solid ${C.coral}`}}>
          SWIPED
        </div>
      )}
    </div>
  );
};

/* ───────────── "I learned that three times": three slots (overlay) ───────────── */
export const Slots: React.FC<{t: number; a: number; b: number; filled?: number[]; x?: number; y?: number}> = ({t, a, b, filled = [], x = 1260, y = 300}) => {
  const o = life(t, a, b, 0.25, 0.25);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: 26, opacity: o}}>
      {[1, 2, 3].map((n, i) => {
        const p = pop(t, a + i * 0.12);
        const f = filled[i] !== undefined && t >= filled[i];
        return (
          <div key={n} style={{width: 150, height: 150, borderRadius: 26, transform: `scale(${p})`, border: `5px ${f ? 'solid' : 'dashed'} ${f ? C.coral : 'rgba(255,255,255,0.4)'}`, background: f ? 'rgba(255,90,78,0.16)' : 'rgba(14,15,18,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 90, color: f ? C.coral : C.text}}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

/* ───────────── 03 · bad-frame callouts (overlay on the 3D old frame) ───────────── */
export const Callout16: React.FC<{t: number; a: number; cx: number; cy: number; rx: number; ry: number; label: string; tag: {x: number; y: number}; out: number}> = ({t, a, cx, cy, rx, ry, label, tag, out}) => {
  const draw = eOut(k(t, a, a + 0.45));
  const o = 1 - eOut(k(t, out, out + 0.25));
  if (t < a || o <= 0) return null;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={C.coral} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1.08 1" strokeDashoffset={1.08 - 1.08 * draw} transform={`rotate(-4 ${cx} ${cy})`} />
      </svg>
      <div style={{position: 'absolute', left: tag.x, top: tag.y, transform: `translate(-50%,-50%) scale(${pop(t, a + 0.2)})`, opacity: o, background: C.coral, color: C.bg, fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 2, padding: '8px 20px', borderRadius: 12, whiteSpace: 'nowrap', boxShadow: shadow}}>
        ✕ {label}
      </div>
    </>
  );
};

/* ───────────── 03 · 70 % gone before the first second ended (the curve) ───────────── */
export const Cliff16: React.FC<{t: number; a: number; drop: number; b: number}> = ({t, a, drop, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const x0 = 260;
  const x1 = 1660;
  const y0 = 260;
  const y1 = 820;
  const sx = (s: number) => x0 + ((x1 - x0) * s) / 5;
  const sy = (p: number) => y1 - ((y1 - y0) * p) / 100;
  const draw = eInOut(k(t, a + 0.2, drop + 0.9));
  const pts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const s = (i / 100) * 5 * draw;
    const p = s < 0.08 ? 100 : s < 1 ? 100 - 70 * (1 - Math.pow(1 - (s - 0.08) / 0.92, 3)) : 30 - 4 * (s - 1) / 4;
    pts.push(`${sx(s).toFixed(1)},${sy(p).toFixed(1)}`);
  }
  const big = eBack(k(t, drop, drop + 0.35));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2, 3, 4, 5].map((s) => (
          <g key={s}>
            <line x1={sx(s)} y1={y0} x2={sx(s)} y2={y1} stroke="rgba(255,255,255,0.07)" strokeWidth={2} />
            <text x={sx(s)} y={y1 + 46} fill={C.dim} fontFamily={MONO} fontWeight={700} fontSize={26} textAnchor="middle">{`${s}s`}</text>
          </g>
        ))}
        <line x1={x0} y1={y1} x2={x1} y2={y1} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        <rect x={sx(0)} y={y0} width={sx(1) - sx(0)} height={y1 - y0} fill="rgba(255,90,78,0.08)" opacity={fade(t, drop - 0.2)} />
        <polyline points={pts.join(' ')} fill="none" stroke={C.coral} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <Label style={{position: 'absolute', left: x0, top: 200}}>VIEWERS STILL WATCHING · MY OLD FRAME 0001</Label>
      {big > 0 && (
        <div style={{position: 'absolute', left: sx(1.4), top: sy(70), transform: `scale(${big})`, transformOrigin: 'left center', fontFamily: SANS, fontWeight: 900, fontSize: 200, letterSpacing: -8, color: C.coral, textShadow: '0 16px 50px rgba(0,0,0,0.6)'}}>
          −70%
        </div>
      )}
    </div>
  );
};

/* ───────────── 03 · AI can make a frame; it can't tell you which frame stops a thumb ───────────── */
export const WhichFrame: React.FC<{t: number; a: number; stops: number; b: number}> = ({t, a, stops, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const R = mulberry(11);
  const tones = Array.from({length: 14}, () => [`hsl(${210 + R() * 60},22%,${14 + R() * 14}%)`, `hsl(${200 + R() * 80},30%,${24 + R() * 18}%)`]);
  const stopK = eOut(k(t, stops - 0.5, stops + 0.15));
  const off = (t - a) * 520 * (1 - stopK) + stopK * 0;
  const centre = 6;
  const settle = stops - 0.5;
  const base = (settle - a) * 520;
  const x = (i: number) => 160 + i * 270 - (stopK < 1 ? off : base) + (stopK >= 1 ? 0 : 0);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center'}}>
        <Label>AI CAN MAKE A FRAME</Label>
      </div>
      {tones.map(([c1, c2], i) => {
        const hx = x(i);
        if (hx < -300 || hx > W + 100) return null;
        const hero = i === centre && t >= stops;
        return (
          <div key={i} style={{position: 'absolute', left: hx, top: 300, width: 240, height: 426, borderRadius: 18, background: `linear-gradient(160deg,${c1},${c2})`, border: hero ? `5px solid ${C.lime}` : '3px solid rgba(255,255,255,0.08)', transform: hero ? `scale(${1 + 0.1 * pop(t, stops)})` : undefined, boxShadow: hero ? `0 0 60px rgba(198,255,61,0.35)` : undefined, opacity: t >= stops && !hero ? 0.45 : 1}}>
            <div style={{position: 'absolute', left: 80, top: 150, width: 80, height: 80, borderRadius: 40, background: 'rgba(255,255,255,0.18)'}} />
          </div>
        );
      })}
      {t >= stops && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 780, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.text, opacity: fade(t, stops)}}>
          …but not <span style={{color: C.lime}}>which one stops a thumb.</span>
        </div>
      )}
    </div>
  );
};

/* ───────────── 03 · two: the text (full sentence vs a few words) ───────────── */
const PhoneCard: React.FC<{x: number; y: number; children: React.ReactNode; border?: string; o?: number}> = ({x, y, children, border = C.line, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 380, height: 676, borderRadius: 46, background: '#0A0B0D', border: `5px solid ${border}`, boxShadow: shadow, overflow: 'hidden', opacity: o}}>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#1E2230,#0E0F12)'}} />
    {children}
  </div>
);
export const TextCompare16: React.FC<{t: number; a: number; type0?: number; n1: number; right: number; n2: number; wrong: number; many: number; b: number}> = ({t, a, type0, n1, right, n2, wrong, many, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const SENT = 'Here is everything you need to know before you decide whether this video is worth your time today';
  const words = SENT.split(' ');
  const typed = Math.round(words.length * clamp01((t - (type0 ?? a + 0.2)) / 1.4));
  const allOk = t >= wrong;
  const pile = eInOut(k(t, many, many + 0.6));
  const roll = (to: number, at: number) => Math.round(to * eOutExpo(k(t, at - 0.15, at + 0.5)));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneCard x={300} y={200} border={t >= n1 ? C.coral : C.line}>
        <Label size={20} color={C.coral} style={{position: 'absolute', left: 30, top: 34}}>FULL SENTENCE</Label>
        <div style={{position: 'absolute', left: 30, right: 30, top: 90, fontFamily: SANS, fontWeight: 800, fontSize: 38, lineHeight: 1.18, color: C.text, display: 'flex', flexWrap: 'wrap', gap: '0 10px'}}>
          {words.slice(0, typed).map((w, i) => (
            <span key={i} style={{color: allOk ? C.lime : C.text, transform: `translateY(${pile * (420 - i * 6)}px) rotate(${pile * ((i % 5) - 2) * 8}deg)`, display: 'inline-block', opacity: 1 - 0.3 * pile}}>
              {w}
            </span>
          ))}
        </div>
      </PhoneCard>
      <PhoneCard x={1060} y={200} border={t >= n2 ? C.lime : C.line} o={fade(t, right - 0.1)}>
        <Label size={20} color={C.lime} style={{position: 'absolute', left: 30, top: 34}}>A FEW WORDS</Label>
        <div style={{position: 'absolute', left: 30, right: 30, top: 260, fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1, color: C.text, letterSpacing: -2}}>Watch this.</div>
      </PhoneCard>
      {t >= n1 - 0.15 && (
        <div style={{position: 'absolute', left: 720, top: 420, fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: C.coral, transform: `scale(${pop(t, n1 - 0.15)})`, transformOrigin: 'left center'}}>{roll(28, n1)}%</div>
      )}
      {t >= n2 - 0.15 && (
        <div style={{position: 'absolute', left: 1480, top: 420, fontFamily: SANS, fontWeight: 900, fontSize: 120, letterSpacing: -5, color: C.lime, transform: `scale(${pop(t, n2 - 0.15)})`, transformOrigin: 'left center', lineHeight: 0.95}}>
          {roll(43, n2)}–
          <br />
          {roll(51, n2 + 0.35)}%
        </div>
      )}
      <Label style={{position: 'absolute', left: 720, top: 600, opacity: fade(t, n1 + 0.3)}}>STAYED TO WATCH</Label>
      {allOk && pile < 0.3 && <Label color={C.lime} style={{position: 'absolute', left: 300, top: 896, opacity: fade(t, wrong)}}>✓ NOT WRONG</Label>}
      {pile > 0.3 && <Label color={C.coral} style={{position: 'absolute', left: 300, top: 896, opacity: pile}}>✕ TOO MANY</Label>}
    </div>
  );
};

/* ───────────── 03 · three: two videos, same length → shares (2.4 % vs 0.17 %) ───────────── */
export const TwoVideos16: React.FC<{t: number; a: number; same: number; aOn: number; bOn: number; bars: number; n1: number; n2: number; x14: number; b: number}> = ({t, a, same, aOn, bOn, bars, n1, n2, x14, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const up = eInOut(k(t, bars - 0.1, bars + 0.5));
  const lineW = 520;
  const card = (i: 0 | 1) => {
    const good = i === 0;
    const on = good ? aOn : bOn;
    const prog = clamp01((t - on) / 2.2);
    const pts: string[] = [];
    for (let j = 0; j <= 40; j++) {
      const u = j / 40;
      if (u > prog) break;
      const y = good ? 0.2 + 0.15 * u + 0.05 * Math.sin(u * 18) : 0.2 + 0.6 * (1 - Math.exp(-u * 5));
      pts.push(`${(u * lineW).toFixed(1)},${(y * 240).toFixed(1)}`);
    }
    const focus = good ? t >= aOn && t < bOn : t >= bOn;
    return (
      <div key={i} style={{position: 'absolute', left: good ? 220 : 1020, top: 270, width: 680, height: 540, borderRadius: 30, background: C.panel, border: `3px solid ${focus ? (good ? C.lime : C.coral) : C.line}`, padding: 44, opacity: fade(t, a + i * 0.15) * (1 - up) * (focus || t < aOn ? 1 : 0.5), boxShadow: shadow}}>
        <div style={{display: 'flex', justifyContent: 'space-between'}}>
          <Label size={26} color={C.text}>VIDEO {good ? 'A' : 'B'}</Label>
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.text, padding: '4px 12px', borderRadius: 8, border: `2px solid ${t >= same ? C.text : 'transparent'}`, transform: `scale(${1 + 0.15 * Math.sin(Math.PI * k(t, same, same + 0.35))})`}}>~61 s</div>
        </div>
        <div style={{marginTop: 26, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: good ? C.lime : C.text, lineHeight: 1.05}}>{good ? 'Opens a question, keeps paying it off' : 'Opens on something small, makes you wait'}</div>
        <svg width={lineW} height={260} style={{marginTop: 30, overflow: 'visible'}}>
          <line x1={0} y1={250} x2={lineW} y2={250} stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
          <polyline points={pts.join(' ')} fill="none" stroke={good ? C.lime : C.coral} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    );
  };
  const hA = 470 * eOutExpo(k(t, n1 - 0.25, n1 + 0.5));
  const hB = Math.max(t >= n2 - 0.1 ? 5 : 0, 470 * (0.17 / 2.4) * eOutExpo(k(t, n2 - 0.1, n2 + 0.4)));
  const base = 880;
  const val = (to: number, at: number, dp: number) => (to * eOutExpo(k(t, at - 0.2, at + 0.45))).toFixed(dp);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Label style={{position: 'absolute', left: 220, top: 205, opacity: 1 - up}}>TWO OF MY VIDEOS · SAME LENGTH</Label>
      {card(0)}
      {card(1)}
      {up > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: up}}>
          <Label style={{position: 'absolute', left: 420, top: 215}}>SHARED · PER VIEW</Label>
          {[
            {x: 520, h: hA, col: C.lime, v: `${val(2.4, n1, 1)}%`, show: t >= n1 - 0.25, lab: 'A · PAYS OFF'},
            {x: 1100, h: hB, col: C.coral, v: `${val(0.17, n2, 2)}%`, show: t >= n2 - 0.1, lab: 'B · MAKES YOU WAIT'},
          ].map((bar) => (
            <React.Fragment key={bar.lab}>
              <div style={{position: 'absolute', left: bar.x, top: base - bar.h, width: 300, height: bar.h, borderRadius: '18px 18px 4px 4px', background: bar.col}} />
              {bar.show && <div style={{position: 'absolute', left: bar.x - 60, width: 420, top: base - bar.h - 135, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 110, letterSpacing: -4, color: bar.col}}>{bar.v}</div>}
              <Label size={24} style={{position: 'absolute', left: bar.x - 60, width: 420, top: base + 24, textAlign: 'center'}}>{bar.lab}</Label>
            </React.Fragment>
          ))}
          <div style={{position: 'absolute', left: 380, right: 380, top: base, height: 4, background: 'rgba(255,255,255,0.3)'}} />
          {t >= x14 && <div style={{position: 'absolute', left: 1460, top: 420, transform: `scale(${pop(t, x14)}) rotate(-8deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 170, letterSpacing: -5, color: C.lime, textShadow: '0 14px 40px rgba(0,0,0,0.6)'}}>×14</div>}
        </div>
      )}
    </div>
  );
};

/* ───────────── 03 · same tools, same voice, same AI — the only difference was the story ───────────── */
export const SameSame: React.FC<{t: number; a: number; at: number[]; story: number; b: number}> = ({t, a, at, story, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const rows = ['TOOLS', 'VOICE', 'AI'];
  const st = pop(t, story);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {rows.map((r, i) => (
        <div key={r} style={{position: 'absolute', left: 0, right: 0, top: 250 + i * 130, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60, opacity: fade(t, at[i] - 0.05) * (t >= story ? 0.35 : 1), transform: `translateY(${(1 - fade(t, at[i] - 0.05)) * 30}px)`}}>
          <div style={{width: 420, textAlign: 'right', fontFamily: SANS, fontWeight: 900, fontSize: 84, color: C.text}}>{r}</div>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 84, color: C.dim}}>=</div>
          <div style={{width: 420, fontFamily: SANS, fontWeight: 900, fontSize: 84, color: C.text}}>{r}</div>
        </div>
      ))}
      {st > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 660, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60, transform: `scale(${0.8 + 0.2 * st})`}}>
          <div style={{width: 420, textAlign: 'right', fontFamily: SANS, fontWeight: 900, fontSize: 120, color: C.lime}}>STORY</div>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 120, color: C.coral}}>≠</div>
          <div style={{width: 420, fontFamily: SANS, fontWeight: 900, fontSize: 120, color: C.coral, textDecoration: 'line-through', textDecorationThickness: 10}}>STORY</div>
        </div>
      )}
    </div>
  );
};

/* ───────────── 04 · a skill card (STORY / PACING / EDITING) ───────────── */
export const SkillCard: React.FC<{t: number; a: number; b: number; n: string; title: string; line: string}> = ({t, a, b, n, title, line}) => {
  const o = life(t, a, b, 0.15, 0.25);
  if (o <= 0) return null;
  const p = eBack(k(t, a, a + 0.4));
  const w = eOutExpo(k(t, a + 0.15, a + 0.7));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `scale(${0.75 + 0.25 * p})`, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: MONO, fontWeight: 700, fontSize: 60, color: C.bg, background: C.lime, padding: '6px 30px', borderRadius: 14}}>{n}</div>
        <div style={{marginTop: 20, fontFamily: SANS, fontWeight: 900, fontSize: 230, letterSpacing: -10, lineHeight: 0.9, color: C.text, clipPath: `inset(0 ${100 - 100 * w}% 0 0)`}}>{title}</div>
        <Label size={32} style={{marginTop: 26, opacity: fade(t, a + 0.5)}}>{line}</Label>
      </div>
    </div>
  );
};

/* ───────────── 04 · story = a chain of promises on the timeline ───────────── */
export const StoryChain: React.FC<{t: number; a: number; q1: number; pay: number; q2: number; leave: number; b: number}> = ({t, a, q1, pay, q2, leave, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const x0 = 220;
  const x1 = 1700;
  const yL = 640;
  const sx = (s: number) => x0 + ((x1 - x0) * s) / 60;
  const viewer = eInOut(k(t, a, b)) * 60;
  const nodes = [
    {s: 1, ch: '?', at: q1, lime: false},
    {s: 9, ch: '✓', at: pay, lime: true},
    {s: 10, ch: '?', at: q2, lime: false},
    {s: 24, ch: '✓', at: q2 + 0.7, lime: true},
    {s: 25, ch: '?', at: q2 + 0.9, lime: false},
    {s: 41, ch: '✓', at: leave, lime: true},
    {s: 42, ch: '?', at: leave + 0.15, lime: false},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Label style={{position: 'absolute', left: x0, top: 300}}>EVERY VIDEO IS A QUESTION YOU PROMISE TO ANSWER</Label>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <line x1={x0} y1={yL} x2={x1} y2={yL} stroke="rgba(255,255,255,0.25)" strokeWidth={6} strokeLinecap="round" />
        {[0, 15, 30, 45, 60].map((s) => (
          <text key={s} x={sx(s)} y={yL + 70} fill={C.dim} fontFamily={MONO} fontWeight={700} fontSize={26} textAnchor="middle">{`0:${String(s).padStart(2, '0')}`.replace('0:60', '1:00')}</text>
        ))}
        {nodes.slice(0, -1).map((n, i) => {
          const nx = nodes[i + 1];
          if (!(n.ch === '?' && nx.ch === '✓')) return null;
          const u = eInOut(k(t, n.at, nx.at));
          return <path key={i} d={`M ${sx(n.s)} ${yL - 70} Q ${(sx(n.s) + sx(nx.s)) / 2} ${yL - 70 - 120 * u} ${sx(n.s) + (sx(nx.s) - sx(n.s)) * u} ${yL - 70}`} fill="none" stroke={C.lime} strokeWidth={5} strokeDasharray="12 10" opacity={u > 0 ? 0.85 : 0} />;
        })}
        <circle cx={sx(viewer)} cy={yL} r={16} fill={C.text} />
      </svg>
      {nodes.map((n, i) => {
        const p = pop(t, n.at);
        if (p <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: sx(n.s), top: yL - 70, width: 84, height: 84, transform: `translate(-50%,-50%) scale(${p})`, borderRadius: n.lime ? 42 : 20, background: n.lime ? C.lime : 'rgba(14,15,18,0.85)', border: n.lime ? 'none' : `5px solid ${C.lime}`, color: n.lime ? C.bg : C.lime, fontFamily: SANS, fontWeight: 900, fontSize: 54, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {n.ch}
          </div>
        );
      })}
    </div>
  );
};

/* ───────────── 04 · "A video isn't information. It's a promise you keep." (right side, over Leo) ───────────── */
export const PromiseType: React.FC<{t: number; a: number; info: number; promise: number; over: number; b: number}> = ({t, a, info, promise, over, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const strike = eOut(k(t, info + 0.45, info + 0.75));
  const spin = (t - over) * 220;
  return (
    <div style={{position: 'absolute', left: 1010, top: 260, width: 820, opacity: o}}>
      <div style={{position: 'relative', display: 'inline-block', fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: -3, color: C.text, opacity: fade(t, info - 0.1) * (1 - 0.5 * strike)}}>
        INFORMATION
        <div style={{position: 'absolute', left: -10, top: '52%', height: 14, width: `${108 * strike}%`, background: C.coral, borderRadius: 7, transform: 'rotate(-3deg)'}} />
      </div>
      {t >= promise - 0.1 && (
        <div style={{marginTop: 20, display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${pop(t, promise - 0.1)})`, transformOrigin: 'left center'}}>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 130, letterSpacing: -5, color: C.lime}}>A PROMISE</div>
          {t >= over && (
            <svg width={120} height={120} viewBox="-60 -60 120 120" style={{transform: `rotate(${spin}deg)`}}>
              <path d="M 0 -40 A 40 40 0 1 1 -38 -12" fill="none" stroke={C.lime} strokeWidth={10} strokeLinecap="round" />
              <path d="M -52 -20 L -38 -12 L -30 -28" fill="none" stroke={C.lime} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      )}
      <Label size={30} style={{marginTop: 10, opacity: fade(t, promise + 0.4)}}>YOU KEEP, OVER AND OVER</Label>
    </div>
  );
};

/* ───────────── 04 · nothing goes eight seconds without a hit (heartbeat) ───────────── */
export const Heartbeat16: React.FC<{t: number; a: number; eight: number; hit: number; b: number}> = ({t, a, eight, hit, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const x0 = 160;
  const x1 = 1760;
  const y = 560;
  const draw = clamp01((t - a) / (b - a)) * 1.25;
  const beats = [0.12, 0.38, 0.64, 0.9];
  const pts: string[] = [];
  for (let i = 0; i <= 400; i++) {
    const u = i / 400;
    if (u > draw) break;
    let v = 0;
    for (const bt of beats) {
      const d = (u - bt) * 60;
      v += Math.abs(d) < 1 ? (d < -0.4 ? -0.25 : d < 0 ? 1 : d < 0.4 ? -0.6 : 0.15) * (1 - Math.abs(d) * 0.3) : 0;
    }
    pts.push(`${(x0 + (x1 - x0) * u).toFixed(1)},${(y - v * 170).toFixed(1)}`);
  }
  const br = eOut(k(t, eight, eight + 0.4));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <polyline points={pts.join(' ')} fill="none" stroke={C.lime} strokeWidth={7} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 12px rgba(198,255,61,0.5))'}} />
        {br > 0 &&
          beats.slice(0, -1).map((bt, i) => {
            const xa = x0 + (x1 - x0) * bt + 20;
            const xb = x0 + (x1 - x0) * beats[i + 1] - 20;
            return (
              <g key={i} opacity={br}>
                <path d={`M ${xa} ${y + 120} L ${xa} ${y + 140} L ${xb} ${y + 140} L ${xb} ${y + 120}`} fill="none" stroke={C.text} strokeWidth={4} />
                <text x={(xa + xb) / 2} y={y + 190} fill={C.text} fontFamily={MONO} fontWeight={700} fontSize={30} textAnchor="middle">≤ 8s</text>
              </g>
            );
          })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 76, color: C.text, opacity: fade(t, a + 0.2)}}>
        never 8 seconds without a <span style={{color: C.lime, display: 'inline-block', transform: `scale(${1 + 0.15 * Math.sin(Math.PI * k(t, hit, hit + 0.3))})`}}>hit.</span>
      </div>
    </div>
  );
};

/* ───────────── 04 · my real voiceover: the pauses snap shut (raw narration, measured) ───────────── */
export const Waveform: React.FC<{t: number; a: number; snap: number; feel: number; b: number}> = ({t, a, snap, feel, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const amp = (wave as {amp: number[]}).amp;
  const gaps = (wave as {gaps: number[][]}).gaps;
  const bps = (wave as {binsPerSec: number}).binsPerSec;
  const total = amp.length / bps;
  const close = eInOut(k(t, snap, snap + 0.8));
  // time compression: each gap longer than 0.35 s shrinks to 0.35 s as `close` → 1
  const removed = gaps.reduce((s, [g0, g1]) => s + (g1 - g0 - 0.35), 0) * close;
  const mapT = (s: number) => {
    let out = s;
    for (const [g0, g1] of gaps) {
      const cut = (g1 - g0 - 0.35) * close;
      if (s > g1) out -= cut;
      else if (s > g0 + 0.35) out -= Math.min(cut, s - g0 - 0.35);
    }
    return out;
  };
  const x0 = 160;
  const width = 1600;
  const scale = width / total;
  const y = 560;
  const beat = t >= feel ? 1 + 0.08 * Math.max(0, Math.sin((t - feel) * 9)) : 1;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Label style={{position: 'absolute', left: x0, top: 250}}>MY VOICEOVER · RAW · FIRST 12 SECONDS</Label>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {amp.map((v, i) => {
          const s = i / bps;
          const x = x0 + mapT(s) * scale;
          const h = Math.max(3, v * 300) * beat;
          return <rect key={i} x={x} y={y - h / 2} width={Math.max(2, scale / bps - 3)} height={h} rx={2} fill={close > 0.5 ? C.lime : C.text} opacity={0.9} />;
        })}
        {gaps.map(([g0, g1], i) => {
          const xa = x0 + mapT(g0 + 0.02) * scale;
          const xb = x0 + mapT(g1 - 0.02) * scale;
          return <rect key={i} x={xa} y={y - 170} width={Math.max(0, xb - xa)} height={340} fill="rgba(255,90,78,0.22)" stroke={C.coral} strokeWidth={3} opacity={(1 - close) * fade(t, a + 0.6)} rx={10} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: x0, top: 780, fontFamily: SANS, fontWeight: 900, fontSize: 56, color: close > 0.5 ? C.lime : C.coral}}>
        {close > 0.5 ? `pauses → ⅓ second (−${removed.toFixed(1)} s here)` : 'every pause > ⅓ second'}
      </div>
      {t >= feel && <div style={{position: 'absolute', right: 160, top: 780, fontFamily: SANS, fontWeight: 900, fontSize: 56, color: C.text, opacity: fade(t, feel)}}>you <span style={{color: C.lime}}>feel</span> it.</div>}
    </div>
  );
};

/* ───────────── 04 · the first draft is never the video: cut everything a stranger wouldn't wait for ───────────── */
export const DraftCut: React.FC<{t: number; a: number; cut: number; b: number}> = ({t, a, cut, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const lines = [0.92, 0.8, 0.88, 0.6, 0.95, 0.7, 0.84, 0.66, 0.9, 0.75, 0.58];
  const keepFrom = 6;
  const sc = eInOut(k(t, cut - 0.25, cut + 0.55));
  const gone = eInOut(k(t, cut + 0.4, cut + 1.0));
  const rise = eInOut(k(t, cut + 0.8, cut + 1.4));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 600, top: 120, width: 720, height: 840, borderRadius: 24, background: '#EDEBE5', boxShadow: shadow, padding: '60px 70px', overflow: 'hidden'}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: rise > 0.5 ? '#3E6B00' : '#8A8E99'}}>{rise > 0.5 ? 'THE VIDEO' : 'DRAFT 1'}</div>
        {lines.map((w, i) => {
          const cutLine = i < keepFrom;
          const y = cutLine ? gone * -600 : -rise * keepFrom * 62;
          return <div key={i} style={{marginTop: 26, height: 22, width: `${w * 100}%`, borderRadius: 11, background: cutLine ? '#B9BCC4' : '#16181D', transform: `translateY(${y}px) rotate(${cutLine ? gone * (i % 2 ? 6 : -5) : 0}deg)`, opacity: cutLine ? 1 - gone : 1}} />;
        })}
      </div>
      {/* the cut line and scissors */}
      {t >= cut - 0.3 && gone < 1 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <line x1={560} y1={572} x2={560 + 800 * sc} y2={572} stroke={C.coral} strokeWidth={5} strokeDasharray="16 10" />
          <g transform={`translate(${560 + 800 * sc} 572) rotate(${Math.sin(t * 40) * 10})`}>
            <circle cx={-26} cy={-22} r={16} fill="none" stroke={C.text} strokeWidth={6} />
            <circle cx={-26} cy={22} r={16} fill="none" stroke={C.text} strokeWidth={6} />
            <path d="M-14 -14 L30 6 M-14 14 L30 -6" stroke={C.text} strokeWidth={6} strokeLinecap="round" />
          </g>
        </svg>
      )}
      <div style={{position: 'absolute', left: 120, top: 380, width: 420, fontFamily: SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: C.text, opacity: fade(t, a + 0.3)}}>
        The first draft is <span style={{color: C.coral}}>never</span> the video.
      </div>
      <div style={{position: 'absolute', left: 1380, top: 420, width: 440, fontFamily: SANS, fontWeight: 900, fontSize: 52, lineHeight: 1.08, color: C.lime, opacity: fade(t, cut + 0.9)}}>What's left after you cut what a stranger wouldn't wait for.</div>
    </div>
  );
};

/* ───────────── 04 · the prompt (generic chat UI, not a copy of any product) and the cut it leads to ───────────── */
export const PromptCut: React.FC<{t: number; a: number; type0: number; type1: number; answer: number; cut: number; b: number; prompt: string}> = ({t, a, type0, type1, answer, cut, b, prompt}) => {
  const o = life(t, a, b, 0.15, 0.2);
  if (o <= 0) return null;
  const n = Math.round(prompt.length * clamp01((t - type0) / (type1 - type0)));
  const sent = eOut(k(t, type1 + 0.1, type1 + 0.4));
  const ans = eOutExpo(k(t, answer, answer + 0.4));
  const cutK = eInOut(k(t, cut, cut + 0.7));
  const caret = Math.floor(t * 2.2) % 2 === 0;
  const scriptLines = [0.9, 0.74, 0.86, 0.62, 0.92, 0.7, 0.8, 0.66];
  const mark = 4;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, background: '#121318'}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 320, borderRight: `2px solid ${C.line}`, background: '#0F1014'}}>
        <Label size={22} style={{position: 'absolute', left: 40, top: 220}}>NEW CHAT</Label>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: 40, top: 290 + i * 60, width: 200 - i * 24, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.08)'}} />
        ))}
      </div>
      {/* the script being judged */}
      <div style={{position: 'absolute', left: 400, top: 150, width: 560, height: 760, borderRadius: 22, background: '#EDEBE5', padding: '46px 50px', overflow: 'hidden'}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#8A8E99'}}>MY-SCRIPT.TXT</div>
        {scriptLines.map((w, i) => {
          const before = i < mark;
          const y = before ? -cutK * 700 : -cutK * mark * 72;
          return <div key={i} style={{marginTop: 30, height: 22, width: `${w * 100}%`, borderRadius: 11, background: i === mark && ans > 0.5 ? C.coral : before ? '#B9BCC4' : '#16181D', transform: `translateY(${y}px)`, opacity: before ? 1 - cutK : 1}} />;
        })}
        {ans > 0.5 && cutK < 0.5 && <div style={{position: 'absolute', left: 40, right: 40, top: 46 + 22 + mark * 52 + 6, height: 4, background: C.coral, opacity: 1 - cutK * 2}} />}
      </div>
      {/* the chat */}
      <div style={{position: 'absolute', left: 1020, right: 90, top: 520 - 200 * sent, borderRadius: 30, background: C.panel2, border: `2px solid ${sent > 0.5 ? C.lime : 'rgba(255,255,255,0.16)'}`, padding: '34px 40px', fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1.2, color: C.text}}>
        {t < type0 ? <span style={{color: C.dim, fontWeight: 600}}>Message…</span> : prompt.slice(0, n)}
        {t >= type0 && sent < 0.5 && <span style={{opacity: caret ? 1 : 0, color: C.lime}}>|</span>}
      </div>
      {ans > 0 && (
        <div style={{position: 'absolute', left: 1020, right: 90, top: 560, opacity: ans, transform: `translateY(${(1 - ans) * 20}px)`, fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.3, color: C.text}}>
          <span style={{color: C.coral, fontWeight: 900}}>Line 5.</span> Everything before it is setup a stranger won't wait for.
        </div>
      )}
      {cutK > 0.3 && <Stamp t={t} a={cut + 0.25} text="CUT" x={680} y={260} color={C.lime} size={70} />}
    </div>
  );
};

/* ───────────── 04 · not MAKE, JUDGE ───────────── */
export const MakeJudge: React.FC<{t: number; a: number; judge: number; b: number}> = ({t, a, judge, b}) => {
  const o = life(t, a, b, 0.15, 0.2);
  if (o <= 0) return null;
  const strike = eOut(k(t, a + 0.35, a + 0.7));
  const j = pop(t, judge, 0.35);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 140}}>
      <div style={{position: 'relative', fontFamily: SANS, fontWeight: 900, fontSize: 170, letterSpacing: -6, color: C.text, opacity: 1 - 0.55 * strike}}>
        MAKE
        <div style={{position: 'absolute', left: -14, top: '52%', height: 18, width: `${110 * strike}%`, background: C.coral, borderRadius: 9, transform: 'rotate(-4deg)'}} />
      </div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 170, letterSpacing: -6, color: C.lime, transform: `scale(${j})`, opacity: clamp01(j * 1.5), textShadow: '0 0 60px rgba(198,255,61,0.3)'}}>JUDGE</div>
    </div>
  );
};

/* ───────────── 05 · twist: AI didn't REPLACE the skills, it made them WORTH MORE ───────────── */
export const WorthMore: React.FC<{t: number; a: number; worth: number; b: number}> = ({t, a, worth, b}) => {
  const o = life(t, a, b, 0.08, 0.25);
  if (o <= 0) return null;
  const hit = eBack(k(t, a, a + 0.3));
  const strike = eOut(k(t, a + 0.9, a + 1.25));
  const grow = eOutExpo(k(t, worth - 0.1, worth + 0.9));
  const skills = ['STORY', 'PACING', 'EDITING'];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 60%, rgba(217,169,58,${0.25 * grow}) 0%, rgba(0,0,0,0) 60%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${0.8 + 0.2 * hit})`}}>
        <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.text}}>AI didn't </span>
        <span style={{position: 'relative', fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.text}}>
          replace
          <span style={{position: 'absolute', left: -6, top: '52%', height: 10, width: `${106 * strike}%`, background: C.coral, borderRadius: 5}} />
        </span>
        <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.text}}> them.</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 170, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 70}}>
        {skills.map((s, i) => {
          const h = 150 + 250 * clamp01(grow * 1.2 - i * 0.1);
          return (
            <div key={s} style={{width: 300, height: h, borderRadius: '24px 24px 6px 6px', background: `linear-gradient(180deg, ${C.lime}, rgba(198,255,61,0.35))`, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 26, boxShadow: `0 0 ${60 * grow}px rgba(198,255,61,0.25)`}}>
              <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 52, color: C.bg}}>{s}</span>
            </div>
          );
        })}
      </div>
      {grow > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 265, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: C.lime, transform: `scale(${pop(t, worth - 0.1, 0.4)})`}}>WORTH MORE.</div>}
    </div>
  );
};

/* ───────────── 05 · with taste vs without: the right video vs the wrong video, faster ───────────── */
export const WithWithout: React.FC<{t: number; a: number; without: number; faster: number; b: number}> = ({t, a, without, faster, b}) => {
  const o = life(t, a, b, 0.2, 0.2);
  if (o <= 0) return null;
  const R = mulberry(5);
  const ff = t >= faster ? (t - faster) * 9 : (t - without) * 2.2;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: W / 2, borderRight: `3px solid ${C.line}`}}>
        <Label color={C.lime} size={30} style={{position: 'absolute', left: 120, top: 215}}>KNOWS WHAT GOOD LOOKS LIKE</Label>
        <div style={{position: 'absolute', left: 260, top: 300, width: 440, height: 520, borderRadius: 24, background: C.panel, border: `4px solid ${C.lime}`, boxShadow: `0 0 50px rgba(198,255,61,0.2)`, padding: 40}}>
          {[0.9, 0.7, 0.85, 0.6, 0.8].map((w, i) => (
            <div key={i} style={{marginTop: i ? 26 : 10, height: 20, width: `${w * 100}%`, borderRadius: 10, background: i === 1 ? 'transparent' : C.text, border: i === 1 ? `3px dashed ${C.coral}` : 'none', opacity: fade(t, a + 0.2 + i * 0.25)}} />
          ))}
          <div style={{position: 'absolute', left: 40, bottom: 40, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: C.lime, opacity: fade(t, a + 1.6)}}>✓ the right video</div>
        </div>
      </div>
      {t >= without - 0.1 && (
        <div style={{position: 'absolute', left: W / 2, top: 0, bottom: 0, right: 0, opacity: fade(t, without - 0.1), overflow: 'hidden'}}>
          <Label color={C.coral} size={30} style={{position: 'absolute', left: 120, top: 215}}>WITHOUT IT</Label>
          {Array.from({length: 9}, (_, i) => {
            const u = (ff - i * 0.9) % 6;
            if (ff - i * 0.9 < 0) return null;
            const x = 160 + (i % 3) * 230 + R() * 20;
            const y = 260 + Math.floor(i / 3) * 210 + (u < 0.3 ? (1 - u / 0.3) * -80 : 0);
            return (
              <div key={i} style={{position: 'absolute', left: x, top: y, width: 200, height: 180, borderRadius: 16, background: C.panel2, border: `3px solid ${C.coral}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.coral, opacity: 0.9}}>
                ✕
              </div>
            );
          })}
          {t >= faster && (
            <div style={{position: 'absolute', right: 90, top: 205, fontFamily: MONO, fontWeight: 700, fontSize: 54, color: C.coral, transform: `scale(${pop(t, faster)})`}}>
              ⏩ {Math.min(16, Math.round(2 + (t - faster) * 10))}×
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ───────────── 05 · the tools are the same for everybody ───────────── */
export const SameTools: React.FC<{t: number; a: number; at: number[]; b: number}> = ({t, a, at, b}) => {
  const o = life(t, a, b, 0.2, 0.25);
  if (o <= 0) return null;
  const labels = ['VOICES', 'MODELS', 'EDITORS'];
  const cols = 8;
  const rows = 3;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 185, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 76, color: C.text, opacity: fade(t, a)}}>the same for everybody now.</div>
      {Array.from({length: cols * rows}, (_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const p = eOut(k(t, a + 0.1 + (c + r) * 0.04, a + 0.5 + (c + r) * 0.04));
        return (
          <div key={i} style={{position: 'absolute', left: 150 + c * 210, top: 310 + r * 180, width: 180, height: 155, borderRadius: 18, background: C.panel, border: `2px solid ${C.line}`, opacity: p * 0.9, transform: `scale(${0.8 + 0.2 * p})`, padding: 18}}>
            <div style={{width: 46, height: 46, borderRadius: 23, background: '#3A3F4E'}} />
            {labels.map((l, j) => (
              <div key={l} style={{marginTop: 10, height: 14, borderRadius: 7, width: `${70 + j * 8}%`, background: t >= at[j] ? C.lime : 'rgba(255,255,255,0.12)', opacity: t >= at[j] ? 0.85 : 1}} />
            ))}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 870, display: 'flex', justifyContent: 'center', gap: 50}}>
        {labels.map((l, j) => (
          <span key={l} style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: C.lime, opacity: fade(t, at[j]), transform: `scale(${pop(t, at[j])})`, display: 'inline-block'}}>
            SAME {l}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ───────────── 05 · THE CRAFT (over Leo, gold) ───────────── */
export const TheCraft: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const o = life(t, a, b, 0.1, 0.3);
  if (o <= 0) return null;
  const p = eBack(k(t, a, a + 0.4));
  return (
    <div style={{position: 'absolute', left: 120, top: 360, opacity: o}}>
      <Label color={C.gold} size={34}>THE ONLY THING THAT'S ACTUALLY YOURS</Label>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 210, letterSpacing: -9, lineHeight: 0.9, color: C.lime, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left center', textShadow: '0 0 80px rgba(198,255,61,0.35), 0 16px 50px rgba(0,0,0,0.5)'}}>THE CRAFT.</div>
    </div>
  );
};

/* ───────────── 06 · don't automate it · learn it · let AI deliver it (left side, over Leo) ───────────── */
export const CloseTriple: React.FC<{t: number; a: number; at: number[]; truck: number; b: number}> = ({t, a, at, truck, b}) => {
  const o = life(t, a, b, 0.15, 0.25);
  if (o <= 0) return null;
  const rows = [
    {s: "DON'T AUTOMATE IT.", c: C.coral},
    {s: 'LEARN IT.', c: C.text},
    {s: 'LET AI DELIVER IT.', c: C.lime},
  ];
  const drive = eOutExpo(k(t, truck - 0.3, truck + 0.7));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 110, top: 240}}>
        {rows.map((r, i) => (
          <div key={r.s} style={{fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: -3, lineHeight: 1.05, color: r.c, opacity: fade(t, at[i] - 0.05), transform: `translateX(${(1 - eOutExpo(k(t, at[i] - 0.05, at[i] + 0.35))) * -60}px)`}}>
            {r.s}
          </div>
        ))}
      </div>
      {t >= truck - 0.3 && (
        <div style={{position: 'absolute', inset: 0}}>
          <Truck x={-500 + 1000 * drive} y={880} s={0.42} wheel={-drive * 900} />
        </div>
      )}
    </div>
  );
};

/* ───────────── 06 · FIRST FRAME lower third ───────────── */
export const Brand: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const o = life(t, a, b, 0.3, 0.3);
  if (o <= 0) return null;
  const w = eOutExpo(k(t, a, a + 0.6));
  return (
    <div style={{position: 'absolute', left: 110, top: 300, opacity: o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: C.text}}>
        <span style={{width: 18, height: 18, borderRadius: 9, background: C.lime, boxShadow: `0 0 16px ${C.lime}`}} />
        FRAME 0001
      </div>
      <div style={{marginTop: 10, fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: C.text, clipPath: `inset(0 ${100 - 100 * w}% 0 0)`}}>FIRST FRAME</div>
      <Label size={30} style={{marginTop: 8, opacity: fade(t, a + 0.7)}}>WHAT ACTUALLY WORKS · TESTED ON MY OWN VIDEOS</Label>
    </div>
  );
};

/* ───────────── 06 · subscribe (a generic button; clicked on the word) ───────────── */
export const Subscribe: React.FC<{t: number; a: number; click: number; b: number}> = ({t, a, click, b}) => {
  const o = life(t, a, b, 0.2, 0.15);
  if (o <= 0) return null;
  const cur = eInOut(k(t, a + 0.2, click - 0.05));
  const press = Math.sin(Math.PI * k(t, click - 0.05, click + 0.2));
  const done = t >= click;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 430, top: 520, transform: `translate(-50%,-50%) scale(${pop(t, a) * (1 - 0.07 * press)})`, padding: '26px 60px', borderRadius: 999, background: done ? C.panel2 : C.lime, border: done ? `3px solid ${C.lime}` : 'none', color: done ? C.lime : C.bg, fontFamily: SANS, fontWeight: 900, fontSize: 58, whiteSpace: 'nowrap', boxShadow: shadow}}>
        {done ? '✓ SUBSCRIBED' : 'SUBSCRIBE'}
      </div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${780 - 250 * cur} ${820 - 270 * cur}) scale(${1 - 0.1 * press})`} opacity={1 - k(t, click + 0.6, click + 0.9)}>
          <path d="M0 0 L0 50 L13 38 L23 61 L32 57 L22 35 L40 35 Z" fill="#fff" stroke="#111" strokeWidth={3} />
        </g>
      </svg>
    </div>
  );
};
