/**
 * HauteSaint cast model sheet (HS-CastLineup, 1920×1080 still) and a vertical style frame
 * (HS-StyleFrame, 1080×1920): the code-drawn figures against the reference look.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Figure, SilhouetteFilter, shadowMatrix, type Look, type Pose} from './characters/Figure';
import {add, smooth, v, type V} from './characters/geom';
import {HS} from './style';

/* ───────────── Cast ───────────── */

export const LOOKS: Record<string, Look> = {
  fedora: {
    build: 'man',
    top: {kind: 'coat', color: HS.ink, shade: '#1E1915', line: HS.inkLine, hem: 250},
    under: {kind: 'shirtTie', tie: '#3A2A22'},
    legs: {kind: 'trousers', color: '#3A2E27', shade: '#221A15'},
    shoes: {kind: 'oxford', color: HS.ink},
    head: {hat: {kind: 'fedora', color: '#3B2E27', band: HS.ink}, hair: HS.ink},
  },
  muse: {
    build: 'woman',
    top: {kind: 'coat', color: HS.camel, shade: HS.camelShade, line: HS.camelLine, hem: 200, doubleBreasted: true, wideLapels: true},
    under: {kind: 'turtleneck', color: HS.ink},
    legs: {kind: 'bare'},
    shoes: {kind: 'pump', color: '#2A1712'},
    gloves: '#3A1A14',
    head: {scarf: '#2E1F1C', shades: true, lips: HS.lip},
  },
  elder: {
    build: 'man',
    top: {kind: 'coat', color: HS.espresso, shade: HS.espressoShade, line: '#1C130F', hem: 220},
    under: {kind: 'turtleneck', color: HS.ink},
    legs: {kind: 'trousers', color: '#221A16', shade: '#120D0B'},
    shoes: {kind: 'oxford', color: HS.ink},
    head: {hat: {kind: 'cap', color: '#43322A'}, hair: '#8E8174', eyes: 'closed', age: 'old', nose: 1.2},
  },
  butler: {
    build: 'man',
    top: {kind: 'jacket', color: HS.ink, shade: '#1A1613', line: '#2B231E', lapel: '#1F1A16'},
    under: {kind: 'shirtBow'},
    legs: {kind: 'trousers', color: HS.ink, shade: '#1A1613'},
    shoes: {kind: 'oxford', color: HS.ink},
    head: {hair: HS.ink, jaw: 2},
  },
  reader: {
    build: 'man',
    top: {kind: 'sweater', color: HS.burgundy, shade: HS.burgundyShade, line: '#2C0D0E'},
    under: {kind: 'collar'},
    legs: {kind: 'trousers', color: '#4A1A1B', shade: '#2E0F10'},
    shoes: {kind: 'oxford', color: HS.ink},
    head: {hair: '#241510', eyes: 'down'},
  },
};

export const POSES: Record<string, Pose> = {
  fedoraStand: {legL: {a: -5, b: 3}, legR: {a: 5, b: -3}, armL: {a: -4, b: 6}, armR: {a: 8, b: -14, k: 0.62}, handR: 'pocket', handL: 'relaxed', footL: -4, head: -2},
  museStand: {
    legL: {a: -1, b: 1},
    legR: {a: 7, b: -9},
    frontLeg: 'R',
    footL: 8,
    footR: 10,
    armL: {a: -3, b: 14, k: 0.9},
    armR: {a: 6, b: -150, k: 0.55},
    handL: 'grip',
    handR: 'pinch',
    head: -4,
  },
  elderStand: {legL: {a: -4, b: 2}, legR: {a: 4, b: -2}, armL: {a: 10, b: 135, k: 0.55}, armR: {a: -4, b: -104, k: 0.6}, handL: 'pinch', handR: 'palmUp', head: 6, lean: 3},
  butlerStand: {legL: {a: -2, b: 1}, legR: {a: 6, b: -4}, armL: {a: -30, b: 86}, armR: {a: 28, b: 110}, handL: 'hip', handR: 'palmUp', head: -2},
  readerSit: {
    seat: 262,
    lean: -6,
    legL: {a: 80, b: -78, ku: 0.72},
    legR: {a: 96, b: -62, ku: 0.72},
    frontLeg: 'R',
    footR: 26,
    footL: 2,
    armL: {a: 30, b: 84, k: 0.62},
    armR: {a: 22, b: 92, k: 0.66},
    armBehind: ['L'],
    handL: 'grip',
    handR: 'grip',
    head: 12,
  },
};

