/**
 * Kothon Files channel identity (Dec 2026): profile logo (800×800, shown as a circle down to ~48 px) and channel banner
 * (2560×1440; only the centre 1546×423 is safe on every device; TV shows all of it). Same look as the episodes.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT, Paper, hardShadow} from './look';

const Grain: React.FC<{o?: number; size?: number}> = ({o = 0.2, size = 700}) => (
  <AbsoluteFill style={{backgroundImage: `url(${staticFile('kothon/tex/grain.png')})`, backgroundSize: `${size}px ${size}px`, mixBlendMode: 'overlay', opacity: o}} />
);

const RingText: React.FC<{text: string; r: number; size: number; color: string; cx: number; cy: number; spacing?: number}> = ({text, r, size, color, cx, cy, spacing = 1}) => (
  <svg width={cx * 2} height={cy * 2} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <path id="ring" d={`M ${cx} ${cy} m -${r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 -${2 * r} 0`} />
    </defs>
    <text fill={color} fontFamily={FONT.stamp} fontSize={size} letterSpacing={spacing}>
      <textPath href="#ring" startOffset="0" textLength={2 * Math.PI * r - size * 0.6} lengthAdjust="spacing">
        {text}
      </textPath>
    </text>
  </svg>
);

/** A: the rubber stamp. Oxblood ring stamp on manila, a huge ink K in the middle. */
const LogoA: React.FC = () => (
  <AbsoluteFill style={{background: C.camel}}>
    <Paper opacity={0.5} />
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(252,239,206,0.35) 0%, rgba(0,0,0,0) 60%)'}} />
    <div style={{position: 'absolute', left: 80, top: 80, width: 640, height: 640, borderRadius: '50%', border: `24px solid ${C.oxblood}`, boxSizing: 'border-box'}} />
    <div style={{position: 'absolute', left: 168, top: 168, width: 464, height: 464, borderRadius: '50%', border: `8px solid ${C.oxblood}`, boxSizing: 'border-box'}} />
    <RingText text="KOTHON FILES  ★  DECLASSIFIED  ★  KOTHON FILES  ★  DECLASSIFIED  ★" r={250} size={34} color={C.oxblood} cx={400} cy={400} spacing={2.4} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 222, textAlign: 'center', fontFamily: FONT.stamp, fontSize: 330, lineHeight: 1, color: C.ink, textShadow: hardShadow(10, 12, 'rgba(143,43,34,0.9)')}}>K</div>
    <Grain o={0.22} />
  </AbsoluteFill>
);

/** B: the case file. Ink background, a manila folder with its tab, "KF" stamped in oxblood. */
const LogoB: React.FC = () => (
  <AbsoluteFill style={{background: C.ink}}>
    <div style={{position: 'absolute', left: 130, top: 190, width: 230, height: 90, background: C.camelDark, borderRadius: '22px 22px 0 0'}} />
    <div style={{position: 'absolute', left: 130, top: 250, width: 540, height: 380, background: C.camel, borderRadius: '0 18px 18px 18px', boxShadow: hardShadow(20, 22, 'rgba(0,0,0,0.6)'), overflow: 'hidden'}}>
      <Paper opacity={0.5} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: FONT.stamp, fontSize: 300, lineHeight: 1, color: C.ink, letterSpacing: -6}}>KF</div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 168, height: 46, background: C.ink, transform: 'rotate(-4deg)'}} />
    </div>
    <div
      style={{
        position: 'absolute',
        left: 400,
        top: 585,
        transform: 'translate(-50%, -50%) rotate(-8deg)',
        color: C.oxblood,
        border: `9px solid ${C.oxblood}`,
        padding: '0 22px',
        fontFamily: FONT.stamp,
        fontSize: 72,
        letterSpacing: 6,
        background: C.cream,
        WebkitMaskImage: `url(${staticFile('kothon/tex/stamp-mask.png')})`,
        WebkitMaskSize: '100% 100%',
        whiteSpace: 'nowrap',
      }}
    >
      FILES
    </div>
    <Grain o={0.18} />
  </AbsoluteFill>
);

/** C: the redacted K. Oxblood disc, cream K, a black redaction bar through it. */
const LogoC: React.FC = () => (
  <AbsoluteFill style={{background: C.oxblood}}>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 40% 35%, rgba(252,239,206,0.18) 0%, rgba(0,0,0,0) 55%), radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,5,10,0.45) 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: FONT.stamp, fontSize: 460, lineHeight: 1, color: C.cream, textShadow: hardShadow(16, 18, 'rgba(2,2,22,0.75)')}}>K</div>
    <div style={{position: 'absolute', left: 150, width: 500, top: 372, height: 74, background: C.ink, transform: 'rotate(-3deg)', boxShadow: hardShadow(8, 10, 'rgba(0,0,0,0.35)')}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: FONT.type, fontSize: 46, letterSpacing: 10, color: C.cream}}>FILES</div>
    <Grain o={0.2} />
  </AbsoluteFill>
);

/** Banner: the episode's port at dusk under a dark wash, the title in a file-card centred in the safe area. */
const Banner: React.FC<{img?: string; pos?: string}> = ({img = 'kothon/ep01/b4-15.jpg', pos = '50% 50%'}) => (
  <AbsoluteFill style={{background: C.deepNavy}}>
    <Img src={staticFile(img)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 42% 30% at 50% 50%, rgba(4,5,10,0.62) 0%, rgba(4,5,10,0.35) 60%, rgba(4,5,10,0.15) 100%)'}} />
    {/* safe area 1546×423 centred: x 507–2053, y 508–931 */}
    <div style={{position: 'absolute', left: 1280, top: 720, transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontFamily: FONT.type, fontSize: 40, letterSpacing: 14, color: C.camel, marginBottom: 6}}>FILE 001 IS OPEN</div>
      <div style={{fontFamily: FONT.stamp, fontSize: 200, lineHeight: 1, letterSpacing: 10, color: C.cream, textShadow: hardShadow(12, 14, 'rgba(2,2,22,0.85)'), whiteSpace: 'nowrap'}}>
        KOTHON <span style={{color: C.camel}}>FILES</span>
      </div>
      <div style={{marginTop: 14, padding: '10px 26px 6px', background: C.oxblood, boxShadow: hardShadow(8, 10, 'rgba(2,2,22,0.7)'), fontFamily: FONT.type, fontSize: 40, letterSpacing: 6, color: C.cream, whiteSpace: 'nowrap'}}>
        DECLASSIFIED COLD WAR STORIES · YOU ARE THE AGENT
      </div>
    </div>
    <Grain o={0.16} size={900} />
  </AbsoluteFill>
);

export const BRAND: {id: string; component: React.FC<any>; w: number; h: number; props?: object}[] = [
  {id: 'KTH-Logo-A', component: LogoA, w: 800, h: 800},
  {id: 'KTH-Logo-B', component: LogoB, w: 800, h: 800},
  {id: 'KTH-Logo-C', component: LogoC, w: 800, h: 800},
  {id: 'KTH-Banner-A', component: Banner, w: 2560, h: 1440, props: {img: 'kothon/ep01/b4-15.jpg', pos: '50% 40%'}},
  {id: 'KTH-Banner-B', component: Banner, w: 2560, h: 1440, props: {img: 'kothon/ep01/b2-10.jpg', pos: '50% 50%'}},
];
