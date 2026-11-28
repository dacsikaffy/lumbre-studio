/**
 * ════════════════════════════════════════════════════════════════════
 *  GUION — "4 pruebas de que te aman de verdad"
 * ════════════════════════════════════════════════════════════════════
 *  Locución: public/narration.mp3 (70.2955 s, medido con ffprobe).
 *  Tramos de voz medidos con:
 *    ffmpeg -i public/narration.mp3 -af silencedetect=noise=-35dB:d=0.28 -f null -
 *  Cada tramo de abajo = [silence_end anterior, silence_start siguiente].
 *  Dentro de cada tramo las palabras se reparten según su longitud fonética
 *  (sílabas + micro-pausa tras puntuación) → utils/captions.ts.
 *
 *  Sintaxis: [palabra] = palabra clave (recuadro Figma + "pop").
 *            " | "     = corte de bloque de subtítulo dentro del tramo.
 *            join      = el tramo continúa el bloque anterior.
 * ════════════════════════════════════════════════════════════════════
 */
import type {EnvironmentSpec, ScriptData} from './types';
import type {WeatherShieldProps} from '../components/VisualMetaphors/WeatherShieldScene';
import {captionsFromSegments, keywordTime, wordTime, type SpeechSegment} from '../utils/captions';

export const NARRATION = {
  file: 'narration.mp3',
  durationInSeconds: 70.2955,
};

export const FPS = 60;
export const DURATION_IN_FRAMES = Math.ceil(NARRATION.durationInSeconds * FPS); // 4218

/** Tramos de voz detectados (segundos). */
export const SPEECH: SpeechSegment[] = [
  // ── Gancho ──
  {text: 'Si alguien dice que te ama,', start: 0.06, end: 1.339},
  {text: 'pero hace esto...', start: 1.923, end: 2.813},
  {text: 'te está [mintiendo].', start: 3.34, end: 4.299, join: true},
  {text: 'La Biblia no mide el amor con [promesas] —', start: 5.24, end: 7.25},
  {text: 'lo mide con [cuatro] pruebas | que nadie puede fingir.', start: 7.931, end: 10.665},
  // ── Punto 1 ──
  {text: 'Uno:', start: 11.732, end: 12.002},
  {text: 'cómo te habla en medio del [enojo].', start: 12.658, end: 14.191, join: true},
  {text: 'Cualquiera es dulce | cuando todo está en calma...', start: 15.073, end: 17.132},
  {text: 'pero una palabra hiriente,', start: 17.857, end: 19.156},
  {text: 'lanzada con rabia,', start: 19.601, end: 20.561},
  {text: '[destruye] en segundos | lo que tomó años construir.', start: 20.988, end: 23.462},
  {text: 'Quien te ama,', start: 24.248, end: 24.885},
  {text: 'cuida su [boca] | incluso en la discusión.', start: 25.345, end: 27.299, join: true},
  // ── Punto 2 ──
  {text: 'Dos:', start: 28.373, end: 28.689},
  {text: 'qué hace con tus [debilidades].', start: 29.579, end: 31.026, join: true},
  {text: 'Si usa tus errores del pasado | como [munición] para ganarte una pelea...', start: 31.606, end: 34.968},
  {text: 'ahí no hay amor,', start: 35.66, end: 36.504},
  {text: 'hay orgullo.', start: 37.147, end: 37.782, join: true},
  {text: 'El amor real', start: 38.659, end: 39.396},
  {text: 'protege tu parte más [frágil],', start: 39.744, end: 41.19, join: true},
  {text: 'en lugar de exponerla.', start: 41.594, end: 42.862},
  // ── Punto 3 ──
  {text: 'Tres:', start: 43.869, end: 44.233},
  {text: 'hacia dónde te lleva su [camino].', start: 44.843, end: 46.346, join: true},
  {text: 'No puedes construir paz | con alguien que tira | en dirección [opuesta] a tu propósito.', start: 47.303, end: 51.387},
  {text: 'Tarde o temprano,', start: 52.122, end: 52.997},
  {text: 'esa división [bloquea] todo tu futuro.', start: 53.582, end: 55.548},
  // ── Punto 4 ──
  {text: 'Y cuatro:', start: 56.56, end: 57.004},
  {text: 'le [duele] lo que a ti te duele.', start: 57.717, end: 59.089, join: true},
  {text: 'Cuando estás con la persona correcta,', start: 60.374, end: 61.91},
  {text: 'tus [cargas] dejan de aplastarte...', start: 62.32, end: 63.927},
  {text: 'porque ya no las llevas a solas.', start: 64.546, end: 65.984},
  // ── Cierre / loop ──
  {text: 'Envíaselo a esa persona | que cuida tu [corazón],', start: 66.979, end: 69.257},
  {text: 'porque...', start: 69.637, end: 70.25, join: true},
];

