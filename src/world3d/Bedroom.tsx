/**
 * Set 3: EL CUARTO DE SOFÍA (dic. 2026). Toque latinoamericano sin exagerar: paredes de yeso pintadas (verde
 * salvia), piso de barro, ventana con postigos de madera y reja de hierro, cobija tejida a rayas, cruz de madera
 * sencilla, foquitos colgados, fotos, planta. Metros; suelo y = 0, pared del fondo z = −2.6, ventana en la pared
 * derecha (x = +2.6). Variantes:
 *   night  lámpara de buró cálida + luna fría por la ventana (la reja proyecta su sombra), foquitos encendidos
 *   dawn   haz dorado del amanecer por la ventana, lámpara apagada, polvo en la luz
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Dust, Glow, LightShaft, ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export type BedroomVariant = 'night' | 'dawn';

export const BEDROOM = {
  bedFoot: [-0.6, 0, -0.45] as V3,
  /** Sentada en el borde de la cama (pies en el suelo, de cara a cámara). */
  bedEdge: [-0.25, 0, -0.35] as V3,
  /** De rodillas junto a la cama (orar). */
  bedside: [0.35, 0, -1.2] as V3,
  window: [2.55, 1.55, -1.2] as V3,
  lamp: [0.62, 0.98, -2.2] as V3,
  look: {
    night: {fog: '#21183A', light: {pos: [0.62, 0.98, -2.2] as V3, color: '#FFB86B', ambient: '#4B3B7A'}},
    dawn: {fog: '#E8B89A', light: {pos: [3.5, 2.2, -1.2] as V3, color: '#FFC27A', ambient: '#F0A890', intensity: 0.95}},
  },
};

