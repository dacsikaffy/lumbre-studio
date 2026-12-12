/**
 * LUM-Apostoles · «Así murieron los 12 apóstoles» (Lumbre, long-form 16:9, Dec 2026).
 *
 * One master timeline (video seconds, anchors.ts). Each chapter is a comic board (the Lumbre fork of the Kothon engine,
 * board/ComicBoard.tsx) that opens on its issue cover: the old page whips off, the cover slams in with its numeral and
 * title, then the camera glides panel to panel. Data: script.ts; drawn panels: nodes.tsx; sound:
 * scripts/apostoles-mix.py → public/longform/apostoles/mix.wav (gitignored).
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, FilmLayer, Paper} from './look';
import {ComicBoard, MotionFilter, Page, Panel} from './board/ComicBoard';
import {NodeView, StampMark} from './nodes';
import {APO_SEC, BoardSeg, COVER_PANEL, CoverSpec, FLASHES, PW, SEGS} from './script';

export {APO_SEC};
const cl = (v: number) => Math.min(1, Math.max(0, v));
const eo = Easing.out(Easing.cubic);

/** split a title into at most 3 balanced lines */
const lines = (title: string) => {
  const w = title.split(' ');
  if (title.length <= 11) return [title];
  if (w.length === 2 || title.length <= 20) {
    let best = [title];
    let bestD = Infinity;
    for (let i = 1; i < w.length; i++) {
      const a = w.slice(0, i).join(' ');
      const b = w.slice(i).join(' ');
      const d = Math.abs(a.length - b.length);
      if (d < bestD) {
        bestD = d;
        best = [a, b];
      }
    }
    return best;
  }
  let best = [title];
  let bestD = Infinity;
  for (let i = 1; i < w.length - 1; i++)
    for (let j = i + 1; j < w.length; j++) {
      const parts = [w.slice(0, i).join(' '), w.slice(i, j).join(' '), w.slice(j).join(' ')];
      const d = Math.max(...parts.map((p) => p.length));
      if (d < bestD) {
        bestD = d;
        best = parts;
      }
    }
  return best;
};

// ---------- the issue cover (title, chapters, the comment card) ----------

