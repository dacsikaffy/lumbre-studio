import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {ShakeEvent} from '../engine/cameraMap';
import type {CameraState} from '../engine/camera';

/** Desplazamiento de cámara amortiguado: Σ amp · sin(t·45) · e^(−t·8), t en segundos desde cada impacto. */
export const cameraShakeAt = (frame: number, fps: number, events: ShakeEvent[]) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const e of events) {
    const t = (frame - e.frame) / fps;
    if (t < 0 || t > 1) continue;
    const env = Math.exp(-t * 8);
    x += e.amp * Math.sin(t * 45) * env;
    y += e.amp * 0.6 * Math.sin(t * 39 + 1.3) * env;
    r += (e.amp / 22) * 0.6 * Math.sin(t * 33 + 0.4) * env;
  }
  return {x, y, r};
};

/**
 * Contenedor de cámara de la escena central: claves (zoom, paneo, giro) + punch-ins + sacudida.
 * El dolly lento vive en SceneLayer (por escena) y el foco se aplica al fondo de cada escena.
 */
export const CameraRig: React.FC<{frame: number; fps: number; shakes: ShakeEvent[]; camera?: CameraState; children: React.ReactNode}> = ({
  frame,
  fps,
  shakes,
  camera,
  children,
}) => {
  const s = cameraShakeAt(frame, fps, shakes);
  const c = camera ?? {zoom: 1, x: 0, y: 0, rotate: 0, focus: 0};
  // 1.02 base: margen para que la sacudida y el paneo nunca muestren bordes.
  const zoom = 1.02 * c.zoom;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${(s.x - c.x * zoom).toFixed(2)}px, ${(s.y - c.y * zoom).toFixed(2)}px) rotate(${(s.r + c.rotate).toFixed(3)}deg) scale(${zoom.toFixed(4)})`,
        transformOrigin: '50% 55%',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
