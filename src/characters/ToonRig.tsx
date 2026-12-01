/**
 * PROTOTIPO "TOON GLASS" (variante D, dic. 2026): el personaje construido como en las referencias 3D
 * (cabeza grande, cuerpo simple, contorno grueso oscuro, sombra dura de una luz, ropa en bloques de color,
 * un objeto de firma) pero con NUESTRO material: cristal esmerilado de caramelo, borde neón solo en el lado
 * de la luz y la luz interior como único brillo fuerte.
 *
 * Coordenadas locales: pies en (0, 0), y negativa hacia arriba, mira hacia +x. Alto ≈ 600 a escala 1.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useSceneLight} from '../environment/lightContext';
import {mixHex} from '../utils/color';
import {useSvgId} from '../utils/svg';
import {RigFace, type RigFaceSpec} from './Face';

export type ToonCharacter = 'doubter' | 'friend';

interface Look {
  glass: string; // color del cristal (piel)
  neon: string;
  clothes: string; // bloque principal (chaleco / vestido)
  clothes2: string; // pantalón / segundo bloque
  hair: string;
  accent: string; // objeto de firma
}

const LOOKS: Record<ToonCharacter, Look> = {
  // el que duda: gorra plana (firma), chaleco abierto azul tinta, pantalón denim, bufanda ocre
  doubter: {glass: '#CFF3F7', neon: '#5CE1F0', clothes: '#2F4A7A', clothes2: '#36415E', hair: '#3B2A22', accent: '#E0A43A'},
  // la amiga: moño alto con pinza dorada y aros (firma), vestido coral, rebeca ciruela
  friend: {glass: '#FBE0EE', neon: '#FF7AC8', clothes: '#E8665A', clothes2: '#6A3B7A', hair: '#4A2C2A', accent: '#F2C14E'},
};

const OUTLINE = '#1D1530';

type Pt = {x: number; y: number};
const rad = (d: number) => (d * Math.PI) / 180;
/** Brazo de dos huesos: ángulo 0 = colgando, + = hacia delante (+x). */
const armPts = (S: Pt, a: number, e: number, l1 = 92, l2 = 84) => {
  const E = {x: S.x + Math.sin(rad(a)) * l1, y: S.y + Math.cos(rad(a)) * l1};
  const W = {x: E.x + Math.sin(rad(a + e)) * l2, y: E.y + Math.cos(rad(a + e)) * l2};
  return {S, E, W};
};
const tube = (a: Pt, b: Pt, c: Pt) => `M ${a.x} ${a.y} Q ${b.x} ${b.y} ${c.x} ${c.y}`;
/** Tubo RELLENO (polígono con extremos redondos) a lo largo de la curva a→b→c: sirve para recortes (clipPath ignora trazos). */
const tubeFill = (a: Pt, b: Pt, c: Pt, w: number) => {
  const N = 14;
  const pts: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    pts.push({x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y});
  }
  const r = w / 2;
  const nrm = (i: number) => {
    const p = pts[Math.max(0, i - 1)];
    const q = pts[Math.min(N, i + 1)];
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const l = Math.hypot(dx, dy) || 1;
    return {x: -dy / l, y: dx / l};
  };
  const left = pts.map((p, i) => ({x: p.x + nrm(i).x * r, y: p.y + nrm(i).y * r}));
  const right = pts.map((p, i) => ({x: p.x - nrm(i).x * r, y: p.y - nrm(i).y * r}));
  const f = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  return `M ${f(left[0])} ${left.slice(1).map((p) => `L ${f(p)}`).join(' ')} A ${r} ${r} 0 0 1 ${f(right[N])} ${right
    .slice(0, N)
    .reverse()
    .map((p) => `L ${f(p)}`)
    .join(' ')} A ${r} ${r} 0 0 1 ${f(left[0])} Z`;
};

export interface ToonRigProps {
  who: ToonCharacter;
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  /** Brazo trasero/delantero: [hombro, codo] en grados. */
  backArm?: [number, number];
  frontArm?: [number, number];
  /** Inclinación del cuerpo (línea de acción), grados. */
  lean?: number;
  headTilt?: number;
  /** Cadera hacia un lado (pose asimétrica), unidades. */
  hip?: number;
  heartGlow?: number;
  face?: RigFaceSpec;
}

