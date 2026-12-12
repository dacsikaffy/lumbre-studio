/**
 * Thumbnails for the comic long-form «Así murieron los 12 apóstoles» (guiones/largo-apostoles.md).
 * The YouTube test pairs each with one title:
 *   A Wall  → "Así murieron los 12 apóstoles (y el único que sobrevivió)": twelve cards, eleven crossed out, Juan in gold.
 *   B Fuego → "Así murieron los 12 apóstoles: lo que la Biblia no cuenta": Pedro at the fire, bubble "No lo conozco."
 *   C Abajo → "¿Morirías por una mentira? Así murieron los 12 apóstoles": old Pedro, the frame upside down.
 * Art: public/longform/apostoles/cast/ (Flow batch 1, upscaled). No violence is shown in any of them.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadBangers} from '@remotion/google-fonts/Bangers';
import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';

const {fontFamily: ANTON} = loadAnton();
const {fontFamily: BANGERS} = loadBangers();
const GOLD = '#ffd23f';
const INK = '#120a04';
const RED = '#d8261c';
const CREAM = '#f6ead0';
const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');
const cast = (f: string) => staticFile(`longform/apostoles/cast/${f}.jpg`);

const WALL: {f: string; name: string}[] = [
  {f: 'p01-pedro', name: 'Pedro'},
  {f: 'p02-andres', name: 'Andrés'},
  {f: 'p03-santiago', name: 'Santiago'},
  {f: 'p04-juan', name: 'Juan'},
  {f: 'p05-felipe', name: 'Felipe'},
  {f: 'p06-bartolome', name: 'Bartolomé'},
  {f: 'p07-tomas', name: 'Tomás'},
  {f: 'p12-mateo', name: 'Mateo'},
  {f: 'p08-santiago-alfeo', name: 'Santiago'},
  {f: 'p09-tadeo', name: 'Tadeo'},
  {f: 'p10-simon', name: 'Simón'},
  {f: 'p11-judas', name: 'Judas'},
];

/** a hand-drawn red marker X over a card */
const MarkerX: React.FC<{w: number; h: number; seed: number}> = ({w, h, seed}) => {
  const j = (k: number) => ((Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1) * 10;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={RED} strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.93}>
        <path d={`M ${18 + j(1)} ${22 + j(2)} Q ${w / 2 + j(3)} ${h / 2 - 8} ${w - 16 - j(4)} ${h - 30 + j(5)}`} />
        <path d={`M ${w - 20 + j(6)} ${18 + j(7)} Q ${w / 2 - 6} ${h / 2 + j(8)} ${16 + j(9)} ${h - 26 - j(10)}`} />
      </g>
    </svg>
  );
};

const CW = 196;
const CH = 250;
const GAP = 13;
const LEFT = (1280 - 6 * CW - 5 * GAP) / 2;
const TOP = 172;

const Card: React.FC<{i: number}> = ({i}) => {
  const c = WALL[i];
  const hero = c.f === 'p04-juan';
  const x = LEFT + (i % 6) * (CW + GAP);
  const y = TOP + Math.floor(i / 6) * (CH + GAP);
  const imgW = 560;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: CW, height: CH, overflow: 'hidden', borderRadius: 6,
        border: `5px solid ${hero ? GOLD : CREAM}`, boxSizing: 'border-box', background: CREAM,
        transform: hero ? 'scale(1.16)' : undefined, zIndex: hero ? 5 : 1,
        boxShadow: hero ? `0 0 0 5px ${INK}, 0 0 46px 14px rgba(255,210,63,0.75)` : '0 6px 14px rgba(0,0,0,0.55)',
      }}
    >
      <Img
        src={cast(c.f)}
        style={{position: 'absolute', width: imgW, left: (CW - 10) / 2 - imgW / 2, top: -14,
          filter: hero ? 'contrast(1.06) saturate(1.1)' : 'grayscale(0.55) brightness(0.82) contrast(1.05)'}}
      />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 40, background: hero ? GOLD : INK, textAlign: 'center',
        fontFamily: ANTON, fontSize: 27, lineHeight: '40px', color: hero ? INK : CREAM, textTransform: 'uppercase', letterSpacing: 1}}>
        {c.name}
      </div>
      {!hero && <MarkerX w={CW - 10} h={CH - 50} seed={i + 1} />}
    </div>
  );
};

