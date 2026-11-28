/**
 * KIT DE CORTOMETRAJE (papel cortado): personaje, la Voz, vela, lluvia, contador, tarjetas y foco.
 * Todo en coordenadas locales: el personaje tiene los PIES en (0, 0) y mide ~420 de alto de pie;
 * quien lo usa lo coloca con `x`, `y` (posición de los pies en el plató) y `s` (escala).
 *
 * Acabado de papel (probado sobre el plató de Flow): grosor (copia oscura desplazada), fibra sutil,
 * sombra de capa suave, sombra de contacto, luz direccional del plató y brillo dorado del corazón.
 */
import React from 'react';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['500', '600'], subsets: ['latin'], ital: ['1']} as never);
export const FILM_SERIF = SERIF;

export const PAL = {skin: '#f1e3c3', shirt: '#6584a3', shirtFold: '#4f6b88', pants: '#3d4f66', shoes: '#3b2e26', ink: '#2b2119', tear: '#b8d3ec'};

export type Pose = 'sitBed' | 'stand' | 'walk' | 'floorHug' | 'kneel';
export type Expr = 'sad' | 'cry' | 'neutral' | 'smile' | 'peace';

export type FigureProps = {
  id: string;
  pose: Pose;
  x: number;
  y: number;
  s?: number;
  expr?: Expr;
  /** segundos (respiración, ciclo de andar, parpadeo). */
  t: number;
  /** 0..1: progreso de la lágrima. */
  tear?: number;
  /** 0..1: brillo del corazón (la luz dentro). */
  heart?: number;
  /** de dónde viene la luz del plató. */
  light?: 'left' | 'right';
  /** sostiene el móvil (solo sitBed / stand): su luz azul le ilumina la cara. */
  phone?: boolean;
  /** inclinación extra de la cabeza (grados, + = hacia abajo/derecha). */
  headTilt?: number;
  /** mira hacia arriba (sube la cabeza y los ojos). */
  lookUp?: number;
  /** andar: hacia dónde camina. */
  facing?: 'right' | 'left';
  /** color de camiseta (otro personaje). */
  shirt?: string;
  /** de espaldas: sin cara. */
  back?: boolean;
  /** sitBed/stand: 0..1, la mano izquierda (lado −x) sube del regazo al hombro de alguien a `reachX` (local). */
  reach?: number;
  reachX?: number;
  /** 0..1: mancha de tinta en el pecho (la culpa). Crece dentro del torso. */
  stain?: number;
  /** 0..1: la tinta se escurre hacia abajo y se deshace en chispas de oro. */
  wash?: number;
  /** chaqueta oscura cerrada que tapa la mancha (asoman hilos por el cuello). */
  jacket?: boolean;
  /** sitBed/stand: la mano derecha frota el pecho. */
  rub?: boolean;
  /** stand/sitBed: gira la cabeza de perfil hacia un lado (mirar algo). */
  faceSide?: 'right' | 'left';
  /** stand/sitBed: 0..1 brazos abiertos hacia arriba. kneel: 0 = brazos cruzados (esconderse) → 1 = abiertos. */
  openArms?: number;
};

const JACKET = '#2b3340';
const INK = '#11151d';
const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('');
};
const smooth = (x: number) => {
  const v = Math.max(0, Math.min(1, x));
  return v * v * (3 - 2 * v);
};

