/**
 * Evento → capas de sonido. Un único lugar para la paleta sonora del canal.
 * Los volúmenes son por BUS (MIX) y se multiplican por la intensidad del evento y por el
 * ajuste de ganancia del catálogo de SFX (normalización por archivo), si existe.
 */
import type {EventType, TimelineEvent} from './types';
import {sfxGain} from './sfxCatalog';

/** Volumen de una cama ambiente medida en `lufs` para que quede ~23 LU por debajo de la voz. */
const bedGain = (lufs: number) => Math.min(1, Math.pow(10, (-45 - lufs) / 20));

export const MIX = {
  voice: 1.0,
  music: 0.14,
  musicInPauses: 0.2,
  storm: 0.35,
  uiPop: 0.22,
  coins: 0.35,
  impact: 0.4,
  warm: 0.3,
};

/** Variante con desplazamiento propio (frames), sumado al de la capa. */
interface Variant {
  src: string;
  offset?: number;
}

interface Layer {
  /** Ruta(s) dentro de public/. Con varias, rota por ocurrencia del evento (1, 2, 3, 1…).
   *  Una variante puede llevar su propio desplazamiento: {src, offset} (para que su pico caiga en el evento). */
  src: string | (string | Variant)[];
  volume: number;
  /** Desplazamiento en frames respecto al evento (puede ser negativo). */
  offset?: number;
  /** Duración en segundos (recorta el archivo). */
  seconds?: number;
  fadeIn?: number;
  fadeOut?: number;
  /** Si es false, la intensidad del evento no escala el volumen. */
  scaleWithIntensity?: boolean;
}

// pop-3 queda fuera: mide -54 LUFS (casi inaudible incluso con +12 dB de ajuste).
// el-*: variantes de ElevenLabs (npm run sfx:gen), desplazadas para que el pico caiga en el evento.
const POPS = ['audio/sfx/gen/pop-1.mp3', 'audio/sfx/gen/el-pop-3.mp3', 'audio/sfx/gen/pop-2.mp3', 'audio/sfx/gen/el-pop-4.mp3', 'audio/sfx/gen/el-pop-5.mp3', 'audio/sfx/gen/el-pop-6.mp3'];
const G = (n: string, offset?: number): Variant => ({src: `audio/sfx/gen/${n}.mp3`, offset});
const HITS = [G('sv-golpe-seco'), G('el-impact-cine-1', -27), G('el-impact-cine-2'), G('el-impact-cine-3')];

