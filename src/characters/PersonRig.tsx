import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {SilhouetteRigProps} from '../data/types';
import {ROLE_PALETTES} from '../utils/theme';
import {mixHex, withAlpha} from '../utils/color';
import {clamp01, loopPhase, rotatePoint, type Point} from '../utils/animation';
import {useSvgId} from '../utils/svg';
import {GlowFilter} from '../components/GlowFilter';
import {useSceneLight} from '../environment/lightContext';
import {RigFace} from './Face';
import {CHEST_CRACKS, armChain, f, n, resolveRig, taper3, type LegPose} from './rigCore';

/*
 * ELENCO MODERNO — personas de cristal con contorno neón (referencias del usuario, nov. 2026).
 *   · proporciones reales, cabeza sin rasgos (línea de pelo y orejas), manos con dedos
 *   · vestuario: 'tshirt-jeans' (camiseta manga larga + vaqueros) o 'dress' (vestido sin mangas)
 *   · vista 'front' o 'profile' (perfil: caminata natural, brazos y piernas en el plano)
 *   · firma del canal: la luz interior en el pecho
 * Comparte esqueleto, poses, IK y luz de escena con el rig de túnica (rigCore).
 */

const THIGH = 148;
const SHIN = 124;

const legChain = (hip: Point, leg: LegPose, amp: number) => {
  const a1 = leg.thigh * amp;
  const a2 = a1 + leg.shin * amp;
  const d1 = {x: Math.sin((a1 * Math.PI) / 180), y: Math.cos((a1 * Math.PI) / 180)};
  const d2 = {x: Math.sin((a2 * Math.PI) / 180), y: Math.cos((a2 * Math.PI) / 180)};
  const K = {x: hip.x + d1.x * THIGH, y: hip.y + d1.y * THIGH};
  const A = {x: K.x + d2.x * SHIN, y: K.y + d2.y * SHIN};
  return {H: hip, K, A, d2};
};

/** Cadena de brazo en perfil: ambos brazos en el plano, ángulo positivo = hacia delante (+x). */
const profileArm = (S: Point, angle: number, elbow: number) => {
  const r = Math.PI / 180;
  const d1 = {x: Math.sin(angle * r), y: Math.cos(angle * r)};
  const d2 = {x: Math.sin((angle + elbow) * r), y: Math.cos((angle + elbow) * r)};
  const E = {x: S.x + d1.x * 116, y: S.y + d1.y * 116};
  const W = {x: E.x + d2.x * 104, y: E.y + d2.y * 104};
  return {S, E, W, d2};
};

