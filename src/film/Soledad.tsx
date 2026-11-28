/**
 * CORTOMETRAJE 01 — "SOLEDAD." (16:9, 30 fps, ~2:39). Plan: docs/films/01-SOLEDAD.md
 * Platós planos de Flow (public/film/plate-*.webp) + personaje de papel en código (./kit).
 * Cada escena es un <Sequence> con su propio tiempo local `t` (segundos).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Candle, DayCounter, FILM_SERIF, Figure, PaperStrip, Rain, Spotlight, TextCard, Voice} from './kit';

export const SOLEDAD_FPS = 30;
const F = SOLEDAD_FPS;

/** En el corte vertical las escenas no pintan sus textos 16:9 (el vertical pone los suyos). */
export const VerticalCtx = React.createContext(false);

export const ip = (t: number,i: [number, number], o: [number, number] = [0, 1]) => interpolate(t, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const useT = () => useCurrentFrame() / F;

/* ── Escenas: [inicio, fin] en segundos globales ── */
const LENS = {open: 6, phone: 8, kitchen: 7, street: 8, ceiling: 5, door: 8, church: 12, rain: 10, spot: 12, candle: 11, kneel: 13, light: 14, dawn: 10, friend: 13, hill: 12, cta: 6};
const S = (() => {
  let at = 0;
  const o = {} as Record<keyof typeof LENS, readonly [number, number]>;
  (Object.keys(LENS) as (keyof typeof LENS)[]).forEach((k) => {
    o[k] = [at, at + LENS[k]] as const;
    at += LENS[k];
  });
  return o;
})();
export const SOLEDAD_DURATION = S.cta[1] * F;

/* ── Plató: imagen + svg (1920×1080) + cámara lenta + fundidos ── */
export const Stage: React.FC<{
  dur: number;
  plate?: string;
  z?: [number, number];
  origin?: string;
  pan?: [number, number];
  plateFilter?: string;
  fadeIn?: number;
  fadeOut?: number;
  fadeColor?: string;
  /** zoom por fotograma (sustituye a z): para empujes/alejamientos con fotogramas clave. */
  zf?: (t: number) => number;
  svg?: React.ReactNode;
  html?: React.ReactNode;
}> = ({dur, plate, z = [1, 1.06], origin = '50% 60%', pan = [0, 0], plateFilter, fadeIn = 0.4, fadeOut = 0.4, fadeColor = '#05070b', zf, svg, html}) => {
  const t = useT();
  const vertical = React.useContext(VerticalCtx);
  const k = t / dur;
  const zoom = zf ? zf(t) : z[0] + (z[1] - z[0]) * k;
  const px = pan[0] + (pan[1] - pan[0]) * k;
  const a = Math.min(fadeIn > 0 ? ip(t, [0, fadeIn]) : 1, fadeOut > 0 ? ip(t, [dur - fadeOut, dur], [1, 0]) : 1);
  return (
    <AbsoluteFill style={{background: fadeColor}}>
      <AbsoluteFill style={{opacity: a, background: '#05070b', overflow: 'hidden'}}>
        <AbsoluteFill style={{transform: `translateX(${px}px) scale(${zoom})`, transformOrigin: origin}}>
          {plate ? <Img src={staticFile(plate)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: plateFilter}} /> : null}
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
            {svg}
          </svg>
        </AbsoluteFill>
        {vertical ? null : html}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ── Polvo flotando en un haz de luz ── */
export const Dust: React.FC<{t: number; n?: number; x0: number; y0: number; w: number; h: number; slope?: number; color?: string; seed?: number}> = ({t, n = 40, x0, y0, w, h, slope = 0.55, color = '#eef3ff', seed = 1}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const r = (m: number) => {
        const v = Math.sin((i + seed * 100) * 61.7 + m * 11.3) * 9137.1;
        return v - Math.floor(v);
      };
      const yy = y0 + r(1) * h;
      const drift = ((t * (6 + r(5) * 10)) % 80) - 40;
      const xx = x0 + (yy - y0) * slope + r(2) * w + drift;
      return <circle key={i} cx={xx} cy={yy + Math.sin(t + i) * 6} r={1 + r(3) * 2.2} fill={color} opacity={0.12 + r(4) * 0.38} />;
    })}
  </g>
);

