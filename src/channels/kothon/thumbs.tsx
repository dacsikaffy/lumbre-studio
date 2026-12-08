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

/**
 * Full-bleed template (Dec 2026, from the user's Flow thumbnail art): one big face filling the right side of the frame,
 * 2–3 huge words on the empty side, FILE tab, one stamp. Art: public/kothon/thumbs/<ep>-th<n>.jpg (2752×1536, the
 * character on a plain background with the left half empty).
 */
export type ThumbV2Props = {
  file: string;
  img: string;
  /** image point to centre (0–1) and zoom (1 = cover) */
  focus: [number, number];
  zoom: number;
  /** one line each; the hot line gets an oxblood block */
  lines: string[];
  hot?: number;
  /** text colour on the plain background */
  ink?: string;
  /** small rubber stamp under the words (FILE 001 v1 thumbs); left out from the v2 set, unreadable at feed size */
  stamp?: string;
  /** FILE tab font size (40 in v1; 54 reads at feed size) */
  tab?: number;
  /** text area: top and bottom insets in px */
  area?: [number, number];
  /** width of the text column */
  col?: number;
  /** a bright paper panel behind the words (colour), full height, so the thumbnail isn't dark in a dark-mode feed */
  panel?: string;
  /** image brightness/contrast lift, e.g. [1.3, 0.92] */
  lift?: [number, number];
  /** extra left-side wash so the words read (colour of the plain background) */
  wash?: string;
  /** block colour behind the hot line (default oxblood; ink when the background is oxblood) */
  hotBg?: string;
};