/* ───────────── Props ───────────── */

const Cup: React.FC<{at: V}> = ({at}) => (
  <g transform={`translate(${at.x} ${at.y})`}>
    <path d={smooth([[-16, -22, 1], [16, -22, 1], [11, 0, 1], [-11, 0, 1]])} fill={HS.gold} />
    <path d="M 14 -16 Q 26 -14 13 -5" fill="none" stroke={HS.gold} strokeWidth={4} />
    <rect x={-16} y={-23} width={32} height={4} fill={HS.goldLight} />
  </g>
);
const Saucer: React.FC<{at: V}> = ({at}) => <ellipse cx={at.x} cy={at.y} rx={34} ry={6} fill={HS.gold} />;

const Tray: React.FC<{at: V}> = ({at}) => (
  <g transform={`translate(${at.x} ${at.y})`}>
    <path d={smooth([[-82, -4, 1], [82, -4, 1], [76, 4, 1], [-76, 4, 1]])} fill={HS.gold} />
    <rect x={-82} y={-6} width={164} height={3} fill={HS.goldLight} />
  </g>
);

const Handbag: React.FC<{at: V}> = ({at}) => (
  <g transform={`translate(${at.x} ${at.y})`}>
    <path d="M -22 22 Q -6 -14 22 20" fill="none" stroke="#2A1712" strokeWidth={6} />
    <path d={smooth([[-52, 22, 1], [50, 22, 1], [58, 96, 1], [-60, 96, 1]])} fill={HS.camel} />
    <path d={smooth([[-52, 22, 1], [-60, 96, 1], [-44, 96, 1]])} fill={HS.camelShade} />
    <path d={smooth([[-54, 20, 1], [52, 20, 1], [44, 60, 1], [0, 66], [-46, 60, 1]])} fill="#3A2117" />
    <rect x={-6} y={54} width={12} height={12} fill={HS.gold} />
  </g>
);

