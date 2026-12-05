/**
 * Kothon Files thumbnails (1280×720): the series template. Manila case file, "FILE 00N" tab, one big face in a clipped
 * photo, 2–4 huge words, one red stamp. Built from the episode's own images; three variants for YouTube's test.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT, Paper, hardShadow} from './look';

export type ThumbProps = {
  file: string;
  img: string;
  /** crop: focus point in the source image and zoom */
  focus: [number, number];
  zoom: number;
  words: string[];
  /** index of the word drawn in oxblood */
  hot?: number;
  stamp: string;
};

const Clip: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={60} height={150} style={{position: 'absolute', left: x, top: y}} viewBox="0 0 60 150">
    <path d="M18 140 V24 a12 12 0 0 1 24 0 V120 a8 8 0 0 1 -16 0 V40" fill="none" stroke="rgba(2,2,22,0.5)" strokeWidth={8} transform="translate(5,6)" />
    <path d="M18 140 V24 a12 12 0 0 1 24 0 V120 a8 8 0 0 1 -16 0 V40" fill="none" stroke="#c9c2b2" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

export const Thumb: React.FC<ThumbProps> = ({file, img, focus, zoom, words, hot = -1, stamp}) => {
  const PW = 640;
  const PH = 600;
  const size = words.length <= 2 ? 150 : words.length === 3 ? 124 : 104;
  return (
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      {/* the open folder */}
      <div style={{position: 'absolute', left: -40, top: 40, width: 1400, height: 760, background: C.camel, transform: 'rotate(-2deg)', boxShadow: hardShadow(0, -18, 'rgba(2,2,22,0.6)')}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 640, height: '100%', background: C.camelDark}} />
        <Paper opacity={0.45} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 6, width: 300, height: 74, background: C.camelDark, borderRadius: '16px 16px 0 0', transform: 'rotate(-2deg)'}}>
        <div style={{position: 'absolute', left: 36, top: 12, fontFamily: FONT.type, fontSize: 44, color: C.darkBrown}}>{file}</div>
      </div>
      {/* the photo */}
      <div style={{position: 'absolute', left: 600, top: 70, width: PW + 36, height: PH + 36, background: C.cream, transform: 'rotate(3deg)', boxShadow: hardShadow(22, 26)}}>
        <div style={{position: 'absolute', left: 18, top: 18, width: PW, height: PH, overflow: 'hidden', background: C.ink}}>
          <Img
            src={staticFile(img)}
            style={{
              position: 'absolute',
              height: PH * zoom,
              left: PW / 2 - focus[0] * PH * zoom * (2752 / 1536),
              top: PH / 2 - focus[1] * PH * zoom,
            }}
          />
        </div>
        <Paper opacity={0.35} />
        <Clip x={560} y={-58} />
      </div>
      {/* the words */}
      <div style={{position: 'absolute', left: 44, top: 120, width: 640, display: 'flex', flexDirection: 'column', gap: 6}}>
        {words.map((w, i) => (
          <div key={i} style={{alignSelf: 'flex-start', background: i === hot ? C.oxblood : C.ink, padding: '4px 22px 0', boxShadow: hardShadow(10, 12, 'rgba(2,2,22,0.55)'), transform: `rotate(${i % 2 ? 1 : -1.5}deg)`}}>
            <div style={{fontFamily: FONT.stamp, fontSize: size, lineHeight: 1.02, color: C.cream, letterSpacing: 1}}>{w}</div>
          </div>
        ))}
      </div>
      {/* the stamp */}
      <div
        style={{
          position: 'absolute',
          left: 640,
          top: 640,
          whiteSpace: 'nowrap',
          transform: 'translate(-50%, -50%) rotate(-10deg)',
          color: C.oxblood,
          border: `9px solid ${C.oxblood}`,
          padding: '0 18px',
          fontFamily: FONT.stamp,
          fontSize: 78,
          letterSpacing: 5,
          lineHeight: 1.08,
          background: 'rgba(243,231,201,0.82)',
          WebkitMaskImage: `url(${staticFile('kothon/tex/stamp-mask.png')})`,
          WebkitMaskSize: '100% 100%',
        }}
      >
        <div style={{border: `4px solid ${C.oxblood}`, padding: '0 14px'}}>{stamp}</div>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 50%, rgba(4,5,10,0) 62%, rgba(4,5,10,0.4) 100%)'}} />
    </AbsoluteFill>
  );
};

export const THUMBS: Record<string, ThumbProps> = {
  'KTH-Thumb-01a': {file: 'FILE 001', img: 'kothon/ep01/b1-05.jpg', focus: [0.6, 0.42], zoom: 1.45, words: ['MOSSAD', 'WANTS', 'YOU'], hot: 0, stamp: 'RECRUITED'},
  'KTH-Thumb-01b': {file: 'FILE 001', img: 'kothon/ep01/b1-02.jpg', focus: [0.5, 0.5], zoom: 1.0, words: ['HE KNOWS', 'EVERYTHING'], hot: 1, stamp: 'TOP SECRET'},
  'KTH-Thumb-01c': {file: 'FILE 001', img: 'kothon/ep01/b2-12.jpg', focus: [0.56, 0.42], zoom: 1.35, words: ['TELL', 'NO ONE'], hot: 1, stamp: 'CLASSIFIED'},
};