export const ThumbV2: React.FC<ThumbV2Props> = ({file, img, focus, zoom, lines, hot = -1, ink = C.cream, stamp, tab = 40, area = [60, 150], col = 600, wash, hotBg = C.oxblood, panel, lift}) => {
  const h = 720 * zoom;
  const w = h * (2752 / 1536);
  const left = Math.min(0, Math.max(1280 - w, 640 - focus[0] * w));
  const top = Math.min(0, Math.max(720 - h, 360 - focus[1] * h));
  // Anton caps run ~0.5 em per character: size each line to fill the column, capped so short words don't explode
  const sizeOf = (t: string) => Math.min(200, (col - (t.length > 0 ? 40 : 0)) / (t.length * 0.5));
  return (
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      <Img src={staticFile(img)} style={{position: 'absolute', left, top, width: w, height: h, filter: lift ? `brightness(${lift[0]}) contrast(${lift[1]})` : undefined}} />
      {panel ? (
        <div style={{position: 'absolute', left: -20, top: -20, bottom: -20, width: col + 100, background: panel, transform: 'rotate(1.2deg)', transformOrigin: 'top left', boxShadow: hardShadow(14, 0, 'rgba(2,2,22,0.55)')}}>
          <AbsoluteFill style={{backgroundImage: `url(${staticFile('kothon/tex/paper.png')})`, backgroundSize: 'cover', mixBlendMode: 'multiply', opacity: 0.14}} />
        </div>
      ) : null}
      {wash ? <AbsoluteFill style={{background: `linear-gradient(90deg, ${wash} 0%, ${wash} 38%, transparent 56%)`}} /> : null}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('kothon/tex/grain.png')})`,
          backgroundSize: '700px 700px',
          mixBlendMode: 'overlay',
          opacity: 0.22,
        }}
      />
      {/* FILE tab: the series mark, top-left */}
      <div style={{position: 'absolute', left: 34, top: -14, padding: '22px 26px 8px', background: C.camel, borderRadius: '0 0 12px 12px', boxShadow: hardShadow(8, 8, 'rgba(2,2,22,0.6)'), transform: 'rotate(-2deg)'}}>
        <div style={{fontFamily: FONT.type, fontSize: tab, color: C.darkBrown, lineHeight: 1}}>{file}</div>
      </div>
      {/* the words */}
      <div style={{position: 'absolute', left: 40, top: area[0], bottom: area[1], width: col, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 4, paddingTop: 10}}>
        {lines.map((t, i) => (
          <div
            key={i}
            style={{
              background: i === hot ? hotBg : 'transparent',
              padding: i === hot ? '6px 20px 0' : '0 4px',
              boxShadow: i === hot ? hardShadow(10, 12, 'rgba(2,2,22,0.6)') : undefined,
              transform: `rotate(${i === hot ? -2 : 0}deg)`,
              marginLeft: i === hot ? -8 : 0,
            }}
          >
            <div
              style={{
                fontFamily: FONT.stamp,
                fontSize: sizeOf(t) * (i === hot ? 0.93 : 1),
                lineHeight: 1.0,
                color: i === hot ? C.cream : ink,
                letterSpacing: 1,
                whiteSpace: 'nowrap',
                textShadow: i === hot ? undefined : hardShadow(6, 7, ink === C.cream ? 'rgba(2,2,22,0.75)' : 'rgba(2,2,22,0.18)'),
              }}
            >
              {t}
            </div>
          </div>
        ))}
      </div>
      {/* the stamp, low on the text side, clear of the face */}
      {stamp ? <div
        style={{
          position: 'absolute',
          left: 40 + col * 0.52,
          top: 640,
          whiteSpace: 'nowrap',
          transform: 'translate(-50%, -50%) rotate(-8deg)',
          color: C.oxblood,
          border: `7px solid ${C.oxblood}`,
          padding: '0 14px',
          fontFamily: FONT.stamp,
          fontSize: 54,
          letterSpacing: 4,
          lineHeight: 1.08,
          background: 'rgba(243,231,201,0.9)',
          WebkitMaskImage: `url(${staticFile('kothon/tex/stamp-mask.png')})`,
          WebkitMaskSize: '100% 100%',
        }}
      >
        <div style={{border: `3px solid ${C.oxblood}`, padding: '0 12px'}}>{stamp}</div>
      </div> : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 80% at 55% 45%, rgba(4,5,10,0) 60%, rgba(4,5,10,0.45) 100%)'}} />
    </AbsoluteFill>
  );
};

export const THUMBS_V2: Record<string, ThumbV2Props> = {
  'KTH-Thumb-01-1': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th1.jpg', focus: [0.62, 0.45], zoom: 1.08, lines: ['MOSSAD', 'WANTS', 'YOU'], hot: 2, stamp: 'RECRUITED', col: 520},
  'KTH-Thumb-01-2': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th2.jpg', focus: [0.6, 0.45], zoom: 1.05, lines: ['HE KNOWS', 'EVERYTHING'], hot: 1, stamp: 'TOP SECRET', col: 600},
  'KTH-Thumb-01-3': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th3.jpg', focus: [0.587, 0.38], zoom: 1.5, lines: ['TRUST', 'NO ONE'], hot: 1, hotBg: C.ink, stamp: 'CLASSIFIED', col: 410},
  // v2 set (after the critique): one situation, 2-3 words, no small stamp, bigger tab
  'KTH-Thumb-01-5a': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th5a-p.jpg', focus: [0.5, 0.5], zoom: 1, lines: ['WE KNOW', 'EVERYTHING'], hot: 1, col: 470, tab: 54, area: [80, 400]},
  'KTH-Thumb-01-5b': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th5b-p.jpg', focus: [0.5, 0.5], zoom: 1, lines: ['WE KNOW', 'EVERYTHING'], hot: 1, col: 560, tab: 54, area: [80, 360]},
  'KTH-Thumb-01-6a': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th6a.jpg', focus: [0.5, 0.5], zoom: 1, lines: ['MOSSAD', 'WANTS', 'YOU'], hot: 2, col: 430, tab: 54, area: [80, 60]},
  'KTH-Thumb-01-6b': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th6b.jpg', focus: [0.5, 0.5], zoom: 1, lines: ['MOSSAD', 'WANTS', 'YOU'], hot: 2, col: 470, tab: 54, area: [80, 60]},
  'KTH-Thumb-01-7a': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th7a.jpg', focus: [0.5, 0.5], zoom: 1, lines: ['BECOME', 'HIM'], hot: 1, col: 600, tab: 54, area: [80, 60]},
  'KTH-Thumb-01-7b': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th7b.jpg', focus: [0.5, 0.5], zoom: 1, lines: ['BECOME', 'HIM'], hot: 1, col: 600, tab: 54, area: [80, 60]},
  // bright versions: a paper case-file panel carries the words, image lifted (dark-mode feed test)
  'KTH-Thumb-01-5p': {file: 'MOSSAD · FILE 001', img: 'kothon/thumbs/ep01-th5b-p.jpg', focus: [0.6, 0.5], zoom: 1, lines: ['WE KNOW', 'EVERYTHING'], hot: 1, col: 470, tab: 46, area: [90, 60], ink: C.ink, panel: C.cream, lift: [1.35, 0.95]},
  'KTH-Thumb-01-6p': {file: 'MOSSAD · FILE 001', img: 'kothon/thumbs/ep01-th6b.jpg', focus: [0.6, 0.5], zoom: 1.05, lines: ['MOSSAD', 'WANTS', 'YOU'], hot: 2, col: 400, tab: 46, area: [90, 60], ink: C.ink, panel: C.cream, lift: [1.3, 0.95]},
  'KTH-Thumb-01-7p': {file: 'MOSSAD · FILE 001', img: 'kothon/thumbs/ep01-th7a.jpg', focus: [0.62, 0.5], zoom: 1.05, lines: ['BECOME', 'HIM'], hot: 1, col: 400, tab: 46, area: [90, 60], ink: C.ink, panel: C.cream, lift: [1.45, 0.95]},
  'KTH-Thumb-01-4': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th4.jpg', focus: [0.62, 0.45], zoom: 1.05, lines: ['BECOME', 'SOMEONE', 'ELSE'], hot: 1, ink: C.ink, stamp: 'NEW IDENTITY', col: 560},
};

/**
 * Bright template (FILE 001, after the feed test: the proven Mossad thumbnails average lightness ~60, our dark ones
 * 22–39 and sank into YouTube's dark feed). Daylight comic art from Flow with empty sky; MOSSAD huge in black Anton
 * on the sky, the hook in one oxblood block under it, the FILE tab top-left.
 */
export type ThumbV3Props = {
  file: string;
  img: string;
  focus: [number, number];
  zoom: number;
  head: string;
  /** hook lines inside the oxblood block */
  sub: string[];
  /** text box in thumbnail px: left, top, width */
  box: [number, number, number];
  headMax?: number;
  subMax?: number;
  /** optional red arrow in thumbnail px: from x,y to x,y, bend (px, + bends left of travel) */
  arrow?: [number, number, number, number, number];
};

/** Hand-drawn style red arrow with an ink outline (the proven "look here" device in the niche). */
const ThumbArrow: React.FC<{a: [number, number, number, number, number]}> = ({a}) => {
  const [x1, y1, x2, y2, bend] = a;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const cx = mx + nx * bend, cy = my + ny * bend;
  // stop the shaft short of the tip so the head covers it
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const hl = 58, hw = 34;
  const bx = x2 - Math.cos(ang) * hl * 0.8, by = y2 - Math.sin(ang) * hl * 0.8;
  const p1 = [x2 - Math.cos(ang) * hl - Math.sin(ang) * hw, y2 - Math.sin(ang) * hl + Math.cos(ang) * hw];
  const p2 = [x2 - Math.cos(ang) * hl + Math.sin(ang) * hw, y2 - Math.sin(ang) * hl - Math.cos(ang) * hw];
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${bx} ${by}`;
  const head = `${x2},${y2} ${p1.join(',')} ${p2.join(',')}`;
  return (
    <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0}}>
      <g style={{filter: 'drop-shadow(6px 7px 0 rgba(2,2,22,0.35))'}}>
        <path d={d} stroke={C.ink} strokeWidth={30} fill="none" strokeLinecap="round" />
        <polygon points={head} fill={C.ink} stroke={C.ink} strokeWidth={14} strokeLinejoin="round" />
        <path d={d} stroke="#d4231c" strokeWidth={18} fill="none" strokeLinecap="round" />
        <polygon points={head} fill="#d4231c" />
      </g>
    </svg>
  );
};

