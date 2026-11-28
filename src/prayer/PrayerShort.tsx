/**
 * ORACIÓN CORTA VERTICAL (1080×1920, 1:30–2:30) para Shorts / Reels / TikTok. Plan: docs/PRAYER_SHORTS.md
 * Formato ritual: una imagen cálida con empuje lento, el título fijo arriba (es lo que se ve en el feed),
 * la oración palabra por palabra en el centro (y≈1240, fuera de la barra de TikTok) y un cierre "Amén".
 * La voz empieza en el fotograma 0. Tiempos de palabras: Whisper (npm run narration) alineado con el guion.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import type {NarrationAnalysis} from '../engine/narration';
import {INTRO, buildPrayerTimeline, type PhraseTiming, type PrayerDef} from './PrayerVideo';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['600'], subsets: ['latin'], ital: ['1']} as never);
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['700', '800', '900'], subsets: ['latin']});
const {fontFamily: ANTON} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});

export const SHORT_FPS = 30;
const LEAD = 0.15; // la voz arranca casi en el fotograma 0
const END = 4.5; // cierre "Amén" después de la última palabra

export type PrayerShortDef = {
  id: string;
  /** 'morning' = cielo claro, título azul noche; 'night' = fondo oscuro, título crema. */
  time: 'morning' | 'night';
  kicker: string;
  /** 1–2 líneas grandes del título (la segunda va en oro). */
  big: [string, string?];
  /** Línea pequeña en cursiva bajo el título. */
  sub?: string;
  /** Imagen de fondo (public/…), vertical. */
  image?: string;
  /** Encuadre de la imagen (object-position). */
  focus?: string;
  /** Una frase de subtítulo por línea; línea en blanco = pausa de párrafo. */
  text: string;
  narration?: string;
  analysis?: NarrationAnalysis;
  music?: string;
  musicVolume?: number;
  /** Texto del cierre bajo "Amén." */
  outro?: string;
  /** 'condensed' = mayúsculas Anton blanco + amarillo con contorno (estilo de los canales de referencia); 'rounded' = Montserrat (por defecto). */
  /** 'ritual' = frase-ritual en minúsculas normales (Montserrat negra, blanca + oro, contorno), sin kicker gritado:
   *  lo que gana en el estudio de miniaturas (docs/PACKAGING.md §5). Va con una imagen de una cara en primer plano. */
  /** 'promise' (recomendado): big[0] = la PROMESA en 2–4 palabras, enorme (Anton, oro); big[1] = el contexto, pequeño y blanco.
   *  El cerebro lo registra en un instante (como "ESPÍRITU SANTO, GUÍAME HOY", la de más % que se quedó). */
  titleStyle?: 'rounded' | 'condensed' | 'ritual' | 'promise';
  /** Altura del bloque de subtítulos (por defecto 1130): subirlo si tapa a la persona de la imagen. */
  captionTop?: number;
  /**
   * Apertura v2 (para el % que se queda a mirar): la PRIMERA frase hablada es el título. Mientras la voz la dice,
   * cada palabra del título late al sonar y no hay subtítulo debajo (una sola frase que leer y oír, no dos).
   * Escribe el guion empezando EXACTAMENTE con las palabras del título.
   */
  titleSpoken?: boolean;
  /** Sonido del fotograma 0: true = brillo suave, o la ruta de otro sonido. Por defecto NINGUNO (apertura v1). */
  openSfx?: string | boolean;
  /**
   * Elementos de la apertura v2, cada uno por separado y APAGADOS por defecto (se prueban de uno en uno):
   * motion = la cámara se acerca en 2.5 s desde el fotograma 0; sweep = barrido de luz + motas de polvo;
   * musicFull = música a pleno volumen desde el fotograma 0 (si no, entra en 1.5 s).
   */
  opening?: {motion?: boolean; sweep?: boolean; musicFull?: boolean};
};

