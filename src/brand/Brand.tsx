/**
 * LUMBRE — rebranding suave al estilo papel cortado de los cortometrajes.
 * Se mantiene lo reconocible (llama, rayos, nombre en serif); cambia el acabado: capas de papel,
 * sombras suaves, fibra, paleta de los platós (azul noche, crema, oro de vela).
 *   Brand-Logo       800×800   (Facebook / YouTube recortan en círculo)
 *   Brand-Banner-YT  2560×1440 (zona segura para todos los dispositivos: 1546×423 centrada)
 *   Brand-Cover-FB   1640×856  (escritorio muestra la franja 1640×624 central; móvil ~1522 de ancho)
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FILM_SERIF} from '../film/kit';

const NAVY = '#2a3a4d';
const NAVY_D = '#1b2533';
const CREAM = '#efe3c2';
const GOLD = '#f5c451';

/** Filtro de papel: fibra sutil + sombra de capa. */
const PaperDefs: React.FC<{id: string; dx?: number; dy?: number; blur?: number; op?: number}> = ({id, dx = 6, dy = 8, blur = 8, op = 0.5}) => (
  <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="fiber" />
    <feColorMatrix in="fiber" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.14 0" result="fa" />
    <feComposite in="fa" in2="SourceGraphic" operator="in" result="fi" />
    <feComposite in="SourceGraphic" in2="fi" operator="arithmetic" k1="0" k2="1" k3="-0.3" k4="0" result="paper" />
    <feGaussianBlur in="SourceAlpha" stdDeviation={blur} result="b" />
    <feOffset in="b" dx={dx} dy={dy} result="o" />
    <feColorMatrix in="o" type="matrix" values={`0 0 0 0 0.01  0 0 0 0 0.02  0 0 0 0 0.05  0 0 0 ${op} 0`} result="sh" />
    <feMerge>
      <feMergeNode in="sh" />
      <feMergeNode in="paper" />
    </feMerge>
  </filter>
);

/** Llama de papel en 3 capas + vela corta. Centro de la base de la llama en (0,0), alto ~300. */
const PaperFlame: React.FC<{id: string; candle?: boolean}> = ({id, candle = true}) => (
  <g>
    <defs>
      <PaperDefs id={`${id}-p`} />
      <radialGradient id={`${id}-halo`} cx="0" cy="-120" r="260" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#ffe2a3" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="#ffc46b" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="0" cy="-120" r="260" fill={`url(#${id}-halo)`} />
    {candle ? (
      <g filter={`url(#${id}-p)`}>
        <rect x="-58" y="18" width="116" height="150" rx="10" fill="#e6dcc6" />
        <path d="M-58 30 Q-30 44 -8 30 Q10 20 24 34 Q40 46 58 30 L58 18 L-58 18 Z" fill="#f4ecd9" />
        <rect x="-82" y="160" width="164" height="22" rx="11" fill="#7c6553" />
        <rect x="-3" y="0" width="6" height="22" fill="#3b2e26" />
      </g>
    ) : null}
    <g filter={`url(#${id}-p)`}>
      <path d="M0 -300 C46 -232 96 -170 92 -98 C88 -34 48 6 0 6 C-48 6 -88 -34 -92 -98 C-96 -170 -46 -232 0 -300 Z" fill="#e58e2e" />
    </g>
    <g filter={`url(#${id}-p)`}>
      <path d="M4 -236 C36 -184 68 -140 64 -88 C60 -42 34 -14 0 -14 C-34 -14 -62 -42 -64 -86 C-66 -136 -26 -176 4 -236 Z" fill={GOLD} />
    </g>
    <g filter={`url(#${id}-p)`}>
      <path d="M2 -160 C22 -128 40 -102 38 -72 C36 -46 20 -32 0 -32 C-20 -32 -36 -46 -38 -70 C-40 -100 -16 -126 2 -160 Z" fill="#fff3c4" />
    </g>
  </g>
);

/** Rayos de papel (sol cortado), alternando dos tonos con sombra de capa. */
const PaperRays: React.FC<{id: string; cx: number; cy: number; r: number; n?: number; a?: string; b?: string}> = ({id, cx, cy, r, n = 18, a = '#34485f', b = NAVY}) => (
  <g>
    <defs>
      <PaperDefs id={`${id}-r`} dx={0} dy={4} blur={6} op={0.45} />
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={b} />
    <g filter={`url(#${id}-r)`}>
      {Array.from({length: n}, (_, i) => {
        const w = Math.PI / n;
        const t0 = (i / n) * Math.PI * 2 - Math.PI / 2;
        return <path key={i} d={`M${cx} ${cy} L${cx + Math.cos(t0 - w / 2) * r * 1.5} ${cy + Math.sin(t0 - w / 2) * r * 1.5} L${cx + Math.cos(t0 + w / 2) * r * 1.5} ${cy + Math.sin(t0 + w / 2) * r * 1.5} Z`} fill={a} />;
      })}
    </g>
  </g>
);

