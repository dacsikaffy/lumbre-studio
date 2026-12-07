import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {SilhouetteRigProps} from '../data/types';
import {CHARACTER_LOOK, ROLE_PALETTES, ROLE_PALETTES_LIT} from '../utils/theme';
import {mixHex, withAlpha} from '../utils/color';
import {clamp01, loopPhase, rotatePoint, type Point} from '../utils/animation';
import {useSvgId} from '../utils/svg';
import {GlowFilter} from './GlowFilter';
import {useSceneLight} from '../environment/lightContext';
import {PersonRig} from '../characters/PersonRig';
import {ToonPerson} from '../characters/ToonPerson';
import {RigFace} from '../characters/Face';
import {useCast} from '../characters/castContext';
import {getRigStyle} from '../characters/rigStyles';

/*
 * RIG 2.0 — personaje de cristal luminoso (estilo propio del canal, docs/STYLE_GUIDE.md §4).
 *
 * Coordenadas locales: origen (0,0) = centro de los pies, y negativo hacia arriba,
 * el personaje mira hacia +x. Altura de pie ≈ 690 unidades (escala 1).
 *
 * Diseño:
 *   · cuerpo de UNA sola silueta suave (hombros → torso → túnica), sin articulaciones visibles
 *   · mangas cónicas que se abren en el puño, manos de cristal
 *   · capucha en punta con abertura oscura y ribete dorado; velo largo en 'female'
 *   · material de cristal: degradado + bordes más brillantes (fresnel) + destello diagonal
 *     del lado de la luz de escena
 *   · firma del canal: la "luz interior" en el pecho (siempre tenue; crece con heartGlow)
 *     y una faja dorada en la cintura
 */
import {
  CHEST_CRACKS,
  GOLD,
  HEAD_R,
  armChain,
  cap,
  f,
  n,
  resolveRig,
  sleevePath,
  SHIN,
  THIGH,
  type LegPose,
} from '../characters/rigCore';

export {armChain, computeSkeleton, getRigAnchors, type Skeleton} from '../characters/rigCore';

