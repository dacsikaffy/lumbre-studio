/**
 * EL CAMIÓN (dic. 2026, «El último autobús»): autobús urbano de colores, sin exagerar el toque latino (franjas
 * verde azulado y amarillo, letrero de ruta iluminado). Ventanas encendidas por dentro, faros y luces traseras,
 * puertas que se cierran (dos hojas que se deslizan) y arranque con aceleración.
 * Medidas en metros: 9 m de largo, 2.4 de ancho, 3 de alto. Avanza a lo largo de x; puertas en el lado −z (acera).
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, LightShaft, ToonMesh, useToonRamp, type V3} from './core';

export interface BusSpec {
  /** Centro del autobús parado (x) y carril (z). */
  x: number;
  z?: number;
  /** +1 avanza hacia +x, −1 hacia −x. */
  dir?: 1 | -1;
  /** Segundo LOCAL en que se cierran las puertas (antes: abiertas). Sin él, cerradas. */
  doorsCloseAt?: number;
  /** Segundo LOCAL en que arranca (antes: parado). Negativo = ya iba en marcha. */
  departAt?: number;
  /** Aceleración (m/s²) y velocidad máxima (m/s). */
  accel?: number;
  vmax?: number;
}

/** Posición x del centro en el tiempo local `t`. */
export const busX = (s: BusSpec, t: number) => {
  const dir = s.dir ?? 1;
  if (s.departAt === undefined || t <= s.departAt) return s.x;
  const a = s.accel ?? 2.2;
  const vmax = s.vmax ?? 9;
  const dt = t - s.departAt;
  const tA = vmax / a;
  const d = dt < tA ? 0.5 * a * dt * dt : 0.5 * a * tA * tA + vmax * (dt - tA);
  return s.x + dir * d;
};