export const ThumbV3: React.FC<ThumbV3Props> = ({file, img, focus, zoom, head, sub, box, headMax = 230, subMax = 130, arrow}) => {
  const h = 720 * zoom;
  const w = h * (2752 / 1536);
  const left = Math.min(0, Math.max(1280 - w, 640 - focus[0] * w));
  const top = Math.min(0, Math.max(720 - h, 360 - focus[1] * h));
  const [bx, by, bw] = box;
  // Anton caps run ~0.48 em per character
  const headSize = Math.min(headMax, bw / (head.length * 0.48));
  const longest = Math.max(...sub.map((t) => t.length));
  const subSize = Math.min(subMax, (bw - 40) / (longest * 0.48));
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <Img src={staticFile(img)} style={{position: 'absolute', left, top, width: w, height: h}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('kothon/tex/grain.png')})`, backgroundSize: '700px 700px', mixBlendMode: 'overlay', opacity: 0.12}} />
      <div style={{position: 'absolute', left: 34, top: -14, padding: '22px 24px 8px', background: C.camel, borderRadius: '0 0 12px 12px', boxShadow: hardShadow(6, 6, 'rgba(2,2,22,0.35)'), transform: 'rotate(-2deg)'}}>
        <div style={{fontFamily: FONT.type, fontSize: 40, color: C.darkBrown, lineHeight: 1}}>{file}</div>
      </div>
      <div style={{position: 'absolute', left: bx, top: by, width: bw, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        <div style={{fontFamily: FONT.stamp, fontSize: headSize, lineHeight: 0.98, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap', textShadow: hardShadow(5, 6, 'rgba(243,231,201,0.9)')}}>{head}</div>
        <div style={{marginTop: 10, marginLeft: -6, background: C.oxblood, padding: '8px 20px 2px', transform: 'rotate(-2deg)', boxShadow: hardShadow(8, 10, 'rgba(2,2,22,0.45)')}}>
          {sub.map((t, i) => (
            <div key={i} style={{fontFamily: FONT.stamp, fontSize: subSize, lineHeight: 1.02, color: C.cream, letterSpacing: 1, whiteSpace: 'nowrap'}}>{t}</div>
          ))}
        </div>
      </div>
      {arrow ? <ThumbArrow a={arrow} /> : null}
    </AbsoluteFill>
  );
};

export const THUMBS_V3: Record<string, ThumbV3Props> = {
  'KTH-Thumb-01-8a': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th8a.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ['KNOWS', 'EVERYTHING'], box: [40, 62, 540]},
  'KTH-Thumb-01-8b': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th8b.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ['KNOWS', 'EVERYTHING'], box: [40, 62, 520]},
  'KTH-Thumb-01-9': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th9.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ['WANTS YOU'], box: [40, 62, 500]},
  'KTH-Thumb-01-11a': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th11a.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ['1964'], box: [40, 62, 640]},
  'KTH-Thumb-01-11b': {file: 'FILE 001', img: 'kothon/thumbs/ep01-th11b.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ['1964'], box: [40, 62, 640]},
  // FILE 002 · Operation Diamond (th1 has a drawn panel border: zoom 1.13 crops it off)
  'KTH-Thumb-02-1': {file: 'FILE 002 · 1966', img: 'kothon/thumbs/ep02-th1.jpg', focus: [0.5, 0.5], zoom: 1.13, head: 'MOSSAD', sub: ['STEAL', 'HIS JET'], box: [40, 70, 430], arrow: [330, 520, 470, 430, 50]},
  'KTH-Thumb-02-1b': {file: 'FILE 002 · 1966', img: 'kothon/thumbs/ep02-th1.jpg', focus: [0.5, 0.5], zoom: 1.13, head: 'MOSSAD', sub: ['STEAL', 'HIS JET'], box: [40, 70, 430]},
  'KTH-Thumb-02-2': {file: 'FILE 002 · 1966', img: 'kothon/thumbs/ep02-th2.jpg', focus: [0.62, 0.5], zoom: 1.08, head: 'MOSSAD', sub: ['SHE', 'RECRUITED', 'HIM'], box: [40, 70, 390]},
  'KTH-Thumb-02-3': {file: 'FILE 002 · 1966', img: 'kothon/thumbs/ep02-th3.jpg', focus: [0.55, 0.55], zoom: 1.05, head: 'MOSSAD', sub: ['TURN', 'WEST'], box: [40, 70, 420]},
  // FILE 003 · The Honeypot (Vanunu, 1986): th3a = Trafalgar Square close-up, th3b = street, over the shoulder
  'KTH-Thumb-03-3a': {file: 'FILE 003 · 1986', img: 'kothon/thumbs/ep03-th3a.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ["SHE'S", 'THE TRAP'], box: [40, 80, 470]},
  'KTH-Thumb-03-3a-arrow': {file: 'FILE 003 · 1986', img: 'kothon/thumbs/ep03-th3a.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ["SHE'S", 'THE TRAP'], box: [40, 80, 470], arrow: [470, 560, 700, 470, -60]},
  'KTH-Thumb-03-3b': {file: 'FILE 003 · 1986', img: 'kothon/thumbs/ep03-th3b.jpg', focus: [0.5, 0.5], zoom: 1, head: 'MOSSAD', sub: ["SHE'S", 'THE TRAP'], box: [40, 80, 500]},
};

/**
 * List template (FILE 004 on, the user's pick from the "Every … Explained" winners, 8 Dec 2026): the title across the
 * top in black Anton, numbered portrait cards in a grid, a red stamp on each solved card, and the last card in oxblood
 * with a black silhouette and a big "?" (the open loop). Portraits are Flow busts on a plain background, cover-cropped
 * around `focus`; a card without `img` draws a placeholder silhouette.
 */
export type GridCard = {img?: string; focus?: [number, number]; zoom?: number; stamp?: string; mystery?: boolean};
export type ThumbGridProps = {title: string; cards: GridCard[]; cols?: number; file?: string};

const Bust: React.FC<{color: string}> = ({color}) => (
  <svg viewBox="0 0 200 160" style={{position: 'absolute', left: '50%', bottom: 0, height: '92%', transform: 'translateX(-50%)'}}>
    {/* peaked cap, head, collar and shoulders */}
    <path d="M62 52 Q100 22 138 52 L146 60 Q100 52 54 60 Z" fill={color} />
    <ellipse cx="100" cy="78" rx="30" ry="34" fill={color} />
    <path d="M18 160 Q22 118 64 108 L84 104 Q100 122 116 104 L136 108 Q178 118 182 160 Z" fill={color} />
  </svg>
);

export const ThumbGrid: React.FC<ThumbGridProps> = ({title, cards, cols = 3, file}) => {
  const PAD = 22, GAP = 14, TOP = 138;
  const rows = Math.ceil(cards.length / cols);
  const cw = (1280 - PAD * 2 - GAP * (cols - 1)) / cols;
  const ch = (720 - TOP - PAD - GAP * (rows - 1)) / rows;
  const titleSize = Math.min(132, (1280 - PAD * 2) / (title.length * 0.47));
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <Paper opacity={0.3} />
      <div style={{position: 'absolute', left: 0, width: 1280, top: 6, textAlign: 'center', fontFamily: FONT.stamp, fontSize: titleSize, lineHeight: 1, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap'}}>{title}</div>
      {cards.map((c, i) => {
        const x = PAD + (i % cols) * (cw + GAP);
        const y = TOP + Math.floor(i / cols) * (ch + GAP);
        const z = c.zoom ?? 1;
        const [fx, fy] = c.focus ?? [0.5, 0.42];
        // cover-fit a 16:9 bust into the card, then zoom around the focus point
        const ih = Math.max(ch, cw * (1536 / 2752)) * z;
        const iw = ih * (2752 / 1536);
        const il = Math.min(0, Math.max(cw - iw, cw / 2 - fx * iw));
        const it = Math.min(0, Math.max(ch - ih, ch / 2 - fy * ih));
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: cw, height: ch, borderRadius: 14, overflow: 'hidden', background: c.mystery ? C.oxblood : '#ece0c2', border: `4px solid ${c.mystery ? '#d4231c' : C.ink}`, boxShadow: c.mystery ? '0 0 0 4px #d4231c, 0 0 26px rgba(212,35,28,0.8)' : hardShadow(5, 6, 'rgba(2,2,22,0.3)')}}>
            {c.img && !c.mystery ? <Img src={staticFile(c.img)} style={{position: 'absolute', left: il, top: it, width: iw, height: ih}} /> : null}
            {c.img && c.mystery ? (
              // a cut-out (transparent PNG) drawn as a solid black silhouette, a little left of centre to leave room for the "?"
              <Img src={staticFile(c.img)} style={{position: 'absolute', left: cw * 0.4, top: ch * 0.06, height: ch * 1.12, transform: 'translateX(-50%)', filter: 'brightness(0)'}} />
            ) : null}
            {!c.img ? <Bust color={c.mystery ? C.ink : '#b8ab8c'} /> : null}
            <div style={{position: 'absolute', left: 12, top: 4, fontFamily: FONT.stamp, fontSize: 52, lineHeight: 1.05, color: c.mystery ? C.cream : C.ink, textShadow: c.mystery ? undefined : hardShadow(3, 3, 'rgba(243,231,201,0.95)')}}>{i + 1}</div>
            {c.mystery ? (
              <div style={{position: 'absolute', right: 26, top: -6, fontFamily: FONT.stamp, fontSize: 190, lineHeight: 1, color: C.cream, textShadow: hardShadow(6, 7, 'rgba(2,2,22,0.6)')}}>?</div>
            ) : null}
            {c.stamp ? (
              <div style={{position: 'absolute', left: '50%', bottom: 8, transform: 'translateX(-50%) rotate(-6deg)', border: '6px solid #c8231b', borderRadius: 8, padding: '0 14px', background: 'rgba(243,231,201,0.82)', fontFamily: FONT.stamp, fontSize: Math.min(56, (cw - 70) / (c.stamp.length * 0.5)), lineHeight: 1.12, color: '#c8231b', letterSpacing: 2, whiteSpace: 'nowrap'}}>{c.stamp}</div>
            ) : null}
          </div>
        );
      })}
      {file ? (
        <div style={{position: 'absolute', left: PAD, top: TOP - 6, transform: 'translateY(-100%)', fontFamily: FONT.type, fontSize: 26, color: C.darkBrown}}>{file}</div>
      ) : null}
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('kothon/tex/grain.png')})`, backgroundSize: '700px 700px', mixBlendMode: 'overlay', opacity: 0.1}} />
    </AbsoluteFill>
  );
};