export const PersonRig: React.FC<SilhouetteRigProps> = (props) => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const {
    role,
    x,
    y,
    scale = 1,
    flipHorizontal = false,
    heartGlow = 0,
    glowIntensity = 1,
    crack = 0,
    tintColor = '#EF4444',
    tintAmount = 0,
    visible = 1,
    layer = 'all',
    hemSway = 0,
  } = props;
  const outfit = props.outfit ?? (role === 'female' ? 'dress' : 'tshirt-jeans');
  // Piernas y brazos descubiertos (vestido, top + falda).
  const dress = outfit === 'dress' || outfit === 'top-skirt';
  const skirtTop = outfit === 'top-skirt';
  const hoodie = outfit === 'hoodie-jeans';
  const jacket = outfit === 'jacket-jeans';
  const hair = props.hair ?? (dress ? 'long' : 'short');
  const view = props.view ?? 'front';
  const profile = view === 'profile';
  // Complexión: ensancha/estrecha torso, caderas y piernas (vista frontal).
  const bx = profile ? 1 : props.build === 'slim' ? 0.9 : props.build === 'broad' ? 1.14 : 1;
  const armDx = (bx - 1) * 62;

  const ids = {
    grad: useSvgId('pr-grad'),
    fresnel: useSvgId('pr-fresnel'),
    glow: useSvgId('pr-glow'),
    core: useSvgId('pr-core'),
    heart: useSvgId('pr-heart'),
    crack: useSvgId('pr-crack'),
    shadow: useSvgId('pr-shadow'),
    rim: useSvgId('pr-rim'),
    face: useSvgId('pr-face'),
  };
  const light = useSceneLight();
  if (visible <= 0.001) return null;

  const breathCycles = Math.max(1, Math.round((durationInFrames * 0.06) / (Math.PI * 2)));
  const breathW = (breathCycles * Math.PI * 2) / durationInFrames;
  const autoBreath = Math.sin(frame * breathW + x * 0.013);
  const tiltBreath = Math.sin(frame * breathW + x * 0.013 + 0.9) * 1.4;
  const r = resolveRig(props, autoBreath * 2.6, autoBreath * 0.6);
  const {sk, lean} = r;
  const sy = sk.shoulderY;
  const hy = sk.hipY;
  const hc = sy - 74;
  const U = (px: number, py: number): Point => rotatePoint(px, py, 0, hy, lean);
  const P = (pts: [number, number][]) => pts.map(([a, b]) => f(U(a, b)));

  // ── Material neón ──
  const pal = ROLE_PALETTES[role];
  const tint = clamp01(tintAmount);
  const li = light ? clamp01(light.intensity) : 0;
  const cFrom = mixHex(mixHex(pal.from, light?.ambient ?? pal.from, 0.14 * li), tintColor, tint);
  const cTo = mixHex(mixHex(pal.to, light?.ambient ?? pal.to, 0.1 * li), tintColor, tint * 0.8);
  // Contorno neón saturado (no blanco): color del glow aclarado.
  const cEdge = mixHex(mixHex(pal.glow, '#FFFFFF', 0.38), '#FFE4E6', tint);
  const cGlow = mixHex(mixHex(pal.glow, light?.color ?? pal.glow, 0.35 * li), tintColor, tint);
  const rimColor = light ? mixHex(light.color, '#FFFFFF', 0.3) : cEdge;
  const rimSide = light ? Math.sign((light.x - x) * (flipHorizontal ? -1 : 1) || 1) : -1;
  const glow = clamp01(glowIntensity);
  const heart = typeof heartGlow === 'boolean' ? (heartGlow ? 1 : 0) : clamp01(heartGlow);
  const heartCol = props.heartColor ?? cGlow;
  const pulse = (Math.sin(loopPhase(frame, durationInFrames, 30) * Math.PI * 2) + 1) / 2;
  const ring = loopPhase(frame, durationInFrames, 60);
  const bodyOpacity = (props.opacity ?? (light ? 0.9 : 0.85)) * (0.5 + 0.5 * glow);
  const showBody = layer !== 'arms';
  const showArms = layer !== 'body';

  const stroke = light ? `url(#${ids.rim})` : cEdge;
  const glass = {fill: `url(#${ids.grad})`, stroke, strokeWidth: 3.6, strokeOpacity: 0.95, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const detail = {fill: 'none', stroke: cEdge, strokeWidth: 2.4, strokeOpacity: 0.7, strokeLinecap: 'round' as const};
  const fres = {fill: `url(#${ids.fresnel})`};
  const sway = hemSway + sk.robeSway * 0.6 - lean * 0.5;

  // ── Mano (marco local: origen en la muñeca, +y a lo largo del antebrazo) ──
  const hand = (W: Point, d: Point, thumbSide: number, key: string) => {
    const ang = (Math.atan2(d.y, d.x) * 180) / Math.PI - 90;
    const ts = thumbSide;
    return (
      <g key={key} transform={`translate(${f(W)}) rotate(${ang})`}>
        <path d={`M ${8 * ts} 3 Q ${19 * ts} 7 ${16 * ts} 20 Q ${10 * ts} 19 ${6 * ts} 11 Z`} {...glass} strokeWidth={2.4} />
        <path d="M -9 0 C -11 14 -10 28 -4 34 C 0 37 6 35 9 28 C 11 18 10 8 9 0 Z" {...glass} strokeWidth={2.6} />
        <path d="M -3 22 L -3.5 32 M 2.5 22 L 2.5 32" {...detail} strokeWidth={1.6} />
      </g>
    );
  };

  // ── Piernas ──
  // De frente la caminata se amortigua (no son zancadas laterales), pero arrodillarse/agacharse usa todo el rango.
  const legAmp = profile || r.posture === 'kneeling' ? 1 : 0.25 + 0.75 * clamp01(r.crouch);
  const hipL = profile ? {x: -2, y: hy + 14} : {x: -26 * bx, y: hy + 14};
  const hipR = profile ? {x: 2, y: hy + 14} : {x: 26 * bx, y: hy + 14};
  // De rodillas EN VISTA FRONTAL: muslos rectos hasta las rodillas en el suelo, tibias ocultas detrás,
  // sólo asoman las plantas de los pies (antes se leía como una zancada).
  const kneelFront = !profile && r.posture === 'kneeling';
  // Genuflexión: la pierna lejana apoya la rodilla en el suelo; la cercana levanta la rodilla con el pie plantado.
  const kneelDown = (sd: number) => {
    const H = {x: sd * 24 * bx, y: hy + 14};
    const A = {x: sd * 46 * bx, y: -20};
    return {H, K: {x: (H.x + A.x) / 2, y: (H.y + A.y) / 2}, A, d2: {x: 0, y: 1}};
  };
  const kneelUp = (sd: number) => {
    const H = {x: sd * 24 * bx, y: hy + 14};
    const K = {x: sd * 60 * bx, y: hy + 44};
    const A = {x: sd * 62 * bx, y: -14};
    return {H, K, A, d2: {x: 0.03 * sd, y: 1}};
  };
  void kneelUp; // (genuflexión antigua; se deja por si se quiere una pose de "una rodilla")
  const legs = kneelFront ? [kneelDown(-1), kneelDown(1)] : [legChain(hipL, sk.legs[0], legAmp), legChain(hipR, sk.legs[1], legAmp)];
  const kneelProfile = profile && r.posture === 'kneeling';
  const lw = (dress ? [19, 13, 10] : [27, 19, 14]).map((v) => v * (0.5 + 0.5 * bx));
  const shoe = (A: Point, key: string) =>
    profile ? (
      <path key={key} d={`M ${A.x - 12} ${A.y - 4} L ${A.x - 13} ${A.y + 12} L ${A.x + 30} ${A.y + 12} Q ${A.x + 36} ${A.y + 2} ${A.x + 22} ${A.y - 3} Z`} {...glass} strokeWidth={2.6} />
    ) : (
      <path key={key} d={`M ${A.x - 15} ${A.y - 4} Q ${A.x - 20} ${A.y + 12} ${A.x - 6} ${A.y + 13} L ${A.x + 8} ${A.y + 13} Q ${A.x + 20} ${A.y + 12} ${A.x + 15} ${A.y - 4} Z`} {...glass} strokeWidth={2.6} />
    );
  const leg = (c: ReturnType<typeof legChain>, key: string, dim = 1) => (
    <g key={key} opacity={dim}>
      <path d={taper3(c.H, c.K, c.A, lw[0], lw[1], lw[2])} {...glass} />
      {!dress && (
        <>
          <path d={`M ${f({x: c.A.x + n(c.d2).x * 13, y: c.A.y + n(c.d2).y * 13 - 8})} L ${f({x: c.A.x - n(c.d2).x * 13, y: c.A.y - n(c.d2).y * 13 - 8})}`} {...detail} />
          <path d={`M ${f({x: c.H.x + (profile ? 6 : Math.sign(c.H.x) * 10), y: c.H.y + 10})} Q ${f({x: c.K.x + (profile ? 4 : Math.sign(c.H.x) * 6), y: c.K.y})} ${f({x: c.A.x + (profile ? 3 : Math.sign(c.H.x) * 5), y: c.A.y - 12})}`} {...detail} strokeOpacity={0.35} />
        </>
      )}
      {kneelFront ? (
        <ellipse cx={c.A.x} cy={c.A.y + 6} rx={lw[2] + 7} ry={10} {...glass} strokeWidth={2.4} />
      ) : kneelProfile ? (
        // pie de rodillas: dedos apoyados atrás, talón hacia arriba
        <path d={`M ${c.A.x + 8} ${c.A.y - 14} Q ${c.A.x - 4} ${c.A.y - 34} ${c.A.x - 22} ${c.A.y - 26} L ${c.A.x - 30} ${c.A.y + 6} Q ${c.A.x - 14} ${c.A.y + 14} ${c.A.x + 8} ${c.A.y + 8} Z`} {...glass} strokeWidth={2.6} />
      ) : (
        shoe(c.A, `${key}-shoe`)
      )}
    </g>
  );
  // De frente, de rodillas: las plantas de los dos pies asoman detrás, por fuera de las rodillas.
  const kneelFeet = kneelFront
    ? [-1, 1].map((sd) => <ellipse key={`sole${sd}`} cx={sd * 82 * bx} cy={-10} rx={24} ry={12} transform={`rotate(${sd * 22} ${sd * 82 * bx} -10)`} {...glass} strokeWidth={2.4} opacity={0.8} />)
    : null;

  // ── Brazos ──
  const sleeveW = dress ? [13, 10, 8] : hoodie ? [20, 16, 13] : [18, 14, 11];
  const frontArm = (side: 'left' | 'right') => {
    const c = armChain(side, side === 'left' ? r.leftArm : r.rightArm, side === 'left' ? r.leftElbow : r.rightElbow, sk);
    return {S: c.S, E: c.E, W: c.W, d2: c.d2};
  };
  const Sp = {x: 2, y: sy + 24};
  // En perfil "doblar hacia el cuerpo" (codo negativo de la vista frontal) es doblar HACIA DELANTE:
  // así orar, pensar o abrazar ponen las manos delante del pecho y no detrás de la espalda.
  // (el codo baja y va un poco atrás: el brazo es largo para el pecho de perfil)
  const pArm = (a: number, e: number) => (e < 0 ? profileArm(Sp, a - 30, -e) : profileArm(Sp, a, e));
  const arms = profile
    ? {
        far: pArm(r.leftArm, r.leftElbow),
        near: pArm(r.rightArm, r.rightElbow),
      }
    : {far: frontArm('left'), near: frontArm('right')};
  // Vista frontal: un brazo en reposo va DETRÁS del torso (el hombro se lee como un solo contorno);
  // si cruza por delante del cuerpo (orar, abrazar) se dibuja delante.
  const resting = (angle: number, elbow: number) => angle < 55 && elbow > -45;
  const farBehind = !profile && resting(r.leftArm, r.leftElbow);
  const nearBehind = !profile && resting(r.rightArm, r.rightElbow);
  const armNode = (c: {S: Point; E: Point; W: Point; d2: Point}, key: string, thumb: number, dim = 1) => (
    <g key={key} opacity={dim}>
      <path d={taper3(c.S, c.E, c.W, sleeveW[0], sleeveW[1], sleeveW[2])} {...glass} />
      {!dress && <path d={`M ${f({x: c.W.x + n(c.d2).x * 12, y: c.W.y + n(c.d2).y * 12})} L ${f({x: c.W.x - n(c.d2).x * 12, y: c.W.y - n(c.d2).y * 12})}`} {...detail} />}
      {skirtTop && (() => {
        const m1 = {x: c.S.x + (c.E.x - c.S.x) * 0.25, y: c.S.y + (c.E.y - c.S.y) * 0.25};
        const m2 = {x: c.S.x + (c.E.x - c.S.x) * 0.5, y: c.S.y + (c.E.y - c.S.y) * 0.5};
        return <path d={taper3(c.S, m1, m2, 18, 17, 16)} {...glass} />;
      })()}
      {hand(c.W, c.d2, thumb, `${key}-h`)}
    </g>
  );

  // ── Torso / vestuario ──
  let torso: React.ReactNode;
  if (!profile && !dress) {
    const tee = `M ${P([[-19, sy - 4]])} Q ${P([[0, sy - 8]])} ${P([[19, sy - 4]])} Q ${P([[56, sy - 2]])} ${P([[72, sy + 14]])} Q ${P([[78, sy + 40]])} ${P([[62, sy + 70]])} Q ${P([[60, (sy + hy) / 2 + 20]])} ${P([[54, hy - 24]])} Q ${P([[0, hy - 14]])} ${P([[-54, hy - 24]])} Q ${P([[-60, (sy + hy) / 2 + 20]])} ${P([[-62, sy + 70]])} Q ${P([[-78, sy + 40]])} ${P([[-72, sy + 14]])} Q ${P([[-56, sy - 2]])} ${P([[-19, sy - 4]])} Z`;
    const jeans = `M ${P([[-54, hy - 24]])} L ${P([[54, hy - 24]])} L ${f({x: 52, y: hy + 22})} Q ${f({x: 28, y: hy + 36})} ${f({x: 5, y: hy + 44})} L ${f({x: -5, y: hy + 44})} Q ${f({x: -28, y: hy + 36})} ${f({x: -52, y: hy + 22})} Z`;
    torso = (
      <g>
        <path d={jeans} {...glass} />
        <path d={`M ${P([[-54, hy - 14]])} L ${P([[54, hy - 14]])} M ${P([[-46, hy - 10]])} Q ${f({x: -34, y: hy + 8})} ${f({x: -20, y: hy - 10})} M ${P([[46, hy - 10]])} Q ${f({x: 34, y: hy + 8})} ${f({x: 20, y: hy - 10})} M ${P([[4, hy - 12]])} L ${f({x: 4, y: hy + 34})}`} {...detail} />
        <path d={tee} {...glass} />
        <path d={tee} {...fres} />
        <path d={`M ${P([[-22, sy - 2]])} Q ${P([[0, sy + 16]])} ${P([[22, sy - 2]])} M ${P([[-46, sy + 84]])} Q ${P([[0, sy + 96]])} ${P([[46, sy + 84]])}`} {...detail} />
        {hoodie && (
          <>
            <path d={`M ${P([[-40, hy - 30]])} L ${P([[-32, hy - 96]])} L ${P([[32, hy - 96]])} L ${P([[40, hy - 30]])}`} {...detail} />
            <path d={`M ${P([[-10, sy + 6]])} L ${P([[-13, sy + 66]])} M ${P([[10, sy + 6]])} L ${P([[13, sy + 66]])}`} {...detail} />
            <path d={`M ${P([[-56, hy - 38]])} Q ${P([[0, hy - 28]])} ${P([[56, hy - 38]])}`} {...detail} strokeOpacity={0.5} />
          </>
        )}
        {jacket &&
          [-1, 1].map((s) => {
            const panel = `M ${P([[s * 20, sy - 2]])} Q ${P([[s * 58, sy - 2]])} ${P([[s * 75, sy + 14]])} Q ${P([[s * 81, sy + 40]])} ${P([[s * 65, sy + 70]])} Q ${P([[s * 63, (sy + hy) / 2 + 20]])} ${P([[s * 60, hy - 4]])} L ${P([[s * 15, hy - 4]])} L ${P([[s * 17, sy + 92]])} L ${P([[s * 34, sy + 30]])} Z`;
            return (
              <g key={s}>
                <path d={panel} {...glass} />
                <path d={panel} fill={cTo} fillOpacity={0.28} />
                <path d={`M ${P([[s * 34, sy + 30]])} L ${P([[s * 24, sy + 2]])} M ${P([[s * 30, hy - 70]])} L ${P([[s * 54, hy - 70]])}`} {...detail} />
              </g>
            );
          })}
      </g>
    );
  } else if (!profile && skirtTop) {
    const skin = `M ${P([[-18, sy - 4]])} Q ${P([[0, sy - 8]])} ${P([[18, sy - 4]])} Q ${P([[46, sy - 2]])} ${P([[58, sy + 14]])} Q ${P([[60, sy + 50]])} ${P([[46, sy + 82]])} L ${P([[-46, sy + 82]])} Q ${P([[-60, sy + 50]])} ${P([[-58, sy + 14]])} Q ${P([[-46, sy - 2]])} ${P([[-18, sy - 4]])} Z`;
    const top = `M ${P([[-44, sy + 8]])} L ${P([[-22, sy + 4]])} Q ${P([[0, sy + 24]])} ${P([[22, sy + 4]])} L ${P([[44, sy + 8]])} Q ${P([[58, sy + 22]])} ${P([[50, sy + 70]])} Q ${P([[48, sy + 130]])} ${P([[42, hy - 34]])} Q ${P([[0, hy - 24]])} ${P([[-42, hy - 34]])} Q ${P([[-48, sy + 130]])} ${P([[-50, sy + 70]])} Q ${P([[-58, sy + 22]])} ${P([[-44, sy + 8]])} Z`;
    const skirt = `M ${P([[-42, hy - 36]])} L ${P([[42, hy - 36]])} C ${f({x: 50, y: hy + 10})} ${f({x: 66 + sway, y: hy + 80})} ${f({x: 74 + sway, y: hy + 128})} Q ${f({x: sway, y: hy + 140})} ${f({x: -74 + sway, y: hy + 128})} C ${f({x: -66 + sway, y: hy + 80})} ${f({x: -50, y: hy + 10})} ${P([[-42, hy - 36]])} Z`;
    torso = (
      <g>
        <path d={skin} {...glass} />
        <path d={skirt} {...glass} />
        <path d={skirt} fill={cTo} fillOpacity={0.22} />
        <path d={`M ${f({x: -20, y: hy - 30})} L ${f({x: -34 + sway, y: hy + 128})} M ${f({x: 0, y: hy - 28})} L ${f({x: sway, y: hy + 134})} M ${f({x: 20, y: hy - 30})} L ${f({x: 34 + sway, y: hy + 128})}`} {...detail} strokeOpacity={0.3} />
        <path d={top} {...glass} />
        <path d={top} {...fres} />
        <path d={`M ${P([[-42, hy - 34]])} Q ${P([[0, hy - 24]])} ${P([[42, hy - 34]])}`} {...detail} />
      </g>
    );
  } else if (!profile && dress) {
    const skin = `M ${P([[-18, sy - 4]])} Q ${P([[0, sy - 8]])} ${P([[18, sy - 4]])} Q ${P([[46, sy - 2]])} ${P([[58, sy + 14]])} Q ${P([[60, sy + 50]])} ${P([[46, sy + 82]])} L ${P([[-46, sy + 82]])} Q ${P([[-60, sy + 50]])} ${P([[-58, sy + 14]])} Q ${P([[-46, sy - 2]])} ${P([[-18, sy - 4]])} Z`;
    const gown =
      `M ${P([[-40, sy + 10]])} L ${P([[-22, sy + 6]])} Q ${P([[0, sy + 30]])} ${P([[22, sy + 6]])} L ${P([[40, sy + 10]])} ` +
      `Q ${P([[46, sy + 50]])} ${P([[46, sy + 72]])} Q ${P([[50, sy + 130]])} ${P([[40, hy - 36]])} ` +
      `C ${f({x: 48, y: hy + 20})} ${f({x: 74 + sway, y: hy + 100})} ${f({x: 82 + sway, y: hy + 158})} ` +
      `Q ${f({x: 40 + sway, y: hy + 170})} ${f({x: sway, y: hy + 166})} Q ${f({x: -40 + sway, y: hy + 170})} ${f({x: -82 + sway, y: hy + 158})} ` +
      `C ${f({x: -74 + sway, y: hy + 100})} ${f({x: -48, y: hy + 20})} ${P([[-40, hy - 36]])} ` +
      `Q ${P([[-50, sy + 130]])} ${P([[-46, sy + 72]])} Q ${P([[-46, sy + 50]])} ${P([[-40, sy + 10]])} Z`;
    torso = (
      <g>
        <path d={skin} {...glass} />
        <path d={gown} {...glass} />
        <path d={gown} {...fres} />
        <path d={`M ${P([[-40, hy - 36]])} Q ${P([[0, hy - 26]])} ${P([[40, hy - 36]])}`} {...detail} />
        <path d={`M ${P([[-18, hy - 28]])} Q ${f({x: -6, y: hy + 70})} ${f({x: 34 + sway, y: hy + 158})} M ${P([[16, hy - 26]])} Q ${f({x: 30, y: hy + 60})} ${f({x: -12 + sway, y: hy + 160})}`} {...detail} strokeOpacity={0.2} />
      </g>
    );
  } else if (profile && !dress) {
    const tee = `M ${P([[-12, sy - 32]])} C ${P([[-30, sy - 20]])} ${P([[-40, sy + 10]])} ${P([[-38, sy + 50]])} C ${P([[-36, sy + 130]])} ${P([[-30, hy - 60]])} ${P([[-32, hy - 24]])} L ${P([[32, hy - 24]])} C ${P([[36, hy - 60]])} ${P([[34, sy + 140]])} ${P([[40, sy + 70]])} C ${P([[44, sy + 30]])} ${P([[30, sy + 4]])} ${P([[16, sy - 30]])} Z`;
    const jeans = `M ${P([[-32, hy - 24]])} L ${P([[32, hy - 24]])} L ${f({x: 30, y: hy + 26})} Q ${f({x: 0, y: hy + 40})} ${f({x: -36, y: hy + 22})} Q ${f({x: -44, y: hy + 2})} ${P([[-32, hy - 24]])} Z`;
    torso = (
      <g>
        <path d={jeans} {...glass} />
        <path d={`M ${P([[-32, hy - 14]])} L ${P([[32, hy - 14]])} M ${f({x: -38, y: hy - 2})} Q ${f({x: -26, y: hy + 12})} ${f({x: -12, y: hy + 2})}`} {...detail} />
        <path d={tee} {...glass} />
        <path d={tee} {...fres} />
        <path d={`M ${P([[-12, sy - 28]])} Q ${P([[2, sy - 12]])} ${P([[16, sy - 26]])}`} {...detail} />
      </g>
    );
  } else {
    const gown =
      `M ${P([[-10, sy - 28]])} C ${P([[-26, sy - 16]])} ${P([[-32, sy + 20]])} ${P([[-28, sy + 70]])} Q ${P([[-26, sy + 130]])} ${P([[-24, hy - 40]])} ` +
      `C ${f({x: -32, y: hy + 20})} ${f({x: -56 + sway, y: hy + 100})} ${f({x: -60 + sway, y: hy + 158})} Q ${f({x: sway, y: hy + 172})} ${f({x: 66 + sway, y: hy + 156})} ` +
      `C ${f({x: 60 + sway, y: hy + 100})} ${f({x: 34, y: hy + 20})} ${P([[28, hy - 40]])} Q ${P([[30, sy + 140]])} ${P([[38, sy + 80]])} C ${P([[42, sy + 40]])} ${P([[26, sy + 6]])} ${P([[14, sy - 26]])} Z`;
    torso = (
      <g>
        <path d={gown} {...glass} />
        <path d={gown} {...fres} />
        <path d={`M ${P([[-24, hy - 40]])} Q ${P([[2, hy - 32]])} ${P([[28, hy - 40]])}`} {...detail} />
        <path d={`M ${P([[0, hy - 30]])} Q ${f({x: 10, y: hy + 70})} ${f({x: 30 + sway, y: hy + 160})}`} {...detail} strokeOpacity={0.35} />
      </g>
    );
  }

  // ── Cabeza y pelo (giran con la inclinación y con headTilt) ──
  const neck = profile
    ? `M -12 ${sy - 30} L -10 ${sy - 46} L 14 ${sy - 46} L 16 ${sy - 28} Z`
    : `M -17 ${sy - 2} L -15 ${sy - 34} L 15 ${sy - 34} L 17 ${sy - 2} Z`;
  const hx = dress ? 34 : 37;
  const headPath = profile
    ? `M -30 ${hc - 8} C -34 ${hc - 46} 20 ${hc - 56} 30 ${hc - 22} L 38 ${hc - 2} L 33 ${hc + 3} L 35 ${hc + 13} L 31 ${hc + 17} L 32 ${hc + 25} C 29 ${hc + 38} 14 ${hc + 46} 4 ${hc + 44} L 2 ${hc + 52} L -14 ${hc + 52} C -30 ${hc + 34} -32 ${hc + 14} -30 ${hc - 8} Z`
    : `M ${-hx} ${hc - 8} C ${-hx} ${hc - 56} ${hx} ${hc - 56} ${hx} ${hc - 8} C ${hx} ${hc + 22} ${hx * 0.55} ${hc + 46} 0 ${hc + 48} C ${-hx * 0.55} ${hc + 46} ${-hx} ${hc + 22} ${-hx} ${hc - 8} Z`;
  // Peinados: `back` se dibuja DETRÁS del cuerpo, `front` encima de la cabeza.
  const LONG_FRONT = profile
    ? `M 30 ${hc - 24} C 24 ${hc - 56} -30 ${hc - 58} -38 ${hc - 6} C -30 ${hc - 30} 0 ${hc - 40} 30 ${hc - 24} Z`
    : `M -36 ${hc + 14} C -42 ${hc - 42} 36 ${hc - 54} 38 ${hc + 6} C 30 ${hc - 22} 8 ${hc - 34} -8 ${hc - 30} C -22 ${hc - 26} -32 ${hc - 10} -36 ${hc + 14} Z`;
  const SHORT_FRONT = profile
    ? `M 26 ${hc - 34} C 24 ${hc - 60} -30 ${hc - 62} -36 ${hc - 12} C -36 ${hc + 10} -28 ${hc + 22} -20 ${hc + 26} C -22 ${hc + 6} -16 ${hc - 16} 0 ${hc - 30} C 10 ${hc - 36} 18 ${hc - 34} 26 ${hc - 34} Z`
    : `M -36 ${hc} C -40 ${hc - 36} -26 ${hc - 58} 2 ${hc - 58} C 30 ${hc - 58} 42 ${hc - 38} 37 ${hc - 2} C 34 ${hc - 20} 26 ${hc - 30} 10 ${hc - 32} C -4 ${hc - 30} -14 ${hc - 38} -20 ${hc - 32} C -28 ${hc - 26} -34 ${hc - 14} -36 ${hc} Z`;
  const circlePath = (cx: number, cy: number, rr: number) => `M ${cx - rr} ${cy} a ${rr} ${rr} 0 1 0 ${rr * 2} 0 a ${rr} ${rr} 0 1 0 ${-rr * 2} 0 Z`;
  /** Contorno "rizado": festón de arcos alrededor de una elipse. */
  const scallop = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, nPts: number) => {
    const pts: Point[] = [];
    for (let i = 0; i <= nPts; i++) {
      const a = a0 + ((a1 - a0) * i) / nPts;
      pts.push({x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a)});
    }
    let d = `M ${f(pts[0])}`;
    for (let i = 1; i < pts.length; i++) {
      const ch = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      d += ` A ${(ch * 0.62).toFixed(1)} ${(ch * 0.62).toFixed(1)} 0 0 1 ${f(pts[i])}`;
    }
    return d;
  };
  let hairBack: string | null = null;
  let hairFront = SHORT_FRONT;
  if (hair === 'long') {
    hairBack = profile
      ? `M 20 ${hc - 40} C -10 ${hc - 62} -48 ${hc - 40} -46 ${hc + 10} C -48 ${sy + 20} -44 ${sy + 60} -34 ${sy + 80} Q -18 ${sy + 70} -10 ${sy + 30} L -14 ${hc + 30} Z`
      : `M -40 ${hc - 6} C -48 ${hc - 62} 48 ${hc - 62} 40 ${hc - 6} C 46 ${hc + 40} 54 ${sy + 30} 44 ${sy + 66} Q 30 ${sy + 74} 22 ${sy + 50} L -22 ${sy + 50} Q -30 ${sy + 74} -44 ${sy + 66} C -54 ${sy + 30} -46 ${hc + 40} -40 ${hc - 6} Z`;
    hairFront = LONG_FRONT;
  } else if (hair === 'bun') {
    hairFront = `${LONG_FRONT} ${profile ? circlePath(-24, hc - 52, 20) : circlePath(0, hc - 66, 21)}`;
  } else if (hair === 'ponytail') {
    hairBack = profile
      ? `M -30 ${hc - 20} Q -68 ${hc + 20} -58 ${sy + 50} Q -50 ${sy + 66} -42 ${sy + 46} Q -50 ${hc + 20} -22 ${hc - 28} Z`
      : `M 22 ${hc - 34} Q 58 ${hc + 6} 50 ${sy + 40} Q 42 ${sy + 62} 34 ${sy + 42} Q 42 ${hc + 8} 14 ${hc - 30} Z`;
    hairFront = LONG_FRONT;
  } else if (hair === 'curly') {
    hairBack = profile
      ? `${scallop(-4, hc - 10, 46, 52, Math.PI * 0.55, Math.PI * 2.05, 12)} Z`
      : `${scallop(0, hc - 6, 52, 58, Math.PI * 0.8, Math.PI * 2.2, 14)} Z`;
    hairFront = profile
      ? `${scallop(-2, hc - 22, 36, 34, Math.PI * 1.05, Math.PI * 1.95, 6)} Z`
      : `${scallop(0, hc - 22, 40, 34, Math.PI * 1.05, Math.PI * 1.95, 7)} Z`;
  } else if (hair === 'buzz') {
    hairFront = profile
      ? `M 22 ${hc - 36} C 18 ${hc - 58} -28 ${hc - 58} -32 ${hc - 16} C -26 ${hc - 34} 0 ${hc - 46} 22 ${hc - 36} Z`
      : `M ${-hx} ${hc - 10} C ${-hx} ${hc - 58} ${hx} ${hc - 58} ${hx} ${hc - 10} C ${hx - 4} ${hc - 36} ${-hx + 4} ${hc - 36} ${-hx} ${hc - 10} Z`;
  }
  const ears = profile ? `M -6 ${hc - 2} Q 4 ${hc + 6} -4 ${hc + 18}` : `M ${hx - 1} ${hc - 2} Q ${hx + 8} ${hc + 4} ${hx} ${hc + 14} M ${-hx + 1} ${hc - 2} Q ${-hx - 8} ${hc + 4} ${-hx} ${hc + 14}`;
  const hs = props.headScale ?? 1;
  const headTransform = `rotate(${lean} 0 ${hy}) rotate(${r.headTilt + tiltBreath} 0 ${sy - 30})${hs !== 1 ? ` translate(0 ${sy - 30}) scale(${hs}) translate(0 ${-(sy - 30)})` : ''}`;
  const faceSpec = props.face && !profile ? props.face : null;
  // El pelo largo cae DETRÁS del cuerpo (si no, en vista frontal parece una bufanda).
  const hairBackGroup = hairBack ? (
    <g transform={headTransform}>
      <path d={hairBack} {...glass} />
      <path d={profile ? `M -24 ${hc + 10} Q -34 ${sy + 10} -30 ${sy + 60}` : `M -32 ${hc + 20} Q -40 ${sy + 10} -34 ${sy + 50} M 32 ${hc + 20} Q 40 ${sy + 10} 34 ${sy + 50}`} {...detail} strokeOpacity={0.4} />
    </g>
  ) : null;
  const headGroup = (
    <g transform={headTransform}>
      <path d={neck} {...glass} />
      <path d={headPath} {...glass} />
      <path d={headPath} {...fres} />
      {/* placa esmerilada: con cara, la cabeza se aclara para que los rasgos se lean (como las referencias) */}
      {faceSpec && <path d={headPath} fill={mixHex(cFrom, '#FFFFFF', 0.86)} fillOpacity={0.7} />}
      {!profile && <path d={ears} {...detail} strokeOpacity={0.7} />}
      <path d={hairFront} {...glass} fill={`url(#${ids.grad})`} />
      {profile && <path d={ears} {...detail} strokeOpacity={0.7} />}
    </g>
  );

  const chest = U(profile ? 8 : 0, sy + 80);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * (flipHorizontal ? -1 : 1)} ${scale})`} opacity={visible}>
      <defs>
        <linearGradient id={ids.grad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mixHex(cFrom, '#FFFFFF', 0.22)} stopOpacity={0.7} />
          <stop offset="60%" stopColor={mixHex(cFrom, '#FFFFFF', 0.08)} stopOpacity={0.58} />
          <stop offset="100%" stopColor={cTo} stopOpacity={0.5} />
        </linearGradient>
        <radialGradient id={ids.fresnel} cx={0} cy={(sy + hy) / 2} r={300} gradientUnits="userSpaceOnUse">
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="100%" stopColor={cEdge} stopOpacity={0.28} />
        </radialGradient>
        <radialGradient id={ids.core}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
          <stop offset="30%" stopColor={mixHex(cGlow, '#FFFFFF', 0.4)} stopOpacity={0.45} />
          <stop offset="100%" stopColor={cGlow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={ids.heart}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="35%" stopColor={heartCol} stopOpacity={0.85} />
          <stop offset="100%" stopColor={heartCol} stopOpacity={0} />
        </radialGradient>
        <filter id={ids.shadow} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <GlowFilter id={ids.glow} blur={6 + 10 * glow} strength={3} color={cGlow} opacity={0.55 + 0.45 * glow} />
        <GlowFilter id={ids.crack} blur={5} strength={2} color={tintColor} />
        {light && (
          <linearGradient id={ids.rim} x1={-110 * rimSide} y1={0} x2={110 * rimSide} y2={0} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={cEdge} stopOpacity={0.6} />
            <stop offset="55%" stopColor={cEdge} stopOpacity={0.9} />
            <stop offset="100%" stopColor={rimColor} stopOpacity={1} />
          </linearGradient>
        )}
      </defs>

      {showBody && (
        <g filter={`url(#${ids.shadow})`}>
          <ellipse cx={0} cy={-2} rx={profile ? 90 : 70} ry={12} fill="rgba(0,0,0,0.55)" />
          <ellipse cx={0} cy={8} rx={60} ry={9} fill={withAlpha(cGlow, 0.25 * glow)} />
          {light && <ellipse cx={0} cy={-2} rx={46} ry={8} fill={withAlpha(light.color, 0.4 * li * glow)} />}
        </g>
      )}

      <g filter={`url(#${ids.glow})`} opacity={bodyOpacity}>
        {showArms && (profile || farBehind) && <g transform={`rotate(${lean} 0 ${hy}) translate(${-armDx} 0)`}>{armNode(arms.far, 'arm-far', profile ? 1 : -1, profile ? 0.6 : 1)}</g>}
        {showArms && !profile && nearBehind && <g transform={`rotate(${lean} 0 ${hy}) translate(${armDx} 0)`}>{armNode(arms.near, 'arm-near', -1)}</g>}
        {showBody && (
          <>
            {hairBackGroup}
            {kneelFeet}
            {hoodie && !profile && <path d={`M ${P([[-52, sy + 12]])} Q ${P([[-60, sy - 66]])} ${P([[0, sy - 72]])} Q ${P([[60, sy - 66]])} ${P([[52, sy + 12]])} Z`} {...glass} />}
            {leg(legs[0], 'leg-far', profile ? 0.65 : 1)}
            {leg(legs[1], 'leg-near')}
            <g transform={`scale(${bx} 1)`}>{torso}</g>
            {headGroup}
          </>
        )}
        {showArms && !profile && !farBehind && <g transform={`rotate(${lean} 0 ${hy}) translate(${-armDx} 0)`}>{armNode(arms.far, 'arm-far-front', -1)}</g>}
        {showArms && (profile || !nearBehind) && <g transform={`rotate(${lean} 0 ${hy}) translate(${armDx} 0)`}>{armNode(arms.near, 'arm-near', profile ? 1 : -1)}</g>}
      </g>

      {showBody && faceSpec && (
        <g transform={headTransform}>
          <RigFace spec={faceSpec} t={frame / fps} seed={`${role}-${props.outfit ?? ''}`} uid={ids.face} headPath={headPath} cx={0} cy={hc + 2} r={hx} top={hc - 50} bottom={hc + 48} halo={cGlow} />
        </g>
      )}

      {showBody && (
        <>
          <circle cx={chest.x} cy={chest.y} r={110} fill={`url(#${ids.core})`} opacity={0.28 + 0.22 * glow} />
          <g transform={`rotate(${lean} 0 ${hy})`}>
            {heart > 0.001 && (
              <g transform={`translate(${profile ? 8 : 0} ${sy + 80})`}>
                <circle r={44 + 14 * pulse} fill={`url(#${ids.heart})`} opacity={heart} />
                <circle r={20 + 90 * ring} fill="none" stroke={heartCol} strokeWidth={5 * (1 - ring)} opacity={heart * (1 - ring)} />
              </g>
            )}
            {crack > 0.001 && (
              <g transform={`translate(0 ${sy + 80})`} filter={`url(#${ids.crack})`}>
                {CHEST_CRACKS.map((c, i) => {
                  const reveal = clamp01(crack * 1.6 - i * 0.15);
                  return reveal > 0 ? <path key={i} d={c} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - reveal} fill="none" stroke="#FFF1F2" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /> : null;
                })}
              </g>
            )}
          </g>
          {tint > 0.01 && <ellipse cx={0} cy={sy + 60} rx={130} ry={260} fill={withAlpha(tintColor, 0.12 * tint)} />}
        </>
      )}
    </g>
  );
};
