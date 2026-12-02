/**
 * GANCHO DEL FRAME 0: el título grande (el de la miniatura) ya está en pantalla en el frame 0, así el
 * primer frame que ve el feed ES la portada. Late con el golpe del frame 0, se va al terminar la primera
 * frase y entonces arrancan los subtítulos. Las [palabras] van en la caja azul Figma (firma del canal).
 *
 * También aquí: RehookTag, la etiqueta que "sella" el último punto de la lista (retención a mitad de video).
 */
import React from 'react';
import {spring} from 'remotion';
import {FONT_FAMILY} from '../utils/fonts';
import {COLORS} from '../utils/theme';
import {clamp01, easeInOut} from '../utils/animation';

const Node: React.FC<{x: string; y: string; s: number}> = ({x, y, s}) => (
  <div style={{position: 'absolute', left: x, top: y, width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2, background: '#FFFFFF', border: `${Math.max(2, s / 4.5)}px solid ${COLORS.figmaBlue}`, borderRadius: 3}} />
);

/** Palabra del título; `hot` = caja azul con nodos en las esquinas. */
export const TitleWord: React.FC<{text: string; hot: boolean; tail?: string; node?: number}> = ({text, hot, tail, node = 18}) =>
  hot ? (
    <span style={{whiteSpace: 'nowrap'}}>
      <span style={{position: 'relative', display: 'inline-block', padding: '0 14px', background: COLORS.figmaFill, outline: `4px solid ${COLORS.figmaBlue}`, color: '#FFFFFF'}}>
        {text}
        <Node x="0%" y="0%" s={node} />
        <Node x="100%" y="0%" s={node} />
        <Node x="0%" y="100%" s={node} />
        <Node x="100%" y="100%" s={node} />
      </span>
      {tail && <span style={{marginLeft: 8}}>{tail}</span>}
    </span>
  ) : (
    <span>{text}</span>
  );

/** "El hombre [jamás] te…" → palabras con su marca. */
export const parseTitle = (title: string) => {
  const out: {text: string; hot: boolean; tail?: string}[] = [];
  for (const p of title.split(/(\[[^\]]+\])/).filter(Boolean)) {
    if (p.startsWith('[')) {
      out.push({text: p.slice(1, -1), hot: true});
      continue;
    }
    // Puntuación pegada tras una [palabra] ("[correcta]?") va con ella, fuera de la caja (no salta de línea sola).
    const m = p.match(/^([^\s]+)(.*)$/s);
    const prev = out[out.length - 1];
    let rest = p;
    if (m && prev?.hot && !/^\s/.test(p)) {
      prev.tail = m[1];
      rest = m[2];
    }
    out.push(...rest.split(/\s+/).filter(Boolean).map((w) => ({text: w, hot: false})));
  }
  return out;
};

/** Tamaño del título según su largo (igual que la miniatura). */
export const titleSize = (title: string) => {
  const chars = title.replace(/[[\]]/g, '').length;
  return chars > 60 ? 84 : chars > 40 ? 96 : 112;
};

export const HOOK_TITLE_TOP = 300;
const EXIT = 0.2; // s

/** Etiqueta ámbar sobre el título ('Parte 2'). */
export const TitleBadge: React.FC<{text: string}> = ({text}) => (
  <div style={{display: 'flex', justifyContent: 'center', marginBottom: 26}}>
    <div style={{padding: '10px 30px', borderRadius: 999, background: COLORS.amber, color: '#1A1206', fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: 44, letterSpacing: 2, textTransform: 'uppercase', boxShadow: '0 0 30px rgba(245,158,11,0.5)'}}>{text}</div>
  </div>
);

