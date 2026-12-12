/**
 * Lumbre · Largo 01 «Así murieron los 12 apóstoles»: the look of the comic episode (Dec 2026).
 *
 * The same key names as the Kothon look (`C`, `FONT`, `Paper`), so the forked comic board reads them unchanged, with the
 * warm first-century palette of the Flow batches (warm sand, ochre, terracotta, olive, cream linen, deep indigo, lamp
 * gold) and book type instead of the typewriter: Cinzel for titles and stamps (carved Roman capitals), Alegreya for
 * narration boxes, bubbles and cards (a warm book serif).
 */
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadAlegreya} from '@remotion/google-fonts/Alegreya';
import {loadFont as loadAlegreyaSC} from '@remotion/google-fonts/AlegreyaSC';

export const C = {
  black: '#07050a',
  /** outline ink: warm black, like the images' ink lines */
  ink: '#140c0a',
  /** deep indigo (night skies) */
  navy: '#1c2244',
  deepNavy: '#0f1226',
  /** parchment */
  cream: '#f2e4c4',
  lampCream: '#fbefd2',
  newsprint: '#e8d8b4',
  /** ochre (the case under the page, cover blocks) */
  camel: '#c9933f',
  camelDark: '#a87730',
  camelShade: '#7f5622',
  /** terracotta */
  brown: '#8a4a26',
  darkBrown: '#2a160e',
  /** stamp red (TRADICIÓN) */
  oxblood: '#9a3220',
  typeInk: '#24170f',
  gold: '#e3b04b',
  goldDeep: '#b9822b',
  olive: '#6b7038',
  indigo: '#2b3a78',
};

export const FONT = {
  /** narration boxes, cards, documents */
  type: loadAlegreya('normal', {weights: ['500', '700']}).fontFamily,
  /** stamps, names, chapter titles */
  stamp: loadCinzel('normal', {weights: ['700', '900']}).fontFamily,
  masthead: loadCinzel('normal', {weights: ['900']}).fontFamily,
  body: loadAlegreya('italic', {weights: ['500']}).fontFamily,
  sc: loadAlegreyaSC('normal', {weights: ['700']}).fontFamily,
};

export const hardShadow = (dx: number, dy: number, color = 'rgba(20,12,10,0.85)') => `${dx}px ${dy}px 0 ${color}`;

/** Paper texture layer (the shared paper tooth, overlay, so the base colour stays exact). */
export const Paper: React.FC<{opacity?: number}> = ({opacity = 0.55}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${staticFile('kothon/tex/paper.png')})`,
      backgroundSize: '960px 540px',
      mixBlendMode: 'overlay',
      opacity,
      pointerEvents: 'none',
    }}
  />
);

/** Grain + a warm candle vignette over the whole frame. */
export const FilmLayer: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = Math.floor(useCurrentFrame() / 2);
  return (
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      {children}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('kothon/tex/grain.png')})`,
          backgroundPosition: `${(f * 397) % 1024}px ${(f * 613) % 1024}px`,
          mixBlendMode: 'overlay',
          opacity: 0.12,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 76% 72% at 50% 50%, rgba(20,10,4,0) 58%, rgba(20,10,4,0.46) 100%)'}} />
    </AbsoluteFill>
  );
};