const useWindowSky = (variant: BedroomVariant) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 160;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, 160);
    if (variant === 'night') {
      grd.addColorStop(0, '#141A44');
      grd.addColorStop(1, '#3A3478');
    } else {
      grd.addColorStop(0, '#7FA6D8');
      grd.addColorStop(0.6, '#FFC9A0');
      grd.addColorStop(1, '#FFE0A8');
    }
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 160);
    if (variant === 'night') {
      let s = 3;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.5})`;
        g.fillRect(rnd() * 128, rnd() * 110, 1.6, 1.6);
      }
      g.fillStyle = '#F4F1E6';
      g.beginPath();
      g.arc(88, 40, 14, 0, Math.PI * 2);
      g.fill();
    }
    // tejados y una palmera lejana (silueta), apenas
    g.fillStyle = variant === 'night' ? '#1A1838' : '#B88A7A';
    g.fillRect(0, 130, 128, 30);
    g.beginPath();
    g.moveTo(10, 130);
    g.lineTo(34, 112);
    g.lineTo(58, 130);
    g.fill();
    g.fillRect(96, 118, 3, 14);
    g.beginPath();
    g.ellipse(97.5, 116, 12, 4, 0.3, 0, Math.PI * 2);
    g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [variant]);

export const BedroomSet: React.FC<{variant?: BedroomVariant}> = ({variant = 'night'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const night = variant === 'night';
  const hard = useToonRamp('hard');
  const soft = useToonRamp('soft');
  const wall = useCanvasTexture('plaster', '#BCD6C2', [3, 2]);
  const tiles = useCanvasTexture('tiles', '#C08868', [7, 7]);
  const blanket = useCanvasTexture('stripes', '#E8665A', [1, 1]);
  const sky = useWindowSky(variant);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      cone: new THREE.CylinderGeometry(0.16, 0.26, 0.28, 24, 1, true),
      sphere: new THREE.SphereGeometry(0.5, 18, 12),
    }),
    [],
  );
  const W = BEDROOM.window;
  // foquitos: catenaria en la pared del fondo
  const bulbs = useMemo(() => Array.from({length: 15}, (_, i) => {
    const u = i / 14;
    const x = -2.3 + u * 4.6;
    return [x, 2.75 - Math.sin(u * Math.PI) * 0.28 - 0.06 * Math.sin(u * Math.PI * 3), -2.55] as V3;
  }), []);
  const BULB_COLS = ['#FFD08A', '#FF9A8A', '#FFE6B0', '#9FE0D0'];

  return (
    <group>
      {/* arquitectura */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshToonMaterial color="#D09A78" map={tiles} gradientMap={soft} />
      </mesh>
      <mesh position={[0, 1.6, -2.6]}>
        <planeGeometry args={[6, 3.2]} />
        <meshToonMaterial color="#C4DCC8" map={wall} gradientMap={soft} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 2.6, 1.6, 0.4]} rotation={[0, (-sd * Math.PI) / 2, 0]}>
          <planeGeometry args={[6, 3.2]} />
          <meshToonMaterial color="#B8D2BE" map={wall} gradientMap={soft} />
        </mesh>
      ))}
      <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshToonMaterial color="#EDE4D4" gradientMap={soft} />
      </mesh>
      <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 0.06, -2.57]} scale={[6, 0.12, 0.05]} ramp={hard} outline={0.01} />
      {[-1, 1].map((sd) => (
        <ToonMesh key={sd} geometry={G.box} color="#7E9A88" position={[sd * 2.57, 1.6, -2.57]} scale={[0.05, 3.2, 0.05]} ramp={hard} outline={0.01} />
      ))}

      {/* ventana: marco, cielo, reja de hierro y postigos de madera abiertos */}
      <group position={W} rotation={[0, -Math.PI / 2, 0]}>
        <ToonMesh geometry={G.box} color="#F2EFE8" scale={[1.25, 1.45, 0.08]} ramp={hard} />
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.08, 1.28]} />
          <meshBasicMaterial map={sky} />
        </mesh>
        {[-0.36, -0.12, 0.12, 0.36].map((x) => (
          <ToonMesh key={x} geometry={G.cyl} color="#2A2230" position={[x, 0, 0.09]} scale={[0.025, 1.28, 0.025]} ramp={hard} outline={0.006} />
        ))}
        {[-0.4, 0.42].map((y) => (
          <ToonMesh key={y} geometry={G.box} color="#2A2230" position={[0, y, 0.09]} scale={[1.08, 0.03, 0.03]} ramp={hard} outline={0.006} />
        ))}
        {/* volutas de la reja */}
        {[-0.24, 0.24].map((x) => (
          <mesh key={x} position={[x, 0.53, 0.1]}>
            <torusGeometry args={[0.07, 0.012, 6, 20]} />
            <meshToonMaterial color="#2A2230" gradientMap={hard} />
          </mesh>
        ))}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.92, 0, 0.18]} rotation={[0, sd * 0.9, 0]}>
            <ToonMesh geometry={G.box} color="#3E8E8E" scale={[0.6, 1.4, 0.05]} ramp={hard} />
            {[-0.45, -0.15, 0.15, 0.45].map((y) => (
              <ToonMesh key={y} geometry={G.box} color="#357A7A" position={[0, y, 0.03]} scale={[0.5, 0.04, 0.02]} ramp={hard} outline={0} />
            ))}
          </group>
        ))}
        <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, -0.78, 0.12]} scale={[1.4, 0.07, 0.25]} ramp={hard} />
        {/* maceta con flores en el alféizar */}
        <ToonMesh geometry={G.cyl} color="#C9643E" position={[0.4, -0.66, 0.16]} scale={[0.14, 0.16, 0.14]} ramp={hard} outline={0.008} />
        {[0, 1, 2].map((i) => (
          <ToonMesh key={i} geometry={G.sphere} color={['#FF8FA8', '#F2C14E', '#E8665A'][i]} position={[0.36 + i * 0.04, -0.52 + (i % 2) * 0.05, 0.16]} scale={[0.07, 0.07, 0.07]} ramp={hard} outline={0.006} />
        ))}
      </group>
      {/* luz por la ventana: luna fría o amanecer dorado, con la sombra de la reja en el suelo */}
      <LightShaft from={[2.5, 1.7, -1.2]} to={[0.6, 0, -0.9]} r0={0.55} r1={1.0} color={night ? '#8FA0FF' : '#FFC27A'} opacity={night ? 0.12 : 0.22} />
      <group position={[1.0, 0.008, -0.95]} rotation={[-Math.PI / 2, 0, 0.12]}>
        <mesh>
          <planeGeometry args={[1.4, 1.1]} />
          <meshBasicMaterial color={night ? '#6A78C8' : '#FFB86B'} transparent opacity={night ? 0.2 : 0.32} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {[-0.45, -0.15, 0.15, 0.45].map((x) => (
          <mesh key={x} position={[x, 0, 0.001]}>
            <planeGeometry args={[0.05, 1.1]} />
            <meshBasicMaterial color="#120A1E" transparent opacity={0.35} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* cama: cabecera de madera, colchón, cobija tejida, almohadas */}
      <group position={[-0.6, 0, -1.55]}>
        <ToonMesh geometry={G.box} color="#7A4E36" position={[0, 0.6, -1.0]} scale={[1.6, 1.2, 0.08]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#6B4430" position={[0, 0.2, 0]} scale={[1.55, 0.3, 2.0]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#F2EFE8" position={[0, 0.43, 0]} scale={[1.5, 0.18, 1.95]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#E8665A" map={blanket} position={[0, 0.54, 0.3]} scale={[1.56, 0.06, 1.3]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#E8665A" map={blanket} position={[0, 0.34, 0.96]} scale={[1.56, 0.4, 0.04]} ramp={hard} outline={0.012} />
        {[-0.38, 0.38].map((x) => (
          <ToonMesh key={x} geometry={G.box} color="#FBF4E6" position={[x, 0.6, -0.72]} scale={[0.6, 0.16, 0.36]} rotation={[0.3, 0, 0]} ramp={hard} />
        ))}
      </group>
      {/* cruz de madera sencilla sobre la cabecera */}
      <group position={[-0.6, 2.05, -2.56]}>
        <ToonMesh geometry={G.box} color="#8A5A3C" scale={[0.06, 0.5, 0.04]} ramp={hard} outline={0.01} />
        <ToonMesh geometry={G.box} color="#8A5A3C" position={[0, 0.08, 0]} scale={[0.3, 0.06, 0.04]} ramp={hard} outline={0.01} />
      </group>
      {/* fotos en la pared izquierda */}
      {[
        [-0.2, 1.75, 0.5, 0.4, '#F2C14E'],
        [0.5, 1.9, 0.36, 0.46, '#E8665A'],
        [0.35, 1.35, 0.3, 0.26, '#2F8C8C'],
      ].map(([z, y, w, h, c], i) => (
        <group key={i} position={[-2.57, y as number, z as number - 0.8]} rotation={[0, Math.PI / 2, 0]}>
          <ToonMesh geometry={G.box} color={c as string} scale={[w as number, h as number, 0.03]} ramp={hard} outline={0.008} />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[(w as number) * 0.8, (h as number) * 0.8]} />
            <meshToonMaterial color={['#B8D8E0', '#F0D0B0', '#D0E0B8'][i]} gradientMap={soft} />
          </mesh>
        </group>
      ))}
      {/* espejo de pie */}
      <group position={[-2.35, 0, 0.3]} rotation={[0, 0.9, 0]}>
        <ToonMesh geometry={G.box} color="#C99A5A" position={[0, 0.85, 0]} scale={[0.5, 1.6, 0.05]} ramp={hard} />
        <mesh position={[0, 0.85, 0.03]}>
          <planeGeometry args={[0.4, 1.48]} />
          <meshBasicMaterial color={night ? '#4A4A7A' : '#C8D8E8'} />
        </mesh>
        <mesh position={[0.08, 1.1, 0.035]} rotation={[0, 0, 0.5]}>
          <planeGeometry args={[0.06, 0.9]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} />
        </mesh>
      </group>
      {/* buró con lámpara y móvil */}
      <group position={[0.62, 0, -2.2]}>
        <ToonMesh geometry={G.box} color="#8A5A3C" position={[0, 0.3, 0]} scale={[0.5, 0.6, 0.42]} ramp={hard} />
        <ToonMesh geometry={G.box} color="#6B4430" position={[0, 0.42, 0.215]} scale={[0.4, 0.04, 0.01]} ramp={hard} outline={0} />
        <ToonMesh geometry={G.cyl} color="#E0A43A" position={[-0.08, 0.72, 0]} scale={[0.07, 0.24, 0.07]} ramp={hard} outline={0.008} />
        <ToonMesh geometry={G.cone} color="#FFE8C0" emissive={night ? '#FFC27A' : undefined} emissiveIntensity={1.4} position={[-0.08, 0.95, 0]} ramp={hard} outline={0.01} />
        <ToonMesh geometry={G.box} color="#1D1530" position={[0.14, 0.61, 0.05]} scale={[0.08, 0.012, 0.15]} ramp={hard} outline={0.004} />
        {night && <Glow position={[-0.08, 0.95, 0.05]} size={1.1} color="#FFB86B" opacity={0.55} />}
      </group>
      {/* planta (costilla de Adán) y alfombra */}
      <group position={[2.05, 0, 0.35]}>
        <ToonMesh geometry={G.cyl} color="#C9643E" position={[0, 0.22, 0]} scale={[0.4, 0.44, 0.4]} ramp={hard} />
        {[
          [0, 0.8, 0, 0.5],
          [-0.22, 0.65, 0.12, 0.42],
          [0.2, 0.7, -0.08, 0.4],
          [0.02, 1.08, 0, 0.36],
        ].map(([x, y, z, sc], i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E8E6E' : '#4FA67E'} position={[x, y, z]} scale={[sc, sc * 0.8, sc]} ramp={hard} outline={0.012} />
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.006, -0.2]} scale={[1, 0.62, 1]}>
        <circleGeometry args={[1.1, 40]} />
        <meshToonMaterial color="#E0A43A" gradientMap={soft} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.008, -0.2]} scale={[1, 0.62, 1]}>
        <ringGeometry args={[0.85, 0.95, 48]} />
        <meshToonMaterial color="#2F8C8C" gradientMap={soft} />
      </mesh>
      {/* foquitos colgados */}
      {bulbs.map((b, i) => (
        <group key={i}>
          <mesh position={b}>
            <sphereGeometry args={[0.03, 8, 6]} />
            <meshBasicMaterial color={night ? BULB_COLS[i % 4] : '#E8DCC8'} />
          </mesh>
          {night && <Glow position={[b[0], b[1], b[2] + 0.02]} size={0.28 + 0.04 * Math.sin(t * 2 + i)} color={BULB_COLS[i % 4]} opacity={0.55} />}
        </group>
      ))}

      <Dust t={t} box={[[0.2, 0.3, -1.8], [2.4, 2.4, -0.2]]} count={night ? 30 : 60} color={night ? '#B8C4FF' : '#FFD9A0'} size={0.016} />

      {/* luces */}
      {night ? (
        <>
          <ambientLight color="#6A70C0" intensity={0.55} />
          <pointLight color="#FFB46B" intensity={5.5} distance={6} decay={1.4} position={[0.55, 1.05, -2.0]} />
          <directionalLight color="#A8B6FF" intensity={0.5} position={[4, 2.6, -1.2]} />
          <hemisphereLight color="#C9C0FF" groundColor="#3A2A4A" intensity={0.4} />
        </>
      ) : (
        <>
          <ambientLight color="#FFE4CC" intensity={1.25} />
          <directionalLight color="#FFC27A" intensity={2.1} position={[5, 2.8, -1.0]} />
          <hemisphereLight color="#FFF0DC" groundColor="#9A7A6A" intensity={0.8} />
        </>
      )}
    </group>
  );
};
