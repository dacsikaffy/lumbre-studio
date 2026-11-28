/**
 * ESTUDIO DE ESTILO para los cortometrajes (16:9): la misma escena ("SOLEDAD.": sentado al borde de la cama,
 * de noche, mientras la mentira susurra) en dos estilos, más su miniatura.
 *   1. Tinta y sombra: personaje mate crema con cara expresiva y contorno de tinta, escenario negro, acento rojo.
 *   2. Silueta con luz: silueta oscura cuyos ojos, cejas y corazón brillan en oro (la "luz dentro" de Lumbre).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as loadPatrick} from '@remotion/google-fonts/PatrickHand';
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {loadFont as loadLuckiest} from '@remotion/google-fonts/LuckiestGuy';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';

const {fontFamily: HAND} = loadPatrick('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: MARKER} = loadMarker('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: LUCKY} = loadLuckiest('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['500', '600'], subsets: ['latin'], ital: ['1']} as never);
const {fontFamily: ANTON} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});

/* ── Personaje (mismo esqueleto en los dos estilos) ── */

type Look = {body: string; line: string; lineW: number; face: string; faceGlow: boolean; heart?: string; rim?: string};

/** Sentado, de frente, cabeza un poco baja. (x, y) = centro de la cabeza. `s` = escala. */
const Seated: React.FC<{x: number; y: number; s?: number; look: Look; tear?: boolean; ids: string}> = ({x, y, s = 1, look, tear, ids}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <filter id={`${ids}-glow`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <radialGradient id={`${ids}-heart`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fff3c4" />
        <stop offset="0.35" stopColor={look.heart ?? '#f5c451'} stopOpacity="0.85" />
        <stop offset="1" stopColor={look.heart ?? '#f5c451'} stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* sombra en el suelo/cama */}
    <ellipse cx="0" cy="340" rx="120" ry="16" fill="#000" opacity="0.45" />
    {/* piernas */}
    <rect x="-52" y="200" width="44" height="140" rx="20" fill={look.body} stroke={look.line} strokeWidth={look.lineW} />
    <rect x="8" y="200" width="44" height="140" rx="20" fill={look.body} stroke={look.line} strokeWidth={look.lineW} />
    {/* torso */}
    <path d="M-62 60 C-70 120 -66 190 -58 222 L58 222 C66 190 70 120 62 60 C40 44 -40 44 -62 60 Z" fill={look.body} stroke={look.line} strokeWidth={look.lineW} />
    {/* brazos hacia las rodillas */}
    <path d="M-60 72 C-86 120 -80 170 -44 206" fill="none" stroke={look.line === 'none' ? look.body : look.line} strokeWidth={look.line === 'none' ? 30 : 30 + look.lineW * 2} strokeLinecap="round" />
    <path d="M-60 72 C-86 120 -80 170 -44 206" fill="none" stroke={look.body} strokeWidth={30} strokeLinecap="round" />
    <path d="M60 72 C86 120 80 170 44 206" fill="none" stroke={look.line === 'none' ? look.body : look.line} strokeWidth={look.line === 'none' ? 30 : 30 + look.lineW * 2} strokeLinecap="round" />
    <path d="M60 72 C86 120 80 170 44 206" fill="none" stroke={look.body} strokeWidth={30} strokeLinecap="round" />
    {/* corazón (solo estilo luz) */}
    {look.heart ? <circle cx="-14" cy="118" r="34" fill={`url(#${ids}-heart)`} /> : null}
    {/* cabeza, un poco caída */}
    <g transform="rotate(8)">
      <ellipse cx="0" cy="-30" rx="78" ry="84" fill={look.body} stroke={look.line} strokeWidth={look.lineW} />
      {look.rim ? <path d="M58 -86 C84 -50 84 0 58 34" fill="none" stroke={look.rim} strokeWidth="5" strokeLinecap="round" opacity="0.7" /> : null}
      <g filter={look.faceGlow ? `url(#${ids}-glow)` : undefined} stroke={look.face} strokeLinecap="round" fill="none">
        {/* cejas tristes: el extremo interior sube */}
        <path d="M-50 -52 L-14 -64" strokeWidth="9" />
        <path d="M50 -52 L14 -64" strokeWidth="9" />
        {/* párpados pesados + ojos mirando abajo */}
        <path d="M-46 -30 Q-30 -40 -12 -30" strokeWidth="6" />
        <path d="M46 -30 Q30 -40 12 -30" strokeWidth="6" />
      </g>
      <g filter={look.faceGlow ? `url(#${ids}-glow)` : undefined} fill={look.face}>
        <ellipse cx="-29" cy="-24" rx="7" ry="6" />
        <ellipse cx="29" cy="-24" rx="7" ry="6" />
      </g>
      <path d="M-20 22 Q0 12 20 22" fill="none" stroke={look.face} strokeWidth="6" strokeLinecap="round" filter={look.faceGlow ? `url(#${ids}-glow)` : undefined} />
      {tear ? <path d="M-30 -12 Q-34 8 -30 22" fill="none" stroke={look.faceGlow ? '#ffe9a8' : '#9cc7e6'} strokeWidth="6" strokeLinecap="round" filter={look.faceGlow ? `url(#${ids}-glow)` : undefined} /> : null}
    </g>
  </g>
);

/* ── Escenario ── */

const Room: React.FC<{line: string; fill: string; windowGlow: string; bedFill: string}> = ({line, fill, windowGlow, bedFill}) => (
  <g>
    {/* ventana con luna */}
    <rect x="1290" y="170" width="250" height="300" rx="6" fill={windowGlow} stroke={line} strokeWidth="5" />
    <line x1="1415" y1="170" x2="1415" y2="470" stroke={line} strokeWidth="4" />
    <line x1="1290" y1="320" x2="1540" y2="320" stroke={line} strokeWidth="4" />
    <circle cx="1480" cy="235" r="26" fill="#f3ecd6" />
    {/* cama */}
    <rect x="430" y="690" width="560" height="70" rx="12" fill={bedFill} stroke={line} strokeWidth="5" />
    <rect x="430" y="760" width="20" height="60" fill={line} />
    <rect x="970" y="760" width="20" height="60" fill={line} />
    <rect x="410" y="600" width="26" height="220" rx="6" fill={fill} stroke={line} strokeWidth="5" />
    <rect x="455" y="650" width="150" height="46" rx="20" fill={bedFill} stroke={line} strokeWidth="5" />
    {/* mesita con reloj */}
    <rect x="200" y="700" width="140" height="120" rx="8" fill={fill} stroke={line} strokeWidth="5" />
    <rect x="222" y="660" width="96" height="44" rx="6" fill="#0b0b0b" stroke={line} strokeWidth="4" />
    {/* suelo */}
    <line x1="0" y1="820" x2="1920" y2="820" stroke={line} strokeWidth="5" />
  </g>
);

/* ── 1. TINTA Y SOMBRA ── */

const INK: Look = {body: '#ebe3d2', line: '#141214', lineW: 6, face: '#141214', faceGlow: false};

export const FrameInk: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 55%, #1b1a1d 0%, #0b0b0c 70%)'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <Room line="#4a4748" fill="#151416" windowGlow="#1a1d2a" bedFill="#232229" />
      <text x="270" y="694" textAnchor="middle" fill="#c8102e" fontSize="30" style={{fontFamily: 'monospace'}}>3:12</text>
      {/* figura de la mentira en la puerta */}
      <rect x="1600" y="400" width="210" height="420" fill="#050505" stroke="#2c2a2b" strokeWidth="5" />
      <g transform="translate(1705 640)">
        <ellipse cx="0" cy="-120" rx="58" ry="64" fill="#050505" stroke="#c8102e" strokeWidth="5" />
        <path d="M-56 -60 C-70 20 -66 120 -50 180 L50 180 C66 120 70 20 56 -60 Z" fill="#050505" stroke="#c8102e" strokeWidth="5" />
        <path d="M-32 -126 Q-20 -136 -8 -124 M8 -124 Q20 -136 32 -126" stroke="#ff2a3a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M-22 -92 Q0 -80 22 -92" stroke="#ff2a3a" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      <Seated x={760} y={470} look={INK} ids="ink" />
    </svg>
    <div style={{position: 'absolute', left: 60, top: 46, fontFamily: HAND, fontSize: 40, color: '#8f8a86', letterSpacing: '0.06em'}}>DÍA 47</div>
    <div style={{position: 'absolute', left: 1180, top: 330, fontFamily: MARKER, fontSize: 70, color: '#e0202f', transform: 'rotate(-6deg)'}}>nadie te ve.</div>
  </AbsoluteFill>
);

