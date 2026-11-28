/**
 * CORTOMETRAJE 02 — "CULPA." (16:9, 30 fps, ~2:25). Plan: docs/films/02-CULPA.md
 * Identidad propia (no SOLEDAD): mundo carmesí / oxblood + carbón + luz ámbar → termina en blanco nieve
 * ("como la grana… como la nieve"). Motivo central: el ESPEJO. Tarjetas de tinta sobre papel crema,
 * transiciones de tinta que inunda la pantalla. La Voz es la misma (constante de la serie).
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FILM_SERIF, Figure, PaperStrip, Rain, Voice} from './kit';
import {Caption, Cue, CueAudio, Dust, Finish, Glow, Rays, Stage, VerticalCtx, VSeg, VSegView, VText, V_TOP, ip, makeDuck, useT} from './Soledad';

const F = 30;
const LENS = {open: 3.4, entrance: 7, mirror1: 8, couch: 7, mirror2: 9, chapel1: 12, rain: 10, void: 10, chapelDark: 10, kneel: 12, wash: 14, mirror3: 11, living: 12, snow: 12, cta: 6};
type K = keyof typeof LENS;
const S = (() => {
  let at = 0;
  const o = {} as Record<K, readonly [number, number]>;
  (Object.keys(LENS) as K[]).forEach((k) => {
    o[k] = [at, at + LENS[k]] as const;
    at += LENS[k];
  });
  return o;
})();
export const CULPA_DURATION = S.cta[1] * F;
const dur = (k: K) => LENS[k];

const INK = '#140d10';
const CREAM = '#eadfcb';
const CRIMSON = '#8c1d24';
const JACKET = '#2b3340';
const P = {
  entrance: 'film/culpa-entrance.webp',
  bath: 'film/culpa-bath-night.webp',
  livingN: 'film/culpa-living-night.webp',
  livingD: 'film/culpa-living-day.webp',
  chapel: 'film/culpa-chapel.webp',
  snow: 'film/culpa-snow.webp',
};
const DAY_BATH = 'brightness(1.5) saturate(0.5) sepia(0.28)';

/* ── Piezas propias de CULPA ── */

