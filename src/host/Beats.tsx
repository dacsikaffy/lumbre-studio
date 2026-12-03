/**
 * LUMBRE host-format story graphics. One idea per graphic, one hero motion each (the «One second» rule).
 * Content comes from Scripture (text, references, days, places, original words). Real-world statistics only
 * with a cited source. All timings are global seconds.
 */
import React from 'react';
import {GREEK, HEBREW, L, MONO, Plate, Roll, SANS, SERIF, SERIF_UP, clamp01, eBack, eInOut, eOut, eOutExpo, k, life} from './kit';

const W = 1080;

/* ───────────── Verse, revealed word by word, then the key words are marked in gold ───────────── */
export const VerseCard: React.FC<{t: number; a: number; b: number; text: string; refText: string; mark: string[]; markAt: number; reveal?: number}> = ({t, a, b, text, refText, mark, markAt, reveal = 1.4}) => {
  const o = life(t, a, b);
  const words = text.split(' ');
  const norm = (s: string) => s.toLowerCase().replace(/[^a-záéíóúñü]/g, '');
  const marks = new Set(mark.map(norm));
  const m = eOut(k(t, markAt, markAt + 0.45));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.72} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 600, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 118, lineHeight: 1.12, color: L.text, display: 'flex', flexWrap: 'wrap', gap: '0 22px'}}>
        <span style={{position: 'absolute', left: -10, top: -170, fontFamily: SERIF_UP, fontSize: 240, color: L.gold, opacity: 0.35 * eOut(k(t, a, a + 0.4))}}>“</span>
        {words.map((w, i) => {
          const at = a + 0.1 + (reveal * i) / words.length;
          const on = eOut(k(t, at, at + 0.22));
          const isMark = marks.has(norm(w));
          return (
            <span key={i} style={{position: 'relative', opacity: on, transform: `translateY(${16 * (1 - on)}px)`, color: isMark && m > 0 ? L.gold : L.text, transition: 'none'}}>
              {w}
              {isMark && (
                <svg width="100%" height={30} viewBox="0 0 100 30" preserveAspectRatio="none" style={{position: 'absolute', left: 0, bottom: -18, overflow: 'visible'}}>
                  <path d="M 2 18 Q 30 8 55 16 T 98 12" fill="none" stroke={L.gold} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - m} />
                </svg>
              )}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 90, top: 1300, fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: L.gold, opacity: eOut(k(t, a + reveal, a + reveal + 0.3))}}>— {refText.toUpperCase()}</div>
    </div>
  );
};

/* ───────────── The original word: Hebrew / Greek glyphs draw in, then transliteration and meaning ───────────── */
export const OriginalWord: React.FC<{t: number; a: number; b: number; script: 'hebrew' | 'greek'; word: string; translit: string; meaning: string; note?: string}> = ({t, a, b, script, word, translit, meaning, note}) => {
  const o = life(t, a, b);
  const draw = eInOut(k(t, a + 0.1, a + 1.0));
  const glow = 0.5 + 0.5 * Math.sin(t * 2.2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.74} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: L.dim}}>{script === 'hebrew' ? 'EN HEBREO' : 'EN GRIEGO'}</div>
      <div
        dir={script === 'hebrew' ? 'rtl' : 'ltr'}
        style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: script === 'hebrew' ? HEBREW : GREEK, fontWeight: 600, fontSize: script === 'hebrew' ? 250 : 190, lineHeight: 1.1, color: L.gold, textShadow: `0 0 ${30 + 30 * glow}px rgba(242,193,78,0.45)`, clipPath: script === 'hebrew' ? `inset(0 0 0 ${100 - 100 * draw}%)` : `inset(0 ${100 - 100 * draw}% 0 0)`}}
      >
        {word}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 48, letterSpacing: 4, color: L.text, opacity: eOut(k(t, a + 0.9, a + 1.2))}}>{translit}</div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 940, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 84, lineHeight: 1.1, color: L.text, opacity: eOut(k(t, a + 1.3, a + 1.7)), transform: `translateY(${20 * (1 - eOut(k(t, a + 1.3, a + 1.7)))}px)`}}>“{meaning}”</div>
      {note && <div style={{position: 'absolute', left: 110, right: 110, top: 1170, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 54, lineHeight: 1.25, color: L.text, opacity: eOut(k(t, a + 1.25, a + 1.55))}}>{note}</div>}
    </div>
  );
};

