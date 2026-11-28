/** Tokens globales de dirección de arte. */
export const VIDEO = {width: 1080, height: 1920, fps: 60} as const;

/** Spring elástico principal del motor (damping 14, stiffness 120). */
export const SPRING_ELASTIC = {damping: 14, stiffness: 120, mass: 1};
export const SPRING_SOFT = {damping: 20, stiffness: 90, mass: 1};
export const SPRING_SNAPPY = {damping: 18, stiffness: 180, mass: 1};

/** Duración (frames) del crossfade entre escenas consecutivas. */
export const SCENE_TRANSITION_FRAMES = 14;

export const COLORS = {
  bgCenter: '#0B101B',
  bgEdge: '#04060A',
  textFuture: 'rgba(255, 255, 255, 0.30)',
  textSpoken: '#FFFFFF',
  figmaBlue: '#3B82F6',
  figmaFill: 'rgba(59, 130, 246, 0.15)',
  gold: '#FBBF24',
  goldDeep: '#D97706',
  goldEdge: '#B45309',
  goldLight: '#FDE68A',
  amber: '#F59E0B',
  pillBg: 'rgba(15, 23, 42, 0.85)',
  danger: '#EF4444',
  dangerLight: '#FCA5A5',
  brickLight: '#64748B',
  brickDark: '#334155',
  mortar: '#1E293B',
  rain: 'rgba(186, 230, 253, 0.55)',
};

export type Role = 'male' | 'female' | 'shadow' | 'danger';

export interface RolePalette {
  from: string;
  to: string;
  glow: string;
  edge: string;
}

const DANGER: RolePalette = {from: '#EF4444', to: '#991B1B', glow: '#F59E0B', edge: '#FECACA'};

/**
 * Paleta "mate" opcional (look = 'matte'): túnicas profundas, glow sutil. NO es el estilo por defecto:
 * el canal usa sus propias siluetas de cristal ('glass'); ver docs/STYLE_GUIDE.md §4.
 */
/** Estilo de personaje del canal: 'glass' (siluetas de cristal luminoso, el nuestro) o 'matte' (opcional). */
export type CharacterLook = 'glass' | 'matte';
export const CHARACTER_LOOK: CharacterLook = 'glass';

export const ROLE_PALETTES_LIT: Record<Role, RolePalette> = {
  male: {from: '#5A86D6', to: '#1F3577', glow: '#4A7BD8', edge: '#C9DAFF'},
  female: {from: '#D0609A', to: '#6A1F45', glow: '#D85A9A', edge: '#FFD0E6'},
  shadow: {from: '#C2412F', to: '#4A1010', glow: '#E0602A', edge: '#FFC9B0'},
  danger: {from: '#C2412F', to: '#4A1010', glow: '#E0602A', edge: '#FFC9B0'},
};

export const ROLE_PALETTES: Record<Role, RolePalette> = {
  // Neón cian / magenta (referencias de personaje del usuario).
  male: {from: '#3FD8F2', to: '#0B78B0', glow: '#22D3EE', edge: '#B5F7FF'},
  female: {from: '#F37AD9', to: '#A3237A', glow: '#EE4FD2', edge: '#FFC4F3'},
  shadow: DANGER,
  danger: DANGER,
};
