/**
 * VIDEO DE ORACIÓN LARGO (16:9, 3–5 min): paisaje en código que se mueve despacio, la oración frase a frase
 * a la derecha (serif grande, cada palabra se ilumina con la voz) y una línea abajo que vibra con la narración.
 *
 * Tiempos: con locución analizada (Whisper) cada frase usa los tiempos reales de sus palabras; sin locución,
 * se estiman (prototipo / vista previa) a WPS palabras por segundo con una pausa entre frases.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import type {NarrationAnalysis} from '../engine/narration';
import {Landscape, type PrayerMood} from './Landscape';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['500', '600'], subsets: ['latin']});
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['600'], subsets: ['latin']});

export interface PrayerDef {
  id: string;
  title: string;
  mood: PrayerMood;
  /** Una frase por línea; una línea en blanco = pausa más larga (cambio de párrafo). */
  text: string;
  narration?: string;
  analysis?: NarrationAnalysis;
  music?: string;
  musicVolume?: number;
  /** Miniatura: 2–3 palabras grandes y un rótulo pequeño. */
  /** Miniatura luminosa (PrayerThumbBright): 2–3 palabras grandes, rótulo y estilo ('gold' por defecto). */
  thumb?: {big: string; kicker?: string; style?: 'gold' | 'sky' | 'twilight'};
}

export interface PhraseTiming {
  start: number;
  end: number;
  words: {text: string; at: number; end: number}[];
}

export const PRAYER_FPS = 30;
const WPS = 2.2; // lectura pausada de oración
const GAP = 0.9;
const PARA_GAP = 1.6;
export const INTRO = 3.2; // título antes de la primera frase (solo sin locución)
export const OUTRO = 4;

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');

/** Frases y sus tiempos. */
export const buildPrayerTimeline = (def: PrayerDef): {phrases: PhraseTiming[]; duration: number} => {
  const blocks = def.text.trim().split(/\n/).map((l) => l.trim());
  const phrases: PhraseTiming[] = [];
  if (def.analysis) {
    const W = def.analysis.words;
    // Alineación global guion ↔ Whisper (subsecuencia común más larga): tolera palabras de más o de menos
    // en cualquier punto sin perder el sitio. Las palabras sin pareja se interpolan entre sus vecinas.
    const lines = blocks.filter(Boolean).map((line) => line.split(/\s+/).filter((w) => fold(w)));
    const S = lines.flat();
    const a = S.map(fold);
    const b = W.map((w) => fold(w.text));
    const n = a.length;
    const m = b.length;
    const L: Uint16Array[] = Array.from({length: n + 1}, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let k = m - 1; k >= 0; k--) L[i][k] = a[i] === b[k] ? L[i + 1][k + 1] + 1 : Math.max(L[i + 1][k], L[i][k + 1]);
    const match: number[] = new Array(n).fill(-1);
    for (let i = 0, k = 0; i < n && k < m; ) {
      if (a[i] === b[k]) {
        match[i] = k;
        i++;
        k++;
      } else if (L[i + 1][k] >= L[i][k + 1]) i++;
      else k++;
    }
    const times = S.map((_, i) => (match[i] >= 0 ? {at: W[match[i]].start, end: W[match[i]].end} : null));
    for (let i = 0; i < n; i++) {
      if (times[i]) continue;
      let p = i - 1;
      while (p >= 0 && !times[p]) p--;
      let q = i + 1;
      while (q < n && !times[q]) q++;
      const t0 = p >= 0 ? times[p]!.end : 0;
      const t1 = q < n ? times[q]!.at : (W[W.length - 1]?.end ?? t0 + 0.4);
      const f = (i - p) / (q - p);
      const at = t0 + (t1 - t0) * f;
      times[i] = {at, end: Math.min(t1, at + 0.3)};
    }
    let s0 = 0;
    for (const toks of lines) {
      const words = toks.map((text, x) => ({text, at: times[s0 + x]!.at + INTRO, end: times[s0 + x]!.end + INTRO}));
      s0 += toks.length;
      phrases.push({start: words[0].at, end: words[words.length - 1].end, words});
    }
    const last = phrases[phrases.length - 1];
    return {phrases, duration: (last?.end ?? 0) + OUTRO};
  }
  let t = INTRO;
  for (const line of blocks) {
    if (!line) {
      t += PARA_GAP - GAP;
      continue;
    }
    const toks = line.split(/\s+/).filter((w) => fold(w));
    const words = toks.map((text, i) => ({text, at: t + i / WPS, end: t + (i + 1) / WPS}));
    phrases.push({start: t, end: t + toks.length / WPS, words});
    t += toks.length / WPS + GAP;
  }
  return {phrases, duration: t + OUTRO};
};

/** Energía de la voz en el segundo t (0–1): envolvente real si hay locución, si no, "hay palabra sonando". */
const voiceLevel = (def: PrayerDef, phrases: PhraseTiming[], t: number) => {
  const env = def.analysis?.envelopeDb;
  if (env && env.length) {
    const fps = def.analysis?.fps ?? 60;
    const i = Math.min(env.length - 1, Math.max(0, Math.round((t - INTRO) * fps)));
    if (t < INTRO) return 0;
    return Math.max(0, Math.min(1, (env[i] + 50) / 40));
  }
  for (const p of phrases) for (const w of p.words) if (t >= w.at && t < w.end) return 0.55 + 0.45 * Math.abs(Math.sin((t - w.at) * 9));
  return 0;
};

