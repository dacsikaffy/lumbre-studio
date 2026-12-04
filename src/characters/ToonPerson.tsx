/**
 * ELENCO MODERNO "TOON GLASS" (dic. 2026) — sustituye al elenco moderno de cristal neón (PersonRig).
 *
 * Construido como las referencias 3D del usuario (docs/REFERENCE_3D_BREAKDOWN.md), con nuestro material:
 *   · cabeza grande (~27 % del alto), cuerpo simple, extremidades en tubo, manos de manopla
 *   · contorno grueso ciruela oscuro + líneas finas entre piezas
 *   · cristal esmerilado de caramelo (piel) + ropa en bloques de color, cada pieza con UNA sombra dura
 *     del lado contrario a la luz del mundo (cel shading)
 *   · luz de borde del color de la luz del mundo SOLO del lado iluminado (dentro del contorno, no neón encima)
 *   · la luz interior (firma del canal) es el único brillo fuerte: atraviesa la ropa
 *   · cada vestuario es un personaje con su objeto de firma (gorra, gafas, barba, aros, diadema…)
 *
 * Usa el MISMO esqueleto que el rig anterior (rigCore): poses, posturas (de rodillas, caminar, agachado),
 * IK de manos y anclajes (getRigAnchors: pecho, cabeza, manos…) siguen funcionando sin tocar los videos.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {SilhouetteRigProps} from '../data/types';
import {useSceneLight} from '../environment/lightContext';
import {mixHex} from '../utils/color';
import {clamp01, loopPhase, type Point} from '../utils/animation';
import {useSvgId} from '../utils/svg';
import {RigFace, faceAt} from './Face';
import {CHEST_CRACKS, armChain, resolveRig} from './rigCore';
import {resolvePose} from './poses';

export const TOON_OUTLINE = '#1D1530';

type Outfit = NonNullable<SilhouetteRigProps['outfit']>;
type Hair = NonNullable<SilhouetteRigProps['hair']>;

/** Cada vestuario es un personaje recurrente con su paleta y objeto de firma. */
export interface Look {
  name: string;
  top: string; // camiseta / vestido / top
  over?: string; // chaleco / chaqueta / rebeca (paneles abiertos)
  sleeves: 'short' | 'long' | 'none' | 'rolled';
  sleeveColor?: string;
  bottom: string; // pantalón o falda
  skirt?: 'dress' | 'skirt';
  shoes: string;
  hair: string;
  defaultHair: Hair;
  accent: string;
  /** Segundo acento (corbata). */
  accent2?: string;
  /** Puño de camisa que asoma bajo la manga larga (traje). */
  cuff?: string;
  extras: ('cap' | 'scarf' | 'glasses' | 'beard' | 'hoops' | 'clip' | 'headband' | 'hood' | 'studs' | 'tie' | 'watch' | 'stubble' | 'collar' | 'pocketSquare' | 'quiff' | 'chain' | 'shadesUp' | 'headphones')[];
}

const LOOKS: Record<'male' | 'female', Partial<Record<Outfit, Look>>> = {
  male: {
    // MATEO — gorra de rayas, bufanda ocre, chaleco tinta abierto, camiseta blanca
    'tshirt-jeans': {name: 'Mateo', top: '#F2EFE8', over: '#2F4A7A', sleeves: 'short', sleeveColor: '#F2EFE8', bottom: '#36415E', shoes: '#3A2A26', hair: '#3B2A22', defaultHair: 'short', accent: '#E0A43A', extras: ['cap', 'scarf']},
    // DANI — sudadera verde con capucha, gafas redondas, pelo rizado
    'hoodie-jeans': {name: 'Dani', top: '#3E8E6E', sleeves: 'long', sleeveColor: '#3E8E6E', bottom: '#3A4A6B', shoes: '#EDEAE2', hair: '#2B1E1A', defaultHair: 'curly', accent: '#F2EFE8', extras: ['glasses', 'hood']},
    // TOMÁS — chaqueta de cuero marrón, barba corta, pelo rapado
    'jacket-jeans': {name: 'Tomás', top: '#E6D3B3', over: '#7A4A2E', sleeves: 'long', sleeveColor: '#7A4A2E', bottom: '#2E3850', shoes: '#2A201C', hair: '#2A1C16', defaultHair: 'buzz', accent: '#C98A4B', extras: ['beard']},
    'top-skirt': undefined,
    dress: undefined,
  },
  female: {
    // SOFÍA — moño alto con pinza dorada, aros, vestido coral, rebeca ciruela
    dress: {name: 'Sofía', top: '#E8665A', over: '#6A3B7A', sleeves: 'long', sleeveColor: '#6A3B7A', bottom: '#E8665A', skirt: 'dress', shoes: '#6A3B7A', hair: '#4A2C2A', defaultHair: 'bun', accent: '#F2C14E', extras: ['hoops', 'clip']},
    // LUCÍA — coleta con diadema, top mostaza, falda verde azulado
    'top-skirt': {name: 'Lucía', top: '#F0B43C', sleeves: 'none', bottom: '#2F8C8C', skirt: 'skirt', shoes: '#2F3A5A', hair: '#6B3A22', defaultHair: 'ponytail', accent: '#E8665A', extras: ['headband', 'studs']},
    // VALE — chaqueta vaquera, top blanco, pelo rizado, pendientes
    'jacket-jeans': {name: 'Vale', top: '#F2EFE8', over: '#4C6FA8', sleeves: 'long', sleeveColor: '#4C6FA8', bottom: '#2E3850', shoes: '#C94F5C', hair: '#2B1E1A', defaultHair: 'curly', accent: '#F2C14E', extras: ['studs']},
    // NOA — sudadera lila, moño bajo, gafas
    'hoodie-jeans': {name: 'Noa', top: '#9B7BD1', sleeves: 'long', sleeveColor: '#9B7BD1', bottom: '#3A4A6B', shoes: '#EDEAE2', hair: '#3B2A22', defaultHair: 'bun', accent: '#F2EFE8', extras: ['glasses']},
    'tshirt-jeans': {name: 'Ana', top: '#F2EFE8', over: '#C94F5C', sleeves: 'short', sleeveColor: '#F2EFE8', bottom: '#36415E', shoes: '#3A2A26', hair: '#4A2C2A', defaultHair: 'long', accent: '#F2C14E', extras: ['hoops']},
  },
};

/** Kit de figurantes: paletas apagadas (no compiten con el elenco) y accesorios al azar, deterministas por semilla. */
const EXTRA_TOPS = ['#C8B8A8', '#8FA8B8', '#B8A0C0', '#D8C080', '#A8C0A0', '#C89890', '#E0D8CC', '#7A8AA8', '#B88A6A', '#98B8B0'];
const EXTRA_BOTTOMS = ['#3A4058', '#4A4A50', '#5A4A40', '#2E3850', '#6A5A70', '#3E5048'];
const EXTRA_HAIR = ['#2B1E1A', '#3B2A22', '#5A3A28', '#1E1A1A', '#7A5A40', '#8A8580'];
const extraLook = (seed: number, sex: 'male' | 'female', base: Look): Look => {
  let s = Math.floor(Math.abs(seed) * 7919 + 17) % 2147483647 || 1;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const top = pick(EXTRA_TOPS);
  const hasOver = !!base.over && rnd() < 0.7;
  const over = hasOver ? pick(EXTRA_TOPS.filter((c) => c !== top)) : undefined;
  const hairs: Hair[] = sex === 'female' ? ['long', 'bun', 'ponytail', 'curly', 'short'] : ['short', 'buzz', 'curly', 'short'];
  const ex: Look['extras'] = [];
  if (rnd() < 0.18) ex.push('glasses');
  if (sex === 'male' && rnd() < 0.25) ex.push('beard');
  if (sex === 'female' && rnd() < 0.3) ex.push('studs');
  return {
    name: 'extra',
    top: base.skirt === 'dress' ? pick(EXTRA_TOPS) : top,
    over,
    sleeves: base.sleeves,
    sleeveColor: base.sleeves === 'none' ? undefined : (over ?? top),
    bottom: base.skirt === 'dress' ? top : pick(EXTRA_BOTTOMS),
    skirt: base.skirt,
    shoes: pick(['#3A2A26', '#2A2A30', '#EDEAE2', '#5A3A2A']),
    hair: pick(EXTRA_HAIR),
    defaultHair: pick(hairs),
    accent: pick(['#E0A43A', '#C8C0B0', '#8AA0B8']),
    extras: ex,
  };
};

/** Piel de cristal por rol (conserva el cian / magenta del canal) y color de la luz interior. */
export const TOON_SKIN: Record<string, {glass: string; glow: string}> = {
  male: {glass: '#CDEFF4', glow: '#22D3EE'},
  female: {glass: '#FBE0EE', glow: '#EE4FD2'},
  shadow: {glass: '#5A5470', glow: '#EF4444'},
  danger: {glass: '#6A4A5A', glow: '#EF4444'},
};