const captions = captionsFromSegments(SPEECH);
// El primer bloque ya está en pantalla (en gris) en el frame 0 y el último se sostiene hasta el final.
captions[0].start = 0;
captions[captions.length - 1].end = NARRATION.durationInSeconds;

const K = (w: string) => keywordTime(captions, w);
const W = (w: string, after = 0) => wordTime(captions, w, after);

/** Tiempos clave (segundos absolutos) que comparten escenas, SFX y cámara. */
export const BEATS = {
  mintiendo: K('mintiendo'),
  promesas: K('promesas'),
  cuatro: K('cuatro'),
  uno: 11.732,
  enojo: K('enojo'),
  hiriente: W('hiriente'),
  destruye: K('destruye'),
  quienTeAma: 24.248,
  boca: K('boca'),
  dos: 28.373,
  debilidades: K('debilidades'),
  municion: K('munición'),
  amorReal: 38.659,
  protege: W('protege'),
  fragil: K('frágil'),
  exponerlaEnd: 42.862,
  tres: 43.869,
  camino: K('camino'),
  opuesta: K('opuesta'),
  bloquea: K('bloquea'),
  futuroEnd: 55.548,
  cuatroP: 56.56,
  duele: K('duele'),
  correcta: 60.374,
  cargas: K('cargas'),
  solas: W('solas', 64),
  envia: 66.979,
  corazon: K('corazón'),
  end: NARRATION.durationInSeconds,
};

/** Pausas sin voz (para subir la música). */
export const PAUSES: [number, number][] = SPEECH.slice(0, -1)
  .map((s, i): [number, number] => [s.end, SPEECH[i + 1].start])
  .filter(([a, b]) => b - a >= 0.35);

const B = BEATS;
const FLATTEN_START = B.promesas;
const FLATTEN_END = B.promesas + 0.45;

/** Escena de apertura y cierre: props IDÉNTICAS → el puente de loop es invisible. */
const STORM: WeatherShieldProps = {
  protector: {role: 'male', x: 540, y: 1440, posture: 'protective', scale: 1},
  protectee: null,
  shieldCenter: {x: 540, y: 1080},
  shieldRadius: 400,
  rainIntensity: 1,
  rainAngle: 16,
  lightningPeriodSec: 3,
  lightningOffset: 0, // relámpago exactamente en el frame 0 (y por tanto en el frame final ≡ 0)
  flattenStartSec: FLATTEN_START,
  flattenEndSec: FLATTEN_END,
  flattenToY: 1380,
  flattenHalfWidth: 220,
};

const rel = (abs: number, sceneStart: number) => +(abs - sceneStart).toFixed(3);

/** Mundos por escena (docs/STYLE_GUIDE.md). Apertura y cierre comparten el MISMO objeto → loop sin costura. */
const ENV_STORM: EnvironmentSpec = {mood: 'storm'};
const ENV = {
  bar: {mood: 'dawn'} as EnvironmentSpec,
  anger: {mood: 'sunset'} as EnvironmentSpec,
  vessel: {mood: 'interior', props: [{kind: 'candle', x: 200, y: 1470, scale: 1.1}, {kind: 'candle', x: 880, y: 1490, scale: 0.85, height: 80}]} as EnvironmentSpec,
  paths: {mood: 'night'} as EnvironmentSpec,
  burden: {mood: 'sunset', overrides: {celestial: {kind: 'sun', x: 540, y: 1190, r: 110, color: '#FFE3A3', halo: '#FF9A4D', rays: true}}} as EnvironmentSpec,
};
const barStart = B.promesas + 0.3;