/** Mancha de tinta recortada al torso `clipD`, centrada en (cx, cy). */
const Stain: React.FC<{id: string; clipD: string; cx: number; cy: number; amount: number; wash: number}> = ({id, clipD, cx, cy, amount, wash}) => {
  if (amount <= 0.001) return null;
  // mancha orgánica: borde ondulado irregular; a 0.9 todavía deja ver el azul en los bordes del torso
  const R = 10 + amount * 66;
  const dy = wash * 150;
  const o = Math.pow(1 - Math.min(1, wash), 1.6);
  const N = 28;
  const pts = Array.from({length: N}, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const k = 1 + 0.2 * Math.sin(a * 3 + 0.7) + 0.13 * Math.sin(a * 7 + 2.1) + 0.08 * Math.sin(a * 11 + 0.3);
    return {x: cx + Math.cos(a) * R * k * 0.9, y: cy + Math.sin(a) * R * k * 1.15};
  });
  const mid = (i: number) => ({x: (pts[i].x + pts[(i + 1) % N].x) / 2, y: (pts[i].y + pts[(i + 1) % N].y) / 2});
  let d = `M${mid(N - 1).x.toFixed(1)} ${mid(N - 1).y.toFixed(1)}`;
  for (let i = 0; i < N; i++) d += ` Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mid(i).x.toFixed(1)} ${mid(i).y.toFixed(1)}`;
  const nDrips = Math.round(1 + amount * 4);
  const drips = [-0.5, 0.35, -0.1, 0.62, 0.12].slice(0, nDrips).map((f, i) => ({x: cx + f * R * 0.9, len: (14 + amount * (50 + i * 16)) * (1 + wash * 2.5), w: 7 + amount * 6 - i * 0.8}));
  const splat = [0, 1, 2, 3].map((i) => {
    const a = i * 1.7 + 0.5;
    return {x: cx + Math.cos(a) * R * 1.3, y: cy + Math.sin(a) * R * 1.4, r: 3 + amount * 5 - i * 0.6};
  });
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={clipD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`} opacity={o} transform={`translate(0 ${dy})`}>
        <path d={d} fill={INK} />
        {splat.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={Math.max(1, s.r)} fill={INK} opacity={Math.min(1, amount * 3)} />
        ))}
        {drips.map((dr, i) => (
          <rect key={i} x={dr.x - dr.w / 2} y={cy} width={dr.w} height={R * 0.9 + dr.len} rx={dr.w / 2} fill={INK} />
        ))}
        <path d={d} fill="#2a3242" opacity="0.35" transform={`translate(${-R * 0.15} ${-R * 0.25}) translate(${cx} ${cy}) scale(0.6) translate(${-cx} ${-cy})`} />
      </g>
    </g>
  );
};

/* ── Cara ── */

const FaceFront: React.FC<{expr: Expr; blink: number; tear: number; lookUp: number}> = ({expr, blink, tear, lookUp}) => {
  const ey = -4 - lookUp * 10;
  const sadBrows = expr === 'sad' || expr === 'cry';
  return (
    <g>
      {sadBrows ? (
        <path d="M-44 -30 Q-28 -42 -12 -34 M44 -30 Q28 -42 12 -34" stroke={PAL.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
      ) : expr === 'smile' || expr === 'peace' ? (
        <path d="M-44 -36 Q-28 -44 -12 -38 M44 -36 Q28 -44 12 -38" stroke={PAL.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M-44 -34 L-14 -36 M44 -34 L14 -36" stroke={PAL.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
      )}
      {expr === 'peace' ? <path d={`M-38 ${ey} Q-28 ${ey + 8} -18 ${ey} M18 ${ey} Q28 ${ey + 8} 38 ${ey}`} stroke={PAL.ink} strokeWidth="5" fill="none" strokeLinecap="round" /> : null}
      <g transform={`translate(0 ${ey}) scale(1 ${expr === 'peace' ? 0 : 1 - blink * 0.9})`}>
        <ellipse cx="-28" cy="0" rx="8" ry="9" fill={PAL.ink} />
        <ellipse cx="28" cy="0" rx="8" ry="9" fill={PAL.ink} />
        <circle cx="-25" cy="-3" r="2.4" fill="#fbf4e6" />
        <circle cx="31" cy="-3" r="2.4" fill="#fbf4e6" />
      </g>
      {sadBrows ? <path d={`M-42 ${ey - 8} Q-28 ${ey - 16} -14 ${ey - 9} M42 ${ey - 8} Q28 ${ey - 16} 14 ${ey - 9}`} stroke={PAL.ink} strokeWidth="4" fill="none" strokeLinecap="round" /> : null}
      {expr === 'smile' ? (
        <path d="M-18 40 Q0 54 18 40" stroke={PAL.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      ) : expr === 'peace' ? (
        <path d="M-12 42 Q0 49 12 42" stroke={PAL.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      ) : expr === 'neutral' ? (
        <path d="M-14 44 L14 44" stroke={PAL.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M-18 48 Q0 38 18 48" stroke={PAL.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      )}
      {expr === 'cry' || tear > 0 ? <path d={`M33 ${10 + tear * 34} q5 10 0 16 q-5 -6 0 -16 Z`} fill={PAL.tear} opacity={tear > 0 && tear < 1 ? 1 : expr === 'cry' ? 0.9 : 0} /> : null}
      {expr === 'smile' ? <path d="M-46 18 Q-36 24 -26 18 M46 18 Q36 24 26 18" stroke="#e6b9a0" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.6" /> : null}
    </g>
  );
};

const FaceProfile: React.FC<{expr: Expr; blink: number}> = ({expr, blink}) => {
  const calm = expr === 'smile' || expr === 'peace';
  return (
    <g>
      <path d={calm ? 'M14 -36 Q28 -44 42 -38' : expr === 'neutral' ? 'M14 -38 Q28 -42 42 -38' : 'M14 -40 Q28 -46 42 -34'} stroke={PAL.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
      {expr === 'peace' ? (
        <path d="M24 -6 Q32 2 40 -6" stroke={PAL.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      ) : (
        <g transform={`scale(1 ${1 - blink * 0.9})`}>
          <ellipse cx="32" cy="-6" rx="7" ry="8" fill={PAL.ink} />
        </g>
      )}
      <path d={calm ? 'M34 38 Q44 44 52 36' : expr === 'neutral' ? 'M36 40 L52 40' : 'M34 42 Q44 36 52 42'} stroke={PAL.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ── Cuerpo por pose. mode 'mask' pinta todo en blanco (para la máscara de luz). ── */

type Draw = {mode: 'color' | 'mask'; c: (k: keyof typeof PAL) => string};
const limb = (d: string, w: number, color: string) => <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;

const Head: React.FC<{cx: number; cy: number; tilt: number; profile?: boolean; flip?: boolean; draw: Draw; expr: Expr; blink: number; tear: number; lookUp: number; gradId: string; back?: boolean}> = ({cx, cy, tilt, profile, flip, draw, expr, blink, tear, lookUp, gradId, back}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${tilt - lookUp * 14}) ${flip ? 'scale(-1 1)' : ''}`}>
    <ellipse cx="0" cy="0" rx="62" ry="66" fill={draw.mode === 'mask' ? '#fff' : `url(#${gradId})`} />
    {draw.mode === 'color' && !back ? profile ? <FaceProfile expr={expr} blink={blink} /> : <FaceFront expr={expr} blink={blink} tear={tear} lookUp={lookUp} /> : null}
  </g>
);

