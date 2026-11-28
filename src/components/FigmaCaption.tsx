import React from 'react';
import {spring} from 'remotion';
import type {CaptionBlock, WordTiming} from '../data/types';
import {COLORS, SPRING_ELASTIC, SPRING_SNAPPY} from '../utils/theme';
import {FONT_FAMILY} from '../utils/fonts';
import {clamp01} from '../utils/animation';

export const blockStart = (b: CaptionBlock): number => b.start ?? b.words[0]?.start ?? 0;
export const blockEnd = (b: CaptionBlock): number => b.end ?? (b.words[b.words.length - 1]?.end ?? 0) + 0.35;

/** Índice del bloque visible en `time` (segundos) o -1. */
export const getActiveBlockIndex = (blocks: CaptionBlock[], time: number): number => {
  let idx = -1;
  for (let i = 0; i < blocks.length; i++) {
    if (blockStart(blocks[i]) <= time) idx = i;
    else break;
  }
  if (idx < 0) return -1;
  const next = blocks[idx + 1];
  const end = next ? Math.min(blockEnd(blocks[idx]), blockStart(next)) : blockEnd(blocks[idx]);
  return time < end ? idx : -1;
};

const HANDLE = 8;
const HANDLE_OFFSET = -(HANDLE / 2 + 2.5 / 2);
const HANDLE_POS: React.CSSProperties[] = [
  {left: HANDLE_OFFSET, top: HANDLE_OFFSET},
  {right: HANDLE_OFFSET, top: HANDLE_OFFSET},
  {left: HANDLE_OFFSET, bottom: HANDLE_OFFSET},
  {right: HANDLE_OFFSET, bottom: HANDLE_OFFSET},
];

