/**
 * Ducking real de la música a partir de la envolvente de la voz (dB por frame).
 * La música baja cuando hay voz y sube en los silencios, con ataque rápido y
 * liberación suave (como un compresor sidechain).
 */
export interface DuckingOptions {
  /** Volumen de la música bajo la voz. */
  duckedVolume: number;
  /** Volumen de la música en silencio. */
  openVolume: number;
  /** Nivel de voz (dBFS) a partir del cual se considera "hablando". */
  thresholdDb?: number;
  /** Frames para bajar (ataque) y para subir (liberación). */
  attackFrames?: number;
  releaseFrames?: number;
  /** Frames que la música espera tras la voz antes de empezar a subir. */
  holdFrames?: number;
  /** Fundido en los bordes del video (loop limpio). */
  edgeFadeFrames?: number;
  totalFrames: number;
}

export const buildDuckingCurve = (envelopeDb: number[], o: DuckingOptions): Float32Array => {
  const {duckedVolume, openVolume, thresholdDb = -40, attackFrames = 4, releaseFrames = 14, holdFrames = 6, edgeFadeFrames = 9, totalFrames} = o;
  const out = new Float32Array(totalFrames);
  let level = 0; // 0 = abierto, 1 = completamente "duckeado"
  let hold = 0;
  for (let f = 0; f < totalFrames; f++) {
    const db = envelopeDb[Math.min(envelopeDb.length - 1, f)] ?? -90;
    const speaking = db > thresholdDb;
    if (speaking) hold = holdFrames;
    else if (hold > 0) hold--;
    const target = speaking || hold > 0 ? 1 : 0;
    const rate = target > level ? 1 / Math.max(1, attackFrames) : 1 / Math.max(1, releaseFrames);
    level += Math.sign(target - level) * Math.min(Math.abs(target - level), rate);
    const vol = openVolume + (duckedVolume - openVolume) * level;
    const edge = Math.min(1, f / edgeFadeFrames, (totalFrames - 1 - f) / edgeFadeFrames);
    out[f] = vol * Math.max(0, edge);
  }
  return out;
};
