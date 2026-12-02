/**
 * Set 5: LA PUERTA Y LA CALLE (dic. 2026). Esperar en la puerta, llegar a la hora, irse caminando, la lluvia.
 * Toque latinoamericano sin exagerar: fachadas pastel de dos plantas, puerta de madera con farolito, azulejo
 * de número tipo talavera, balcones de hierro, toldo a rayas en la tiendita, macetas, adoquín.
 * Metros; la acera va a lo largo de x (z ≈ −1.9 … −1.2), las fachadas en z = −2.5, la calle hacia la cámara.
 * Variantes: night (seca) · rain (lluvia que cae, charcos que reflejan las luces) · dusk (cielo naranja-morado).
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export type StreetVariant = 'night' | 'rain' | 'dusk';

export const STREET = {
  /** Delante de la puerta (esperar, tocar, despedirse). */
  door: [0, 0, -1.75] as V3,
  /** Bajo el farol. */
  lamp: [2.4, 0, -1.6] as V3,
  /** Acera: para caminar a lo largo de x. */
  walkZ: -1.55,
  look: {
    night: {fog: '#1A1A34', light: {pos: [2.4, 3.8, -1.6] as V3, color: '#FFB86B', ambient: '#3B3B7A'}},
    rain: {fog: '#1C2238', light: {pos: [2.4, 3.8, -1.6] as V3, color: '#FFC88A', ambient: '#3A4A7A'}},
    dusk: {fog: '#C88A90', light: {pos: [12, 3, -4] as V3, color: '#FF9A5A', ambient: '#8A5A8A', intensity: 0.95}},
  },
};

const HOUSES = [
  {x: -6.4, c: '#E8C878', shop: false},
  {x: -3.2, c: '#9AD0C4', shop: true},
  {x: 0, c: '#F2B8A8', shop: false, hero: true},
  {x: 3.2, c: '#C8B8E8', shop: false},
  {x: 6.4, c: '#F0D8A0', shop: false},
] as const;

const useSky = (v: StreetVariant) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 8;
    c.height = 128;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, 128);
    if (v === 'dusk') {
      grd.addColorStop(0, '#3A2A6A');
      grd.addColorStop(0.55, '#C8607A');
      grd.addColorStop(1, '#FFB070');
    } else if (v === 'rain') {
      grd.addColorStop(0, '#141A30');
      grd.addColorStop(1, '#2E3858');
    } else {
      grd.addColorStop(0, '#0E1236');
      grd.addColorStop(1, '#2A2A60');
    }
    g.fillStyle = grd;
    g.fillRect(0, 0, 8, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [v]);

/** Lluvia que cae: líneas finas que bajan (deterministas en t). */
const RainFall: React.FC<{t: number; box: [V3, V3]; count?: number}> = ({t, box, count = 420}) => {
  const seeds = useMemo(() => {
    let s = 77;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({length: count}, () => [rnd(), rnd(), rnd(), 0.8 + rnd() * 0.5]);
  }, [count]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const [a, b] = box;
  const pos = new Float32Array(count * 6);
  seeds.forEach(([u, v, w, sp], i) => {
    const x = a[0] + (b[0] - a[0]) * u;
    const z = a[2] + (b[2] - a[2]) * w;
    const h = b[1] - a[1];
    const y = b[1] - (((v * h + t * 9 * sp) % h) + h) % h;
    pos.set([x, y, z, x - 0.02, y - 0.28, z], i * 6);
  });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#D8E4FF" transparent opacity={0.7} depthWrite={false} />
    </lineSegments>
  );
};