const Newspaper: React.FC<{a: V; b: V}> = ({a, b}) => (
  <g>
    <path d={smooth([[a.x - 10, a.y - 70, 1], [b.x + 70, b.y - 110, 1], [b.x + 64, b.y + 16, 1], [a.x - 4, a.y + 34, 1]])} fill={HS.newsprint} />
    <path d={smooth([[a.x + 40, a.y - 78, 1], [b.x + 70, b.y - 110, 1], [b.x + 64, b.y + 16, 1], [a.x + 44, a.y + 28, 1]])} fill="#C7A877" />
    <g stroke="#9E8257" strokeWidth={2} opacity={0.6}>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${a.x + 4} ${a.y - 44 + i * 14} L ${a.x + 34} ${a.y - 48 + i * 14}`} />
      ))}
    </g>
  </g>
);

const Armchair: React.FC<{x: number; part: 'back' | 'front'}> = ({x, part}) => {
  const c = HS.leather, d = HS.leatherShade, wood = '#2A1810';
  if (part === 'front')
    return (
      <g transform={`translate(${x} 0)`}>
        <path d={smooth([[150, -206, 1], [176, -206, 1], [170, 0, 1], [160, 0, 1]])} fill={wood} />
      </g>
    );
  return (
    <g transform={`translate(${x} 0)`}>
      {/* back legs */}
      <path d={smooth([[-128, -200, 1], [-112, -200, 1], [-150, 0, 1], [-160, 0, 1]])} fill={wood} />
      <path d={smooth([[40, -200, 1], [56, -200, 1], [60, -14, 1], [50, -14, 1]])} fill={wood} opacity={0.85} />
      {/* back panel */}
      <path d={smooth([[-150, -250, 1], [-176, -600], [-150, -622], [-40, -628], [-14, -606], [10, -252, 1]])} fill={c} />
      <path d={smooth([[-150, -250, 1], [-176, -600], [-150, -622], [-128, -600], [-112, -252, 1]])} fill={d} />
      {/* far armrest */}
      <path d={smooth([[-60, -360, 1], [150, -372], [168, -352], [160, -230, 1], [120, -230, 1], [126, -336], [-60, -330, 1]])} fill={d} />
      {/* seat */}
      <path d={smooth([[-150, -268], [40, -276], [176, -262], [180, -206, 1], [-150, -196, 1]])} fill={c} />
      <path d={smooth([[-150, -224, 1], [180, -230, 1], [180, -206, 1], [-150, -196, 1]])} fill={d} />
    </g>
  );
};

/* ───────────── Paper / grain ───────────── */

export const PaperGrain: React.FC<{seed?: number; opacity?: number}> = ({seed = 3, opacity = 0.16}) => (
  <AbsoluteFill style={{mixBlendMode: 'multiply', opacity, pointerEvents: 'none'}}>
    <svg width="100%" height="100%">
      <filter id={`grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={seed} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.25  0 0 0 -1.6 1.15" />
      </filter>
      <filter id={`blot-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={2} seed={seed + 7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.48  0 0 0 0 0.3  0 0 0 -2 1.1" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      <rect width="100%" height="100%" filter={`url(#blot-${seed})`} opacity={0.5} />
    </svg>
  </AbsoluteFill>
);

/* ───────────── Lineup ───────────── */

type Placed = {key: string; x: number; look: Look; pose: Pose; props?: (s: ReturnType<typeof import('./characters/Figure').solveFigure>) => React.ReactNode; under?: Parameters<typeof Figure>[0]['under']};

const CAST: Placed[] = [
  {key: 'fedora', x: 210, look: LOOKS.fedora, pose: POSES.fedoraStand},
  {
    key: 'muse',
    x: 540,
    look: LOOKS.muse,
    pose: POSES.museStand,
    props: (s) => <Handbag at={add(s.armL.end, v(-6, 4))} />,
  },
  {
    key: 'elder',
    x: 870,
    look: LOOKS.elder,
    pose: POSES.elderStand,
    props: (s) => (
      <>
        <Saucer at={add(s.armR.end, v(14, 12))} />
        <Cup at={add(s.armL.end, v(14, 20))} />
      </>
    ),
  },
  {
    key: 'butler',
    x: 1190,
    look: LOOKS.butler,
    pose: POSES.butlerStand,
    props: (s) => <Tray at={add(s.armR.end, v(38, -22))} />,
  },
  {
    key: 'reader',
    x: 1560,
    look: LOOKS.reader,
    pose: POSES.readerSit,
    props: (s) => <Newspaper a={add(s.armL.end, v(-6, 0))} b={add(s.armR.end, v(10, 10))} />,
  },
];

export const CastLineup: React.FC = () => {
  const ground = 990;
  const scale = 0.88;
  const sm = shadowMatrix(-0.34, -0.12, 0);
  return (
    <AbsoluteFill style={{background: HS.paper}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <SilhouetteFilter id="hs-sil" />
          {CAST.map((c) => (
            <g id={`fig-${c.key}`} key={c.key}>
              {c.key === 'reader' ? <Armchair x={10} part="back" /> : null}
              <Figure id={c.key} look={c.look} pose={c.pose} props={c.props} under={c.under} />
              {c.key === 'reader' ? <Armchair x={10} part="front" /> : null}
            </g>
          ))}
        </defs>
        {CAST.map((c) => (
          <g key={c.key} transform={`translate(${c.x} ${ground}) scale(${scale})`}>
            <use href={`#fig-${c.key}`} transform={sm} filter="url(#hs-sil)" />
          </g>
        ))}
        {CAST.map((c) => (
          <g key={c.key} transform={`translate(${c.x} ${ground}) scale(${scale})`}>
            <use href={`#fig-${c.key}`} />
          </g>
        ))}
      </svg>
      <PaperGrain />
    </AbsoluteFill>
  );
};