const makeCover = (c: CoverSpec, cta: boolean): React.FC<{t: number; fps: number}> => {
  const Cover: React.FC<{t: number; fps: number}> = ({t: vt}) => {
    const t = vt - c.at;
    const mast = eo(cl((t - 0.05) / 0.45));
    const title = cl((t - 0.55) / 0.16);
    const titleS = interpolate(t, [0.55, 0.71, 0.83], [1.9, 0.96, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const sub = Easing.inOut(Easing.cubic)(cl((t - 1.05) / 0.45));
    const ls = lines(c.title);
    const longest = Math.max(...ls.map((l) => l.length));
    const boxW = c.boxW ?? (c.no === '' && !cta ? 2300 : c.no && c.src ? 1900 : 1900);
    const top = c.titleTop ?? (cta ? 980 : c.no ? 1050 : 820);
    const fs = Math.min(cta ? 300 : 340, boxW / (longest * 0.74));
    const right = c.side === 'r';
    const x = right ? PW - 230 : 230;
    return (
      <>
        {/* masthead */}
        <div style={{position: 'absolute', left: 90, top: 90, width: 3420, height: 500, background: C.ink, overflow: 'hidden', clipPath: `inset(0 ${(1 - mast) * 100}% 0 0)`}}>
          <Paper opacity={0.25} />
          <div style={{position: 'absolute', inset: 22, border: `5px solid ${C.goldDeep}`, opacity: 0.7}} />
          {c.no ? (
            <div style={{position: 'absolute', left: 60, top: 40, width: 400, height: 420, background: C.oxblood, color: C.lampCream, fontFamily: FONT.stamp, textAlign: 'center', paddingTop: 34}}>
              <div style={{fontSize: 64, fontWeight: 700, letterSpacing: 8, lineHeight: 1}}>CAPÍTULO</div>
              <div style={{fontSize: c.no.length >= 4 ? 165 : c.no.length === 3 ? 200 : 250, fontWeight: 900, lineHeight: c.no.length >= 3 ? 1.5 : 1.1, color: C.gold, whiteSpace: 'nowrap'}}>{c.no}</div>
            </div>
          ) : (
            <div style={{position: 'absolute', left: 60, top: 40, width: 400, height: 420, background: C.oxblood, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={220} height={300} viewBox="0 0 22 30">
                {/* an oil-lamp flame: the channel's mark */}
                <path d="M11 1 C 16 9, 19 14, 19 19 A 8 8 0 0 1 3 19 C 3 14, 6 9, 11 1 Z" fill={C.gold} />
                <path d="M11 9 C 14 14, 15 16, 15 19.5 A 4 4 0 0 1 7 19.5 C 7 16, 8 14, 11 9 Z" fill={C.lampCream} />
              </svg>
            </div>
          )}
          <div style={{position: 'absolute', left: 520, top: 30, fontFamily: FONT.stamp, fontWeight: 900, fontSize: c.no ? 150 : 330, lineHeight: 1.25, color: C.gold, letterSpacing: c.no ? 6 : 40, whiteSpace: 'nowrap'}}>
            {c.no ? 'ASÍ MURIERON' : 'LUMBRE'}
          </div>
          {c.no && <div style={{position: 'absolute', left: 520, top: 215, fontFamily: FONT.stamp, fontWeight: 900, fontSize: 150, lineHeight: 1.25, color: C.lampCream, letterSpacing: 6, whiteSpace: 'nowrap'}}>LOS 12 APÓSTOLES</div>}
          <div style={{position: 'absolute', right: 70, top: 70, fontFamily: FONT.body, fontStyle: 'italic', fontSize: 72, color: C.camel, textAlign: 'right', lineHeight: 1.35}}>
            {c.no ? (
              <>
                Biblia
                <br />
                Tradición
                <br />
                Leyenda
              </>
            ) : (
              <>
                Una historia
                <br />
                en doce vidas
              </>
            )}
          </div>
        </div>
        {/* title slam */}
        <div
          style={{
            position: 'absolute',
            left: right ? undefined : x,
            right: right ? PW - x : undefined,
            top,
            transformOrigin: right ? '100% 50%' : '0 50%',
            transform: `scale(${titleS}) rotate(${right ? 2 : -2.5}deg)`,
            opacity: title,
            fontFamily: FONT.stamp,
            fontWeight: 900,
            fontSize: fs,
            lineHeight: 1.0,
            textAlign: right ? 'right' : 'left',
            color: C.lampCream,
            WebkitTextStroke: `${fs * 0.075}px ${C.ink}`,
            paintOrder: 'stroke fill',
            textShadow: `${fs * 0.07}px ${fs * 0.07}px 0 ${C.oxblood}`,
            letterSpacing: fs * 0.03,
            whiteSpace: 'nowrap',
          }}
        >
          {ls.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
        {/* cover line */}
        <div
          style={{
            position: 'absolute',
            left: right ? undefined : x,
            right: right ? PW - x : undefined,
            top: top + ls.length * fs * 1.02 + 90,
            clipPath: right ? `inset(0 0 0 ${(1 - sub) * 100}%)` : `inset(0 ${(1 - sub) * 100}% 0 0)`,
          }}
        >
          <div style={{background: C.oxblood, border: `14px solid ${C.ink}`, boxShadow: `22px 22px 0 ${C.ink}`, padding: '26px 64px 30px', fontFamily: FONT.body, fontStyle: 'italic', fontSize: 120, lineHeight: 1.05, color: C.lampCream, whiteSpace: 'nowrap'}}>{c.sub}</div>
        </div>
        {cta && (
          // the comment prompt: a speech bubble with the declaration, like a comment being typed
          <div style={{position: 'absolute', right: 300, top: 1350, transform: `scale(${eo(cl((t - 1.4) / 0.4))})`, transformOrigin: '20% 100%'}}>
            <div style={{background: '#fffaee', border: `14px solid ${C.ink}`, borderRadius: 60, boxShadow: `22px 22px 0 ${C.ink}`, padding: '50px 80px', fontFamily: FONT.type, fontWeight: 700, fontSize: 150, color: C.typeInk, whiteSpace: 'nowrap'}}>
              {'Yo no lo niego'.slice(0, Math.floor(cl((t - 1.7) / 1.2) * 14))}
              <span style={{opacity: Math.floor(t * 2) % 2 ? 1 : 0, color: C.oxblood}}>|</span>
            </div>
            <svg width={160} height={120} style={{position: 'absolute', left: 120, bottom: -100}} viewBox="0 0 16 12">
              <path d="M0 0 L16 0 L2 12 Z" fill="#fffaee" stroke={C.ink} strokeWidth={1.2} />
            </svg>
          </div>
        )}
        {c.stamp && (
          <div style={{position: 'absolute', left: right ? 300 : 2300, top: 2380, width: 1000, height: 300}}>
            <StampMark s={{text: c.stamp.text, t: c.stamp.t, at: [0.5, 0.5], rot: -8, size: 1.6, color: c.stamp.color}} t={vt} u={1.3} />
          </div>
        )}
      </>
    );
  };
  return Cover;
};

// ---------- data → ComicBoard pages (once) ----------

const cutOf = (src: string) => `longform/apostoles/comic/cut/${src.split('/').pop()!.replace(/\.\w+$/, '')}.png`;
const PAGES = new Map<BoardSeg, Page[]>();
for (const s of SEGS) {
  PAGES.set(
    s,
    s.pages.map((pg) => ({
      w: pg.w,
      h: pg.h,
      tab: pg.tab,
      bubbles: pg.bubbles,
      boxes: pg.boxes,
      sfx: pg.sfx,
      cards: pg.cards,
      extra: pg.cover ? makeCover(pg.cover, pg.extra === 'cta') : undefined,
      panels: pg.panels.map((p): Panel => {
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
    })),
  );
}
void COVER_PANEL;

const WHIP = 0.24;

export const ApostolesVideo: React.FC<{narration?: boolean}> = ({narration = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SEGS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SEGS[0].start ? 0 : SEGS.length - 1;
  const seg = SEGS[i];

  // whip off the old chapter, whip the new cover in
  let shift = 0;
  let speed = 0;
  const nextSeg = SEGS[i + 1];
  if (nextSeg && t > seg.end - WHIP) {
    const k = Easing.in(Easing.cubic)(cl((t - (seg.end - WHIP)) / WHIP));
    shift = -k * 1400;
    speed = -k * 140;
  }
  if (i > 0 && t < seg.start + WHIP) {
    const k = 1 - Easing.out(Easing.cubic)(cl((t - seg.start) / WHIP));
    shift = k * 1400;
    speed = -k * 140;
  }
  let flash = 0;
  if (i > 0) flash = Math.max(flash, 0.3 * (1 - cl((t - seg.start) / 0.3)));
  for (const f of FLASHES) {
    const d = t - f.t;
    if (d >= -0.05 && d < f.len) flash = Math.max(flash, f.k * (d < 0 ? 1 + d / 0.05 : 1 - d / f.len));
  }
  const fadeOut = interpolate(t, [APO_SEC - 1.2, APO_SEC - 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeIn = interpolate(t, [0, 0.2], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <FilmLayer>
      {speed !== 0 && <MotionFilter id="apowhip" vx={speed} vy={0} />}
      <AbsoluteFill style={{transform: shift ? `translateX(${shift}px)` : undefined, filter: speed !== 0 ? 'url(#apowhip)' : undefined}}>
        <ComicBoard pages={PAGES.get(seg)!} keys={seg.keys} time={t} turn={0.9} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fff4dc', opacity: flash, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: 'black', opacity: Math.max(fadeIn, fadeOut)}} />
      {narration && <Audio src={staticFile('longform/apostoles/mix.wav')} />}
    </FilmLayer>
  );
};

export const APO_FRAMES = Math.ceil(APO_SEC * 30);