export const Bus: React.FC<{spec: BusSpec}> = ({spec}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const hard = useToonRamp('hard');
  const G = useMemo(() => ({box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20)}), []);
  const dir = spec.dir ?? 1;
  const z = spec.z ?? 0;
  const x = busX(spec, t);
  const moving = spec.departAt !== undefined && t > spec.departAt;
  // puertas: 1 = abiertas, 0 = cerradas (0.35 s para cerrarse)
  const open = spec.doorsCloseAt === undefined ? 0 : Math.max(0, Math.min(1, (spec.doorsCloseAt + 0.35 - t) / 0.35));
  // vaivén al arrancar
  const rock = moving ? Math.sin((t - spec.departAt!) * 9) * 0.012 * Math.max(0, 1 - (t - spec.departAt!) / 1.5) : 0;
  const front = dir * 4.5; // extremo delantero (x local)
  const doorX = dir * 3.2; // puerta delantera
  const doorX2 = dir * -0.6; // puerta central
  return (
    <group position={[x, 0, z]} rotation={[0, 0, rock]}>
      {/* carrocería: blanco roto con franjas */}
      <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 1.65, 0]} scale={[9, 2.5, 2.4]} ramp={hard} outline={0.03} />
      <ToonMesh geometry={G.box} color="#2F8C8C" position={[0, 0.75, 0]} scale={[9.04, 0.55, 2.44]} ramp={hard} outline={0} />
      <ToonMesh geometry={G.box} color="#F2C14E" position={[0, 1.08, 0]} scale={[9.04, 0.12, 2.44]} ramp={hard} outline={0} />
      <ToonMesh geometry={G.box} color="#E8E4DA" position={[0, 2.98, 0]} scale={[8.6, 0.16, 2.2]} ramp={hard} outline={0.012} />
      {/* ventanas encendidas a lo largo de los dos lados */}
      {[-1, 1].map((side) =>
        Array.from({length: 6}, (_, i) => {
          const wx = -3.3 + i * 1.3;
          if (side < 0 && (Math.abs(wx - doorX) < 0.7 || Math.abs(wx - doorX2) < 0.7)) return null;
          return (
            <mesh key={`${side}${i}`} position={[wx, 2.05, side * 1.215]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
              <planeGeometry args={[1.05, 0.95]} />
              <meshBasicMaterial color="#FFD9A0" />
            </mesh>
          );
        }),
      )}
      <Glow position={[0, 2.1, -1.5]} size={6} color="#FFC88A" opacity={0.18} />
      {/* parabrisas y letrero de ruta */}
      <mesh position={[front + dir * 0.02, 1.95, 0]} rotation={[0, dir * Math.PI / 2, 0]}>
        <planeGeometry args={[2.1, 1.3]} />
        <meshBasicMaterial color="#3A4A6A" />
      </mesh>
      <mesh position={[front + dir * 0.03, 2.78, 0]} rotation={[0, dir * Math.PI / 2, 0]}>
        <planeGeometry args={[1.6, 0.28]} />
        <meshBasicMaterial color="#FFB040" />
      </mesh>
      <Glow position={[front + dir * 0.2, 2.78, 0]} size={1.4} color="#FFB040" opacity={0.6} />
      {/* puertas (lado acera, −z): dos hojas que se deslizan */}
      {[doorX, doorX2].map((dx) => (
        <group key={dx} position={[dx, 0, -1.22]}>
          <mesh position={[0, 1.4, -0.005]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.1, 2.3]} />
            <meshBasicMaterial color="#FFE2B0" />
          </mesh>
          {[-1, 1].map((sd) => (
            <ToonMesh key={sd} geometry={G.box} color="#3A4A6A" position={[sd * (0.28 + 0.42 * open), 1.4, -0.03]} scale={[0.54, 2.3, 0.04]} ramp={hard} outline={0.01} />
          ))}
          {open > 0.05 && <Glow position={[0, 1.4, -0.4]} size={2.2} color="#FFD9A0" opacity={0.4 * open} />}
        </group>
      ))}
      {/* parte trasera: ventana, letrero de ruta, defensa */}
      <mesh position={[-front - dir * 0.02, 2.05, 0]} rotation={[0, -dir * Math.PI / 2, 0]}>
        <planeGeometry args={[1.9, 1.0]} />
        <meshBasicMaterial color="#FFD9A0" />
      </mesh>
      <mesh position={[-front - dir * 0.03, 2.8, 0]} rotation={[0, -dir * Math.PI / 2, 0]}>
        <planeGeometry args={[1.2, 0.24]} />
        <meshBasicMaterial color="#FFB040" />
      </mesh>
      <ToonMesh geometry={G.box} color="#2A2834" position={[-front - dir * 0.05, 0.42, 0]} scale={[0.12, 0.3, 2.3]} ramp={hard} outline={0.01} />
      {/* ruedas */}
      {[-1, 1].map((side) =>
        [dir * 3, dir * -2.6].map((wx) => (
          <ToonMesh key={`${side}${wx}`} geometry={G.cyl} color="#1D1530" position={[wx, 0.45, side * 1.15]} rotation={[Math.PI / 2, 0, 0]} scale={[0.9, 0.3, 0.9]} ramp={hard} outline={0.012} />
        )),
      )}
      {/* faros (con haz hacia delante) y luces traseras */}
      {[-0.8, 0.8].map((zz) => (
        <group key={zz}>
          <Glow position={[front + dir * 0.1, 0.8, zz]} size={1.2} color="#FFF4D0" opacity={0.9} />
          <Glow position={[-front - dir * 0.1, 0.85, zz]} size={moving ? 0.9 : 1.2} color="#FF3A3A" opacity={0.85} />
        </group>
      ))}
      <LightShaft from={[front + dir * 0.2, 0.8, 0] as V3} to={[front + dir * 7, 0, 0] as V3} r0={0.5} r1={2.2} color="#FFF0C8" opacity={0.12} />
    </group>
  );
};

/** Luz de un plano (fase "kits"): halo que se enciende en `from` (s local) y crece en `fade` s. */
export interface LightFxSpec {
  at: V3;
  size: number;
  color: string;
  from?: number;
  fade?: number;
  opacity?: number;
  /** Haz de luz hacia `to` (p. ej. la puerta que se abre y alumbra la acera). */
  to?: V3;
}

export const LightFx: React.FC<{spec: LightFxSpec}> = ({spec}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const k = Math.max(0, Math.min(1, (t - (spec.from ?? 0)) / (spec.fade ?? 0.6)));
  if (k <= 0) return null;
  const o = (spec.opacity ?? 0.7) * k;
  return (
    <group>
      <Glow position={spec.at} size={spec.size * (0.6 + 0.4 * k)} color={spec.color} opacity={o} />
      {spec.to && <LightShaft from={spec.at} to={spec.to} r0={0.5} r1={1.4} color={spec.color} opacity={0.22 * k} />}
      {spec.to && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[spec.to[0], 0.02, spec.to[2]]}>
          <circleGeometry args={[1.1, 32]} />
          <meshBasicMaterial color={spec.color} transparent opacity={0.3 * k} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};