/** Tarjeta de papel crema; el texto entra como tinta que se seca (de borroso a nítido, de izquierda a derecha). */
const InkCard: React.FC<{lines: string[]; p: number; accent?: number; bg?: string}> = ({lines, p, accent, bg = CREAM}) => (
  <AbsoluteFill style={{background: bg, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 22}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <filter id="ink-paper">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="11" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0.12 0" />
      </filter>
      <radialGradient id="ink-vig" cx="50%" cy="50%" r="70%">
        <stop offset="0.55" stopColor="#3d1c22" stopOpacity="0" />
        <stop offset="1" stopColor="#3d1c22" stopOpacity="0.35" />
      </radialGradient>
      <rect width="1920" height="1080" filter="url(#ink-paper)" />
      <rect width="1920" height="1080" fill="url(#ink-vig)" />
    </svg>
    {lines.map((l, i) => {
      const k = Math.max(0, Math.min(1, p * lines.length - i));
      return (
        <div
          key={i}
          style={{
            position: 'relative',
            fontFamily: FILM_SERIF,
            fontStyle: 'italic',
            fontWeight: 600,
            fontSize: i === accent ? 104 : 76,
            color: i === accent ? CRIMSON : INK,
            clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)`,
            filter: `blur(${(1 - k) * 5}px)`,
            textShadow: '0 0 1px rgba(20,13,16,0.6)',
          }}
        >
          {l}
        </div>
      );
    })}
  </AbsoluteFill>
);

/** Tinta que inunda la pantalla y se retira (transición). `c` = 0..1 cobertura. */
const InkFlood: React.FC<{c: number; x?: number; y?: number; seed?: number}> = ({c, x = 960, y = 600, seed = 1}) => {
  if (c <= 0) return null;
  const R = c * 1350;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <circle cx={x} cy={y} r={R} fill={INK} />
      {Array.from({length: 9}, (_, i) => {
        const a = i * 0.7 + seed;
        const d = R * (0.85 + ((i * 13) % 7) / 20);
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.8} r={R * (0.18 + ((i * 29) % 10) / 50)} fill={INK} />;
      })}
    </svg>
  );
};

/** Lo que se ve en el espejo del baño (cristal 716..1204 × 262..550). */
const GLASS = {x: 716, y: 262, w: 488, h: 288};
const MirrorReflection: React.FC<{id: string; t: number; stain?: number; jacket?: boolean; expr?: 'sad' | 'cry' | 'neutral' | 'smile'; voice?: number; rub?: boolean; heart?: number; tear?: number; day?: boolean; headTilt?: number}> = ({id, t, stain = 0, jacket, expr = 'sad', voice = 0, rub, heart, tear, day, headTilt}) => {
  const RX = 960;
  const RY = 625;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} />
        </clipPath>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity={day ? 0.14 : 0.08} />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        {day ? <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} fill="#9fb0bd" opacity="0.55" /> : null}
        <g style={{filter: day ? 'brightness(0.95)' : 'brightness(0.72) saturate(0.8)'}} opacity={1 - voice}>
          <g transform={`translate(${RX} 0) scale(-1 1) translate(${-RX} 0)`}>
            <Figure id={`${id}-r`} pose="stand" x={RX} y={RY} s={0.62} t={t} expr={expr} stain={stain} jacket={jacket} rub={rub} heart={heart} tear={tear} light="right" headTilt={headTilt} />
          </g>
        </g>
        {voice > 0 ? (
          <g opacity={voice}>
            <Voice x={RX} y={RY + 40} s={0.72} body={0.95} eyes={1} />
          </g>
        ) : null}
        <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} fill={`url(#${id}-sheen)`} />
      </g>
    </g>
  );
};

/** Tira de la Voz: papel gris apagado, tinta carmesí oscura y un temblor leve (distinta de la tira de la Luz). */
const VoiceStrip: React.FC<{text: string; x: number; y: number; p: number; t: number; rot?: number}> = ({text, x, y, p, t, rot = 2}) => {
  const j = 1 - ip(p, [0.6, 1]) * 0.6;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        padding: '10px 26px',
        background: '#c9bda7',
        color: '#6e1a1d',
        fontFamily: FILM_SERIF,
        fontStyle: 'italic',
        fontWeight: 600,
        fontSize: 54,
        boxShadow: '0 8px 18px rgba(0,0,0,0.55)',
        opacity: p,
        whiteSpace: 'nowrap',
        transform: `rotate(${rot}deg) translate(${(Math.sin(t * 53) * 1.8 * j).toFixed(2)}px, ${((1 - p) * -30 + Math.cos(t * 47) * 1.4 * j).toFixed(2)}px)`,
      }}
    >
      {text}
    </div>
  );
};

/** Marco con foto en la mesita: `up` 0 = boca abajo, 1 = de pie. Base en (x, y). */
const PhotoFrame: React.FC<{x: number; y: number; up: number}> = ({x, y, up}) => {
  const a = -90 + up * 90;
  const front = up > 0.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x="-26" y="-64" width="52" height="64" rx="3" fill={front ? '#b08a4e' : '#5a3a2a'} />
      {front ? (
        <g>
          <rect x="-20" y="-58" width="40" height="52" fill="#f3e6c8" />
          <circle cx="-8" cy="-38" r="7" fill="#d9c49c" />
          <circle cx="9" cy="-36" r="6" fill="#d9c49c" />
          <path d="M-18 -8 Q-8 -26 0 -14 Q8 -26 18 -8 Z" fill="#c79a6a" />
        </g>
      ) : null}
    </g>
  );
};

/** Vitral que pasa de carmesí a blanco (ventana de la capilla). */
const ChapelLight: React.FC<{w: number; t: number; rays?: number}> = ({w, t, rays = 0}) => (
  <g>
    <g style={{mixBlendMode: 'screen'}} opacity={w}>
      <path d="M832 660 L832 300 Q960 120 1088 300 L1088 660 Z" fill="#fff6e4" opacity="0.85" />
    </g>
    <Glow id="cl-g" x={960} y={400} r={260 + w * 900} o={0.3 + w * 0.7} color="#ffe9c4" />
    <g style={{mixBlendMode: 'screen'}} opacity={0.25 + w * 0.5}>
      <path d="M860 600 L1060 600 L1230 930 L690 930 Z" fill="#ffe2b0" opacity="0.35" />
    </g>
    {rays > 0 ? <Rays x={960} y={380} t={t} o={rays} len={2400} /> : null}
  </g>
);

/** Nieve que cae (papel). */
const Snow: React.FC<{t: number; n?: number}> = ({t, n = 70}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const r = (k: number) => {
        const v = Math.sin(i * 71.3 + k * 13.7) * 6151.9;
        return v - Math.floor(v);
      };
      const sp = 40 + r(1) * 70;
      const y = ((r(2) * 1200 + t * sp) % 1200) - 60;
      const x = r(3) * 1920 + Math.sin(t * (0.6 + r(4)) + i) * 24;
      return <circle key={i} cx={x} cy={y} r={2 + r(5) * 4.5} fill="#ffffff" opacity={0.55 + r(6) * 0.4} />;
    })}
  </g>
);

/* ════════ ACTO 1 — La mancha ════════ */

/** Tarjeta: la frase se escribe en tinta y una gota cae de la frase hacia abajo → corte directo (match cut) a la gota que cae sobre su pecho. */
const Open: React.FC = () => {
  const t = useT();
  const drop = ip(t, [2.3, 3.4]);
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <InkCard lines={['Lo que hice no se puede borrar.']} p={ip(t, [0.2, 1.9])} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {drop > 0 ? <path d={`M1180 ${560 + drop * drop * 600} q15 24 0 36 q-15 -12 0 -36 Z`} fill={INK} /> : null}
        <path d={`M1180 560 q4 ${ip(t, [1.9, 2.3], [0, 14])} 0 ${ip(t, [1.9, 2.3], [0, 18])}`} stroke={INK} strokeWidth="6" strokeLinecap="round" opacity={ip(t, [1.9, 2.1]) * ip(t, [2.3, 2.5], [1, 0])} />
      </svg>
    </AbsoluteFill>
  );
};

