/**
 * KTH-Short01 · "The Mossad hired a Nazi" (1080×1920, 30 fps). The vertical comic scroll (shorts/strip.ts) under
 * kinetic captions. Data: shorts/sh01.ts. Audio: python3 scripts/kothon-short-mix.py sh01 → public/kothon/shorts/sh01-mix.wav.
 */
import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FilmLayer} from '../look';
import {ComicBoard, Page, Panel} from '../comic/ComicBoard';
import {NodeView} from '../ep04/nodes';
import {Captions, chunkWords} from './Captions';
import {SH01_SEC, SH01_WORDS, STRIP, V} from './sh01';

export {SH01_SEC};
const cutOf = (src: string) => `kothon/comic/cut/${src.split('/').pop()!.replace(/\.\w+$/, '')}.png`;

const PAGE: Page = {
  w: STRIP.w,
  h: STRIP.h,
  tab: STRIP.tab,
  bubbles: STRIP.bubbles,
  boxes: STRIP.boxes,
  sfx: STRIP.sfx,
  cards: STRIP.cards,
  panels: STRIP.panels.map((p): Panel => {
    const spec = p.node;
    return {
      id: p.id,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      src: p.src,
      focus: p.focus,
      zoom: p.zoom,
      ink: p.ink,
      duo: p.duo,
      ar: p.ar,
      fx: p.fx,
      breakout: p.breakout ? {src: cutOf(p.src), at: p.breakout.at, push: p.breakout.push} : undefined,
      node: spec ? ({t, w, h}) => <NodeView s={spec} t={t} w={w} h={h} /> : undefined,
    };
  }),
};
const CHUNKS = chunkWords(SH01_WORDS, V);
const KEYS = new Set(['1962', 'MOSSAD', 'NAZI', 'SKORZENY', 'MUSSOLINI', 'DANGEROUS', 'ROCKETS', 'SCIENTISTS', 'MADRID', 'OFFER', 'YES', 'VANISHES', 'HIMSELF', 'MONEY', 'WIESENTHAL', 'NO', 'LETTER', 'BELIEVED', 'FAKE', 'WROTE']);

export const Short01: React.FC<{narration?: boolean}> = ({narration = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // frame 0 hits with a white flash off the face; the end fades only in the last 0.2 s (the loop restarts on the hook)
  const flash = interpolate(t, [0, 0.12], [0.25, 0], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(t, [SH01_SEC - 0.2, SH01_SEC], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <FilmLayer>
      <ComicBoard pages={[PAGE]} keys={STRIP.keys} time={t} />
      {/* darken behind the captions a touch so they read over bright panels */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 58%, rgba(0,0,0,0.32) 70%, rgba(0,0,0,0.32) 78%, rgba(0,0,0,0) 88%)'}} />
      <Captions chunks={CHUNKS} t={t} keys={KEYS} />
      {flash > 0 && <AbsoluteFill style={{background: '#fff8e6', opacity: flash, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: 'black', opacity: fadeOut}} />
      {narration && <Audio src={staticFile('kothon/shorts/sh01-mix.wav')} />}
    </FilmLayer>
  );
};
