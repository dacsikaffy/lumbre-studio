/**
 * CARAS para el elenco de cristal (dic. 2026, a partir de las referencias 3D del usuario).
 *
 * Lo que vimos a 30 fps en las referencias y copiamos aquí:
 *   · las CEJAS cargan la emoción (trazos gruesos, inclinación V = enfado, inclinación ^ = pena)
 *   · los PÁRPADOS a media asta dan la cara "de póker"/sobrada; los ojos felices son arcos ^ ^
 *   · la boca es mínima: línea, "u", "O", rejilla de dientes (mueca o sonrisa enorme)
 *   · la expresión cambia cada 0.3–0.6 s, con parpadeos entre medias; la cara nunca se deforma
 *   · efectos de emoción: color que SUBE desde la barbilla (aquí, la luz interior), vapor, sudor, brillo, lágrima
 *
 * Coordenadas: unidad = cabeza de radio ~37 (PersonRig de frente). Origen en el centro de la cabeza.
 * La cara se dibuja en "tinta" (oscura, como las referencias) sobre una placa esmerilada que añade el rig,
 * con un halo fino del color neón del personaje para que siga siendo "de cristal".
 */
import React from 'react';
import {random} from 'remotion';
import {clamp01, lerp} from '../utils/animation';

export type FaceExpr =
  | 'neutral'
  | 'smile'
  | 'joy'
  | 'laugh'
  | 'smug'
  | 'doubt'
  | 'sad'
  | 'cry'
  | 'angry'
  | 'furious'
  | 'shock'
  | 'worried'
  | 'peace'
  | 'pray'
  | 'determined'
  | 'love';

/** Parámetros numéricos de una expresión (se mezclan linealmente entre expresiones). */
export interface FaceParams {
  /** Altura de las cejas (negativo = suben). */
  browY: number;
  /** Inclinación de las cejas en grados: + = extremo interior abajo (enfado), − = interior arriba (pena). */
  browTilt: number;
  /** Ceja izquierda (lado −x) sube esta cantidad extra (duda/sobrado). */
  browAsym: number;
  /** Grosor de ceja. */
  browW: number;
  /** 0..1 párpado superior cerrado. */
  lidTop: number;
  /** 0..1 mejilla que sube y cierra el ojo por abajo (sonrisa sincera). */
  lidBottom: number;
  /** 0..1 ojos convertidos en arcos ^ (risa, paz). */
  eyeHappy: number;
  /** 1 = pupila normal; <1 encoge (susto). */
  pupil: number;
  /** Ancho de boca (unidades). */
  mouthW: number;
  /** Curvatura: + sonrisa, − tristeza. */
  mouthCurve: number;
  /** 0..1 abertura de la boca. */
  mouthOpen: number;
  /** 0..1 dientes (rejilla). */
  teeth: number;
  /** Inclinación lateral de la boca (sonrisa de lado). */
  mouthTilt: number;
  /** 0..1 rubor. */
  blush: number;
}

const P = (p: Partial<FaceParams>): FaceParams => ({
  browY: 0,
  browTilt: 0,
  browAsym: 0,
  browW: 4.6,
  lidTop: 0.12,
  lidBottom: 0,
  eyeHappy: 0,
  pupil: 1,
  mouthW: 15,
  mouthCurve: 0,
  mouthOpen: 0,
  teeth: 0,
  mouthTilt: 0,
  blush: 0,
  ...p,
});