const Body: React.FC<FigureProps & {draw: Draw; blink: number; gradId: string}> = (p) => {
  const {pose, t, draw, blink, gradId} = p;
  const expr = p.expr ?? 'sad';
  const breath = Math.sin((t / 4.2) * Math.PI * 2);
  const by = breath * 2;
  const c = draw.c;
  const H = (cx: number, cy: number, tilt: number, profile = false, flip = false) => (
    <Head cx={cx} cy={cy} tilt={tilt + (p.headTilt ?? 0)} profile={profile} flip={flip} draw={draw} expr={expr} blink={blink} tear={p.tear ?? 0} lookUp={p.lookUp ?? 0} gradId={gradId} back={p.back} />
  );

  if (pose === 'sitBed' || pose === 'stand') {
    const sit = pose === 'sitBed';
    const hipY = sit ? -150 : -175;
    const shY = hipY - 128 + by;
    const handsY = p.phone ? shY + 84 : sit ? hipY + 18 : hipY + 6;
    return (
      <g>
        {sit ? (
          <g>
            <rect x="-48" y={hipY - 8} width="42" height="42" rx="16" fill={c('pants')} />
            <rect x="6" y={hipY - 8} width="42" height="42" rx="16" fill={c('pants')} />
            {limb(`M-26 ${hipY + 26} L-27 -14`, 36, c('pants'))}
            {limb(`M26 ${hipY + 26} L27 -14`, 36, c('pants'))}
          </g>
        ) : (
          <g>
            {limb(`M-22 ${hipY} L-24 -14`, 36, c('pants'))}
            {limb(`M22 ${hipY} L24 -14`, 36, c('pants'))}
          </g>
        )}
        <ellipse cx="-30" cy="-6" rx="24" ry="10" fill={c('shoes')} />
        <ellipse cx="30" cy="-6" rx="24" ry="10" fill={c('shoes')} />
        {(() => {
          const torsoD = `M-54 ${shY + 6} C-64 ${shY + 50} -60 ${hipY - 10} -48 ${hipY + 6} L48 ${hipY + 6} C60 ${hipY - 10} 64 ${shY + 50} 54 ${shY + 6} C34 ${shY - 8} -34 ${shY - 8} -54 ${shY + 6} Z`;
          const jk = !!p.jacket && draw.mode === 'color';
          const sleeve = jk ? JACKET : c('shirt');
          const oa = smooth(p.openArms ?? 0);
          const r = smooth(p.reach ?? 0);
          // mano izquierda (lado −x): regazo → abierta, o → hombro de alguien (reach)
          let lx = -26 + (-150 + 26) * oa;
          let ly = handsY + (shY - 70 - handsY) * oa;
          let lex = -70 + (-112 + 70) * oa;
          let ley = shY + 50 + (shY - 10 - shY - 50) * oa;
          if (r > 0) {
            lx = -26 + ((p.reachX ?? -125) + 26) * r;
            ly = handsY + (shY - 6 - handsY) * r;
            // codo hacia abajo: el brazo se curva en vez de quedar recto en horizontal
            lex = -70 + (-76 + 70) * r;
            ley = shY + 50 + 14 * r;
          }
          let rx = 26 + (150 - 26) * oa;
          let ry = handsY + (shY - 70 - handsY) * oa;
          let rex = 70 + (112 - 70) * oa;
          let rey = shY + 50 + (shY - 10 - shY - 50) * oa;
          if (p.rub) {
            rx = -4 + Math.sin(t * 9) * 14;
            ry = shY + 56 + Math.cos(t * 9) * 6;
            rex = 80 + Math.sin(t * 9) * 12;
            rey = shY + 70 + Math.cos(t * 9) * 8;
          }
          const arms = (
            <g>
              {limb(`M-52 ${shY + 12} Q${lex} ${ley} ${lx} ${ly}`, 30, sleeve)}
              <ellipse cx={lx} cy={ly} rx="18" ry="14" fill={c('skin')} />
              {limb(`M52 ${shY + 12} Q${rex} ${rey} ${rx} ${ry}`, 30, sleeve)}
              <ellipse cx={rx} cy={ry} rx="18" ry="14" fill={c('skin')} />
            </g>
          );
          return (
            <g>
              {/* de espaldas: los brazos van detrás del cuerpo (solo asoman los codos) */}
              {p.back ? arms : null}
              <path d={torsoD} fill={jk ? JACKET : c('shirt')} />
              {draw.mode === 'color' && !jk ? <path d={`M-24 ${shY + 30} Q-12 ${shY + 70} -20 ${hipY} M24 ${shY + 30} Q12 ${shY + 70} 20 ${hipY}`} stroke={c('shirtFold')} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" /> : null}
              {draw.mode === 'color' && !jk ? <Stain id={`${gradId}-st`} clipD={torsoD} cx={-6} cy={shY + 46} amount={p.stain ?? 0} wash={p.wash ?? 0} /> : null}
              {jk ? (
                <g>
                  <path d={`M0 ${shY - 4} L0 ${hipY + 4}`} stroke="#11161e" strokeWidth="4" />
                  <path d={`M-30 ${shY - 6} L0 ${shY + 22} L30 ${shY - 6}`} stroke="#3a4454" strokeWidth="10" fill="none" strokeLinejoin="round" />
                </g>
              ) : null}
              {p.back ? null : arms}
            </g>
          );
        })()}
        {p.phone ? <rect x="-20" y={handsY - 30} width="40" height="56" rx="6" fill={draw.mode === 'mask' ? '#fff' : '#1b2638'} /> : null}
        {p.phone && draw.mode === 'color' ? <rect x="-15" y={handsY - 25} width="30" height="46" rx="3" fill="#8fc2ff" opacity="0.85" /> : null}
        <rect x="-15" y={shY - 22} width="30" height="30" rx="10" fill={c('skin')} />
        {p.jacket && draw.mode === 'color' && (p.stain ?? 0) > 0.3 ? (
          <path d={`M-6 ${shY + 2} q-4 -10 2 -18 M6 ${shY + 2} q5 -8 0 -15`} stroke={INK} strokeWidth={3 + (p.stain ?? 0) * 3} fill="none" strokeLinecap="round" opacity={smooth(((p.stain ?? 0) - 0.3) * 3)} />
        ) : null}
        {H(0, shY - 80, sit ? 7 : 3, !!p.faceSide, p.faceSide === 'left')}
      </g>
    );
  }

  if (pose === 'walk') {
    const ph = (t * 1.6) * Math.PI * 2;
    const sw = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * -6;
    const flip = p.facing === 'left';
    return (
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        <g transform={`translate(0 ${bob})`}>
          {limb(`M0 -175 L${-sw * 46} -14`, 36, c('pants'))}
          <ellipse cx={-sw * 46 + 12} cy="-6" rx="26" ry="10" fill={c('shoes')} />
          {limb(`M0 -175 L${sw * 46} -14`, 36, c('pants'))}
          <ellipse cx={sw * 46 + 12} cy="-6" rx="26" ry="10" fill={c('shoes')} />
          {limb(`M2 -285 L${sw * 34} -195`, 28, c('shirt'))}
          <path d="M-40 -292 C-48 -250 -44 -200 -36 -168 L36 -168 C44 -200 48 -250 40 -292 C24 -304 -24 -304 -40 -292 Z" fill={c('shirt')} />
          {draw.mode === 'color' ? <Stain id={`${gradId}-st`} clipD="M-40 -292 C-48 -250 -44 -200 -36 -168 L36 -168 C44 -200 48 -250 40 -292 C24 -304 -24 -304 -40 -292 Z" cx={8} cy={-252} amount={p.stain ?? 0} wash={p.wash ?? 0} /> : null}
          {limb(`M2 -285 L${-sw * 34} -195`, 28, draw.mode === 'color' ? mixHex(c('shirt'), INK, smooth(((p.stain ?? 0) - 0.45) / 0.45) * 0.8 * (1 - (p.wash ?? 0))) : c('shirt'))}
          <ellipse cx={-sw * 34} cy="-190" rx="15" ry="13" fill={c('skin')} />
          <rect x="-12" y="-312" width="26" height="28" rx="10" fill={c('skin')} />
          {H(6, -372, 4, true)}
        </g>
      </g>
    );
  }

  if (pose === 'floorHug') {
    return (
      <g>
        <path d={`M-64 -210 C-74 -150 -70 -60 -58 -10 L58 -10 C70 -60 74 -150 64 -210 C40 -226 -40 -226 -64 -210 Z`} fill={c('shirt')} transform={`translate(0 ${by})`} />
        {draw.mode === 'color' ? (
          <g transform={`translate(0 ${by})`}>
            <Stain id={`${gradId}-st`} clipD="M-64 -210 C-74 -150 -70 -60 -58 -10 L58 -10 C70 -60 74 -150 64 -210 C40 -226 -40 -226 -64 -210 Z" cx={-4} cy={-176} amount={p.stain ?? 0} wash={p.wash ?? 0} />
          </g>
        ) : null}
        {limb('M-34 -8 L-30 -150 L-44 -8', 40, c('pants'))}
        {limb('M34 -8 L30 -150 L44 -8', 40, c('pants'))}
        <ellipse cx="-44" cy="-6" rx="24" ry="10" fill={c('shoes')} />
        <ellipse cx="44" cy="-6" rx="24" ry="10" fill={c('shoes')} />
        {limb(`M-62 ${-190 + by} C-84 -150 -40 -120 -4 -132`, 30, draw.mode === 'color' ? mixHex(c('shirt'), INK, smooth(((p.stain ?? 0) - 0.55) / 0.4) * (1 - (p.wash ?? 0))) : c('shirt'))}
        {limb(`M62 ${-190 + by} C84 -150 40 -120 4 -132`, 30, draw.mode === 'color' ? mixHex(c('shirt'), INK, smooth(((p.stain ?? 0) - 0.55) / 0.4) * 0.85 * (1 - (p.wash ?? 0))) : c('shirt'))}
        <ellipse cx="0" cy="-132" rx="22" ry="14" fill={c('skin')} />
        {H(0, -232 + by, 14)}
      </g>
    );
  }

  // kneel: perfil mirando a la derecha, manos juntas (orar)
  return (
    <g>
      {limb('M0 -20 Q-46 -4 -94 -12', 36, c('pants'))}
      <ellipse cx="-102" cy="-8" rx="16" ry="10" fill={c('shoes')} />
      {limb('M-4 -150 Q10 -88 0 -26', 40, c('pants'))}
      <path d={`M-40 ${-282 + by} C-48 -240 -44 -190 -36 -146 L32 -146 C40 -190 44 -240 36 ${-282 + by} C20 ${-294 + by} -24 ${-294 + by} -40 ${-282 + by} Z`} fill={c('shirt')} />
      {draw.mode === 'color' ? <Stain id={`${gradId}-st`} clipD={`M-40 ${-282 + by} C-48 -240 -44 -190 -36 -146 L32 -146 C40 -190 44 -240 36 ${-282 + by} C20 ${-294 + by} -24 ${-294 + by} -40 ${-282 + by} Z`} cx={4} cy={-236} amount={p.stain ?? 0} wash={p.wash ?? 0} /> : null}
      {p.openArms === undefined ? (
        <g>
          {limb(`M4 ${-272 + by} C40 -250 58 -236 50 -214`, 28, c('shirt'))}
          <path d="M40 -236 Q54 -262 62 -236 Q58 -214 46 -212 Z" fill={c('skin')} />
        </g>
      ) : (
        (() => {
          const e = smooth(p.openArms ?? 0);
          // cruzado sobre el pecho (taparse) → abierto hacia delante y arriba
          const hx = -14 + (104 - -14) * e;
          const hy = -226 + (-330 - -226) * e;
          const ex = 44 + (60 - 44) * e;
          const ey = -240 + (-300 - -240) * e;
          return (
            <g>
              {limb(`M4 ${-272 + by} Q${ex} ${ey} ${hx} ${hy}`, 28, draw.mode === 'color' ? mixHex(c('shirt'), INK, smooth(((p.stain ?? 0) - 0.45) / 0.45) * 0.8 * (1 - (p.wash ?? 0))) : c('shirt'))}
              <ellipse cx={hx} cy={hy} rx="17" ry="14" fill={c('skin')} />
            </g>
          );
        })()
      )}
      <rect x="-10" y={-302 + by} width="26" height="28" rx="10" fill={c('skin')} />
      {H(8, -358 + by, 16, true)}
    </g>
  );
};

/** El personaje completo, con el acabado de papel y la luz del plató. */
export const Figure: React.FC<FigureProps> = (p) => {
  const s = p.s ?? 1;
  const blinkPhase = ((p.t + p.x * 0.01) % 3.6) / 3.6;
  const blink = blinkPhase > 0.94 ? Math.sin(((blinkPhase - 0.94) / 0.06) * Math.PI) : 0;
  const colorDraw: Draw = {mode: 'color', c: (k) => (p.shirt && k === 'shirt' ? p.shirt : p.shirt && k === 'shirtFold' ? 'rgba(0,0,0,0.18)' : PAL[k])};
  const maskDraw: Draw = {mode: 'mask', c: () => '#fff'};
  const fromLeft = (p.light ?? 'left') === 'left';
  const heart = p.heart ?? 0;
  const chest = p.pose === 'floorHug' ? {x: -10, y: -170} : p.pose === 'kneel' ? {x: 0, y: -232} : p.pose === 'walk' ? {x: 4, y: -244} : {x: -12, y: (p.pose === 'sitBed' ? -150 : -175) - 80};
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${s})`}>
      <defs>
        <filter id={`${p.id}-paper`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="5" result="fiber" />
          <feColorMatrix in="fiber" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" result="fa" />
          <feComposite in="fa" in2="SourceGraphic" operator="in" result="fi" />
          <feComposite in="SourceGraphic" in2="fi" operator="arithmetic" k1="0" k2="1" k3="-0.3" k4="0" result="paper" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
          <feOffset in="b" dx={fromLeft ? 10 : -10} dy="8" result="o" />
          <feColorMatrix in="o" type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.04  0 0 0 0 0.08  0 0 0 0.5 0" result="sh" />
          <feMerge>
            <feMergeNode in="sh" />
            <feMergeNode in="paper" />
          </feMerge>
        </filter>
        <filter id={`${p.id}-soft`}>
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <radialGradient id={`${p.id}-head`} cx={fromLeft ? '36%' : '64%'} cy="34%" r="75%">
          <stop offset="0" stopColor="#fbf1dc" />
          <stop offset="0.55" stopColor={PAL.skin} />
          <stop offset="1" stopColor="#c9b58f" />
        </radialGradient>
        <linearGradient id={`${p.id}-light`} x1={fromLeft ? '0' : '1'} y1="0" x2={fromLeft ? '1' : '0'} y2="0.35">
          <stop offset="0" stopColor="#e3ecff" stopOpacity="0.4" />
          <stop offset="0.45" stopColor="#e3ecff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#0b1830" stopOpacity="0" />
          <stop offset="1" stopColor="#0b1830" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`${p.id}-heart`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.35" stopColor="#f5c451" stopOpacity="0.85" />
          <stop offset="1" stopColor="#f5c451" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${p.id}-phone`} cx="50%" cy="60%" r="50%">
          <stop offset="0" stopColor="#8fc2ff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#8fc2ff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${p.id}-mask`}>
          <Body {...p} draw={maskDraw} blink={0} gradId={`${p.id}-head`} />
        </mask>
      </defs>
      {/* sombra de contacto */}
      <ellipse cx={p.pose === 'kneel' ? -50 : 0} cy="0" rx={p.pose === 'kneel' ? 110 : 90} ry="14" fill="#050a12" opacity="0.6" filter={`url(#${p.id}-soft)`} />
      {/* grosor del papel */}
      <g transform={`translate(${fromLeft ? 5 : -5} 6)`} style={{filter: 'brightness(0.42) saturate(0.8)'}}>
        <Body {...p} draw={colorDraw} blink={0} gradId={`${p.id}-head`} />
      </g>
      <g filter={`url(#${p.id}-paper)`}>
        <Body {...p} draw={colorDraw} blink={blink} gradId={`${p.id}-head`} />
      </g>
      <rect x="-200" y="-480" width="400" height="500" fill={`url(#${p.id}-light)`} mask={`url(#${p.id}-mask)`} />
      {p.phone ? <ellipse cx="0" cy="-260" rx="110" ry="120" fill={`url(#${p.id}-phone)`} /> : null}
      {(p.wash ?? 0) > 0 && (p.wash ?? 0) < 1.2 ? (
        <g style={{mixBlendMode: 'screen'}}>
          {Array.from({length: 30}, (_, i) => {
            const w = p.wash ?? 0;
            const r = (n: number) => {
              const v = Math.sin(i * 47.3 + n * 9.1) * 7919.7;
              return v - Math.floor(v);
            };
            const life = Math.max(0, Math.min(1, w * 1.6 - r(1) * 0.6));
            const x = chest.x + (r(2) - 0.5) * 170 + Math.sin(p.t * 2 + i) * 8;
            const y = chest.y + (r(3) - 0.3) * 120 - life * (60 + r(4) * 140);
            return <circle key={i} cx={x} cy={y} r={2 + r(5) * 4} fill={i % 3 ? '#ffd76a' : '#fff3c4'} opacity={Math.sin(life * Math.PI) * 0.95} />;
          })}
        </g>
      ) : null}
      {heart > 0 ? <circle cx={chest.x} cy={chest.y} r={26 + heart * 26} fill={`url(#${p.id}-heart)`} opacity={Math.min(1, heart * 1.2)} /> : null}
    </g>
  );
};

