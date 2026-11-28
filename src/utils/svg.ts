import {useId} from 'react';

/** ID único y válido para url(#...) dentro de SVG (useId devuelve ":r0:"). */
export const useSvgId = (prefix: string): string => `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
