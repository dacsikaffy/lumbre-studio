/**
 * Presets de ambiente (docs/STYLE_GUIDE.md §1). Cada mood define cielo/pared, suelo,
 * atmósfera, la LUZ de escena que reciben los personajes y el etalonaje.
 * Coordenadas en el lienzo 1080x1920; los pies de los personajes suelen estar en y ≈ 1440.
 */

export type MoodName =
  | 'sunset' | 'night' | 'interior' | 'storm' | 'fire' | 'divine' | 'dawn'
  // Ambientes biblicos (Fase 3)
  | 'desert' | 'galilee' | 'temple' | 'garden' | 'mountain' | 'cityGates' | 'camp' | 'cave';

export interface SceneLight {
  /** Color de la luz principal (borde/rim de los personajes). */
  color: string;
  /** Posición de la fuente en el lienzo (define de qué lado cae el rim). */
  x: number;
  y: number;
  /** 0..1 fuerza del rim y del tinte. */
  intensity: number;
  /** Color ambiente que tiñe ligeramente el cuerpo. */
  ambient: string;
}

export interface MoodPreset {
  /** Degradado vertical del cielo (o de la pared en interiores): [posición 0..1, color]. */
  sky: [number, string][];
  /** Línea del horizonte (o encuentro pared/suelo). */
  horizonY: number;
  celestial?: {kind: 'sun' | 'moon'; x: number; y: number; r: number; color: string; halo: string; rays?: boolean};
  clouds?: {color: string; opacity: number; count: number};
  stars?: number;
  far?: {kind: 'hills' | 'mountains' | 'city' | 'dunes' | 'cityWalls' | 'tents' | 'bigMountains'; color: string; lights?: string; snow?: string};
  ground: {kind: 'hills' | 'water' | 'floor' | 'rock' | 'flames' | 'plain' | 'sand' | 'grass' | 'waves' | 'stoneFloor'; color: string; color2: string; rim?: string};
  wall?: {kind: 'planks' | 'bricks' | 'temple' | 'cave'; color: string; color2: string; curtain?: string; opening?: string; window?: {x: number; y: number; w: number; h: number; sky: [string, string]; moon?: boolean}};
  haze: {color: string; opacity: number};
  particles?: 'rain' | 'embers' | 'dust' | 'sparkles' | 'snow' | 'petals' | 'fireflies';
  light: SceneLight;
  grade: {wash: string; washOpacity: number; vignette: string; grain: number};
}

