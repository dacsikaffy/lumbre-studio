import type {Role} from '../utils/theme';
import type {WeatherShieldProps} from '../components/VisualMetaphors/WeatherShieldScene';
import type {RisingBarToCrossProps} from '../components/VisualMetaphors/RisingBarToCross';
import type {FragileVesselProps} from '../components/VisualMetaphors/FragileVessel';
import type {BlockedPrayerCeilingProps} from '../components/VisualMetaphors/BlockedPrayerCeiling';
import type {SpeechProjectilesProps} from '../components/VisualMetaphors/SpeechProjectiles';
import type {SharedPainLinkProps} from '../components/VisualMetaphors/SharedPainLink';
import type {ProtectedVesselProps} from '../scenes/relationship/ProtectedVesselScene';
import type {DivergentPathsProps} from '../scenes/relationship/DivergentPathsScene';
import type {SharedBurdenProps} from '../scenes/relationship/SharedBurdenScene';
import type {StageProps} from '../metaphors/StageScene';
import type {EnvironmentSpec} from '../environment/Environment';
import type {TransitionName} from '../engine/transitions';
import type {CameraKey} from '../engine/camera';
export type {EnvironmentSpec};

export type {Role};
export type {Point} from '../utils/animation';

/* ───────────────────────── Personajes ───────────────────────── */

export type Posture = 'standing' | 'kneeling' | 'walking' | 'protective' | 'sitting';

export interface SilhouetteRigProps {
  role: Role;
  /** Posición de los pies (centro de la base) en coordenadas del lienzo 1080x1920. */
  x: number;
  y: number;
  scale?: number;
  /** Por defecto el personaje "mira" hacia +x (derecha). */
  flipHorizontal?: boolean;
  posture?: Posture;
  /** Grados. 0 = brazo colgando, 90 = horizontal hacia afuera, 180 = arriba. */
  leftArmAngle?: number;
  rightArmAngle?: number;
  /** Flexión del codo en grados (sigue el mismo sentido que el brazo). */
  leftElbow?: number;
  rightElbow?: number;
  headTilt?: number;
  /** Grados. Positivo = inclinarse hacia donde mira. */
  torsoLean?: number;
  /** 0..1 (o booleano): pulso de luz desde el pecho. */
  heartGlow?: number | boolean;
  heartColor?: string;
  /** Opacidad de las capas translúcidas (por defecto 0.78). */
  opacity?: number;
  /** 0..1 brillo/resplandor (para "apagar" o "restaurar" a un personaje). */
  glowIntensity?: number;
  /** 0..1 grietas sobre el torso. */
  crack?: number;
  /** Tinte temporal (ej. rojo de dolor). */
  tintColor?: string;
  tintAmount?: number;
  /** Fase 0..1 del ciclo de caminata (posture = 'walking'). */
  walkPhase?: number;
  /** Fase 0..1 de respiración idle. */
  breathe?: number;
  /** Multiplicador 0..1 de aparición. */
  visible?: number;
  /** 0..1 agachado/encorvado continuo (bajo una carga), sin saltos de postura. */
  crouch?: number;
  /**
   * Pose de la biblioteca (src/characters/poses.ts) o mezcla {from, to, t}.
   * Los ángulos explícitos (leftArmAngle, headTilt…) tienen prioridad sobre la pose.
   */
  pose?: import('../characters/poses').PoseRef;
  /** Lleva la mano a un punto del lienzo (IK de dos huesos). Prioridad sobre ángulos y pose. */
  leftHandTarget?: {x: number; y: number};
  rightHandTarget?: {x: number; y: number};
  /** Desplazamiento lateral del bajo de la túnica (arrastre por movimiento), en unidades locales. */
  hemSway?: number;
  /** Vestuario: 'robe' (elenco bíblico, por defecto) · 'tshirt-jeans' / 'dress' (elenco moderno). */
  outfit?: 'robe' | 'tshirt-jeans' | 'hoodie-jeans' | 'jacket-jeans' | 'dress' | 'top-skirt';
  /** Peinado del elenco moderno (por defecto: 'short' con tshirt-jeans, 'long' con dress). */
  hair?: 'short' | 'long' | 'bun' | 'ponytail' | 'curly' | 'buzz' | 'slick';
  /** Complexión del elenco moderno. */
  build?: 'slim' | 'regular' | 'broad';
  /** Vista: frente (por defecto) o perfil (ideal para caminar). */
  view?: 'front' | 'threeQuarter' | 'profile' | 'back';
  /** Elenco bíblico: 'glass' | 'matte'. Elenco moderno: por defecto Toon Glass; 'glass' = rig de cristal neón anterior. */
  look?: 'glass' | 'matte';
  /** 'body' = todo menos brazos, 'arms' = sólo brazos (para abrazar objetos por delante). */
  layer?: 'all' | 'body' | 'arms';
  /** Cara con expresiones (src/characters/Face.tsx). Sin `face` el personaje no tiene rasgos (como antes). */
  face?: import('../characters/Face').RigFaceSpec;
  /** 0..1 sentarse de forma continua (0 = de pie, 1 = sentado): transiciones sin saltos. Tiene prioridad sobre `posture`. */
  sit?: number;
  /** 0..1 arrodillarse de forma continua (0 = de pie, 1 = de rodillas). */
  kneel?: number;
  /** Escala horizontal momentánea (giro de cuerpo: 1 → 0.15 → −1 con el volteo). */
  squashX?: number;
  /** 0..1 animación secundaria automática del elenco Toon Glass (peso, respiración, pelo/falda, gestos al hablar). Por defecto 1. */
  lively?: number;
  /** 0..1 talking hand gesture, authored per frame (overrides the automatic sine pump driven by `face.talk`). */
  gesture?: number;
  /** -1..1 head nod / lean, authored per frame (overrides the automatic talking nod). */
  nod?: number;
  /** Shoulders raised, in rig px (a shrug; mocap). Default 0. */
  shrug?: number;
  /** Escala de la cabeza (1 = proporción real; 1.3–1.6 = más "cartoon", la cara se lee mejor en el móvil). */
  headScale?: number;
  /** Figurante genérico (kit de gente de fondo): semilla → ropa, pelo y accesorios variados que NO son el elenco
   *  recurrente (Mateo, Sofía…). El `outfit` sólo decide la silueta (falda, chaqueta abierta…). */
  extra?: number;
  /** Estilo de personaje de otro canal (src/characters/rigStyles.ts), p. ej. 'udm-vinyl'. Sin él: elenco de Lumbre. */
  rigStyle?: string;
}

