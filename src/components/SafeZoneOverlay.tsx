import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT_FAMILY} from '../utils/fonts';

/**
 * Zonas que tapa la interfaz de TikTok / Reels / Shorts en 1080x1920 (aproximadas, unión de las 3 apps)
 * y la franja de acción principal del proyecto (y 480–1450). Sólo para revisar en Studio; no se renderiza.
 */
const ZONES: {label: string; x: number; y: number; w: number; h: number}[] = [
  {label: 'Barra superior (pestañas / búsqueda)', x: 0, y: 0, w: 1080, h: 170},
  {label: 'Botones laterales (me gusta, comentar, compartir)', x: 940, y: 760, w: 140, h: 860},
  {label: 'Usuario, descripción y audio', x: 0, y: 1560, w: 940, h: 230},
  {label: 'Barra de progreso / navegación', x: 0, y: 1790, w: 1080, h: 130},
];

export const SafeZoneOverlay: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', fontFamily: FONT_FAMILY}}>
    {ZONES.map((z) => (
      <div
        key={z.label}
        style={{
          position: 'absolute',
          left: z.x,
          top: z.y,
          width: z.w,
          height: z.h,
          background: 'rgba(239, 68, 68, 0.22)',
          border: '2px solid rgba(239, 68, 68, 0.8)',
          color: '#FECACA',
          fontSize: 22,
          fontWeight: 600,
          padding: 8,
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        {z.label}
      </div>
    ))}
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 480,
        height: 970,
        border: '3px dashed rgba(34, 197, 94, 0.85)',
        color: '#BBF7D0',
        fontSize: 22,
        fontWeight: 600,
        padding: 8,
        boxSizing: 'border-box',
      }}
    >
      Acción principal (y 480–1450)
    </div>
  </AbsoluteFill>
);
