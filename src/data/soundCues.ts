/**
 * Camas continuas del video (voz y música). Los SFX ya NO se listan aquí:
 * salen de los eventos de escenas/overlays (src/engine) → soundMap.
 */
import {DURATION_IN_FRAMES, FPS, PAUSES} from './scriptData';
import {MIX} from '../engine/soundMap';

export const MUSIC_SRC = 'audio/music/hope.wav';
export const NARRATION_SRC = 'narration.mp3';

/** Volumen de la música (ducking): 0.14 bajo la voz, 0.20 en pausas, fundidos limpios en los bordes del loop. */
export const musicVolumeAt = (frame: number): number => {
  const t = frame / FPS;
  const RAMP = 0.15;
  let v = MIX.music;
  for (const [a, b] of PAUSES) {
    if (t > a && t < b) {
      const up = Math.min(1, (t - a) / RAMP, (b - t) / RAMP);
      v = MIX.music + (MIX.musicInPauses - MIX.music) * Math.max(0, up);
      break;
    }
  }
  const edge = 9;
  const fadeIn = Math.min(1, frame / edge);
  const fadeOut = Math.min(1, (DURATION_IN_FRAMES - 1 - frame) / edge);
  return v * Math.max(0, Math.min(fadeIn, fadeOut));
};