export const FACE_PRESETS: Record<FaceExpr, FaceParams> = {
  neutral: P({}),
  smile: P({mouthCurve: 5, mouthW: 17, lidBottom: 0.2, browY: -1}),
  joy: P({eyeHappy: 1, mouthCurve: 8, mouthW: 20, mouthOpen: 0.45, browY: -3, blush: 0.6}),
  laugh: P({eyeHappy: 1, mouthCurve: 9, mouthW: 22, mouthOpen: 0.9, teeth: 0.6, browY: -4, blush: 0.8}),
  smug: P({lidTop: 0.5, browAsym: 5, browTilt: 6, mouthCurve: 3, mouthTilt: 4, mouthW: 13}),
  doubt: P({lidTop: 0.32, browAsym: 7, browTilt: 3, mouthCurve: -1, mouthTilt: -3, mouthW: 11}),
  sad: P({browTilt: -16, browY: -1, lidTop: 0.38, mouthCurve: -4, mouthW: 12}),
  cry: P({browTilt: -20, browY: -2, lidTop: 0.5, mouthCurve: -6, mouthW: 14, mouthOpen: 0.3}),
  angry: P({browTilt: 20, browY: 2, browW: 5.4, lidTop: 0.3, mouthCurve: -3, mouthW: 14}),
  furious: P({browTilt: 26, browY: 3, browW: 5.8, lidTop: 0.28, mouthW: 20, mouthOpen: 0.85, teeth: 1, mouthCurve: -2}),
  shock: P({browY: -8, browTilt: -4, lidTop: 0, pupil: 0.55, mouthW: 9, mouthOpen: 1, mouthCurve: 0}),
  worried: P({browTilt: -14, browY: -4, lidTop: 0.1, pupil: 0.8, mouthCurve: -2, mouthTilt: 2, mouthW: 12, mouthOpen: 0.12}),
  peace: P({eyeHappy: 0.85, mouthCurve: 4, mouthW: 14, browY: -1, browTilt: -4, blush: 0.25}),
  pray: P({lidTop: 1, mouthCurve: 1, mouthW: 11, browTilt: -6}),
  determined: P({browTilt: 12, browY: 1, lidTop: 0.22, mouthCurve: 1, mouthW: 13}),
  love: P({eyeHappy: 0.6, lidBottom: 0.3, mouthCurve: 7, mouthW: 16, mouthOpen: 0.2, blush: 1, browY: -3, browTilt: -5}),
};

export const blendFace = (a: FaceParams, b: FaceParams, t: number): FaceParams => {
  const out = {} as FaceParams;
  for (const k of Object.keys(a) as (keyof FaceParams)[]) out[k] = lerp(a[k], b[k], t);
  return out;
};

/** Cambio de expresión en el tiempo: `at` en segundos (del componente que la use). */
export interface FaceKey {
  at: number;
  expr: FaceExpr;
}

/** Duración de la transición entre expresiones (s). Las referencias cambian en 4–8 frames a 30 fps. */
const EXPR_BLEND = 0.13;
const easeOutBack = (x: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** Parámetros en el segundo `t` + cuánto hace del último cambio (para parpadear al cambiar). */
export const faceAt = (keys: FaceKey[] | FaceExpr, t: number): {params: FaceParams; sinceChange: number} => {
  if (typeof keys === 'string') return {params: FACE_PRESETS[keys], sinceChange: 99};
  if (!keys.length) return {params: FACE_PRESETS.neutral, sinceChange: 99};
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].at <= t) i++;
  const cur = keys[i];
  if (t < cur.at || i === 0) return {params: FACE_PRESETS[cur.expr], sinceChange: t - cur.at};
  const prev = keys[i - 1];
  const k = clamp01((t - cur.at) / EXPR_BLEND);
  // las cejas pasan un poco de largo y vuelven (vida), el resto entra suave
  const a = FACE_PRESETS[prev.expr];
  const b = FACE_PRESETS[cur.expr];
  const m = blendFace(a, b, k * k * (3 - 2 * k));
  const kb = easeOutBack(k);
  m.browY = lerp(a.browY, b.browY, kb);
  m.browTilt = lerp(a.browTilt, b.browTilt, kb);
  return {params: m, sinceChange: t - cur.at};
};

/** Parpadeo automático (0..1) con intervalos pseudoaleatorios estables por `seed`, + uno al cambiar de expresión. */
export const autoBlink = (t: number, seed: string, sinceChange = 99): number => {
  const bl = (x: number, dur: number) => (x >= 0 && x < dur ? Math.sin((x / dur) * Math.PI) : 0);
  let v = bl(sinceChange - 0.02, 0.16);
  // ventanas de ~3 s: un parpadeo en un punto aleatorio de cada ventana (a veces doble)
  const W = 3.1;
  const w = Math.floor(t / W);
  for (const ww of [w - 1, w]) {
    const at = ww * W + 0.4 + random(`${seed}-b${ww}`) * (W - 0.8);
    v = Math.max(v, bl(t - at, 0.15));
    if (random(`${seed}-d${ww}`) > 0.75) v = Math.max(v, bl(t - at - 0.24, 0.13));
  }
  return clamp01(v);
};

