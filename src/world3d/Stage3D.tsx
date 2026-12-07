/**
 * ESCENARIO 3D (fase 1): set three.js + personajes Toon Glass proyectados con la misma cámara, más los efectos
 * de cámara de las referencias:
 *   · desenfoque de movimiento en la DIRECCIÓN real del movimiento en pantalla (también en diagonal) y radial
 *     aproximado en los empujes rápidos — sale de la velocidad de la cámara, no hay que animarlo a mano
 *   · cambio de foco (rack focus): cada personaje y el set se desenfocan según su distancia al plano de foco
 *   · iris (viñeta circular) para planos subjetivos
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SilhouetteRig} from '../components/SilhouetteRig';
import {TOON_OUTLINE, TOON_SKIN} from '../characters/ToonPerson';
import {SceneLightProvider} from '../environment/Environment';
import {CastContext} from '../characters/castContext';
import type {RigConfig} from '../data/types';
import {CameraDriver, makeCamera, projectRig, type V3} from './core';
import {BloomFilter, Shadows, type ShadowSpec} from './polish';
import {CastLightFilter, FilmLook, type FilmSpec} from './film';
import type {CamPath, CamState} from './camera';

export interface Actor3D {
  /** Pies en el mundo (m). */
  at: V3;
  /** Altura en metros (pies → coronilla). */
  height?: number;
  rig: Omit<RigConfig, 'x' | 'y' | 'scale'>;
  /** Sostiene un móvil con las dos manos (IK) delante del pecho; su pantalla le ilumina la cara. */
  phone?: boolean;
  /**
   * Hacia dónde mira/camina en el suelo (walkPath lo da): el escenario elige el lado (flip) según la cámara y,
   * si camina, la vista (perfil si cruza el plano, de frente si se acerca o se aleja).
   */
  facing?: V3;
  walking?: boolean;
  /** Nombre para que otros lo toquen (`reach`). */
  name?: string;
  /**
   * Tocar a otro personaje: la mano va (IK) a su hombro, su mano o su espalda.
   * Abrazo = los dos se tocan la espalda con las dos manos; ir de la mano = 'hand' en los dos.
   */
  reach?: {to: string; part: 'shoulder' | 'hand' | 'back' | 'head'; hand?: 'left' | 'right' | 'both'};
  /** Objeto en la mano (móvil también con `phone`). */
  holding?: 'mug' | 'bible' | 'letter' | 'ringBox' | 'flower' | 'umbrella';
  /**
   * Custom object in the hand(s) (other channels draw their own props). `x`/`y` are body-local rig units from
   * the feet (x toward where the character faces, y up; chest ≈ 400 standing): the hand(s) go there by IK and
   * `node` is drawn there, scaled with the character and mirrored with it. Animate x/y over time for a sip,
   * a raise or a toss.
   */
  held?: {node: React.ReactNode; x: number; y: number; hands?: 'right' | 'left' | 'both'; rot?: number; grip?: number};
}

export interface Stage3DProps {
  path: CamPath;
  set: React.ReactNode;
  fog: {color: string; near: number; far: number};
  /** Luz principal del set (para el borde de los personajes). */
  light: {pos: V3; color: string; ambient: string; intensity?: number};
  cast: (t: number) => Actor3D[];
  /** Etiqueta DEMO con el nombre del movimiento. */
  labels?: boolean;
  grade?: Grade3D;
  /**
   * Objetos del set que tapan a los personajes (borde de la mesa, respaldo del sofá…): se vuelven a dibujar
   * ENCIMA de la capa de personajes, con la misma cámara, luz y niebla. Deben incluir sus propias luces.
   */
  foreground?: React.ReactNode;
  /** Figurantes del set (gente al fondo): se suman al elenco. */
  extras?: (t: number) => Actor3D[];
  /** Sombras reales suaves en el suelo (muebles + personajes). Sin esto, sólo la mancha bajo los pies. */
  shadows?: ShadowSpec;
  /** Bloom: lo muy brillante (lámparas, velas, la luz de dentro) se difumina alrededor. false = apagado. */
  bloom?: false | {threshold?: number; radius?: number; strength?: number};
  /** Opt-in film look (physical materials, bounce light, AO, real bloom, AgX). See `film.tsx`. */
  film?: FilmSpec;
}

