/**
 * LLAMADA A COMENTAR: una burbuja de comentario (como la de la app) en la que la palabra se escribe sola,
 * con cursor, y un corazón que late al terminar. Enseña exactamente QUÉ escribir ("Confío", "Amén", "1, 2 o 3").
 */
import React from 'react';
import {spring} from 'remotion';
import {FONT_FAMILY} from '../utils/fonts';
import {clamp01} from '../utils/animation';

export const COMMENT_Y = 860;
const CPS = 11; // letras por segundo
/** Segundo (relativo a `at`) en que termina de escribirse el texto. */
export const commentTypedAt = (text: string) => 0.35 + text.length / CPS;

const Heart: React.FC<{on: number}> = ({on}) => (
  <svg width={54} height={54} viewBox="0 0 24 24" style={{transform: `scale(${1 + 0.35 * on * (1 - on) * 4})`}}>
    <path
      d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.3h3C14.2 6.1 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z"
      fill={on > 0 ? '#FE2C55' : 'none'}
      stroke={on > 0 ? '#FE2C55' : 'rgba(255,255,255,0.8)'}
      strokeWidth={1.8}
    />
  </svg>
);

export const CommentPrompt: React.FC<{text: string; at: number; until?: number; time: number; fps: number; opacity?: number}> = ({text, at, until, time, fps, opacity: o0 = 1}) => {
  if (time < at || o0 <= 0.001 || (until !== undefined && time >= until)) return null;
  // `until`: se va con un fundido de 0.25 s.
  const opacity = o0 * (until !== undefined ? clamp01((until - time) / 0.25) : 1);
  const f = (time - at) * fps;
  const enter = spring({frame: f, fps, config: {damping: 14, stiffness: 170, mass: 0.9}});
  const typed = Math.floor(clamp01((time - at - 0.35) / (text.length / CPS)) * text.length);
  const done = time - at >= commentTypedAt(text);
  const heart = done ? clamp01((time - at - commentTypedAt(text)) / 0.25) : 0;
  const caret = !done || Math.floor(f / 18) % 2 === 0;
  return (
    <div style={{position: 'absolute', top: COMMENT_Y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: opacity * clamp01(enter * 1.5)}}>
      <div
        style={{
          transform: `translateY(${(1 - enter) * 60}px) scale(${0.85 + 0.15 * enter})`,
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          minWidth: 640,
          padding: '26px 34px',
          borderRadius: 36,
          background: 'rgba(16, 12, 24, 0.82)',
          border: '2px solid rgba(255,255,255,0.14)',
          boxShadow: '0 18px 50px rgba(0,0,0,0.5), 0 0 40px rgba(251,191,36,0.18)',
          fontFamily: FONT_FAMILY,
        }}
      >
        <div style={{width: 88, height: 88, borderRadius: '50%', flexShrink: 0, background: 'radial-gradient(circle at 35% 30%, #FEF3C7, #FBBF24 45%, #B45309)', boxShadow: '0 0 24px rgba(251,191,36,0.6)'}} />
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 6}}>
          <div style={{fontSize: 30, fontWeight: 600, color: 'rgba(255,255,255,0.55)'}}>Tu comentario</div>
          <div style={{fontSize: 64, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.1, whiteSpace: 'nowrap'}}>
            {text.slice(0, typed)}
            <span style={{display: 'inline-block', width: 5, height: 58, marginLeft: 6, verticalAlign: '-6px', background: '#FBBF24', opacity: caret ? 1 : 0}} />
          </div>
        </div>
        <Heart on={heart} />
      </div>
    </div>
  );
};