/** Pequeños movimientos de ojos (sacadas) cada ~1.4 s, estables por `seed`. Devuelve [x, y] en -1..1. */
export const autoGaze = (t: number, seed: string): [number, number] => {
  const W = 1.4;
  const w = Math.floor(t / W);
  const g = (ww: number): [number, number] => [(random(`${seed}-gx${ww}`) - 0.5) * 0.9, (random(`${seed}-gy${ww}`) - 0.5) * 0.5];
  const a = g(w - 1);
  const b = g(w);
  const k = clamp01((t - w * W) / 0.08);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
};

/** Boca "hablando" sin audio: abre/cierra a ~6–8 Hz con variación. `talk` 0..1 = intensidad. */
export const talkOpen = (t: number, talk: number, seed = 'talk'): number => {
  if (talk <= 0.001) return 0;
  const syl = Math.floor(t * 7.2);
  const amp = 0.35 + 0.65 * random(`${seed}-s${syl}`);
  const ph = (t * 7.2) % 1;
  const gap = random(`${seed}-g${Math.floor(t * 2.2)}`) < 0.18 ? 0 : 1; // pausas cortas entre frases
  return talk * gap * amp * Math.sin(ph * Math.PI);
};

export type FaceView = 'front' | 'threeQuarter';

export interface FaceProps {
  params: FaceParams;
  /** 0..1 parpadeo. */
  blink?: number;
  /** Mirada -1..1. */
  gaze?: [number, number];
  /** Abertura extra de boca (hablar), 0..1. */
  talk?: number;
  view?: FaceView;
  /** Color de la tinta (rasgos). */
  ink?: string;
  /** Halo fino alrededor de los rasgos (color neón del personaje). */
  halo?: string;
  /** Color del rubor. */
  blushColor?: string;
  /** Prefijo único para los clipPath (varios personajes en la misma escena). */
  uid?: string;
}

/**
 * Dibuja la cara con origen en el centro de la cabeza. `threeQuarter` gira la cara hacia +x (capucha del elenco bíblico).
 */
