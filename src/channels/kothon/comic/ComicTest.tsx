/**
 * KTH-ComicTest (Dec 2026): FILE 003's Cindy stretch (narration 316.55–369.6 s) as two comic pages, to judge the
 * comic-board style in motion. Times below are FILE 003 narration seconds; the clip starts at T0.
 * Audio: public/kothon/comic/test-mix.wav (scripts/kothon-comic-test-mix.sh).
 */
import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FilmLayer} from '../look';
import {CamKey, ComicBoard, Page} from './ComicBoard';

export const T0 = 316.55;
export const T_END = 369.7;
const r = (t: number) => +(t - T0).toFixed(3);
const img = (id: string) => `kothon/ep03/${id}.jpg`;

const PAGE1: Page = {
  w: 3600,
  h: 2908,
  panels: [
    {id: 'alone', x: 90, y: 90, w: 2000, h: 1000, src: img('b4-10'), focus: [0.5, 0.45]},
    {id: 'street', x: 2134, y: 90, w: 1376, h: 1000, src: img('b4-14'), focus: [0.47, 0.5]},
    {id: 'meet', x: 90, y: 1134, w: 1700, h: 860, src: img('b4-15'), focus: [0.5, 0.4]},
    {id: 'coffee', x: 1834, y: 1134, w: 1676, h: 860, src: img('b4-16')},
    {id: 'river', x: 90, y: 2038, w: 1110, h: 780, src: img('b4-17'), focus: [0.55, 0.5]},
    {id: 'cinema', x: 1244, y: 2038, w: 1110, h: 780, src: img('b4-18'), focus: [0.62, 0.45]},
    {id: 'asks', x: 2398, y: 2038, w: 1112, h: 780, src: img('b4-19'), focus: [0.5, 0.4]},
  ],
  boxes: [
    {panel: 'alone', corner: 'tl', text: 'London. September 1986.', t: r(316.8)},
    {panel: 'meet', corner: 'bl', text: 'Her name is Cindy.', t: r(329.7)},
    {panel: 'asks', corner: 'tr', text: 'She never pushes.', t: r(345.0), width: 720},
  ],
  bubbles: [{panel: 'street', at: [0.26, 0.14], tail: [0.39, 0.26], text: 'Lovely day for it!', t: r(322.85), width: 500}],
  sfx: [{panel: 'coffee', at: [0.44, 0.6], text: 'CLINK', t: r(334.5), size: 84, rotate: -8}],
};

const PAGE2: Page = {
  w: 3600,
  h: 2908,
  panels: [
    {id: 'taxi', x: 90, y: 90, w: 1900, h: 1300, src: img('b4-01'), focus: [0.55, 0.45]},
    {id: 'friendly', x: 2034, y: 90, w: 1476, h: 1300, src: img('b4-20'), focus: [0.48, 0.5]},
    {id: 'curious', x: 90, y: 1434, w: 1500, h: 1384, src: img('b4-21'), focus: [0.56, 0.5]},
    {id: 'notcindy', x: 1634, y: 1434, w: 800, h: 1384, src: img('b4-19'), focus: [0.52, 0.4]},
    {id: 'nothere', x: 2478, y: 1434, w: 1032, h: 1384, src: img('b4-22'), focus: [0.52, 0.5]},
  ],
  boxes: [
    {panel: 'taxi', corner: 'tl', text: "You're not naive.", t: r(350.6)},
    {panel: 'notcindy', corner: 'bl', text: 'Not Cindy.', t: r(362.25), width: 520},
  ],
  bubbles: [
    {panel: 'friendly', at: [0.2, 0.15], tail: [0.36, 0.2], text: 'Another round, friend? On me!', t: r(354.35), width: 520},
    {panel: 'nothere', at: [0.3, 0.09], tail: [0.4, 0.17], text: 'Not here.', t: r(366.95), width: 400},
  ],
};

const KEYS: CamKey[] = [
  {t: 0, page: 0, to: 'alone'},
  {t: r(319.55), page: 0, to: 'street'},
  {t: r(325.3), page: 0, to: 'meet'},
  {t: r(334.3), page: 0, to: 'coffee', move: 0.55},
  {t: r(335.1), page: 0, to: 'river', move: 0.55},
  {t: r(336.2), page: 0, to: 'cinema', move: 0.5},
  {t: r(338.45), page: 0, to: 'asks', move: 0.55},
  {t: r(346.15), page: 0, to: 'page', move: 1.1},
  {t: r(349.0), page: 1, to: 'page'},
  {t: r(349.9), page: 1, to: 'taxi', move: 0.8},
  {t: r(354.05), page: 1, to: 'friendly'},
  {t: r(355.95), page: 1, to: 'curious', move: 0.6},
  {t: r(361.8), page: 1, to: 'notcindy'},
  {t: r(364.95), page: 1, to: 'nothere'},
  {t: r(368.2), page: 1, to: 'page', move: 1.2},
];

export const COMIC_TEST_FRAMES = Math.round((T_END - T0) * 30);

export const ComicTest: React.FC = () => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [COMIC_TEST_FRAMES - 20, COMIC_TEST_FRAMES - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <FilmLayer>
      <ComicBoard pages={[PAGE1, PAGE2]} keys={KEYS} />
      <AbsoluteFill style={{background: 'black', opacity: fade}} />
      <Audio src={staticFile('kothon/comic/test-mix.wav')} />
    </FilmLayer>
  );
};