/* ── Ojos de la Voz en la rendija de la puerta ── */
export const DoorEyes: React.FC<{x: number; y: number; o: number; s?: number}> = ({x, y, o, s = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="0" rx="34" ry="38" fill="#05070c" opacity="0.85" />
    <path d="M-32 37 C-42 125 -38 255 -28 385 L30 385 C40 255 42 125 32 37 Z" fill="#05070c" opacity="0.75" />
    <circle cx="-13" cy="-3" r="13" fill="#e0342b" opacity="0.22" />
    <circle cx="13" cy="-3" r="13" fill="#e0342b" opacity="0.22" />
    <circle cx="-13" cy="-3" r="4.5" fill="#e0342b" />
    <circle cx="13" cy="-3" r="4.5" fill="#e0342b" />
  </g>
);

/** Luz cálida que sale de un punto (vela / amanecer). */
export const Glow: React.FC<{id: string; x: number; y: number; r: number; o: number; color?: string}> = ({id, x, y, r, o, color = '#ffc46b'}) => (
  <g>
    <defs>
      <radialGradient id={id} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#fff1c9" stopOpacity={0.75 * o} />
        <stop offset="0.35" stopColor={color} stopOpacity={0.35 * o} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x="-200" y="-200" width="2320" height="1480" fill={`url(#${id})`} style={{mixBlendMode: 'screen'}} />
  </g>
);

/** Rayos de luz que giran despacio desde un punto. */
export const Rays: React.FC<{x: number; y: number; t: number; o: number; len?: number}> = ({x, y, t, o, len = 1600}) => (
  <g opacity={o} style={{mixBlendMode: 'screen'}}>
    {Array.from({length: 14}, (_, i) => {
      const a = (i / 14) * Math.PI * 2 + t * 0.06;
      const w = 0.07;
      return (
        <path
          key={i}
          d={`M${x} ${y} L${x + Math.cos(a - w) * len} ${y + Math.sin(a - w) * len} L${x + Math.cos(a + w) * len} ${y + Math.sin(a + w) * len} Z`}
          fill="#ffe2a3"
          opacity={0.08 + (i % 3) * 0.03}
        />
      );
    })}
  </g>
);

/** Personaje gris (gente que no lo ve). */
export const Ghost: React.FC<{children: React.ReactNode; o?: number}> = ({children, o = 0.75}) => <g style={{filter: 'grayscale(1) brightness(0.62)'}} opacity={o}>{children}</g>;

/* Texto grande en pantalla (versículo, tarjetas sobre imagen). */
export const Caption: React.FC<{text: string; p: number; top: number; size?: number; color?: string; italic?: boolean; glow?: string; sub?: string}> = ({text, p, top, size = 64, color = '#f3ead6', italic = true, glow, sub}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>
    <div style={{fontFamily: FILM_SERIF, fontStyle: italic ? 'italic' : 'normal', fontWeight: 600, fontSize: size, color, textShadow: glow ?? '0 4px 18px rgba(0,0,0,0.65)'}}>{text}</div>
    {sub ? <div style={{fontFamily: FILM_SERIF, fontWeight: 600, fontSize: size * 0.48, letterSpacing: '0.2em', color, opacity: 0.85, marginTop: 10, textShadow: glow ?? '0 4px 18px rgba(0,0,0,0.65)'}}>{sub}</div> : null}
  </div>
);

const BED = 'film/plate-bedroom-flat.webp';
const dur = (k: keyof typeof S) => S[k][1] - S[k][0];

/* ════════ ACTO 1 — La rutina ════════ */

const Open: React.FC = () => {
  const t = useT();
  const a = ip(t, [dur('open') - 0.6, dur('open')], [1, 0]);
  return (
    <AbsoluteFill style={{background: '#07090e'}}>
      <AbsoluteFill style={{opacity: a}}>
        <TextCard lines={['Todas las noches terminan igual.']} p={ip(t, [1.1, 3.3])} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Phone: React.FC = () => {
  const t = useT();
  const hasPhone = t < 5.2;
  return (
    <Stage
      dur={dur('phone')}
      plate={BED}
      z={[1.0, 1.07]}
      origin="30% 70%"
      svg={
        <>
          <Figure id="ph" pose="sitBed" x={560} y={935} s={0.9} t={t} expr="sad" phone={hasPhone} headTilt={hasPhone ? 2 : ip(t, [5.2, 6.2], [2, 12])} />
          <Dust t={t} x0={420} y0={260} w={360} h={760} />
        </>
      }
      html={<DayCounter day={1} opacity={ip(t, [0.6, 1.2])} />}
    />
  );
};

const Kitchen: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('kitchen')}
      plate="film/plate-kitchen-night.webp"
      z={[1.02, 1.09]}
      origin="45% 72%"
      svg={
        <>
          <Figure id="kt" pose="sitBed" x={680} y={962} s={0.85} t={t} expr="sad" light="right" headTilt={ip(t, [2.5, 4], [4, 12])} />
          <Dust t={t} x0={800} y0={340} w={300} h={360} slope={0} color="#fff3d6" n={26} seed={2} />
        </>
      }
      html={<DayCounter day={12} opacity={ip(t, [0.5, 1.1])} />}
    />
  );
};

const Street: React.FC = () => {
  const t = useT();
  const pair = (id: string, start: number) => {
    const x = 2000 - (t - start) * 175;
    if (t < start || x < -200) return null;
    return (
      <Ghost key={id}>
        <Figure id={`${id}a`} pose="walk" facing="left" x={x} y={893} s={0.46} t={t + 0.3} expr="smile" />
        <Figure id={`${id}b`} pose="walk" facing="left" x={x + 62} y={893} s={0.44} t={t} expr="smile" />
      </Ghost>
    );
  };
  return (
    <Stage
      dur={dur('street')}
      plate="film/plate-street-night.webp"
      z={[1.1, 1.1]}
      origin="50% 70%"
      pan={[80, -80]}
      svg={
        <>
          {pair('p1', 0.2)}
          {pair('p2', 3.6)}
          <Figure id="st" pose="walk" facing="right" x={220 + t * 105} y={902} s={0.5} t={t * 0.8} expr="sad" headTilt={8} />
        </>
      }
      html={<DayCounter day={23} opacity={ip(t, [0.5, 1.1])} />}
    />
  );
};