export const Face: React.FC<FaceProps> = ({params: p, blink = 0, gaze = [0, 0], talk = 0, view = 'front', ink = '#14121C', halo, blushColor = '#FF7A9C', uid = 'face'}) => {
  const tq = view === 'threeQuarter';
  const EX = 14; // separación de ojos
  const EY = 3;
  const lid = clamp01(Math.max(p.lidTop, blink));
  const happy = clamp01(p.eyeHappy) * (1 - blink * 0.0);
  const open = clamp01(p.mouthOpen + talk * (1 - p.mouthOpen) * 0.8);
  const gx = gaze[0] * 2.6;
  const gy = gaze[1] * 2;
  const sides = tq ? [{s: -1, x: -9, sx: 0.72}, {s: 1, x: 13, sx: 1}] : [{s: -1, x: -EX, sx: 1}, {s: 1, x: EX, sx: 1}];
  const mouthX = tq ? 5 : 0;
  const mouthScale = tq ? 0.85 : 1;

  const eye = (cx: number, sx: number, key: string) => {
    const rx = 4.6 * sx;
    const ry = 5.6;
    if (happy > 0.5) {
      // arco ^ (ojo cerrado de felicidad)
      const h = 3.6 * happy;
      return <path key={key} d={`M ${cx - 5 * sx} ${EY + 1.5} Q ${cx} ${EY - h * 1.6} ${cx + 5 * sx} ${EY + 1.5}`} stroke={ink} strokeWidth={2.8} fill="none" strokeLinecap="round" />;
    }
    const top = EY - ry + 2 * ry * lid; // borde del párpado superior
    const bot = EY + ry - 2 * ry * clamp01(p.lidBottom) * 0.6;
    if (bot - top < 1.4) {
      return <path key={key} d={`M ${cx - rx} ${(top + bot) / 2} L ${cx + rx} ${(top + bot) / 2}`} stroke={ink} strokeWidth={2.6} strokeLinecap="round" />;
    }
    const clipId = `${uid}-${key}-clip`;
    return (
      <g key={key}>
        <defs>
          <clipPath id={clipId}>
            <rect x={cx - rx - 2} y={top} width={rx * 2 + 4} height={Math.max(0, bot - top)} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <ellipse cx={cx} cy={EY} rx={rx} ry={ry} fill="#F7F4EE" />
          <ellipse cx={cx + gx * sx} cy={EY + gy} rx={3.1 * p.pupil * sx} ry={3.6 * p.pupil} fill={ink} />
          <circle cx={cx + gx * sx + 1.1} cy={EY + gy - 1.3} r={0.9 * p.pupil} fill="#FFFFFF" />
        </g>
        {lid > 0.05 && <path d={`M ${cx - rx - 0.6} ${top} L ${cx + rx + 0.6} ${top}`} stroke={ink} strokeWidth={2.2} strokeLinecap="round" />}
        <ellipse cx={cx} cy={EY} rx={rx} ry={ry} fill="none" stroke={ink} strokeWidth={1.3} clipPath={`url(#${clipId})`} opacity={0.6} />
      </g>
    );
  };

  const brow = (cx: number, s: number, sx: number, key: string) => {
    const y = EY - 10 + p.browY - (s < 0 ? p.browAsym : 0);
    const len = 6.2 * sx;
    const a = ((p.browTilt * Math.PI) / 180) * -s; // interior = hacia el centro
    const dx = Math.cos(a) * len;
    const dy = Math.sin(a) * len;
    return <path key={key} d={`M ${cx - dx} ${y - dy} Q ${cx} ${y - 1.4} ${cx + dx} ${y + dy}`} stroke={ink} strokeWidth={p.browW} fill="none" strokeLinecap="round" />;
  };

  // ── Boca ──
  const mw = (p.mouthW / 2) * mouthScale;
  const my = 19;
  const tilt = p.mouthTilt;
  const L = {x: mouthX - mw, y: my - p.mouthCurve * 0.35 + tilt * 0.5};
  const R = {x: mouthX + mw, y: my - p.mouthCurve * 0.35 - tilt * 0.5};
  const ctrlY = my + p.mouthCurve * 0.9;
  let mouth: React.ReactNode;
  if (open < 0.08) {
    mouth = <path d={`M ${L.x} ${L.y} Q ${mouthX} ${ctrlY} ${R.x} ${R.y}`} stroke={ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  } else {
    const h = 2 + open * 11;
    const upper = `M ${L.x} ${L.y} Q ${mouthX} ${ctrlY - h * 0.35 - (p.mouthCurve > 2 ? 2 : 0)} ${R.x} ${R.y}`;
    const lower = `Q ${mouthX} ${ctrlY + h} ${L.x} ${L.y} Z`;
    const d = `${upper} ${lower}`;
    const clip = `${uid}-mouth-${Math.round(mw * 10)}-${Math.round(h * 10)}-${Math.round(tilt * 10)}`;
    mouth = (
      <g>
        <defs>
          <clipPath id={clip}>
            <path d={d} />
          </clipPath>
        </defs>
        <path d={d} fill="#3A1420" />
        {p.teeth > 0.4 ? (
          <g clipPath={`url(#${clip})`}>
            <rect x={L.x - 2} y={Math.min(L.y, R.y) - 10} width={mw * 2 + 4} height={30} fill="#FBF8F1" />
            {[-0.5, 0, 0.5].map((k) => (
              <line key={k} x1={mouthX + k * mw} y1={my - 10} x2={mouthX + k * mw} y2={my + 14} stroke={ink} strokeWidth={1.1} opacity={0.8} />
            ))}
            <line x1={L.x} y1={(L.y + ctrlY) / 2 + h * 0.25} x2={R.x} y2={(R.y + ctrlY) / 2 + h * 0.25} stroke={ink} strokeWidth={1.1} opacity={0.8} />
          </g>
        ) : (
          <ellipse cx={mouthX} cy={ctrlY + h * 0.55} rx={mw * 0.45} ry={h * 0.28} fill="#E46B7E" clipPath={`url(#${clip})`} opacity={0.9} />
        )}
        <path d={d} fill="none" stroke={ink} strokeWidth={2.3} strokeLinejoin="round" />
      </g>
    );
  }

  const features = (
    <g>
      {sides.map((e) => brow(e.x, e.s, e.sx, `brow${e.s}`))}
      {sides.map((e) => eye(e.x, e.sx, `eye${e.s}`))}
      {mouth}
    </g>
  );

  return (
    <g>
      {p.blush > 0.02 && (
        <g opacity={0.55 * clamp01(p.blush)}>
          {sides.map((e) => (
            <ellipse key={e.s} cx={e.x + e.s * 3} cy={EY + 10} rx={5.5 * e.sx} ry={3} fill={blushColor} />
          ))}
        </g>
      )}
      {/* halo neón fino (el cristal sigue presente en la cara) */}
      {halo && (
        <g opacity={0.55} style={{filter: `drop-shadow(0 0 2px ${halo})`}}>
          {features}
        </g>
      )}
      {features}
    </g>
  );
};

/* ───────────── Efectos de emoción alrededor de la cabeza ───────────── */

export type EmotionFxKind = 'steam' | 'sweat' | 'sparkle' | 'tear' | 'shock' | 'hearts';

/**
 * Efectos con origen en el centro de la cabeza (radio ~37). `t` = segundos desde que empezó el efecto
 * (entran con un pop y se repiten mientras dure).
 */
export const EmotionFx: React.FC<{kind: EmotionFxKind; t: number; amount?: number; color?: string; side?: 1 | -1}> = ({kind, t, amount = 1, color, side = 1}) => {
  if (t < 0 || amount <= 0.01) return null;
  const pop = clamp01(t / 0.12);
  if (kind === 'steam') {
    // nubecitas que salen a ambos lados de la cabeza, a ráfagas (como en la referencia A, 0:18)
    const puffs = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.8 + i / 3) % 1;
        const x = s * (44 + ph * 26);
        const y = -18 - ph * 22 + i * 6;
        const r = (5 + ph * 9) * amount;
        puffs.push(
          <g key={`${s}-${i}`} opacity={(1 - ph) * pop}>
            <circle cx={x} cy={y} r={r} fill="#FFFFFF" />
            <circle cx={x + s * r * 0.7} cy={y + r * 0.3} r={r * 0.7} fill="#FFFFFF" />
            <circle cx={x - s * r * 0.5} cy={y + r * 0.5} r={r * 0.6} fill="#E9EEF5" />
          </g>,
        );
      }
    }
    return <g>{puffs}</g>;
  }
  if (kind === 'sweat') {
    const slide = (t * 0.6) % 1;
    const x = side * 30;
    const y = -24 + slide * 22;
    return (
      <g opacity={pop * amount * (slide > 0.85 ? (1 - slide) / 0.15 : 1)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * pop})`}>
        <path d="M 0 -9 C 4 -3 7 2 7 5 A 7 7 0 0 1 -7 5 C -7 2 -4 -3 0 -9 Z" fill="#9AD8FF" stroke="#2C6E9E" strokeWidth={1.4} />
        <ellipse cx={-2.2} cy={3} rx={1.6} ry={2.4} fill="#FFFFFF" opacity={0.8} />
      </g>
    );
  }
  if (kind === 'tear') {
    const fall = (t * 0.7) % 1;
    return (
      <g opacity={amount}>
        <path d={`M ${side * 13} 10 Q ${side * 15} ${12 + fall * 26} ${side * 14} ${12 + fall * 30}`} stroke="#9AD8FF" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.9} />
        <circle cx={side * 14} cy={13 + fall * 30} r={2.6} fill="#BFE6FF" />
      </g>
    );
  }
  if (kind === 'sparkle' || kind === 'hearts') {
    const c = color ?? (kind === 'hearts' ? '#FF6B8E' : '#FFE38A');
    const items = [0, 1, 2, 3].map((i) => {
      const ph = (t * 0.9 + i * 0.27) % 1;
      const a = -Math.PI / 2 + (i - 1.5) * 0.75;
      const rr = 52 + ph * 28;
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr - 6;
      const s = Math.sin(ph * Math.PI) * amount * pop;
      return kind === 'hearts' ? (
        <path key={i} transform={`translate(${x} ${y}) scale(${s * 0.8})`} d="M 0 4 C -8 -2 -6 -9 0 -5 C 6 -9 8 -2 0 4 Z" fill={c} />
      ) : (
        <path key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${t * 90})`} d="M 0 -8 L 2 -2 L 8 0 L 2 2 L 0 8 L -2 2 L -8 0 L -2 -2 Z" fill={c} />
      );
    });
    return <g style={{filter: `drop-shadow(0 0 4px ${c})`}}>{items}</g>;
  }
  // shock: rayitas que salen de la cabeza
  const k = clamp01(t / 0.25);
  const fade = t < 0.6 ? 1 : clamp01(1 - (t - 0.6) / 0.3);
  return (
    <g opacity={fade * amount} stroke={color ?? '#FFFFFF'} strokeWidth={3} strokeLinecap="round">
      {[-60, -35, -10, 10, 35, 60].map((deg) => {
        const a = ((deg - 90) * Math.PI) / 180;
        const r0 = 52 + k * 8;
        const r1 = r0 + 10 + k * 8;
        return <line key={deg} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} />;
      })}
    </g>
  );
};