/** A: the wall of twelve. */
export const ApoThumbWall: React.FC = () => {
  const hx = LEFT + 3 * (CW + GAP) + CW / 2;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #3a2614 0%, #1c1209 60%, #0c0804 100%)'}}>
      {WALL.map((_, i) => <Card key={i} i={i} />)}
      <div style={{position: 'absolute', left: 0, width: 1280, top: 8, textAlign: 'center', fontFamily: ANTON, fontSize: 118, lineHeight: 1.05,
        textTransform: 'uppercase', color: GOLD, letterSpacing: 1, textShadow: `${outline(INK, 8)}, 0 8px 24px rgba(0,0,0,0.7)`}}>
        no pudieron matarlo
      </div>
      {/* arrow from the headline to Juan */}
      <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0, zIndex: 6}}>
        <g stroke={GOLD} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" style={{filter: 'drop-shadow(0 0 0 #120a04) drop-shadow(3px 3px 0 #120a04)'}}>
          <path d={`M ${hx + 150} 140 Q ${hx + 130} 175 ${hx + 92} 186`} />
          <path d={`M ${hx + 112} 168 L ${hx + 90} 187 L ${hx + 118} 197`} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** B: Pedro at the fire, with the comic speech bubble. */
export const ApoThumbFuego: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={cast('tb-pedro-fuego')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08) saturate(1.08) brightness(1.04)'}} />
    <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={INK} strokeWidth={7} strokeLinejoin="round" fill="#fffdf6">
        <path d="M 915 312 L 742 392 L 868 300 Z" />
        <ellipse cx={1050} cy={190} rx={212} ry={148} />
      </g>
      <path d="M 905 306 L 760 386 L 872 296 Z" fill="#fffdf6" />
    </svg>
    <div style={{position: 'absolute', left: 860, width: 380, top: 78, height: 224, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: BANGERS, fontSize: 92, lineHeight: 0.98, color: INK, textAlign: 'center', letterSpacing: 2, transform: 'rotate(-3deg)'}}>
      <div>NO LO</div>
      <div>CONOZCO.</div>
    </div>
  </AbsoluteFill>
);

/** C: old Pedro, the whole frame upside down; the words read the right way up. */
export const ApoThumbAbajo: React.FC = () => (
  <AbsoluteFill style={{background: '#0d1030'}}>
    <AbsoluteFill style={{transform: 'rotate(180deg)'}}>
      <Img src={cast('tc-pedro-anciano')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08) saturate(1.06) brightness(1.06)'}} />
    </AbsoluteFill>
    <div style={{position: 'absolute', right: 54, top: 150, textAlign: 'right', fontFamily: ANTON, textTransform: 'uppercase', lineHeight: 0.94}}>
      <div style={{fontSize: 172, color: GOLD, textShadow: `${outline(INK, 9)}, 0 0 44px rgba(255,200,80,0.35)`}}>boca</div>
      <div style={{fontSize: 172, color: GOLD, textShadow: `${outline(INK, 9)}, 0 0 44px rgba(255,200,80,0.35)`}}>abajo</div>
      <div style={{fontSize: 64, marginTop: 14, color: '#fff', textShadow: outline(INK, 6)}}>lo pidió él</div>
    </div>
  </AbsoluteFill>
);

/* ---------- v2 (10 Dec 2026): measured against the niche's top 48 thumbnails ----------
 * The winners are warm and glowing, with one dominant subject. v1 B and C were too dark (L 28 / 25 vs 39 median,
 * 56–67 % of the frame near-black vs 31 %), C was cold (31 % warm vs 57 %), and A had twice the niche's edge density
 * (twelve equal cards, no focal point). v2: one hero per thumbnail, warm light, bigger faces, less clutter. */
const cut = (f: string) => staticFile(`longform/apostoles/cut/${f}.png`);
const rim = (c: string, w: number) =>
  [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `drop-shadow(${(Math.cos((a * Math.PI) / 180) * w).toFixed(1)}px ${(Math.sin((a * Math.PI) / 180) * w).toFixed(1)}px 0 ${c})`).join(' ');

const Fallen: React.FC<{f: string; x: number; y: number; d: number; seed: number}> = ({f, x, y, d, seed}) => {
  const iw = d * 3.4;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: d, height: d}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', border: `4px solid ${CREAM}`, boxSizing: 'border-box', background: CREAM, boxShadow: '0 5px 12px rgba(0,0,0,0.5)'}}>
        <Img src={cast(f)} style={{position: 'absolute', width: iw, left: d / 2 - iw / 2 - 4, top: -d * 0.2, filter: 'grayscale(0.6) brightness(0.85) contrast(1.05)'}} />
      </div>
      <MarkerX w={d} h={d} seed={seed} />
    </div>
  );
};