/** Calle: la gota (que venía de la tarjeta) le cae en el pecho; se mira, la mancha crece hasta ~30 %, y se va rápido hacia la puerta. */
const Entrance: React.FC = () => {
  const t = useT();
  const s = 0.85;
  const X0 = 980;
  const walking = t > 3.2 && t < 5.9;
  const x = walking ? ip(t, [3.2, 5.9], [X0, 1260]) : t <= 3.2 ? X0 : 1260;
  const drop = ip(t, [0, 0.32]);
  const chestY = 968 - 255 * s;
  const stain = ip(t, [0.32, 6.6], [0.08, 0.3]);
  return (
    <Stage
      dur={dur('entrance')}
      plate={P.entrance}
      z={[1.06, 1.1]}
      origin="60% 65%"
      fadeIn={0}
      fadeColor={INK}
      svg={
        <>
          {walking ? (
            <Figure id="en" pose="walk" facing="right" x={x} y={968} s={s} t={t * 1.3} expr="sad" headTilt={8} light="right" stain={stain} />
          ) : (
            <Figure id="en2" pose="stand" x={x} y={968} s={s} t={t} expr="sad" light="right" headTilt={t <= 3.2 ? ip(t, [0.3, 0.8], [0, 18]) : 6} stain={stain} />
          )}
          {drop < 1 ? <path d={`M${X0 - 6} ${-40 + drop * drop * (chestY + 40)} q9 14 0 22 q-9 -8 0 -22 Z`} fill={INK} /> : null}
        </>
      }
    />
  );
};

const BATH_X = 960;
const BATH_Y = 992;

const Mirror1: React.FC = () => {
  const t = useT();
  const stain = ip(t, [0, 8], [0.3, 0.68]);
  const rub = t > 0.4 && t < 7.4;
  return (
    <Stage
      dur={dur('mirror1')}
      plate={P.bath}
      z={[1.0, 1.1]}
      origin="50% 45%"
      svg={
        <>
          <MirrorReflection id="m1" t={t} stain={stain} rub={rub} headTilt={10} />
          <Figure id="m1b" pose="stand" x={BATH_X} y={BATH_Y} s={0.95} t={t} back light="right" rub={rub} headTilt={6} />
        </>
      }
    />
  );
};

const PHOTO = {x: 1590, y: 676};

const Couch: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('couch')}
      plate={P.livingN}
      z={[1.03, 1.1]}
      origin="45% 70%"
      svg={
        <>
          <Rain id="cr1" x={980} y={210} w={370} h={410} t={t} opacity={0.55} />
          <PhotoFrame x={PHOTO.x} y={PHOTO.y} up={0} />
          <Figure id="co" pose="sitBed" x={560} y={905} s={0.95} t={t} expr="sad" light="right" headTilt={t > 2 && t < 4.6 ? 0 : 12} faceSide={t > 2 && t < 4.6 ? 'right' : undefined} stain={ip(t, [0, 7], [0.68, 0.9])} />
        </>
      }
    />
  );
};

/* ════════ ACTO 2 — El acusador ════════ */

const Mirror2: React.FC = () => {
  const t = useT();
  const flick = t > 1.2 && t < 2.6 ? (Math.sin(t * 40) > 0.2 ? 1 : 0.55) : 1;
  return (
    <Stage
      dur={dur('mirror2')}
      plate={P.bath}
      plateFilter={`brightness(${flick * ip(t, [0, 8], [0.95, 0.75])})`}
      zf={(k) => 1 + 0.1 * Math.pow(ip(k, [1.2, 8.5]), 0.8)}
      origin="50% 36%"
      fadeIn={0}
      svg={
        <>
          <MirrorReflection id="m2" t={t} stain={0.9} voice={ip(t, [1.4, 2.4]) * ip(t, [7.2, 8.4], [1, 0])} />
          <Figure id="m2b" pose="stand" x={BATH_X} y={BATH_Y} s={0.95} t={t} back light="right" headTilt={ip(t, [2.4, 3.2], [0, -6])} />
        </>
      }
      html={
        <>
          <VoiceStrip text="Mira lo que hiciste." x={1250} y={300} p={ip(t, [2.5, 3.1])} t={t} />
          <InkFlood c={ip(t, [0, 0.5], [1, 0])} x={960} y={420} seed={2} />
        </>
      }
    />
  );
};

/** sentado en el asiento de la primera banca (respaldo a su izquierda), no encima del respaldo */
const PEW_X = 290;

const Chapel1: React.FC = () => {
  const t = useT();
  const toward = t >= 2 && t < 6.5;
  const back = t >= 6.5 && t < 9.2;
  const x = toward ? ip(t, [2, 4.6], [PEW_X, 600]) : back ? ip(t, [6.5, 9.2], [600, PEW_X]) : PEW_X;
  return (
    <Stage
      dur={dur('chapel1')}
      plate={P.chapel}
      plateFilter="brightness(0.82)"
      z={[1.0, 1.07]}
      origin="45% 70%"
      svg={
        <>
          <Voice x={1220} y={930} s={0.95} body={ip(t, [3.8, 5.2], [0, 0.6])} eyes={ip(t, [4, 5])} />
          {toward ? (
            t < 4.6 ? (
              <Figure id="c1w" pose="walk" facing="right" x={x} y={930} s={1.0} t={t} expr="sad" stain={0.9} headTilt={4} />
            ) : (
              <Figure id="c1s" pose="stand" x={600} y={930} s={1.0} t={t} expr="sad" stain={0.9} headTilt={ip(t, [5.5, 6.3], [0, 16])} />
            )
          ) : back ? (
            <Figure id="c1b" pose="walk" facing="left" x={x} y={930} s={1.0} t={t} expr="sad" stain={0.9} headTilt={14} />
          ) : (
            <Figure id="c1p" pose="sitBed" x={PEW_X} y={930} s={1.0} t={t} expr="sad" stain={0.9} headTilt={t < 2 ? 4 : 16} />
          )}
        </>
      }
      html={<VoiceStrip text="Dios está cansado de ti." x={1080} y={200} p={ip(t, [5.6, 6.2])} t={t} rot={-2} />}
    />
  );
};

