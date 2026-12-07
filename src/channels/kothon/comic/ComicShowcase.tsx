/**
 * KTH-ComicShowcase (Dec 2026): the comic board pushed to the limit, on FILE 003's Cindy stretch
 * (narration 316.55–369.7 s) after a 3.6 s issue-cover opener. Same stills as KTH-ComicTest, so the two compare 1:1.
 * Audio: public/kothon/comic/showcase-mix.wav (scripts/kothon-comic-showcase-mix.sh).
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, FilmLayer, Paper} from '../look';
import {CamKey, ComicBoard, Page, SFXFONT} from './ComicBoard';

export const T0 = 316.55;
export const T_END = 369.7;
export const PRE = 3.6;
const r = (t: number) => +(t - T0 + PRE).toFixed(3);
const img = (id: string) => `kothon/ep03/${id}.jpg`;
const cl = (v: number) => Math.min(1, Math.max(0, v));

// ---------- the issue cover ----------

const CoverText: React.FC<{t: number; fps: number}> = ({t}) => {
  const mast = Easing.out(Easing.cubic)(cl((t - 0.1) / 0.5));
  const title = cl((t - 0.75) / 0.18);
  const titleS = interpolate(t, [0.75, 0.93, 1.05], [1.8, 0.96, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const line = Easing.inOut(Easing.cubic)(cl((t - 1.35) / 0.45));
  const stamp = t >= 2.15;
  const stampS = interpolate(t, [2.15, 2.27], [1.7, 1], {extrapolateRight: 'clamp'});
  return (
    <>
      {/* masthead band */}
      <div style={{position: 'absolute', left: 90, top: 90, width: 3420, height: 500, background: C.ink, overflow: 'hidden', clipPath: `inset(0 ${(1 - mast) * 100}% 0 0)`}}>
        <div style={{position: 'absolute', left: 60, top: 40, width: 330, height: 420, background: C.oxblood, color: C.cream, fontFamily: FONT.stamp, textAlign: 'center', paddingTop: 30}}>
          <div style={{fontSize: 90, lineHeight: 1}}>FILE</div>
          <div style={{fontSize: 230, lineHeight: 1}}>003</div>
        </div>
        <div style={{position: 'absolute', left: 450, top: -10, fontFamily: FONT.stamp, fontSize: 470, lineHeight: 1.06, color: C.cream, letterSpacing: 18, whiteSpace: 'nowrap'}}>KOTHON FILES</div>
        <div style={{position: 'absolute', right: 60, top: 60, fontFamily: FONT.type, fontSize: 64, color: C.camel, textAlign: 'right', lineHeight: 1.3}}>
          LONDON
          <br />
          1986
        </div>
      </div>
      {/* title */}
      <div
        style={{
          position: 'absolute',
          left: 230,
          top: 700,
          transformOrigin: '0 50%',
          transform: `scale(${titleS}) rotate(-3deg)`,
          opacity: title,
          fontFamily: SFXFONT,
          fontSize: 340,
          lineHeight: 0.92,
          color: C.cream,
          WebkitTextStroke: `26px ${C.ink}`,
          paintOrder: 'stroke fill',
          textShadow: `24px 24px 0 ${C.oxblood}`,
          letterSpacing: 10,
        }}
      >
        THE
        <br />
        HONEYPOT
      </div>
      {/* cover line */}
      <div style={{position: 'absolute', left: 230, top: 2160, clipPath: `inset(0 ${(1 - line) * 100}% 0 0)`}}>
        <div style={{background: C.oxblood, border: `14px solid ${C.ink}`, boxShadow: `22px 22px 0 ${C.ink}`, padding: '30px 60px 24px', fontFamily: FONT.stamp, fontSize: 150, lineHeight: 1.05, color: C.cream, letterSpacing: 4}}>
          SHE WAS SENT
          <br />
          TO BRING YOU BACK
        </div>
      </div>
      {/* chapter tab */}
      <div style={{position: 'absolute', right: 170, bottom: 190, background: C.cream, border: `10px solid ${C.ink}`, padding: '24px 46px 14px', fontFamily: FONT.type, fontSize: 92, color: C.typeInk, transform: 'rotate(3deg)', opacity: line, overflow: 'hidden'}}>
        <Paper opacity={0.6} />
        <span style={{position: 'relative'}}>PART SIX: CINDY</span>
      </div>
      {stamp && (
        <div
          style={{
            position: 'absolute',
            left: 1060,
            top: 1800,
            transform: `translate(-50%, -50%) rotate(-12deg) scale(${stampS})`,
            border: `22px solid ${C.oxblood}`,
            color: C.oxblood,
            padding: '0 60px',
            fontFamily: FONT.stamp,
            fontSize: 230,
            letterSpacing: 16,
            background: 'rgba(243,231,201,0.82)',
          }}
        >
          CLASSIFIED
        </div>
      )}
    </>
  );
};