const Ceiling: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('ceiling')}
      plate={BED}
      z={[1.05, 1.13]}
      origin="29% 58%"
      fadeOut={0}
      svg={
        <>
          <Figure id="ce" pose="sitBed" x={560} y={935} s={0.9} t={t} expr="sad" lookUp={ip(t, [0.4, 1.8], [0, 0.8]) - ip(t, [3.4, 4.6], [0, 0.8])} headTilt={ip(t, [3.4, 4.6], [0, 12])} tear={ip(t, [1.6, 4.4])} />
          <Dust t={t} x0={420} y0={260} w={360} h={760} />
        </>
      }
      html={<DayCounter day={47} opacity={ip(t, [0.5, 1.1])} />}
    />
  );
};

/* ════════ ACTO 2 — La Voz ════════ */

const Door: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('door')}
      plate={BED}
      plateFilter={`brightness(${ip(t, [0, 9], [1, 0.8])})`}
      z={[1.0, 1.12]}
      origin="70% 45%"
      fadeIn={0}
      svg={
        <>
          <DoorEyes x={1528} y={470} o={ip(t, [0.7, 1.8])} />
          <Figure id="dr" pose="sitBed" x={560} y={935} s={0.9} t={t} expr="sad" headTilt={12} />
          <Dust t={t} x0={420} y0={260} w={360} h={760} />
        </>
      }
      html={<PaperStrip text="nadie te ve." x={1010} y={290} p={ip(t, [2.9, 3.5])} red />}
    />
  );
};

const Church: React.FC = () => {
  const t = useT();
  const sway = (i: number) => Math.sin(t * 1.3 + i) * 4;
  return (
    <Stage
      dur={dur('church')}
      plate="film/plate-church.webp"
      z={[1.0, 1.07]}
      origin="25% 70%"
      svg={
        <>
          <Ghost o={0.8}>
            <g transform={`translate(${sway(0)} 0)`}>
              <Figure id="c1" pose="stand" x={1010} y={950} s={0.92} t={t} expr="smile" headTilt={10} light="right" />
              <Figure id="c2" pose="stand" x={1095} y={950} s={0.88} t={t + 1} expr="smile" headTilt={-10} light="right" />
            </g>
            <g transform={`translate(${sway(2)} 0)`}>
              <Figure id="c3" pose="stand" x={1265} y={950} s={0.9} t={t + 2} expr="smile" headTilt={8} light="right" />
              <Figure id="c4" pose="stand" x={1345} y={950} s={0.86} t={t + 3} expr="smile" headTilt={-6} light="right" />
            </g>
          </Ghost>
          <Voice x={1475} y={950} s={0.85} body={ip(t, [2.5, 5], [0, 0.55])} eyes={ip(t, [3, 4.5])} />
          <Figure id="ch" pose="sitBed" x={210} y={950} s={1.0} t={t} expr="sad" headTilt={10} />
        </>
      }
      html={<PaperStrip text="aquí no perteneces." x={760} y={170} p={ip(t, [5.6, 6.2])} red rot={-2} />}
    />
  );
};

const RainScene: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('rain')}
      plate={BED}
      plateFilter="brightness(0.72) saturate(0.85)"
      z={[1.0, 1.08]}
      origin="55% 75%"
      fadeOut={0}
      svg={
        <>
          <Rain id="rn" x={412} y={232} w={256} h={346} t={t} opacity={0.75} />
          <Voice x={ip(t, [0, 9], [1330, 1150])} y={965} s={0.95} body={0.75} eyes={ip(t, [0.5, 2])} lean={-4} />
          <Figure id="rf" pose="floorHug" x={880} y={965} s={0.9} t={t} expr="cry" tear={(t * 0.35) % 1} />
        </>
      }
      html={<PaperStrip text="siempre vas a estar solo." x={880} y={210} p={ip(t, [4.6, 5.2])} red rot={1.5} />}
    />
  );
};

const Spot: React.FC = () => {
  const t = useT();
  const vertical = React.useContext(VerticalCtx);
  return (
    <Stage
      dur={dur('spot')}
      z={[1.0, 1.1]}
      origin="50% 62%"
      fadeIn={0}
      fadeOut={1.2}
      svg={
        <>
          <ellipse cx="960" cy="835" rx="330" ry="60" fill="#2a3346" opacity="0.7" />
          <Figure id="sp" pose="floorHug" x={960} y={830} s={1.1} t={t} expr="cry" tear={(t * 0.3) % 1} />
          <Voice x={1180} y={830} s={1.15} body={0.95} eyes={1} lean={ip(t, [0, 10], [-6, -16])} />
          {vertical ? <Spotlight id="splv" cx={980} cy={640} r={380} opacity={0.96} /> : null}
        </>
      }
      html={
        <>
          <Spotlight id="spl" cx={980} cy={640} r={380} opacity={0.96} />
          <Caption text="La soledad no grita." p={ip(t, [2.2, 3]) * ip(t, [9, 9.8], [1, 0])} top={110} />
          <Caption text="Susurra." p={ip(t, [5.2, 6]) * ip(t, [9, 9.8], [1, 0])} top={200} color="#d9534a" />
        </>
      }
    />
  );
};

/* ════════ ACTO 3 — La Luz ════════ */

const CANDLE = {x: 186, y: 763};