const asPrayer = (d: PrayerShortDef): PrayerDef => ({id: d.id, title: d.big.join(' '), mood: d.time === 'morning' ? 'dawn' : 'night', text: d.text, narration: d.narration, analysis: d.analysis});

/** Frases con tiempos desde el fotograma 0 (sin la intro de 3 s de las oraciones largas). */
export const shortTimeline = (d: PrayerShortDef): {phrases: PhraseTiming[]; duration: number} => {
  const {phrases} = buildPrayerTimeline(asPrayer(d));
  const shift = LEAD - INTRO;
  const out = phrases.map((p) => ({start: p.start + shift, end: p.end + shift, words: p.words.map((w) => ({...w, at: w.at + shift, end: w.end + shift}))}));
  const last = out[out.length - 1];
  return {phrases: out, duration: (last?.end ?? 10) + END};
};

const ip = (t: number, i: [number, number], o: [number, number] = [0, 1]) => interpolate(t, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Tiempos (s) en que la voz dice cada palabra del título (titleSpoken), o null. */
type TitleBeat = {times: number[]; t: number} | null;

/** Palabras de una línea del título; la que acaba de sonar late (crece y brilla) y se asienta. */
const Words: React.FC<{text: string; offset: number; beat: TitleBeat}> = ({text, offset, beat}) => {
  const ws = text.split(/\s+/).filter(Boolean);
  if (!beat) return <>{text}</>;
  return (
    <>
      {ws.map((w, i) => {
        const at = beat.times[offset + i];
        const dt = at === undefined ? -1 : beat.t - at;
        const pop = dt >= 0 ? Math.exp(-dt * 5) : 0;
        return (
          <span key={i} style={{display: 'inline-block', transformOrigin: '50% 60%', transform: `scale(${1 + 0.07 * pop})`, filter: pop > 0.02 ? `drop-shadow(0 0 ${(18 * pop).toFixed(1)}px rgba(255,214,110,${(0.9 * pop).toFixed(2)}))` : undefined}}>
            {w}
            {i < ws.length - 1 ? '\u00a0' : ''}
          </span>
        );
      })}
    </>
  );
};
const wc = (t?: string) => (t ? t.split(/\s+/).filter(Boolean).length : 0);

/** Bloque de título fijo (lo que se ve en el feed antes de tocar). */
const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');

const TitleCondensed: React.FC<{d: PrayerShortDef; beat?: TitleBeat}> = ({d, beat = null}) => {
  const [l1, l2] = d.big;
  const fit = (txt: string) => Math.min(250, Math.floor(1000 / (Math.max(5, txt.length) * 0.46)));
  const sh = `${outline('#140c06', 7)}, 0 10px 0 #140c06, 0 14px 30px rgba(0,0,0,0.6)`;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, letterSpacing: '0.16em', color: '#ffd23f', textShadow: outline('#140c06', 4)}}>{d.kicker}</div>
      <div style={{fontFamily: ANTON, fontSize: fit(l1), lineHeight: 1.0, color: '#ffffff', textTransform: 'uppercase', marginTop: 10, textShadow: sh}}><Words text={l1} offset={0} beat={beat} /></div>
      {l2 ? <div style={{fontFamily: ANTON, fontSize: fit(l2), lineHeight: 1.0, color: '#ffd23f', textTransform: 'uppercase', textShadow: sh}}><Words text={l2} offset={wc(l1)} beat={beat} /></div> : null}
      {d.sub ? <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 70, color: '#fff6e6', marginTop: 12, textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>{d.sub}</div> : null}
    </div>
  );
};