const COVER: Page = {
  w: 3600,
  h: 2908,
  tab: 'FILE 003',
  panels: [{id: 'cover', x: 90, y: 640, w: 3420, h: 2178, src: img('b4-19'), focus: [0.55, 0.42], ink: 0.05, fx: [{kind: 'glow', at: [0.49, 0.8], r: 0.12, strength: 0.85}]}],
  extra: CoverText,
};

// ---------- page 1: London ----------

const PAGE1: Page = {
  w: 3600,
  h: 2908,
  tab: 'FILE 003',
  panels: [
    {
      id: 'alone',
      x: 90,
      y: 90,
      w: 2000,
      h: 1000,
      src: img('b4-10'),
      focus: [0.5, 0.45],
      ink: r(316.4),
      fx: [
        {kind: 'rain', box: [0, 0, 0.53, 0.85], n: 90, mask: 'kothon/comic/glass/b4-10.png'},
        {kind: 'glow', at: [0.955, 0.62], r: 0.07, strength: 0.7},
      ],
    },
    {id: 'street', x: 2134, y: 90, w: 1376, h: 1000, src: img('b4-14'), focus: [0.47, 0.5], ink: r(319.35), fx: [{kind: 'leaves', n: 12}]},
    {id: 'meet', x: 90, y: 1134, w: 1700, h: 860, src: img('b4-15'), focus: [0.5, 0.4], ink: r(325.1), fx: [{kind: 'leaves', n: 7}]},
    {
      id: 'coffee',
      x: 1834,
      y: 1134,
      w: 1676,
      h: 860,
      src: img('b4-16'),
      ink: r(334.1),
      fx: [
        {kind: 'steam', at: [0.44, 0.665]},
        {kind: 'steam', at: [0.575, 0.675]},
      ],
    },
    {id: 'river', x: 90, y: 2038, w: 1110, h: 780, src: img('b4-17'), focus: [0.55, 0.5], ink: r(334.9), fx: [{kind: 'leaves', n: 14}]},
    {
      id: 'cinema',
      x: 1244,
      y: 2038,
      w: 1110,
      h: 780,
      src: img('b4-18'),
      focus: [0.62, 0.45],
      ink: r(336.0),
      fx: [
        {kind: 'flicker', strength: 0.14},
        {kind: 'glow', at: [0.185, 0.04], r: 0.05, strength: 0.6},
      ],
    },
    {id: 'asks', x: 2398, y: 2038, w: 1112, h: 780, src: img('b4-19'), focus: [0.5, 0.4], ink: r(338.25), fx: [{kind: 'glow', at: [0.49, 0.8], r: 0.12, strength: 0.85}]},
  ],
  boxes: [
    {panel: 'alone', corner: 'tl', text: 'London. September 1986.', t: r(316.9)},
    {panel: 'asks', corner: 'tr', text: 'She never pushes.', t: r(345.0)},
  ],
  bubbles: [{panel: 'street', at: [0.26, 0.14], tail: [0.39, 0.26], text: 'Lovely day for it!', t: r(322.85), width: 500}],
  sfx: [{panel: 'coffee', at: [0.44, 0.6], text: 'CLINK', t: r(334.5), size: 90, rotate: -8}],
  cards: [
    {
      panel: 'meet',
      at: [0.12, 0.5],
      t: r(329.6),
      photo: {src: img('b4-15'), c: [0.4, 0.16], z: 4},
      lines: ['CINDY', 'American · tourist', 'Alone in London'],
      rotate: -5,
    },
  ],
};

// ---------- page 2: the others ----------