/** Elenco bíblico (túnica y capucha). */
const RobeRig: React.FC<SilhouetteRigProps> = (props) => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const {
    role,
    x,
    y,
    scale = 1,
    flipHorizontal = false,
    heartGlow = 0,
    opacity = 0.78,
    glowIntensity = 1,
    crack = 0,
    tintColor = '#EF4444',
    tintAmount = 0,
    visible = 1,
    layer = 'all',
    hemSway = 0,
  } = props;

  const ids = {
    grad: useSvgId('rig-grad'),
    fresnel: useSvgId('rig-fresnel'),
    glow: useSvgId('rig-glow'),
    heart: useSvgId('rig-heart'),
    core: useSvgId('rig-core'),
    crack: useSvgId('rig-crack'),
    shadow: useSvgId('rig-shadow'),
    rim: useSvgId('rig-rim'),
    clip: useSvgId('rig-clip'),
    face: useSvgId('rig-face'),
    faceRig: useSvgId('rig-facerig'),
  };
  const light = useSceneLight();
  if (visible <= 0.001) return null;

  // Respiración secundaria continua (~0.06 rad/frame) con nº entero de ciclos en el video → loop limpio.
  const breathCycles = Math.max(1, Math.round((durationInFrames * 0.06) / (Math.PI * 2)));
  const breathW = (breathCycles * Math.PI * 2) / durationInFrames;
  const autoBreath = Math.sin(frame * breathW + x * 0.013);
  const tiltBreath = Math.sin(frame * breathW + x * 0.013 + 0.9) * 1.6;
  const r = resolveRig(props, autoBreath * 3.2, autoBreath * 0.8);
  const {sk, lean, posture} = r;
  const female = role === 'female';

  // ── Material ──
  const matte = (props.look ?? CHARACTER_LOOK) === 'matte' && !!light;
  const pal = (matte ? ROLE_PALETTES_LIT : ROLE_PALETTES)[role];
  const tint = clamp01(tintAmount);
  const li = light ? clamp01(light.intensity) : 0;
  const cFrom = mixHex(mixHex(pal.from, light?.ambient ?? pal.from, 0.18 * li), tintColor, tint);
  const cTo = mixHex(mixHex(pal.to, light?.ambient ?? pal.to, 0.12 * li), tintColor, tint * 0.8);
  const cEdge = mixHex(pal.edge, '#FFE4E6', tint);
  const cGlow = mixHex(mixHex(pal.glow, light?.color ?? pal.glow, 0.5 * li), tintColor, tint);
  const rimColor = light ? mixHex(light.color, '#FFFFFF', 0.25) : cEdge;
  const rimSide = light ? Math.sign((light.x - x) * (flipHorizontal ? -1 : 1) || 1) : -1;
  const glow = clamp01(glowIntensity);
  const heart = typeof heartGlow === 'boolean' ? (heartGlow ? 1 : 0) : clamp01(heartGlow);
  const heartCol = props.heartColor ?? cGlow;
  const pulse = (Math.sin(loopPhase(frame, durationInFrames, 30) * Math.PI * 2) + 1) / 2;
  const ring = loopPhase(frame, durationInFrames, 60);
  const baseOpacity = props.opacity !== undefined ? opacity : matte ? 0.92 : light ? 0.86 : opacity;
  const bodyOpacity = baseOpacity * (0.5 + 0.5 * glow);
  const showBody = layer !== 'arms';
  const showArms = layer !== 'body';

  const stroke = light ? `url(#${ids.rim})` : cEdge;
  const glass = {fill: `url(#${ids.grad})`, stroke, strokeWidth: 2.6, strokeOpacity: 0.9, strokeLinejoin: 'round' as const};

  // ── Cuerpo: una sola silueta (los puntos superiores giran con la inclinación) ──
  const sy = sk.shoulderY;
  const hy = sk.hipY;
  const U = (px: number, py: number): Point => rotatePoint(px, py, 0, hy, lean);
  const sway = sk.robeSway + hemSway - lean * 0.6; // el bajo "arrastra" un poco al inclinarse
  const SW = female ? 64 : 76;
  const WW = female ? 42 : 50;
  const HW = (posture === 'protective' ? 98 : female ? 94 : 86) + 22 * clamp01(r.crouch);
  const neckR = U(20, sy - 8), neckL = U(-20, sy - 8);
  const shR = U(SW, sy + 16), shL = U(-SW, sy + 16);
  const shRc = U(SW - 12, sy - 4), shLc = U(-SW + 12, sy - 4);
  const ribR = U(SW - 6, sy + 78), ribL = U(-SW + 6, sy + 78);
  const waR = U(WW, hy - 6), waL = U(-WW, hy - 6);
  const neckC = U(0, sy - 16);
  let lower: string;
  if (posture === 'kneeling') {
    // De rodillas: la túnica cae sobre el muslo delantero y se arrastra por detrás (tapa la pierna trasera).
    lower = `Q 132 ${hy - 6} 184 ${hy + 24} L 198 -10 Q 40 8 -150 -4 Q -214 -10 -206 -30 Q -150 ${hy + 90} ${f(waL)}`;
  } else {
    const hemR = {x: HW + sway, y: -14};
    const hemL = {x: -HW + sway, y: -14};
    lower =
      `C ${WW + 8} ${hy + 70} ${HW - 10 + sway} ${(hy - 14) / 2 + 40} ${f(hemR)} ` +
      `Q ${HW * 0.45 + sway} 2 ${sway} -6 Q ${-HW * 0.45 + sway} 2 ${f(hemL)} ` +
      `C ${-HW + 10 + sway} ${(hy - 14) / 2 + 40} ${-WW - 8} ${hy + 70} ${f(waL)}`;
  }
  const body =
    `M ${f(neckL)} Q ${f(neckC)} ${f(neckR)} Q ${f(shRc)} ${f(shR)} Q ${f(U(SW + 6, sy + 44))} ${f(ribR)} ` +
    `Q ${f(U(WW + 4, (sy + hy) / 2 + 40))} ${f(waR)} ${lower} ` +
    `Q ${f(U(-WW - 4, (sy + hy) / 2 + 40))} ${f(ribL)} Q ${f(U(-SW - 6, sy + 44))} ${f(shL)} Q ${f(shLc)} ${f(neckL)} Z`;

  const folds =
    posture === 'kneeling'
      ? [`M 14 ${hy + 24} Q 70 ${hy + 60} 130 -18`, `M -26 ${hy + 30} Q -40 ${hy + 90} -56 -14`]
      : [
          `M ${-16} ${hy + 20} Q ${-26 + sway} ${hy / 2} ${-38 + sway} -18`,
          `M ${18} ${hy + 20} Q ${28 + sway} ${hy / 2} ${44 + sway} -20`,
          `M ${2} ${hy + 30} Q ${4 + sway * 0.5} ${hy / 2} ${6 + sway} -10`,
        ];
  const sashL = U(-WW - 3, hy - 22), sashC = U(0, hy - 2), sashR = U(WW + 3, hy - 22);
  const knot = U(WW * 0.55, hy - 12);
  const tassel = U(WW * 0.55 + 6, hy + 46);

  // Destello diagonal (cristal) del lado de la luz
  const sh = rimSide;
  const sheen1 = [U(sh * 8, sy - 10), U(sh * 46, sy - 10), U(sh * 10, hy + 140), U(sh * -26, hy + 140)];
  const sheen2 = [U(sh * 56, sy + 20), U(sh * 66, sy + 30), U(sh * 40, hy + 60), U(sh * 30, hy + 50)];
  const poly = (pts: Point[]) => pts.map(f).join(' ');

  // ── Capucha ──
  const neckY = sk.neckY;
  const hc = sk.headCY;
  const drape = female ? 92 : 26;
  const hood =
    `M ${-HEAD_R - 16} ${neckY + drape} ` +
    `C ${-HEAD_R - 30} ${hc - 6}, -46 ${hc - HEAD_R - 30}, -10 ${hc - HEAD_R - 40} ` +
    `C 26 ${hc - HEAD_R - 36}, ${HEAD_R + 22} ${hc - 18}, ${HEAD_R + 14} ${neckY + drape * 0.55} ` +
    `Q 6 ${neckY + drape + 20} ${-HEAD_R - 16} ${neckY + drape} Z`;
  // Abertura del rostro en ¾, girada hacia donde mira el personaje.
  const face = `M ${4} ${hc - 34} C ${34} ${hc - 38}, ${46} ${hc + 2}, ${38} ${hc + 36} C ${26} ${hc + 50}, ${4} ${hc + 42}, ${0} ${hc + 16} C ${-4} ${hc - 4}, ${-2} ${hc - 24}, ${4} ${hc - 34} Z`;

  // ── Brazos ──
  const L = armChain('left', r.leftArm, r.leftElbow, sk);
  const R = armChain('right', r.rightArm, r.rightElbow, sk);
  const arm = (c: ReturnType<typeof armChain>, key: string) => {
    const ang = (Math.atan2(c.d2.y, c.d2.x) * 180) / Math.PI - 90;
    return (
      <g key={key}>
        <path d={sleevePath(c.S, c.E, c.W)} {...glass} />
        <ellipse cx={c.H.x} cy={c.H.y} rx={11} ry={14} transform={`rotate(${ang} ${c.H.x} ${c.H.y})`} fill={mixHex(cFrom, '#FFFFFF', 0.35)} fillOpacity={0.85} stroke={stroke} strokeWidth={2} />
        <path d={`M ${f({x: c.W.x + n(c.d2).x * 20, y: c.W.y + n(c.d2).y * 20})} L ${f({x: c.W.x - n(c.d2).x * 20, y: c.W.y - n(c.d2).y * 20})}`} stroke={GOLD} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
      </g>
    );
  };

  const Leg = (leg: LegPose, key: string) => (
    <g key={key} transform={`translate(${leg.hx} ${sk.hipY}) rotate(${-leg.thigh})`}>
      <path d={cap(THIGH, 44, 34)} {...glass} />
      <g transform={`translate(0 ${THIGH}) rotate(${-leg.shin})`}>
        <path d={cap(SHIN, 34, 26)} {...glass} />
        <ellipse cx={12} cy={SHIN + 4} rx={24} ry={9} {...glass} />
      </g>
    </g>
  );

  const chest = U(0, sy + 80);
  const kneelShift = posture === 'kneeling' ? 50 : 0;
  const shadowRx = posture === 'kneeling' ? 150 : 82 + 30 * clamp01(r.crouch);
  const centerY = (sy - 14) / 2;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * (flipHorizontal ? -1 : 1)} ${scale})`} opacity={visible}>
      <defs>
        <linearGradient id={ids.grad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mixHex(cFrom, '#FFFFFF', 0.12)} stopOpacity={0.92} />
          <stop offset="55%" stopColor={cFrom} stopOpacity={0.8} />
          <stop offset="100%" stopColor={cTo} stopOpacity={0.62} />
        </linearGradient>
        <radialGradient id={ids.fresnel} cx={0} cy={centerY} r={360} gradientUnits="userSpaceOnUse">
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="100%" stopColor={cEdge} stopOpacity={0.3} />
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
        <radialGradient id={ids.face} cx="60%" cy="45%">
          <stop offset="0%" stopColor={mixHex(cGlow, '#FFFFFF', 0.2)} stopOpacity={0.35} />
          <stop offset="55%" stopColor={mixHex(cTo, '#000000', 0.45)} stopOpacity={0.55} />
          <stop offset="100%" stopColor={mixHex(cTo, '#000000', 0.7)} stopOpacity={0.8} />
        </radialGradient>
        <clipPath id={ids.clip}>
          <path d={body} />
        </clipPath>
        <filter id={ids.shadow} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <GlowFilter id={ids.glow} blur={matte ? 3 + 7 * glow : 4 + 10 * glow} strength={2} color={cGlow} opacity={matte ? 0.25 + 0.4 * glow : 0.35 + 0.65 * glow} />
        <GlowFilter id={ids.crack} blur={5} strength={2} color={tintColor} />
        {light && (
          <linearGradient id={ids.rim} x1={-110 * rimSide} y1={0} x2={110 * rimSide} y2={0} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={cEdge} stopOpacity={0.35} />
            <stop offset="55%" stopColor={cEdge} stopOpacity={0.75} />
            <stop offset="100%" stopColor={rimColor} stopOpacity={1} />
          </linearGradient>
        )}
      </defs>

      {showBody && (
        <g filter={`url(#${ids.shadow})`}>
          <ellipse cx={kneelShift} cy={-4} rx={shadowRx * (1 + 0.03 * autoBreath)} ry={14} fill="rgba(0,0,0,0.6)" />
          <ellipse cx={kneelShift} cy={8} rx={shadowRx * 0.8} ry={10} fill={withAlpha(cGlow, 0.22 * glow)} />
          {light && <ellipse cx={kneelShift} cy={-2} rx={shadowRx * 0.55} ry={9} fill={withAlpha(light.color, 0.45 * li * glow)} />}
        </g>
      )}

      <g filter={`url(#${ids.glow})`} opacity={bodyOpacity}>
        {showBody && (posture === 'walking' || posture === 'kneeling' || r.crouch > 0.2) && (
          <g opacity={0.8}>
            {Leg(sk.legs[0], 'l0')}
            {Leg(sk.legs[1], 'l1')}
          </g>
        )}
        <g transform={`rotate(${lean} 0 ${hy})`}>{showArms && arm(L, 'arm-l')}</g>
        {showBody && (
          <g>
            <path d={body} {...glass} />
            <path d={body} fill={`url(#${ids.fresnel})`} />
            <g clipPath={`url(#${ids.clip})`}>
              {folds.map((fd, i) => (
                <path key={i} d={fd} fill="none" stroke={cEdge} strokeOpacity={0.22} strokeWidth={3} strokeLinecap="round" />
              ))}
              <polygon points={poly(sheen1)} fill="#FFFFFF" opacity={0.11 + 0.08 * li} />
              <polygon points={poly(sheen2)} fill="#FFFFFF" opacity={0.08 + 0.06 * li} />
              {/* luz interior (firma del canal) */}
              <circle cx={chest.x} cy={chest.y} r={120} fill={`url(#${ids.core})`} opacity={0.32 + 0.25 * glow} />
            </g>
            {/* faja dorada */}
            <path d={`M ${f(sashL)} Q ${f(sashC)} ${f(sashR)}`} fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" opacity={0.85} />
            <circle cx={knot.x} cy={knot.y} r={6} fill={GOLD} opacity={0.9} />
            <path d={`M ${f(knot)} Q ${knot.x + 10} ${(knot.y + tassel.y) / 2} ${f(tassel)}`} fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
          </g>
        )}
        {showBody && (
          <g transform={`rotate(${lean} 0 ${hy}) rotate(${r.headTilt + tiltBreath} 0 ${neckY})`}>
            <path d={hood} {...glass} />
            <path d={hood} fill={`url(#${ids.fresnel})`} />
            <path d={face} fill={`url(#${ids.face})`} />
            {props.face && <path d={face} fill={mixHex(cFrom, '#FFFFFF', 0.86)} fillOpacity={0.78} />}
            <path d={face} fill="none" stroke={GOLD} strokeWidth={2.4} opacity={0.75} />
            <path d={`M ${-HEAD_R + 2} ${hc - 30} Q -30 ${hc - HEAD_R - 26} -10 ${hc - HEAD_R - 34}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={4} strokeLinecap="round" />
          </g>
        )}
        <g transform={`rotate(${lean} 0 ${hy})`}>{showArms && arm(R, 'arm-r')}</g>
      </g>

      {showBody && props.face && (
        <g transform={`rotate(${lean} 0 ${hy}) rotate(${r.headTilt + tiltBreath} 0 ${neckY})`}>
          <RigFace spec={props.face} t={frame / fps} seed={`${role}-robe`} uid={ids.faceRig} headPath={face} cx={19} cy={hc + 6} r={27} top={hc - 36} bottom={hc + 46} view="threeQuarter" halo={cGlow} />
        </g>
      )}

      {showBody && (
        <g transform={`rotate(${lean} 0 ${hy})`}>
          {heart > 0.001 && (
            <g transform={`translate(0 ${sy + 80})`}>
              <circle r={44 + 14 * pulse} fill={`url(#${ids.heart})`} opacity={heart} />
              <circle r={20 + 90 * ring} fill="none" stroke={heartCol} strokeWidth={5 * (1 - ring)} opacity={heart * (1 - ring)} />
            </g>
          )}
          {crack > 0.001 && (
            <g transform={`translate(0 ${sy + 80})`} filter={`url(#${ids.crack})`}>
              {CHEST_CRACKS.map((c, i) => {
                const reveal = clamp01(crack * 1.6 - i * 0.15);
                return reveal > 0 ? (
                  <path key={i} d={c} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - reveal} fill="none" stroke="#FFF1F2" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
                ) : null;
              })}
            </g>
          )}
        </g>
      )}
      {showBody && tint > 0.01 && <ellipse cx={0} cy={sy + 60} rx={140} ry={260} fill={withAlpha(tintColor, 0.12 * tint)} />}
    </g>
  );
};

/**
 * Personaje del canal. `outfit` elige el elenco:
 *   'robe' (por defecto) → elenco bíblico · 'tshirt-jeans' / 'dress' / … → elenco moderno Toon Glass (ToonPerson).
 */
export const SilhouetteRig: React.FC<SilhouetteRigProps> = (props) => {
  const cast = useCast();
  const Styled = getRigStyle(props.rigStyle);
  if (Styled) return <Styled {...props} />;
  const outfit = props.outfit ?? (cast === 'modern' ? (props.role === 'female' ? 'dress' : 'tshirt-jeans') : 'robe');
  if (outfit === 'robe') return <RobeRig {...props} />;
  // Elenco moderno = "Toon Glass" desde dic. 2026; `look: 'glass'` recupera el rig de cristal neón anterior.
  return props.look === 'glass' ? <PersonRig {...props} outfit={outfit} /> : <ToonPerson {...props} outfit={outfit} />;
};
