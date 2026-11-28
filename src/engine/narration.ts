/**
 * Locución analizada (scripts/analyze-narration.mjs) + texto del guion → todo lo que un video necesita:
 * subtítulos con tiempos reales, tiempos de palabras clave para las escenas, pausas, duración y
 * la curva de ducking de la música (sidechain real a partir de la envolvente de la voz).
 *
 *   import analysis from '../data/narration/mi-video.json';
 *   const N = buildNarration(analysis, GUION);
 *   N.captions, N.kw('promesas'), N.word('protege'), N.durationInFrames, N.musicVolumeAt(frame)
 */
import type {CaptionBlock} from '../data/types';
import {captionsFromTranscript, keywordTime, wordTime, type TranscriptCaptionOptions, type TranscriptWord} from '../utils/captions';
import {buildDuckingCurve, type DuckingOptions} from '../utils/audio';
import {MIX} from './soundMap';

export interface NarrationAnalysis {
  file: string;
  durationSec: number;
  fps: number;
  language: string;
  words: (TranscriptWord & {p?: number | null})[];
  speech: {start: number; end: number}[];
  envelopeDb: number[];
}

export interface Narration {
  durationSec: number;
  durationInFrames: number;
  captions: CaptionBlock[];
  speech: {start: number; end: number}[];
  /** Pausas sin voz [inicio, fin] (s). */
  pauses: [number, number][];
  /** Inicio (s) de la palabra clave que contiene `needle`. */
  kw: (needle: string) => number;
  /** Inicio (s) de la primera palabra que contiene `needle` a partir de `after`. */
  word: (needle: string, after?: number) => number;
  /** Volumen de la música por frame (ducking real). */
  musicVolumeAt: (frame: number) => number;
}

export const buildNarration = (
  analysis: NarrationAnalysis,
  scriptText: string,
  opts: {captions?: TranscriptCaptionOptions; ducking?: Partial<DuckingOptions>; fps?: number} = {},
): Narration => {
  const fps = opts.fps ?? analysis.fps ?? 60;
  const durationInFrames = Math.ceil(analysis.durationSec * fps);
  const captions = captionsFromTranscript(scriptText, analysis.words, {speech: analysis.speech, ...opts.captions});
  if (captions.length) {
    captions[0].start = 0; // ya visible (en gris) en el frame 0
    captions[captions.length - 1].end = analysis.durationSec; // se sostiene hasta el final (loop)
  }
  const pauses = analysis.speech
    .slice(0, -1)
    .map((s, i): [number, number] => [s.end, analysis.speech[i + 1].start])
    .filter(([a, b]) => b - a >= 0.35);
  const curve = buildDuckingCurve(analysis.envelopeDb, {
    duckedVolume: MIX.music,
    openVolume: MIX.musicInPauses,
    totalFrames: durationInFrames,
    ...opts.ducking,
  });
  return {
    durationSec: analysis.durationSec,
    durationInFrames,
    captions,
    speech: analysis.speech,
    pauses,
    kw: (n) => keywordTime(captions, n),
    word: (n, after) => wordTime(captions, n, after),
    musicVolumeAt: (f) => curve[Math.max(0, Math.min(curve.length - 1, Math.round(f)))] ?? 0,
  };
};
