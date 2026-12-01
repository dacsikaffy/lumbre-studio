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
import {SceneLightProvider} from '../environment/Environment';
import {CastContext} from '../characters/castContext';
import type {RigConfig} from '../data/types';
import {CameraDriver, makeCamera, projectRig, type V3} from './core';
import type {CamPath, CamState} from './camera';

export interface Actor3D {
  /** Pies en el mundo (m). */
  at: V3;
  /** Altura en metros (pies → coronilla). */
  height?: number;
  rig: Omit<RigConfig, 'x' | 'y' | 'scale'>;
  /** Sostiene un móvil con las dos manos (IK) delante del pecho; su pantalla le ilumina la cara. */
  phone?: boolean;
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
}

const SHUTTER = 0.5; // fracción de frame con el obturador abierto (180°)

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

export const Stage3D: React.FC<Stage3DProps> = ({path, set, fog, light, cast, labels = false, grade = {}}) => {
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
  const dirBlur = lin > 1.5 ? Math.min(70, lin / 2.2) : 0;
  const radBlur = m.radial * SHUTTER > 2 ? Math.min(8, (m.radial * SHUTTER) / 4) : 0;

  // foco
  const ap = c.aperture ?? 0;
  const focus = c.focus;
  const defocus = (depth: number) => (focus && ap > 0 ? Math.min(14, ap * Math.abs(1 - focus / Math.max(0.2, depth))) : 0);
  const worldDepth = Math.hypot(c.target[0] - c.pos[0], c.target[1] - c.pos[1], c.target[2] - c.pos[2]) + 1.8;
  const worldBlur = defocus(worldDepth);

  const lp = projectRig(cam, light.pos, W, H);
  const actors = cast(t)
    .map((a) => ({a, p: projectRig(cam, a.at, W, H, a.height ?? 1.75)}))
    .filter((x) => x.p.visible)
    .sort((x, y) => y.p.depth - x.p.depth);

  const content = (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: worldBlur > 0.3 ? `blur(${worldBlur.toFixed(2)}px)` : undefined}}>
        <ThreeCanvas width={W} height={H} linear={false} gl={{antialias: true}} onCreated={({gl}) => (gl.outputColorSpace = THREE.SRGBColorSpace)}>
          <CameraDriver c={c} />
          <fog attach="fog" args={[fog.color, fog.near, fog.far]} />
          {set}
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
              const rig = a.rig as RigConfig;
              const flip = rig.flipHorizontal ? -1 : 1;
              // móvil: delante del pecho (el pecho baja si está sentado); las manos lo agarran por IK
              const sitting = rig.posture === 'sitting';
              const ph = {x: p.x + 14 * p.scale * flip, y: p.y - (sitting ? 300 : 400) * p.scale};
              const hands = a.phone ? {leftHandTarget: {x: ph.x - 18 * p.scale, y: ph.y + 14 * p.scale}, rightHandTarget: {x: ph.x + 18 * p.scale, y: ph.y + 14 * p.scale}} : {};
              return (
                <g key={i} filter={defocus(p.depth) > 0.3 ? `url(#s3d-dof-${i})` : undefined}>
                  {/* un personaje plano no aguanta la cámara encima: se desvanece por debajo de ~1 m */}
                  <SilhouetteRig {...rig} {...hands} x={p.x} y={p.y} scale={p.scale} visible={Math.min(1, Math.max(0, (p.depth - 0.75) / 0.45)) * (rig.visible ?? 1)} />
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
              );
            })}
          </svg>
        </CastContext.Provider>
      </SceneLightProvider>
    </AbsoluteFill>
  );

  const iris = c.iris ?? 0;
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
            <AbsoluteFill style={{transform: `rotate(${-ang}rad)`}}>{content}</AbsoluteFill>
          </AbsoluteFill>
        </>
      ) : (
        content
      )}
      {/* etalonaje: lavado de color, viñeta y grano */}
      <AbsoluteFill style={{background: grade.wash ?? '#FF9A5A', opacity: grade.washOpacity ?? 0.07, mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(10,4,20,${grade.vignette ?? 0.55}) 100%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${grain()})`,
          backgroundPosition: `${(frame * 97) % 256}px ${(frame * 61) % 256}px`,
          opacity: grade.grain ?? 0.05,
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
