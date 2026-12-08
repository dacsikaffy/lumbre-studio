/**
 * KTH-Ep04-WallPreview: the wanted wall on the real narration, two stretches back to back:
 *   A  "…the five other files on this wall" → the six cards → the dive into Eichmann's photo
 *   B  "On your wall, card one gets its stamp. Captured." → the subscribe ask → the dive into Cukurs
 * Audio: python3 scripts/kothon-ep04-wall-mix.py → public/kothon/ep04/wall-preview-mix.wav
 */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FilmLayer} from '../look';
import {Wall, type WallKey} from './Wall';
import {T, U, WALL_SEGS, segStart, WALL_PREVIEW_SEC} from './wallTimes';
export {WALL_PREVIEW_SEC, previewTime} from './wallTimes';

const KEYS: WallKey[] = [
  // A: in the dark on Eichmann's card; the lamp catches on "wall" and the camera pulls back to show the whole board
  {t: 0, to: {cx: 1600, cy: 560, s: 1.5}, move: 0},
  {t: T.wall, to: 'all', move: 2.4, zoom: 1.05},
  {t: T.office, to: {cx: 1250, cy: 760, s: 0.72}, move: 4},
  {t: T.six, to: 'all', move: 1.4, zoom: 1.12},
  {t: T.men, to: {cx: 1600, cy: 900, s: 0.66}, move: 2.6},
  // one line per card: a fast whip to each
  {t: T.captured - 0.18, to: 1, move: 0.5},
  {t: T.killed - 0.18, to: 2, move: 0.45},
  {t: T.found - 0.18, to: 3, move: 0.45},
  {t: T.twice - 0.18, to: 4, move: 0.45},
  {t: T.hired - 0.18, to: 5, move: 0.45},
  {t: T.walk - 0.3, to: 6, move: 0.55, zoom: 0.8},
  {t: T.start - 0.1, to: 'all', move: 0.7, zoom: 1.08},
  {t: T.famous - 0.65, to: 1, on: 'photo', move: 1.45},
  // B
  {t: U.onwall - 0.5, to: {cx: 1600, cy: 900, s: 0.75}, move: 0},
  {t: U.onwall, to: 1, move: 1.6, zoom: 0.92},
  {t: U.rest, to: 'all', move: 3.2, zoom: 1.04},
  {t: U.because, to: {cx: 1000, cy: 1100, s: 0.7}, move: 3.4},
  {t: U.write - 0.3, to: 2, on: 'photo', move: 1.4},
];

export const Ep04WallPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let seg = WALL_SEGS.length - 1;
  while (seg > 0 && t < segStart(seg)) seg--;
  const local = t - segStart(seg);
  const [a, b] = WALL_SEGS[seg];
  const inGap = local > b - a;
  const nt = a + Math.min(local, b - a);
  return (
    <FilmLayer>
      {inGap ? (
        <AbsoluteFill style={{background: '#000'}} />
      ) : (
        <Wall
          nt={nt}
          frame={frame}
          keys={KEYS}
          lampOn={T.wall + 0.05}
          pins={[0, 1, 2, 3, 4, 5].map((i) => T.pinned + 0.05 + i * 0.13)}
          strings={T.men + 0.1}
          circle={T.walk + 0.05}
          stamps={[{n: 1, text: 'CAPTURED', t: U.captured + 0.02}]}
          colour={[
            {n: 1, t: T.famous - 0.2},
            {n: 2, t: U.write + 0.2},
          ]}
        />
      )}
      <Audio src={staticFile('kothon/ep04/wall-preview-mix.wav')} />
    </FilmLayer>
  );
};