export const StreetSet: React.FC<{variant?: StreetVariant}> = ({variant = 'night'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const rain = variant === 'rain';
  const dusk = variant === 'dusk';
  const nightish = !dusk;
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const plaster = useCanvasTexture('plaster', '#E8D0C0', [2, 2]);
  const cobble = useCanvasTexture('stone', '#5A5A6A', [10, 6]);
  const awning = useCanvasTexture('stripes', '#F2EFE8', [1, 1]);
  const sky = useSky(variant);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 18),
      sphere: new THREE.SphereGeometry(0.5, 16, 12),
    }),
    [],
  );
  const lit = (i: number, k: number) => nightish && ((i * 7 + k * 3) % 5 !== 0);
  return (
    <group>
      {/* cielo */}
      <mesh position={[0, 7, -14]}>
        <planeGeometry args={[60, 22]} />
        <meshBasicMaterial map={sky} fog={false} />
      </mesh>
      {/* calle de adoquín, bordillo y acera */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[30, 10]} />
        <meshToonMaterial color={rain ? '#5A6078' : '#8A8494'} map={cobble} gradientMap={soft} emissive={dusk ? '#3A2A3A' : '#262640'} emissiveIntensity={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -1.85]}>
        <planeGeometry args={[30, 1.3]} />
        <meshToonMaterial color={rain ? '#6A6A80' : '#A89C94'} gradientMap={soft} />
      </mesh>
      <ToonMesh geometry={G.box} color="#8A8090" position={[0, 0.04, -1.2]} scale={[30, 0.08, 0.12]} ramp={hard} outline={0.008} />
      {/* charcos que reflejan las luces (lluvia) */}
      {rain &&
        [
          [2.3, -0.4, 1.4, 0.6],
          [-1.2, 0.6, 1.8, 0.5],
          [0.4, -1.55, 1.0, 0.25],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.009, z]} scale={[w, d, 1]}>
            <circleGeometry args={[0.5, 32]} />
            <meshBasicMaterial color="#B89060" transparent opacity={0.3 + 0.06 * Math.sin(t * 3 + i)} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}

      {/* casas */}
      {HOUSES.map((h, i) => (
        <group key={i} position={[h.x, 0, -2.5]}>
          <ToonMesh geometry={G.box} color={h.c} position={[0, 3, -0.3]} scale={[3.15, 6, 0.6]} ramp={hard} outline={0.02} />
          <mesh position={[0, 3, 0.005]}>
            <planeGeometry args={[3.1, 6]} />
            <meshToonMaterial color={h.c} map={plaster} gradientMap={soft} />
          </mesh>
          <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 6.05, 0.05]} scale={[3.2, 0.18, 0.18]} ramp={hard} outline={0.012} />
          {/* planta alta: dos ventanas con balcón de hierro */}
          {[-0.75, 0.75].map((dx, k) => (
            <group key={k} position={[dx, 4.0, 0.02]}>
              <ToonMesh geometry={G.box} color="#F2EFE8" scale={[0.82, 1.32, 0.06]} ramp={hard} outline={0.01} />
              <mesh position={[0, 0, 0.04]}>
                <planeGeometry args={[0.66, 1.16]} />
                <meshBasicMaterial color={lit(i, k) ? '#FFC877' : dusk ? '#5A4A6A' : '#22263A'} />
              </mesh>
              {lit(i, k) && <Glow position={[0, 0, 0.1]} size={1.4} color="#FFB86B" opacity={0.35} />}
              <ToonMesh geometry={G.box} color="#2A2230" position={[0, -0.6, 0.28]} scale={[1.0, 0.05, 0.5]} ramp={hard} outline={0.006} />
              <ToonMesh geometry={G.box} color="#2A2230" position={[0, -0.32, 0.52]} scale={[1.0, 0.04, 0.03]} ramp={hard} outline={0.004} />
              {[-0.45, -0.22, 0, 0.22, 0.45].map((bx) => (
                <ToonMesh key={bx} geometry={G.box} color="#2A2230" position={[bx, -0.46, 0.52]} scale={[0.025, 0.28, 0.025]} ramp={hard} outline={0} />
              ))}
              {k === 1 && (i + 1) % 2 === 0 && (
                <>
                  <ToonMesh geometry={G.cyl} color="#C9643E" position={[0.3, -0.48, 0.38]} scale={[0.16, 0.18, 0.16]} ramp={hard} outline={0.006} />
                  <ToonMesh geometry={G.sphere} color="#E0508E" position={[0.3, -0.3, 0.38]} scale={[0.3, 0.22, 0.3]} ramp={hard} outline={0.008} />
                </>
              )}
            </group>
          ))}
          {/* planta baja */}
          {h.shop ? (
            <group position={[0, 0, 0.02]}>
              <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 1.2, 0]} scale={[2.3, 1.8, 0.06]} ramp={hard} outline={0.01} />
              <mesh position={[0, 1.2, 0.04]}>
                <planeGeometry args={[2.1, 1.6]} />
                <meshBasicMaterial color={nightish ? '#FFD49A' : '#E8D8B8'} />
              </mesh>
              {/* estantes con frascos */}
              {[0.8, 1.3].map((y) =>
                [-0.8, -0.4, 0, 0.4, 0.8].map((x, j) => (
                  <ToonMesh key={`${y}${x}`} geometry={G.cyl} color={['#E8665A', '#3E8E6E', '#F2C14E', '#4C6FA8', '#C9643E'][j]} position={[x, y, 0.1]} scale={[0.14, 0.24, 0.1]} ramp={hard} outline={0.006} />
                )),
              )}
              {nightish && <Glow position={[0, 1.2, 0.2]} size={3} color="#FFC88A" opacity={0.35} />}
              <group position={[0, 2.35, 0.55]} rotation={[0.45, 0, 0]}>
                <ToonMesh geometry={G.box} color="#F2EFE8" map={awning} scale={[2.6, 0.04, 1.1]} ramp={hard} outline={0.012} />
              </group>
            </group>
          ) : (
            <group position={[0, 0, 0.02]}>
              <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 1.15, 0]} scale={[1.2, 2.3, 0.08]} ramp={hard} outline={0.012} />
              {[-0.27, 0.27].map((dx) => (
                <ToonMesh key={dx} geometry={G.box} color={'hero' in h ? '#2F5A6A' : '#7A4E36'} position={[dx, 1.1, 0.05]} scale={[0.5, 2.15, 0.06]} ramp={hard} outline={0.01} />
              ))}
              {[-0.1, 0.1].map((dx) => (
                <ToonMesh key={dx} geometry={G.sphere} color="#E0A43A" position={[dx, 1.1, 0.1]} scale={[0.05, 0.05, 0.05]} ramp={hard} outline={0.004} />
              ))}
              <ToonMesh geometry={G.box} color="#B8A898" position={[0, 0.06, 0.25]} scale={[1.4, 0.12, 0.45]} ramp={hard} outline={0.01} />
              {'hero' in h && (
                <>
                  {/* farolito sobre la puerta y azulejo con el número */}
                  <ToonMesh geometry={G.box} color="#FFE8C0" emissive={nightish ? '#FFC27A' : undefined} emissiveIntensity={1.4} position={[0, 2.55, 0.18]} scale={[0.18, 0.24, 0.18]} ramp={hard} outline={0.01} />
                  {nightish && <Glow position={[0, 2.55, 0.3]} size={1.0} color="#FFB86B" opacity={0.6} />}
                  <ToonMesh geometry={G.box} color="#F2EFE8" position={[0.9, 1.7, 0.05]} scale={[0.26, 0.26, 0.03]} ramp={hard} outline={0.008} />
                  <mesh position={[0.9, 1.7, 0.07]}>
                    <circleGeometry args={[0.09, 20]} />
                    <meshBasicMaterial color="#2F4A9A" />
                  </mesh>
                  {[-1, 1].map((sd) => (
                    <group key={sd} position={[sd * 0.95, 0, 0.35]}>
                      <ToonMesh geometry={G.cyl} color="#C9643E" position={[0, 0.25, 0]} scale={[0.36, 0.5, 0.36]} ramp={hard} outline={0.01} />
                      <ToonMesh geometry={G.sphere} color="#3E8E6E" position={[0, 0.7, 0]} scale={[0.5, 0.5, 0.5]} ramp={hard} outline={0.012} />
                    </group>
                  ))}
                </>
              )}
              {[-1.15, 1.15].map((dx) => (
                <group key={dx} position={[dx, 1.25, 0.02]}>
                  {!('hero' in h) && (
                    <>
                      <ToonMesh geometry={G.box} color="#F2EFE8" scale={[0.55, 0.9, 0.05]} ramp={hard} outline={0.008} />
                      <mesh position={[0, 0, 0.03]}>
                        <planeGeometry args={[0.44, 0.78]} />
                        <meshBasicMaterial color={lit(i, dx > 0 ? 3 : 2) ? '#FFC877' : '#22263A'} />
                      </mesh>
                    </>
                  )}
                </group>
              ))}
            </group>
          )}
        </group>
      ))}

      {/* farol */}
      <group position={[2.4, 0, -1.35]}>
        <ToonMesh geometry={G.cyl} color="#2A2230" position={[0, 1.9, 0]} scale={[0.09, 3.8, 0.09]} ramp={hard} outline={0.01} />
        <ToonMesh geometry={G.cyl} color="#2A2230" position={[0, 0.1, 0]} scale={[0.26, 0.2, 0.26]} ramp={hard} outline={0.01} />
        <ToonMesh geometry={G.box} color="#FFE8C0" emissive={nightish ? '#FFC27A' : undefined} emissiveIntensity={1.5} position={[0, 3.9, 0]} scale={[0.34, 0.44, 0.34]} ramp={hard} outline={0.014} />
        {nightish && (
          <>
            <Glow position={[0, 3.9, 0.05]} size={2.2} color="#FFB86B" opacity={0.6} />
            <LightShaft from={[0, 3.7, 0]} to={[0, 0, 0.2]} r0={0.2} r1={1.6} color="#FFC88A" opacity={rain ? 0.2 : 0.14} />
          </>
        )}
      </group>

      {rain && <RainFall t={t} box={[[-4, 0, -2.2], [5, 6, 5]]} count={800} />}

      {/* luces */}
      {dusk ? (
        <>
          <ambientLight color="#E8A8B0" intensity={0.85} />
          <directionalLight color="#FF9A5A" intensity={1.4} position={[12, 3, 4]} />
          <hemisphereLight color="#FFC08A" groundColor="#4A3A6A" intensity={0.5} />
        </>
      ) : (
        <>
          <ambientLight color={rain ? '#6A7AB8' : '#6A6AB8'} intensity={0.72} />
          <pointLight color="#FFB46B" intensity={7} distance={9} decay={1.3} position={[2.4, 3.6, -1.0]} />
          <pointLight color="#FFB46B" intensity={2.5} distance={4} decay={1.5} position={[0, 2.5, -1.9]} />
          <directionalLight color="#8FA0FF" intensity={0.35} position={[-4, 6, 6]} />
          <hemisphereLight color="#8A90D0" groundColor="#2A2240" intensity={0.35} />
        </>
      )}
    </group>
  );
};
