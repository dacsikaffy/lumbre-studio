/**
 * MINIATURA (portada) de un video: un frame congelado del propio video, sin subtítulos ni HUD,
 * con el título grande arriba. Las [palabras] del título van en la caja azul Figma (firma del canal).
 *   npm run thumb -- GodClosesDoor        → out/thumbs/GodClosesDoor.png
 * La composición dura lo mismo que el video (si no, el video creería que mide 1 frame).
 */
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import type {ScriptData} from '../data/types';
import {RelationshipRulesVideo} from './RelationshipRulesVideo';
import {FONT_FAMILY} from '../utils/fonts';
import {TitleBadge, TitleWord, parseTitle, titleSize} from '../components/HookTitle';

export type ThumbnailProps = {
  script: ScriptData;
  /** Segundo del video que se congela. */
  at: number;
  /** Título; las [palabras] entre corchetes se destacan. */
  title: string;
  /** Posición vertical del bloque de título (px desde arriba). */
  titleY?: number;
  /** Renderizador del video (videos 3D); por defecto el 2D. */
  video?: React.FC<{script: ScriptData; layers?: 'all' | 'video' | 'audio'; overlays?: boolean}>;
};

export const Thumbnail: React.FC<ThumbnailProps> = ({script, at, title, titleY = 250, video: Video = RelationshipRulesVideo}) => {
  const fps = script.fps;
  const words = parseTitle(title);
  const size = titleSize(title);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Freeze frame={Math.round(at * fps)}>
        <Video script={script} layers="video" overlays={false} />
      </Freeze>
      {/* Degradado para que el título se lea sobre cualquier mundo. */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,6,10,0.82) 0%, rgba(4,6,10,0.45) 28%, rgba(4,6,10,0) 45%)'}} />
      {script.hook?.badge && (
        <div style={{position: 'absolute', top: titleY - 100, left: 0, right: 0}}>
          <TitleBadge text={script.hook.badge} />
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          top: titleY,
          left: 70,
          right: 70,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          columnGap: '0.26em',
          rowGap: '0.12em',
          fontFamily: FONT_FAMILY,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.22,
          color: '#FFFFFF',
          textShadow: '0 6px 28px rgba(0,0,0,0.65)',
          letterSpacing: -1,
        }}
      >
        {words.map((w, i) => (
          <TitleWord key={i} text={w.text} hot={w.hot} tail={w.tail} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
