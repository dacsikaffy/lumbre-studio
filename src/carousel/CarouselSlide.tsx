/**
 * Una diapositiva de carrusel (1080×1440, 3:4): imagen base de Flow + ojos + texto + tarjeta.
 * El script `npm run carousel -- <id>` la renderiza una vez por diapositiva.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {CAROUSELS} from '../data/carousels';
import type {CardIcon, EyeAnchor, Eyes, Slide} from './types';

const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['600', '700', '800'], subsets: ['latin', 'latin-ext']});
const {fontFamily: SERIF} = loadCormorant('italic', {weights: ['600', '700'], subsets: ['latin', 'latin-ext']});

export const CAROUSEL_W = 1080;
export const CAROUSEL_H = 1440;
const carouselSize = (format?: '9:16' | '3:4') => ({width: 1080, height: format === '9:16' ? 1920 : 1440});

const GOLD = '#B8862B';
const INK = '#141210';

export type CarouselSlideProps = {
  carouselId: string;
  index: number;
  /** base → archivo dentro de public/carousel/<id>/ (lo resuelve el script; por defecto <base>.svg). */
  files?: Record<string, string>;
  /** Lo rellena calculateMetadata: nº de diapositivas y nombres de imágenes base (los lee el script). */
  count?: number;
  baseNames?: string[];
};

/** Expone al script cuántas diapositivas y qué imágenes base tiene el carrusel. */
export const carouselMetadata = ({props}: {props: CarouselSlideProps}) => {
  const c = CAROUSELS[props.carouselId];
  if (!c) throw new Error(`Carrusel desconocido: ${props.carouselId}. Existen: ${Object.keys(CAROUSELS).join(', ')}`);
  const {width, height} = carouselSize(c.format);
  return {width, height, props: {...props, count: c.slides.length, baseNames: Object.keys(c.bases)}};
};

/** Texto con acentos: `*así*` va en oro. */
const Rich: React.FC<{text: string; accent: string}> = ({text, accent}) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((s, i) => (s.startsWith('*') ? <span key={i} style={{color: accent}}>{s.slice(1, -1)}</span> : <span key={i}>{s}</span>))}
  </>
);

/** Un ojo blanco. side = −1 izquierdo, +1 derecho (para inclinar el párpado hacia dentro). */
const Eye: React.FC<{cx: number; cy: number; w: number; h: number; mode: Eyes; side: -1 | 1; id: string}> = ({cx, cy, w, h, mode, side, id}) => {
  if (mode === 'happy') {
    const sw = h * 0.2;
    return <path d={`M${cx - w * 0.75} ${cy + h * 0.15} Q${cx} ${cy - h * 0.75} ${cx + w * 0.75} ${cy + h * 0.15}`} stroke="#fff" strokeWidth={sw} strokeLinecap="round" fill="none" />;
  }
  const k = mode === 'wide' ? 1.22 : 1;
  const rx = (w / 2) * k;
  const ry = (h / 2) * k;
  if (mode === 'neutral' || mode === 'wide') return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />;
  // Párpado: recta que tapa la parte de arriba. Escéptico = plano a media altura; triste = inclinado (lado interior más alto).
  const lidOff = mode === 'skeptical' ? -ry * 0.05 : -ry * 0.2;
  const slope = mode === 'sad' ? side * 0.55 : 0;
  const ly = (x: number) => cy + lidOff + slope * (x - cx);
  const x0 = cx - rx * 1.5;
  const x1 = cx + rx * 1.5;
  return (
    <>
      <clipPath id={id}>
        <polygon points={`${x0},${ly(x0)} ${x1},${ly(x1)} ${x1},${cy + ry * 2} ${x0},${cy + ry * 2}`} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" clipPath={`url(#${id})`} />
    </>
  );
};

const EyePair: React.FC<{a: EyeAnchor; mode: Eyes}> = ({a, mode}) => {
  const h = a.size;
  const w = h * 0.62;
  const gap = a.gap ?? h * 1.3;
  return (
    <svg width={CAROUSEL_W} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`rotate(${a.tilt ?? 0} ${a.x} ${a.y})`}>
        <Eye id="eyeL" cx={a.x - gap / 2} cy={a.y} w={w} h={h} mode={mode} side={-1} />
        <Eye id="eyeR" cx={a.x + gap / 2} cy={a.y} w={w} h={h} mode={mode} side={1} />
      </g>
    </svg>
  );
};