export const SOUND_MAP: Record<EventType, Layer[]> = {
  lightning: [{src: ['audio/sfx/gen/trueno-1.mp3', 'audio/sfx/gen/trueno-2.mp3'], volume: MIX.storm, seconds: 4}],
  'ambience.rain': [{src: 'audio/sfx/gen/bed-tormenta-lluvia.mp3', volume: MIX.storm, scaleWithIntensity: false}],
  // Room tone por mundo: ganancia = 10^((-45 - LUFS del archivo) / 20), máx. 1.
  'ui.typing': [{src: ['audio/sfx/gen/el-typing-1.mp3', 'audio/sfx/gen/el-typing-2.mp3'], volume: 0.3, seconds: 1.5, fadeOut: 12}],
  'ui.send': [{src: ['audio/sfx/gen/el-send-1.mp3', 'audio/sfx/gen/el-send-2.mp3'], volume: 0.35, seconds: 1.0}],
  'drop.sub': [{src: ['audio/sfx/gen/el-subdrop-1.mp3', 'audio/sfx/gen/el-subdrop-2.mp3'], volume: 0.32, seconds: 2.0, fadeOut: 20}],
  // 1.5 s que acaban en el frame del evento (offset negativo = empieza antes)
  'climax.suck': [{src: ['audio/sfx/gen/el-reverse-1.mp3', 'audio/sfx/gen/el-reverse-2.mp3'], volume: 0.3, offset: -88, seconds: 1.5}],
  'amb.night': [{src: 'audio/sfx/gen/bed-noche-viento.mp3', volume: bedGain(-39.4), scaleWithIntensity: false}],
  'amb.dawn': [{src: 'audio/sfx/gen/bed-amanecer.mp3', volume: bedGain(-41.2), scaleWithIntensity: false}],
  'amb.sunset': [{src: 'audio/sfx/gen/bed-huerto-olivos.mp3', volume: bedGain(-24.8), scaleWithIntensity: false}],
  'amb.interior': [{src: 'audio/sfx/gen/bed-casa-humilde.mp3', volume: bedGain(-48.4), scaleWithIntensity: false}],
  'amb.desert': [{src: 'audio/sfx/gen/bed-desierto-viento.mp3', volume: bedGain(-33.1), scaleWithIntensity: false}],
  'amb.mountain': [{src: 'audio/sfx/gen/bed-montana-viento.mp3', volume: bedGain(-34.1), scaleWithIntensity: false}],
  'amb.galilee': [{src: 'audio/sfx/gen/bed-lago-galilea.mp3', volume: bedGain(-26.3), scaleWithIntensity: false}],
  'amb.temple': [{src: 'audio/sfx/gen/bed-templo-eco.mp3', volume: bedGain(-28.5), scaleWithIntensity: false}],
  'amb.cave': [{src: 'audio/sfx/gen/bed-cueva-prision.mp3', volume: bedGain(-18.4), scaleWithIntensity: false}],
  'amb.camp': [{src: 'audio/sfx/gen/bed-campamento-noche.mp3', volume: bedGain(-27.2), scaleWithIntensity: false}],
  'amb.fire': [{src: 'audio/sfx/gen/bed-fuego-patio.mp3', volume: bedGain(-30.6), scaleWithIntensity: false}],
  'amb.city': [{src: 'audio/sfx/gen/bed-puerta-ciudad.mp3', volume: bedGain(-24.5), scaleWithIntensity: false}],
  'loop.preroll': [
    {src: 'audio/sfx/gen/reverse-swell-2.mp3', volume: MIX.storm, offset: -182, seconds: 3.03},
    {src: 'audio/sfx/gen/zumbido-shock.mp3', volume: MIX.storm, offset: -30, seconds: 0.5, fadeIn: 6},
  ],
  'impact.hard': [{src: HITS, volume: MIX.impact, seconds: 1.5}],
  'impact.glass': [
    {src: 'audio/sfx/gen/sv-golpe-seco.mp3', volume: MIX.impact, seconds: 1.5},
    {src: ['audio/sfx/crack.mp3', G('el-shatter-jar-1', -1), G('el-shatter-heart-1', -1)], volume: MIX.impact, offset: 1, seconds: 1.2},
  ],
  threat: [{src: HITS, volume: MIX.impact, seconds: 1.5}],
  thud: [{src: 'audio/sfx/gen/impacto-bajo-1.mp3', volume: 0.3, seconds: 1.8}],
  heal: [{src: 'audio/sfx/gen/sanacion-suave.mp3', volume: MIX.warm, seconds: 3.03, fadeOut: 30}],
  'glow.warm': [{src: 'audio/sfx/gen/luz-revelacion.mp3', volume: MIX.warm, seconds: 4.05, fadeOut: 30}],
  reveal: [{src: [G('campana-cielo'), G('el-reveal-1', -54), G('el-reveal-2', -72), G('el-reveal-3', -6)], volume: MIX.warm, seconds: 4.05, fadeOut: 40}],
  heartbeat: [{src: 'audio/sfx/gen/latido-profundo.mp3', volume: 0.25, seconds: 2.5, fadeOut: 30}],
  rise: [{src: 'audio/sfx/gen/subida-1.mp3', volume: 0.2, seconds: 2, fadeOut: 20}],
  whoosh: [{src: ['audio/sfx/gen/whoosh-cine-1.mp3', 'audio/sfx/gen/whoosh-cine-2.mp3', 'audio/sfx/gen/whoosh-cine-3.mp3'], volume: 0.3, offset: -6, seconds: 1.2, fadeOut: 12}],
  shine: [{src: [G('reverse-swell-1'), G('el-shine-1', 28), G('el-shine-2', 28), G('el-shine-3', 34)], volume: 0.18, offset: -40, seconds: 1.6, fadeIn: 10, fadeOut: 20}],
  'ui.pop': [{src: POPS, volume: MIX.uiPop, seconds: 0.62}],
  'ui.verse': [{src: [G('pop-2'), G('el-pop-5'), G('el-pop-6')], volume: MIX.uiPop, seconds: 0.62}],
  'coin.intro': [{src: ['audio/sfx/gen/monedas.mp3', G('el-coins-cascade-1')], volume: MIX.coins, seconds: 2.2, fadeOut: 20}],
  'coin.pop': [{src: POPS, volume: MIX.uiPop, seconds: 0.62}],
  'coin.chapter': [{src: [G('el-coin-ding-1'), G('el-coin-ding-3'), G('el-coin-ding-2')], volume: MIX.coins, seconds: 0.7, fadeOut: 10}],
  'door.open': [{src: [G('el-door-open-1')], volume: MIX.impact * 0.8, seconds: 2, fadeOut: 15}],
  'door.slam': [{src: [G('el-door-slam-1')], volume: MIX.impact, seconds: 1.2}],
  'chain.fall': [{src: [G('el-chain-fall-1', -20)], volume: MIX.impact * 0.8, seconds: 1.5, fadeOut: 12}],
  'coin.travel': [{src: ['audio/sfx/gen/swoosh-1.mp3', 'audio/sfx/gen/swoosh-2.mp3', 'audio/sfx/gen/swoosh-3.mp3'], volume: MIX.coins, seconds: 0.9}],
};

export interface SoundCue {
  id: string;
  src: string;
  from: number;
  volume: number;
  durationInFrames?: number;
  fadeIn?: number;
  fadeOut?: number;
}

/** Traduce eventos en cues de audio (recortados al final del video). */
export const cuesFromEvents = (events: TimelineEvent[], fps: number, total: number): SoundCue[] => {
  const seen: Partial<Record<EventType, number>> = {};
  const cues: SoundCue[] = [];
  [...events]
    .sort((a, b) => a.frame - b.frame)
    .forEach((ev) => {
      const n = seen[ev.type] ?? 0;
      seen[ev.type] = n + 1;
      SOUND_MAP[ev.type].forEach((layer, li) => {
        const pick = Array.isArray(layer.src) ? layer.src[n % layer.src.length] : layer.src;
        const src = typeof pick === 'string' ? pick : pick.src;
        const from = ev.frame + (layer.offset ?? 0) + (typeof pick === 'string' ? 0 : (pick.offset ?? 0));
        if (from >= total || from < 0) return;
        const natural = ev.durationInFrames ?? (layer.seconds !== undefined ? Math.round(layer.seconds * fps) : undefined);
        const remaining = total - from;
        const dur = natural !== undefined ? Math.min(natural, remaining) : remaining;
        const cut = natural !== undefined && natural > remaining;
        const intensity = layer.scaleWithIntensity === false ? 1 : (ev.intensity ?? 1);
        cues.push({
          id: `${ev.type}-${n}-${li}`,
          src,
          from,
          volume: layer.volume * intensity * sfxGain(src),
          durationInFrames: dur,
          fadeIn: ev.fadeIn ?? layer.fadeIn,
          fadeOut: ev.fadeOut ?? (cut ? 12 : layer.fadeOut),
        });
      });
    });
  return cues;
};
