/**
 * Línea de tiempo por eventos.
 * Escenas y overlays DECLARAN eventos (qué pasa y en qué frame); el motor los traduce
 * en sonido (soundMap) y cámara (cameraMap). Así cada componente "trae su propio sonido".
 */

export type EventType =
  // Clima
  | 'lightning' // relámpago visible (trueno + shake leve)
  | 'ambience.rain' // cama de lluvia durante un tramo (usa durationInFrames)
  // Ambiente de cada mundo (room tone), muy bajo bajo la voz; collectEvents los pone solos por escena
  | 'ui.typing' // teclas del móvil (burbuja de comentario)
  | 'ui.send' // mensaje enviado (paloma / compartir)
  | 'drop.sub' // caída grave bajo el impacto del re-gancho
  | 'climax.suck' // succión inversa que termina justo en la palabra clímax
  | 'amb.night' | 'amb.dawn' | 'amb.sunset' | 'amb.interior' | 'amb.desert' | 'amb.mountain' | 'amb.galilee'
  | 'amb.temple' | 'amb.cave' | 'amb.camp' | 'amb.fire' | 'amb.city'
  | 'loop.preroll' // emitido por el motor en el último frame si el loop arranca con relámpago
  // Golpes
  | 'impact.hard' // golpe seco fuerte (+ shake)
  | 'impact.glass' // golpe + cristal agrietándose (+ shake)
  | 'threat' // amenaza / apuntar (golpe seco, sin shake)
  | 'thud' // carga pesada que cae
  | 'door.open' // puerta que se abre (crujido)
  | 'door.slam' // portazo
  | 'chain.fall' // cadena que cae
  // Emoción
  | 'heal' // sanar, restaurar
  | 'glow.warm' // resplandor cálido, llenado de luz
  | 'reveal' // apertura, revelación
  | 'heartbeat'
  | 'rise' // algo que sube (riser corto)
  // Transiciones
  | 'whoosh' // cambio rápido de escena (latigazo, zoom, deslizar)
  | 'shine' // cambio luminoso (iris, barrido de luz, fundido a blanco)
  // Interfaz
  | 'ui.pop' // palabra clave (recuadro Figma)
  | 'ui.verse' // entra una cita bíblica
  | 'coin.intro' // monedas en fila
  | 'coin.pop' // pop de cada moneda de la fila
  | 'coin.chapter' // moneda del capítulo hace pop
  | 'coin.travel'; // la moneda viaja al HUD (whoosh)

export interface TimelineEvent {
  type: EventType;
  /** Frame global. */
  frame: number;
  /** 0..~1.5: escala el VOLUMEN (1 = normal). */
  intensity?: number;
  /** Multiplicador de la sacudida de cámara (1 = normal). */
  shake?: number;
  /** Para eventos con duración (camas/ambientes). */
  durationInFrames?: number;
  fadeIn?: number;
  fadeOut?: number;
  /** Quién lo emitió (para depurar en Studio). */
  source: string;
}

/** Contexto que recibe la función de eventos de cada escena. */
export interface SceneEventContext {
  /** Frame global de inicio/fin de la escena. */
  start: number;
  end: number;
  /** Último frame en que la escena es visible (fin del video si es la última). */
  visibleEnd: number;
  fps: number;
  /** Duración total del video (período del loop). */
  total: number;
  isFirst: boolean;
  isLast: boolean;
  /** Convierte segundos LOCALES de la escena a frame global. */
  at: (localSec: number) => number;
}

export type SceneEventFn<P> = (props: P, ctx: SceneEventContext) => TimelineEvent[];