/* ───────────── Story timeline: events on a line, the meaningful gap grows in ember ───────────── */
export const StoryTimeline: React.FC<{
  t: number;
  a: number;
  b: number;
  title: string;
  events: {at: number; pos: number; label: string; sub?: string; tone?: 'gold' | 'ash' | 'ember'; side?: 'up' | 'down'}[];
  span?: {from: number; to: number; at: number; label: string};
  ticks?: string[];
}> = ({t, a, b, title, events, span, ticks}) => {
  const o = life(t, a, b);
  const X0 = 170;
  const X1 = 910;
  const Y = 980;
  const xs = (p: number) => X0 + (X1 - X0) * p;
  const line = eInOut(k(t, a + 0.05, a + 0.6));
  const sp = span ? eInOut(k(t, span.at, span.at + 0.9)) : 0;
  const col = (tone?: string) => (tone === 'gold' ? L.gold : tone === 'ember' ? L.ember : '#D2C8C0');
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} />
      <div style={{position: 'absolute', left: X0, top: 600, fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: L.dim}}>{title}</div>
      <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={X0} y1={Y} x2={X0 + (X1 - X0) * line} y2={Y} stroke={L.text} strokeOpacity={0.35} strokeWidth={5} strokeLinecap="round" />
        {ticks?.map((tk, i) => (
          <text key={i} x={xs(i / (ticks.length - 1))} y={Y + 70} fill={L.dim} fontFamily={MONO} fontWeight={700} fontSize={36} textAnchor="middle" opacity={line}>
            {tk}
          </text>
        ))}
        {span && sp > 0 && (
          <>
            <rect x={xs(span.from)} y={Y - 22} width={(xs(span.to) - xs(span.from)) * sp} height={44} rx={22} fill={L.ember} opacity={0.85} />
            <text x={(xs(span.from) + xs(span.to)) / 2} y={Y - 52} fill={L.ember} fontFamily={MONO} fontWeight={700} fontSize={40} textAnchor="middle" opacity={eOut(k(t, span.at + 0.5, span.at + 0.8))}>
              {span.label}
            </text>
          </>
        )}
      </svg>
      {events.map((e, i) => {
        const p = eBack(k(t, e.at, e.at + 0.35));
        if (t < e.at) return null;
        const up = e.side ? e.side === 'up' : i % 2 === 0;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: xs(e.pos) - 16, top: Y - 16, width: 32, height: 32, borderRadius: 16, background: col(e.tone), transform: `scale(${p})`, boxShadow: `0 0 24px ${col(e.tone)}`}} />
            <div style={{position: 'absolute', left: Math.min(900, Math.max(180, xs(e.pos))), top: up ? Y - 250 : Y + 110, transform: `translateX(-50%) scale(${0.8 + 0.2 * p})`, opacity: clamp01(p * 1.4), textAlign: 'center', width: 340}}>
              <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 60, color: col(e.tone), letterSpacing: 0, lineHeight: 1.05}}>{e.label}</div>
              {e.sub && <div style={{marginTop: 8, fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 1, color: 'rgba(246,239,230,0.78)'}}>{e.sub}</div>}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ───────────── Route map (stylised, not to scale): river, sea, the journey drawn as a dotted line ───────────── */