export const ThumbInk: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, #241f22 0%, #0a0909 75%)'}}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
      <g opacity="0.95">
        <ellipse cx="1060" cy="380" rx="120" ry="130" fill="#050505" stroke="#c8102e" strokeWidth="6" />
        <path d="M1010 370 Q1030 352 1050 372 M1070 372 Q1090 352 1110 370" stroke="#ff2a3a" strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
      <Seated x={560} y={430} s={1.9} look={INK} tear ids="thumbink" />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: LUCKY, fontSize: 150, color: '#ffffff', letterSpacing: '0.02em', textShadow: '0 6px 0 #000, 6px 0 0 #000, -6px 0 0 #000, 0 -6px 0 #000'}}>
      SOLEDAD<span style={{color: '#e0202f'}}>.</span>
    </div>
  </AbsoluteFill>
);

/* ── 2. SILUETA CON LUZ ── */

const GLOW: Look = {body: '#07060d', line: 'none', lineW: 0, face: '#f5c451', faceGlow: true, heart: '#f5c451', rim: '#7d8fd6'};

export const FrameGlow: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #120f26 0%, #1c1738 55%, #0d0b1b 100%)'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="moonbeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcc8ff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#bcc8ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Room line="#2c2850" fill="#100d20" windowGlow="#2b3166" bedFill="#17142c" />
      <polygon points="1290,470 1540,470 1260,820 820,820" fill="url(#moonbeam)" />
      {Array.from({length: 30}, (_, i) => {
        const r = (n: number) => {
          const v = Math.sin(i * 77.1 + n * 9.7) * 9341.3;
          return v - Math.floor(v);
        };
        return <circle key={i} cx={900 + r(1) * 640} cy={350 + r(2) * 460} r={1.5 + r(3) * 2} fill="#dfe4ff" opacity={0.15 + r(4) * 0.35} />;
      })}
      <Seated x={760} y={470} look={GLOW} ids="glow" />
    </svg>
    <div style={{position: 'absolute', left: 60, top: 46, fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: '#d9b45a', letterSpacing: '0.18em'}}>DÍA 47</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 58, color: '#f3e7c8'}}>
      Hay noches en que la luz <span style={{color: '#f5c451'}}>casi</span> se apaga.
    </div>
  </AbsoluteFill>
);

