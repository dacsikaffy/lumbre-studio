/**
 * PRUEBA HÍBRIDA: fondo de Google Flow (plató vacío, papel cortado) + personaje de papel en código encima.
 * Integración:
 *   1. escala y perspectiva medidas contra la cama y la puerta del plató
 *   2. sombra de contacto suave bajo el cuerpo y los pies
 *   3. luz del propio plató: luna desde la ventana (izquierda) → luz a la izquierda, sombra azul a la derecha
 *   4. mismo acabado de papel: fibra sutil + sombra de capa suave, bordes limpios (sin rasgado)
 *   5. capas comunes por ENCIMA de todo: polvo en el haz, grano y viñeta → pegan las dos partes
 *   6. una sola cámara: el empuje lento mueve plató y personaje juntos
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['500', '600'], subsets: ['latin'], ital: ['1']} as never);

const SKIN = '#f1e3c3';
const SHIRT = '#6584a3';
const INK = '#2b2119';

/** Formas del personaje (se usan para pintarlo y como máscara de la luz). */
const Body: React.FC<{breath: number; fill?: boolean}> = ({breath, fill = true}) => {
  const sk = fill ? SKIN : '#fff';
  const sh = fill ? SHIRT : '#fff';
  return (
    <g>
      {/* piernas: muslos hacia la cámara (cortos por perspectiva) y canillas al suelo */}
      <rect x="850" y="790" width="52" height="60" rx="20" fill={sh === '#fff' ? '#fff' : '#3d4f66'} />
      <rect x="912" y="790" width="52" height="60" rx="20" fill={sh === '#fff' ? '#fff' : '#3d4f66'} />
      <rect x="854" y="836" width="44" height="150" rx="18" fill={sk} />
      <rect x="916" y="836" width="44" height="150" rx="18" fill={sk} />
      <path d="M846 975 Q874 966 902 976 L902 996 L842 996 Z" fill={fill ? '#3b2e26' : '#fff'} />
      <path d="M912 975 Q940 966 968 976 L968 996 L908 996 Z" fill={fill ? '#3b2e26' : '#fff'} />
      {/* torso con camiseta (respira) */}
      <g transform={`translate(907 800) scale(1 ${1 + breath * 0.018}) translate(-907 -800)`}>
        <path d="M838 660 C826 700 830 760 846 805 L968 805 C984 760 988 700 976 660 C952 640 862 640 838 660 Z" fill={sh} />
        {fill ? <path d="M872 690 Q890 740 880 790 M942 690 Q926 740 934 790" stroke="#4e6884" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8" /> : null}
        {/* mangas y brazos hacia las rodillas */}
        <path d="M842 668 C818 705 822 760 862 800" stroke={sh} strokeWidth="38" fill="none" strokeLinecap="round" />
        <path d="M972 668 C996 705 992 760 952 800" stroke={sh} strokeWidth="38" fill="none" strokeLinecap="round" />
        <ellipse cx="872" cy="806" rx="24" ry="17" fill={sk} />
        <ellipse cx="942" cy="806" rx="24" ry="17" fill={sk} />
        <rect x="891" y="628" width="32" height="36" rx="10" fill={fill ? '#ddcfb4' : '#fff'} />
      </g>
    </g>
  );
};

const Head: React.FC<{blink: number; tear: number; breath: number; fill?: boolean}> = ({blink, tear, breath, fill = true}) => (
  <g transform={`translate(0 ${breath * -3}) rotate(7 907 560)`}>
    <ellipse cx="907" cy="560" rx="84" ry="88" fill={fill ? 'url(#hy-headshade)' : '#fff'} />
    {fill ? (
      <g>
        {/* cejas tristes, párpados pesados, ojos que parpadean */}
        <path d="M858 522 Q876 510 894 518 M956 522 Q938 510 920 518" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
        <g transform={`translate(0 553) scale(1 ${1 - blink * 0.9}) translate(0 -553)`}>
          <ellipse cx="880" cy="553" rx="8" ry="9" fill={INK} />
          <ellipse cx="934" cy="553" rx="8" ry="9" fill={INK} />
          <circle cx="883" cy="550" r="2.4" fill="#fbf4e6" />
          <circle cx="937" cy="550" r="2.4" fill="#fbf4e6" />
        </g>
        <path d="M866 546 Q880 538 894 545 M948 546 Q934 538 920 545" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M868 568 Q880 573 892 568 M946 568 Q934 573 922 568" stroke="#bfae8f" strokeWidth="3" fill="none" />
        <path d="M890 602 Q907 592 924 602" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* lágrima que baja */}
        <path d={`M940 ${566 + tear * 30} q5 10 0 16 q-5 -6 0 -16 Z`} fill="#b8d3ec" opacity={tear > 0 && tear < 1 ? 1 : 0} />
      </g>
    ) : null}
  </g>
);

