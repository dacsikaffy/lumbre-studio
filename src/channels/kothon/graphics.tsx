/**
 * Kothon Files: "Files" graphics drawn in code (dossier, newspaper insert, file title), in the Flow images' language:
 * flat palette fills, no outlines, one lamp, hard flat shadows, paper texture. Each takes local frames from its Sequence.
 */
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, Paper, Stamp, Typed, hardShadow, shake} from './look';

/** Top-down table under a hanging lamp, matching B1-04: black wood with brown streaks, a hard-edged cream pool of light. */
export const LampTable: React.FC<{pool?: {x: number; y: number; r: number}; children?: React.ReactNode}> = ({pool = {x: 960, y: 540, r: 620}, children}) => (
  <AbsoluteFill style={{background: C.black}}>
    {[
      [-60, 110, 900, 10],
      [1080, 150, 980, 16],
      [-120, 300, 760, 22],
      [1240, 420, 820, 9],
      [-40, 640, 680, 14],
      [1180, 700, 900, 20],
      [-100, 900, 1000, 12],
      [1020, 980, 1000, 9],
    ].map(([x, y, w, h]) => (
      <div key={`${x}-${y}`} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: '50% / 50%', background: C.darkBrown, opacity: 0.7}} />
    ))}
    <div
      style={{
        position: 'absolute',
        left: pool.x - pool.r,
        top: pool.y - pool.r,
        width: pool.r * 2,
        height: pool.r * 2,
        borderRadius: '50%',
        background: C.lampCream,
        overflow: 'hidden',
      }}
    >
      <Paper opacity={0.35} />
    </div>
    {children}
  </AbsoluteFill>
);

const ease = Easing.bezier(0.33, 0, 0.3, 1);

/** The open candidate folder: your photo clipped left, typed assessment right, the name redacted, RECRUITED stamped. */
export type DossierProps = {
  stampAt?: number;
  /** frames to shift the typing by; a big negative number shows the sheet already typed */
  delay?: number;
  stamp?: string;
  header?: string;
  lines?: [string, string][];
  card?: [string, string];
  /** frame at which an oxblood ring is drawn around the index card's second line ("SPOTTED BY: D.") */
  circleAt?: number;
  redactName?: boolean;
  /** camera path: start and end [x, y, scale] */
  cam?: [[number, number, number], [number, number, number]];
  /** clipped photo (public path) and folder tab */
  photo?: string;
  file?: string;
};

const DOSSIER_LINES: [string, string][] = [
  ['NAME', ''],
  ['BORN', 'LYON, FRANCE, 1939'],
  ['TO ISRAEL', '1948 (AGE 9)'],
  ['LANGUAGES', 'FRENCH, GERMAN, ARABIC'],
  ['OCCUPATION', 'TRANSLATOR, PORT OF HAIFA'],
  ['BLOOD TYPE', 'A NEG.'],
  ['OBSERVED', '11 MONTHS'],
];