const CandleScene: React.FC = () => {
  const t = useT();
  const lit = ip(t, [2, 2.4]);
  return (
    <Stage
      dur={dur('candle')}
      plate={BED}
      plateFilter="brightness(0.6) saturate(0.85)"
      z={[1.0, 1.08]}
      origin="20% 70%"
      fadeIn={1}
      svg={
        <>
          <DoorEyes x={1528} y={470} o={0.8} />
          <Glow id="cg" x={CANDLE.x} y={CANDLE.y - 60} r={ip(t, [2, 10], [150, 620])} o={lit} />
          <Candle x={CANDLE.x} y={CANDLE.y} s={0.55} t={t} lit={lit} />
          <Figure id="cf" pose="floorHug" x={1000} y={965} s={0.9} t={t} expr="sad" headTilt={ip(t, [4, 6.2], [0, -12])} light="left" />
        </>
      }
    />
  );
};

const Kneel: React.FC = () => {
  const t = useT();
  const KX = 470;
  return (
    <Stage
      dur={dur('kneel')}
      plate={BED}
      plateFilter="brightness(0.66) saturate(0.9)"
      z={[1.04, 1.12]}
      origin="20% 75%"
      svg={
        <>
          <DoorEyes x={1528} y={470} o={0.8} />
          <Glow id="kg" x={CANDLE.x} y={CANDLE.y - 60} r={650 + Math.sin(t * 2) * 20} o={1} />
          <Candle x={CANDLE.x} y={CANDLE.y} s={0.55} t={t} />
          <g transform={`translate(${KX} 0) scale(-1 1) translate(${-KX} 0)`}>
            <Figure id="kn" pose="kneel" x={KX} y={965} s={0.9} t={t} expr="sad" light="right" heart={ip(t, [8, 12], [0, 0.35])} />
          </g>
          <Dust t={t} x0={120} y0={500} w={500} h={450} slope={0} color="#ffe2a3" n={30} seed={3} />
        </>
      }
      html={<PaperStrip text="Pero había otra voz." x={720} y={170} p={ip(t, [3, 3.6])} size={62} rot={-1.5} />}
    />
  );
};

const LightScene: React.FC = () => {
  const t = useT();
  const KX = 470;
  const fill = ip(t, [0, 9]);
  const flicker = t > 3 && t < 8 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 23) * Math.sin(t * 7)) : 1;
  const eyes = ip(t, [3, 8.5], [0.85, 0]) * flicker;
  return (
    <Stage
      dur={dur('light')}
      plate={BED}
      plateFilter={`brightness(${ip(t, [0, 10], [0.66, 1.15])}) saturate(${ip(t, [0, 10], [0.9, 1.2])}) sepia(${ip(t, [2, 10], [0, 0.35])})`}
      z={[1.0, 1.1]}
      origin="30% 70%"
      fadeIn={0.2}
      fadeOut={1.4}
      fadeColor="#fff3d8"
      svg={
        <>
          <DoorEyes x={1528 + ip(t, [3, 8.5], [0, 14])} y={470} o={eyes} s={ip(t, [3, 8.5], [1, 0.7])} />
          <Rays x={CANDLE.x} y={CANDLE.y - 110} t={t} o={ip(t, [2, 8], [0, 0.9])} len={2400} />
          <Glow id="lg" x={CANDLE.x} y={CANDLE.y - 60} r={ip(t, [0, 10], [650, 2600])} o={0.6 + fill * 0.6} />
          <Candle x={CANDLE.x} y={CANDLE.y} s={0.55} t={t} />
          <g transform={`translate(${KX} 0) scale(-1 1) translate(${-KX} 0)`}>
            <Figure id="lk" pose="kneel" x={KX} y={965} s={0.9} t={t} expr={t < 9 ? 'sad' : 'neutral'} light="right" heart={ip(t, [3.5, 9], [0.35, 1])} lookUp={ip(t, [4, 7], [0, 0.5])} />
          </g>
          <Dust t={t} x0={0} y0={300} w={1500} h={700} slope={0} color="#fff1c9" n={60} seed={4} />
        </>
      }
      html={<Caption text="No te desampararé, ni te dejaré." sub="HEBREOS 13:5" p={ip(t, [5.4, 6.4]) * ip(t, [12, 12.8], [1, 0])} top={120} size={66} glow="0 0 30px rgba(255,200,110,0.65), 0 4px 16px rgba(60,30,0,0.6)" />}
    />
  );
};

const Dawn: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('dawn')}
      plate="film/plate-bedroom-dawn.webp"
      z={[1.0, 1.07]}
      origin="40% 60%"
      fadeIn={1.2}
      svg={
        <>
          <Figure id="dw" pose="stand" x={780} y={968} s={0.9} t={t} expr={t < 4.5 ? 'neutral' : 'smile'} lookUp={ip(t, [1, 3], [0, 0.45])} heart={0.55} light="left" />
          <Dust t={t} x0={430} y0={300} w={360} h={700} color="#ffe2a3" seed={5} />
        </>
      }
      html={<DayCounter day={48} opacity={ip(t, [0.8, 1.4])} />}
    />
  );
};

/* ════════ ACTO 4 — No estás solo ════════ */