/** A v2: Juan big and glowing, the other eleven small and crossed out. */
export const ApoThumbWall2: React.FC = () => {
  const others = WALL.filter((c) => c.f !== 'p04-juan');
  const D = 98;
  const GX = 612;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 95% at 24% 46%, #ffe08a 0%, #f0a83a 24%, #b8621c 52%, #4a2408 82%, #241004 100%)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 24% 40%, rgba(255,255,235,0.85) 0%, rgba(255,240,190,0.0) 26%)'}} />
      <Img src={cut('p04-juan')} style={{position: 'absolute', width: 1000, left: -222, top: 150, filter: `${rim(GOLD, 5)} drop-shadow(0 0 30px rgba(255,220,120,0.9)) contrast(1.06) saturate(1.1)`}} />
      <div style={{position: 'absolute', left: GX - 8, width: 650, top: 14, textAlign: 'center', fontFamily: ANTON, textTransform: 'uppercase', lineHeight: 0.98}}>
        <div style={{fontSize: 122, color: GOLD, textShadow: `${outline(INK, 8)}, 0 8px 24px rgba(0,0,0,0.6)`}}>no pudieron</div>
        <div style={{fontSize: 150, color: '#fff', textShadow: `${outline(INK, 9)}, 0 8px 24px rgba(0,0,0,0.6)`}}>matarlo</div>
      </div>
      {others.map((c, i) => {
        const row = i < 6 ? 0 : 1;
        const col = row ? i - 6 : i;
        const n = row ? 5 : 6;
        const x = GX + (636 - n * D - (n - 1) * 8) / 2 + col * (D + 8);
        return <Fallen key={c.f} f={c.f} x={x} y={330 + row * (D + 10)} d={D} seed={i + 3} />;
      })}
      <div style={{position: 'absolute', left: GX, width: 636, top: 548, textAlign: 'center', fontFamily: ANTON, fontSize: 56, color: '#fff', textTransform: 'uppercase', textShadow: outline(INK, 6)}}>
        a los otros once, sí
      </div>
    </AbsoluteFill>
  );
};

/** B v2: tighter on the face, lit by the fire, bigger bubble. */
export const ApoThumbFuego2: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: 'scale(1.12)', transformOrigin: '45% 42%'}}>
      <Img src={cast('tb-pedro-fuego')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.24) contrast(1.06) saturate(1.22)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 70% at 8% 100%, rgba(255,140,40,0.7) 0%, rgba(255,120,30,0.25) 40%, rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 30% 40% at 45% 40%, rgba(255,190,120,0.28) 0%, rgba(0,0,0,0) 100%)', mixBlendMode: 'screen'}} />
    <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={INK} strokeWidth={8} strokeLinejoin="round" fill="#fffdf6">
        <path d="M 905 318 L 752 378 L 862 296 Z" />
        <ellipse cx={1040} cy={176} rx={226} ry={156} />
      </g>
      <path d="M 893 310 L 768 372 L 866 290 Z" fill="#fffdf6" />
    </svg>
    <div style={{position: 'absolute', left: 834, width: 412, top: 44, height: 264, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: BANGERS, fontSize: 104, lineHeight: 0.96, color: INK, textAlign: 'center', letterSpacing: 2, transform: 'rotate(-3deg)'}}>
      <div>NO LO</div>
      <div>CONOZCO.</div>
    </div>
  </AbsoluteFill>
);

/** C v2: bigger head, Rome's glow along the (upside-down) rooftops, and the subline names him. */
export const ApoThumbAbajo2: React.FC = () => (
  <AbsoluteFill style={{background: '#0d1030'}}>
    <AbsoluteFill style={{transform: 'rotate(180deg) scale(1.14)', transformOrigin: '50% 50%'}}>
      <AbsoluteFill style={{transform: 'translate(-5%, 0%)'}}>
        <Img src={cast('tc-pedro-anciano')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.18) contrast(1.06) saturate(1.12)'}} />
      </AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,120,30,0.85) 0%, rgba(255,150,60,0.45) 20%, rgba(255,150,60,0) 46%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 26% 40% at 36% 62%, rgba(255,200,120,0.4) 0%, rgba(0,0,0,0) 100%)', mixBlendMode: 'screen'}} />
    <div style={{position: 'absolute', right: 46, top: 150, textAlign: 'right', fontFamily: ANTON, textTransform: 'uppercase', lineHeight: 0.94}}>
      <div style={{fontSize: 178, color: GOLD, textShadow: `${outline(INK, 9)}, 0 0 44px rgba(255,200,80,0.35)`}}>boca</div>
      <div style={{fontSize: 178, color: GOLD, textShadow: `${outline(INK, 9)}, 0 0 44px rgba(255,200,80,0.35)`}}>abajo</div>
      <div style={{fontSize: 62, marginTop: 14, color: '#fff', textShadow: outline(INK, 6)}}>lo pidió pedro</div>
    </div>
  </AbsoluteFill>
);