export type HybridProps = {plate: string; tx: number; ty: number; s: number; eyesX: number; eyesY: number; stripX: number; stripY: number};

export const HybridTest: React.FC<HybridProps> = ({plate, tx, ty, s: sc, eyesX, eyesY, stripX, stripY}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const breath = Math.sin((t / 4.2) * Math.PI * 2);
  const blinkPhase = (t % 3.4) / 3.4;
  const blink = blinkPhase > 0.94 ? Math.sin(((blinkPhase - 0.94) / 0.06) * Math.PI) : 0;
  const tear = interpolate(t, [1.2, 3.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const eyes = interpolate(t, [2.2, 3.0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const strip = interpolate(t, [3.4, 4.0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.05]);

  return (
    <AbsoluteFill style={{background: '#0d1420', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '47% 55%'}}>
        <Img src={staticFile(plate)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
          <defs>
            <filter id="hy-paper" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="5" result="fiber" />
              <feColorMatrix in="fiber" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" result="fiberA" />
              <feComposite in="fiberA" in2="SourceGraphic" operator="in" result="fiberIn" />
              <feComposite in="SourceGraphic" in2="fiberIn" operator="arithmetic" k1="0" k2="1" k3="-0.3" k4="0" result="paper" />
              <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
              <feOffset in="b" dx="10" dy="8" result="o" />
              <feColorMatrix in="o" type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.04  0 0 0 0 0.08  0 0 0 0.55 0" result="sh" />
              <feMerge>
                <feMergeNode in="sh" />
                <feMergeNode in="paper" />
              </feMerge>
            </filter>
            <radialGradient id="hy-headshade" cx="36%" cy="34%" r="75%">
              <stop offset="0" stopColor="#fbf1dc" />
              <stop offset="0.55" stopColor={SKIN} />
              <stop offset="1" stopColor="#c9b58f" />
            </radialGradient>
            <filter id="hy-soft">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            {/* luz de luna desde la izquierda arriba; sombra azul a la derecha */}
            <linearGradient id="hy-light" x1="0" y1="0" x2="1" y2="0.35">
              <stop offset="0" stopColor="#e3ecff" stopOpacity="0.45" />
              <stop offset="0.45" stopColor="#dbe6fb" stopOpacity="0" />
              <stop offset="0.55" stopColor="#0b1830" stopOpacity="0" />
              <stop offset="1" stopColor="#0b1830" stopOpacity="0.58" />
            </linearGradient>
            <linearGradient id="hy-grade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1b2c48" stopOpacity="0.06" />
              <stop offset="1" stopColor="#0d1828" stopOpacity="0.2" />
            </linearGradient>
            <mask id="hy-mask">
              <Body breath={breath} fill={false} />
              <Head blink={0} tear={0} breath={breath} fill={false} />
            </mask>
            <radialGradient id="hy-vig" cx="48%" cy="52%" r="72%">
              <stop offset="0.6" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.55" />
            </radialGradient>
            <filter id="hy-grain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 8} />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>

          {/* la mentira en la rendija de la puerta */}
          <g opacity={eyes} transform={`translate(${eyesX - 1560} ${eyesY - 395})`}>
            <ellipse cx="1560" cy="395" rx="34" ry="38" fill="#05070c" opacity="0.85" />
            <path d="M1528 432 C1518 520 1522 650 1532 780 L1590 780 C1600 650 1602 520 1592 432 Z" fill="#05070c" opacity="0.75" />
            <circle cx="1547" cy="392" r="4.5" fill="#e0342b" />
            <circle cx="1573" cy="392" r="4.5" fill="#e0342b" />
            <circle cx="1547" cy="392" r="13" fill="#e0342b" opacity="0.22" />
            <circle cx="1573" cy="392" r="13" fill="#e0342b" opacity="0.22" />
          </g>

          <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
          {/* sombra de contacto: bajo los pies y donde el cuerpo toca la cama */}
          <ellipse cx="912" cy="1000" rx="110" ry="16" fill="#060a12" opacity="0.6" filter="url(#hy-soft)" />
          <ellipse cx="910" cy="812" rx="120" ry="22" fill="#0a1220" opacity="0.5" filter="url(#hy-soft)" />

          {/* grosor del papel: copia oscura desplazada (como los bordes del plató) */}
          <g transform="translate(5 6)" opacity="0.95">
            <g style={{filter: 'brightness(0.42) saturate(0.8)'}}>
              <Body breath={breath} />
              <Head blink={0} tear={0} breath={breath} />
            </g>
          </g>
          {/* personaje con acabado de papel */}
          <g filter="url(#hy-paper)">
            <Body breath={breath} />
            <Head blink={blink} tear={tear} breath={breath} />
          </g>
          {/* luz y gradación del plató, solo sobre el personaje */}
          <rect x="780" y="440" width="260" height="580" fill="url(#hy-light)" mask="url(#hy-mask)" />
          <rect x="780" y="440" width="260" height="580" fill="url(#hy-grade)" mask="url(#hy-mask)" />

          </g>
          {/* polvo en el haz de luna, POR DELANTE del personaje */}
          {Array.from({length: 46}, (_, i) => {
            const r = (n: number) => {
              const v = Math.sin(i * 61.7 + n * 11.3) * 9137.1;
              return v - Math.floor(v);
            };
            const y0 = 260 + r(1) * 760;
            const drift = ((t * (6 + r(5) * 10)) % 80) - 40;
            const x = 420 + (y0 - 260) * 0.55 + r(2) * 360 + drift;
            return <circle key={i} cx={x} cy={y0 + Math.sin(t + i) * 6} r={1 + r(3) * 2.2} fill="#eef3ff" opacity={0.12 + r(4) * 0.38} />;
          })}
        </svg>
      </AbsoluteFill>

      {/* grano y viñeta comunes: pegan plató y personaje */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <rect width="1920" height="1080" filter="url(#hy-grain)" opacity="0.06" style={{mixBlendMode: 'overlay'}} />
        <rect width="1920" height="1080" fill="url(#hy-vig)" />
      </svg>

      <div style={{position: 'absolute', left: 64, top: 52, padding: '8px 20px', background: '#e8dcc3', color: '#3a2b1e', fontFamily: SERIF, fontWeight: 600, fontSize: 34, letterSpacing: '0.14em', boxShadow: '0 8px 16px rgba(0,0,0,0.45)', transform: 'rotate(-1.5deg)'}}>DÍA 47</div>
      <div
        style={{
          position: 'absolute',
          left: stripX,
          top: stripY,
          padding: '10px 26px',
          background: '#e8dcc3',
          color: '#9e2a1e',
          fontFamily: SERIF,
          fontStyle: 'italic',
          fontWeight: 600,
          fontSize: 54,
          boxShadow: '0 8px 18px rgba(0,0,0,0.5)',
          opacity: strip,
          transform: `rotate(2.5deg) translateY(${(1 - strip) * -30}px)`,
        }}
      >
        nadie te ve.
      </div>
    </AbsoluteFill>
  );
};