export const scriptData: ScriptData = {
  title: '4 pruebas de que te aman de verdad',
  fps: FPS,
  durationInSeconds: NARRATION.durationInSeconds,
  loop: {enabled: true, bridgeSeconds: 0.75}, // 45 frames
  // Video de relaciones → elenco moderno (camiseta y vaqueros / vestido). Historias bíblicas: 'robe'.
  cast: 'modern',

  // Cámara: empujes suaves en los momentos clave; termina en el mismo encuadre que el frame 0 (loop).
  camera: [
    {at: 0, zoom: 1},
    {at: B.promesas, zoom: 1.07, ease: 'soft'},
    {at: barStart + 0.25, zoom: 1, ease: 'snap'},
    {at: B.destruye - 0.6, zoom: 1},
    {at: B.destruye + 0.1, zoom: 1.06, ease: 'snap'},
    {at: B.quienTeAma, zoom: 1, ease: 'soft'},
    {at: B.amorReal - 0.4, zoom: 1, focus: 0},
    {at: B.protege + 0.6, zoom: 1.05, focus: 4, ease: 'soft'},
    {at: B.exponerlaEnd + 0.6, zoom: 1, focus: 0, ease: 'soft'},
    {at: B.bloquea - 0.5, zoom: 1},
    {at: B.bloquea + 0.1, zoom: 1.06, ease: 'snap'},
    {at: B.futuroEnd + 0.8, zoom: 0.98, ease: 'soft'},
    {at: B.cuatroP + 0.3, zoom: 1, ease: 'soft'},
    {at: B.solas - 0.3, zoom: 1},
    {at: B.solas + 1.2, zoom: 1.06, ease: 'soft'},
    {at: B.envia - 0.2, zoom: 1, ease: 'soft'},
    {at: B.end, zoom: 1},
  ],

  captions,

  verses: [
    {reference: 'Proverbios 15:1', start: B.uno, end: B.dos},
    {reference: '1 Pedro 4:8', start: B.dos, end: B.tres},
    {reference: 'Amós 3:3', start: B.tres, end: B.cuatroP},
    {reference: 'Eclesiastés 4:9-10', start: B.cuatroP, end: B.envia},
  ],

  steps: {
    count: 4,
    introStart: B.cuatro,
    chapters: [
      {start: B.uno, label: 'El enojo'},
      {start: B.dos, label: 'Tus debilidades'},
      {start: B.tres, label: 'La dirección'},
      {start: B.cuatroP, label: 'El dolor compartido'},
    ],
    hudEnd: B.envia,
  },

  scenes: [
    // 0 · Gancho: tormenta + escudo → (promesas) el escudo se vuelve barra dorada
    {type: 'weatherShield', start: 0, end: FLATTEN_END + 0.1, props: STORM, environment: ENV_STORM},
    // 0b · La barra sube midiendo la altura; en "cuatro pruebas" entran las monedas (overlay)
    {
      type: 'risingBarToCross',
      start: barStart,
      end: B.uno,
      environment: ENV.bar,
      props: {startY: 1380, peakY: 560, barWidth: 440, riseEnd: 0.38, crossStart: 5, character: null, showRuler: true},
    },
    // 1 · El enojo: púas que agrietan en "destruye", luz que sana en "boca"
    {
      type: 'speechProjectiles',
      start: B.uno,
      end: B.dos,
      environment: ENV.anger,
      transition: 'whip',
      props: {
        speaker: {role: 'male', x: 300, y: 1440, scale: 0.92, rightArmAngle: 40, rightElbow: 30},
        receiver: {role: 'female', x: 790, y: 1440, scale: 0.9, flipHorizontal: true},
        angerSec: [rel(B.hiriente, B.uno), rel(B.quienTeAma, B.uno)],
        volleys: [
          {mode: 'harsh', firstHitSec: rel(B.destruye, B.uno), count: 4, everySec: 0.12},
          {mode: 'gentle', firstHitSec: rel(B.boca, B.uno), count: 5, everySec: 0.3},
        ],
        hitsToMax: 4,
        healHits: 5,
        flightFrames: 36,
      },
    },
    // 2 · Debilidades: jarrón agrietado, flechas en "munición", abrazo + oro en "El amor real protege"
    {
      type: 'protectedVessel',
      start: B.dos,
      end: B.tres,
      environment: ENV.vessel,
      transition: 'zoom',
      props: {
        arrowsSec: rel(B.municion, B.dos),
        protectSec: rel(B.amorReal, B.dos),
        retreatSec: rel(B.protege, B.dos),
        fillStartSec: rel(B.protege, B.dos),
        fillEndSec: rel(B.exponerlaEnd, B.dos),
      },
    },
    // 3 · Dirección: hilo tenso, haces contra el techo, choque en "bloquea", se abre al final
    {
      type: 'divergentPaths',
      start: B.tres,
      end: B.cuatroP,
      environment: ENV.paths,
      transition: 'slideUp',
      props: {
        leanBoostSec: rel(B.opuesta, B.tres),
        beamWindows: [[rel(47.303, B.tres), rel(51.387, B.tres)]],
        syncHitSec: rel(B.bloquea, B.tres),
        turnSec: rel(B.futuroEnd - 0.1, B.tres),
        openAtSec: rel(B.futuroEnd + 0.1, B.tres),
      },
    },
    // 4 · Dolor compartido: la carga cae en "duele", se levantan en "correcta", aura dorada en "solas"
    {
      type: 'sharedBurden',
      start: B.cuatroP,
      end: B.envia,
      environment: ENV.burden,
      transition: 'iris',
      props: {
        fallSec: rel(B.duele, B.cuatroP),
        riseSec: rel(B.correcta, B.cuatroP),
        liftSec: rel(B.cargas, B.cuatroP),
        auraSec: rel(B.solas, B.cuatroP),
      },
    },
    // 5 · Cierre: vuelve la tormenta con props idénticas al frame 0 → loop invisible
    {type: 'weatherShield', start: B.envia, end: B.end, props: STORM, environment: ENV_STORM, transition: 'lightWipe'},
  ],
};
