/**
 * Set piloto 1: SALÓN DE NOCHE (low-poly en código). Unidades = metros; suelo en y = 0, pared del fondo en z = −3.
 * Luz: lámpara cálida (luz principal de los personajes) + luna fría por la ventana.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ToonMesh, useCanvasTexture, useToonRamp, type V3} from './core';

export const LIVING_ROOM = {
  /** Fuente de luz principal (para el borde de los personajes). */
  lamp: [-2.35, 1.55, -2.1] as V3,
  lampColor: '#FFB86B',
  ambient: '#5B4B8A',
  fog: '#2A2140',
};

export const LivingRoomSet: React.FC = () => {
  const ramp = useToonRamp();
  const floorTex = useCanvasTexture('wood', '#8A5A3C', [4, 4]);
  const wallTex = useCanvasTexture('plaster', '#C98F72', [3, 2]);
  const sofaTex = useCanvasTexture('fabric', '#3E6B8C', [2, 1]);
  const G = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 28),
      cone: new THREE.CylinderGeometry(0.22, 0.38, 0.42, 28, 1, true),
      sphere: new THREE.SphereGeometry(0.5, 20, 14),
      disc: new THREE.CircleGeometry(0.5, 48),
      plane: new THREE.PlaneGeometry(1, 1),
    }),
    [],
  );
  return (
    <group>
      {/* suelo y paredes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshToonMaterial color="#B07A52" map={floorTex} gradientMap={ramp} />
      </mesh>
      <mesh position={[0, 2, -3]}>
        <planeGeometry args={[12, 4]} />
        <meshToonMaterial color="#D9A383" map={wallTex} gradientMap={ramp} />
      </mesh>
      <mesh position={[-4, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshToonMaterial color="#C48D70" map={wallTex} gradientMap={ramp} />
      </mesh>
      <mesh position={[4, 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshToonMaterial color="#C48D70" map={wallTex} gradientMap={ramp} />
      </mesh>
      <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshToonMaterial color="#8E5E4C" gradientMap={ramp} />
      </mesh>
      {/* zócalo */}
      <ToonMesh geometry={G.box} color="#5A3A2A" position={[0, 0.07, -2.97]} scale={[12, 0.14, 0.06]} ramp={ramp} outline={0.012} />

      {/* ventana con luna */}
      <ToonMesh geometry={G.box} color="#4A2E22" position={[1.6, 2.0, -2.96]} scale={[1.7, 1.5, 0.08]} ramp={ramp} outline={0.02} />
      <mesh position={[1.6, 2.0, -2.9]}>
        <planeGeometry args={[1.5, 1.3]} />
        <meshBasicMaterial color="#1F2A5C" />
      </mesh>
      <mesh position={[1.95, 2.3, -2.89]}>
        <circleGeometry args={[0.2, 32]} />
        <meshBasicMaterial color="#F4F1E6" />
      </mesh>
      <mesh position={[1.95, 2.3, -2.895]}>
        <circleGeometry args={[0.36, 32]} />
        <meshBasicMaterial color="#5A6BB0" transparent opacity={0.5} />
      </mesh>
      <ToonMesh geometry={G.box} color="#4A2E22" position={[1.6, 2.0, -2.88]} scale={[0.05, 1.3, 0.04]} ramp={ramp} outline={0} />
      <ToonMesh geometry={G.box} color="#4A2E22" position={[1.6, 2.0, -2.88]} scale={[1.5, 0.05, 0.04]} ramp={ramp} outline={0} />

      {/* cuadro */}
      <ToonMesh geometry={G.box} color="#E0A43A" position={[-1.2, 2.25, -2.96]} scale={[0.9, 0.65, 0.05]} ramp={ramp} outline={0.02} />
      <mesh position={[-1.2, 2.25, -2.93]}>
        <planeGeometry args={[0.75, 0.5]} />
        <meshToonMaterial color="#6FA3A8" gradientMap={ramp} />
      </mesh>

      {/* sofá */}
      <group position={[-0.2, 0, -2.2]}>
        <ToonMesh geometry={G.box} color="#3E6B8C" map={sofaTex} position={[0, 0.3, 0]} scale={[2.4, 0.4, 0.9]} ramp={ramp} />
        <ToonMesh geometry={G.box} color="#3A6383" map={sofaTex} position={[0, 0.75, -0.33]} scale={[2.4, 0.6, 0.24]} ramp={ramp} />
        <ToonMesh geometry={G.box} color="#355C7A" position={[-1.28, 0.5, 0]} scale={[0.22, 0.6, 0.9]} ramp={ramp} />
        <ToonMesh geometry={G.box} color="#355C7A" position={[1.28, 0.5, 0]} scale={[0.22, 0.6, 0.9]} ramp={ramp} />
        <ToonMesh geometry={G.box} color="#E8665A" position={[-0.75, 0.66, -0.12]} scale={[0.42, 0.36, 0.14]} rotation={[0.2, 0.15, 0.1]} ramp={ramp} />
        <ToonMesh geometry={G.box} color="#F0B43C" position={[0.8, 0.66, -0.12]} scale={[0.42, 0.36, 0.14]} rotation={[0.2, -0.2, -0.1]} ramp={ramp} />
      </group>

      {/* alfombra y mesa baja */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -0.4]}>
        <circleGeometry args={[1.6, 48]} />
        <meshToonMaterial color="#7A4A7A" gradientMap={ramp} />
      </mesh>
      <ToonMesh geometry={G.cyl} color="#6B4430" position={[0.25, 0.22, -0.9]} scale={[1.0, 0.06, 0.6]} ramp={ramp} />
      <ToonMesh geometry={G.cyl} color="#5A3A2A" position={[0.25, 0.1, -0.9]} scale={[0.12, 0.2, 0.12]} ramp={ramp} />
      <ToonMesh geometry={G.cyl} color="#F2EFE8" position={[0.45, 0.31, -0.85]} scale={[0.1, 0.12, 0.1]} ramp={ramp} outline={0.012} />

      {/* lámpara de pie (luz principal) */}
      <group position={[-2.35, 0, -2.1]}>
        <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.02, 0]} scale={[0.4, 0.04, 0.4]} ramp={ramp} />
        <ToonMesh geometry={G.cyl} color="#2E2A3A" position={[0, 0.7, 0]} scale={[0.04, 1.4, 0.04]} ramp={ramp} outline={0.012} />
        <ToonMesh geometry={G.cone} color="#FFE3B0" emissive="#FFC27A" emissiveIntensity={1.4} position={[0, 1.55, 0]} ramp={ramp} outline={0.015} />
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.55, 20, 14]} />
          <meshBasicMaterial color="#FFB86B" transparent opacity={0.18} depthWrite={false} />
        </mesh>
      </group>

      {/* planta */}
      <group position={[2.9, 0, -2.2]}>
        <ToonMesh geometry={G.cyl} color="#C9643E" position={[0, 0.25, 0]} scale={[0.45, 0.5, 0.45]} ramp={ramp} />
        {[[0, 0.85, 0, 0.55], [-0.25, 0.7, 0.1, 0.42], [0.22, 0.75, -0.05, 0.4], [0.05, 1.15, 0, 0.38]].map(([x, y, z, s], i) => (
          <ToonMesh key={i} geometry={G.sphere} color={i % 2 ? '#3E8E6E' : '#4FA67E'} position={[x, y, z]} scale={[s, s, s]} ramp={ramp} />
        ))}
      </group>

      {/* luces: lámpara cálida + luna fría + ambiente */}
      <ambientLight color="#8A7AB8" intensity={0.55} />
      <pointLight color="#FFB86B" intensity={9} distance={9} decay={1.6} position={[-2.35, 1.6, -1.9]} />
      <directionalLight color="#9FB0FF" intensity={0.6} position={[2, 3, 1]} />
      <hemisphereLight color="#FFD9B0" groundColor="#3A2A4A" intensity={0.35} />
    </group>
  );
};