export const MOODS: Record<MoodName, MoodPreset> = {
  sunset: {
    sky: [
      [0, '#2B1640'],
      [0.32, '#7A2E5C'],
      [0.62, '#E0604E'],
      [0.86, '#F7A35C'],
      [1, '#FFD08A'],
    ],
    horizonY: 1230,
    celestial: {kind: 'sun', x: 540, y: 1170, r: 120, color: '#FFE3A3', halo: '#FF9A4D', rays: true},
    clouds: {color: '#C9506A', opacity: 0.55, count: 7},
    far: {kind: 'hills', color: '#5A2440'},
    ground: {kind: 'hills', color: '#3A1F2A', color2: '#1E1118', rim: '#FFB27A'},
    haze: {color: '#FFB27A', opacity: 0.22},
    particles: 'dust',
    light: {color: '#FFB067', x: 540, y: 1170, intensity: 0.9, ambient: '#FF8A5C'},
    grade: {wash: '#FF9A5C', washOpacity: 0.12, vignette: 'rgba(30,8,20,0.65)', grain: 0.05},
  },
  dawn: {
    sky: [
      [0, '#1E2A4A'],
      [0.4, '#4F5D8C'],
      [0.75, '#E8A0A0'],
      [1, '#FFE2B8'],
    ],
    horizonY: 1250,
    celestial: {kind: 'sun', x: 760, y: 1210, r: 95, color: '#FFF1CC', halo: '#FFC48A', rays: true},
    clouds: {color: '#A88BB5', opacity: 0.45, count: 6},
    far: {kind: 'mountains', color: '#3E3E66'},
    ground: {kind: 'hills', color: '#2F3350', color2: '#171A2C', rim: '#FFD6A3'},
    haze: {color: '#FFD6B0', opacity: 0.3},
    particles: 'dust',
    light: {color: '#FFD6A3', x: 760, y: 1210, intensity: 0.75, ambient: '#E8B0C0'},
    grade: {wash: '#FFC9A0', washOpacity: 0.1, vignette: 'rgba(12,14,30,0.6)', grain: 0.05},
  },
  night: {
    sky: [
      [0, '#0B0F2A'],
      [0.5, '#1F1E4E'],
      [0.85, '#3A2C66'],
      [1, '#55407A'],
    ],
    horizonY: 1300,
    celestial: {kind: 'moon', x: 800, y: 330, r: 62, color: '#F4F1E6', halo: '#9FA8FF'},
    stars: 70,
    clouds: {color: '#3B3470', opacity: 0.4, count: 5},
    far: {kind: 'city', color: '#241D45', lights: '#FFC56B'},
    ground: {kind: 'plain', color: '#2A2250', color2: '#120F26', rim: '#9FA8FF'},
    haze: {color: '#6E62B5', opacity: 0.25},
    particles: 'dust',
    light: {color: '#B8C0FF', x: 800, y: 330, intensity: 0.6, ambient: '#6E6AC0'},
    grade: {wash: '#5A63C9', washOpacity: 0.1, vignette: 'rgba(4,4,18,0.7)', grain: 0.05},
  },
  interior: {
    sky: [
      [0, '#2A1810'],
      [0.6, '#4A2C1C'],
      [1, '#6B4128'],
    ],
    horizonY: 1300,
    wall: {kind: 'planks', color: '#5A3722', color2: '#3E2416', window: {x: 640, y: 560, w: 300, h: 460, sky: ['#141A4A', '#3A3478'], moon: true}},
    ground: {kind: 'floor', color: '#4A2C1A', color2: '#24140C'},
    haze: {color: '#FFB067', opacity: 0.2},
    particles: 'dust',
    light: {color: '#FFC27A', x: 300, y: 1250, intensity: 0.85, ambient: '#C9824A'},
    grade: {wash: '#FFB067', washOpacity: 0.1, vignette: 'rgba(16,8,4,0.7)', grain: 0.06},
  },
  storm: {
    sky: [
      [0, '#0E0A1E'],
      [0.45, '#2A2346'],
      [0.8, '#4A3C66'],
      [1, '#5E4C78'],
    ],
    horizonY: 1320,
    clouds: {color: '#3A3058', opacity: 0.75, count: 8},
    ground: {kind: 'rock', color: '#2E2A44', color2: '#14121F', rim: '#9FB4FF'},
    haze: {color: '#7A6CA8', opacity: 0.3},
    light: {color: '#A9C4FF', x: 540, y: 200, intensity: 0.55, ambient: '#5C6AA8'},
    grade: {wash: '#6A78C9', washOpacity: 0.12, vignette: 'rgba(4,2,12,0.75)', grain: 0.06},
  },
  fire: {
    sky: [
      [0, '#0C0404'],
      [0.5, '#2A0A06'],
      [0.85, '#6A1A08'],
      [1, '#A8320C'],
    ],
    horizonY: 1350,
    ground: {kind: 'flames', color: '#FF7A1A', color2: '#B8200A'},
    haze: {color: '#FF6A2A', opacity: 0.4},
    particles: 'embers',
    light: {color: '#FF8A3D', x: 540, y: 1700, intensity: 1, ambient: '#C8401A'},
    grade: {wash: '#FF6A2A', washOpacity: 0.14, vignette: 'rgba(10,2,0,0.75)', grain: 0.06},
  },
  divine: {
    sky: [
      [0, '#3A2418'],
      [0.4, '#B8844A'],
      [0.75, '#F5D9A0'],
      [1, '#FFF4D6'],
    ],
    horizonY: 1300,
    celestial: {kind: 'sun', x: 540, y: 820, r: 160, color: '#FFFDF2', halo: '#FFE2A0', rays: true},
    ground: {kind: 'hills', color: '#7A5434', color2: '#3A2414', rim: '#FFF0C8'},
    haze: {color: '#FFF0C8', opacity: 0.45},
    particles: 'sparkles',
    light: {color: '#FFF0C8', x: 540, y: 820, intensity: 1, ambient: '#F5D9A0'},
    grade: {wash: '#FFE2A0', washOpacity: 0.12, vignette: 'rgba(30,18,8,0.55)', grain: 0.04},
  },
  /* ───────── Ambientes bíblicos ───────── */
  desert: {
    sky: [[0, '#3A6EA8'], [0.45, '#8FB8D8'], [0.8, '#F2D7A6'], [1, '#FFE8C2']],
    horizonY: 1260,
    celestial: {kind: 'sun', x: 820, y: 420, r: 70, color: '#FFFBEA', halo: '#FFE2A0', rays: true},
    clouds: {color: '#FFFFFF', opacity: 0.25, count: 4},
    far: {kind: 'dunes', color: '#D9A86A'},
    ground: {kind: 'sand', color: '#E8C084', color2: '#B07A40', rim: '#FFF0C8'},
    haze: {color: '#FFE2B0', opacity: 0.35},
    particles: 'dust',
    light: {color: '#FFF0C8', x: 820, y: 420, intensity: 0.85, ambient: '#F2C88A'},
    grade: {wash: '#FFD08A', washOpacity: 0.12, vignette: 'rgba(60,30,10,0.5)', grain: 0.05},
  },
  galilee: {
    sky: [[0, '#1E3A66'], [0.45, '#5E86B8'], [0.85, '#F0B98A'], [1, '#FFD9A8']],
    horizonY: 1180,
    celestial: {kind: 'sun', x: 300, y: 1130, r: 90, color: '#FFF1CC', halo: '#FFB87A', rays: true},
    clouds: {color: '#C9A0B8', opacity: 0.35, count: 5},
    far: {kind: 'mountains', color: '#4A5A80'},
    ground: {kind: 'waves', color: '#3E6E9E', color2: '#142A48'},
    haze: {color: '#FFD0A0', opacity: 0.25},
    light: {color: '#FFD6A3', x: 300, y: 1130, intensity: 0.8, ambient: '#9AB0D8'},
    grade: {wash: '#FFC9A0', washOpacity: 0.1, vignette: 'rgba(8,16,36,0.6)', grain: 0.05},
  },
  temple: {
    sky: [[0, '#2A1E14'], [1, '#6E5236']],
    horizonY: 1330,
    wall: {kind: 'temple', color: '#C9B48E', color2: '#7A6448', curtain: '#5B2A86'},
    ground: {kind: 'stoneFloor', color: '#8A7456', color2: '#3E3020'},
    haze: {color: '#FFD08A', opacity: 0.2},
    particles: 'dust',
    light: {color: '#FFD9A0', x: 540, y: 300, intensity: 0.8, ambient: '#C9A070'},
    grade: {wash: '#FFC27A', washOpacity: 0.1, vignette: 'rgba(20,10,4,0.65)', grain: 0.05},
  },
  garden: {
    sky: [[0, '#2E5A8A'], [0.5, '#7FB0D8'], [0.85, '#F6D7B0'], [1, '#FFE8C8']],
    horizonY: 1280,
    celestial: {kind: 'sun', x: 760, y: 980, r: 85, color: '#FFFBEA', halo: '#FFE2A0', rays: true},
    clouds: {color: '#FFFFFF', opacity: 0.3, count: 5},
    far: {kind: 'hills', color: '#4E8A5A'},
    ground: {kind: 'grass', color: '#4FA35A', color2: '#1E5A2A'},
    haze: {color: '#FFF0C8', opacity: 0.3},
    particles: 'sparkles',
    light: {color: '#FFF0C8', x: 760, y: 980, intensity: 0.8, ambient: '#C8E6B0'},
    grade: {wash: '#FFE6A8', washOpacity: 0.1, vignette: 'rgba(10,30,14,0.5)', grain: 0.04},
  },
  mountain: {
    sky: [[0, '#16244A'], [0.45, '#4F5D8C'], [0.8, '#E8A0A0'], [1, '#FFE2B8']],
    horizonY: 1330,
    celestial: {kind: 'sun', x: 540, y: 820, r: 80, color: '#FFF1CC', halo: '#FFC48A', rays: true},
    clouds: {color: '#B8A0C8', opacity: 0.4, count: 6},
    far: {kind: 'bigMountains', color: '#3A3A60', snow: '#F4F1F8'},
    ground: {kind: 'rock', color: '#4A4060', color2: '#1E1A2C', rim: '#FFD6A3'},
    haze: {color: '#FFD6B0', opacity: 0.35},
    light: {color: '#FFD6A3', x: 540, y: 820, intensity: 0.85, ambient: '#B8A0C8'},
    grade: {wash: '#FFC9A0', washOpacity: 0.1, vignette: 'rgba(12,10,30,0.6)', grain: 0.05},
  },
  cityGates: {
    sky: [[0, '#1A1238'], [0.5, '#5A2E5C'], [0.85, '#D9705A'], [1, '#F7A35C']],
    horizonY: 1300,
    clouds: {color: '#8A3A5A', opacity: 0.45, count: 6},
    far: {kind: 'cityWalls', color: '#3A2030', lights: '#FFC56B'},
    ground: {kind: 'sand', color: '#8A5A4A', color2: '#2E1A1A', rim: '#FFB27A'},
    haze: {color: '#FF9A6A', opacity: 0.3},
    particles: 'dust',
    light: {color: '#FFB067', x: 540, y: 1150, intensity: 0.8, ambient: '#D9705A'},
    grade: {wash: '#FF9A5C', washOpacity: 0.12, vignette: 'rgba(20,6,14,0.65)', grain: 0.05},
  },
  camp: {
    sky: [[0, '#070A1E'], [0.6, '#1E1E4A'], [1, '#3A2E5A']],
    horizonY: 1320,
    celestial: {kind: 'moon', x: 240, y: 360, r: 50, color: '#F4F1E6', halo: '#9FA8FF'},
    stars: 90,
    far: {kind: 'tents', color: '#2A2040', lights: '#FFB067'},
    ground: {kind: 'sand', color: '#3A2E40', color2: '#120E1A', rim: '#FFB067'},
    haze: {color: '#6E62B5', opacity: 0.2},
    particles: 'embers',
    light: {color: '#FFB067', x: 540, y: 1500, intensity: 0.85, ambient: '#6E6AC0'},
    grade: {wash: '#5A63C9', washOpacity: 0.08, vignette: 'rgba(4,4,16,0.7)', grain: 0.05},
  },
  cave: {
    sky: [[0, '#120E0C'], [1, '#3A2E26']],
    horizonY: 1340,
    wall: {kind: 'cave', color: '#3E3430', color2: '#1E1814', opening: '#FFE9B8'},
    ground: {kind: 'stoneFloor', color: '#3A302A', color2: '#14100C'},
    haze: {color: '#FFE2B0', opacity: 0.25},
    particles: 'dust',
    light: {color: '#FFE9B8', x: 540, y: 1000, intensity: 0.9, ambient: '#8A7058'},
    grade: {wash: '#FFD9A0', washOpacity: 0.08, vignette: 'rgba(6,4,2,0.8)', grain: 0.06},
  },
};