const Friend: React.FC = () => {
  const t = useT();
  const FRIEND_SHIRT = '#b07a4f';
  const seated = t > 5.2;
  const arm = ip(t, [6.0, 7.2]);
  return (
    <Stage
      dur={dur('friend')}
      plate="film/plate-church.webp"
      plateFilter="brightness(1.08) sepia(0.18)"
      z={[1.0, 1.1]}
      origin="14% 72%"
      svg={
        <>
          <g style={{filter: 'saturate(0.7) brightness(0.9)'}} opacity={0.9}>
            <Figure id="w1" pose="stand" x={1010} y={950} s={0.92} t={t} expr="smile" headTilt={10} light="right" shirt="#8a6f9e" />
            <Figure id="w2" pose="stand" x={1095} y={950} s={0.88} t={t + 1} expr="smile" headTilt={-10} light="right" shirt="#7d9a6a" />
            <Figure id="w3" pose="stand" x={1290} y={950} s={0.9} t={t + 2} expr="smile" light="right" shirt="#a8645a" />
          </g>
          <Figure id="fh" pose="sitBed" x={170} y={950} s={1.0} t={t} expr={t < 8.2 ? 'sad' : 'smile'} headTilt={t < 7 ? 10 : ip(t, [7, 8.2], [10, -4])} heart={ip(t, [8.2, 11], [0, 0.7])} />
          {seated ? (
            <Figure id="ff" pose="sitBed" x={335} y={950} s={1.0} t={t} expr="smile" headTilt={-8} shirt={FRIEND_SHIRT} light="right" reach={arm} reachX={-118} />
          ) : (
            <Figure id="fw" pose="walk" facing="left" x={ip(t, [0.3, 5.2], [1150, 335])} y={950} s={1.0} t={t} expr="neutral" shirt={FRIEND_SHIRT} light="right" />
          )}
          <Dust t={t} x0={250} y0={160} w={260} h={600} slope={0.4} color="#fff3d6" n={24} seed={6} />
        </>
      }
    />
  );
};

const Hill: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('hill')}
      plate="film/plate-hill-dawn.webp"
      z={[1.0, 1.1]}
      origin="64% 50%"
      fadeOut={0.8}
      svg={
        <>
          <Glow id="hg" x={1240} y={500} r={ip(t, [0, 12], [380, 620])} o={0.7} color="#ffd38a" />
          <g style={{filter: 'brightness(0.72)'}}>
            <Figure id="hl" pose="stand" x={1240} y={905} s={0.85} t={t} back heart={1} light="right" />
          </g>
        </>
      }
      html={
        <>
          <Caption text="SOLEDAD." p={ip(t, [2.6, 3.6])} top={250} size={150} italic={false} color="#22314a" glow="0 4px 24px rgba(255,236,200,0.6)" />
          <Caption text="Nunca estuviste solo." p={ip(t, [5, 6])} top={460} size={64} color="#22314a" glow="0 2px 18px rgba(255,236,200,0.7)" />
        </>
      }
    />
  );
};

const Cta: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#07090e', opacity: ip(t, [0, 0.5])}}>
      <TextCard lines={['Si esto te habló, escribe:', 'No estoy solo.']} p={ip(t, [0.4, 2.4])} accent={1} />
      <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: FILM_SERIF, fontWeight: 600, fontSize: 30, letterSpacing: '0.5em', color: '#f5c451', opacity: ip(t, [2.4, 3.2]) * 0.8}}>LUMBRE</div>
    </AbsoluteFill>
  );
};

/* ── Grano y viñeta comunes ── */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <defs>
        <filter id="fin-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 8} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <radialGradient id="fin-vig" cx="50%" cy="52%" r="72%">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </radialGradient>
      </defs>
      <rect width="1920" height="1080" filter="url(#fin-grain)" opacity="0.06" style={{mixBlendMode: 'overlay'}} />
      <rect width="1920" height="1080" fill="url(#fin-vig)" />
    </svg>
  );
};

/* ── Sonido ── */
export type Cue = {src: string; at: number; vol: number; len?: number; fadeIn?: number; fadeOut?: number; duck?: boolean; /** segundos que se saltan del archivo */ skip?: number};

const VOICES: Cue[] = [
  {src: 'film/voz/fx/inicio.wav', at: 1.1, vol: 1},
  {src: 'film/voz/fx/nadie-te-ve.wav', at: S.door[0] + 2.8, vol: 1},
  {src: 'film/voz/fx/aqui-no-perteneces.wav', at: S.church[0] + 5.5, vol: 1},
  {src: 'film/voz/fx/siempre-solo.wav', at: S.rain[0] + 4.5, vol: 1},
  {src: 'film/voz/fx/versiculo.wav', at: S.light[0] + 5.4, vol: 1},
  {src: 'film/voz/fx/final.wav', at: S.hill[0] + 5, vol: 1},
];
const VOICE_LEN = [2.4, 1.7, 2.2, 2.2, 3.2, 2.1];

const M = 'audio/music/el/';
const MUSIC: Cue[] = [
  {src: M + 'soledad-1-rutina.mp3', at: 0, vol: 0.55, len: S.door[0] + 1, fadeOut: 2},
  {src: M + 'soledad-2-voz.mp3', at: S.door[0], vol: 0.5, len: S.spot[1] - 2 - S.door[0], fadeIn: 1, fadeOut: 0.6},
  {src: M + 'soledad-3-luz.mp3', at: S.candle[0], vol: 0.62, len: 44, fadeIn: 0.5, fadeOut: 3},
  {src: M + 'soledad-4-amanecer.mp3', at: S.dawn[0], vol: 0.5, len: 40, fadeIn: 3, fadeOut: 3},
];