/** Iconos planos de las tarjetas (negro + un acento de oro), estilo de la referencia. */
const Icon: React.FC<{icon: CardIcon}> = ({icon}) => {
  switch (icon) {
    case 'seed':
      return (
        <svg width={260} height={200} viewBox="0 0 260 200">
          <path d="M10 190 Q130 120 250 190 Z" fill={INK} />
          <path d="M130 140 Q128 95 130 70" stroke={GOLD} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M130 92 Q100 70 92 44 Q122 50 130 88 Z" fill={GOLD} />
          <path d="M131 80 Q160 52 176 40 Q170 72 133 86 Z" fill={GOLD} />
          <ellipse cx={130} cy={160} rx={20} ry={13} fill="#F3EFE6" />
        </svg>
      );
    case 'door':
      return (
        <svg width={200} height={220} viewBox="0 0 200 220">
          <path d="M30 215 V80 A70 70 0 0 1 170 80 V215 Z" fill={INK} />
          <path d="M100 18 V215" stroke="#F3EFE6" strokeWidth={5} />
          <rect x={86} y={118} width={28} height={34} rx={6} fill={GOLD} />
          <path d="M92 118 V106 A8 8 0 0 1 108 106 V118" stroke={GOLD} strokeWidth={6} fill="none" />
        </svg>
      );
    case 'hourglass':
      return (
        <svg width={170} height={220} viewBox="0 0 170 220">
          <rect x={10} y={4} width={150} height={18} rx={6} fill={INK} />
          <rect x={10} y={198} width={150} height={18} rx={6} fill={INK} />
          <path d="M28 22 Q28 90 80 110 Q28 130 28 198 H142 Q142 130 90 110 Q142 90 142 22 Z" fill="#F3EFE6" stroke={INK} strokeWidth={8} />
          <path d="M50 52 H120 Q112 84 85 100 Q58 84 50 52 Z" fill={GOLD} />
          <path d="M45 190 Q85 150 125 190 Z" fill={GOLD} />
          <path d="M85 108 V176" stroke={GOLD} strokeWidth={4} />
        </svg>
      );
    case 'pray':
      return (
        <svg width={200} height={210} viewBox="0 0 200 210">
          <path d="M100 20 Q78 60 70 120 Q66 160 84 200 H116 Q134 160 130 120 Q122 60 100 20 Z" fill={INK} />
          <path d="M100 30 V196" stroke="#F3EFE6" strokeWidth={4} />
          <circle cx={100} cy={20} r={14} fill={GOLD} />
        </svg>
      );
  }
};

const Card: React.FC<{card: NonNullable<Slide['card']>; top: number}> = ({card, top}) => (
  <div style={{position: 'absolute', left: (CAROUSEL_W - 540) / 2, top, width: 540, height: 400, background: '#F3EFE6', border: `5px solid ${INK}`, borderRadius: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, boxShadow: '0 14px 30px rgba(0,0,0,0.12)'}}>
    <Icon icon={card.icon} />
    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: card.accent ?? INK}}>{card.label}</div>
  </div>
);

export const CarouselSlide: React.FC<CarouselSlideProps> = ({carouselId, index, files}) => {
  const c = CAROUSELS[carouselId];
  if (!c) throw new Error(`Carrusel desconocido: ${carouselId}`);
  const s = c.slides[index];
  if (!s) throw new Error(`${carouselId}: no hay diapositiva ${index}`);
  const base = c.bases[s.base];
  if (!base) throw new Error(`${carouselId}: imagen base desconocida "${s.base}"`);
  const file = files?.[s.base] ?? `${s.base}.svg`;
  const dark = c.theme === 'dark';
  const ink = dark ? '#FFF8EA' : INK;
  const accent = dark ? '#F5C451' : GOLD;
  const fade = dark ? '10,10,14' : '250,247,240';
  const eyes = base.eyes ? s.eyes ?? base.defaultEyes ?? 'neutral' : null;
  const isJesus = s.who === 'jesus';
  const shadow = dark ? '0 4px 18px rgba(0,0,0,0.7)' : 'none';
  const tall = c.format === '9:16';
  // 9:16 ocupa toda la pantalla: el texto baja por debajo de la barra superior de TikTok.
  const textTop = tall ? 330 : 120;

  return (
    <AbsoluteFill style={{background: dark ? '#0A0A0E' : '#FAF7F0'}}>
      <Img src={staticFile(`carousel/${c.id}/${file}`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      {base.eyes && eyes ? <EyePair a={base.eyes} mode={eyes} /> : null}
      {/* Velo suave arriba: el texto se lee aunque la imagen de Flow no deje el cielo del todo limpio. */}
      {c.fade === false ? null : <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: textTop + 350, background: `linear-gradient(rgba(${fade},0.92) 0%, rgba(${fade},0.75) 55%, rgba(${fade},0) 100%)`}} />}
      <div style={{position: 'absolute', left: 84, right: 84, top: textTop, textAlign: 'center', textWrap: 'balance', color: ink, textShadow: shadow}}>
        {isJesus ? (
          <>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: s.text.length > 70 ? 66 : 76, lineHeight: 1.12}}>
              <Rich text={s.text} accent={accent} />
            </div>
            {s.ref ? <div style={{marginTop: 22, fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: '0.2em', color: accent, textTransform: 'uppercase'}}>{s.ref}</div> : null}
          </>
        ) : (
          <div style={{fontFamily: SANS, fontWeight: s.hook ? 800 : 700, fontSize: s.hook ? 74 : s.text.length > 50 ? 52 : 58, lineHeight: 1.2}}>
            <Rich text={s.text} accent={accent} />
          </div>
        )}
        {s.cta ? (
          <div style={{display: 'inline-block', marginTop: 34, padding: '18px 44px 22px', borderRadius: 999, background: dark ? '#F5C451' : INK, color: dark ? INK : '#F5C451', fontFamily: SANS, fontWeight: 800, fontSize: 54}}>{s.cta}</div>
        ) : null}
      </div>
      {s.card ? <Card card={s.card} top={tall ? 640 : 420} /> : null}
    </AbsoluteFill>
  );
};