/** Configuración de un personaje dentro de una escena (role, x, y obligatorios). */
export type RigConfig = Partial<Omit<SilhouetteRigProps, 'role' | 'x' | 'y'>> & Pick<SilhouetteRigProps, 'role' | 'x' | 'y'>;

/* ───────────────────────── Subtítulos ───────────────────────── */

export interface WordTiming {
  text: string;
  /** Segundos absolutos dentro del video. */
  start: number;
  end: number;
  /** Envuelve la palabra en el recuadro de selección estilo Figma. */
  isKeyword?: boolean;
}

export interface CaptionBlock {
  /** Por defecto: inicio de la primera palabra. */
  start?: number;
  /** Por defecto: fin de la última palabra + 0.35s (o inicio del bloque siguiente). */
  end?: number;
  words: WordTiming[];
}

/* ───────────────────────── Overlays ───────────────────────── */

export interface VerseCue {
  reference: string;
  start: number;
  end: number;
}

export interface StepsConfig {
  /** Número de monedas que se despliegan (ej. "5 cosas..."). */
  count: number;
  /** Segundo en que aparecen las monedas en fila. */
  introStart: number;
  /** Inicio de cada punto; la moneda N viaja al HUD en chapters[N-1].start. */
  chapters: {start: number; label?: string}[];
  /** Segundo en que desaparece el HUD (ej. al llegar al cierre). */
  hudEnd?: number;
}

/* ───────────────────────── Escenas ───────────────────────── */

interface SceneBase {
  /** Segundos absolutos. */
  start: number;
  end: number;
  id?: string;
  /** Mundo de la escena: cielo/pared, suelo, luz para los personajes y etalonaje (docs/STYLE_GUIDE.md). */
  environment?: EnvironmentSpec;
  /** Transición de ENTRADA (src/engine/transitions.ts). Por defecto 'crossfade'. */
  transition?: TransitionName;
  transitionSec?: number;
}

export type SceneSpec = SceneBase &
  (
    | {type: 'empty'; props?: Record<string, never>}
    | {type: 'weatherShield'; props?: WeatherShieldProps}
    | {type: 'risingBarToCross'; props?: RisingBarToCrossProps}
    | {type: 'fragileVessel'; props?: FragileVesselProps}
    | {type: 'blockedPrayerCeiling'; props?: BlockedPrayerCeilingProps}
    | {type: 'speechProjectiles'; props?: SpeechProjectilesProps}
    | {type: 'sharedPainLink'; props?: SharedPainLinkProps}
    | {type: 'protectedVessel'; props?: ProtectedVesselProps}
    | {type: 'divergentPaths'; props?: DivergentPathsProps}
    | {type: 'sharedBurden'; props?: SharedBurdenProps}
    /** Metáfora descrita como datos (src/metaphors): props, actores y efectos con claves. */
    | {type: 'stage'; props?: StageProps}
  );