const X = 'audio/sfx/gen/';
const SFX: Cue[] = [
  {src: 'audio/sfx/reloj-tictac-largo.mp3', at: S.phone[0], vol: 0.22, len: 8, fadeIn: 0.5, fadeOut: 0.5},
  {src: 'audio/sfx/reloj-tictac-largo.mp3', at: S.kitchen[0], vol: 0.14, len: 7, fadeIn: 0.5, fadeOut: 0.5},
  {src: X + 'film-cubiertos.mp3', at: S.kitchen[0] + 1.5, vol: 0.4},
  {src: X + 'film-calle-noche.mp3', at: S.street[0], vol: 0.4, len: 8, fadeIn: 0.5, fadeOut: 0.6},
  {src: X + 'film-risas-lejanas.mp3', at: S.street[0] + 1.2, vol: 0.3, fadeOut: 1},
  {src: 'audio/sfx/reloj-tictac-largo.mp3', at: S.ceiling[0], vol: 0.3, len: 5.5, fadeIn: 0.5, fadeOut: 0.8},
  {src: X + 'film-puerta-cruje.mp3', at: S.door[0] + 0.3, vol: 0.5},
  {src: X + 'film-voz-aliento.mp3', at: S.door[0] + 1.6, vol: 0.35},
  {src: X + 'film-iglesia-murmullo.mp3', at: S.church[0], vol: 0.35, fadeIn: 0.5},
  {src: X + 'film-iglesia-murmullo.mp3', at: S.church[0] + 7, vol: 0.3, len: 5, fadeOut: 1},
  {src: X + 'film-voz-aliento.mp3', at: S.church[0] + 4.4, vol: 0.3},
  {src: X + 'bed-lluvia-suave.mp3', at: S.rain[0], vol: 0.5, len: 10, fadeIn: 0.4, fadeOut: 0.3},
  {src: X + 'latido-profundo.mp3', at: S.rain[0] + 2, vol: 0.45},
  {src: X + 'latidos.mp3', at: S.spot[0] + 0.5, vol: 0.45},
  {src: X + 'latido-profundo.mp3', at: S.spot[0] + 5.5, vol: 0.4, fadeOut: 1.5},
  {src: X + 'film-cerilla-vela.mp3', at: S.candle[0] + 1.8, vol: 0.7},
  {src: X + 'reverse-swell-1.mp3', at: S.light[0] - 1, vol: 0.35},
  {src: X + 'film-luz-crece.mp3', at: S.light[0] + 1.5, vol: 0.45},
  {src: X + 'luz-revelacion.mp3', at: S.light[0] + 4, vol: 0.4},
  {src: 'audio/sfx/dawn-birds.mp3', at: S.dawn[0], vol: 0.35, len: 10, fadeIn: 1.2, fadeOut: 1},
  {src: X + 'film-iglesia-murmullo.mp3', at: S.friend[0], vol: 0.3, fadeIn: 0.6},
  {src: X + 'film-iglesia-murmullo.mp3', at: S.friend[0] + 7, vol: 0.25, len: 6, fadeOut: 1.5},
  {src: 'audio/sfx/dawn-birds.mp3', at: S.hill[0], vol: 0.25, len: 12, fadeIn: 1, fadeOut: 2},
];

export const makeDuck = (voices: Cue[], lens?: number[]) => (sec: number) => {
  let d = 1;
  voices.forEach((v) => {
    const len = lens?.[voices.indexOf(v)] ?? VOICE_LEN[VOICES.findIndex((x) => x.src === v.src)] ?? 2.5;
    const a = v.at - 0.3;
    const b = v.at + len + 0.5;
    const env = ip(sec, [a - 0.4, a]) * ip(sec, [b, b + 0.8], [1, 0]);
    d = Math.min(d, 1 - 0.45 * env);
  });
  return d;
};
const duckAt = makeDuck(VOICES);

export const CueAudio: React.FC<{c: Cue; duck?: boolean; duckFn?: (sec: number) => number}> = ({c, duck, duckFn = duckAt}) => (
  <Sequence from={Math.round(c.at * F)} durationInFrames={c.len ? Math.round(c.len * F) : undefined} layout="none">
    <Audio
      src={staticFile(c.src)}
      trimBefore={c.skip ? Math.round(c.skip * F) : undefined}
      volume={(f) => {
        const s = f / F;
        const len = c.len ?? 999;
        const fi = c.fadeIn ? ip(s, [0, c.fadeIn]) : 1;
        const fo = c.fadeOut && c.len ? ip(s, [len - c.fadeOut, len], [1, 0]) : 1;
        return c.vol * fi * fo * (duck ? duckFn(c.at + s) : 1);
      }}
    />
  </Sequence>
);

/* ── Película ── */
const SCENES: [keyof typeof S, React.FC][] = [
  ['open', Open],
  ['phone', Phone],
  ['kitchen', Kitchen],
  ['street', Street],
  ['ceiling', Ceiling],
  ['door', Door],
  ['church', Church],
  ['rain', RainScene],
  ['spot', Spot],
  ['candle', CandleScene],
  ['kneel', Kneel],
  ['light', LightScene],
  ['dawn', Dawn],
  ['friend', Friend],
  ['hill', Hill],
  ['cta', Cta],
];

