/**
 * CAPA "CINE" (dic. 2026) para los videos 3D: la imagen manda, el texto acompaña.
 * Como las referencias de 30M de vistas: 1–3 palabras a la vez, al ritmo de la voz, blancas con contorno oscuro,
 * en una sola línea DEBAJO de las caras. La palabra clave se vuelve dorada. El primer segundo, un poco más grandes
 * (hacen de gancho sin muro de título). Sustituye título, monedas, píldora de versículo y sello del re-gancho.
 */
import React, {useMemo} from 'react';
import {spring} from 'remotion';
import type {CaptionBlock, StepsConfig} from '../data/types';
import {FONT_FAMILY} from '../utils/fonts';

type Chunk = {start: number; end: number; words: {text: string; hot: boolean}[]};

/** Parte los bloques en grupos de 1–3 palabras: corta en puntuación, entre bloques y en pausas. */
export const cinemaChunks = (blocks: CaptionBlock[], maxWords = 3): Chunk[] => {
  const words = blocks.flatMap((b, bi) => b.words.map((w, wi) => ({...w, blockEnd: wi === b.words.length - 1, bi})));
  const out: Chunk[] = [];
  let cur: typeof words = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({start: cur[0].start, end: cur[cur.length - 1].end, words: cur.map((w) => ({text: w.text.replace(/[|]/g, '').trim(), hot: !!w.isKeyword}))});
    cur = [];
  };
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const punct = /[,.;:!?…]$/.test(w.text.trim());
    const pause = next ? next.start - w.end > 0.25 : true;
    // palabras de 1–2 letras no cierran grupo solas ("y", "a", "el"): se pegan a la siguiente
    const tiny = w.text.replace(/[^\p{L}\p{N}]/gu, '').length <= 2 && !punct;
    if (!tiny && (cur.length >= maxWords || punct || pause || w.blockEnd)) flush();
  });
  flush();
  // cada grupo dura hasta que empieza el siguiente (sin huecos de pantalla vacía), como mucho +0.6 s
  for (let i = 0; i < out.length; i++) out[i].end = Math.min(out[i + 1]?.start ?? out[i].end + 0.6, out[i].end + 0.6);
  return out;
};

export const CinemaCaption: React.FC<{blocks: CaptionBlock[]; time: number; fps: number; opacity?: number; centerY?: number; accent?: string}> = ({blocks, time, fps, opacity = 1, centerY = 1330, accent = '#FBBF24'}) => {
  const chunks = useMemo(() => cinemaChunks(blocks), [blocks]);
  const c = chunks.find((x) => time >= x.start - 0.04 && time < x.end);
  if (!c || opacity <= 0.001) return null;
  const enter = spring({frame: Math.max(0, (time - c.start) * fps), fps, config: {damping: 14, stiffness: 260, mass: 0.6}});
  const big = c.start < 1.2;
  const chars = c.words.reduce((n, w) => n + w.text.length + 1, 0);
  // una sola línea: si el grupo es largo, la letra se encoge para caber en ~1000 px
  const size = Math.min(big ? 92 : 76, 1000 / (0.58 * Math.max(1, chars)));
  return (
    <div
      style={{
        position: 'absolute',
        top: centerY,
        left: 40,
        right: 40,
        textAlign: 'center',
        transform: `translateY(-50%) scale(${0.86 + 0.14 * enter})`,
        opacity,
        fontFamily: FONT_FAMILY,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: 0.5,
        color: '#FFFFFF',
        WebkitTextStroke: `${big ? 14 : 12}px #14101E`,
        paintOrder: 'stroke fill',
        textShadow: '0 6px 0 rgba(20,16,30,0.55)',
        whiteSpace: 'nowrap',
      }}
    >
      {c.words.map((w, i) => (
        <span key={i} style={{color: w.hot ? accent : '#FFFFFF'}}>
          {(i ? ' ' : '') + w.text}
        </span>
      ))}
    </div>
  );
};

/** Número del punto: aparece pequeño arriba al empezar cada punto (1 s) y se va. La voz ya dice "Uno, dos…". */
export const CinemaPointPop: React.FC<{steps?: StepsConfig; time: number; fps: number}> = ({steps, time, fps}) => {
  if (!steps) return null;
  const i = steps.chapters.findIndex((ch, k) => time >= ch.start && time < ch.start + 1.1 && (steps.chapters[k + 1]?.start ?? Infinity) > time);
  if (i < 0) return null;
  const t = time - steps.chapters[i].start;
  const p = spring({frame: t * fps, fps, config: {damping: 12, stiffness: 240}});
  const out = Math.min(1, Math.max(0, (1.1 - t) / 0.25));
  return (
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: out}}>
      <div
        style={{
          width: 82,
          height: 82,
          borderRadius: 41,
          background: '#FBBF24',
          border: '6px solid #14101E',
          color: '#14101E',
          fontFamily: FONT_FAMILY,
          fontWeight: 900,
          fontSize: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${0.5 + 0.5 * p})`,
          boxShadow: '0 6px 0 rgba(20,16,30,0.45)',
        }}
      >
        {i + 1}
      </div>
    </div>
  );
};