type Pt = Point;
const fx = (n: number) => n.toFixed(1);
const fp = (p: Pt) => `${fx(p.x)} ${fx(p.y)}`;
const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return {x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a)};
};

/** Tubo relleno (con extremos redondos) por una polilínea suavizada a→b→c, anchos w1→w2. */
const tube = (a: Pt, b: Pt, c: Pt, w1: number, w2: number) => {
  const N = 12;
  const pts: Pt[] = [];
  const ws: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    // curva que pasa POR b (codo/rodilla): dos tramos cuadráticos suavizados
    const p = t < 0.5 ? {x: a.x + (b.x - a.x) * t * 2, y: a.y + (b.y - a.y) * t * 2} : {x: b.x + (c.x - b.x) * (t - 0.5) * 2, y: b.y + (c.y - b.y) * (t - 0.5) * 2};
    pts.push(p);
    ws.push((w1 + (w2 - w1) * t) / 2);
  }
  // suavizado de las esquinas (Chaikin ligero)
  for (let it = 0; it < 2; it++) {
    for (let i = 1; i < N; i++) pts[i] = {x: (pts[i - 1].x + pts[i].x * 2 + pts[i + 1].x) / 4, y: (pts[i - 1].y + pts[i].y * 2 + pts[i + 1].y) / 4};
  }
  const nrm = (i: number) => {
    const p = pts[Math.max(0, i - 1)];
    const q = pts[Math.min(N, i + 1)];
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return {x: -(q.y - p.y) / l, y: (q.x - p.x) / l};
  };
  const L = pts.map((p, i) => ({x: p.x + nrm(i).x * ws[i], y: p.y + nrm(i).y * ws[i]}));
  const R = pts.map((p, i) => ({x: p.x - nrm(i).x * ws[i], y: p.y - nrm(i).y * ws[i]}));
  return `M ${fp(L[0])} ${L.slice(1).map((p) => `L ${fp(p)}`).join(' ')} A ${fx(ws[N])} ${fx(ws[N])} 0 0 1 ${fp(R[N])} ${R.slice(0, N)
    .reverse()
    .map((p) => `L ${fp(p)}`)
    .join(' ')} A ${fx(ws[0])} ${fx(ws[0])} 0 0 1 ${fp(L[0])} Z`;
};
const circle = (c: Pt, r: number) => `M ${fx(c.x - r)} ${fx(c.y)} a ${fx(r)} ${fx(r)} 0 1 0 ${fx(r * 2)} 0 a ${fx(r)} ${fx(r)} 0 1 0 ${fx(-r * 2)} 0 Z`;
const ellipse = (c: Pt, rx: number, ry: number) => `M ${fx(c.x - rx)} ${fx(c.y)} a ${fx(rx)} ${fx(ry)} 0 1 0 ${fx(rx * 2)} 0 a ${fx(rx)} ${fx(ry)} 0 1 0 ${fx(-rx * 2)} 0 Z`;
/** Festón (rizos) alrededor de una elipse entre los ángulos a0..a1. */
const scallop = (c: Pt, rx: number, ry: number, a0: number, a1: number, n: number) => {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push({x: c.x + rx * Math.cos(a), y: c.y + ry * Math.sin(a)});
  }
  let d = `M ${fp(pts[0])}`;
  for (let i = 1; i < pts.length; i++) {
    const ch = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    d += ` A ${fx(ch * 0.6)} ${fx(ch * 0.6)} 0 0 1 ${fp(pts[i])}`;
  }
  return d + ' Z';
};

/** Una pieza del personaje: forma rellena + color base; `t` = transformación (inclinación, cabeza). */
interface Piece {
  k: string;
  d: string;
  c: string;
  t?: string;
  /** sin línea fina propia (piezas que ya delimita el contorno). */
  noLine?: boolean;
  /** no proyecta sombra dura (accesorios planos). */
  flat?: boolean;
  /** 0..1 opacidad. */
  o?: number;
}

/**
 * Estilo de dibujo alternativo para otros canales (p. ej. el vinilo mate de Un Día Más). Sin `toonStyle`
 * el personaje se dibuja exactamente como el elenco Toon Glass de siempre.
 */
export interface ToonStyle {
  /** Vestuario completo que sustituye al del elenco (personaje propio del canal). */
  look?: Look;
  /** Color de piel opaco (sustituye al cristal). */
  skin?: string;
  /** Grosor del contorno grueso (0 = sin contorno). Por defecto 15. */
  outline?: number;
  /** Líneas finas entre piezas y costuras. Por defecto true. */
  lines?: boolean;
  /** Cuánto oscurece la sombra dura (0..1). Por defecto 0.38. */
  shade?: number;
  /** Color hacia el que va la sombra. Por defecto ciruela. */
  shadeColor?: string;
  /** Opacidad de la luz de borde. Por defecto 0.55. */
  rim?: number;
  /** Color fijo de la luz de borde (por defecto el de la luz del mundo). */
  rimColor?: string;
  /** Ancho de la luz de borde en unidades locales. Por defecto 9. */
  rimWidth?: number;
  /** La luz interior en el pecho (firma de Lumbre). Por defecto true. */
  innerLight?: boolean;
  /** Brillo especular del cristal en la cabeza. Por defecto true. */
  specular?: boolean;
  /** Rayas de la gorra (firma de Mateo). Por defecto true. */
  capStripes?: boolean;
  /** Color de la gorra. */
  capColor?: string;
  /** Grosor de brazos y piernas (1 = elenco Toon Glass). */
  limbs?: number;
  /** Ancho del torso (1 = elenco Toon Glass). */
  chest?: number;
  /** Orejas visibles (de frente / 3/4). */
  ears?: boolean;
  /** Color del brillo del pelo (raya de luz sobre el peinado). */
  hairSheen?: string;
  /** Cara propia (sustituye a RigFace). Recibe el centro y la vista de la cara. */
  face?: (a: {cx: number; cy: number; t: number; view: 'front' | 'threeQuarter'; spec: import('./Face').RigFaceSpec; seed: string}) => React.ReactNode;
}