export const Soledad: React.FC = () => (
  <AbsoluteFill style={{background: '#05070b'}}>
    {SCENES.map(([k, C]) => (
      <Sequence key={k} from={S[k][0] * F} durationInFrames={dur(k) * F}>
        <C />
      </Sequence>
    ))}
    <Finish />
    {MUSIC.map((c, i) => (
      <CueAudio key={`m${i}`} c={c} duck />
    ))}
    {SFX.map((c, i) => (
      <CueAudio key={`s${i}`} c={c} />
    ))}
    {VOICES.map((c, i) => (
      <CueAudio key={`v${i}`} c={c} />
    ))}
  </AbsoluteFill>
);

/* ════════ CORTE VERTICAL (1080×1920, ~55 s): ojos → mentiras → silencio → la Luz → final ════════
 * Cada tramo reusa una escena del corto desde su segundo `a`, escalada `k` y con paneo `pan` [[t, xCentro]]
 * (coordenadas 16:9). Los textos los pone el vertical, centrados y fuera de la barra de TikTok. */
export type VSeg = {scene: React.FC; a: number; len: number; k: number; pan: [number, number][]};
const VSEGS: VSeg[] = [
  {scene: Door, a: 0, len: 6, k: 1.3, pan: [[0, 660], [0.9, 660], [2.6, 1290]]},
  {scene: Church, a: 3, len: 6, k: 1.3, pan: [[0, 1230], [2.2, 1230], [3.8, 470]]},
  {scene: RainScene, a: 2, len: 6, k: 1.3, pan: [[0, 900], [6, 1000]]},
  {scene: Spot, a: 1.5, len: 7, k: 1.25, pan: [[0, 1010], [7, 1010]]},
  {scene: CandleScene, a: 1, len: 6, k: 1.1, pan: [[0, 645], [6, 660]]},
  {scene: Kneel, a: 2, len: 5, k: 1.3, pan: [[0, 430], [5, 400]]},
  {scene: LightScene, a: 3, len: 10.5, k: 1.2, pan: [[0, 500], [10.5, 560]]},
  {scene: Hill, a: 2, len: 9, k: 1.3, pan: [[0, 1240], [9, 1240]]},
];
const VB = VSEGS.reduce<number[]>((acc, _s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + VSEGS[i - 1].len], []);
export const SOLEDAD_VERTICAL_DURATION = Math.round((VB[VB.length - 1] + VSEGS[VSEGS.length - 1].len) * F);
export const V_TOP = 190;

export const VSegView: React.FC<{seg: VSeg}> = ({seg}) => {
  const t = useT();
  const cx = interpolate(t, seg.pan.map((p) => p[0]), seg.pan.map((p) => p[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x * (3 - 2 * x)});
  const half = 540 / seg.k;
  const x = Math.max(half, Math.min(1920 - half, cx));
  const C = seg.scene;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: V_TOP, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${seg.k}) translateX(${-(x - half)}px)`}}>
        <Sequence from={-Math.round(seg.a * F)} layout="none">
          <div style={{position: 'absolute', inset: 0, width: 1920, height: 1080}}>
            <C />
          </div>
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

export const VText: React.FC<{text: string; from: number; to: number; top: number; size?: number; color?: string; paper?: boolean; red?: boolean; italic?: boolean; sub?: string; glow?: string; paperBg?: string; tremble?: boolean}> = ({text, from, to, top, size = 70, color = '#f3ead6', paper, red, italic = true, sub, glow, paperBg = '#e8dcc3', tremble}) => {
  const t = useT();
  const p = ip(t, [from, from + 0.5]) * ip(t, [to - 0.4, to], [1, 0]);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${(1 - p) * -24}px)`}}>
      <div
        style={{
          fontFamily: FILM_SERIF,
          fontStyle: italic ? 'italic' : 'normal',
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.12,
          textAlign: 'center',
          color: paper ? (red ? '#9e2a1e' : '#3a2b1e') : color,
          background: paper ? paperBg : undefined,
          padding: paper ? '12px 34px' : undefined,
          boxShadow: paper ? '0 10px 22px rgba(0,0,0,0.55)' : undefined,
          transform: paper ? `rotate(-1.5deg)${tremble ? ` translate(${(Math.sin(t * 53) * 1.6).toFixed(2)}px, ${(Math.cos(t * 47) * 1.2).toFixed(2)}px)` : ''}` : undefined,
          textShadow: paper ? undefined : glow ?? '0 4px 18px rgba(0,0,0,0.7)',
        }}
      >
        {text}
      </div>
      {sub ? <div style={{fontFamily: FILM_SERIF, fontWeight: 600, fontSize: size * 0.45, letterSpacing: '0.2em', color, marginTop: 14, textShadow: glow ?? '0 4px 18px rgba(0,0,0,0.7)'}}>{sub}</div> : null}
    </div>
  );
};

