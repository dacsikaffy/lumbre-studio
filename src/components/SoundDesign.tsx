import React from 'react';
import {Html5Audio, Sequence, staticFile} from 'remotion';
import type {SoundCue} from '../engine/soundMap';

export interface SoundDesignProps {
  narration: string;
  music: string;
  /** Volumen de la música por frame (ducking). */
  musicVolume: (frame: number) => number;
  cues: SoundCue[];
  durationInFrames: number;
  voiceVolume?: number;
}

const cueVolume = (c: SoundCue) => (f: number) => {
  const dur = c.durationInFrames ?? Infinity;
  const fin = c.fadeIn ? Math.min(1, f / c.fadeIn) : 1;
  const fout = c.fadeOut && dur < Infinity ? Math.min(1, Math.max(0, (dur - 1 - f) / c.fadeOut)) : 1;
  return c.volume * Math.max(0, Math.min(fin, fout));
};

/**
 * Mezcla multicapa: voz al frente (1.0), música con ducking y SFX clavados al frame.
 * Cada SFX vive en su propia <Sequence> para que su frame 0 sea el frame del evento.
 */
export const SoundDesign: React.FC<SoundDesignProps> = ({narration, music, musicVolume, cues, durationInFrames, voiceVolume = 1}) => (
  <>
    <Html5Audio src={staticFile(narration)} volume={voiceVolume} name="Narración" />
    <Html5Audio src={staticFile(music)} volume={musicVolume} durationInFrames={durationInFrames} name="Música" />
    {cues.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.durationInFrames} name={`SFX ${c.id}`} layout="none">
        {/* Las camas de ambiente (bed-*.mp3, 22 s) se repiten si el tramo es más largo. */}
        <Html5Audio src={staticFile(c.src)} volume={cueVolume(c)} loop={c.src.includes('/bed-')} />
      </Sequence>
    ))}
  </>
);