export const Dossier: React.FC<DossierProps> = ({
  stampAt = 78,
  delay = 0,
  stamp = 'RECRUITED',
  header = 'CANDIDATE ASSESSMENT',
  lines = DOSSIER_LINES,
  card = ['SUBJECT 14', 'SPOTTED BY: D.\nAPPROVED: E.'],
  circleAt,
  redactName = true,
  cam = [[720, 500, 1.24], [1020, 540, 1.08]],
  photo = 'kothon/parts/you-portrait.jpg',
  file = 'FILE 001',
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: ease, extrapolateRight: 'clamp'});
  // camera: starts close on the photo, drifts right across the typed page
  const cs = interpolate(t, [0, 1], [cam[0][2], cam[1][2]]);
  const cx = interpolate(t, [0, 1], [cam[0][0], cam[1][0]]);
  const cy = interpolate(t, [0, 1], [cam[0][1], cam[1][1]]);
  const sh = shake(frame, stampAt, 8, 9);
  const lineStart = (i: number) => delay + 6 + i * 9;
  const redact = redactName
    ? interpolate(frame, [lineStart(0) + 6, lineStart(0) + 13], [0, 1], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 0;
  const ring = circleAt === undefined ? 0 : interpolate(frame, [circleAt, circleAt + 10], [0, 1], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: `${cx}px ${cy}px`, transform: `translate(${960 - cx + sh.x}px, ${540 - cy + sh.y}px) scale(${cs})`}}>
        <LampTable pool={{x: 1000, y: 560, r: 700}}>
          {/* folder, open */}
          <div style={{position: 'absolute', left: 330, top: 150, width: 1260, height: 780, transform: 'rotate(-3deg)'}}>
            <div style={{position: 'absolute', left: 60, top: -50, width: 280, height: 60, background: C.camelDark, borderRadius: '14px 14px 0 0'}}>
              <div style={{position: 'absolute', left: 34, top: 12, fontFamily: FONT.type, fontSize: 30, color: C.brown}}>{file}</div>
            </div>
            <div style={{position: 'absolute', inset: 0, background: C.camel, boxShadow: hardShadow(34, 40), borderRadius: 6, overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 630, height: '100%', background: C.camelDark}} />
              <div style={{position: 'absolute', left: 624, top: 0, width: 12, height: '100%', background: C.camelShade}} />
              <Paper opacity={0.4} />
            </div>
            {/* left: clipped photo + index card */}
            <div style={{position: 'absolute', left: 120, top: 110, width: 330, height: 420, background: C.cream, transform: 'rotate(-4deg)', boxShadow: hardShadow(14, 18, 'rgba(70,35,12,0.45)')}}>
              <Img src={staticFile(photo)} style={{position: 'absolute', left: 18, top: 18, width: 294, height: 382, objectFit: 'cover', filter: 'sepia(0.25) contrast(1.05)'}} />
              <Paper opacity={0.4} />
              <svg width={60} height={150} style={{position: 'absolute', left: 230, top: -46}} viewBox="0 0 60 150">
                <path d="M18 140 V24 a12 12 0 0 1 24 0 V120 a8 8 0 0 1 -16 0 V40" fill="none" stroke="rgba(2,2,22,0.5)" strokeWidth={7} transform="translate(5,6)" />
                <path d="M18 140 V24 a12 12 0 0 1 24 0 V120 a8 8 0 0 1 -16 0 V40" fill="none" stroke="#b9b2a2" strokeWidth={7} strokeLinecap="round" />
              </svg>
            </div>
            <div style={{position: 'absolute', left: 110, top: 580, width: 400, height: 140, background: C.cream, transform: 'rotate(2deg)', boxShadow: hardShadow(12, 14, 'rgba(70,35,12,0.4)')}}>
              <Paper opacity={0.4} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 44, height: 4, background: C.oxblood, opacity: 0.55}} />
              <Typed text={card[0]} start={delay + 2} cps={4} style={{position: 'absolute', left: 26, top: 6, fontSize: 30}} />
              <Typed text={card[1]} start={delay + 10} cps={4} style={{position: 'absolute', left: 26, top: 58, fontSize: 26, lineHeight: '36px'}} />
              {ring > 0 ? (
                <svg width={300} height={70} viewBox="0 0 300 70" style={{position: 'absolute', left: 6, top: 50, overflow: 'visible'}}>
                  <path
                    d="M150 6 C 250 4, 296 18, 292 36 C 288 58, 200 66, 140 64 C 60 62, 6 54, 8 34 C 10 14, 80 4, 168 8"
                    fill="none"
                    stroke={C.oxblood}
                    strokeWidth={5}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - ring}
                    opacity={0.85}
                  />
                </svg>
              ) : null}
            </div>
            {/* right: typed assessment sheet */}
            <div style={{position: 'absolute', left: 670, top: 30, width: 540, height: 720, background: C.cream, transform: 'rotate(1.2deg)', boxShadow: hardShadow(14, 18, 'rgba(70,35,12,0.4)')}}>
              <Paper opacity={0.45} />
              <Typed text={header} start={delay} cps={5} style={{position: 'absolute', left: 44, top: 40, fontSize: 34}} />
              <div style={{position: 'absolute', left: 44, top: 92, width: 450, height: 5, background: C.typeInk, opacity: 0.85}} />
              {lines.map(([k, v], i) => (
                <div key={k} style={{position: 'absolute', left: 44, top: 124 + i * 62}}>
                  <Typed text={`${k}:`} start={lineStart(i)} cps={4} style={{fontSize: 27, opacity: 0.6}} />
                  <Typed text={v} start={lineStart(i) + 3} cps={4.5} style={{position: 'absolute', left: 0, top: 30, fontSize: 30}} />
                  {i === 0 ? <div style={{position: 'absolute', left: 0, top: 32, width: 330 * redact, height: 34, background: C.ink}} /> : null}
                </div>
              ))}
              {stamp ? <Stamp text={stamp} at={stampAt} x={300} y={642} rotate={-9} size={96} /> : null}
            </div>
          </div>
        </LampTable>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ARTICLE =
  'DAMASCUS — The Syrian government announced last night that its security services have arrested a man they describe as a spy working for Israel. ' +
  'According to the announcement, the man had lived in the capital for several years under an assumed name, presenting himself as a businessman, ' +
  'and was well known in the city. No details were given about how he had been discovered. Radio Damascus said that other people had been detained ' +
  'and that the investigation was continuing. The broadcast did not say whether the man would be brought before a military court or when. ' +
  'In Jerusalem, a government spokesman said he had nothing to add to the reports from Damascus. Officials declined to answer questions about the man ' +
  'or his family. Foreign correspondents in Beirut said that Syrian newspapers had been told to print only the official statement. ' +
  'The arrest comes at a time of high tension along the northern border, where there have been several incidents in recent weeks. ' +
  'Observers in the region said the case was likely to be followed closely in every Arab capital. ';

