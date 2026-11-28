/**
 * POP-UP DE LA COMUNIDAD (WhatsApp de Lumbre): tarjeta que entra, se queda ~2.6 s y se va.
 * Se renderiza SOLA, con fondo transparente (composición `Promo-<plataforma>`), y `npm run make` la
 * superpone con ffmpeg sobre el master → out/<id>.fb.mp4 / .tt.mp4 / .ig.mp4 sin volver a renderizar el video.
 *
 * Posición: y ≈ 500–650, debajo de la píldora del versículo y de la moneda del HUD, por encima de los
 * personajes y lejos de los subtítulos (1240) y de la barra de TikTok (arriba) y su descripción (abajo).
 */
import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_FAMILY} from '../utils/fonts';
import {clamp01} from '../utils/animation';

export type Platform = 'fb' | 'tt' | 'ig';

/** Segunda línea según dónde está el enlace en cada plataforma. */
export const PROMO_WHERE: Record<Platform, string> = {
  fb: 'Enlace en el primer comentario',
  tt: 'Enlace en mi perfil',
  ig: 'Enlace en mi perfil',
};
export const PROMO_TITLE = 'Únete a la comunidad Lumbre';
export const PROMO_SECONDS = 3.4;
export const PROMO_Y = 500;

const GREEN = '#25D366';

/** Icono genérico de chat (burbuja con auricular), en el verde de WhatsApp. */
const ChatIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M24 4C13 4 4 12.5 4 23c0 3.9 1.3 7.6 3.5 10.6L5 44l10.8-2.8c2.5 1.1 5.3 1.8 8.2 1.8 11 0 20-8.5 20-19S35 4 24 4z" fill={GREEN} />
    <path
      d="M17.6 14.5c-.5-1-1-1-1.5-1h-1.3c-.4 0-1.2.2-1.8.8-.6.7-2.3 2.2-2.3 5.4s2.4 6.3 2.7 6.7c.3.4 4.6 7.2 11.3 9.8 5.6 2.2 6.7 1.8 7.9 1.7 1.2-.1 3.9-1.6 4.5-3.1.6-1.5.6-2.8.4-3.1-.2-.3-.6-.4-1.3-.8l-4.3-2.1c-.6-.2-1-.3-1.4.3l-1.9 2.4c-.4.4-.7.5-1.3.2-.7-.3-2.8-1-5.3-3.3-2-1.7-3.3-3.9-3.7-4.5-.4-.7 0-1 .3-1.4l1-1.1c.3-.4.4-.7.7-1.1.2-.4.1-.8 0-1.2l-2-4.6z"
      fill="#FFFFFF"
    />
  </svg>
);

const Arrow: React.FC<{dir: 'down' | 'up'; t: number}> = ({dir, t}) => (
  <svg width={34} height={34} viewBox="0 0 24 24" style={{transform: `translateY(${Math.sin(t * 7) * 4}px) rotate(${dir === 'up' ? 180 : 0}deg)`}}>
    <path d="M12 4v14M5 12l7 7 7-7" stroke={GREEN} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

export const CommunityPopup: React.FC<{platform: Platform; title?: string; where?: string}> = ({platform, title = PROMO_TITLE, where}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const enter = spring({frame, fps, config: {damping: 13, stiffness: 160, mass: 0.9}});
  const leave = clamp01((frame - (durationInFrames - 0.35 * fps)) / (0.35 * fps));
  const o = clamp01(enter * 1.6) * (1 - leave);
  // brillo que cruza la tarjeta una vez al entrar
  const sweep = clamp01((t - 0.35) / 0.7);
  return (
    <AbsoluteFill style={{backgroundColor: 'transparent'}}>
      <div style={{position: 'absolute', top: PROMO_Y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            transform: `translateY(${(1 - enter) * -70 - leave * 40}px) scale(${0.88 + 0.12 * enter - 0.05 * leave})`,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            width: 860,
            padding: '24px 32px',
            borderRadius: 34,
            background: 'rgba(12, 16, 14, 0.86)',
            border: `2.5px solid ${GREEN}`,
            boxShadow: `0 18px 50px rgba(0,0,0,0.55), 0 0 44px rgba(37, 211, 102, 0.35)`,
            fontFamily: FONT_FAMILY,
          }}
        >
          <div style={{position: 'absolute', top: 0, bottom: 0, width: 160, left: -200 + sweep * 1260, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)', transform: 'skewX(-18deg)', opacity: sweep < 1 ? 1 : 0}} />
          <ChatIcon size={92} />
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 6}}>
            <div style={{fontSize: 42, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.12}}>{title}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 32, fontWeight: 600, color: GREEN}}>
              {where ?? PROMO_WHERE[platform]}
              <Arrow dir={platform === 'fb' ? 'down' : 'up'} t={t} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
