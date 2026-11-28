/**
 * PAISAJE DE ORACIÓN (16:9, todo en código): cielo, estrellas que titilan, luna o sol, colinas en capas con
 * paralaje, bruma en el valle, una fogata con brasas que suben y una figura sentada de espaldas.
 * Pensado para videos largos: todo se mueve despacio y en bucle, sin saltos.
 */
import React from 'react';

export type PrayerMood = 'night' | 'dawn' | 'sunset';

interface Palette {
  sky: [string, string, string];
  hills: [string, string, string, string];
  glow: string;
  mist: string;
  stars: number;
  body: 'moon' | 'sun';
  bodyY: number;
  fire: boolean;
}

export const PALETTES: Record<PrayerMood, Palette> = {
  night: {sky: ['#0f1029', '#2a1f4a', '#7a4a5e'], hills: ['#3a2c4f', '#2a2140', '#1c1730', '#120f20'], glow: '#f2a65a', mist: '#c98a7a', stars: 1, body: 'moon', bodyY: 170, fire: true},
  dawn: {sky: ['#1d2a4a', '#5b6a9a', '#f3b07c'], hills: ['#4d5378', '#363b5c', '#252a45', '#171a2e'], glow: '#ffd49a', mist: '#f6c8a0', stars: 0.35, body: 'sun', bodyY: 610, fire: false},
  sunset: {sky: ['#24163d', '#7d3b5c', '#f08a4b'], hills: ['#5a3050', '#40233f', '#2b1830', '#1a0f20'], glow: '#ffb067', mist: '#f2a07a', stars: 0.2, body: 'sun', bodyY: 560, fire: true},
};

/** Pseudo-aleatorio estable (misma imagen en cada render). */
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301.17 + 49297.3) * 233280.5;
  return x - Math.floor(x);
};