/* ---------- A v3 (10 Dec 2026): the empty table. A2 read as a Canva collage (cut-out on a gradient, clip-art circles);
 * A3 is one integrated illustration (Flow TA): old Juan alone at the Last Supper table, eleven cups upside down.
 * Type: gold with a carved bevel, two layers (a dark extruded/outlined base, the gradient fill on top), because
 * text-shadow paints over a background-clip:text fill. */
const {fontFamily: CINZEL} = loadCinzel('normal', {weights: ['900'], subsets: ['latin', 'latin-ext']});
const GOLD_FILL = 'linear-gradient(180deg, #fff8d6 0%, #ffe07a 30%, #f2b232 55%, #c97a12 78%, #ffe9a0 100%)';
const extrude = (depth: number) =>
  [...Array.from({length: depth}, (_, i) => `0 ${i + 1}px 0 #4a2606`), outline('#120a04', 5), `0 ${depth + 6}px 26px rgba(0,0,0,0.75)`].join(', ');

const GoldWord: React.FC<{text: string; size: number; font: string; spacing?: number; depth?: number}> = ({text, size, font, spacing = 0, depth = 7}) => (
  <div style={{position: 'relative', fontFamily: font, fontSize: size, lineHeight: 1, letterSpacing: spacing, whiteSpace: 'nowrap', textTransform: 'uppercase'}}>
    <div style={{color: '#7a440c', textShadow: extrude(depth)}}>{text}</div>
    <div style={{position: 'absolute', left: 0, top: 0, background: GOLD_FILL, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{text}</div>
  </div>
);

const Mesa: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={cast('ta-mesa')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.18) contrast(1.08) saturate(1.42) sepia(0.08)'}} />
    {/* the lamp's warmth on the table and on his face */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 34% 40% at 47% 80%, rgba(255,170,70,0.55) 0%, rgba(255,140,40,0.18) 45%, rgba(0,0,0,0) 75%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 24% 34% at 27% 30%, rgba(255,200,130,0.3) 0%, rgba(0,0,0,0) 100%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 85% at 40% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
    {children}
  </AbsoluteFill>
);

/** A v3, Anton: the YouTube-standard heavy type. */
export const ApoThumbMesa: React.FC = () => (
  <Mesa>
    <div style={{position: 'absolute', right: 40, top: 34, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4}}>
      <GoldWord text="solo quedó" size={118} font={ANTON} spacing={1} />
      <GoldWord text="él" size={176} font={ANTON} spacing={2} depth={9} />
    </div>
  </Mesa>
);

/** A v3, Cinzel: the carved, biblical-epic serif the niche's premium channels use. */
export const ApoThumbMesaSerif: React.FC = () => (
  <Mesa>
    <div style={{position: 'absolute', right: 36, top: 30, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6}}>
      <GoldWord text="solo quedó" size={90} font={CINZEL} spacing={1} />
      <GoldWord text="él" size={170} font={CINZEL} spacing={4} depth={9} />
    </div>
  </Mesa>
);

/* ---------- D "SOLO UNO" (12 Dec 2026): the promise of the title at a glance. A gallery wall of the twelve portraits:
 * eleven in cold shadow, Juan the only one in the lamp's light, stepping out of the row in a gold frame.
 * No X's or clip-art: one lit scene (shared light pool, frames that catch it, grain), so it doesn't read as a collage.
 * All twelve Flow portraits share one framing (face centred at x 0.50, y 0.40, face ≈ 0.24 of the width). */
const D_ORDER = ['p01-pedro', 'p02-andres', 'p03-santiago', 'p05-felipe', 'p04-juan', 'p06-bartolome', 'p07-tomas', 'p12-mateo', 'p08-santiago-alfeo', 'p09-tadeo', 'p10-simon', 'p11-judas'];
const TW = 150;
const TH = 184;
const TG = 13;
const GX0 = 1280 - 30 - (4 * TW + 3 * TG);
const GY0 = (720 - (3 * TH + 2 * TG)) / 2;

const Portrait: React.FC<{f: string; w: number; h: number; lit: boolean}> = ({f, w, h, lit}) => {
  const iw = (w * 0.62) / 0.24; // face fills ~62 % of the tile width (and the image overfills the tile)
  const ih = (iw * 1536) / 2752;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#000'}}>
      <Img
        src={lit ? cast(f) : staticFile(`longform/apostoles/comic/duo/${f}.jpg`)}
        style={{
          position: 'absolute',
          width: iw,
          height: ih,
          left: w / 2 - iw * 0.5,
          top: h * 0.45 - ih * 0.4,
          filter: lit ? 'brightness(1.12) contrast(1.08) saturate(1.25)' : 'brightness(0.84) contrast(1.08) saturate(0.5)',
        }}
      />
      {!lit && <div style={{position: 'absolute', inset: 0, background: 'rgba(70,95,170,0.24)', mixBlendMode: 'multiply'}} />}
      {lit && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 70% at 30% 35%, rgba(255,200,120,0.35) 0%, rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />}
      {/* inner shadow so the image sits inside the frame */}
      <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 18px rgba(0,0,0,0.75)'}} />
    </div>
  );
};

const Frame: React.FC<{x: number; y: number; w: number; h: number; lit?: boolean; children: React.ReactNode}> = ({x, y, w, h, lit, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      padding: lit ? 9 : 6,
      boxSizing: 'border-box',
      background: lit ? 'linear-gradient(145deg, #fff1b8 0%, #f2b232 30%, #a8650f 60%, #ffd76a 100%)' : 'linear-gradient(145deg, #a8763c 0%, #5a3a1c 50%, #8a5e2e 100%)',
      boxShadow: lit ? '0 0 46px 14px rgba(255,200,90,0.7), 0 18px 34px rgba(0,0,0,0.8)' : '0 10px 20px rgba(0,0,0,0.7)',
    }}
  >
    <div style={{position: 'relative', width: '100%', height: '100%'}}>{children}</div>
  </div>
);

