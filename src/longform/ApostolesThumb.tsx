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