/* ── La Voz: silueta de papel negro, solo los ojos rojos; nunca se ve entera. ── */
export const Voice: React.FC<{x: number; y: number; s?: number; body?: number; eyes?: number; lean?: number}> = ({x, y, s = 1, body = 0.8, eyes = 1, lean = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}>
    <g opacity={body}>
      <ellipse cx="0" cy="-360" rx="54" ry="60" fill="#04060a" />
      <path d="M-50 -300 C-66 -220 -62 -100 -48 0 L48 0 C62 -100 66 -220 50 -300 C30 -318 -30 -318 -50 -300 Z" fill="#04060a" />
    </g>
    <g opacity={eyes}>
      <circle cx="-18" cy="-362" r="16" fill="#e0342b" opacity="0.22" />
      <circle cx="18" cy="-362" r="16" fill="#e0342b" opacity="0.22" />
      <path d="M-28 -364 Q-18 -372 -8 -362 M8 -362 Q18 -372 28 -364" stroke="#ff3b30" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/* ── Vela con llama que parpadea. ── */
export const Candle: React.FC<{x: number; y: number; s?: number; t: number; lit?: number}> = ({x, y, s = 1, t, lit = 1}) => {
  const f = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 7.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`candle-${Math.round(x)}-${Math.round(y)}`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffe2a3" stopOpacity={0.55 * lit} />
          <stop offset="0.4" stopColor="#ffc46b" stopOpacity={0.2 * lit} />
          <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="0" cy="-118" r={170 * f} fill={`url(#candle-${Math.round(x)}-${Math.round(y)})`} />
      <rect x="-18" y="-90" width="36" height="90" rx="4" fill="#efe4cd" />
      <rect x="-24" y="-6" width="48" height="10" rx="5" fill="#7c6553" />
      <rect x="-1.5" y="-100" width="3" height="12" fill="#3b2e26" />
      <g opacity={lit} transform={`translate(0 -100) scale(${f} ${0.9 + 0.2 * f})`}>
        <path d="M0 -40 C10 -24 12 -10 0 0 C-12 -10 -10 -24 0 -40 Z" fill="#ffb347" />
        <path d="M0 -26 C5 -17 5 -9 0 -3 C-5 -9 -5 -17 0 -26 Z" fill="#fff3c4" />
      </g>
    </g>
  );
};