/** Newspaper insert: the January 1965 Damascus arrest, lying on the canteen table. Masthead is fictional. */
export const Newspaper: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: ease, extrapolateRight: 'clamp'});
  const s = 1.06 + 0.1 * t;
  return (
    <AbsoluteFill style={{background: C.deepNavy, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${s}) rotate(${-0.6 * t}deg)`, transformOrigin: '52% 40%'}}>
        {/* window light falling across the table */}
        <div style={{position: 'absolute', left: -300, top: -200, width: 1700, height: 1600, background: C.navy, transform: 'rotate(28deg)'}} />
        <div style={{position: 'absolute', left: 250, top: -90, width: 1420, height: 1300, background: C.newsprint, transform: 'rotate(-4deg)', boxShadow: hardShadow(36, 44)}}>
          <Paper opacity={0.7} />
          <div style={{position: 'absolute', left: 60, right: 60, top: 120, textAlign: 'center', fontFamily: FONT.masthead, fontWeight: 900, fontSize: 104, color: C.typeInk, letterSpacing: 2}}>
            The Evening Courier
          </div>
          <div style={{position: 'absolute', left: 60, right: 60, top: 262, height: 6, background: C.typeInk}} />
          <div style={{position: 'absolute', left: 60, right: 60, top: 274, display: 'flex', justifyContent: 'space-between', fontFamily: FONT.body, fontSize: 20, color: C.typeInk, opacity: 0.85}}>
            <span>TEL AVIV</span>
            <span>JANUARY 1965</span>
            <span>PRICE 15 AGOROT</span>
          </div>
          <div style={{position: 'absolute', left: 60, right: 60, top: 306, height: 3, background: C.typeInk}} />
          <div style={{position: 'absolute', left: 60, right: 60, top: 330, fontFamily: FONT.stamp, fontSize: 112, lineHeight: '116px', color: C.typeInk, textAlign: 'center'}}>
            SYRIA SAYS IT HAS CAUGHT
            <br />
            AN ISRAELI SPY IN DAMASCUS
          </div>
          <div style={{position: 'absolute', left: 60, right: 60, top: 584, textAlign: 'center', fontFamily: FONT.body, fontStyle: 'italic', fontSize: 30, color: C.typeInk, opacity: 0.85}}>
            He lived in the capital for years under another name, Radio says
          </div>
          <div style={{position: 'absolute', left: 60, top: 650, width: 760, height: 470, overflow: 'hidden', background: C.typeInk}}>
            <Img src={staticFile('kothon/ep01/b4-13.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.15) brightness(0.95)', mixBlendMode: 'luminosity', opacity: 0.92}} />
          </div>
          {[0, 1].map((col) => (
            <div
              key={col}
              style={{position: 'absolute', left: 850 + col * 255, top: 650, width: 230, height: 620, overflow: 'hidden', fontFamily: FONT.body, fontSize: 17, lineHeight: '25px', color: C.typeInk, opacity: 0.82, textAlign: 'justify', hyphens: 'auto'}}
            >
              {col === 0 ? ARTICLE : ARTICLE.slice(ARTICLE.indexOf('In Jerusalem'))}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** FILE 001 title: the closed case file under the lamp, label typed on, TOP SECRET stamped. */
export const FileTitle: React.FC<{file?: string; title?: string; sub?: string; stampAt?: number; stamp?: string}> = ({
  file = 'FILE 001',
  title = 'THE RECRUIT',
  sub = 'TEL AVIV, 1964',
  stampAt = 40,
  stamp = 'TOP SECRET',
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: ease, extrapolateRight: 'clamp'});
  const sh = shake(frame, stampAt, 7, 8);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) scale(${1.0 + 0.06 * t})`}}>
        <LampTable pool={{x: 960, y: 560, r: 640}}>
          <div style={{position: 'absolute', left: 560, top: 190, width: 820, height: 640, transform: 'rotate(-2.5deg)'}}>
            <div style={{position: 'absolute', left: 40, top: -58, width: 330, height: 68, background: C.camel, borderRadius: '16px 16px 0 0'}}>
              <Typed text={file} start={4} cps={2} style={{position: 'absolute', left: 40, top: 12, fontSize: 40, color: C.brown}} />
            </div>
            <div style={{position: 'absolute', inset: 0, background: C.camel, boxShadow: hardShadow(34, 40), borderRadius: 6, overflow: 'hidden'}}>
              <Paper opacity={0.4} />
            </div>
            <div style={{position: 'absolute', left: 150, top: 150, width: 520, height: 210, background: C.cream, boxShadow: hardShadow(10, 12, 'rgba(70,35,12,0.4)')}}>
              <Paper opacity={0.45} />
              <div style={{position: 'absolute', left: 30, right: 30, top: 54, height: 4, background: C.oxblood, opacity: 0.6}} />
              <Typed text="KOTHON FILES" start={10} cps={3} style={{position: 'absolute', left: 30, top: 12, fontSize: 30, opacity: 0.7}} />
              <Typed text={title} start={16} cps={2.2} style={{position: 'absolute', left: 30, top: 74, fontSize: 64}} />
              <Typed text={sub} start={26} cps={2.5} style={{position: 'absolute', left: 30, top: 152, fontSize: 32, opacity: 0.75}} />
            </div>
            <Stamp text={stamp} at={stampAt} x={480} y={500} rotate={-7} size={92} />
          </div>
        </LampTable>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