/* ───────────── Cara montada en un rig ───────────── */

/** Lo que se escribe en el personaje (`face: {...}`) — tiempos en segundos de la composición. */
export interface RigFaceSpec {
  /** Expresión fija o lista de cambios `[{at: 1.2, expr: 'smile'}, …]`. */
  expr?: FaceExpr | FaceKey[];
  /** Mirada fija [-1..1, -1..1] o 'auto' (sacadas pequeñas). Por defecto 'auto'. */
  gaze?: [number, number] | 'auto';
  /** 0..1 hablar (boca animada sin audio). */
  talk?: number;
  /** 0..1 mouth opening from the real voice (lip sync). Where a face style supports it, it replaces the synthesised syllables of `talk`. */
  mouth?: number;
  /** Parpadeo automático (por defecto sí). */
  blink?: boolean;
  /** Color que SUBE dentro de la cabeza desde la barbilla (la luz interior teñida por la emoción). */
  fill?: {color: string; amount: number};
  /** Efectos alrededor de la cabeza; `at` = segundo de inicio, `until` = fin. */
  fx?: {kind: EmotionFxKind; at?: number; until?: number; amount?: number; color?: string; side?: 1 | -1}[];
  /** Tinta de los rasgos (por defecto casi negra, como las referencias). */
  ink?: string;
}