export const ApoThumbSoloUno: React.FC = () => {
  const JI = D_ORDER.indexOf('p04-juan');
  const jx = GX0 + (JI % 4) * (TW + TG);
  const jy = GY0 + Math.floor(JI / 4) * (TH + TG);
  const S = 1.42;
  const lightX = jx + TW / 2;
  const lightY = jy + TH / 2;
  return (
    <AbsoluteFill style={{background: '#2a180c'}}>
      {/* the wall: dark plaster, the lamp's pool around Juan */}
      <Img src={staticFile('kothon/tex/paper.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5, filter: 'sepia(1) brightness(0.72) contrast(1.3)'}} />
      <AbsoluteFill style={{background: `radial-gradient(circle 520px at ${lightX}px ${lightY}px, rgba(255,190,90,0.7) 0%, rgba(230,130,40,0.32) 40%, rgba(0,0,0,0) 78%)`}} />
      {D_ORDER.map((f, i) => {
        if (i === JI) return null;
        const x = GX0 + (i % 4) * (TW + TG);
        const y = GY0 + Math.floor(i / 4) * (TH + TG);
        return (
          <Frame key={f} x={x} y={y} w={TW} h={TH}>
            <Portrait f={f} w={TW - 12} h={TH - 12} lit={false} />
          </Frame>
        );
      })}
      {/* the lamp's light spills over the frames nearest Juan */}
      <AbsoluteFill style={{background: `radial-gradient(circle 300px at ${lightX}px ${lightY}px, rgba(255,180,90,0.22) 0%, rgba(0,0,0,0) 100%)`, mixBlendMode: 'screen'}} />
      {/* Juan steps out of the row */}
      <Frame x={jx + (TW - TW * S) / 2 + 6} y={jy + (TH - TH * S) / 2} w={TW * S} h={TH * S} lit>
        <Portrait f="p04-juan" w={TW * S - 18} h={TH * S - 18} lit />
      </Frame>
      <div
        style={{
          position: 'absolute',
          left: jx + 6 + TW / 2 - 62,
          top: jy + (TH + TH * S) / 2 - 8,
          width: 124,
          textAlign: 'center',
          padding: '3px 0 2px',
          background: 'linear-gradient(180deg, #ffe48a, #c9862a)',
          border: '2px solid #4a2606',
          fontFamily: CINZEL,
          fontSize: 26,
          color: '#2a1404',
          letterSpacing: 3,
          boxShadow: '0 6px 12px rgba(0,0,0,0.7)',
        }}
      >
        JUAN
      </div>
      {/* type */}
      <div style={{position: 'absolute', left: 30, top: 160, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0}}>
        <GoldWord text="solo" size={142} font={CINZEL} spacing={4} depth={8} />
        <GoldWord text="uno" size={196} font={CINZEL} spacing={6} depth={10} />
      </div>
      {/* grade: vignette and grain, one image */}
      <Img src={staticFile('kothon/tex/paper.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.1, mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 80% at 55% 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.38) 100%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(circle 520px at ${lightX}px ${lightY}px, rgba(255,210,140,0.08) 0%, rgba(0,0,0,0) 60%)`, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