/** Palabra del título cinético: entra con un pop cuando la voz la dice (antes ocupa su sitio, invisible). */
const PopWord: React.FC<{text: string; hot: boolean; at: number; time: number; fps: number}> = ({text, hot, at, time, fps}) => {
  const f = (time - at) * fps;
  const shown = at <= 0 || f >= 0;
  const p = at <= 0 ? 1 : spring({frame: Math.max(0, f), fps, config: {damping: 11, stiffness: 220, mass: 0.6}});
  const [core, tail] = hot ? [text.replace(/[,.:;…?!]+$/, ''), (text.match(/[,.:;…?!]+$/) ?? [''])[0]] : [text, ''];
  return (
    <span style={{display: 'inline-block', opacity: shown ? clamp01(at <= 0 ? 1 : f / 3) : 0, transform: `translateY(${(1 - p) * 26}px) scale(${0.7 + 0.3 * p})`}}>
      <TitleWord text={core} hot={hot} tail={tail || undefined} />
    </span>
  );
};

export const HookTitle: React.FC<{title: string; words?: {text: string; at: number; hot: boolean}[]; until: number; badge?: string; time: number; fps?: number; opacity?: number}> = ({title, words: kinetic, until, badge, time, fps = 60, opacity = 1}) => {
  if (opacity <= 0.001 || time >= until) return null;
  const words = parseTitle(title);
  const size = titleSize(title);
  // Latido con el golpe del frame 0 (empieza en 1 → el frame 0 está quieto y legible: es la portada).
  const pulse = 0.045 * (1 - Math.exp(-time * 40)) * Math.exp(-time * 6);
  const x = easeInOut(clamp01((time - (until - EXIT)) / EXIT));
  const o = opacity * (1 - x);
  return (
    <div style={{position: 'absolute', top: HOOK_TITLE_TOP, left: 60, right: 60, opacity: o, transform: `translateY(${-x * 30}px) scale(${1 + pulse + 0.06 * x})`, transformOrigin: '50% 30%'}}>
      {/* Fondo oscuro suave: el título se lee sobre cualquier mundo. */}
      <div style={{position: 'absolute', inset: '-120px -160px', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(4,6,10,0.42), rgba(4,6,10,0.24) 55%, rgba(4,6,10,0) 100%)'}} />
      {badge && <div style={{position: 'relative'}}><TitleBadge text={badge} /></div>}
      <div
        style={{
          position: 'relative',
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
          textShadow: '0 0 4px rgba(0,0,0,0.8), 0 6px 28px rgba(0,0,0,0.65)',
          letterSpacing: -1,
          textAlign: 'center',
        }}
      >
        {kinetic
          ? // solo las palabras ya dichas: la línea crece desde el centro (las futuras no reservan hueco)
            kinetic.filter((w) => w.at <= 0 || time >= w.at).map((w, i) => <PopWord key={i} text={w.text} hot={w.hot} at={w.at} time={time} fps={fps} />)
          : words.map((w, i) => <TitleWord key={i} text={w.text} hot={w.hot} tail={w.tail} />)}
      </div>
    </div>
  );
};

/** Sello del último punto ("LA MÁS IMPORTANTE"): entra de golpe con el impacto y se va en ~1.8 s. */
export const RehookTag: React.FC<{text: string; at: number; until: number; time: number}> = ({text, at, until, time}) => {
  if (time < at || time >= until) return null;
  const f = time - at;
  const slam = 1 + 0.35 * Math.exp(-f * 14); // llega grande y se asienta
  const o = clamp01(f / 0.06) * (1 - easeInOut(clamp01((time - (until - 0.25)) / 0.25)));
  return (
    <div style={{position: 'absolute', top: 700, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div
        style={{
          transform: `rotate(-4deg) scale(${slam})`,
          padding: '14px 34px',
          borderRadius: 14,
          background: COLORS.amber,
          color: '#1A1206',
          fontFamily: FONT_FAMILY,
          fontWeight: 900,
          fontSize: 54,
          letterSpacing: 1,
          textTransform: 'uppercase',
          boxShadow: '0 0 40px rgba(245,158,11,0.55), 0 10px 30px rgba(0,0,0,0.5)',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};
