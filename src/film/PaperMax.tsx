/**
 * PAPEL CORTADO, CALIDAD MÁXIMA (estudio): la misma escena "SOLEDAD." con todo lo que el código puede dar.
 *   · bordes de papel rasgados (feTurbulence + feDisplacementMap) en cada capa
 *   · fibra de papel en cada capa (ruido en modo multiply) y sombras de profundidad apiladas
 *   · luz de luna real: haz volumétrico, recorte de luz sobre el personaje y la cama, viñeta
 *   · más detalle: cortina, marco, alfombra, pliegues de sábana, lámpara apagada, puerta con paneles
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['500', '600'], subsets: ['latin'], ital: ['1']} as never);

/** Capa de papel: borde rasgado + fibra + sombra de profundidad (más profunda = capa más cercana). */
const Layer: React.FC<{depth?: number; rough?: number; children: React.ReactNode}> = ({depth = 1, rough = 1, children}) => (
  <g filter={`url(#pp-d${depth}${rough > 1 ? 'r' : ''})`}>{children}</g>
);

const Defs: React.FC = () => (
  <defs>
    {[1, 2, 3].map((d) =>
      [false, true].map((r) => (
        <filter key={`${d}${r}`} id={`pp-d${d}${r ? 'r' : ''}`} x="-10%" y="-10%" width="120%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency={r ? 0.035 : 0.06} numOctaves="3" seed={d * 7} result="edge" />
          <feDisplacementMap in="SourceGraphic" in2="edge" scale={r ? 9 : 4} xChannelSelector="R" yChannelSelector="G" result="torn" />
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={d * 3} result="fiber" />
          <feColorMatrix in="fiber" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.22 0" result="fiberA" />
          <feComposite in="fiberA" in2="torn" operator="in" result="fiberIn" />
          <feComposite in="torn" in2="fiberIn" operator="arithmetic" k1="0" k2="1" k3="-0.35" k4="0" result="paper" />
          <feGaussianBlur in="torn" stdDeviation={3 + d * 3} result="blur" />
          <feOffset in="blur" dx={d} dy={4 + d * 4} result="off" />
          <feColorMatrix in="off" type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.03  0 0 0 0 0.06  0 0 0 0.6 0" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="paper" />
          </feMerge>
        </filter>
      )),
    )}
    <linearGradient id="pp-wall" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0" stopColor="#1f2c3d" />
      <stop offset="0.55" stopColor="#2c3e55" />
      <stop offset="1" stopColor="#1a2433" />
    </linearGradient>
    <linearGradient id="pp-beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#cfdcf5" stopOpacity="0.32" />
      <stop offset="1" stopColor="#cfdcf5" stopOpacity="0.04" />
    </linearGradient>
    <radialGradient id="pp-vig" cx="45%" cy="50%" r="75%">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.65" />
    </radialGradient>
    <radialGradient id="pp-moonglow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stopColor="#f6ecd0" stopOpacity="0.55" />
      <stop offset="1" stopColor="#f6ecd0" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="pp-face" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#d9cbb0" />
      <stop offset="0.6" stopColor="#efe4cd" />
      <stop offset="1" stopColor="#f7eedc" />
    </linearGradient>
    <clipPath id="pp-win">
      <rect x="1235" y="175" width="300" height="330" />
    </clipPath>
  </defs>
);