export const MapRoute: React.FC<{
  t: number;
  a: number;
  b: number;
  places: {x: number; y: number; label: string; sub?: string; at: number; main?: boolean; side?: 'left' | 'below'; small?: boolean}[];
  draw: [number, number];
  routeLabel?: string;
  title?: string;
}> = ({t, a, b, places, draw, routeLabel, title}) => {
  const o = life(t, a, b);
  const d = eInOut(k(t, draw[0], draw[1]));
  const p0 = places[0];
  const p1 = places[places.length - 1];
  const mx = (p0.x + p1.x) / 2;
  const my = Math.min(p0.y, p1.y) - 160;
  const path = `M ${p0.x} ${p0.y} Q ${mx} ${my} ${p1.x} ${p1.y}`;
  const zoom = 1 + 0.05 * eInOut(k(t, a, b));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, background: '#1A120E'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(-70px) scale(${zoom})`}}>
        <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs>
            <radialGradient id="mr-land" cx="50%" cy="50%" r="70%">
              <stop offset="0%" stopColor="#3A2A20" />
              <stop offset="100%" stopColor="#1A120E" />
            </radialGradient>
          </defs>
          <rect x={0} y={0} width={W} height={1920} fill="url(#mr-land)" />
          {/* Mediterranean (west), Dead Sea + Jordan (east) — stylised */}
          {/* faint hill contours around Jerusalem */}
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={500} cy={1130} rx={120 + 70 * i} ry={80 + 50 * i} fill="none" stroke={L.text} strokeOpacity={0.06} strokeWidth={2} />
          ))}
          <path d="M 760 420 C 740 560 790 700 770 840 C 750 980 790 1080 780 1160" fill="none" stroke="#3E6A80" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
          <ellipse cx={782} cy={1260} rx={42} ry={110} fill="#2E4E5E" />
          <text x={805} y={640} fill="#6E9AB0" fontFamily={MONO} fontWeight={700} fontSize={32} letterSpacing={3}>JORDÁN</text>
          <text x={840} y={1270} fill="#6E9AB0" fontFamily={MONO} fontWeight={700} fontSize={34} letterSpacing={2}>MAR</text>
          <text x={840} y={1308} fill="#6E9AB0" fontFamily={MONO} fontWeight={700} fontSize={34} letterSpacing={2}>MUERTO</text>
          <path d={path} fill="none" stroke={L.gold} strokeWidth={8} strokeDasharray="2 22" strokeLinecap="round" pathLength={1000} strokeDashoffset={0} style={{clipPath: 'none'}} opacity={0.35} />
          <path d={path} fill="none" stroke={L.gold} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${d} 1`} />
        </svg>
        {places.map((p, i) => {
          const s = eBack(k(t, p.at, p.at + 0.35));
          if (t < p.at) return null;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: p.x - 18, top: p.y - 18, width: 36, height: 36, borderRadius: 18, background: p.main ? L.ember : L.gold, transform: `scale(${s})`, boxShadow: `0 0 30px ${p.main ? L.ember : L.gold}`}} />
              <div style={{position: 'absolute', left: p.side === 'left' ? p.x - 36 : p.x, top: p.side === 'left' ? p.y - 30 : p.y + 34, transform: `translateX(${p.side === 'left' ? '-100%' : '-50%'}) scale(${0.8 + 0.2 * s})`, transformOrigin: p.side === 'left' ? 'right center' : 'center top', opacity: clamp01(s) * (p.small ? 0.75 : 1), fontFamily: SANS, fontWeight: 900, fontSize: p.small ? 40 : 56, color: p.main ? L.text : L.text, whiteSpace: 'nowrap', textAlign: 'center', textShadow: '0 4px 18px rgba(0,0,0,0.8)'}}>
                {p.label}
                {p.sub && <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 1, color: 'rgba(246,239,230,0.78)'}}>{p.sub}</div>}
              </div>
            </React.Fragment>
          );
        })}
        {routeLabel && (
          <div style={{position: 'absolute', left: mx, top: my + 10, transform: 'translateX(-50%)', fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 2, color: L.gold, opacity: eOut(k(t, draw[1] - 0.2, draw[1] + 0.2)), whiteSpace: 'nowrap'}}>{routeLabel}</div>
        )}
      </div>
      {title && <div style={{position: 'absolute', left: 90, top: 330, fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: L.dim}}>{title}</div>}
    </div>
  );
};