const splitPunct = (text: string): [string, string] => {
  // La puntuación final (incluye guiones y espacios: "promesas —") queda fuera del recuadro.
  const m = text.match(/^(.*?)([\s.,;:!?…»”"')\]—–-]*)$/);
  return m && m[1] ? [m[1], m[2]] : [text, ''];
};

/**
 * Estilo de la palabra clave:
 *   'figma' (recuadro de selección, por defecto) · 'highlight' (marcador que barre) · 'underline' (subrayado que barre)
 *   'bounce' (salta y se tiñe) · 'glow' (neón del color de acento)
 */
export type CaptionStyle = 'figma' | 'highlight' | 'underline' | 'bounce' | 'glow';

const KeywordFx: React.FC<{style: CaptionStyle; f: number; pop: number; accent: string}> = ({style, f, pop, accent}) => {
  const sweep = clamp01(f / 9);
  if (style === 'highlight')
    return <span style={{position: 'absolute', left: '-0.12em', right: '-0.12em', top: '18%', bottom: '8%', background: accent, opacity: 0.85, borderRadius: 6, transform: `scaleX(${sweep}) skewX(-6deg)`, transformOrigin: 'left center'}} />;
  if (style === 'underline')
    return <span style={{position: 'absolute', left: 0, right: 0, bottom: '-0.08em', height: '0.12em', background: accent, borderRadius: 99, boxShadow: `0 0 16px ${accent}`, transform: `scaleX(${sweep})`, transformOrigin: 'left center'}} />;
  return null;
};

const CaptionWord: React.FC<{word: WordTiming; time: number; fps: number; captionStyle?: CaptionStyle; accent?: string; dim?: number}> = ({word, time, fps, captionStyle = 'figma', accent = '#FBBF24', dim = 0.3}) => {
  const f = (time - word.start) * fps;
  // gris apagado (futuro) → blanco puro (pronunciada) en ~5 frames
  const alpha = dim + (1 - dim) * clamp01(f / 5);
  const color = `rgba(255, 255, 255, ${alpha})`;
  if (!word.isKeyword) return <span style={{color}}>{word.text}</span>;

  const [core, punct] = splitPunct(word.text);
  const active = f >= 0;
  const pop = active ? spring({frame: f, fps, config: SPRING_ELASTIC}) : 0;
  if (captionStyle !== 'figma') {
    const textColor =
      !active ? color : captionStyle === 'highlight' ? '#1A1206' : captionStyle === 'bounce' || captionStyle === 'glow' ? accent : '#FFFFFF';
    const scale = captionStyle === 'bounce' && active ? 0.8 + 0.2 * pop + 0.12 * Math.max(0, 1 - f / 14) : 1;
    return (
      <span style={{display: 'inline-flex', alignItems: 'baseline', whiteSpace: 'nowrap'}}>
        <span style={{position: 'relative', display: 'inline-block', transform: `scale(${scale})`}}>
          {active && <KeywordFx style={captionStyle} f={f} pop={pop} accent={accent} />}
          <span style={{position: 'relative', color: textColor, textShadow: captionStyle === 'glow' && active ? `0 0 18px ${accent}, 0 0 36px ${accent}` : undefined}}>{core}</span>
        </span>
        {punct.trim() && <span style={{color, marginLeft: /^\s/.test(punct) ? '0.28em' : 0}}>{punct.trim()}</span>}
      </span>
    );
  }
  return (
    <span style={{display: 'inline-flex', alignItems: 'baseline', whiteSpace: 'nowrap'}}>
      <span style={{position: 'relative', display: 'inline-block', padding: 0}}>
        {active && (
          <span
            style={{
              position: 'absolute',
              inset: '-6px -10px',
              border: `2.5px solid ${COLORS.figmaBlue}`,
              background: COLORS.figmaFill,
              boxShadow: '0 0 28px rgba(59, 130, 246, 0.35)',
              transform: `scale(${0.92 + 0.08 * pop})`,
              opacity: clamp01(f / 3),
            }}
          >
            {HANDLE_POS.map((pos, i) => (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  width: HANDLE,
                  height: HANDLE,
                  boxSizing: 'border-box',
                  background: '#FFFFFF',
                  border: `1.5px solid ${COLORS.figmaBlue}`,
                  ...pos,
                }}
              />
            ))}
          </span>
        )}
        <span style={{position: 'relative', color}}>{core}</span>
      </span>
      {punct.trim() && <span style={{color, marginLeft: /^\s/.test(punct) ? '0.28em' : 0}}>{punct.trim()}</span>}
    </span>
  );
};

export interface FigmaCaptionProps {
  blocks: CaptionBlock[];
  /** Tiempo en segundos que se evalúa (permite renderizar el estado del frame 0 en el puente de loop). */
  time: number;
  fps: number;
  opacity?: number;
  top?: number;
  /** Si se da, el bloque se centra verticalmente en esta y (1 o 2 líneas quedan en el mismo sitio). */
  centerY?: number;
  maxWidth?: number;
  fontSize?: number;
  /** Estilo de las palabras clave (por defecto 'figma'). */
  captionStyle?: CaptionStyle;
  /** Color de acento para highlight / underline / bounce / glow. */
  accent?: string;
}

/** Subtítulos palabra por palabra con recuadro de selección estilo Figma en las palabras clave. */
export const FigmaCaption: React.FC<FigmaCaptionProps> = ({
  blocks,
  time,
  fps,
  opacity = 1,
  top = 220,
  centerY,
  maxWidth = 880,
  fontSize = 56,
  captionStyle = 'figma',
  accent = '#FBBF24',
}) => {
  const idx = getActiveBlockIndex(blocks, time);
  if (idx < 0 || opacity <= 0.001) return null;
  const block = blocks[idx];
  const bStart = blockStart(block);
  const enter = bStart <= 0 ? 1 : spring({frame: (time - bStart) * fps, fps, config: SPRING_SNAPPY});
  const chars = block.words.reduce((n, w) => n + w.text.length + 1, 0);
  // Autoajuste suave para mantener máximo 2 líneas en 880px.
  const fit = (42 * maxWidth) / 880;
  const size = chars > fit ? Math.max((40 * fontSize) / 56,(fontSize * fit) / chars) : fontSize;
  const centered = centerY !== undefined;

  return (
    <div
      style={{
        position: 'absolute',
        top: centered ? centerY : top,
        left: '50%',
        width: maxWidth,
        transform: `translateX(-50%) translateY(${centered ? '-50%' : '0px'}) translateY(${(1 - enter) * 26}px) scale(${0.96 + 0.04 * enter})`,
        opacity: opacity * clamp01(enter * 1.4),
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        columnGap: size * 0.36,
        rowGap: size * 0.28,
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.15,
        letterSpacing: '-0.01em',
        textAlign: 'center',
        // Centrado (tercio medio-bajo, fondos más claros): contorno oscuro ceñido + sombra suave.
        textShadow: centered
          ? '0 0 3px rgba(0,0,0,0.9), 0 2px 6px rgba(0,0,0,0.75), 0 6px 28px rgba(0,0,0,0.6)'
          : '0 6px 28px rgba(0, 0, 0, 0.55)',
      }}
    >
      {centered && (
        <span
          style={{
            position: 'absolute',
            inset: '-46px -70px',
            zIndex: -1,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(8,4,16,0.72), rgba(8,4,16,0.5) 55%, rgba(8,4,16,0) 100%)',
            filter: 'blur(6px)',
          }}
        />
      )}
      {block.words.map((w, i) => (
        <CaptionWord key={`${idx}-${i}`} word={w} time={time} fps={fps} captionStyle={captionStyle} accent={accent} dim={centered ? 0.5 : 0.3} />
      ))}
    </div>
  );
};
