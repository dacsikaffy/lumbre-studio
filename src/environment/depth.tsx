/**
 * PROFUNDIDAD (Fase 2): cada capa del mundo tiene una profundidad `d` (0 = infinito, 1 = plano de los personajes).
 *   · Zoom: la cámara y el dolly escalan toda la escena por Z; una capa de profundidad d se contra-escala para
 *     que su zoom efectivo sea Z^d (el cielo casi no se mueve, el suelo y los personajes se mueven enteros).
 *   · Deriva: dentro de cada escena las capas lejanas se deslizan despacio respecto al primer plano (paralaje).
 *   · Bokeh: orbes de luz desenfocados DELANTE de los personajes que se mueven más que nada (lente).
 */
import React, {createContext, useContext} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {loopPhase, randRange} from '../utils/animation';
import {useSvgId} from '../utils/svg';

export interface DepthState {
  /** Zoom total que recibe la escena (cámara × dolly). */
  zoom: number;
  /** Avance dentro de la escena (0 → 1). */
  progress: number;
}
export const DepthContext = createContext<DepthState>({zoom: 1, progress: 0});
export const useDepth = () => useContext(DepthContext);

const CX = 540;
const CY = 1080;

/** Capa con profundidad `d`; `drift` = px que se desliza en la escena; `over` = margen extra de escala para que la deriva no enseñe bordes. */
export const DepthGroup: React.FC<{d: number; drift?: number; over?: number; children: React.ReactNode}> = ({d, drift = 0, over = 1, children}) => {
  const {zoom, progress} = useDepth();
  const s = over * Math.pow(Math.max(1e-3, zoom), d - 1);
  const dx = drift * progress;
  return <g transform={`translate(${(CX + dx).toFixed(2)} ${CY}) scale(${s.toFixed(5)}) translate(${-CX} ${-CY})`}>{children}</g>;
};

/**
 * Bokeh de primer plano: 6 orbes suaves cerca de los bordes, del color de la luz del mundo.
 * Van delante de los personajes; con el zoom crecen más que la escena (Z^1.4) y derivan en sentido contrario al fondo.
 */
export const Bokeh: React.FC<{color: string; strength?: number}> = ({color, strength = 1}) => {
  const {zoom, progress} = useDepth();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const id = useSvgId('bokeh');
  const extra = Math.pow(Math.max(1e-3, zoom), 0.4); // ya está dentro del zoom Z de la escena
  const dx = 46 * progress;
  const ORBS = [
    {x: 120, y: 330, r: 120},
    {x: 975, y: 560, r: 90},
    {x: 40, y: 1250, r: 160},
    {x: 1010, y: 1480, r: 140},
    {x: 250, y: 1760, r: 110},
    {x: 860, y: 190, r: 75},
  ];
  return (
    <g style={{mixBlendMode: 'screen'}} transform={`translate(${(CX + dx).toFixed(2)} ${CY}) scale(${extra.toFixed(5)}) translate(${-CX} ${-CY})`}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={0.55} />
          <stop offset="55%" stopColor={color} stopOpacity={0.22} />
          <stop offset="85%" stopColor={color} stopOpacity={0.08} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {ORBS.map((o, i) => {
        const bob = Math.sin(loopPhase(frame, durationInFrames, randRange(`bk-p-${i}`, 300, 520), randRange(`bk-o-${i}`, 0, 1)) * Math.PI * 2);
        return <circle key={i} cx={o.x} cy={o.y + 14 * bob} r={o.r} fill={`url(#${id})`} opacity={strength * randRange(`bk-a-${i}`, 0.32, 0.55)} />;
      })}
    </g>
  );
};