const RainScene: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('rain')}
      plate={P.livingN}
      plateFilter="brightness(0.68) saturate(0.85)"
      z={[1.0, 1.08]}
      origin="55% 75%"
      fadeOut={0}
      svg={
        <>
          <Rain id="cr2" x={980} y={210} w={370} h={410} t={t} opacity={0.8} />
          <PhotoFrame x={PHOTO.x} y={PHOTO.y} up={0} />
          <Voice x={ip(t, [0, 9], [1380, 1230])} y={975} s={1.0} body={0.78} eyes={ip(t, [0.5, 2])} lean={-6} />
          <Figure id="cr" pose="floorHug" x={980} y={975} s={0.95} t={t} expr="cry" tear={(t * 0.35) % 1} stain={ip(t, [0, 8], [0.9, 1])} />
        </>
      }
      html={
        <>
          <VoiceStrip text="Eso es lo que eres." x={1100} y={150} p={ip(t, [4.6, 5.2])} t={t} rot={1.5} />
          <InkFlood c={ip(t, [9.4, 10], [0, 1])} x={980} y={850} seed={3} />
        </>
      }
    />
  );
};

/** El vacío: papel crema, él en un charco de tinta que crece; la Voz es una sombra enorme. */
const Void: React.FC = () => {
  const t = useT();
  const vertical = React.useContext(VerticalCtx);
  const pool = ip(t, [0, 8], [0.4, 1]);
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <Stage
        dur={dur('void')}
        z={[1.0, 1.1]}
        origin="50% 70%"
        fadeIn={0}
        fadeOut={1}
        fadeColor={INK}
        svg={
          <>
            <rect width="1920" height="1080" fill={CREAM} />
            <radialGradient id="vd-vig" cx="50%" cy="60%" r="70%">
              <stop offset="0.5" stopColor="#3d1c22" stopOpacity="0" />
              <stop offset="1" stopColor="#3d1c22" stopOpacity="0.55" />
            </radialGradient>
            <rect width="1920" height="1080" fill="url(#vd-vig)" />
            <filter id="vd-soft">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <ellipse cx="960" cy="905" rx={160 + pool * 540} ry={24 + pool * 64} fill={INK} opacity={0.95} filter="url(#vd-soft)" />
            <g opacity={0.9}>
              <Voice x={1500} y={905} s={1.9} body={0.92} eyes={ip(t, [0.4, 1.4])} lean={ip(t, [0, 8], [-4, -14])} />
            </g>
            <Figure id="vd" pose="floorHug" x={960} y={900} s={1.1} t={t} expr="cry" tear={(t * 0.3) % 1} stain={1} />
          </>
        }
        html={
          vertical ? null : (
            <div style={{position: 'absolute', left: 90, width: 1000, top: 120, textAlign: 'center', fontFamily: FILM_SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 76, color: INK, opacity: ip(t, [2.4, 3.2]) * ip(t, [8, 8.8], [1, 0]), transform: `translateY(${(1 - ip(t, [2.4, 3.2])) * 18}px)`}}>
              La culpa no se lava sola.
            </div>
          )
        }
      />
    </AbsoluteFill>
  );
};

/* ════════ ACTO 3 — El lavado ════════ */

const KX = 822;
const KY = 928;

const ChapelDark: React.FC = () => {
  const t = useT();
  const w = ip(t, [1.5, 9], [0, 0.35]);
  return (
    <Stage
      dur={dur('chapelDark')}
      plate={P.chapel}
      plateFilter={`brightness(${0.6 + w * 0.4})`}
      z={[1.0, 1.08]}
      origin="45% 65%"
      fadeIn={1}
      fadeColor={INK}
      svg={
        <>
          <ChapelLight w={w} t={t} />
          <Voice x={1500} y={930} s={0.95} body={0.5} eyes={0.8} />
          <Figure id="cd" pose="floorHug" x={640} y={930} s={0.95} t={t} expr="sad" stain={1} headTilt={ip(t, [5, 7], [0, -12])} light="right" />
          <Dust t={t} x0={820} y0={420} w={280} h={480} slope={0.25} color="#ffe9c4" seed={7} n={30} />
        </>
      }
    />
  );
};

const Kneel: React.FC = () => {
  const t = useT();
  const w = ip(t, [0, 12], [0.35, 0.55]);
  return (
    <Stage
      dur={dur('kneel')}
      plate={P.chapel}
      plateFilter={`brightness(${0.75 + w * 0.3})`}
      zf={(k) => 1 + 0.06 * (k / LENS.kneel)}
      origin="47% 66%"
      fadeOut={0}
      svg={
        <>
          <ChapelLight w={w} t={t} />
          <Voice x={1500} y={930} s={0.95} body={0.5} eyes={0.8} />
          <Figure id="kn" pose="kneel" x={KX} y={KY} s={0.95} t={t} expr="sad" light="right" stain={0.95} openArms={ip(t, [5, 9.5])} lookUp={ip(t, [5, 9], [0, 0.45])} />
          <Dust t={t} x0={820} y0={420} w={280} h={480} slope={0.25} color="#ffe9c4" seed={8} n={30} />
        </>
      }
      html={<PaperStrip text="Pero la Luz no vino a acusarlo." x={300} y={170} p={ip(t, [2, 2.6])} size={60} rot={-1.5} />}
    />
  );
};