/**
 * Cara + relleno de emoción + efectos, dibujados dentro del grupo de la cabeza del rig.
 * `head` = contorno de la cabeza (para recortar el relleno), centro (cx, cy) y radio `r` (la cara se escala a r/37).
 * `seed` debe ser estable por personaje (rol, vestuario…), NUNCA la posición en pantalla: si cambia de un frame a
 * otro, la mirada y el parpadeo se re-sortean y los ojos tiemblan cuando la cámara o el personaje se mueven.
 */
export const RigFace: React.FC<{
  spec: RigFaceSpec;
  t: number;
  seed: string;
  uid: string;
  headPath: string;
  cx: number;
  cy: number;
  r: number;
  top: number;
  bottom: number;
  view?: FaceView;
  halo?: string;
}> = ({spec, t, seed, uid, headPath, cx, cy, r, top, bottom, view = 'front', halo}) => {
  const {params, sinceChange} = faceAt(spec.expr ?? 'neutral', t);
  const blink = spec.blink === false ? 0 : autoBlink(t, seed, sinceChange);
  const gaze = !spec.gaze || spec.gaze === 'auto' ? autoGaze(t, seed) : spec.gaze;
  const talk = talkOpen(t, spec.talk ?? 0, seed);
  const k = r / 37;
  const fill = spec.fill && spec.fill.amount > 0.005 ? spec.fill : null;
  const fillTop = fill ? bottom - (bottom - top) * clamp01(fill.amount) : bottom;
  return (
    <g>
      {fill && (
        <g>
          <defs>
            <clipPath id={`${uid}-fillclip`}>
              <path d={headPath} />
            </clipPath>
            <linearGradient id={`${uid}-fillgrad`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
              <stop offset="8%" stopColor={fill.color} stopOpacity={0.95} />
              <stop offset="100%" stopColor={fill.color} stopOpacity={0.8} />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${uid}-fillclip)`}>
            {/* superficie con una ola suave: se lee como líquido de luz que sube */}
            <path
              d={`M ${cx - r * 2} ${fillTop + Math.sin(t * 6) * 1.5} Q ${cx - r} ${fillTop - 3 + Math.sin(t * 6 + 1) * 2} ${cx} ${fillTop} T ${cx + r * 2} ${fillTop} L ${cx + r * 2} ${bottom + 20} L ${cx - r * 2} ${bottom + 20} Z`}
              fill={`url(#${uid}-fillgrad)`}
            />
          </g>
        </g>
      )}
      <g transform={`translate(${cx} ${cy}) scale(${k})`}>
        <Face params={params} blink={blink} gaze={gaze} talk={talk} view={view} ink={spec.ink} halo={halo} uid={uid} />
        {(spec.fx ?? []).map((fx, i) => {
          if (fx.until !== undefined && t > fx.until + 0.3) return null;
          const fade = fx.until !== undefined ? clamp01(1 - (t - fx.until) / 0.3) : 1;
          return <EmotionFx key={i} kind={fx.kind} t={t - (fx.at ?? 0)} amount={(fx.amount ?? 1) * fade} color={fx.color} side={fx.side} />;
        })}
      </g>
    </g>
  );
};