export const ThumbGlow: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 60%, #2a2356 0%, #120f26 60%, #08070f 100%)'}}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute', inset: 0}}>
      <Seated x={560} y={430} s={1.9} look={GLOW} tear ids="thumbglow" />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: ANTON, fontSize: 160, color: '#fbf3df', letterSpacing: '0.02em', textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
      SOLEDAD<span style={{color: '#f5c451'}}>.</span>
    </div>
  </AbsoluteFill>
);

/* ── 3. PAPEL CORTADO ── */

/** Capa de papel: sombra suave debajo (profundidad) + grano de papel. */
const PaperDefs: React.FC = () => (
  <defs>
    <filter id="paper" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#000" floodOpacity="0.45" />
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
  </defs>
);

export const FramePaper: React.FC = () => (
  <AbsoluteFill style={{background: '#22303f'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <PaperDefs />
      {/* pared y ventana */}
      <rect width="1920" height="1080" fill="#2a3a4d" />
      <g filter="url(#paper)">
        <rect x="1240" y="150" width="320" height="360" rx="10" fill="#1a2536" />
        <rect x="1265" y="175" width="270" height="310" rx="6" fill="#3e5a7a" />
        <circle cx="1460" cy="260" r="46" fill="#efe3c2" />
        <path d="M1265 420 Q1340 380 1400 410 T1535 395 V485 H1265 Z" fill="#2f4762" />
      </g>
      {/* luz de luna recortada en el suelo */}
      <polygon points="1265,485 1535,485 1380,860 900,860" fill="#9fb4d6" opacity="0.16" />
      {/* suelo */}
      <g filter="url(#paper)">
        <path d="M0 830 Q480 805 960 828 T1920 820 V1080 H0 Z" fill="#1b2533" />
      </g>
      {/* cama */}
      <g filter="url(#paper)">
        <rect x="400" y="590" width="40" height="250" rx="10" fill="#6b5240" />
        <rect x="430" y="700" width="600" height="80" rx="18" fill="#7c6553" />
        <rect x="440" y="690" width="590" height="44" rx="18" fill="#c9b79a" />
        <rect x="470" y="650" width="170" height="56" rx="26" fill="#e6dcc6" />
      </g>
      {/* puerta entreabierta con la mentira */}
      <g filter="url(#paper)">
        <rect x="1620" y="390" width="230" height="450" fill="#0e131b" />
        <path d="M1700 470 C1680 490 1676 540 1690 570 L1760 570 C1774 540 1770 490 1750 470 Z" fill="#06080c" />
        <ellipse cx="1725" cy="450" rx="36" ry="40" fill="#06080c" />
        <path d="M1690 600 L1760 600 L1772 830 L1678 830 Z" fill="#06080c" />
        <path d="M1708 448 L1720 452 M1742 448 L1730 452" stroke="#c0392b" strokeWidth="5" strokeLinecap="round" />
        <rect x="1850" y="390" width="22" height="450" fill="#3a4658" />
      </g>
      {/* personaje de papel, sentado al borde de la cama */}
      <g filter="url(#paper)">
        <rect x="700" y="760" width="40" height="80" rx="16" fill="#e9dcc3" />
        <rect x="760" y="760" width="40" height="80" rx="16" fill="#e9dcc3" />
        <path d="M688 600 C676 650 684 720 700 768 L800 768 C816 720 824 650 812 600 C786 585 714 585 688 600 Z" fill="#3e5f78" />
        <path d="M690 612 C664 650 672 700 712 742" stroke="#e9dcc3" strokeWidth="26" fill="none" strokeLinecap="round" />
        <path d="M810 612 C836 650 828 700 788 742" stroke="#e9dcc3" strokeWidth="26" fill="none" strokeLinecap="round" />
        <g transform="rotate(8 750 520)">
          <ellipse cx="750" cy="520" rx="74" ry="80" fill="#efe4cf" />
          <path d="M702 494 L732 484 M798 494 L768 484" stroke="#3a2b1e" strokeWidth="7" strokeLinecap="round" />
          <path d="M706 516 Q722 508 738 516 M794 516 Q778 508 762 516" stroke="#3a2b1e" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="722" cy="522" rx="6" ry="5" fill="#3a2b1e" />
          <ellipse cx="778" cy="522" rx="6" ry="5" fill="#3a2b1e" />
          <path d="M732 566 Q750 556 768 566" stroke="#3a2b1e" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M720 534 Q716 552 720 566" stroke="#7fb0d6" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <rect width="1920" height="1080" filter="url(#grain)" opacity="0.07" style={{mixBlendMode: 'overlay'}} />
    </svg>
    {/* rótulo en tira de papel */}
    <div style={{position: 'absolute', left: 60, top: 46, padding: '6px 18px', background: '#e9dcc3', color: '#3a2b1e', fontFamily: SERIF, fontWeight: 600, fontSize: 34, letterSpacing: '0.14em', boxShadow: '0 6px 14px rgba(0,0,0,0.4)', transform: 'rotate(-1.5deg)'}}>DÍA 47</div>
    <div style={{position: 'absolute', left: 1180, top: 300, padding: '8px 22px', background: '#e9dcc3', color: '#a1281c', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 52, boxShadow: '0 6px 14px rgba(0,0,0,0.4)', transform: 'rotate(3deg)'}}>nadie te ve.</div>
  </AbsoluteFill>
);