/** Isaías 1:18 en dos líneas centradas, crema con sombra suave (se lee sobre pared oscura y sobre luz). */
const Verse: React.FC<{p: number}> = ({p}) => (
  <div style={{position: 'absolute', left: 260, right: 260, top: 70, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 16}px)`}}>
    <div style={{fontFamily: FILM_SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 66, lineHeight: 1.18, color: '#fff8ea', textShadow: '0 2px 10px rgba(45,10,16,0.85), 0 0 28px rgba(45,10,16,0.55)'}}>
      Si vuestros pecados fueren como la grana,
      <br />
      como la nieve serán emblanquecidos.
    </div>
    <div style={{fontFamily: FILM_SERIF, fontWeight: 600, fontSize: 30, letterSpacing: '0.25em', color: '#fff8ea', marginTop: 12, textShadow: '0 2px 10px rgba(45,10,16,0.85)'}}>ISAÍAS 1:18</div>
  </div>
);

const Wash: React.FC = () => {
  const t = useT();
  const w = ip(t, [0, 9], [0.55, 1]);
  const flicker = t > 3 && t < 8 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 23) * Math.sin(t * 7)) : 1;
  return (
    <Stage
      dur={dur('wash')}
      plate={P.chapel}
      plateFilter={`brightness(${ip(t, [0, 10], [0.92, 1.45])}) saturate(${ip(t, [0, 10], [1, 0.55])}) sepia(${ip(t, [2, 10], [0, 0.2])})`}
      zf={(k) => 1.06 + 0.1 * Math.min(1, k / 10)}
      origin="47% 66%"
      fadeIn={0}
      fadeOut={1.4}
      fadeColor="#fbf8f2"
      svg={
        <>
          <ChapelLight w={w} t={t} rays={ip(t, [2, 8], [0, 0.9])} />
          <Voice x={1500 + ip(t, [3, 8.5], [0, 40])} y={930} s={0.95 * ip(t, [3, 8.5], [1, 0.8])} body={ip(t, [3, 8.5], [0.5, 0]) * flicker} eyes={ip(t, [3, 8.5], [0.8, 0]) * flicker} />
          <Figure id="ws" pose="kneel" x={KX} y={KY} s={0.95} t={t} expr={t < 3.5 ? 'sad' : t < 5.5 ? 'neutral' : 'peace'} light="right" stain={0.95} wash={ip(t, [3, 9.5])} heart={ip(t, [4, 10], [0, 1])} openArms={1} lookUp={ip(t, [4.5, 7], [0.45, 0.85])} />
          <Dust t={t} x0={0} y0={250} w={1700} h={700} slope={0} color="#fffaf0" n={60} seed={9} />
        </>
      }
      html={<Verse p={ip(t, [5, 6]) * ip(t, [12.2, 12.9], [1, 0])} />}
    />
  );
};

const Mirror3: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('mirror3')}
      plate={P.bath}
      plateFilter={DAY_BATH}
      z={[1.0, 1.08]}
      origin="52% 45%"
      fadeIn={1.2}
      fadeColor="#fbf8f2"
      svg={
        <>
          <Glow id="m3sun" x={1900} y={300} r={1300} o={0.7} color="#fff1d6" />
          <MirrorReflection id="m3" t={t} day expr={t < 4 ? 'neutral' : 'smile'} heart={ip(t, [3, 6], [0.3, 0.8])} />
          <Figure id="m3b" pose="stand" x={BATH_X} y={BATH_Y} s={1.0} t={t} back light="right" />
          <Dust t={t} x0={900} y0={120} w={900} h={700} slope={-0.2} color="#fffaf0" n={30} seed={10} />
        </>
      }
    />
  );
};

const Living: React.FC = () => {
  const t = useT();
  const walking = t < 3.6;
  const sx = walking ? ip(t, [0, 3.6], [700, 1440]) : 1440;
  const reach = ip(t, [4.4, 5.6]) * ip(t, [8.2, 9.2], [1, 0]);
  const up = ip(t, [5.2, 6.4]);
  return (
    <Stage
      dur={dur('living')}
      plate={P.livingD}
      zf={(k) => 1 + 0.18 * Math.pow(ip(k, [3.6, 7]), 0.9)}
      origin="80% 62%"
      fadeOut={0.8}
      fadeColor="#fbf8f2"
      svg={
        <>
          <PhotoFrame x={PHOTO.x} y={PHOTO.y} up={up} />
          {walking ? (
            <Figure id="lw" pose="walk" facing="right" x={sx} y={960} s={0.95} t={t} expr="neutral" heart={0.6} light="left" />
          ) : (
            <g transform={`translate(${sx} 0) scale(-1 1) translate(${-sx} 0)`}>
              <Figure id="ls" pose="stand" x={sx} y={960} s={0.95} t={t} expr={t < 6.8 ? 'neutral' : 'smile'} heart={ip(t, [6.5, 9], [0.6, 1])} light="right" reach={reach} reachX={-150} faceSide={t < 7.6 ? 'left' : undefined} headTilt={t < 7.6 ? ip(t, [3.6, 4.4], [0, 8]) : 0} tear={ip(t, [7.2, 10])} />
            </g>
          )}
          <Dust t={t} x0={900} y0={180} w={500} h={700} slope={-0.3} color="#fff1d6" n={30} seed={11} />
        </>
      }
    />
  );
};

/* ════════ ACTO 4 — Libre ════════ */

const SnowScene: React.FC = () => {
  const t = useT();
  return (
    <Stage
      dur={dur('snow')}
      plate={P.snow}
      zf={(k) => 1.14 - 0.14 * Math.min(1, k / LENS.snow)}
      origin="50% 58%"
      fadeIn={0.8}
      fadeOut={0.8}
      fadeColor="#fbf8f2"
      svg={
        <>
          <Glow id="sn" x={1140} y={490} r={ip(t, [0, 12], [300, 560])} o={0.6} color="#ffe9b0" />
          <Figure id="snf" pose="stand" x={960} y={905} s={0.8} t={t} expr="smile" heart={1} light="right" openArms={ip(t, [1.2, 3.8])} lookUp={0.3} />
          <Snow t={t} />
        </>
      }
      html={
        <>
          <Caption text="CULPA." p={ip(t, [2.6, 3.6])} top={150} size={150} italic={false} color={INK} glow="0 4px 24px rgba(255,255,255,0.7)" />
          <Caption text="Ya no eres lo que hiciste." p={ip(t, [5, 6])} top={355} size={64} color="#3a1418" glow="0 2px 18px rgba(255,255,255,0.8)" />
        </>
      }
    />
  );
};

const Cta: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#fbf8f2', opacity: 1}}>
      <InkCard lines={['Si esto te habló, escribe:', 'Soy libre.']} p={ip(t, [0.4, 2.4])} accent={1} bg="#fbf8f2" />
      <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: FILM_SERIF, fontWeight: 600, fontSize: 30, letterSpacing: '0.5em', color: CRIMSON, opacity: ip(t, [2.4, 3.2]) * 0.85}}>LUMBRE</div>
    </AbsoluteFill>
  );
};

/* ── Sonido ── */
const V = 'film/voz/culpa/fx/';
/** Duraciones medidas de las voces (s), para bajar la música debajo. */
export const CULPA_VOICE_LEN = {inicio: 2.8, mira: 2.1, cansado: 2.4, eres: 2.0, versiculo: 5.6, final: 2.4};
const VL = CULPA_VOICE_LEN;
const VOICES: Cue[] = [
  {src: V + 'inicio.wav', at: 0.25, vol: 1},
  {src: V + 'mira.wav', at: S.mirror2[0] + 2.4, vol: 1},
  {src: V + 'cansado.wav', at: S.chapel1[0] + 5.5, vol: 1},
  {src: V + 'eres.wav', at: S.rain[0] + 4.5, vol: 1},
  {src: V + 'versiculo.wav', at: S.wash[0] + 4.5, vol: 1},
  {src: V + 'final.wav', at: S.snow[0] + 5, vol: 1},
];
const VOICE_LENS = [VL.inicio, VL.mira, VL.cansado, VL.eres, VL.versiculo, VL.final];

const M = 'audio/music/el/';
const MUSIC: Cue[] = [
  {src: M + 'culpa-1-peso.mp3', at: 0, vol: 0.6, len: S.mirror2[0] + 0.8, fadeOut: 1.5},
  {src: M + 'culpa-2-acusador.mp3', at: S.mirror2[0], vol: 0.5, len: S.void[1] - 1.6 - S.mirror2[0], fadeIn: 0.8, fadeOut: 0.6},
  // "lavado" cubre hasta el espejo de la mañana; "libre" entra después para que su final caiga en la tarjeta
  {src: M + 'culpa-3-lavado.mp3', at: S.chapelDark[0], vol: 0.62, len: S.mirror3[0] + 9.5 - S.chapelDark[0], fadeIn: 0.5, fadeOut: 3},
  {src: M + 'culpa-4-libre.mp3', at: S.mirror3[0] + 8.5, vol: 0.5, len: S.cta[1] - S.mirror3[0] - 8.5, fadeIn: 2, fadeOut: 3},
];

const X = 'audio/sfx/gen/';
const SFX: Cue[] = [
  {src: X + 'film-gota-tinta.mp3', at: S.entrance[0] + 0.25, vol: 0.85},
  {src: X + 'film-calle-noche.mp3', at: S.entrance[0], vol: 0.3, len: 7, fadeIn: 0.2, fadeOut: 0.5},
  {src: X + 'film-pasos-rapidos.mp3', at: S.entrance[0] + 3.2, vol: 0.45, len: 2.8, fadeOut: 0.3},
  {src: X + 'film-frotar-tela.mp3', at: S.mirror1[0] + 0.4, vol: 0.5, len: 4, fadeOut: 0.4},
  {src: X + 'film-frotar-tela.mp3', at: S.mirror1[0] + 4.2, vol: 0.4, len: 3.4, fadeOut: 0.6},
  {src: 'audio/sfx/reloj-tictac-largo.mp3', at: S.couch[0], vol: 0.16, len: 7, fadeIn: 0.4, fadeOut: 0.5},
  {src: X + 'bed-lluvia-suave.mp3', at: S.couch[0], vol: 0.22, len: 7, fadeIn: 0.4, fadeOut: 0.5},
  {src: X + 'film-voz-aliento.mp3', at: S.mirror2[0] + 1.0, vol: 0.4},
  {src: X + 'film-iglesia-murmullo.mp3', at: S.chapel1[0], vol: 0.12, len: 12, fadeIn: 0.5, fadeOut: 1},
  {src: X + 'pasos-madera.mp3', at: S.chapel1[0] + 2, vol: 0.35},
  {src: X + 'film-voz-aliento.mp3', at: S.chapel1[0] + 4.2, vol: 0.3},
  {src: X + 'pasos-madera.mp3', at: S.chapel1[0] + 6.6, vol: 0.3},
  {src: X + 'bed-lluvia-suave.mp3', at: S.rain[0], vol: 0.5, len: 10, fadeIn: 0.4, fadeOut: 0.3},
  {src: X + 'film-frotar-tela.mp3', at: S.rain[0] + 1, vol: 0.35, fadeOut: 0.5},
  {src: X + 'latido-profundo.mp3', at: S.rain[0] + 2.5, vol: 0.45},
  {src: X + 'film-gota-tinta.mp3', at: S.rain[0] + 9.4, vol: 0.6},
  {src: X + 'latidos.mp3', at: S.void[0] + 0.5, vol: 0.45},
  {src: X + 'luz-revelacion.mp3', at: S.chapelDark[0] + 1.5, vol: 0.3},
  {src: X + 'reverse-swell-1.mp3', at: S.wash[0] - 1, vol: 0.35},
  {src: X + 'film-luz-crece.mp3', at: S.wash[0] + 1.5, vol: 0.45},
  {src: X + 'film-agua-luz.mp3', at: S.wash[0] + 3, vol: 0.55},
  {src: 'audio/sfx/dawn-birds.mp3', at: S.mirror3[0], vol: 0.3, len: 11, fadeIn: 1.2, fadeOut: 1},
  {src: 'audio/sfx/dawn-birds.mp3', at: S.living[0], vol: 0.2, len: 12, fadeIn: 0.8, fadeOut: 1},
  {src: X + 'pasos-madera.mp3', at: S.living[0] + 0.3, vol: 0.25},
];
const duck = makeDuck(VOICES, VOICE_LENS);

const SCENES: [K, React.FC][] = [
  ['open', Open],
  ['entrance', Entrance],
  ['mirror1', Mirror1],
  ['couch', Couch],
  ['mirror2', Mirror2],
  ['chapel1', Chapel1],
  ['rain', RainScene],
  ['void', Void],
  ['chapelDark', ChapelDark],
  ['kneel', Kneel],
  ['wash', Wash],
  ['mirror3', Mirror3],
  ['living', Living],
  ['snow', SnowScene],
  ['cta', Cta],
];

export const Culpa: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    {SCENES.map(([k, C]) => (
      <Sequence key={k} from={S[k][0] * F} durationInFrames={dur(k) * F}>
        <C />
      </Sequence>
    ))}
    {/* tinta que inunda al pasar del sofá al espejo (empieza la Voz) */}
    <Sequence from={Math.round((S.couch[1] - 0.6) * F)} durationInFrames={Math.round(0.6 * F)}>
      <CouchOut />
    </Sequence>
    <Finish />
    {MUSIC.map((c, i) => (
      <CueAudio key={`m${i}`} c={c} duck duckFn={duck} />
    ))}
    {SFX.map((c, i) => (
      <CueAudio key={`s${i}`} c={c} />
    ))}
    {VOICES.map((c, i) => (
      <CueAudio key={`v${i}`} c={c} />
    ))}
  </AbsoluteFill>
);

const CouchOut: React.FC = () => {
  const t = useT();
  return <InkFlood c={ip(t, [0, 0.6])} x={560} y={700} seed={4} />;
};

/* ════════ CORTE VERTICAL (~56 s) ════════ */
const VSEGS: VSeg[] = [
  {scene: Mirror2, a: 0, len: 6, k: 1.3, pan: [[0, 960], [6, 980]]},
  {scene: Chapel1, a: 3, len: 6, k: 1.3, pan: [[0, 900], [6, 880]]},
  {scene: RainScene, a: 2, len: 6, k: 1.3, pan: [[0, 1060], [6, 1110]]},
  {scene: Void, a: 1.5, len: 6.5, k: 1.25, pan: [[0, 1060], [6.5, 1060]]},
  {scene: ChapelDark, a: 1, len: 5, k: 1.15, pan: [[0, 780], [5, 820]]},
  {scene: Kneel, a: 3, len: 7, k: 1.3, pan: [[0, 900], [7, 920]]},
  {scene: Wash, a: 2, len: 11, k: 1.2, pan: [[0, 920], [11, 940]]},
  {scene: SnowScene, a: 1.5, len: 9, k: 1.3, pan: [[0, 960], [9, 960]]},
];
const VB = VSEGS.reduce<number[]>((acc, _s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + VSEGS[i - 1].len], []);
export const CULPA_VERTICAL_DURATION = Math.round((VB[VB.length - 1] + VSEGS[VSEGS.length - 1].len) * F);

const V_VOICES: Cue[] = [
  {src: V + 'inicio.wav', at: 0.05, vol: 1},
  {src: V + 'mira.wav', at: VB[0] + 3.0, vol: 1},
  {src: V + 'cansado.wav', at: VB[1] + 2.5, vol: 1},
  {src: V + 'eres.wav', at: VB[2] + 2.5, vol: 1},
  {src: V + 'versiculo.wav', at: VB[6] + 2.5, vol: 1},
  {src: V + 'final.wav', at: VB[7] + 3.5, vol: 1},
];
const V_MUSIC: Cue[] = [
  {src: M + 'culpa-2-acusador.mp3', at: 0, skip: 2, vol: 0.5, len: VB[3] + 5.4, fadeOut: 1},
  {src: M + 'culpa-3-lavado.mp3', at: VB[4], skip: 30 - (VB[6] + 6 - VB[4]), vol: 0.62, len: VB[7] - VB[4] + 0.6, fadeIn: 0.4, fadeOut: 2},
  {src: M + 'culpa-4-libre.mp3', at: VB[7] - 0.8, skip: 6, vol: 0.5, len: 9.8, fadeIn: 1.5, fadeOut: 1.2},
];
const V_SFX: Cue[] = [
  {src: X + 'film-gota-tinta.mp3', at: 0.2, vol: 0.6},
  {src: X + 'film-voz-aliento.mp3', at: 1.2, vol: 0.4},
  {src: X + 'pasos-madera.mp3', at: VB[1] + 0.3, vol: 0.3},
  {src: X + 'bed-lluvia-suave.mp3', at: VB[2], vol: 0.5, len: 6, fadeIn: 0.3, fadeOut: 0.2},
  {src: X + 'latido-profundo.mp3', at: VB[2] + 0.5, vol: 0.45},
  {src: X + 'latidos.mp3', at: VB[3] + 0.3, vol: 0.45, fadeOut: 1},
  {src: X + 'luz-revelacion.mp3', at: VB[4] + 0.3, vol: 0.3},
  {src: X + 'reverse-swell-1.mp3', at: VB[6] - 1, vol: 0.35},
  {src: X + 'film-agua-luz.mp3', at: VB[6] + 1, vol: 0.55},
];
const vDuck = makeDuck(V_VOICES, VOICE_LENS);

export const CulpaVertical: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <VerticalCtx.Provider value>
      {VSEGS.map((seg, i) => (
        <Sequence key={i} from={Math.round(VB[i] * F)} durationInFrames={Math.round(seg.len * F)}>
          <VSegView seg={seg} />
        </Sequence>
      ))}
    </VerticalCtx.Provider>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <defs>
        <linearGradient id="cv-fadeT" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={INK} />
          <stop offset="1" stopColor={INK} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cv-fadeB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={INK} stopOpacity="0" />
          <stop offset="1" stopColor={INK} />
        </linearGradient>
      </defs>
      <rect x="0" y={V_TOP - 2} width="1080" height="70" fill="url(#cv-fadeT)" />
      <rect x="0" y={V_TOP + 1080 * 1.15 - 150} width="1080" height="420" fill="url(#cv-fadeB)" />
    </svg>
    <VText text="Lo que hice no se puede borrar." from={-0.5} to={2.8} top={330} size={74} />
    <VText text="Mira lo que hiciste." from={VB[0] + 3.1} to={VB[1]} top={330} paper red paperBg="#c9bda7" tremble />
    <VText text="Dios está cansado de ti." from={VB[1] + 2.6} to={VB[2]} top={330} paper red paperBg="#c9bda7" tremble />
    <VText text="Eso es lo que eres." from={VB[2] + 2.6} to={VB[3]} top={330} paper red paperBg="#c9bda7" tremble />
    <VText text="La culpa no se lava sola." from={VB[3] + 0.9} to={VB[3] + 6.3} top={240} color={INK} glow="0 0 1px rgba(20,13,16,0.5)" />
    <VText text="Pero la Luz no vino a acusarlo." from={VB[5] + 0.2} to={VB[6]} top={330} paper size={62} />
    <VText text="Si vuestros pecados fueren como la grana, como la nieve serán emblanquecidos." sub="ISAÍAS 1:18" from={VB[6] + 3} to={VB[7] - 0.3} top={260} size={66} color="#fff8ea" glow="0 2px 10px rgba(45,10,16,0.85), 0 0 28px rgba(45,10,16,0.55)" />
    <VText text="CULPA." from={VB[7] + 1.1} to={VB[7] + 9} top={330} size={160} italic={false} color={INK} glow="0 4px 24px rgba(255,255,255,0.7)" />
    <VText text="Ya no eres lo que hiciste." from={VB[7] + 3.5} to={VB[7] + 9} top={530} size={66} color="#3a1418" glow="0 2px 18px rgba(255,255,255,0.8)" />
    <VText text="Si esto te habló, escribe: Soy libre." from={VB[7] + 5.8} to={VB[7] + 9} top={650} size={50} color={INK} glow="0 2px 14px rgba(255,255,255,0.9)" />
    {V_MUSIC.map((c, i) => (
      <CueAudio key={`vm${i}`} c={c} duck duckFn={vDuck} />
    ))}
    {V_SFX.map((c, i) => (
      <CueAudio key={`vs${i}`} c={c} />
    ))}
    {V_VOICES.map((c, i) => (
      <CueAudio key={`vv${i}`} c={c} />
    ))}
  </AbsoluteFill>
);