/* ── Logo ── */
export const BrandLogo: React.FC<{variant?: 'night' | 'dawn'}> = ({variant = 'night'}) => {
  const dawn = variant === 'dawn';
  return (
    <AbsoluteFill style={{background: dawn ? '#f3c99a' : NAVY_D}}>
      <svg width={800} height={800} viewBox="0 0 800 800">
        <defs>
          <clipPath id="lg-clip">
            <rect width="800" height="800" />
          </clipPath>
          <radialGradient id="lg-vig" cx="50%" cy="50%" r="60%">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity={dawn ? 0.12 : 0.45} />
          </radialGradient>
        </defs>
        <g clipPath="url(#lg-clip)">
          {dawn ? <PaperRays id="lgd" cx={400} cy={380} r={600} a="#f8dcb2" b="#f0bf8c" /> : <PaperRays id="lgn" cx={400} cy={380} r={600} />}
          <g transform="translate(400 470) scale(1.0)">
            <PaperFlame id="lgf" />
          </g>
          <rect width="800" height="800" fill="url(#lg-vig)" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ── Fondo de papel con colinas al amanecer (plató de Flow) ── */
const Dawn: React.FC<{w: number; h: number; focusY?: string}> = ({focusY = '30%'}) => (
  <Img src={staticFile('film/plate-hill-dawn.webp')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: `50% ${focusY}`, transform: 'scale(1.38)', transformOrigin: '50% 8%'}} />
);

/** Bloque de marca: llama pequeña + LUMBRE + lema. `scale` = 1 → ~1300×360. */
const Wordmark: React.FC<{scale?: number; dark?: boolean}> = ({scale = 1, dark = true}) => {
  const ink = dark ? '#1f2c3d' : CREAM;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 34 * scale}}>
      <svg width={170 * scale} height={250 * scale} viewBox="-120 -330 240 350" style={{overflow: 'visible'}}>
        <PaperFlame id={`wm${Math.round(scale * 100)}`} candle={false} />
      </svg>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        <div style={{fontFamily: FILM_SERIF, fontWeight: 600, fontSize: 210 * scale, lineHeight: 0.92, color: ink, letterSpacing: '0.01em', textShadow: dark ? '0 3px 0 rgba(255,240,215,0.55), 0 10px 24px rgba(80,40,10,0.25)' : '0 6px 20px rgba(0,0,0,0.5)'}}>Lumbre</div>
        <div style={{fontFamily: FILM_SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 56 * scale, color: ink, marginTop: 10 * scale, opacity: 0.92}}>Historias que encienden la fe</div>
        <div style={{fontFamily: FILM_SERIF, fontWeight: 600, fontSize: 26 * scale, letterSpacing: '0.2em', color: dark ? '#6b4416' : GOLD, marginTop: 14 * scale}}>CORTOMETRAJES · ORACIONES · REFLEXIONES</div>
      </div>
    </div>
  );
};

const Grain: React.FC<{w: number; h: number}> = ({w, h}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    <filter id="br-grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={w} height={h} filter="url(#br-grain)" opacity="0.05" style={{mixBlendMode: 'overlay'}} />
  </svg>
);

/** Velo claro detrás del texto para que se lea sobre el cielo. */
const Veil: React.FC<{cx: number; cy: number; rx: number; ry: number; w: number; h: number}> = ({cx, cy, rx, ry, w, h}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    <defs>
      <radialGradient id="br-veil" cx={cx} cy={cy} r={rx} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${cx} ${cy}) scale(1 ${ry / rx}) translate(${-cx} ${-cy})`}>
        <stop offset="0" stopColor="#fff4de" stopOpacity="0.6" />
        <stop offset="0.6" stopColor="#fff4de" stopOpacity="0.25" />
        <stop offset="1" stopColor="#fff4de" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#br-veil)" />
  </svg>
);

/* ── Banner de YouTube 2560×1440 ── */
export const BrandBannerYT: React.FC<{guides?: boolean}> = ({guides}) => (
  <AbsoluteFill style={{background: '#f0c59a'}}>
    <Dawn w={2560} h={1440} focusY="20%" />
    <Veil cx={1280} cy={720} rx={980} ry={300} w={2560} h={1440} />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <Wordmark scale={0.95} />
    </AbsoluteFill>
    <Grain w={2560} h={1440} />
    {guides ? <div style={{position: 'absolute', left: (2560 - 1546) / 2, top: (1440 - 423) / 2, width: 1546, height: 423, border: '4px dashed #e0202f'}} /> : null}
  </AbsoluteFill>
);

/* ── Portada de Facebook 1640×856 ── */
export const BrandCoverFB: React.FC<{guides?: boolean}> = ({guides}) => (
  <AbsoluteFill style={{background: '#f0c59a'}}>
    <Dawn w={1640} h={856} focusY="25%" />
    <Veil cx={820} cy={428} rx={760} ry={260} w={1640} h={856} />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <Wordmark scale={0.8} />
    </AbsoluteFill>
    <Grain w={1640} h={856} />
    {guides ? (
      <>
        <div style={{position: 'absolute', left: 0, top: 116, width: 1640, height: 624, border: '4px dashed #e0202f'}} />
        <div style={{position: 'absolute', left: 59, top: 0, width: 1522, height: 856, border: '4px dashed #2060e0'}} />
      </>
    ) : null}
  </AbsoluteFill>
);