export const PaperMax: React.FC = () => (
  <AbsoluteFill style={{background: '#121a26'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <Defs />
      {/* pared con juntas de papel */}
      <rect width="1920" height="1080" fill="url(#pp-wall)" />
      <Layer depth={1} rough={2}>
        <path d="M0 0 H700 L690 840 H0 Z" fill="#223246" />
      </Layer>
      <path d="M700 0 L690 840" stroke="#16202e" strokeWidth="3" opacity="0.6" />

      {/* cuadro en la pared */}
      <Layer depth={1}>
        <rect x="160" y="230" width="170" height="210" rx="4" fill="#3b2d24" />
        <rect x="178" y="250" width="134" height="170" fill="#4a5d72" />
        <path d="M178 380 Q230 330 270 360 T312 340 V420 H178 Z" fill="#33465b" />
        <circle cx="270" cy="295" r="16" fill="#c9b98f" opacity="0.7" />
      </Layer>

      {/* ventana: cielo, estrellas, luna, colinas, marco, cortina */}
      <g clipPath="url(#pp-win)">
        <rect x="1235" y="175" width="300" height="330" fill="#28426a" />
        {Array.from({length: 14}, (_, i) => (
          <circle key={i} cx={1250 + ((i * 97) % 270)} cy={190 + ((i * 53) % 150)} r={1.5 + (i % 3)} fill="#f4ecd2" opacity={0.6} />
        ))}
        <circle cx="1450" cy="265" r="90" fill="url(#pp-moonglow)" />
        <Layer depth={1}>
          <path d="M1475 220 A50 50 0 1 0 1475 312 A38 38 0 1 1 1475 220 Z" fill="#f1e5c3" />
        </Layer>
        <Layer depth={1} rough={2}>
          <path d="M1235 440 Q1300 395 1370 425 T1535 410 V505 H1235 Z" fill="#1d3150" />
        </Layer>
        <Layer depth={2} rough={2}>
          <path d="M1235 470 Q1330 440 1420 465 T1535 455 V505 H1235 Z" fill="#16253d" />
        </Layer>
      </g>
      <Layer depth={2}>
        <rect x="1220" y="160" width="330" height="18" fill="#3a4a62" />
        <rect x="1220" y="500" width="330" height="22" fill="#3a4a62" />
        <rect x="1220" y="160" width="18" height="360" fill="#3a4a62" />
        <rect x="1532" y="160" width="18" height="360" fill="#3a4a62" />
        <rect x="1376" y="175" width="14" height="330" fill="#3a4a62" />
        <rect x="1235" y="333" width="300" height="12" fill="#3a4a62" />
      </Layer>
      <Layer depth={3} rough={2}>
        <path d="M1170 130 Q1215 330 1185 560 L1250 560 Q1262 340 1240 130 Z" fill="#5a3f4a" />
        <path d="M1188 140 Q1225 330 1200 552" stroke="#47313b" strokeWidth="6" fill="none" />
      </Layer>

      {/* haz de luna */}
      <polygon points="1238,505 1535,505 1420,900 760,900" fill="url(#pp-beam)" />

      {/* suelo y alfombra */}
      <Layer depth={1} rough={2}>
        <path d="M0 835 Q600 815 1100 830 T1920 822 V1080 H0 Z" fill="#192231" />
      </Layer>
      <Layer depth={2} rough={2}>
        <ellipse cx="900" cy="925" rx="430" ry="70" fill="#4d3a3f" />
        <ellipse cx="900" cy="925" rx="360" ry="52" fill="#5d4549" />
      </Layer>
      <polygon points="1238,505 1535,505 1420,900 760,900" fill="url(#pp-beam)" opacity="0.5" />

      {/* mesita con lámpara apagada */}
      <Layer depth={2}>
        <rect x="150" y="690" width="170" height="150" rx="6" fill="#4b3a2f" />
        <rect x="150" y="740" width="170" height="8" fill="#3b2d24" />
        <rect x="226" y="610" width="18" height="80" fill="#6e5a45" />
        <path d="M180 560 L290 560 L268 615 L202 615 Z" fill="#9a8a72" />
      </Layer>

      {/* cama: cabecero, colchón, sábanas con pliegues, almohada */}
      <Layer depth={2}>
        <rect x="380" y="560" width="46" height="290" rx="12" fill="#5c4434" />
        <circle cx="403" cy="552" r="26" fill="#5c4434" />
        <rect x="420" y="690" width="640" height="110" rx="20" fill="#6d5442" />
      </Layer>
      <Layer depth={3} rough={2}>
        <path d="M430 690 Q700 660 1060 690 L1060 760 Q760 790 430 770 Z" fill="#6f87a3" />
        <path d="M520 700 Q600 730 700 705 M780 712 Q880 740 990 708" stroke="#566e8a" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M455 625 Q540 600 640 622 Q660 660 630 690 Q540 702 465 690 Q440 660 455 625 Z" fill="#e6dac2" />
        <path d="M480 650 Q540 640 600 652" stroke="#cbbd9f" strokeWidth="6" fill="none" strokeLinecap="round" />
      </Layer>

      {/* puerta entreabierta con la mentira */}
      <Layer depth={2}>
        <rect x="1615" y="380" width="245" height="460" fill="#0b1019" />
        <rect x="1600" y="368" width="275" height="16" fill="#2b3648" />
        <rect x="1600" y="368" width="16" height="472" fill="#2b3648" />
        <rect x="1860" y="368" width="16" height="472" fill="#2b3648" />
      </Layer>
      <Layer depth={1} rough={2}>
        <ellipse cx="1735" cy="470" rx="42" ry="46" fill="#04060a" />
        <path d="M1690 520 C1675 600 1680 720 1695 840 L1775 840 C1790 720 1795 600 1780 520 Z" fill="#04060a" />
      </Layer>
      <circle cx="1720" cy="468" r="5" fill="#d23a2e" />
      <circle cx="1752" cy="468" r="5" fill="#d23a2e" />
      <circle cx="1720" cy="468" r="12" fill="#d23a2e" opacity="0.2" />
      <circle cx="1752" cy="468" r="12" fill="#d23a2e" opacity="0.2" />
      <Layer depth={3}>
        <path d="M1860 384 L1905 400 L1905 830 L1860 840 Z" fill="#3c4a60" />
        <rect x="1872" y="430" width="22" height="150" rx="3" fill="#33405a" />
        <rect x="1872" y="620" width="22" height="160" rx="3" fill="#33405a" />
      </Layer>

      {/* personaje sentado al borde de la cama */}
      <Layer depth={3}>
        <rect x="720" y="790" width="46" height="70" rx="18" fill="#e3d6bc" />
        <rect x="786" y="790" width="46" height="70" rx="18" fill="#e3d6bc" />
        <path d="M712 845 Q742 838 768 846 L768 866 L708 866 Z" fill="#3a2e28" />
        <path d="M782 845 Q812 838 838 846 L838 866 L778 866 Z" fill="#3a2e28" />
        <path d="M708 760 L846 760 L842 812 L712 812 Z" fill="#2e3f55" />
      </Layer>
      <Layer depth={3} rough={2}>
        <path d="M700 610 C686 660 692 735 708 780 L846 780 C862 735 868 660 854 610 C824 590 730 590 700 610 Z" fill="#4c6a88" />
        <path d="M735 640 Q760 700 745 760 M815 640 Q795 700 810 760" stroke="#3e5a76" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M704 622 C676 665 684 720 730 762" stroke="#4c6a88" strokeWidth="34" fill="none" strokeLinecap="round" />
        <path d="M850 622 C878 665 870 720 824 762" stroke="#4c6a88" strokeWidth="34" fill="none" strokeLinecap="round" />
        <ellipse cx="742" cy="770" rx="24" ry="18" fill="#e3d6bc" />
        <ellipse cx="812" cy="770" rx="24" ry="18" fill="#e3d6bc" />
      </Layer>
      <Layer depth={3}>
        <rect x="760" y="580" width="34" height="36" rx="10" fill="#d6c8ad" />
        <g transform="rotate(9 777 510)">
          <ellipse cx="777" cy="510" rx="88" ry="94" fill="url(#pp-face)" />
          <path d="M710 470 C700 520 712 570 740 596" stroke="#c9b898" strokeWidth="10" fill="none" opacity="0.6" />
          <path d="M727 482 Q745 470 763 478 M827 482 Q809 470 791 478" stroke="#2e2219" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M733 506 Q749 497 765 505 M821 506 Q805 497 789 505" stroke="#2e2219" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="749" cy="514" rx="8" ry="9" fill="#2e2219" />
          <ellipse cx="805" cy="514" rx="8" ry="9" fill="#2e2219" />
          <circle cx="752" cy="511" r="2.5" fill="#f7eedc" />
          <circle cx="808" cy="511" r="2.5" fill="#f7eedc" />
          <path d="M736 528 Q749 534 762 528 M818 528 Q805 534 792 528" stroke="#b7a483" strokeWidth="3" fill="none" />
          <path d="M760 560 Q777 549 794 560" stroke="#2e2219" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M813 530 Q818 548 812 562 Q806 548 813 530 Z" fill="#a9c9e6" />
        </g>
      </Layer>
      {/* luz de luna que toca su lado derecho */}
      <path d="M852 452 C870 495 868 560 842 600" stroke="#dfe8f8" strokeWidth="6" fill="none" opacity="0.55" strokeLinecap="round" />
      <path d="M856 628 C870 680 866 730 846 770" stroke="#dfe8f8" strokeWidth="5" fill="none" opacity="0.35" strokeLinecap="round" />

      {/* polvo en el haz */}
      {Array.from({length: 40}, (_, i) => {
        const r = (n: number) => {
          const v = Math.sin(i * 51.3 + n * 7.1) * 7841.7;
          return v - Math.floor(v);
        };
        const y = 520 + r(1) * 360;
        const x = 1250 - (y - 505) * 1.05 + r(2) * 300;
        return <circle key={i} cx={x} cy={y} r={1 + r(3) * 2.2} fill="#eef3ff" opacity={0.15 + r(4) * 0.4} />;
      })}

      <rect width="1920" height="1080" fill="url(#pp-vig)" />
    </svg>
    <div style={{position: 'absolute', left: 64, top: 52, padding: '8px 20px', background: '#e8dcc3', color: '#3a2b1e', fontFamily: SERIF, fontWeight: 600, fontSize: 34, letterSpacing: '0.14em', boxShadow: '0 8px 16px rgba(0,0,0,0.45)', transform: 'rotate(-1.5deg)'}}>DÍA 47</div>
    <div style={{position: 'absolute', left: 980, top: 190, padding: '10px 26px', background: '#e8dcc3', color: '#9e2a1e', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 54, boxShadow: '0 8px 18px rgba(0,0,0,0.5)', transform: 'rotate(2.5deg)'}}>nadie te ve.</div>
  </AbsoluteFill>
);