const EP04_CARDS = (dir: string | null): GridCard[] => [
  {img: dir ? `${dir}/ep04-p1.jpg` : undefined, stamp: 'CAPTURED'},
  {img: dir ? `${dir}/ep04-p2.jpg` : undefined, stamp: 'KILLED'},
  {img: dir ? `${dir}/ep04-p3.jpg` : undefined, stamp: 'NEVER FOUND'},
  {img: dir ? `${dir}/ep04-p4.jpg` : undefined, stamp: 'SURVIVED'},
  {img: dir ? `${dir}/ep04-p5.jpg` : undefined, stamp: 'RECRUITED'},
  {img: dir ? 'kothon/comic/cut/ep04-p6.png' : undefined, mystery: true},
];

export const THUMBS_GRID: Record<string, ThumbGridProps> = {
  // layout preview with placeholder busts, until the Flow portraits (batch 1, ep04-p1…p5) arrive
  'KTH-Thumb-04-grid-mock': {title: '6 NAZIS THE MOSSAD HUNTED', cards: EP04_CARDS(null)},
  'KTH-Thumb-04-grid': {title: '6 NAZIS THE MOSSAD HUNTED', cards: EP04_CARDS('kothon/thumbs').map((c) => (c.mystery ? c : {...c, focus: [0.5, 0.5] as [number, number], zoom: 1.4}))},
};