/** Objetos en la mano (dibujo plano con el mismo contorno ciruela). */
const HeldProp: React.FC<{kind: NonNullable<Actor3D['holding']>; x: number; y: number; s: number}> = ({kind, x, y, s}) => {
  const O = '#1D1530';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round">
      {kind === 'mug' && (
        <>
          <path d="M -24 -30 L 24 -30 L 20 22 Q 0 30 -20 22 Z" fill="#F2EFE8" />
          <path d="M 22 -18 Q 42 -16 40 2 Q 38 16 20 12" fill="none" />
          <path d="M -8 -44 q 6 -10 0 -18 M 8 -46 q 6 -10 0 -18" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
        </>
      )}
      {kind === 'bible' && (
        <>
          <rect x={-34} y={-46} width={68} height={90} rx={6} fill="#3A2A5A" />
          <path d="M 0 -26 L 0 18 M -14 -12 L 14 -12" stroke="#F2C14E" strokeWidth={6} fill="none" />
        </>
      )}
      {kind === 'letter' && (
        <>
          <rect x={-40} y={-28} width={80} height={56} rx={4} fill="#F2EFE8" />
          <path d="M -40 -28 L 0 6 L 40 -28" fill="none" />
          <path d="M -8 8 q 8 -10 16 0 q -8 10 -16 0 Z" fill="#E8665A" strokeWidth={3} />
        </>
      )}
      {kind === 'ringBox' && (
        <>
          <rect x={-26} y={-14} width={52} height={34} rx={6} fill="#8A2040" />
          <path d="M -26 -14 L -22 -40 L 22 -40 L 26 -14 Z" fill="#A02A50" />
          <circle cx={0} cy={-20} r={10} fill="none" stroke="#F2C14E" strokeWidth={5} />
          <circle cx={0} cy={-30} r={4} fill="#E6F6FF" strokeWidth={2} />
        </>
      )}
      {kind === 'umbrella' && (
        <>
          <path d="M 0 30 L 0 -330 M 0 30 q 0 22 -18 22" fill="none" stroke={O} strokeWidth={9} />
          <path d="M -200 -300 Q 0 -470 200 -300 Q 150 -320 100 -300 Q 50 -320 0 -300 Q -50 -320 -100 -300 Q -150 -320 -200 -300 Z" fill="#2F5A6A" />
          <path d="M 0 -300 Q 0 -400 0 -440 M -100 -300 Q -70 -400 0 -440 M 100 -300 Q 70 -400 0 -440" fill="none" stroke="#24485A" strokeWidth={4} />
        </>
      )}
      {kind === 'flower' && (
        <>
          <path d="M 0 40 Q -4 0 0 -30" fill="none" stroke="#3E8E6E" strokeWidth={6} />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-44} rx={9} ry={16} fill="#FF8FA8" transform={`rotate(${a} 0 -30)`} strokeWidth={3} />
          ))}
          <circle cx={0} cy={-30} r={8} fill="#F2C14E" strokeWidth={3} />
        </>
      )}
    </g>
  );
};

const SHUTTER = 0.5; // fracción de frame con el obturador abierto (180°)
/** Borrador (`npm run make -- <Id> --draft` pone REMOTION_DRAFT=1): sin desenfoques ni grano → mucho más rápido. */
export const DRAFT = typeof process !== 'undefined' && process.env.REMOTION_DRAFT === '1';
/** Interruptores de medición de velocidad (fase F); no usar en producción. */
const env = (k: string) => typeof process !== 'undefined' && process.env[k] === '1';
const PERF = {noAA: env('REMOTION_PERF_NOAA'), noFg: env('REMOTION_PERF_NOFG'), noBloom: env('REMOTION_PERF_NOBLOOM'), noShadow: env('REMOTION_PERF_NOSHADOW')};
/** Lite final render (REMOTION_LITE=1, Dec 2026): full resolution and grade, but no motion blur (and, in film.tsx, no AO / chroma). For cloud renders under the 2 h task limit. */
export const LITE = env('REMOTION_LITE') || env('REMOTION_LITE_NOMB');