const TitleRitual: React.FC<{d: PrayerShortDef; beat?: TitleBeat}> = ({d, beat = null}) => {
  const [l1, l2] = d.big;
  const fit = (txt: string, max: number) => Math.min(max, Math.floor(1000 / (Math.max(6, txt.length) * 0.56)));
  const sh = `${outline('#120a05', 6)}, 0 8px 0 #120a05, 0 12px 28px rgba(0,0,0,0.55)`;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 210, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
      {d.kicker ? <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: '0.08em', color: '#ffe8a8', textShadow: outline('#120a05', 3), marginBottom: 8}}>{d.kicker}</div> : null}
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: Math.max(108, fit(l1, 132)), lineHeight: 1.02, color: '#ffffff', textShadow: sh, letterSpacing: '-0.015em', textWrap: 'balance'}}><Words text={l1} offset={0} beat={beat} /></div>
      {l2 ? <div style={{fontFamily: SANS, fontWeight: 900, fontSize: Math.max(76, fit(l2, 104)), lineHeight: 1.05, color: '#ffd23f', textShadow: sh, letterSpacing: '-0.01em', marginTop: 6, textWrap: 'balance'}}><Words text={l2} offset={wc(l1)} beat={beat} /></div> : null}
    </div>
  );
};

/** Título-promesa: 2–4 palabras enormes (hasta 2 líneas) + una línea de contexto pequeña en blanco. */
const TitlePromise: React.FC<{d: PrayerShortDef; beat?: TitleBeat}> = ({d, beat = null}) => {
  const [promise, context] = d.big;
  const words = promise.split(/\s+/).filter(Boolean);
  const longest = Math.max(...words.map((w) => w.length));
  // Tamaño: que la palabra más larga quepa en una línea de ~980 px y el total en 2 líneas.
  const size = Math.min(230, Math.floor(980 / (Math.max(5, longest) * 0.5)), Math.floor(1960 / (Math.max(8, promise.length) * 0.5)));
  const sh = `${outline('#140c06', 8)}, 0 10px 0 #140c06, 0 16px 34px rgba(0,0,0,0.6)`;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
      <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 0.98, color: '#ffd23f', textTransform: 'uppercase', textShadow: sh, textWrap: 'balance'}}>
        <Words text={promise} offset={0} beat={beat} />
      </div>
      {context ? (
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: '#ffffff', marginTop: 14, textWrap: 'balance', textShadow: `${outline('#120a05', 4)}, 0 6px 18px rgba(0,0,0,0.6)`}}>
          <Words text={context} offset={words.length} beat={beat} />
        </div>
      ) : null}
    </div>
  );
};

const TitleBlock: React.FC<{d: PrayerShortDef; beat?: TitleBeat}> = ({d, beat = null}) => {
  if (d.titleStyle === 'promise') return <TitlePromise d={d} beat={beat} />;
  if (d.titleStyle === 'condensed') return <TitleCondensed d={d} beat={beat} />;
  if (d.titleStyle === 'ritual') return <TitleRitual d={d} beat={beat} />;
  const night = d.time === 'night';
  const ink = night ? '#fff6e6' : '#16243b';
  const gold = night ? '#f6c766' : '#c98a1c';
  const shadow = night ? '0 4px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)' : '0 3px 14px rgba(255,248,235,0.9), 0 0 2px rgba(255,255,255,0.9)';
  const [l1, l2] = d.big;
  const fit = (txt: string) => Math.min(230, Math.floor(1000 / (Math.max(4, txt.length) * 0.64)));
  const s1 = fit(l1);
  const s2 = l2 ? fit(l2) : s1;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 210, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: '0.18em', color: gold, textShadow: shadow}}>
        <span style={{width: 70, height: 3, background: gold, opacity: 0.8}} />
        {d.kicker}
        <span style={{width: 70, height: 3, background: gold, opacity: 0.8}} />
      </div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: s1, lineHeight: 0.95, color: ink, marginTop: 18, textShadow: shadow, letterSpacing: '-0.01em'}}><Words text={l1} offset={0} beat={beat} /></div>
      {l2 ? <div style={{fontFamily: SANS, fontWeight: 900, fontSize: s2, lineHeight: 0.95, color: gold, textShadow: shadow, letterSpacing: '-0.01em'}}><Words text={l2} offset={wc(l1)} beat={beat} /></div> : null}
      {d.sub ? <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 92, lineHeight: 1, color: ink, marginTop: 10, textShadow: shadow}}>{d.sub}</div> : null}
    </div>
  );
};

