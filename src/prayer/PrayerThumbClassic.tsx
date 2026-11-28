/**
 * MINIATURA "FAMILIAR" (1280×720): la gramática visual de los canales de oración grandes (panel claro con
 * borde diagonal, "ORACIÓN / DE LA / NOCHE" apilado en letra condensada gruesa, etiqueta roja "HOY",
 * frase del tema en amarillo con contorno) para que su audiencia la reconozca en "videos sugeridos".
 * El arte es SOLO nuestro (vela + rayos + cielo): sin fotos, retratos ni logos de otros canales.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadLobster} from '@remotion/google-fonts/Lobster';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {BigCandle} from './PrayerThumbBright';

const {fontFamily: ANTON} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SCRIPT} = loadLobster('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['800'], subsets: ['latin']});

export type ClassicThumbProps = {
  /** Etiqueta roja: 'HOY', 'DOMINGO'… (vacía = sin etiqueta). */
  day?: string;
  top?: string;
  middle?: string;
  bottom?: string;
  /** Frase del tema (amarillo con contorno): "Duerme en paz". */
  theme: string;
  /** 'night' (cielo de atardecer saturado) o 'morning' (amanecer dorado). */
  time?: 'night' | 'morning';
};

const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');

export const PrayerThumbClassic: React.FC<ClassicThumbProps> = ({day = 'HOY', top = 'ORACIÓN', middle = 'DE LA', bottom = 'NOCHE', theme, time = 'night'}) => {
  const sky =
    time === 'night'
      ? 'radial-gradient(circle at 62% 52%, #fff1c9 0%, #ffb877 18%, #e5607f 45%, #6a3fa3 78%, #2f2370 100%)'
      : 'radial-gradient(circle at 62% 52%, #fffdf3 0%, #ffe39a 22%, #ffb35c 52%, #f07f3c 85%, #d9602b 100%)';
  return (
    <AbsoluteFill style={{background: sky, overflow: 'hidden'}}>
      {/* rayos desde la vela */}
      <svg width={1280} height={720} style={{position: 'absolute', inset: 0}}>
        <g transform="translate(820 360)">
          {Array.from({length: 18}, (_, i) => (
            <path key={i} d="M0 0 L1200 -60 L1200 60 Z" fill="rgba(255,240,210,0.5)" opacity={0.3} transform={`rotate(${i * 20 + 5})`} />
          ))}
        </g>
      </svg>
      <BigCandle x={850} y={420} h={310} />

      {/* panel claro con borde diagonal (convención del género) */}
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 640, background: 'linear-gradient(180deg, #ffffff 0%, #fdf3e2 100%)', clipPath: 'polygon(0 0, 100% 0, 82% 100%, 0 100%)', boxShadow: '0 0 40px rgba(0,0,0,0.3)'}} />

      <div style={{position: 'absolute', left: 46, top: 40, width: 520, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        {day ? (
          <div style={{fontFamily: ANTON, fontSize: 52, color: '#ffffff', background: '#c8102e', padding: '2px 22px', borderRadius: 10, letterSpacing: '0.04em', marginBottom: 10, boxShadow: '0 4px 0 #7a0a1c'}}>{day}</div>
        ) : null}
        <div style={{fontFamily: ANTON, fontSize: 168, lineHeight: 0.9, color: '#c8102e', letterSpacing: '0.01em'}}>{top}</div>
        <div style={{fontFamily: ANTON, fontSize: 64, lineHeight: 1, color: '#1d2a5a', marginTop: 4}}>{middle}</div>
        <div style={{fontFamily: ANTON, fontSize: 168, lineHeight: 0.9, color: '#1d2a5a'}}>{bottom}</div>
      </div>

      {/* frase del tema sobre el arte */}
      <div style={{position: 'absolute', left: 560, right: 30, bottom: 40, textAlign: 'center', fontFamily: SCRIPT, fontSize: 96, lineHeight: 1, color: '#ffe14d', textShadow: `${outline('#1a1030', 6)}, 0 10px 24px rgba(0,0,0,0.45)`}}>{theme}</div>

      <div style={{position: 'absolute', left: 50, bottom: 34, fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: '0.32em', color: '#1d2a5a', opacity: 0.8}}>LUMBRE</div>
    </AbsoluteFill>
  );
};
