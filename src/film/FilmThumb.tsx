/**
 * MINIATURA DE CORTOMETRAJE (1280×720): una ilustración (Google Flow u otra) + la palabra del título en grande.
 * El punto final va en el color de acento del estilo (rojo = la mentira, oro = la luz de Dios).
 *   style 'ink'  → Luckiest Guy blanco con contorno negro grueso (estilo 1)
 *   style 'glow' → Anton crema con sombra suave (estilo 2)
 *   style 'paper'→ Anton crema sobre banda de papel oscuro (estilo 3)
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont as loadLuckiest} from '@remotion/google-fonts/LuckiestGuy';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';

const {fontFamily: LUCKY} = loadLuckiest('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: ANTON} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});

const outline = (c: string, w: number) =>
  Array.from({length: 20}, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');

export type FilmThumbProps = {
  src: string;
  word: string;
  style: 'ink' | 'glow' | 'paper';
  /** Dónde va la palabra: 'top' (centrada arriba) o 'left' (bloque a la izquierda). */
  place?: 'top' | 'left';
  /** Encuadre de la imagen (object-position), p. ej. '50% 30%'. */
  focus?: string;
};

/**
 * Portada VERTICAL (1080×1920) para Shorts / TikTok / Reels. El título va dentro de la franja 3:4 central
 * (y 240–1680), que es lo que muestran las cuadrículas de perfil; nada importante arriba (barra de la app).
 */
export const FilmThumbVertical: React.FC<{src: string; word: string; top?: number; focus?: string}> = ({src, word, top = 290, focus = '50% 50%'}) => {
  const size = Math.min(230, Math.floor(1010 / ((word.length + 1) * 0.52)));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) ${(top + size) / 19.2}%, rgba(0,0,0,0) ${(top + size * 1.8) / 19.2}%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: LUCKY, fontSize: size, lineHeight: 1, letterSpacing: '0.01em', color: '#fff', textShadow: `${outline('#000', 10)}, 0 15px 0 #000, 0 20px 34px rgba(0,0,0,0.6)`}}>
        {word}
        <span style={{color: '#e0202f'}}>.</span>
      </div>
    </AbsoluteFill>
  );
};

export const FilmThumb: React.FC<FilmThumbProps> = ({src, word, style, place = 'top', focus = '50% 50%'}) => {
  const accent = style === 'ink' ? '#e0202f' : style === 'glow' ? '#f5c451' : '#e0202f';
  // Estilo del canal de referencia: letra redonda gruesa, blanca, contorno negro grueso, ocupando casi todo el ancho.
  const font = LUCKY;
  const size = place === 'left' ? Math.min(150, Math.floor(560 / (word.length * 0.72))) : Math.min(260, Math.floor(1190 / ((word.length + 1) * 0.5)));
  const textStyle: React.CSSProperties = {color: '#ffffff', textShadow: `${outline('#000', 9)}, 0 14px 0 #000, 0 18px 30px rgba(0,0,0,0.55)`};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus}} />
      {/* oscurece la zona del título para que siempre se lea */}
      <AbsoluteFill
        style={{
          background:
            place === 'top'
              ? 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.25) 30%, rgba(0,0,0,0) 45%)'
              : 'linear-gradient(90deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.35) 38%, rgba(0,0,0,0) 55%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          ...(place === 'top' ? {left: 0, right: 0, top: 6, textAlign: 'center' as const} : {left: 50, top: 0, bottom: 0, width: 560, display: 'flex', alignItems: 'center'}),
          fontFamily: font,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: '0.01em',
          ...textStyle,
        }}
      >
        <span>
          {word}
          <span style={{color: accent}}>.</span>
        </span>
      </div>
    </AbsoluteFill>
  );
};
