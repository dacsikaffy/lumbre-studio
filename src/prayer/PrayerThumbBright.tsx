/**
 * MINIATURA LUMINOSA de oración (1280×720). La miniatura oscura sacó 0.7 % de clics en YouTube: a tamaño de
 * móvil era un rectángulo negro. Esta es clara, cálida y con un foco grande:
 *   · fondo de luz (degradado cálido + rayos), legible como "luz" desde lejos
 *   · una vela GRANDE a la izquierda (el foco), con halo
 *   · 2–3 palabras enormes en tinta oscura (o blanca con contorno en 'twilight'), rótulo en píldora
 * Estilos: 'gold' (amanecer dorado), 'sky' (cielo claro), 'twilight' (atardecer saturado, para la noche).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';

const {fontFamily: SERIF} = loadPlayfair('normal', {weights: ['800', '900'], subsets: ['latin']});
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['800'], subsets: ['latin']});

export type ThumbStyle = 'gold' | 'sky' | 'twilight';

const STYLES: Record<ThumbStyle, {bg: string; rays: string; ink: string; outline: string; pill: string; pillText: string; brand: string}> = {
  gold: {
    bg: 'radial-gradient(circle at 26% 55%, #fffaf0 0%, #ffe3a3 28%, #f9b85c 60%, #e98a3c 100%)',
    rays: 'rgba(255,255,255,0.55)',
    ink: '#3a1f12',
    outline: 'none',
    pill: '#b4410f',
    pillText: '#fff7ec',
    brand: '#5a2e14',
  },
  sky: {
    bg: 'radial-gradient(circle at 26% 55%, #fffdf5 0%, #fff0c2 22%, #bfe3f5 55%, #7fbfe6 100%)',
    rays: 'rgba(255,248,220,0.7)',
    ink: '#14304a',
    outline: 'none',
    pill: '#1f5f8b',
    pillText: '#ffffff',
    brand: '#14304a',
  },
  twilight: {
    bg: 'radial-gradient(circle at 26% 58%, #ffe6b0 0%, #ffab6b 22%, #e0607e 50%, #6b3fa0 85%, #3b2a7a 100%)',
    rays: 'rgba(255,236,200,0.45)',
    ink: '#ffffff',
    outline: '0 4px 0 #2a1450, 0 0 24px rgba(42,20,80,0.55), 3px 3px 0 #2a1450, -3px 3px 0 #2a1450, 3px -3px 0 #2a1450, -3px -3px 0 #2a1450',
    pill: '#ffd36b',
    pillText: '#3b1e5a',
    brand: '#fff3dc',
  },
};

/** Vela grande con llama y halo (SVG), el foco de la miniatura. */
export const BigCandle: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => {
  const w = h * 0.36;
  return (
    <svg width={h * 1.6} height={h * 1.9} viewBox="0 0 160 190" style={{position: 'absolute', left: x - h * 0.8, top: y - h * 1.15}}>
      <defs>
        <radialGradient id="tb-halo" cx="50%" cy="32%" r="50%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#fff1c2" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tb-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff6a00" />
          <stop offset="0.5" stopColor="#ffb52e" />
          <stop offset="1" stopColor="#fff7d6" />
        </linearGradient>
        <linearGradient id="tb-wax" x1="0" x2="1">
          <stop offset="0" stopColor="#efe2cc" />
          <stop offset="0.45" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#dcc8a8" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="60" r="62" fill="url(#tb-halo)" />
      <path d="M80 14 C93 34 96 50 80 70 C64 50 67 34 80 14 Z" fill="url(#tb-flame)" />
      <path d="M80 38 C86 48 86 56 80 66 C74 56 74 48 80 38 Z" fill="#fffdf2" />
      <rect x="78.5" y="68" width="3" height="10" rx="1" fill="#4a3424" />
      <rect x={80 - w / 2 / (h / 100)} y="78" width={w / (h / 100)} height="96" rx="5" fill="url(#tb-wax)" />
      <path d={`M${80 - w / 2 / (h / 100)} 84 q9 9 18 0 q10 11 22 0`} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2.5" />
      <rect x="44" y="172" width="72" height="10" rx="5" fill="#b7791f" />
    </svg>
  );
};

export const PrayerThumbBright: React.FC<{style: ThumbStyle; kicker: string; big: string}> = ({style, kicker, big}) => {
  const S = STYLES[style];
  const rays = Array.from({length: 18}, (_, i) => i * 20);
  // el texto se ajusta al hueco (640 px): la línea más larga manda; nunca más de 150 px
  const lines = big.split('\n');
  const longest = Math.max(...lines.map((l) => l.length));
  const fontSize = Math.min(150, Math.floor(640 / (longest * 0.58)));
  return (
    <AbsoluteFill style={{background: S.bg, overflow: 'hidden'}}>
      {/* rayos de luz desde la vela */}
      <svg width={1280} height={720} style={{position: 'absolute', inset: 0}}>
        <g transform="translate(330 380)">
          {rays.map((a) => (
            <path key={a} d="M0 0 L1400 -70 L1400 70 Z" fill={S.rays} opacity={0.32} transform={`rotate(${a + 8})`} />
          ))}
        </g>
        {Array.from({length: 22}, (_, i) => {
          const r = (n: number) => {
            const v = Math.sin(i * 91.7 + n * 13.3) * 4375.85;
            return v - Math.floor(v);
          };
          return <circle key={i} cx={r(1) * 1280} cy={r(2) * 720} r={4 + r(3) * 14} fill="#ffffff" opacity={0.18 + r(4) * 0.3} />;
        })}
      </svg>

      <BigCandle x={330} y={420} h={300} />

      <div style={{position: 'absolute', left: 600, right: 40, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: '0.08em', color: S.pillText, background: S.pill, padding: '10px 22px', borderRadius: 999, marginBottom: 18, boxShadow: '0 6px 18px rgba(0,0,0,0.18)'}}>{kicker}</div>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize, lineHeight: 0.95, color: S.ink, whiteSpace: 'pre-line', textShadow: S.outline}}>{big}</div>
      </div>

      <div style={{position: 'absolute', top: 26, right: 36, fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: '0.32em', color: S.brand, opacity: 0.85}}>LUMBRE</div>
    </AbsoluteFill>
  );
};