export const ToonPerson: React.FC<SilhouetteRigProps & {toonStyle?: ToonStyle}> = (props) => {
  const st = props.toonStyle;
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const {role, x, y, scale = 1, flipHorizontal = false, heartGlow = 0, glowIntensity = 1, crack = 0, tintColor = '#EF4444', tintAmount = 0, visible = 1, layer = 'all'} = props;
  const id = useSvgId('tp');
  const light = useSceneLight();
  if (visible <= 0.001) return null;

  const female = role === 'female';
  const sex: 'male' | 'female' = female ? 'female' : 'male';
  const outfit: Outfit = props.outfit && props.outfit !== 'robe' ? props.outfit : female ? 'dress' : 'tshirt-jeans';
  const baseLook = LOOKS[sex][outfit] ?? LOOKS[sex][female ? 'dress' : 'tshirt-jeans']!;
  const look = st?.look ?? (props.extra !== undefined ? extraLook(props.extra, sex, baseLook) : baseLook);
  const hair: Hair = props.hair ?? look.defaultHair;
  const skin = TOON_SKIN[role] ?? TOON_SKIN.male;
  const profile = props.view === 'profile';
  // 3/4: el cuerpo girado ~45° hacia +x. Los detalles de frente (cara, abertura de la ropa, bufanda, pelo) se
  // desplazan hacia el lado cercano y el hombro/brazo lejano queda detrás del torso.
  const tq = props.view === 'threeQuarter';
  // de espaldas: nuca con pelo, sin cara; la ropa se ve cerrada por detrás
  const backView = props.view === 'back';
  const fo = tq ? 22 : 0;
  const bx = (profile ? 0.72 : props.build === 'slim' ? 0.88 : props.build === 'broad' ? 1.14 : 1) * (tq ? 0.88 : 1);

  // ── esqueleto compartido ──
  const breathCycles = Math.max(1, Math.round((durationInFrames * 0.06) / (Math.PI * 2)));
  const breathW = (breathCycles * Math.PI * 2) / durationInFrames;
  const autoBreath = Math.sin(frame * breathW + x * 0.013);
  const tiltBreath = Math.sin(frame * breathW + x * 0.013 + 0.9) * 1.4;
  const r0 = resolveRig(props, autoBreath * 2.6, autoBreath * 0.6);

  // ── VIDA (animación secundaria automática; `lively: 0` la apaga) ──
  // Cada personaje tiene su propia fase: dos personajes nunca se mueven a la vez.
  const t = frame / fps;
  const lv = props.lively ?? 1;
  const ph = x * 0.0137 + (female ? 1.7 : 0) + outfit.length * 0.9;
  const TAU = Math.PI * 2;
  const still = r0.posture === 'kneeling' ? 0.5 : 1;
  const w = Math.sin((TAU * t) / 3.8 + ph) * lv * still; // cambio de peso de pierna a pierna
  const wLag = Math.sin((TAU * t) / 3.8 + ph - 0.9) * lv * still; // lo que va "detrás" (pelo, falda, bufanda)
  const br = Math.sin((TAU * t) / 3.3 + ph * 1.3) * lv; // respiración
  const faceTL = props.face?.expr ? faceAt(props.face.expr, t) : {sinceChange: 99};
  const sc = faceTL.sinceChange;
  const pop = sc >= 0 && sc < 0.45 ? Math.sin((sc / 0.45) * Math.PI) * (1 - sc / 0.45) * lv : 0; // pop al cambiar de expresión
  const talk = clamp01(props.face?.talk ?? 0) * lv;
  // gesto de mano y cabeceo al hablar: automáticos, o escritos por fotograma (`gesture`, `nod`) si el vídeo los da
  const beat = props.gesture !== undefined ? clamp01(props.gesture) * lv : talk * Math.max(0, Math.sin(t * 2.7 + ph));
  const nod = props.nod !== undefined ? props.nod * lv : talk * Math.sin(t * 5.6 + ph) * 0.5 + talk * Math.sin(t * 2.3 + ph) * 0.5;
  const hipShift = 6 * w;
  /** Brazo en reposo: codo un poco doblado (no cuelga como un palo) + deriva lenta; gesto si habla. */
  const relax = (angle: number, elbow: number, side: -1 | 1, ik: boolean) => {
    if (ik) return {angle, elbow};
    // reposo: brazo un poco abierto y codo doblado hacia fuera (pose "A" de dibujo animado, las manos quedan a los lados)
    const rest = angle < 40 && Math.abs(elbow) < 24;
    const e0 = rest ? 12 + 3 * br : elbow;
    const drift = 3.2 * Math.sin(t * 1.25 + ph + side) * lv + 2 * br;
    const g = side === 1 ? beat : beat * 0.4;
    return {angle: angle + drift + 34 * g + (rest ? 5 : 0), elbow: e0 + 4 * Math.sin(t * 1.05 + ph + side * 2) * lv - 70 * g};
  };
  const aL = relax(r0.leftArm, r0.leftElbow, -1, !!props.leftHandTarget);
  const aR = relax(r0.rightArm, r0.rightElbow, 1, !!props.rightHandTarget);
  const r = {
    ...r0,
    leftArm: aL.angle,
    leftElbow: aL.elbow,
    rightArm: aR.angle,
    rightElbow: aR.elbow,
    lean: r0.lean - 1.6 * w + 2.2 * nod,
    headTilt: r0.headTilt + 2.4 * wLag + 3 * nod - 5 * pop,
    sk: {...r0.sk, shoulderY: r0.sk.shoulderY - 3 * br - (props.shrug ?? 0)},
  };
  const {sk, lean} = r;
  const sy = sk.shoulderY;
  const hy = sk.hipY;
  const hipC = {x: 0, y: hy};
  const LEAN = `translate(${fx(hipShift)} 0) rotate(${fx(lean)} 0 ${fx(hy)})`;

  // ── luz ──
  // lado de la luz en coordenadas locales (+1 = hacia +x del personaje)
  const lightSide = light ? Math.sign((light.x - x) * (flipHorizontal ? -1 : 1) || 1) : -1;
  const lightCol = light ? mixHex(light.color, '#FFFFFF', 0.25) : '#FFFFFF';
  const ambient = light?.ambient ?? '#4B3B7A';
  const li = light ? clamp01(light.intensity) : 0.6;
  const shadeOf = (base: string) => mixHex(mixHex(base, st?.shadeColor ?? '#2A1E4A', st?.shade ?? 0.38), ambient, 0.12);
  const litOf = (base: string) => mixHex(base, lightCol, 0.08 * li);
  const tint = clamp01(tintAmount);
  const glass = mixHex(st?.skin ?? skin.glass, tintColor, tint * 0.5);

  // ── cabeza ──
  const HR = 100;
  const head: Pt = {x: profile ? 8 : 4, y: sy - 92};
  const HT = `${LEAN} translate(0 ${fx(-7 * pop - 3 * Math.abs(nod))}) rotate(${fx(r.headTilt + tiltBreath)} 0 ${fx(sy - 20)}) translate(0 ${fx(sy - 20)}) scale(${(1 + 0.045 * pop).toFixed(4)}) translate(0 ${fx(-(sy - 20))})${props.headScale && props.headScale !== 1 ? ` translate(0 ${fx(sy - 20)}) scale(${props.headScale}) translate(0 ${fx(-(sy - 20))})` : ''}`;
  const headD = ellipse(head, HR, HR * 0.97);

  // ── torso (judía) ──
  const tw = 70 * bx * (st?.chest ?? 1);
  const torsoTop = sy - 18;
  const torso = (w: number, top: number, bottom: number) =>
    `M ${fx(-w + 10)} ${fx(top + 10)} Q 0 ${fx(top - 14)} ${fx(w - 10)} ${fx(top + 10)} Q ${fx(w + 10)} ${fx((top + bottom) / 2)} ${fx(w - 2)} ${fx(bottom - 10)} Q 0 ${fx(bottom + 14)} ${fx(-w + 2)} ${fx(bottom - 10)} Q ${fx(-w - 10)} ${fx((top + bottom) / 2)} ${fx(-w + 10)} ${fx(top + 10)} Z`;
  const torsoD = torso(tw, torsoTop, hy + 26);

  // ── brazos ──
  const pArm = (angle: number, elbow: number) => {
    // perfil: ambos brazos en el plano; doblar hacia el cuerpo = hacia delante
    const S = {x: 4, y: sy + 22};
    const a = elbow < 0 ? angle - 30 : angle;
    const e = Math.abs(elbow);
    const d1 = {x: Math.sin((a * Math.PI) / 180), y: Math.cos((a * Math.PI) / 180)};
    const d2 = {x: Math.sin(((a + e) * Math.PI) / 180), y: Math.cos(((a + e) * Math.PI) / 180)};
    const E = {x: S.x + d1.x * 112, y: S.y + d1.y * 112};
    const W = {x: E.x + d2.x * 104, y: E.y + d2.y * 104};
    return {S, E, W};
  };
  const fArm = (side: 'left' | 'right') => {
    const c = armChain(side, side === 'left' ? r.leftArm : r.rightArm, side === 'left' ? r.leftElbow : r.rightElbow, sk);
    const dx = (side === 'left' ? -1 : 1) * (bx - 1) * 62 + (tq && side === 'left' ? 16 : tq ? 6 : 0);
    return {S: {x: c.S.x * (tq && side === 'left' ? 0.7 : 0.92) + dx, y: c.S.y + 4}, E: {x: c.E.x + dx, y: c.E.y}, W: {x: c.H.x + dx, y: c.H.y}};
  };
  const armL0 = profile ? pArm(r.leftArm, r.leftElbow) : fArm('left');
  const armR0 = profile ? pArm(r.rightArm, r.rightElbow) : fArm('right');
  // Manos a la cara (taparse, secarse una lágrima): la mano va a la cara y el brazo se estira lo justo
  // (con cabeza grande y brazos cortos no llega con ángulos naturales; así lo hacen los dibujos animados).
  const poseV = props.pose ? resolvePose(props.pose) : undefined;
  const fh = clamp01(props.leftHandTarget || props.rightHandTarget ? 0 : poseV?.faceHands ?? 0);
  const fhR = clamp01(Math.max(fh, props.rightHandTarget ? 0 : poseV?.faceHandR ?? 0));
  const faceHand = (a: {S: Pt; E: Pt; W: Pt}, side: -1 | 1, k: number) => {
    if (k <= 0.001) return a;
    const headY = sy - 92 + 22; // altura de las mejillas
    const both = fh > 0.5;
    const T = {x: (profile ? 30 : 0) + side * (profile ? 10 : both ? 26 : 34), y: headY + (both ? 16 : 0)};
    const W = {x: a.W.x + (T.x - a.W.x) * k, y: a.W.y + (T.y - a.W.y) * k};
    // codo: entre hombro y mano, empujado hacia fuera y abajo
    const mid = {x: (a.S.x + W.x) / 2, y: (a.S.y + W.y) / 2};
    const E2 = {x: mid.x + side * 62 * k, y: mid.y + 58 * k};
    return {S: a.S, E: {x: a.E.x + (E2.x - a.E.x) * k, y: a.E.y + (E2.y - a.E.y) * k}, W};
  };
  const armL = faceHand(armL0, -1, fh);
  const armR = faceHand(armR0, 1, fhR);
  // detrás del torso sólo si cuelga casi recto (fuera del torso el orden no se nota); si cruza por delante, delante
  const resting = (angle: number, elbow: number) => angle < 55 && elbow > -12;
  const leftBehind = profile || tq || resting(r.leftArm, r.leftElbow);
  const rightBehind = !profile && resting(r.rightArm, r.rightElbow);
  const armW = (female ? 24 : 27) * (st?.limbs ?? 1);
  const armPieces = (a: {S: Pt; E: Pt; W: Pt}, k: string): Piece[] => {
    const sleeveCol = look.sleeveColor ?? look.top;
    const out: Piece[] = [];
    if (look.sleeves === 'long') {
      out.push({k: `${k}-arm`, d: tube(a.S, a.E, a.W, armW + 4, armW - 1), c: sleeveCol, t: LEAN});
      out.push({k: `${k}-cuff`, d: circle(a.W, armW / 2 + 2), c: look.cuff ?? mixHex(sleeveCol, '#000000', 0.12), t: LEAN, noLine: true});
    } else {
      out.push({k: `${k}-arm`, d: tube(a.S, a.E, a.W, armW, armW - 4), c: glass, t: LEAN});
      if (look.sleeves === 'rolled') {
        const m = {x: a.S.x + (a.E.x - a.S.x) * 0.92, y: a.S.y + (a.E.y - a.S.y) * 0.92};
        out.push({k: `${k}-sleeve`, d: tube(a.S, {x: (a.S.x + m.x) / 2, y: (a.S.y + m.y) / 2}, m, armW + 10, armW + 8), c: sleeveCol, t: LEAN});
        out.push({k: `${k}-roll`, d: circle(m, armW / 2 + 7), c: mixHex(sleeveCol, '#000000', 0.08), t: LEAN, noLine: true});
      } else if (look.sleeves === 'short') {
        const m = {x: a.S.x + (a.E.x - a.S.x) * 0.55, y: a.S.y + (a.E.y - a.S.y) * 0.55};
        out.push({k: `${k}-sleeve`, d: tube(a.S, {x: (a.S.x + m.x) / 2, y: (a.S.y + m.y) / 2}, m, armW + 10, armW + 8), c: sleeveCol, t: LEAN});
      }
    }
    // mano de manopla
    const dir = {x: a.W.x - a.E.x, y: a.W.y - a.E.y};
    const dl = Math.hypot(dir.x, dir.y) || 1;
    const hc = {x: a.W.x + (dir.x / dl) * 10, y: a.W.y + (dir.y / dl) * 10};
    if (k === 'armL' && look.extras.includes('watch')) {
      const wp = {x: a.E.x + (a.W.x - a.E.x) * 0.66, y: a.E.y + (a.W.y - a.E.y) * 0.66};
      out.push({k: `${k}-watch`, d: tube({x: wp.x - (dir.x / dl) * 7, y: wp.y - (dir.y / dl) * 7}, wp, {x: wp.x + (dir.x / dl) * 7, y: wp.y + (dir.y / dl) * 7}, armW + 4, armW + 4), c: look.accent, t: LEAN});
    }
    out.push({k: `${k}-hand`, d: circle(hc, 19), c: glass, t: LEAN});
    return out;
  };

  // ── piernas ──
  const legAmp = profile || r.posture === 'kneeling' ? 1 : 0.25 + 0.75 * clamp01(r.crouch);
  const legChain = (hip: Pt, thigh: number, shin: number) => {
    const a1 = thigh * legAmp;
    const a2 = a1 + shin * legAmp;
    const K = {x: hip.x + Math.sin((a1 * Math.PI) / 180) * 148, y: hip.y + Math.cos((a1 * Math.PI) / 180) * 148};
    const A = {x: K.x + Math.sin((a2 * Math.PI) / 180) * 124, y: K.y + Math.cos((a2 * Math.PI) / 180) * 124};
    return {H: hip, K, A};
  };
  // De frente, sentarse y arrodillarse son geometrías propias (muslo en escorzo, rodillas al suelo); con
  // `sit` / `kneel` continuos se mezclan con las piernas de pie para que la transición no salte.
  const sitA = profile ? 0 : r.sitAmount;
  const kneelA = profile ? 0 : r.kneelAmount;
  const kneelFront = kneelA >= 0.5;
  // Sentado de frente: muslo en escorzo (corto, hacia cámara), rodilla redonda y tibia vertical hasta el suelo.
  const sitFront = !kneelFront && sitA >= 0.5;
  type LegG = {H: Pt; K: Pt; A: Pt};
  const lerpP = (a: Pt, b: Pt, k: number): Pt => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k});
  const lerpL = (a: LegG, b: LegG, k: number): LegG => ({H: lerpP(a.H, b.H, k), K: lerpP(a.K, b.K, k), A: lerpP(a.A, b.A, k)});
  const standG = (sd: number): LegG => {
    const H = {x: sd * 28 * bx + hipShift, y: hy + 10};
    const A = {x: sd * 32 * bx, y: -22};
    return {H, K: {x: (H.x + A.x) / 2 + sd * 4, y: (H.y + A.y) / 2}, A};
  };
  const sitG = (sd: number): LegG => ({H: {x: sd * 28 * bx + hipShift, y: hy + 10}, K: {x: sd * 36 * bx, y: hy + 80}, A: {x: sd * 40 * bx, y: -22}});
  const kneelG = (sd: number): LegG => {
    const H = {x: sd * 26 * bx, y: hy + 10};
    const A = {x: sd * 44 * bx, y: -26};
    return {H, K: {x: (H.x + A.x) / 2, y: (H.y + A.y) / 2}, A};
  };
  const blended = sitA > 0.001 || kneelA > 0.001;
  const legs = blended
    ? [-1, 1].map((sd) => lerpL(lerpL(standG(sd), sitG(sd), sitA), kneelG(sd), kneelA))
    : [legChain({x: profile ? -2 : -28 * bx + (tq ? 10 : 0), y: hy + 10}, sk.legs[0].thigh, sk.legs[0].shin), legChain({x: profile ? 2 : 28 * bx + (tq ? 4 : 0), y: hy + 10}, sk.legs[1].thigh, sk.legs[1].shin)].map((l) => ({
        // la cadera sigue el cambio de peso; los pies se quedan plantados
        H: {x: l.H.x + hipShift, y: l.H.y},
        K: {x: l.K.x + hipShift * 0.5, y: l.K.y},
        A: l.A,
      }))
      // caminar de frente: cada pie se levanta por turnos (si no, parece que se desliza)
      .map((l, i) => {
        if (profile || r.posture !== 'walking') return l;
        const ph = Math.sin(((props.walkPhase ?? 0) + i * 0.5) * Math.PI * 2);
        const lift = Math.max(0, ph);
        const sd = i ? 1 : -1;
        return {H: l.H, K: {x: l.K.x + sd * 6 * lift, y: l.K.y - 26 * lift}, A: {x: l.A.x + sd * 4 * lift, y: l.A.y - 34 * lift}};
      });
  const bareLegs = !!look.skirt;
  const legW = (bareLegs ? 24 : 34) * (st?.limbs ?? 1);
  const legPieces: Piece[] = legs.flatMap((l, i) => {
    const out: Piece[] = [{k: `leg${i}`, d: tube(l.H, l.K, l.A, legW + 2, legW - 4), c: bareLegs ? glass : look.bottom}];
    if (sitFront) out.push({k: `shoe${i}`, d: ellipse({x: l.A.x + (i ? 10 : -10), y: l.A.y - 2}, 34, 20), c: look.shoes});
    else if (kneelFront) out.push({k: `knee${i}`, d: ellipse({x: l.A.x, y: l.A.y + 4}, legW / 2 + 8, 14), c: bareLegs ? glass : look.bottom});
    else if (profile && r.posture === 'kneeling') out.push({k: `shoe${i}`, d: `M ${fp({x: l.A.x + 10, y: l.A.y - 16})} Q ${fp({x: l.A.x - 6, y: l.A.y - 34})} ${fp({x: l.A.x - 26, y: l.A.y - 24})} L ${fp({x: l.A.x - 32, y: l.A.y + 8})} Q ${fp({x: l.A.x - 12, y: l.A.y + 16})} ${fp({x: l.A.x + 10, y: l.A.y + 8})} Z`, c: look.shoes});
    else out.push({k: `shoe${i}`, d: profile ? ellipse({x: l.A.x + 14, y: l.A.y - 4}, 34, 16) : ellipse({x: l.A.x + (i ? 8 : -8), y: l.A.y - 4}, 30, 17), c: look.shoes});
    return out;
  });
  // De rodillas de frente: las tibias van hacia atrás (se ven asomando por fuera de las rodillas, en escorzo)
  // con las suelas mirando a cámara: así se lee "de rodillas" y no "en cuclillas".
  const kneelSoles: Piece[] = kneelFront
    ? [-1, 1].flatMap((sd) => {
        const K = {x: sd * 44 * bx, y: -30};
        const F = {x: sd * 84 * bx, y: -70};
        return [
          {k: `shin${sd}`, d: tube(K, {x: (K.x + F.x) / 2, y: (K.y + F.y) / 2 + 4}, F, legW - 2, legW - 8), c: mixHex(bareLegs ? glass : look.bottom, '#2A1E4A', 0.18)},
          {k: `sole${sd}`, d: ellipse({x: F.x + sd * 6, y: F.y - 4}, 15, 22), c: look.shoes, t: `rotate(${sd * -24} ${fx(F.x + sd * 6)} ${fx(F.y - 4)})`},
        ];
      })
    : [];

  // ── ropa ──
  const clothes: Piece[] = [];
  const sw = (n: number) => n * bx;
  const hem = -9 * wLag; // el bajo va con retraso respecto a la cadera
  // sentada de frente: el bajo sube a las rodillas y se recoge sobre el regazo
  const sitHem = sitFront ? sitA : 0;
  if (look.skirt === 'dress') {
    const flare = 58 * bx * (1 - 0.55 * sitHem);
    const hemY = hy + 150 - 62 * sitHem;
    clothes.push({k: 'dress', d: `M ${fx(-tw + 10)} ${fx(torsoTop + 10)} Q 0 ${fx(torsoTop - 12)} ${fx(tw - 10)} ${fx(torsoTop + 10)} Q ${fx(tw + 8)} ${fx(hy - 60)} ${fx(tw + flare + hem)} ${fx(hemY)} Q ${fx(hem)} ${fx(hemY + 22 - 12 * sitHem)} ${fx(-tw - flare + hem)} ${fx(hemY)} Q ${fx(-tw - 8)} ${fx(hy - 60)} ${fx(-tw + 10)} ${fx(torsoTop + 10)} Z`, c: look.top, t: LEAN});
  } else {
    clothes.push({k: 'top', d: torsoD, c: look.top, t: LEAN});
    if (look.skirt === 'skirt') {
      const sh = hy + 128 - 40 * sitHem;
      const sf = 44 * (1 - 0.5 * sitHem);
      clothes.push({k: 'skirt', d: `M ${fx(-tw + 2)} ${fx(hy - 10)} L ${fx(tw - 2)} ${fx(hy - 10)} Q ${fx(tw + 20)} ${fx(hy + 60)} ${fx(tw + sf + hem)} ${fx(sh)} Q ${fx(hem)} ${fx(sh + 18 - 8 * sitHem)} ${fx(-tw - sf + hem)} ${fx(sh)} Q ${fx(-tw - 20)} ${fx(hy + 60)} ${fx(-tw + 2)} ${fx(hy - 10)} Z`, c: look.bottom, t: LEAN});
    } else {
      // cadera del pantalón (une torso y piernas)
      clothes.push({k: 'hips', d: `M ${fx(-tw + 4)} ${fx(hy - 24)} L ${fx(tw - 4)} ${fx(hy - 24)} Q ${fx(tw + 4)} ${fx(hy + 20)} ${fx(tw - 10)} ${fx(hy + 34)} L ${fx(-tw + 10)} ${fx(hy + 34)} Q ${fx(-tw - 4)} ${fx(hy + 20)} ${fx(-tw + 4)} ${fx(hy - 24)} Z`, c: look.bottom, t: LEAN, noLine: true});
    }
  }
  if (look.over && !profile && !backView) {
    for (const s of [-1, 1]) {
      const inner = s * 18 + fo * 0.6;
      clothes.push({
        k: `over${s}`,
        d: `M ${fx(s * (tw - 8) + (s < 0 ? fo * 0.3 : 0))} ${fx(torsoTop + 6)} Q ${fx(s * (tw + 12) + (s < 0 ? fo * 0.3 : 0))} ${fx((torsoTop + hy) / 2)} ${fx(s * (tw - 2))} ${fx(hy + (look.skirt ? -10 : 18))} L ${fx(inner + s * 6)} ${fx(hy + (look.skirt ? -6 : 24))} L ${fx(inner)} ${fx(sy + 70)} L ${fx(s * 30)} ${fx(torsoTop - 2)} Z`,
        c: look.over,
        t: LEAN,
      });
    }
  } else if (look.over && (profile || backView)) {
    clothes.push({k: 'overP', d: torso(tw + 4, torsoTop - 2, hy + 30), c: look.over, t: LEAN, o: 1});
  }
  if (look.extras.includes('collar') && !profile && !backView) {
    const cx0 = fo * 0.5;
    for (const sd of [-1, 1]) clothes.push({k: `collar${sd}`, d: `M ${fx(cx0 + sd * 6)} ${fx(torsoTop + 2)} L ${fx(cx0 + sd * 46)} ${fx(torsoTop - 6)} L ${fx(cx0 + sd * 34)} ${fx(torsoTop + 34)} Z`, c: mixHex(look.top, '#FFFFFF', 0.3), t: LEAN});
  }
  if (look.extras.includes('tie') && !profile && !backView) {
    const tx = fo * 0.5 + 4;
    const ty = torsoTop + 22; // loosened: the knot sits low, under an open collar
    clothes.push({k: 'tieKnot', d: `M ${fx(tx - 13)} ${fx(ty)} L ${fx(tx + 13)} ${fx(ty)} L ${fx(tx + 8)} ${fx(ty + 22)} L ${fx(tx - 8)} ${fx(ty + 22)} Z`, c: mixHex(look.accent2 ?? '#1F2430', '#000000', 0.1), t: LEAN});
    clothes.push({k: 'tie', d: `M ${fx(tx - 8)} ${fx(ty + 22)} L ${fx(tx + 8)} ${fx(ty + 22)} L ${fx(tx + 20 + 3 * wLag)} ${fx(hy - 40)} L ${fx(tx + 6 + 3 * wLag)} ${fx(hy - 22)} L ${fx(tx - 10 + 3 * wLag)} ${fx(hy - 42)} Z`, c: look.accent2 ?? '#1F2430', t: LEAN});
  }
  if (look.extras.includes('pocketSquare') && !profile && !backView) {
    const px = -tw + 34 + fo * 0.3;
    const py = sy + 62;
    clothes.push({k: 'pocket', d: `M ${fx(px - 16)} ${fx(py)} L ${fx(px + 16)} ${fx(py)}`, c: look.over ?? look.top, t: LEAN, flat: true});
    clothes.push({k: 'square', d: `M ${fx(px - 14)} ${fx(py + 2)} L ${fx(px - 8)} ${fx(py - 14)} L ${fx(px - 1)} ${fx(py - 6)} L ${fx(px + 6)} ${fx(py - 16)} L ${fx(px + 14)} ${fx(py + 2)} Z`, c: look.accent, t: LEAN, flat: true});
  }
  if (look.extras.includes('chain') && !profile && !backView) {
    // a gold chain over an open collar (First Frame: the guru)
    const cx0 = fo * 0.5;
    clothes.push({k: 'chain', d: `M ${fx(cx0 - 34)} ${fx(torsoTop + 2)} Q ${fx(cx0)} ${fx(torsoTop + 78)} ${fx(cx0 + 34)} ${fx(torsoTop + 2)} L ${fx(cx0 + 28)} ${fx(torsoTop + 2)} Q ${fx(cx0)} ${fx(torsoTop + 66)} ${fx(cx0 - 28)} ${fx(torsoTop + 2)} Z`, c: look.accent, t: LEAN, flat: true, noLine: true});
    clothes.push({k: 'chainTag', d: `M ${fx(cx0 - 9)} ${fx(torsoTop + 62)} L ${fx(cx0 + 9)} ${fx(torsoTop + 62)} L ${fx(cx0)} ${fx(torsoTop + 82)} Z`, c: look.accent, t: LEAN, flat: true, noLine: true});
  }
  if (look.extras.includes('headphones') && !profile && !backView) {
    // over-ear headphones resting around the neck
    const cx0 = fo * 0.5;
    clothes.push({k: 'phonesBand', d: `M ${fx(cx0 - 62)} ${fx(torsoTop - 4)} Q ${fx(cx0)} ${fx(torsoTop + 40)} ${fx(cx0 + 62)} ${fx(torsoTop - 4)} L ${fx(cx0 + 54)} ${fx(torsoTop - 4)} Q ${fx(cx0)} ${fx(torsoTop + 28)} ${fx(cx0 - 54)} ${fx(torsoTop - 4)} Z`, c: '#15161A', t: LEAN, flat: true, noLine: true});
    for (const sd of [-1, 1]) clothes.push({k: `phonesCup${sd}`, d: ellipse({x: cx0 + sd * 60, y: torsoTop + 4}, 22, 26), c: sd < 0 ? '#1C1E24' : look.accent, t: LEAN, flat: true, noLine: true});
  }
  if (look.extras.includes('scarf') && !profile && !backView) {
    clothes.push({k: 'scarf', d: `M ${fx(-sw(46))} ${fx(sy - 12)} Q 4 ${fx(sy + 16)} ${fx(sw(50))} ${fx(sy - 12)} L ${fx(sw(48))} ${fx(sy + 6)} Q 4 ${fx(sy + 34)} ${fx(-sw(44))} ${fx(sy + 6)} Z`, c: look.accent, t: `${LEAN} translate(${fo * 0.5} 0)`});
    clothes.push({k: 'scarfEnd', d: `M 18 ${fx(sy + 12)} L ${fx(34 + 7 * wLag)} ${fx(sy + 76)} L ${fx(12 + 7 * wLag)} ${fx(sy + 78)} L 4 ${fx(sy + 18)} Z`, c: mixHex(look.accent, '#000000', 0.1), t: `${LEAN} translate(${fo * 0.6} 0)`});
  }

  // ── regazo (sentado de frente): muslos en escorzo que reciben la luz desde arriba, rodillas hacia cámara y
  // una sombra bajo ellas; con vestido/falda son las rodillas que asoman bajo la tela ──
  const lap: Piece[] = [];
  if (sitFront && !backView) {
    const lapC = look.skirt === 'dress' ? look.top : look.skirt === 'skirt' ? look.bottom : look.bottom;
    for (const [i, l] of legs.entries()) {
      const kx = l.K.x;
      const ky = l.K.y;
      if (!look.skirt) {
        // muslo: forma corta y ancha de la cadera a la rodilla, con la cara superior iluminada
        lap.push({k: `thigh${i}`, d: ellipse({x: (l.H.x + kx) / 2, y: (l.H.y + ky) / 2 + 2}, legW / 2 + 7, (ky - l.H.y) / 2 + 8), c: mixHex(lapC, '#FFFFFF', 0.08), noLine: true});
      }
      lap.push({k: `knee${i}`, d: ellipse({x: kx, y: ky - 4}, legW / 2 + (look.skirt ? 14 : 7), legW / 2 + (look.skirt ? 9 : 5)), c: mixHex(lapC, '#FFFFFF', 0.12)});
    }
    // sombra bajo las rodillas sobre las tibias
    for (const l of legs) lap.push({k: `kshadow${l.K.x}`, d: ellipse({x: l.K.x, y: l.K.y + legW / 2 + 8}, legW / 2 + 2, 8), c: '#1D1530', o: 0.28, noLine: true});
  }

  // ── pelo, capucha y accesorios de cabeza ──
  const H = head;
  const back: Piece[] = []; // detrás del cuerpo
  const headBack: Piece[] = []; // detrás de la cabeza (encima del cuerpo)
  const headFront: Piece[] = [];
  const hairC = look.hair;
  const capD = `M ${fx(H.x - HR - 6)} ${fx(H.y - 34)} C ${fx(H.x - HR - 8)} ${fx(H.y - HR - 46)} ${fx(H.x + HR + 12)} ${fx(H.y - HR - 50)} ${fx(H.x + HR + 10)} ${fx(H.y - 44)} L ${fx(H.x + HR + 46)} ${fx(H.y - 38)} Q ${fx(H.x + HR + 34)} ${fx(H.y - 24)} ${fx(H.x + HR - 4)} ${fx(H.y - 32)} Q ${fx(H.x)} ${fx(H.y - 28)} ${fx(H.x - HR - 6)} ${fx(H.y - 34)} Z`;
  if (look.extras.includes('hood')) headBack.push({k: 'hood', d: `M ${fx(H.x - HR - 14)} ${fx(H.y + 20)} Q ${fx(H.x - HR - 20)} ${fx(H.y - HR - 20)} ${fx(H.x)} ${fx(H.y - HR - 22)} Q ${fx(H.x + HR + 20)} ${fx(H.y - HR - 20)} ${fx(H.x + HR + 14)} ${fx(H.y + 20)} Q ${fx(H.x + HR + 10)} ${fx(H.y + HR + 30)} ${fx(H.x)} ${fx(H.y + HR + 36)} Q ${fx(H.x - HR - 10)} ${fx(H.y + HR + 30)} ${fx(H.x - HR - 14)} ${fx(H.y + 20)} Z`, c: mixHex(look.top, '#000000', 0.1), t: HT});
  if (hair === 'long') back.push({k: 'hairBack', d: `M ${fx(H.x - HR - 8)} ${fx(H.y - 10)} Q ${fx(H.x - HR - 30)} ${fx(H.y + 140)} ${fx(H.x - HR + 6)} ${fx(sy + 90)} L ${fx(H.x + HR - 6)} ${fx(sy + 90)} Q ${fx(H.x + HR + 30)} ${fx(H.y + 140)} ${fx(H.x + HR + 8)} ${fx(H.y - 10)} Z`, c: hairC, t: HT});
  if (hair === 'ponytail') back.push({k: 'tail', d: `M ${fx(H.x - HR + 30)} ${fx(H.y - 40)} Q ${fx(H.x - HR - 60)} ${fx(H.y + 10)} ${fx(H.x - HR - 30)} ${fx(H.y + 150)} Q ${fx(H.x - HR + 4)} ${fx(H.y + 80)} ${fx(H.x - HR + 50)} ${fx(H.y - 20)} Z`, c: hairC, t: `${HT} rotate(${fx(7 * wLag - 4 * pop)} ${fx(H.x - HR + 40)} ${fx(H.y - 30)})`});
  if (hair === 'bun') headBack.push({k: 'bun', d: circle({x: H.x - 14 + 3 * wLag, y: H.y - HR - 20 + 3 * pop}, 40), c: hairC, t: HT});
  if (hair === 'curly') headBack.push({k: 'curlsBack', d: scallop({x: H.x, y: H.y - 10}, HR + 22, HR + 18, Math.PI * 0.82, Math.PI * 2.18, 13), c: hairC, t: HT});

  if (st?.ears && !profile && !backView)
    for (const sd of tq ? [-1] : [-1, 1]) headBack.push({k: `ear${sd}`, d: ellipse({x: H.x + sd * (HR - 2) + (tq ? 10 : 0), y: H.y + 20}, 17, 24), c: glass, t: HT});
  const fringe = (depth: number) =>
    `M ${fx(H.x - HR - 2)} ${fx(H.y + 10)} C ${fx(H.x - HR - 8)} ${fx(H.y - HR - 18)} ${fx(H.x + HR + 8)} ${fx(H.y - HR - 18)} ${fx(H.x + HR + 2)} ${fx(H.y + 10)} C ${fx(H.x + 70)} ${fx(H.y - depth)} ${fx(H.x + 14)} ${fx(H.y - depth - 12)} ${fx(H.x - 2)} ${fx(H.y - depth + 4)} C ${fx(H.x - 26)} ${fx(H.y - depth - 10)} ${fx(H.x - 74)} ${fx(H.y - depth + 6)} ${fx(H.x - HR - 2)} ${fx(H.y + 10)} Z`;
  if (look.extras.includes('cap')) {
    headFront.push({k: 'hairSide', d: `M ${fx(H.x - HR)} ${fx(H.y + 4)} C ${fx(H.x - HR - 4)} ${fx(H.y - 40)} ${fx(H.x - 60)} ${fx(H.y - 64)} ${fx(H.x - 26)} ${fx(H.y - 58)} L ${fx(H.x - HR + 22)} ${fx(H.y + 2)} Z`, c: hairC, t: `${HT} translate(${fo * 0.35} 0)`});
    headFront.push({k: 'cap', d: capD, c: st?.capColor ?? '#36415E', t: HT});
  } else if (hair === 'slick') {
    // peinado hacia atrás con volumen arriba y raya al lado: frente despejada
    headFront.push({k: 'slick', d: `M ${fx(H.x - HR + 2)} ${fx(H.y - 6)} C ${fx(H.x - HR - 16)} ${fx(H.y - HR - 70)} ${fx(H.x + HR + 30)} ${fx(H.y - HR - 80)} ${fx(H.x + HR - 2)} ${fx(H.y - 8)} C ${fx(H.x + HR - 18)} ${fx(H.y - 52)} ${fx(H.x + 30)} ${fx(H.y - 76)} ${fx(H.x - 20)} ${fx(H.y - 66)} C ${fx(H.x - 60)} ${fx(H.y - 58)} ${fx(H.x - HR + 8)} ${fx(H.y - 40)} ${fx(H.x - HR + 2)} ${fx(H.y - 6)} Z`, c: hairC, t: `${HT} translate(${fo * 0.35} 0)`});
    if (look.extras.includes('quiff')) headFront.push({k: 'quiff', d: ellipse({x: H.x + 14, y: H.y - HR + 6}, 72, 36), c: hairC, t: `${HT} translate(${fo * 0.35} 0) rotate(-6 ${fx(H.x)} ${fx(H.y - HR)})`, noLine: true});
    if (st?.hairSheen) headFront.push({k: 'slickSheen', d: `M ${fx(H.x - 46)} ${fx(H.y - HR - 6)} C ${fx(H.x - 10)} ${fx(H.y - HR - 38)} ${fx(H.x + 40)} ${fx(H.y - HR - 38)} ${fx(H.x + 70)} ${fx(H.y - HR - 6)} C ${fx(H.x + 30)} ${fx(H.y - HR - 22)} ${fx(H.x - 10)} ${fx(H.y - HR - 22)} ${fx(H.x - 46)} ${fx(H.y - HR - 6)} Z`, c: st.hairSheen, t: `${HT} translate(${fo * 0.35} 0)`, flat: true, noLine: true, o: 0.55});
  } else if (hair === 'buzz') {
    headFront.push({k: 'buzz', d: `M ${fx(H.x - HR + 2)} ${fx(H.y - 18)} C ${fx(H.x - HR)} ${fx(H.y - HR - 14)} ${fx(H.x + HR)} ${fx(H.y - HR - 14)} ${fx(H.x + HR - 2)} ${fx(H.y - 18)} C ${fx(H.x + 60)} ${fx(H.y - 56)} ${fx(H.x - 60)} ${fx(H.y - 56)} ${fx(H.x - HR + 2)} ${fx(H.y - 18)} Z`, c: hairC, t: `${HT} translate(${fo * 0.35} 0)`, o: 0.92});
  } else if (hair === 'curly') {
    headFront.push({k: 'curls', d: scallop({x: H.x, y: H.y - 40}, HR + 6, 62, Math.PI * 1.02, Math.PI * 1.98, 8), c: hairC, t: `${HT} translate(${fo * 0.35} 0)`});
  } else {
    headFront.push({k: 'fringe', d: fringe(hair === 'short' ? 44 : 40), c: hairC, t: `${HT} translate(${fo * 0.35} 0)`});
  }
  if (backView && !look.extras.includes('cap')) headFront.push({k: 'nape', d: `M ${fx(H.x - HR - 4)} ${fx(H.y + 30)} C ${fx(H.x - HR - 10)} ${fx(H.y - HR - 20)} ${fx(H.x + HR + 10)} ${fx(H.y - HR - 20)} ${fx(H.x + HR + 4)} ${fx(H.y + 30)} Q ${fx(H.x)} ${fx(H.y + (hair === 'buzz' ? 40 : 70))} ${fx(H.x - HR - 4)} ${fx(H.y + 30)} Z`, c: hairC, t: HT});
  if (backView && look.extras.includes('cap')) headFront.push({k: 'napeHair', d: `M ${fx(H.x - HR + 6)} ${fx(H.y - 20)} Q ${fx(H.x)} ${fx(H.y + 34)} ${fx(H.x + HR - 6)} ${fx(H.y - 20)} Z`, c: hairC, t: HT});
  if (look.extras.includes('headband')) headFront.push({k: 'band', d: `M ${fx(H.x - HR + 2)} ${fx(H.y - 46)} Q ${fx(H.x)} ${fx(H.y - HR - 26)} ${fx(H.x + HR - 2)} ${fx(H.y - 46)} L ${fx(H.x + HR - 8)} ${fx(H.y - 30)} Q ${fx(H.x)} ${fx(H.y - HR - 8)} ${fx(H.x - HR + 8)} ${fx(H.y - 30)} Z`, c: look.accent, t: `${HT} translate(${fo * 0.35} 0)`});
  if (look.extras.includes('clip')) headFront.push({k: 'clip', d: `M ${fx(H.x + 20)} ${fx(H.y - HR - 22)} l 34 -10 l 4 12 l -34 10 Z`, c: look.accent, t: HT, flat: true});
  if (look.extras.includes('shadesUp') && !backView) {
    // sunglasses pushed up on the hair (First Frame: the guru)
    for (const dx of profile ? [10] : tq ? [0, 46] : [-30, 30]) headFront.push({k: `shade${dx}`, d: ellipse({x: H.x + dx, y: H.y - HR + 14}, 27, 16), c: '#121317', t: `${HT} translate(${fo * 0.35} 0)`, flat: true, noLine: true});
    if (!profile) headFront.push({k: 'shadeBridge', d: `M ${fx(H.x - 6 + (tq ? 22 : 0))} ${fx(H.y - HR + 10)} L ${fx(H.x + 6 + (tq ? 22 : 0))} ${fx(H.y - HR + 10)} L ${fx(H.x + 6 + (tq ? 22 : 0))} ${fx(H.y - HR + 16)} L ${fx(H.x - 6 + (tq ? 22 : 0))} ${fx(H.y - HR + 16)} Z`, c: '#121317', t: `${HT} translate(${fo * 0.35} 0)`, flat: true, noLine: true});
  }
  if (look.extras.includes('stubble') && !backView)
    headFront.push({
      k: 'stubble',
      d: `M ${fx(H.x - HR + 8)} ${fx(H.y + 22)} Q ${fx(H.x - HR + 18)} ${fx(H.y + HR - 2)} ${fx(H.x + 2)} ${fx(H.y + HR + 2)} Q ${fx(H.x + HR - 18)} ${fx(H.y + HR - 2)} ${fx(H.x + HR - 8)} ${fx(H.y + 22)} Q ${fx(H.x + HR - 22)} ${fx(H.y + 70)} ${fx(H.x + 2)} ${fx(H.y + 68)} Q ${fx(H.x - HR + 22)} ${fx(H.y + 70)} ${fx(H.x - HR + 8)} ${fx(H.y + 22)} Z`,
      c: hairC,
      t: `${HT} translate(${fo * 0.45} 0)`,
      o: 0.32,
      flat: true,
      noLine: true,
    });
  if (look.extras.includes('beard'))
    headFront.push({
      k: 'beard',
      // barba de mandíbula: sigue el borde inferior de la cabeza y deja libre la boca
      d: `M ${fx(H.x - HR + 4)} ${fx(H.y + 18)} Q ${fx(H.x - HR + 16)} ${fx(H.y + HR + 4)} ${fx(H.x + 2)} ${fx(H.y + HR + 12)} Q ${fx(H.x + HR - 14)} ${fx(H.y + HR + 4)} ${fx(H.x + HR - 4)} ${fx(H.y + 18)} Q ${fx(H.x + HR - 18)} ${fx(H.y + 74)} ${fx(H.x + 40)} ${fx(H.y + 84)} Q ${fx(H.x + 2)} ${fx(H.y + 74)} ${fx(H.x - 36)} ${fx(H.y + 84)} Q ${fx(H.x - HR + 18)} ${fx(H.y + 74)} ${fx(H.x - HR + 4)} ${fx(H.y + 18)} Z`,
      c: hairC,
      t: `${HT} translate(${fo * 0.45} 0)`,
    });

  // ── orden de pintura ──
  const showArms = layer !== 'body';
  const showBody = layer !== 'arms';
  const bodyPieces: Piece[] = [
    ...back,
    ...(showArms && leftBehind ? armPieces(armL, 'armL') : []),
    ...(showArms && rightBehind ? armPieces(armR, 'armR') : []),
    ...(showBody ? [...kneelSoles, ...legPieces, ...clothes, ...lap, ...headBack, {k: 'head', d: headD, c: glass, t: HT}, ...headFront] : []),
    ...(showArms && !leftBehind ? armPieces(armL, 'armL') : []),
    ...(showArms && !rightBehind ? armPieces(armR, 'armR') : []),
  ];

  const shift = {x: 16 * lightSide, y: -9};
  const glow = clamp01(glowIntensity);
  const heart = typeof heartGlow === 'boolean' ? (heartGlow ? 1 : 0) : clamp01(heartGlow);
  const heartCol = props.heartColor ?? skin.glow;
  const pulse = (Math.sin(loopPhase(frame, durationInFrames, 30) * Math.PI * 2) + 1) / 2;
  const ring = loopPhase(frame, durationInFrames, 60);
  const chest = rot({x: profile ? 10 : fo * 0.4, y: sy + 80}, hipC, lean);
  const faceSpec = props.face ?? {expr: 'neutral' as const};

  const pieceEl = (p: Piece, fill: string, extra: React.SVGProps<SVGPathElement> = {}) => <path key={p.k} d={p.d} transform={p.t} fill={fill} {...extra} />;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * (flipHorizontal ? -1 : 1) * (props.squashX ?? 1)} ${scale})`} opacity={visible}>
      <defs>
        <radialGradient id={`${id}-heart`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="28%" stopColor={mixHex(heartCol, '#FFF6D8', 0.45)} stopOpacity={0.9} />
          <stop offset="100%" stopColor={heartCol} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-core`}>
          <stop offset="0%" stopColor={mixHex(skin.glow, '#FFFFFF', 0.5)} stopOpacity={0.55} />
          <stop offset="100%" stopColor={skin.glow} stopOpacity={0} />
        </radialGradient>
        {/* luz de borde: silueta − silueta desplazada en contra de la luz = media luna en el lado iluminado */}
        <mask id={`${id}-rim`} maskUnits="userSpaceOnUse" x={-600} y={-1000} width={1200} height={1200}>
          <g fill="#FFFFFF">{bodyPieces.map((p) => pieceEl(p, '#FFFFFF'))}</g>
          <g fill="#000000" transform={`translate(${-(st?.rimWidth ?? 9) * lightSide} ${((st?.rimWidth ?? 9) * 5) / 9})`}>
            {bodyPieces.map((p) => pieceEl(p, '#000000'))}
          </g>
        </mask>
        {bodyPieces.map((p) => (
          <clipPath key={p.k} id={`${id}-c-${p.k}`}>
            <path d={p.d} transform={p.t} />
          </clipPath>
        ))}
      </defs>

      {/* sombra de contacto */}
      {showBody && (
        <g>
          <ellipse cx={0} cy={0} rx={(r.posture === 'kneeling' ? 130 : 96) * bx} ry={17} fill="#120A1E" opacity={0.42} />
          <ellipse cx={0} cy={0} rx={58 * bx} ry={9} fill="#120A1E" opacity={0.32} />
        </g>
      )}

      {/* 1. contorno grueso */}
      {(st?.outline ?? 15) > 0 && (
        <g stroke={TOON_OUTLINE} strokeWidth={st?.outline ?? 15} strokeLinejoin="round">
          {bodyPieces.map((p) => pieceEl(p, TOON_OUTLINE))}
        </g>
      )}

      {/* 2. piezas con sombra dura + línea fina */}
      {bodyPieces.map((p) => (
        <g key={p.k} opacity={p.o ?? 1}>
          {p.flat ? (
            pieceEl(p, p.c)
          ) : (
            <g clipPath={`url(#${id}-c-${p.k})`}>
              <rect x={-600} y={-1000} width={1200} height={1200} fill={shadeOf(p.c)} />
              <g transform={`translate(${shift.x} ${shift.y})`}>{pieceEl(p, litOf(p.c))}</g>
            </g>
          )}
          {!p.noLine && st?.lines !== false && pieceEl(p, 'none', {stroke: TOON_OUTLINE, strokeWidth: 3.2, strokeLinejoin: 'round', opacity: 0.9})}
        </g>
      ))}

      {/* costuras y detalles finos */}
      {showBody && st?.lines !== false && (
        <g stroke={TOON_OUTLINE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} transform={LEAN}>
          {!look.skirt && <path d={`M ${fx(-tw + 6)} ${fx(hy - 22)} L ${fx(tw - 6)} ${fx(hy - 22)}`} />}
          {outfit === 'hoodie-jeans' && <path d={`M -42 ${fx(hy - 52)} Q 0 ${fx(hy - 40)} 42 ${fx(hy - 52)} M -10 ${fx(sy + 4)} L -12 ${fx(sy + 52)} M 12 ${fx(sy + 4)} L 14 ${fx(sy + 52)}`} />}
          {look.skirt === 'dress' && <path d={`M ${fx(-tw + 6)} ${fx(hy - 40)} Q 0 ${fx(hy - 28)} ${fx(tw - 6)} ${fx(hy - 40)}`} />}
        </g>
      )}

      {/* 3. luz de borde del mundo (dentro del contorno, sólo en el lado iluminado) */}
      {(light || st?.rimColor) && (
        <rect x={-600} y={-1000} width={1200} height={1200} fill={st?.rimColor ?? lightCol} opacity={(st?.rim ?? 0.55) * (st?.rimColor ? 1 : li)} mask={`url(#${id}-rim)`} />
      )}

      {/* tinte temporal (dolor, etc.) */}
      {tint > 0.01 && (
        <g opacity={0.28 * tint} style={{mixBlendMode: 'multiply'}}>
          {bodyPieces.map((p) => pieceEl(p, tintColor))}
        </g>
      )}

      {/* 4. la luz interior: atraviesa la ropa */}
      {showBody && st?.innerLight !== false && (
        <g style={{mixBlendMode: 'screen'}}>
          <circle cx={chest.x} cy={chest.y} r={110} fill={`url(#${id}-core)`} opacity={0.35 + 0.35 * glow} />
          <circle cx={chest.x} cy={chest.y} r={10} fill="#FFFDF2" opacity={0.2 + 0.3 * glow + 0.5 * (typeof heartGlow === "number" ? clamp01(heartGlow) : heartGlow ? 1 : 0)} />
          {heart > 0.001 && (
            <>
              <circle cx={chest.x} cy={chest.y} r={56 + 16 * pulse} fill={`url(#${id}-heart)`} opacity={heart} />
              <circle cx={chest.x} cy={chest.y} r={22 + 90 * ring} fill="none" stroke={heartCol} strokeWidth={5 * (1 - ring)} opacity={heart * (1 - ring)} />
            </>
          )}
        </g>
      )}
      {crack > 0.001 && showBody && (
        <g transform={`translate(${fx(chest.x)} ${fx(chest.y)})`}>
          {CHEST_CRACKS.map((c, i) => {
            const reveal = clamp01(crack * 1.6 - i * 0.15);
            return reveal > 0 ? <path key={i} d={c} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - reveal} fill="none" stroke="#FFF1F2" strokeWidth={4} strokeLinecap="round" /> : null;
          })}
        </g>
      )}

      {/* rayas de la gorra (firma de Mateo): el recorte ya lleva la transformación de la cabeza */}
      {showBody && look.extras.includes('cap') && st?.capStripes !== false && (
        <g clipPath={`url(#${id}-c-cap)`} stroke="#8FA6CF" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round">
          <g transform={HT}>
            {[-66, -40, -14, 12, 38, 64].map((dx) => (
              <path key={dx} d={`M ${fx(H.x + dx)} ${fx(H.y - HR - 40)} Q ${fx(H.x + dx * 1.12)} ${fx(H.y - 70)} ${fx(H.x + dx * 1.25)} ${fx(H.y - 30)}`} />
            ))}
          </g>
        </g>
      )}

      {/* 5. cara, brillo especular del cristal y accesorios encima de la cara */}
      {showBody && (
        <g transform={HT}>
          {st?.specular !== false && <ellipse cx={H.x + lightSide * 58} cy={H.y - 4} rx={8} ry={19} fill="#FFFFFF" opacity={0.8} transform={`rotate(${-18 * lightSide} ${fx(H.x + lightSide * 58)} ${fx(H.y - 4)})`} />}
          {!backView && st?.face && st.face({cx: H.x + (profile ? 22 : tq ? 22 : 2), cy: H.y + 18, t: frame / fps, view: profile || tq ? 'threeQuarter' : 'front', spec: faceSpec, seed: `${role}-${look.name}`})}
          {!backView && !st?.face && <RigFace
            spec={faceSpec}
            t={frame / fps}
            seed={`${role}-${outfit}-${props.extra ?? ''}`}
            uid={`${id}-face`}
            headPath={headD}
            cx={H.x + (profile ? 22 : tq ? 22 : 2)}
            cy={H.y + 18}
            r={64}
            top={H.y - HR}
            bottom={H.y + HR}
            view={profile || tq ? 'threeQuarter' : 'front'}
          />}
          {look.extras.includes('glasses') && !backView && (
            <g fill="none" stroke={TOON_OUTLINE} strokeWidth={4.5}>
              {(profile ? [-6, 34] : tq ? [6, 44] : [-22, 26]).map((dx, i) => (
                <g key={i}>
                  <circle cx={H.x + dx} cy={H.y + 22} r={(profile || tq) && i === 0 ? 14 : 19} fill="#FFFFFF" fillOpacity={0.12} />
                  <path d={`M ${fx(H.x + dx - 8)} ${fx(H.y + 12)} l 6 -4`} stroke="#FFFFFF" strokeWidth={3} opacity={0.8} />
                </g>
              ))}
              <path d={`M ${fx(H.x + (profile ? 8 : tq ? 20 : -3))} ${fx(H.y + 20)} q 5 -5 10 0`} />
            </g>
          )}
          {(look.extras.includes('hoops') || look.extras.includes('studs')) &&
            (profile ? [-1] : tq ? [1] : [-1, 1]).map((s) => {
              const ex = H.x + s * (HR - 6);
              return look.extras.includes('hoops') ? (
                <circle key={s} cx={ex} cy={H.y + 52} r={11} fill="none" stroke={look.accent} strokeWidth={4.5} />
              ) : (
                <circle key={s} cx={ex} cy={H.y + 40} r={5} fill={look.accent} stroke={TOON_OUTLINE} strokeWidth={2} />
              );
            })}
        </g>
      )}

      {/* manos sobre la cara (taparse / secarse una lágrima): por encima de los rasgos */}
      {showBody &&
        ([
          [armL, fh],
          [armR, fhR],
        ] as const).map(([a, k], i) =>
          k > 0.5 ? (
            <g key={`fh${i}`} transform={LEAN} opacity={Math.min(1, (k - 0.5) * 4)}>
              <path d={tube(a.E, {x: (a.E.x + a.W.x) / 2, y: (a.E.y + a.W.y) / 2}, a.W, armW + (look.sleeves === 'long' ? 4 : 0), armW - 2)} fill={look.sleeves === 'long' ? look.sleeveColor ?? look.top : glass} stroke={TOON_OUTLINE} strokeWidth={5} strokeLinejoin="round" />
              <circle cx={a.W.x} cy={a.W.y} r={21} fill={glass} stroke={TOON_OUTLINE} strokeWidth={6} />
              <circle cx={a.W.x - 6} cy={a.W.y - 7} r={5} fill="#FFFFFF" opacity={0.7} />
            </g>
          ) : null,
        )}
    </g>
  );
};