/** Grano de película: textura de ruido generada una vez (se desplaza cada frame). */
let grainURL: string | null = null;
const grain = () => {
  if (grainURL) return grainURL;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  const img = g.createImageData(256, 256);
  let s = 4242;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const v = (s / 2147483647) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  grainURL = c.toDataURL('image/png');
  return grainURL;
};

/** Etalonaje común (encima de set + personajes): los dos se leen como una sola imagen. */
export interface Grade3D {
  /** Color del lavado (multiplicar suave). */
  wash?: string;
  washOpacity?: number;
  vignette?: number;
  grain?: number;
  /** Contraste (1 = igual). */
  contrast?: number;
  /** Saturación (1 = igual). */
  saturation?: number;
  /** Exposición (1 = igual): >1 aclara (aperturas, recuerdos luminosos). */
  brightness?: number;
  /** Negros levantados y teñidos (look de cine): color + cuánto (0..0.2). */
  lift?: string;
  liftOpacity?: number;
}

/** Velocidad en pantalla (px/frame): traslación media + componente radial (zoom). */
const screenMotion = (a: CamState, b: CamState, W: number, H: number) => {
  const ca = makeCamera(a, W / H);
  const cb = makeCamera(b, W / H);
  const fwd = new THREE.Vector3(...b.target).sub(new THREE.Vector3(...b.pos));
  const dist = fwd.length();
  fwd.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const half = Math.tan(((b.fov * Math.PI) / 180) / 2) * dist;
  let mx = 0;
  let my = 0;
  let radial = 0;
  const pts: [number, number][] = [
    [0, 0],
    [-0.6, -0.6],
    [0.6, -0.6],
    [-0.6, 0.6],
    [0.6, 0.6],
  ];
  for (const [u, v] of pts) {
    const w = new THREE.Vector3(...b.target).addScaledVector(right, u * half * (W / H)).addScaledVector(up, v * half);
    const pa = w.clone().project(ca);
    const pb = w.clone().project(cb);
    const dx = (pb.x - pa.x) * 0.5 * W;
    const dy = -(pb.y - pa.y) * 0.5 * H;
    mx += dx / pts.length;
    my += dy / pts.length;
    if (u || v) {
      const r = Math.hypot(u, v);
      radial += Math.abs((dx * u + -dy * v) / r) / (pts.length - 1);
    }
  }
  return {mx, my, radial};
};