export const ToonRig: React.FC<ToonRigProps> = ({who, x, y, scale = 1, flip = false, backArm = [8, -10], frontArm = [10, -14], lean = 0, headTilt = 0, hip = 0, heartGlow = 0.7, face}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const L = LOOKS[who];
  const light = useSceneLight();
  const id = useSvgId(`toon-${who}`);
  // lado de la luz en coordenadas locales (+1 = la luz está hacia +x del personaje)
  const lightSide = light ? Math.sign((light.x - x) * (flip ? -1 : 1) || 1) : 1;
  const lightCol = light?.color ?? '#FFFFFF';
  const breath = Math.sin(t * 1.6) * 3;

  const HEAD = {x: 4, y: -470 + breath * 0.4, r: 84};
  const shoulderY = -372 + breath * 0.6;
  const hipY = -205;
  const female = who === 'friend';

  // ── piernas (tubos gruesos, pantalón o medias + zapatos redondos) ──
  const legW = female ? 26 : 30;
  const legs = [
    {h: {x: -24 + hip * 0.5, y: hipY}, k: {x: -30 + hip * 0.2, y: -100}, f: {x: -34, y: -14}},
    {h: {x: 24 + hip * 0.5, y: hipY}, k: {x: 30 + hip * 0.4, y: -100}, f: {x: 36, y: -14}},
  ];
  // ── cuerpo: judía/cápsula ──
  const bw = female ? 62 : 70;
  const body = `M ${-bw + 8} ${shoulderY + 8} Q ${-bw - 10} ${(shoulderY + hipY) / 2} ${-bw + 4 + hip} ${hipY + 18} Q ${hip} ${hipY + 40} ${bw - 4 + hip} ${hipY + 18} Q ${bw + 10} ${(shoulderY + hipY) / 2} ${bw - 8} ${shoulderY + 8} Q 0 ${shoulderY - 26} ${-bw + 8} ${shoulderY + 8} Z`;
  // ── ropa ──
  const vestL = `M ${-bw + 6} ${shoulderY + 6} Q ${-bw - 10} ${(shoulderY + hipY) / 2} ${-bw + 4 + hip} ${hipY + 18} L ${-10 + hip} ${hipY + 26} L -14 ${shoulderY + 70} L -26 ${shoulderY - 8} Z`;
  const vestR = `M ${bw - 6} ${shoulderY + 6} Q ${bw + 10} ${(shoulderY + hipY) / 2} ${bw - 4 + hip} ${hipY + 18} L ${10 + hip} ${hipY + 26} L 14 ${shoulderY + 70} L 26 ${shoulderY - 8} Z`;
  const dress = `M ${-bw + 6} ${shoulderY + 30} Q 0 ${shoulderY + 44} ${bw - 6} ${shoulderY + 30} Q ${bw + 6} ${hipY - 20} ${bw + 34 + hip} ${-70} Q ${hip} ${-58} ${-bw - 34 + hip} ${-70} Q ${-bw - 6} ${hipY - 20} ${-bw + 6} ${shoulderY + 30} Z`;
  const cardigan = `M ${-bw + 4} ${shoulderY + 4} Q ${-bw - 12} ${shoulderY + 70} ${-bw - 2} ${hipY - 10} L ${-36} ${hipY - 20} L -30 ${shoulderY + 20} Z M ${bw - 4} ${shoulderY + 4} Q ${bw + 12} ${shoulderY + 70} ${bw + 2} ${hipY - 10} L 36 ${hipY - 20} L 30 ${shoulderY + 20} Z`;

  const SB = {x: -bw + 14, y: shoulderY + 22};
  const SF = {x: bw - 14, y: shoulderY + 22};
  const ab = armPts(SB, -backArm[0], -backArm[1]);
  const af = armPts(SF, frontArm[0], frontArm[1]);

  /** Siluetas que forman el contorno (en orden de pintura). */
  const legShapes = legs.map((l, i) => <path key={`lg${i}`} d={tube(l.h, l.k, l.f)} strokeWidth={legW} strokeLinecap="round" fill="none" />);
  const shoe = (l: (typeof legs)[number], i: number) => <ellipse key={`sh${i}`} cx={l.f.x + 10} cy={-12} rx={30} ry={17} />;
  const arm = (a: ReturnType<typeof armPts>, k: string) => <path key={k} d={tube(a.S, a.E, a.W)} strokeWidth={female ? 22 : 25} strokeLinecap="round" fill="none" />;
  const hand = (a: ReturnType<typeof armPts>, k: string) => <circle key={k} cx={a.W.x} cy={a.W.y} r={17} />;

  const headPath = `M ${HEAD.x - HEAD.r} ${HEAD.y} a ${HEAD.r} ${HEAD.r * 0.97} 0 1 0 ${HEAD.r * 2} 0 a ${HEAD.r} ${HEAD.r * 0.97} 0 1 0 ${-HEAD.r * 2} 0 Z`;

  /** Toda la silueta (para el contorno, la sombra dura y el borde neón). */
  const silhouette = (fill: string, extraStroke = 0) => (
    <g fill={fill} stroke={fill}>
      {legShapes.map((s) => React.cloneElement(s, {stroke: fill, strokeWidth: legW + extraStroke}))}
      {legs.map((l, i) => React.cloneElement(shoe(l, i), {strokeWidth: extraStroke}))}
      {React.cloneElement(arm(ab, 'ab'), {stroke: fill, strokeWidth: (female ? 22 : 25) + extraStroke})}
      {React.cloneElement(hand(ab, 'hb'), {strokeWidth: extraStroke})}
      <path d={female ? dress : body} strokeWidth={extraStroke} />
      <path d={body} strokeWidth={extraStroke} />
      <path d={headPath} strokeWidth={extraStroke} />
      {React.cloneElement(arm(af, 'af'), {stroke: fill, strokeWidth: (female ? 22 : 25) + extraStroke})}
      {React.cloneElement(hand(af, 'hf'), {strokeWidth: extraStroke})}
      {!female && <path d={capPath(HEAD)} strokeWidth={extraStroke} />}
      {female && <circle cx={HEAD.x - 10} cy={HEAD.y - HEAD.r - 18} r={36} strokeWidth={extraStroke} />}
    </g>
  );

  // sombra dura: el lado opuesto a la luz, un solo tono (cel shading)
  const shadowShift = 18 * lightSide;
  const glassShadow = mixHex(mixHex(L.glass, '#5B4B8A', 0.42), light?.ambient ?? '#5B4B8A', 0.15);
  const glassLit = mixHex(L.glass, lightCol, 0.18);
  const shade = (base: string) => mixHex(mixHex(base, '#2A1E4A', 0.4), light?.ambient ?? '#2A1E4A', 0.1);

  /** Pinta una forma con su sombra dura (forma − forma desplazada hacia la luz). */
  const lit = (key: string, shape: React.ReactElement, base: string, opacity = 1) => (
    <g key={key} opacity={opacity}>
      <defs>
        <clipPath id={`${id}-${key}`}>{shape}</clipPath>
      </defs>
      <g clipPath={`url(#${id}-${key})`}>
        <rect x={-400} y={-800} width={800} height={900} fill={shade(base)} />
        <g transform={`translate(${shadowShift} ${-8})`}>{React.cloneElement(shape, {fill: base})}</g>
      </g>
    </g>
  );

  const heart = {x: 6 + hip * 0.3, y: shoulderY + 70};
  const pulse = 0.85 + 0.15 * Math.sin(t * 3.2);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * (flip ? -1 : 1)} ${scale})`}>
      <defs>
        <radialGradient id={`${id}-heart`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="30%" stopColor={mixHex(L.neon, '#FFF6D8', 0.5)} stopOpacity={0.9} />
          <stop offset="100%" stopColor={L.neon} stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}-neon`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={4} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id={`${id}-litside`}>
          <rect x={lightSide > 0 ? 10 : -400} y={-800} width={390} height={900} />
        </clipPath>
      </defs>

      {/* sombra de contacto */}
      <ellipse cx={hip * 0.4} cy={0} rx={female ? 92 : 100} ry={16} fill="#120A1E" opacity={0.45} />
      <ellipse cx={hip * 0.4} cy={0} rx={56} ry={8} fill="#120A1E" opacity={0.35} />

      <g transform={`rotate(${lean} 0 ${hipY})`}>
        {/* 1. contorno grueso oscuro: la silueta entera, más ancha */}
        {silhouette(OUTLINE, 14)}

        {/* 2. relleno: cristal esmerilado + ropa, cada bloque con su sombra dura */}
        {legs.map((l, i) => lit(`leg${i}`, <path d={tubeFill(l.h, l.k, l.f, legW)} />, female ? glassLit : L.clothes2))}
        {legs.map((l, i) => lit(`shoe${i}`, <ellipse cx={l.f.x + 10} cy={-12} rx={30} ry={17} />, female ? L.clothes2 : '#3A2A26'))}
        {lit('armB', <path d={tubeFill(ab.S, ab.E, ab.W, female ? 22 : 25)} />, female ? L.clothes2 : glassLit)}
        {lit('handB', <circle cx={ab.W.x} cy={ab.W.y} r={17} />, glassLit)}
        {lit('body', <path d={body} />, glassLit)}
        {female ? lit('dress', <path d={dress} />, L.clothes) : null}
        {female ? lit('cardigan', <path d={cardigan} />, L.clothes2) : null}
        {!female && lit('vestL', <path d={vestL} />, L.clothes)}
        {!female && lit('vestR', <path d={vestR} />, L.clothes)}
        {!female && (
          // bufanda ocre
          <g>
            {lit('scarf', <path d={`M -44 ${shoulderY - 6} Q 4 ${shoulderY + 22} 48 ${shoulderY - 6} L 46 ${shoulderY + 10} Q 4 ${shoulderY + 38} -42 ${shoulderY + 10} Z`} />, L.accent)}
            {lit('scarfEnd', <path d={`M 18 ${shoulderY + 14} L 34 ${shoulderY + 70} L 14 ${shoulderY + 72} L 6 ${shoulderY + 20} Z`} />, mixHex(L.accent, '#000', 0.08))}
          </g>
        )}
        {/* costuras/detalles finos */}
        <g stroke={OUTLINE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85}>
          {!female && <path d={`M -14 ${shoulderY + 70} L ${-10 + hip} ${hipY + 26} M 14 ${shoulderY + 70} L ${10 + hip} ${hipY + 26}`} />}
          {!female && <circle cx={-bw + 34} cy={shoulderY + 110} r={3.5} fill={OUTLINE} />}
          {female && <path d={`M ${-bw + 6} ${shoulderY + 30} Q 0 ${shoulderY + 44} ${bw - 6} ${shoulderY + 30}`} />}
        </g>

        {/* la luz interior: brilla a través de la ropa (pantalla) — el ÚNICO brillo fuerte del personaje */}
        <circle cx={heart.x} cy={heart.y} r={70 * pulse} fill={`url(#${id}-heart)`} opacity={heartGlow} style={{mixBlendMode: 'screen'}} />
        <circle cx={heart.x} cy={heart.y} r={12} fill="#FFFDF2" opacity={heartGlow} />

        {/* cabeza */}
        <g transform={`rotate(${headTilt} 0 ${shoulderY - 4})`}>
          {female && (
            <g>
              {/* moño (detrás) */}
              {lit('bun', <circle cx={HEAD.x - 10} cy={HEAD.y - HEAD.r - 18} r={36} />, L.hair)}
            </g>
          )}
          {lit('head', <path d={headPath} />, glassLit)}
          {/* pelo / gorra */}
          {female ? (
            <g>
              {lit('hair', <path d={`M ${HEAD.x - HEAD.r - 2} ${HEAD.y + 6} C ${HEAD.x - HEAD.r - 8} ${HEAD.y - HEAD.r - 14} ${HEAD.x + HEAD.r + 8} ${HEAD.y - HEAD.r - 14} ${HEAD.x + HEAD.r + 2} ${HEAD.y + 6} C ${HEAD.x + 60} ${HEAD.y - 44} ${HEAD.x + 10} ${HEAD.y - 52} ${HEAD.x - 4} ${HEAD.y - 38} C ${HEAD.x - 24} ${HEAD.y - 52} ${HEAD.x - 64} ${HEAD.y - 40} ${HEAD.x - HEAD.r - 2} ${HEAD.y + 6} Z`} />, L.hair)}
              <path d={`M ${HEAD.x - HEAD.r - 2} ${HEAD.y + 6} C ${HEAD.x - HEAD.r - 8} ${HEAD.y - HEAD.r - 14} ${HEAD.x + HEAD.r + 8} ${HEAD.y - HEAD.r - 14} ${HEAD.x + HEAD.r + 2} ${HEAD.y + 6}`} fill="none" stroke={OUTLINE} strokeWidth={5} />
              {/* pinza dorada + aros */}
              <rect x={HEAD.x + 14} y={HEAD.y - HEAD.r - 30} width={30} height={11} rx={5} fill={L.accent} stroke={OUTLINE} strokeWidth={3} transform={`rotate(-20 ${HEAD.x + 28} ${HEAD.y - HEAD.r - 24})`} />
              {[-1, 1].map((s) => (
                <circle key={s} cx={HEAD.x + s * (HEAD.r - 4)} cy={HEAD.y + 40} r={9} fill="none" stroke={L.accent} strokeWidth={4} />
              ))}
            </g>
          ) : (
            <g>
              {lit('hairM', <path d={`M ${HEAD.x - HEAD.r} ${HEAD.y + 4} C ${HEAD.x - HEAD.r - 4} ${HEAD.y - 40} ${HEAD.x - 50} ${HEAD.y - 60} ${HEAD.x - 20} ${HEAD.y - 52} L ${HEAD.x - HEAD.r + 18} ${HEAD.y + 2} Z`} />, L.hair)}
              {lit('cap', <path d={capPath(HEAD)} />, L.clothes2)}
              <path d={`M ${HEAD.x - HEAD.r + 2} ${HEAD.y - 40} Q ${HEAD.x} ${HEAD.y - 30} ${HEAD.x + HEAD.r + 30} ${HEAD.y - 38}`} fill="none" stroke={OUTLINE} strokeWidth={4} />
              {/* rayas de la gorra (firma) */}
              <g clipPath={`url(#${id}-capclip)`}>
                <defs>
                  <clipPath id={`${id}-capclip`}>
                    <path d={capPath(HEAD)} />
                  </clipPath>
                </defs>
                {[-60, -36, -12, 12, 36, 60].map((dx) => (
                  <path key={dx} d={`M ${HEAD.x + dx} ${HEAD.y - HEAD.r - 30} Q ${HEAD.x + dx * 1.15} ${HEAD.y - 60} ${HEAD.x + dx * 1.3} ${HEAD.y - 34}`} stroke="#8FA6CF" strokeWidth={5} fill="none" opacity={0.75} />
                ))}
              </g>
            </g>
          )}
          {/* brillo especular duro del cristal (lado de la luz) */}
          <path
            d={`M ${HEAD.x + lightSide * 30} ${HEAD.y - 58} Q ${HEAD.x + lightSide * 62} ${HEAD.y - 46} ${HEAD.x + lightSide * 70} ${HEAD.y - 8}`}
            stroke="#FFFFFF"
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
            opacity={female ? 0 : 0}
          />
          <ellipse cx={HEAD.x + lightSide * 52} cy={HEAD.y + 6} rx={7} ry={16} fill="#FFFFFF" opacity={0.85} transform={`rotate(${lightSide * -18} ${HEAD.x + lightSide * 52} ${HEAD.y + 6})`} />
          <g clipPath={`url(#${id}-litside)`} filter={`url(#${id}-neon)`} opacity={0.9}>
            <path d={headPath} fill="none" stroke={mixHex(L.neon, lightCol, 0.45)} strokeWidth={4} />
          </g>
          {face && <RigFace spec={face} t={t} seed={`toon-${who}`} uid={`${id}-face`} headPath={headPath} cx={HEAD.x - 2} cy={HEAD.y + 14} r={56} top={HEAD.y - HEAD.r} bottom={HEAD.y + HEAD.r} halo={undefined} />}
        </g>

        {lit('armF', <path d={tubeFill(af.S, af.E, af.W, female ? 22 : 25)} />, female ? L.clothes2 : glassLit)}
        {lit('handF', <circle cx={af.W.x} cy={af.W.y} r={17} />, glassLit)}

        {/* 3. borde neón SOLO en el lado de la luz (color de la luz del mundo mezclado con el neón del personaje) */}
        <g clipPath={`url(#${id}-litside)`} filter={`url(#${id}-neon)`} opacity={0.9}>
          <g fill="none" stroke={mixHex(L.neon, lightCol, 0.45)}>
            <path d={female ? dress : body} strokeWidth={4} />
          </g>
        </g>
      </g>
    </g>
  );
};

/** Gorra plana (newsboy) con visera hacia +x. */
const capPath = (H: {x: number; y: number; r: number}) =>
  `M ${H.x - H.r - 4} ${H.y - 30} C ${H.x - H.r - 6} ${H.y - H.r - 40} ${H.x + H.r + 10} ${H.y - H.r - 44} ${H.x + H.r + 8} ${H.y - 40} L ${H.x + H.r + 40} ${H.y - 34} Q ${H.x + H.r + 30} ${H.y - 22} ${H.x + H.r - 4} ${H.y - 28} Q ${H.x} ${H.y - 24} ${H.x - H.r - 4} ${H.y - 30} Z`;