/** Silueta de colina como suma de senos; `shift` desplaza la cresta (paralaje). */
const hillPath = (baseY: number, amp: number, freq: number, seed: number, shift: number, W = 2200) => {
  const pts: string[] = [];
  for (let x = -100; x <= W; x += 20) {
    const u = (x + shift) / 1000;
    const y = baseY - amp * (0.55 * Math.sin(u * freq * 6.28 + seed) + 0.3 * Math.sin(u * freq * 13.1 + seed * 2.1) + 0.15 * Math.sin(u * freq * 29.7 + seed * 3.7));
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M -100 1200 L ${pts.join(' L ')} L ${W} 1200 Z`;
};

export const Landscape: React.FC<{mood: PrayerMood; t: number; duration: number}> = ({mood, t, duration}) => {
  const P = PALETTES[mood];
  // Cámara: acercamiento muy lento a lo largo de todo el video y una deriva lateral suave.
  const k = Math.min(1, t / Math.max(1, duration));
  const zoom = 1.02 + 0.07 * k;
  const panX = -40 * k + 10 * Math.sin(t * 0.05);

  const stars = Array.from({length: Math.round(140 * P.stars)}, (_, i) => {
    const x = rand(i + 1) * 1920;
    const y = rand(i + 501) * 560;
    const r = 0.7 + rand(i + 901) * 1.6;
    const tw = 0.55 + 0.45 * Math.sin(t * (0.6 + rand(i + 77) * 1.4) + i);
    return <circle key={i} cx={x} cy={y} r={r} fill="#fff7e6" opacity={(0.25 + 0.6 * rand(i + 33)) * tw * (1 - y / 700)} />;
  });

  const FX = 455;
  const FY = 905;
  const flick = (s: number) => 0.85 + 0.15 * Math.sin(t * 11 + s) * Math.sin(t * 7.3 + s * 2);
  const embers = P.fire
    ? Array.from({length: 26}, (_, i) => {
        const life = 3 + rand(i + 3) * 2.5;
        const ph = ((t + rand(i + 11) * life) % life) / life;
        const x = FX + (rand(i + 21) - 0.5) * 30 + Math.sin(ph * 6 + i) * 18 * ph;
        const y = FY - 20 - ph * (260 + rand(i + 41) * 200);
        return <circle key={i} cx={x} cy={y} r={1.6 + rand(i + 61) * 1.8} fill="#ffcf7a" opacity={(1 - ph) * 0.9} />;
      })
    : null;
  const flamePath = (h: number, w: number, s: number) => {
    const sway = Math.sin(t * 6 + s) * 6;
    return `M ${FX - w} ${FY} C ${FX - w} ${FY - h * 0.5}, ${FX - w * 0.2 + sway} ${FY - h * 0.75}, ${FX + sway * 1.4} ${FY - h} C ${FX + w * 0.3 + sway} ${FY - h * 0.7}, ${FX + w} ${FY - h * 0.45}, ${FX + w} ${FY} Z`;
  };

  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="pl-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.sky[0]} />
          <stop offset="0.55" stopColor={P.sky[1]} />
          <stop offset="0.9" stopColor={P.sky[2]} />
        </linearGradient>
        <radialGradient id="pl-body" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3d6" stopOpacity={0.9} />
          <stop offset="0.25" stopColor={P.glow} stopOpacity={0.35} />
          <stop offset="1" stopColor={P.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="pl-fire" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity={0.75} />
          <stop offset="0.35" stopColor={P.glow} stopOpacity={0.28} />
          <stop offset="1" stopColor={P.glow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="pl-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff7a1a" />
          <stop offset="0.55" stopColor="#ffc24d" />
          <stop offset="1" stopColor="#fff4cf" />
        </linearGradient>
        <linearGradient id="pl-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.mist} stopOpacity={0} />
          <stop offset="0.5" stopColor={P.mist} stopOpacity={0.22} />
          <stop offset="1" stopColor={P.mist} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="pl-text-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.38" stopColor="#0d0b1c" stopOpacity={0} />
          <stop offset="0.62" stopColor="#0d0b1c" stopOpacity={0.62} />
          <stop offset="1" stopColor="#0d0b1c" stopOpacity={0.86} />
        </linearGradient>
        <radialGradient id="pl-vignette" cx="40%" cy="45%" r="75%">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>

      <g transform={`translate(${960 + panX} 540) scale(${zoom}) translate(-960 -540)`}>
        <rect x={-200} y={-200} width={2320} height={1480} fill="url(#pl-sky)" />
        {stars}
        {P.body === 'moon' ? (
          <g transform={`translate(${520 + t * 0.4} ${P.bodyY})`}>
            <circle r={150} fill="url(#pl-body)" />
            <path d="M 18 -34 A 36 36 0 1 0 18 34 A 28 28 0 1 1 18 -34 Z" fill="#fff1cf" />
          </g>
        ) : (
          <g transform={`translate(760 ${P.bodyY - t * 0.25})`}>
            <circle r={360} fill="url(#pl-body)" />
            <circle r={58} fill="#fff1d2" opacity={0.95} />
          </g>
        )}
        <path d={hillPath(640, 70, 0.9, 1.3, t * 2)} fill={P.hills[0]} />
        <rect x={-200} y={560} width={2320} height={200} fill="url(#pl-mist)" />
        <path d={hillPath(720, 80, 1.3, 2.7, t * 4)} fill={P.hills[1]} />
        <path d={hillPath(820, 60, 1.7, 4.1, t * 7)} fill={P.hills[2]} />

        {P.fire && <circle cx={FX} cy={FY - 30} r={340 * flick(1)} fill="url(#pl-fire)" />}
        <path d={hillPath(930, 30, 0.6, 5.3, t * 11)} fill={P.hills[3]} />

        {/* Figura sentada de espaldas, sobre una roca, mirando el valle */}
        <g transform="translate(330 905)">
          {/* roca */}
          <path d="M -105 40 C -100 6, -60 -8, -10 -6 C 40 -10, 92 0, 108 40 Z" fill="#0a0714" />
          {/* figura de espaldas: hombros, cuello, cabeza y pelo; luz cálida de la fogata en el borde derecho */}
          <g fill="#0d0a18">
            <path d="M -46 2 C -52 -34, -50 -70, -36 -88 C -24 -100, 24 -100, 36 -88 C 50 -70, 52 -34, 46 2 Z" />
            <rect x={-9} y={-112} width={18} height={20} rx={6} />
            <ellipse cx={0} cy={-132} rx={23} ry={26} />
            <path d="M -24 -140 C -28 -112, -30 -96, -22 -80 L 22 -80 C 30 -96, 28 -112, 24 -140 C 18 -158, -18 -158, -24 -140 Z" />
          </g>
          <path
            d="M 36 -88 C 50 -70, 52 -34, 46 2 M 23 -134 C 26 -120, 28 -100, 22 -80"
            fill="none"
            stroke="#f2a65a"
            strokeOpacity={P.fire ? 0.35 * flick(3) : 0.12}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
        {P.fire && (
          <g>
            <path d={`M ${FX - 46} ${FY + 6} L ${FX + 46} ${FY - 6}`} stroke="#3b2418" strokeWidth={10} strokeLinecap="round" />
            <path d={`M ${FX - 44} ${FY - 6} L ${FX + 44} ${FY + 8}`} stroke="#4a2c1c" strokeWidth={10} strokeLinecap="round" />
            <path d={flamePath(96 * flick(2), 30, 0.3)} fill="url(#pl-flame)" opacity={0.95} />
            <path d={flamePath(58 * flick(4), 16, 1.7)} fill="#fff1c4" opacity={0.85} />
            {embers}
          </g>
        )}
      </g>

      <rect width={1920} height={1080} fill="url(#pl-text-side)" />
      <rect width={1920} height={1080} fill="url(#pl-vignette)" />
    </svg>
  );
};