export const Stage3D: React.FC<Stage3DProps> = ({path, set, fog, light, cast, labels = false, grade = {}, foreground, extras, shadows, bloom, film}) => {
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = frame / fps;
  const c = path.at(t);
  const cPrev = path.at(Math.max(0, t - 1 / fps));
  const cam = makeCamera(c, W / H);

  // desenfoque de movimiento
  const m = screenMotion(cPrev, c, W, H);
  const lin = Math.hypot(m.mx, m.my) * SHUTTER;
  const ang = Math.atan2(m.my, m.mx);
  const dirBlur = !DRAFT && !LITE && lin > 1.5 ? Math.min(70, lin / 2.2) : 0;
  const radBlur = !DRAFT && !LITE && m.radial * SHUTTER > 2 ? Math.min(8, (m.radial * SHUTTER) / 4) : 0;

  // foco
  const ap = c.aperture ?? 0;
  const focus = c.focus;
  const defocus = (depth: number) => (!DRAFT && focus && ap > 0 ? Math.min(14, ap * Math.abs(1 - focus / Math.max(0.2, depth))) : 0);
  const worldDepth = Math.hypot(c.target[0] - c.pos[0], c.target[1] - c.pos[1], c.target[2] - c.pos[2]) + 1.8;
  const worldBlur = defocus(worldDepth);

  const lp = projectRig(cam, light.pos, W, H);
  const bloomId = `s3d-bloom-${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const useBloom = bloom !== false && !DRAFT && !PERF.noBloom && !film;
  if (PERF.noShadow || DRAFT) shadows = undefined;
  if (PERF.noFg) foreground = undefined;
  const actors = [...(extras ? extras(t) : []), ...cast(t)]
    .map((a) => ({a, p: projectRig(cam, a.at, W, H, a.height ?? 1.75)}))
    .filter((x) => x.p.visible)
    .sort((x, y) => y.p.depth - x.p.depth);

  const overHands: {x: number; y: number; s: number; role: string}[] = [];
  const content = (
    <AbsoluteFill>
      {useBloom && <BloomFilter id={bloomId} {...(bloom || {})} />}
      {/* bloom sólo en el set (lámparas, velas, cielo): las caras de cristal son claras y no deben brillar */}
      <AbsoluteFill style={{filter: [useBloom ? `url(#${bloomId})` : '', worldBlur > 0.3 ? `blur(${worldBlur.toFixed(2)}px)` : ''].join(' ').trim() || undefined}}>
        <ThreeCanvas
          width={W}
          height={H}
          linear={false}
          gl={{antialias: !PERF.noAA}}
          shadows={shadows ? 'soft' : false}
          onCreated={({gl}) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
        >
          <CameraDriver c={c} />
          <fog attach="fog" args={[fog.color, fog.near, fog.far]} />
          {set}
          {film && <FilmLook spec={film} draft={DRAFT} background={fog.color} />}
          {shadows && (
            <Shadows
              spec={shadows}
              lightPos={light.pos}
              target={c.target}
              casters={actors.map(({a}) => {
                const r = a.rig as RigConfig;
                return {at: a.at, height: a.height ?? 1.75, sitting: r.sit ?? (r.posture === 'sitting' ? 1 : 0), kneeling: r.kneel ?? (r.posture === 'kneeling' ? 1 : 0)};
              })}
            />
          )}
          {actors.map(({a}, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[a.at[0], 0.012, a.at[2]]}>
              <circleGeometry args={[0.32 * ((a.height ?? 1.75) / 1.75), 32]} />
              <meshBasicMaterial color="#120A1E" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
        </ThreeCanvas>
      </AbsoluteFill>
      <SceneLightProvider spec={{mood: 'interior', light: {color: light.color, x: lp.x, y: lp.y, intensity: light.intensity ?? 0.85, ambient: light.ambient}}}>
        <CastContext.Provider value="modern">
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <defs>
              {film?.cast && actors.map(({p}, i) => <CastLightFilter key={`cl${i}`} id={`${bloomId}-cl-${i}`} spec={film.cast!} s={p.scale} />)}
              {actors.map(({p}, i) => {
                const b = defocus(p.depth);
                return b > 0.3 ? (
                  <filter key={i} id={`s3d-dof-${i}`} x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation={b.toFixed(2)} />
                  </filter>
                ) : null;
              })}
            </defs>
            {actors.map(({a, p}, i) => {
              let rig = a.rig as RigConfig;
              // tocar a otro personaje (IK a su hombro / mano / espalda / cabeza, en coordenadas de pantalla)
              const reachT: Partial<RigConfig> = {};
              if (a.reach) {
                const other = actors.find((x) => x.a.name === a.reach!.to);
                if (other) {
                  const o = other.p;
                  const oFlip = (other.a.rig as RigConfig).flipHorizontal ? -1 : 1;
                  const sy = o.y - (((other.a.rig as RigConfig).sit ?? ((other.a.rig as RigConfig).posture === 'sitting' ? 1 : 0)) > 0.5 ? 450 : 550) * o.scale;
                  const towardMe = Math.sign(p.x - o.x) || 1;
                  const pt =
                    a.reach.part === 'shoulder'
                      ? {x: o.x + towardMe * 52 * o.scale, y: sy + 10 * o.scale}
                      : a.reach.part === 'head'
                        ? {x: o.x + towardMe * 30 * o.scale, y: sy - 150 * o.scale}
                        : a.reach.part === 'back'
                          ? {x: o.x + towardMe * 14 * o.scale, y: sy + 95 * o.scale}
                          : {x: (o.x + p.x) / 2, y: o.y - 300 * o.scale};
                  void oFlip;
                  const which = a.reach.hand ?? (a.reach.part === 'back' ? 'both' : 'right');
                  const myFlip = (rig.flipHorizontal ?? false) ? -1 : 1;
                  // 'right' = la mano del lado hacia el que mira el personaje
                  const near = myFlip === 1 ? 'rightHandTarget' : 'leftHandTarget';
                  const far = myFlip === 1 ? 'leftHandTarget' : 'rightHandTarget';
                  if (which === 'both') {
                    reachT[near] = {x: pt.x + 30 * o.scale, y: pt.y};
                    reachT[far] = {x: pt.x - 30 * o.scale, y: pt.y + 20 * o.scale};
                  } else reachT[which === 'right' ? near : far] = pt;
                  // abrazo / mano en el hombro desde DETRÁS: el otro se dibuja encima y taparía las manos; se
                  // vuelven a pintar sobre él (fase E) para que se lea que lo rodea con los brazos
                  // …sólo si el de delante nos da la espalda (si mira a cámara, las manos en su espalda no se ven)
                  const of = other.a.facing;
                  const backToCam = !!of && of[0] * (c.pos[0] - other.a.at[0]) + of[2] * (c.pos[2] - other.a.at[2]) < 0;
                  if (o.depth < p.depth && backToCam && (a.reach.part === 'back' || a.reach.part === 'shoulder')) {
                    for (const h of Object.values(reachT)) if (h && typeof h === 'object' && 'x' in h) overHands.push({x: (h as {x: number}).x, y: (h as {y: number}).y, s: p.scale, role: rig.role});
                  }
                }
              }
              if (a.facing) {
                const ahead: V3 = [a.at[0] + a.facing[0] * 0.4, a.at[1], a.at[2] + a.facing[2] * 0.4];
                const q = projectRig(cam, ahead, W, H, a.height ?? 1.75);
                const dx = q.x - p.x;
                // cuánto cruza el plano: px laterales por 0.4 m de avance, en "alturas de cuerpo" (≈0.23 si va de lado)
                const lateral = Math.abs(dx) / Math.max(1, p.scale * 742);
                // caminando de frente: hacia la cámara = de frente; alejándose = de espaldas
                const away = a.facing[0] * (c.pos[0] - a.at[0]) + a.facing[2] * (c.pos[2] - a.at[2]) < 0;
                rig = {...rig, flipHorizontal: rig.flipHorizontal ?? dx < 0, ...(a.walking && rig.view === undefined ? {view: lateral > 0.1 ? ('profile' as const) : away ? ('back' as const) : ('front' as const)} : {})};
                // quieto: vista según el ángulo entre hacia dónde mira y la cámara (frente / 3/4 / perfil)
                if (!a.walking && rig.view === undefined) {
                  const fl = Math.hypot(a.facing[0], a.facing[2]) || 1;
                  const tc = [c.pos[0] - a.at[0], c.pos[2] - a.at[2]];
                  const tl = Math.hypot(tc[0], tc[1]) || 1;
                  const ang = (Math.acos(Math.max(-1, Math.min(1, (a.facing[0] * tc[0] + a.facing[2] * tc[1]) / (fl * tl)))) * 180) / Math.PI;
                  rig = {...rig, view: ang < 28 ? 'front' : ang < 68 ? 'threeQuarter' : ang < 125 ? 'profile' : 'back'};
                }
              }
              const flip = rig.flipHorizontal ? -1 : 1;
              // móvil: delante del pecho (el pecho baja si está sentado); las manos lo agarran por IK
              const sitting = rig.posture === 'sitting';
              const ph = {x: p.x + 14 * p.scale * flip, y: p.y - (sitting ? 300 : 400) * p.scale};
              const hands = a.phone ? {leftHandTarget: {x: ph.x - 18 * p.scale, y: ph.y + 14 * p.scale}, rightHandTarget: {x: ph.x + 18 * p.scale, y: ph.y + 14 * p.scale}} : a.holding ? {rightHandTarget: {x: ph.x + 30 * p.scale * flip, y: ph.y + 40 * p.scale}} : {};
              const hp = a.held ? {x: p.x + a.held.x * p.scale * flip, y: p.y - a.held.y * p.scale} : null;
              if (a.held && hp) {
                const gr = (a.held.grip ?? 22) * p.scale;
                const which = a.held.hands ?? 'right';
                const nearK = flip === 1 ? 'rightHandTarget' : 'leftHandTarget';
                const farK = flip === 1 ? 'leftHandTarget' : 'rightHandTarget';
                if (which === 'both') Object.assign(hands, {[nearK]: {x: hp.x + gr * flip, y: hp.y}, [farK]: {x: hp.x - gr * flip, y: hp.y}});
                else Object.assign(hands, {[which === 'right' ? nearK : farK]: {x: hp.x, y: hp.y}});
              }
              Object.assign(hands, reachT);
              return (
                <g key={i} filter={defocus(p.depth) > 0.3 ? `url(#s3d-dof-${i})` : undefined}>
                 <g filter={film?.cast ? `url(#${bloomId}-cl-${i})` : undefined}>
                  {/* un personaje plano no aguanta la cámara encima: se desvanece por debajo de ~1 m */}
                  <SilhouetteRig {...rig} {...hands} x={p.x} y={p.y} scale={p.scale} visible={Math.min(1, Math.max(0, (p.depth - 0.75) / 0.45)) * (rig.visible ?? 1)} />
                  {a.holding && <HeldProp kind={a.holding} x={ph.x + 30 * p.scale * flip} y={ph.y + 40 * p.scale} s={p.scale} />}
                  {a.held && hp && <g transform={`translate(${hp.x} ${hp.y}) scale(${p.scale * flip} ${p.scale}) rotate(${a.held.rot ?? 0})`}>{a.held.node}</g>}
                  {a.phone && (
                    <g transform={`translate(${ph.x} ${ph.y}) scale(${p.scale}) rotate(${-8 * flip})`}>
                      <rect x={-26} y={-44} width={52} height={88} rx={9} fill="#1D1530" />
                      <rect x={-21} y={-38} width={42} height={74} rx={5} fill="#BFE3FF" />
                      <rect x={-21} y={-38} width={42} height={74} rx={5} fill="#FFFFFF" opacity={0.35} style={{mixBlendMode: 'screen'}} />
                      {/* resplandor frío de la pantalla hacia la cara */}
                      <ellipse cx={0} cy={-150} rx={120} ry={150} fill="#9FD0FF" opacity={0.1} style={{mixBlendMode: 'screen'}} />
                    </g>
                  )}
                 </g>
                </g>
              );
            })}
            {overHands.map((h, k) => (
              <circle key={`oh${k}`} cx={h.x} cy={h.y} r={19 * h.s} fill={(TOON_SKIN[h.role] ?? TOON_SKIN.male).glass} stroke={TOON_OUTLINE} strokeWidth={5 * h.s} />
            ))}
          </svg>
        </CastContext.Provider>
      </SceneLightProvider>
      {foreground && (
        <AbsoluteFill style={{filter: worldBlur > 0.3 ? `blur(${worldBlur.toFixed(2)}px)` : undefined}}>
          <ThreeCanvas width={W} height={H} linear={false} gl={{antialias: !PERF.noAA, alpha: true}} onCreated={({gl}) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.setClearColor(0x000000, 0);
          }}>
            <CameraDriver c={c} />
            <fog attach="fog" args={[fog.color, fog.near, fog.far]} />
            {/* siluetas de profundidad (sólo z): lo que está DETRÁS de un personaje no se repinta encima de él */}
            {actors.map(({a}, i) => {
              const r = a.rig as RigConfig;
              const h = (a.height ?? 1.75) * ((r.sit ?? (r.posture === 'sitting' ? 1 : 0)) > 0.5 ? 0.8 : (r.kneel ?? 0) > 0.5 ? 0.66 : 1);
              return (
                <mesh key={i} renderOrder={-10} position={[a.at[0], a.at[1] + h / 2, a.at[2]]} rotation={[0, Math.atan2(c.pos[0] - a.at[0], c.pos[2] - a.at[2]), 0]}>
                  <planeGeometry args={[(a.height ?? 1.75) * 0.6, h]} />
                  <meshBasicMaterial colorWrite={false} />
                </mesh>
              );
            })}
            {foreground}
          </ThreeCanvas>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );

  const iris = c.iris ?? 0;
  const cs = [grade.contrast && grade.contrast !== 1 ? `contrast(${grade.contrast})` : '', grade.saturation && grade.saturation !== 1 ? `saturate(${grade.saturation})` : '', grade.brightness && grade.brightness !== 1 ? `brightness(${grade.brightness})` : ''].join(' ').trim();
  const shown = cs ? <AbsoluteFill style={{filter: cs}}>{content}</AbsoluteFill> : content;
  return (
    <AbsoluteFill style={{background: fog.color, overflow: 'hidden'}}>
      {dirBlur > 0 || radBlur > 0 ? (
        <>
          <svg width={0} height={0} style={{position: 'absolute'}}>
            <filter id="s3d-mb" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation={`${Math.max(dirBlur, radBlur).toFixed(2)} ${radBlur.toFixed(2)}`} edgeMode="duplicate" />
            </filter>
          </svg>
          {/* el filtro difumina en el eje x LOCAL: se gira el contenedor a la dirección del movimiento y se desgira el contenido */}
          <AbsoluteFill style={{transform: `rotate(${ang}rad)`, filter: 'url(#s3d-mb)'}}>
            <AbsoluteFill style={{transform: `rotate(${-ang}rad)`}}>{shown}</AbsoluteFill>
          </AbsoluteFill>
        </>
      ) : (
        shown
      )}
      {grade.lift && <AbsoluteFill style={{background: grade.lift, opacity: grade.liftOpacity ?? 0.08, mixBlendMode: 'screen'}} />}
      {/* etalonaje: lavado de color, viñeta y grano */}
      <AbsoluteFill style={{background: grade.wash ?? '#FF9A5A', opacity: grade.washOpacity ?? 0.07, mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(10,4,20,${grade.vignette ?? 0.55}) 100%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${grain()})`,
          backgroundPosition: `${(frame * 97) % 256}px ${(frame * 61) % 256}px`,
          opacity: DRAFT ? 0 : grade.grain ?? 0.05,
          mixBlendMode: 'overlay',
        }}
      />
      {iris > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 46%, rgba(0,0,0,0) ${((1 - iris) * 62).toFixed(1)}%, rgba(8,4,14,0.96) ${((1 - iris) * 62 + 10).toFixed(1)}%)`,
          }}
        />
      )}
      {labels && path.labelAt(t) && (
        <div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <div style={{background: 'rgba(10,10,20,0.62)', color: '#FDE68A', fontFamily: 'sans-serif', fontWeight: 700, fontSize: 34, padding: '10px 24px', borderRadius: 14}}>
            CÁMARA 3D · {path.labelAt(t)}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