/* ───────────── What they felt vs what God was doing: the ash line sinks, then the gold line is revealed ───────────── */
export const FeltVsReal: React.FC<{t: number; a: number; b: number; felt: string; real: string; reveal: number; xLabels?: [string, string]}> = ({t, a, b, felt, real, reveal, xLabels}) => {
  const o = life(t, a, b);
  const X0 = 130;
  const X1 = 950;
  const Y0 = 640;
  const Y1 = 1240;
  const N = 120;
  const pts = (f: (u: number) => number) => Array.from({length: N + 1}, (_, i) => [X0 + ((X1 - X0) * i) / N, Y1 - (Y1 - Y0) * f(i / N)] as [number, number]);
  const ash = pts((u) => 0.75 - 0.62 * eInOut(u) + 0.04 * Math.sin(u * 14));
  const gold = pts((u) => 0.12 + 0.82 * Math.pow(u, 2.2));
  const da = eInOut(k(t, a + 0.1, a + 1.5));
  const dg = eInOut(k(t, reveal, reveal + 1.3));
  const toD = (p: [number, number][], u: number) => p.slice(0, Math.max(2, Math.round(u * p.length))).map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  const headG = gold[Math.max(1, Math.round(dg * N))];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} />
      <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={X0} y1={Y1} x2={X1} y2={Y1} stroke={L.text} strokeOpacity={0.3} strokeWidth={3} />
        <path d={toD(ash, da)} fill="none" stroke={L.ash} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={1 - 0.4 * dg} />
        {dg > 0 && <path d={toD(gold, dg)} fill="none" stroke={L.gold} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 14px ${L.gold}aa)`}} />}
        {dg > 0 && <circle cx={headG[0]} cy={headG[1]} r={16} fill={L.gold} />}
        {xLabels && (
          <>
            <text x={X0} y={Y1 + 56} fill={L.dim} fontFamily={MONO} fontWeight={700} fontSize={38}>{xLabels[0]}</text>
            <text x={X1} y={Y1 + 56} fill={L.dim} fontFamily={MONO} fontWeight={700} fontSize={38} textAnchor="end">{xLabels[1]}</text>
          </>
        )}
      </svg>
      <div style={{position: 'absolute', left: X0, top: 470, display: 'flex', flexDirection: 'column', gap: 14}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 2, color: L.ash, opacity: eOut(k(t, a + 0.3, a + 0.6))}}>━ {felt}</div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 2, color: L.gold, opacity: eOut(k(t, reveal, reveal + 0.3))}}>━ {real}</div>
      </div>
    </div>
  );
};

/* ───────────── Big number from the text (days, years, people) ───────────── */
export const BigNumber: React.FC<{t: number; a: number; b: number; n: number; unit: string; sub: string; refText?: string; slam?: boolean}> = ({t, a, b, n, unit, sub, refText, slam}) => {
  const o = life(t, a, b);
  const p = eBack(k(t, a + 0.05, a + 0.4));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.7} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center'}}>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 460, lineHeight: 0.85, letterSpacing: -16, color: L.ember, transform: `scale(${0.7 + 0.3 * p})`, textShadow: '0 20px 80px rgba(255,122,61,0.35)'}}>
          {slam ? n : <Roll t={t} a={a + 0.05} dur={0.6} to={n} />}
        </div>
        <div style={{marginTop: 20, fontFamily: SANS, fontWeight: 900, fontSize: 120, letterSpacing: -3, color: L.text, opacity: eOut(k(t, a + 0.4, a + 0.7))}}>{unit}</div>
        <div style={{marginTop: 18, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 72, color: L.dim, opacity: eOut(k(t, a + 0.8, a + 1.1))}}>{sub}</div>
        {refText && <div style={{marginTop: 30, fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: L.gold, opacity: eOut(k(t, a + 1.1, a + 1.4))}}>{refText.toUpperCase()}</div>}
      </div>
    </div>
  );
};

/* ───────────── The close: comment bubble with a declaration of faith (Lumbre rule), stays to the loop ───────────── */
export const Declaration: React.FC<{t: number; a: number; lead: string; word: string; top?: number}> = ({t, a, lead, word, top = 1080}) => {
  if (t < a) return null;
  const p = eBack(k(t, a, a + 0.4));
  const w = eOut(k(t, a + 0.35, a + 0.7));
  const pulse = 1 + 0.03 * Math.sin((t - a) * 4);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `scale(${(0.7 + 0.3 * p) * pulse})`, opacity: clamp01(p * 1.3)}}>
      <div style={{position: 'relative', background: L.paper, color: L.ink, borderRadius: 40, padding: '28px 46px', boxShadow: '0 24px 70px rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', gap: 22}}>
        <svg width={52} height={52} viewBox="0 0 24 24">
          <path d="M4 5h16v11H9l-5 4z" fill="none" stroke={L.ember} strokeWidth={2.2} strokeLinejoin="round" />
        </svg>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 52}}>{lead}</span>
        <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 64, color: L.ember, clipPath: `inset(0 ${100 - 100 * w}% 0 0)`}}>{word}</span>
        <div style={{position: 'absolute', left: 70, bottom: -22, width: 44, height: 44, background: L.paper, transform: 'rotate(45deg)', borderRadius: 6}} />
      </div>
    </div>
  );
};



/* ───────────── Name card: a person of the story, big serif name + who they are ───────────── */
export const NameCard: React.FC<{t: number; a: number; b: number; kicker: string; name: string; sub: string; nameAt: number}> = ({t, a, b, kicker, name, sub, nameAt}) => {
  const o = life(t, a, b);
  const kk = eOut(k(t, a + 0.05, a + 0.4));
  const n = 0.14 * eOut(k(t, a + 0.2, a + 0.8)) + 0.86 * eOutExpo(k(t, nameAt, nameAt + 0.5));
  const line = eInOut(k(t, nameAt + 0.05, nameAt + 0.5));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.7} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: L.dim, opacity: kk, transform: `translateY(${14 * (1 - kk)}px)`}}>{kicker}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 720, textAlign: 'center', fontFamily: SERIF_UP, fontWeight: 700, fontSize: 230, lineHeight: 1, letterSpacing: 2, color: L.gold, opacity: n, transform: `scale(${0.88 + 0.12 * n})`, textShadow: `0 0 ${40 * n}px rgba(242,193,78,0.35)`}}>{name}</div>
      <div style={{position: 'absolute', left: 540 - 220 * line, width: 440 * line, top: 990, height: 4, borderRadius: 2, background: L.gold, opacity: 0.8}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 64, color: L.text, opacity: eOut(k(t, nameAt + 0.15, nameAt + 0.4))}}>{sub}</div>
    </div>
  );
};

/* ───────────── The message that never got an answer: a sent bubble, "Entregado", typing dots that stop ───────────── */
export const UnansweredMessage: React.FC<{t: number; a: number; b: number; text: string; sentAt: number; typingAt: number; typingEnd: number}> = ({t, a, b, text, sentAt, typingAt, typingEnd}) => {
  const o = life(t, a, b);
  const s = eBack(k(t, sentAt, sentAt + 0.35));
  const typing = t >= typingAt && t < typingEnd;
  const tilt = -4 + 2 * eInOut(k(t, a, b));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Plate t={t} dim={0.75} />
      <div style={{position: 'absolute', left: 240, top: 430, width: 600, height: 1060, borderRadius: 70, background: '#0E0B0A', border: '10px solid #2A2220', boxShadow: '0 40px 120px rgba(0,0,0,0.6)', transform: `rotate(${tilt}deg) scale(${1 + 0.03 * eInOut(k(t, a, b))})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: '#1A1513', borderBottom: `2px solid ${L.line}`, display: 'flex', alignItems: 'flex-end', padding: '0 40px 24px', gap: 18}}>
          <div style={{width: 64, height: 64, borderRadius: 32, background: '#4A3A34'}} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
            <div style={{width: 160, height: 18, borderRadius: 9, background: '#6A5A54'}} />
            <div style={{width: 100, height: 12, borderRadius: 6, background: '#3A302C'}} />
          </div>
        </div>
        {/* older messages, dimmed */}
        <div style={{position: 'absolute', left: 36, top: 200, width: 300, height: 70, borderRadius: 28, background: '#2A2220', opacity: 0.6}} />
        <div style={{position: 'absolute', right: 36, top: 300, width: 260, height: 70, borderRadius: 28, background: '#5A3A28', opacity: 0.5}} />
        {/* the message */}
        <div style={{position: 'absolute', right: 36, top: 430, maxWidth: 440, padding: '26px 34px', borderRadius: 34, borderBottomRightRadius: 8, background: L.ember, color: '#1A0E08', fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1.15, transform: `scale(${s})`, transformOrigin: 'right bottom', opacity: clamp01(s * 1.5)}}>{text}</div>
        <div style={{position: 'absolute', right: 44, top: 590, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: L.dim, opacity: eOut(k(t, sentAt + 0.4, sentAt + 0.6))}}>Entregado</div>
        {typing && (
          <div style={{position: 'absolute', left: 36, top: 660, padding: '24px 30px', borderRadius: 30, background: '#2A2220', display: 'flex', gap: 12}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 18, height: 18, borderRadius: 9, background: L.ash, opacity: 0.4 + 0.6 * Math.max(0, Math.sin(t * 9 - i * 0.9))}} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