const DUO = r(362.0);
const PAGE2: Page = {
  w: 3600,
  h: 2908,
  tab: 'FILE 003',
  panels: [
    {id: 'taxi', x: 90, y: 90, w: 1900, h: 1300, src: img('b4-01'), focus: [0.55, 0.45], ink: r(349.5), duo: DUO, fx: [{kind: 'rain', box: [0, 0.12, 1, 0.4], n: 110, slant: 0.35, mask: 'kothon/comic/glass/b4-01.png'}]},
    {id: 'friendly', x: 2034, y: 90, w: 1476, h: 1300, src: img('b4-20'), focus: [0.48, 0.5], ink: r(353.85), duo: DUO + 0.15, fx: [{kind: 'glow', at: [0.57, 0.03], r: 0.12, strength: 0.6}]},
    {id: 'curious', x: 90, y: 1434, w: 1500, h: 1384, src: img('b4-21'), focus: [0.56, 0.5], ink: r(355.75), duo: DUO + 0.3},
    {
      id: 'notcindy',
      x: 1634,
      y: 1434,
      w: 800,
      h: 1384,
      src: img('b4-19'),
      focus: [0.58, 0.4],
      zoom: 1.2,
      ink: r(361.6),
      breakout: {src: 'kothon/comic/cut/b4-19.png', at: r(362.1), push: 0.2},
      fx: [{kind: 'glow', at: [0.49, 0.8], r: 0.12, strength: 0.9}],
    },
    {id: 'nothere', x: 2478, y: 1434, w: 1032, h: 1384, src: img('b4-22'), focus: [0.52, 0.5], ink: r(364.75), duo: DUO + 0.45, fx: [{kind: 'glow', at: [0.53, 0.07], r: 0.09, strength: 0.75}]},
  ],
  boxes: [
    {panel: 'taxi', corner: 'tl', text: "You're not naive.", t: r(349.85), redact: {word: 'naive', at: r(350.15)}},
    {panel: 'notcindy', corner: 'bl', text: 'Not Cindy.', t: r(362.35), width: 560},
  ],
  bubbles: [
    {panel: 'friendly', at: [0.2, 0.15], tail: [0.36, 0.2], text: 'Another round, friend? On me!', t: r(354.35), width: 520},
    {panel: 'nothere', at: [0.3, 0.09], tail: [0.4, 0.17], text: 'Not here.', t: r(366.95), width: 400},
  ],
};

const KEYS: CamKey[] = [
  {t: 0, page: 0, to: 'page'},
  {t: 3.15, page: 1, to: 'page'},
  {t: r(316.5), page: 1, to: 'alone', move: 0.9},
  {t: r(319.55), page: 1, to: 'street'},
  {t: r(325.3), page: 1, to: 'meet'},
  {t: r(334.3), page: 1, to: 'coffee', move: 0.55},
  {t: r(335.1), page: 1, to: 'river', move: 0.55},
  {t: r(336.2), page: 1, to: 'cinema', move: 0.5},
  {t: r(338.45), page: 1, to: 'asks', move: 0.55},
  {t: r(346.15), page: 1, to: 'page', move: 1.1},
  {t: r(349.0), page: 2, to: 'page'},
  {t: r(349.6), page: 2, to: 'taxi', move: 0.8},
  {t: r(354.05), page: 2, to: 'friendly'},
  {t: r(355.95), page: 2, to: 'curious', move: 0.6},
  {t: r(361.8), page: 2, to: 'notcindy', move: 0.6},
  {t: r(364.95), page: 2, to: 'nothere'},
  {t: r(368.2), page: 2, to: 'page', move: 1.2},
];

export const COMIC_SHOWCASE_FRAMES = Math.round((T_END - T0 + PRE) * 30);

export const ComicShowcase: React.FC = () => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [COMIC_SHOWCASE_FRAMES - 20, COMIC_SHOWCASE_FRAMES - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeIn = interpolate(f, [0, 6], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <FilmLayer>
      <ComicBoard pages={[COVER, PAGE1, PAGE2]} keys={KEYS} />
      <AbsoluteFill style={{background: 'black', opacity: Math.max(fade, fadeIn)}} />
      <Audio src={staticFile('kothon/comic/showcase-mix.wav')} />
    </FilmLayer>
  );
};