/**
 * Lineup template (the "DELTA FORCE · DEVGRU · NAVY SEALs" winners, the user's pick 8 Dec 2026): three figures side by
 * side on white, a black Anton label over each head. One Flow image with an empty white band across the top; labels
 * are drawn here, centred on `at` (x fractions), all at the size of the longest one. Without `img`, placeholder busts.
 */
export type ThumbLineupProps = {
  img?: string;
  labels: string[];
  at?: number[];
  top?: number;
  maxSize?: number;
  /** image placement: scale of the 1280-wide fit and its top offset in px (to open a band for the names); bg fills the rest */
  scale?: number;
  shift?: number;
  bg?: string;
};

export const ThumbLineup: React.FC<ThumbLineupProps> = ({img, labels, at = [0.17, 0.5, 0.83], top = 4, maxSize = 84, scale = 1, shift = 0, bg = '#ffffff'}) => {
  const colW = 1280 / labels.length - 24;
  const longest = Math.max(...labels.map((l) => l.length));
  const size = Math.min(maxSize, colW / (longest * 0.47));
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {img ? (
        <Img src={staticFile(img)} style={{position: 'absolute', left: 640 - 640 * scale, top: shift, width: 1280 * scale, height: 720 * scale}} />
      ) : (
        at.map((x, i) => (
          <div key={i} style={{position: 'absolute', left: x * 1280 - 230, top: 130, width: 460, height: 590}}>
            <Bust color={i === 1 ? '#6d6a63' : '#a9a59b'} />
          </div>
        ))
      )}
      {labels.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: at[i] * 1280 - colW / 2, width: colW, top, textAlign: 'center', fontFamily: FONT.stamp, fontSize: size, lineHeight: 1.05, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap', WebkitTextStroke: '0px', textShadow: '0 0 6px #fff, 0 0 3px #fff'}}>{l}</div>
      ))}
    </AbsoluteFill>
  );
};

export const THUMBS_LINEUP: Record<string, ThumbLineupProps> = {
  // FILE 004: Cukurs "the Butcher of Riga", Mengele "the Angel of Death", Skorzeny "Scarface"
  'KTH-Thumb-04-lineup-mock': {labels: ['THE BUTCHER', 'ANGEL OF DEATH', 'SCARFACE']},
  'KTH-Thumb-04-lineup': {img: 'kothon/thumbs/ep04-lineup.jpg', labels: ['THE BUTCHER', 'ANGEL OF DEATH', 'SCARFACE'], at: [0.17, 0.5, 0.8], scale: 1.02, shift: 46, bg: '#f7f1d7'},
  // re-roll with the scary faces (the user, 8 Dec 2026); heads reach the top, so the image moves down to open the name band
  'KTH-Thumb-04-lineup2': {img: 'kothon/thumbs/ep04-lineup2.jpg', labels: ['THE BUTCHER', 'ANGEL OF DEATH', 'SCARFACE'], at: [0.175, 0.5, 0.8], scale: 1, shift: 74, bg: '#ffffff'},
};