/** Motas de polvo flotando en la luz (deterministas, suben despacio). */
const Dust: React.FC<{t: number; night: boolean}> = ({t, night}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
    {Array.from({length: 26}, (_, i) => {
      const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const r2 = (Math.sin(i * 78.233) * 12345.678) % 1;
      const rx = Math.abs(r1);
      const ry = Math.abs(r2);
      const speed = 14 + 22 * rx;
      const y = ((ry * 1920 - t * speed) % 1920 + 1920) % 1920;
      const x = rx * 1080 + 18 * Math.sin(t * 0.5 + i);
      const a = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.8 + i * 1.7));
      return <circle key={i} cx={x} cy={y} r={1.6 + 3 * ry} fill={night ? '#ffd9a0' : '#fff4d6'} opacity={a} />;
    })}
  </svg>
);

/** Subtítulo palabra por palabra: la frase actual; la palabra que suena en oro. */
const Captions: React.FC<{phrases: PhraseTiming[]; t: number; top?: number}> = ({phrases, t, top = 1130}) => {
  const i = phrases.findIndex((p, k) => t >= p.start - 0.15 && t < (phrases[k + 1]?.start ?? p.end + 1.2) - 0.15);
  const p = phrases[i];
  if (!p) return null;
  const a = ip(t, [p.start - 0.15, p.start + 0.1]) * ip(t, [p.end + 0.9, p.end + 1.2], [1, 0]);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top, height: 330, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a}}>
      <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1.18, color: '#ffffff', WebkitTextStroke: '9px rgba(10,12,20,0.85)', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,0.55)'}}>
        {p.words.map((w, k) => {
          const on = t >= w.at - 0.05;
          const now = t >= w.at - 0.05 && t < w.end + 0.08;
          return (
            <span key={k} style={{color: now ? '#ffd36a' : on ? '#ffffff' : 'rgba(255,255,255,0.55)'}}>
              {w.text}
              {k < p.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const PrayerShort: React.FC<{def: PrayerShortDef}> = ({def: d}) => {
  const frame = useCurrentFrame();
  const t = frame / SHORT_FPS;
  const {phrases, duration} = shortTimeline(d);
  const night = d.time === 'night';
  // Apertura v2: la cámara ya se mueve en el fotograma 0 (empuje visible en 2.5 s), luego el lento de siempre.
  const op = d.opening ?? {};
  const open = 1 - Math.pow(1 - Math.min(1, t / 2.5), 3);
  const zoom = op.motion ? 1.14 - 0.1 * open + 0.06 * (t / duration) : 1 + 0.1 * (t / duration);
  const drift = Math.sin(t * 0.12) * 12;
  // Barrido de luz cálida que cruza la imagen en los primeros 2.2 s.
  const sweep = ip(t, [0, 2.2], [-40, 140]);
  const sweepA = ip(t, [0, 0.2]) * ip(t, [1.6, 2.2], [1, 0]);
  // El título es la primera frase: tiempos de sus palabras (la 1.ª en el fotograma 0) y subtítulos desde la 2.ª frase.
  const titleWords = wc(d.big[0]) + wc(d.big[1]);
  const first = phrases[0];
  const beat: TitleBeat = d.titleSpoken && first
    ? {t, times: Array.from({length: titleWords}, (_, i) => (i === 0 ? -9 : first.words[Math.min(first.words.length - 1, Math.round((i * (first.words.length - 1)) / Math.max(1, titleWords - 1)))]?.at ?? 0))}
    : null;
  const capPhrases = d.titleSpoken ? phrases.slice(1) : phrases;
  const lastEnd = phrases[phrases.length - 1]?.end ?? duration - END;
  const outro = ip(t, [lastEnd + 0.4, lastEnd + 1.2]);
  return (
    <AbsoluteFill style={{background: night ? '#0d1220' : '#f3e2c2', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${drift}px) scale(${zoom})`, transformOrigin: '50% 60%'}}>
        {d.image ? (
          <Img src={staticFile(d.image)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: d.focus ?? '50% 50%'}} />
        ) : (
          <AbsoluteFill style={{background: night ? 'linear-gradient(#0f1830, #2a2140 60%, #4a3020)' : 'linear-gradient(#bfd8ef, #f6dcae 55%, #e7a35d)'}} />
        )}
      </AbsoluteFill>
      {/* luz que respira (sol / vela) */}
      <AbsoluteFill
        style={{
          background: night
            ? `radial-gradient(circle at 50% 78%, rgba(255,190,110,${0.16 + 0.04 * Math.sin(t * 2.3)}) 0%, rgba(255,190,110,0) 45%)`
            : `radial-gradient(circle at 50% 55%, rgba(255,236,190,${0.22 + 0.05 * Math.sin(t * 0.9)}) 0%, rgba(255,236,190,0) 55%)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* barrido de luz + motas de polvo en la luz: la imagen está viva desde el fotograma 0 */}
      {op.sweep ? <AbsoluteFill style={{opacity: sweepA, mixBlendMode: 'screen', background: `linear-gradient(115deg, rgba(255,226,170,0) ${sweep - 18}%, rgba(255,226,170,0.38) ${sweep}%, rgba(255,226,170,0) ${sweep + 18}%)`}} /> : null}
      {op.sweep ? <Dust t={t} night={night} /> : null}
      {/* velo detrás del título y de los subtítulos para que siempre se lean */}
      <AbsoluteFill
        style={{
          background: night || d.titleStyle === 'condensed' || d.titleStyle === 'ritual' || d.titleStyle === 'promise'
            ? 'linear-gradient(180deg, rgba(5,8,16,0.55) 0%, rgba(5,8,16,0.2) 38%, rgba(5,8,16,0) 52%, rgba(5,8,16,0.25) 62%, rgba(5,8,16,0.35) 78%, rgba(5,8,16,0.55) 100%)'
            : 'linear-gradient(180deg, rgba(255,250,240,0.55) 0%, rgba(255,250,240,0.25) 36%, rgba(255,250,240,0) 50%, rgba(0,0,0,0.08) 62%, rgba(0,0,0,0.22) 78%, rgba(0,0,0,0.35) 100%)',
        }}
      />
      <TitleBlock d={d} beat={beat} />
      <div style={{opacity: 1 - outro}}>
        <Captions phrases={capPhrases} t={t} top={d.captionTop} />
      </div>
      {outro > 0 ? (
        <div style={{position: 'absolute', left: 60, right: 60, top: (d.captionTop ?? 1130) - 10, textAlign: 'center', opacity: outro, transform: `translateY(${(1 - outro) * 20}px)`}}>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 150, color: '#ffd36a', textShadow: `${outline('#1a0f06', 5)}, 0 6px 24px rgba(0,0,0,0.7)`}}>Amén.</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 48, lineHeight: 1.2, color: '#fff', WebkitTextStroke: '7px rgba(10,12,20,0.85)', paintOrder: 'stroke fill', marginTop: 6}}>{d.outro ?? 'Escribe Amén y compártela con alguien que la necesite.'}</div>
        </div>
      ) : null}
      {d.narration ? <Audio src={staticFile(d.narration)} /> : null}
      {d.music ? <Audio src={staticFile(d.music)} volume={(f) => (d.musicVolume ?? 0.14) * ip(f / SHORT_FPS, [0, op.musicFull ? 0.12 : 1.5]) * ip(f / SHORT_FPS, [duration - 2, duration], [1, 0])} loop /> : null}
      {d.openSfx ? (
        <Sequence durationInFrames={Math.round(2.5 * SHORT_FPS)} layout="none">
          <Audio src={staticFile(typeof d.openSfx === 'string' ? d.openSfx : 'audio/sfx/gen/el-shine-2.mp3')} volume={0.3} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