const NarrationLine: React.FC<{level: number; t: number}> = ({level, t}) => {
  const N = 140;
  const x0 = 1000;
  const x1 = 1840;
  const y0 = 990;
  const pts = Array.from({length: N}, (_, i) => {
    const u = i / (N - 1);
    const win = Math.sin(Math.PI * u) ** 1.5;
    const wave = Math.sin(u * 38 + t * 5.2) * 0.6 + Math.sin(u * 71 - t * 7.9) * 0.4;
    const y = y0 + wave * win * (2 + 16 * level);
    return `${(x0 + (x1 - x0) * u).toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <polyline points={pts.join(' ')} fill="none" stroke="#f4e6cc" strokeOpacity={0.75} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const PrayerVideo: React.FC<{def: PrayerDef}> = ({def}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const duration = durationInFrames / fps;
  const {phrases} = React.useMemo(() => buildPrayerTimeline(def), [def]);

  // Frase activa: desde su inicio (−0.35 s) hasta el inicio de la siguiente.
  const idx = phrases.findIndex((p, i) => t >= p.start - 0.35 && t < (phrases[i + 1]?.start ?? Infinity) - 0.35);
  const level = voiceLevel(def, phrases, t);
  const firstStart = phrases[0]?.start ?? INTRO;
  const titleOp = interpolate(t, [0.2, 1.0, firstStart - 0.9, firstStart - 0.3], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lastEnd = phrases[phrases.length - 1]?.end ?? duration;
  const amenOp = interpolate(t, [lastEnd + 0.6, lastEnd + 1.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // si la oración ya termina en "Amén" (dicho por la voz), el cierre solo invita a la comunidad
  const endsWithAmen = /^am[eé]n\.?$/i.test(phrases[phrases.length - 1]?.words.map((w) => w.text).join(' ').trim() ?? '');
  const fadeIn = interpolate(t, [0, 1.2], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(t, [duration - 1.2, duration], [1, 0], {extrapolateLeft: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#0d0b1c'}}>
      <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
        <Landscape mood={def.mood} t={t} duration={duration} />

        <div style={{position: 'absolute', top: 44, left: 56, fontFamily: SERIF, fontWeight: 600, fontSize: 26, letterSpacing: '0.28em', color: '#e9d9bd', opacity: 0.85}}>LUMBRE</div>

        <div style={{position: 'absolute', left: 1000, right: 80, top: 0, bottom: 120, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {titleOp > 0.001 && (
            <div style={{position: 'absolute', textAlign: 'center', opacity: titleOp, transform: `translateY(${(1 - titleOp) * 10}px)`}}>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: '0.35em', color: '#d9b98a', marginBottom: 18}}>ORACIÓN</div>
              <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 64, lineHeight: 1.12, color: '#fbf1de'}}>{def.title}</div>
            </div>
          )}
          {phrases.map((p, i) => {
            // la última frase se va antes del "Amén"
            const next = phrases[i + 1]?.start ?? lastEnd + 0.9;
            const appear = interpolate(t, [p.start - 0.35, p.start + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const leave = Math.min(1, Math.max(0, (t - (next - 0.45)) / 0.45));
            const op = appear * (1 - leave);
            if (op <= 0.001 || i < idx - 1 || i > idx + 1) return null;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  maxWidth: 780,
                  textAlign: 'center',
                  fontFamily: SERIF,
                  fontWeight: 500,
                  fontSize: 66,
                  lineHeight: 1.22,
                  color: '#fbf1de',
                  textShadow: '0 4px 30px rgba(0,0,0,0.45)',
                  opacity: op,
                  filter: `blur(${(1 - appear) * 6 + leave * 4}px)`,
                  transform: `translateY(${(1 - appear) * 14 - leave * 10}px)`,
                }}
              >
                {p.words.map((w, k) => {
                  const lit = interpolate(t, [w.at - 0.05, w.at + 0.25], [0.42, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
                  return (
                    <span key={k} style={{opacity: lit}}>
                      {w.text}
                      {k < p.words.length - 1 ? ' ' : ''}
                    </span>
                  );
                })}
              </div>
            );
          })}
          {amenOp > 0.001 && (
            <div style={{position: 'absolute', textAlign: 'center', opacity: amenOp}}>
              {!endsWithAmen && <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 84, color: '#fbf1de'}}>Amén.</div>}
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: '0.2em', color: '#d9b98a', marginTop: 24}}>ÚNETE A LA COMUNIDAD LUMBRE</div>
            </div>
          )}
        </div>

        <NarrationLine level={level} t={t} />
      </AbsoluteFill>

      {def.narration && (
        <Sequence from={Math.round(INTRO * fps)}>
          <Audio src={staticFile(def.narration)} />
        </Sequence>
      )}
      {def.music && (
        <Audio
          src={staticFile(def.music)}
          loop
          volume={(f) => {
            const s = f / fps;
            const v = def.musicVolume ?? 0.16;
            return v * interpolate(s, [0, 2, duration - 3, duration], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          }}
        />
      )}
    </AbsoluteFill>
  );
};