const V_VOICES: Cue[] = [
  {src: 'film/voz/fx/inicio.wav', at: 0.05, vol: 1},
  {src: 'film/voz/fx/nadie-te-ve.wav', at: VB[0] + 2.8, vol: 1},
  {src: 'film/voz/fx/aqui-no-perteneces.wav', at: VB[1] + 2.5, vol: 1},
  {src: 'film/voz/fx/siempre-solo.wav', at: VB[2] + 2.5, vol: 1},
  {src: 'film/voz/fx/versiculo.wav', at: VB[6] + 2.4, vol: 1},
  {src: 'film/voz/fx/final.wav', at: VB[7] + 3, vol: 1},
];
const V_MUSIC: Cue[] = [
  {src: M + 'soledad-2-voz.mp3', at: 0, skip: 2, vol: 0.5, len: VB[3] + 5.2, fadeOut: 1},
  {src: M + 'soledad-3-luz.mp3', at: VB[4], skip: 16, vol: 0.62, len: VB[7] - VB[4] + 0.6, fadeIn: 0.4, fadeOut: 2},
  {src: M + 'soledad-4-amanecer.mp3', at: VB[7] - 0.8, skip: 8, vol: 0.5, len: 9.8, fadeIn: 1.5, fadeOut: 1.2},
];
const V_SFX: Cue[] = [
  {src: X + 'film-puerta-cruje.mp3', at: 1.0, vol: 0.45},
  {src: X + 'film-iglesia-murmullo.mp3', at: VB[1], vol: 0.35, len: 6, fadeIn: 0.3, fadeOut: 0.4},
  {src: X + 'bed-lluvia-suave.mp3', at: VB[2], vol: 0.5, len: 6, fadeIn: 0.3, fadeOut: 0.2},
  {src: X + 'latido-profundo.mp3', at: VB[2] + 0.5, vol: 0.45},
  {src: X + 'latidos.mp3', at: VB[3] + 0.3, vol: 0.45, fadeOut: 1},
  {src: X + 'film-cerilla-vela.mp3', at: VB[4] + 0.8, vol: 0.7},
  {src: X + 'reverse-swell-1.mp3', at: VB[6] - 1, vol: 0.35},
  {src: X + 'film-luz-crece.mp3', at: VB[6] + 0.2, vol: 0.45},
  {src: X + 'luz-revelacion.mp3', at: VB[6] + 1.2, vol: 0.4},
  {src: 'audio/sfx/dawn-birds.mp3', at: VB[7], vol: 0.25, len: 9, fadeIn: 1, fadeOut: 1.5},
];
const vDuck = makeDuck(V_VOICES);

export const SoledadVertical: React.FC = () => (
  <AbsoluteFill style={{background: '#05070b'}}>
    <VerticalCtx.Provider value>
      {VSEGS.map((seg, i) => (
        <Sequence key={i} from={Math.round(VB[i] * F)} durationInFrames={Math.round(seg.len * F)}>
          <VSegView seg={seg} />
        </Sequence>
      ))}
    </VerticalCtx.Provider>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <defs>
        <linearGradient id="v-fadeT" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05070b" />
          <stop offset="1" stopColor="#05070b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="v-fadeB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05070b" stopOpacity="0" />
          <stop offset="1" stopColor="#05070b" />
        </linearGradient>
      </defs>
      <rect x="0" y={V_TOP - 2} width="1080" height="70" fill="url(#v-fadeT)" />
      <rect x="0" y={V_TOP + 1080 * 1.1 - 150} width="1080" height="420" fill="url(#v-fadeB)" />
    </svg>
    {/* textos (segundos del vertical) */}
    <VText text="Todas las noches terminan igual." from={-0.5} to={2.7} top={330} size={74} />
    <VText text="nadie te ve." from={VB[0] + 2.9} to={VB[1]} top={330} paper red />
    <VText text="aquí no perteneces." from={VB[1] + 2.6} to={VB[2]} top={330} paper red />
    <VText text="siempre vas a estar solo." from={VB[2] + 2.6} to={VB[3]} top={330} paper red />
    <VText text="La soledad no grita." from={VB[3] + 0.7} to={VB[3] + 6.6} top={330} />
    <VText text="Susurra." from={VB[3] + 3.7} to={VB[3] + 6.6} top={430} color="#d9534a" />
    <VText text="Pero había otra voz." from={VB[5] + 1} to={VB[6]} top={330} paper />
    <VText text="No te desampararé, ni te dejaré." sub="HEBREOS 13:5" from={VB[6] + 2.4} to={VB[7] - 0.3} top={300} size={76} glow="0 0 30px rgba(255,200,110,0.65), 0 4px 16px rgba(60,30,0,0.6)" />
    <VText text="SOLEDAD." from={VB[7] + 0.6} to={VB[7] + 9} top={330} size={150} italic={false} color="#22314a" glow="0 4px 24px rgba(255,236,200,0.6)" />
    <VText text="Nunca estuviste solo." from={VB[7] + 3} to={VB[7] + 9} top={520} size={72} color="#22314a" glow="0 2px 18px rgba(255,236,200,0.7)" />
    <VText text="Si esto te habló, escribe: No estoy solo." from={VB[7] + 5.6} to={VB[7] + 9} top={1350} size={58} />
    {V_MUSIC.map((c, i) => (
      <CueAudio key={`vm${i}`} c={c} duck duckFn={vDuck} />
    ))}
    {V_SFX.map((c, i) => (
      <CueAudio key={`vs${i}`} c={c} />
    ))}
    {V_VOICES.map((c, i) => (
      <CueAudio key={`vv${i}`} c={c} />
    ))}
  </AbsoluteFill>
);