/* ── Lluvia dentro de un rectángulo (la ventana). ── */
export const Rain: React.FC<{x: number; y: number; w: number; h: number; t: number; id: string; opacity?: number}> = ({x, y, w, h, t, id, opacity = 0.6}) => (
  <g opacity={opacity}>
    <defs>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id})`}>
      {Array.from({length: 60}, (_, i) => {
        const r = (n: number) => {
          const v = Math.sin(i * 37.1 + n * 5.9) * 4377.3;
          return v - Math.floor(v);
        };
        const len = 18 + r(1) * 20;
        const yy = y + ((r(2) * h + t * (420 + r(3) * 200)) % (h + len)) - len;
        const xx = x + r(4) * w;
        return <line key={i} x1={xx} y1={yy} x2={xx - 4} y2={yy + len} stroke="#cfe0ff" strokeWidth="2" strokeLinecap="round" opacity={0.35 + r(5) * 0.5} />;
      })}
    </g>
  </g>
);

/* ── Contador "DÍA N" en tira de papel. ── */
export const DayCounter: React.FC<{day: number; opacity?: number}> = ({day, opacity = 1}) => (
  <div style={{position: 'absolute', left: 64, top: 52, padding: '8px 20px', background: '#e8dcc3', color: '#3a2b1e', fontFamily: SERIF, fontWeight: 600, fontSize: 34, letterSpacing: '0.14em', boxShadow: '0 8px 16px rgba(0,0,0,0.45)', transform: 'rotate(-1.5deg)', opacity}}>DÍA {day}</div>
);

/** Tira de papel con texto (la Voz en rojo, o texto normal). `p` = 0..1 de entrada. */
export const PaperStrip: React.FC<{text: string; x: number; y: number; p: number; red?: boolean; rot?: number; size?: number}> = ({text, x, y, p, red, rot = 2.5, size = 54}) => (
  <div style={{position: 'absolute', left: x, top: y, padding: '10px 26px', background: '#e8dcc3', color: red ? '#9e2a1e' : '#3a2b1e', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: size, boxShadow: '0 8px 18px rgba(0,0,0,0.5)', opacity: p, transform: `rotate(${rot}deg) translateY(${(1 - p) * -30}px)`, whiteSpace: 'nowrap'}}>
    {text}
  </div>
);

/** Tarjeta en negro con texto a máquina de escribir. `p` = 0..1 del texto escrito. */
export const TextCard: React.FC<{lines: string[]; p: number; accent?: number}> = ({lines, p, accent}) => {
  const all = lines.join('\n');
  const n = Math.floor(all.length * Math.min(1, Math.max(0, p)));
  const shown = all.slice(0, n).split('\n');
  return (
    <div style={{position: 'absolute', inset: 0, background: '#07090e', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
      {shown.map((l, i) => (
        <div key={i} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: i === accent ? 92 : 70, color: i === accent ? '#f5c451' : '#efe6d4'}}>
          {l}
        </div>
      ))}
    </div>
  );
};

/** Foco: todo negro salvo un círculo de luz. */
export const Spotlight: React.FC<{cx: number; cy: number; r: number; id: string; opacity?: number}> = ({cx, cy, r, id, opacity = 0.92}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <defs>
      <radialGradient id={id} cx={cx / 1920} cy={cy / 1080} r={r / 1920} gradientUnits="objectBoundingBox">
        <stop offset="0.6" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity={opacity} />
      </radialGradient>
    </defs>
    <rect width="1920" height="1080" fill={`url(#${id})`} />
  </svg>
);
