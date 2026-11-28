import React from 'react';
import {VIDEO} from '../utils/theme';

/** SVG a pantalla completa (1080x1920) donde viven personajes y metáforas. */
export const SvgStage: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg
    width={VIDEO.width}
    height={VIDEO.height}
    viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
    style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}
  >
    {children}
  </svg>
);