export type SceneType = SceneSpec['type'];

/** Reloj que recibe cada escena (todas son funciones puras de este objeto + sus props). */
export interface SceneTiming {
  /** Frame local de la escena (puede ser negativo durante el puente de loop). */
  frame: number;
  durationInFrames: number;
  fps: number;
  /** Frame global del video: úsalo con loopCycle/loopPhase para todo lo periódico. */
  globalFrame: number;
  /** Duración total del video en frames (período del loop). */
  loopTotal: number;
  /** true si la escena empieza en el frame 0: sus elementos ya están "dentro" (sin animación de entrada). */
  skipIntro: boolean;
}

/* ───────────────────────── Guion ───────────────────────── */

export interface ScriptData {
  title: string;
  fps: number;
  durationInSeconds: number;
  captions: CaptionBlock[];
  /** Capa de texto: 'classic' (título, monedas, versículo, sello; videos 2D) o 'cinema' (1–3 palabras bajo las caras; videos 3D). */
  overlay?: 'classic' | 'cinema';
  verses: VerseCue[];
  steps?: StepsConfig;
  scenes: SceneSpec[];
  /** Estilo de las palabras clave en los subtítulos (por defecto 'figma'). */
  captionStyle?: import('../components/FigmaCaption').CaptionStyle;
  /** Color de acento de los subtítulos (highlight / underline / bounce / glow). */
  captionAccent?: string;
  /**
   * Posición de los textos. 'classic' (videos 1–3): subtítulos arriba (y 220), cita abajo.
   * 'center' (por defecto en videos nuevos): subtítulos en el tercio medio-bajo (centro y 1240), fuera de
   * la barra superior de TikTok y por encima de la descripción; la cita sube arriba (y 250).
   */
  layout?: 'classic' | 'center';
  /** Gancho del frame 0: título grande visible desde el frame 0 hasta `until` (s); mientras, no hay subtítulos. */
  hook?: {
    title: string;
    until: number;
    badge?: string;
    /** Título cinético: cada palabra aparece cuando la voz la dice (la primera en el frame 0). */
    words?: {text: string; at: number; hot: boolean}[];
    /** Los subtítulos vuelven aquí (antes de `until` si el título es solo el principio de la frase). */
    captionsFrom?: number;
  };
  /** Sello del último punto de la lista (re-gancho a mitad de video). */
  rehook?: {text: string; at: number; until: number};
  /** Llamada a comentar: burbuja de comentario que se escribe sola desde `at` (s). */
  comment?: {text: string; at: number; until?: number};
  /** true = sin camas de ambiente automáticas (room tone) por mundo. */
  noAmbience?: boolean;
  /**
   * Picos del arco (dic. 2026, "arco moderno"): segundos absolutos de las frases que deben golpear. Cada uno lleva
   * su sonido y su dinámica de música (ver defineVideo `Section.peak`); los videos 3D añaden un punch de cámara y
   * un pulso de luz cálida (src/world3d/Video3D.tsx). `strength` 1 = pico normal, 1.4 = el giro que paga el gancho.
   */
  peaks?: {at: number; strength: number}[];
  /** Golpes sueltos de la línea de tiempo (sonido + cámara), en segundos absolutos. */
  beats?: {at: number; type: import('../engine/types').EventType; intensity?: number; shake?: number}[];
  /** Elenco por defecto: 'robe' (historias bíblicas) o 'modern' (relaciones y temas). */
  cast?: 'robe' | 'modern';
  /** Audio propio del video. Sin él se usan la locución y música del primer video. */
  audio?: {
    /** Ruta dentro de public/. */
    narration: string;
    music: string;
    /** Envolvente de la voz (dB por frame, de scripts/analyze-narration.mjs) → ducking real de la música. */
    envelopeDb?: number[];
    /** Ganancia de la pista de música (normaliza pistas de distinto volumen; 1 = hope.wav). */
    musicGain?: number;
    /** Dinámica de la música (dB, segundos absolutos) encima del ducking: subida al re-gancho, casi silencio
     *  antes del clímax y crecida en la palabra clímax. */
    dynamics?: {at: number; db: number}[];
  };
  /** Claves de cámara (zoom, paneo, giro, foco) en segundos absolutos. */
  camera?: CameraKey[];
  loop: {
    enabled: boolean;
    /** Duración del puente final que vuelve al estado del frame 0 (por defecto 1s). */
    bridgeSeconds: number;
  };
}
