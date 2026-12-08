/**
 * KTH-Ep04 · FILE 004 "6 Nazis the Mossad Hunted (and the One It Hired)" (Dec 2026).
 *
 * One master timeline (video seconds, anchors.ts): comic-board stretches (ComicBoard driven by the external clock)
 * alternate with visits to the wanted wall (Wall). Into the pages: the wall dives into a photo, white flash, the
 * first panel. Out of the pages: the page pulls back and whips off to the wall. Data: script.ts; code panels:
 * nodes.tsx; audio: scripts/kothon-ep04-mix.py → public/kothon/ep04/ep04-mix.wav.
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, FilmLayer, Paper} from '../look';
import {ComicBoard, MotionFilter, Page, Panel, SFXFONT} from '../comic/ComicBoard';
import {Wall} from './Wall';
import {NodeView} from './nodes';
import {BoardSeg, COVER_T, EP04_SEC, FLASHES, SEGS, Seg, TEASER_T, WALL_STAMPS} from './script';
import {A} from './anchors';

export {EP04_SEC};
const cl = (v: number) => Math.min(1, Math.max(0, v));

// ---------- the issue cover (FILE 004) ----------

const Cover: React.FC<{t: number; fps: number}> = ({t: vt}) => {
  const t = vt - COVER_T;
  const mast = Easing.out(Easing.cubic)(cl((t - 0.1) / 0.5));
  const title = cl((t - 0.75) / 0.18);
  const titleS = interpolate(t, [0.75, 0.93, 1.05], [1.8, 0.96, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const line = Easing.inOut(Easing.cubic)(cl((t - 1.35) / 0.45));
  const stamp = t >= 2.1;
  const stampS = interpolate(t, [2.1, 2.22], [1.7, 1], {extrapolateRight: 'clamp'});
  return (
    <>
      <div style={{position: 'absolute', left: 90, top: 90, width: 3420, height: 500, background: C.ink, overflow: 'hidden', clipPath: `inset(0 ${(1 - mast) * 100}% 0 0)`}}>
        <div style={{position: 'absolute', left: 60, top: 40, width: 330, height: 420, background: C.oxblood, color: C.cream, fontFamily: FONT.stamp, textAlign: 'center', paddingTop: 30}}>
          <div style={{fontSize: 90, lineHeight: 1}}>FILE</div>
          <div style={{fontSize: 230, lineHeight: 1}}>004</div>
        </div>
        <div style={{position: 'absolute', left: 450, top: -10, fontFamily: FONT.stamp, fontSize: 470, lineHeight: 1.06, color: C.cream, letterSpacing: 18, whiteSpace: 'nowrap'}}>KOTHON FILES</div>
        <div style={{position: 'absolute', right: 60, top: 60, fontFamily: FONT.type, fontSize: 64, color: C.camel, textAlign: 'right', lineHeight: 1.3}}>
          1945
          <br />
          1979
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 230,
          top: 720,
          transformOrigin: '0 50%',
          transform: `scale(${titleS}) rotate(-3deg)`,
          opacity: title,
          fontFamily: SFXFONT,
          fontSize: 400,
          lineHeight: 0.92,
          color: C.cream,
          WebkitTextStroke: `28px ${C.ink}`,
          paintOrder: 'stroke fill',
          textShadow: `26px 26px 0 ${C.oxblood}`,
          letterSpacing: 12,
        }}
      >
        THE
        <br />
        HUNTED
      </div>
      <div style={{position: 'absolute', left: 230, top: 2080, clipPath: `inset(0 ${(1 - line) * 100}% 0 0)`}}>
        <div style={{background: C.oxblood, border: `14px solid ${C.ink}`, boxShadow: `22px 22px 0 ${C.ink}`, padding: '30px 60px 24px', fontFamily: FONT.stamp, fontSize: 150, lineHeight: 1.05, color: C.cream, letterSpacing: 4}}>
          SIX MEN. SIX FILES.
          <br />
          ONE THEY HIRED.
        </div>
      </div>
      <div style={{position: 'absolute', right: 170, bottom: 190, background: C.cream, border: `10px solid ${C.ink}`, padding: '24px 46px 14px', fontFamily: FONT.type, fontSize: 92, color: C.typeInk, transform: 'rotate(3deg)', opacity: line, overflow: 'hidden'}}>
        <Paper opacity={0.6} />
        <span style={{position: 'relative'}}>THE MOSSAD'S WANTED WALL</span>
      </div>
      {stamp && (
        <div
          style={{
            position: 'absolute',
            left: 2700,
            top: 1150,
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

// ---------- the next issue (FILE 005) ----------

const Teaser: React.FC<{t: number; fps: number}> = ({t: vt}) => {
  const t = vt - TEASER_T;
  const mast = Easing.out(Easing.cubic)(cl((t - 0.05) / 0.5));
  const words: [string, number][] = [
    ['A HIJACKED PLANE.', A('hijacked')],
    ['100 HOSTAGES.', A('hostages', -0.25)],
    ['4,000 KM AWAY.', A('km4000', -0.3)],
  ];
  const clockK = Easing.out(Easing.back(1.6))(cl((vt - A('clock', -0.2)) / 0.4));
  const sec = Math.max(0, vt - A('clock', -0.2));
  const next = vt >= A('running', 2.0);
  const nextS = interpolate(vt, [A('running', 2.0), A('running', 2.12)], [1.7, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <div style={{position: 'absolute', left: 90, top: 90, width: 3420, height: 500, background: C.ink, overflow: 'hidden', clipPath: `inset(0 ${(1 - mast) * 100}% 0 0)`}}>
        <div style={{position: 'absolute', left: 60, top: 40, width: 330, height: 420, background: C.oxblood, color: C.cream, fontFamily: FONT.stamp, textAlign: 'center', paddingTop: 30}}>
          <div style={{fontSize: 90, lineHeight: 1}}>FILE</div>
          <div style={{fontSize: 230, lineHeight: 1}}>005</div>
        </div>
        <div style={{position: 'absolute', left: 450, top: -10, fontFamily: FONT.stamp, fontSize: 470, lineHeight: 1.06, color: C.cream, letterSpacing: 18, whiteSpace: 'nowrap'}}>KOTHON FILES</div>
        <div style={{position: 'absolute', right: 60, top: 60, fontFamily: FONT.type, fontSize: 64, color: C.camel, textAlign: 'right', lineHeight: 1.3}}>
          NEXT
          <br />
          FILE
        </div>
      </div>
      <div style={{position: 'absolute', left: 230, top: 760, display: 'flex', flexDirection: 'column', gap: 34, alignItems: 'flex-start'}}>
        {words.map(([w, at], i) => {
          const k = cl((vt - at) / 0.2);
          const s = interpolate(vt, [at, at + 0.15, at + 0.25], [1.6, 0.97, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={i}
              style={{
                opacity: k,
                transform: `scale(${s}) rotate(${i % 2 ? 2 : -2}deg)`,
                transformOrigin: '0 50%',
                background: i === 1 ? C.oxblood : C.cream,
                color: i === 1 ? C.cream : C.typeInk,
                border: `14px solid ${C.ink}`,
                boxShadow: `22px 22px 0 ${C.ink}`,
                padding: '24px 56px 14px',
                fontFamily: FONT.stamp,
                fontSize: 170,
                letterSpacing: 6,
                lineHeight: 1.05,
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
      {/* the clock already running */}
      {clockK > 0 && (
        <div style={{position: 'absolute', right: 300, top: 1500, width: 900, height: 900, transform: `translate(0, -50%) scale(${clockK})`}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: C.cream, border: `26px solid ${C.ink}`, boxShadow: `30px 30px 0 ${C.ink}`, overflow: 'hidden'}}>
            <Paper opacity={0.6} />
            {Array.from({length: 60}, (_, i) => (
              <div key={i} style={{position: 'absolute', left: '50%', top: '50%', width: i % 5 ? 8 : 18, height: i % 5 ? 36 : 80, background: C.ink, transform: `translate(-50%, -50%) rotate(${i * 6}deg) translateY(-370px)`}} />
            ))}
            <div style={{position: 'absolute', left: '50%', top: '50%', width: 22, height: 400, background: C.oxblood, borderRadius: 11, transformOrigin: '50% 100%', transform: `translate(-50%, -100%) rotate(${Math.floor(sec) * 6 + 300}deg)`}} />
            <div style={{position: 'absolute', left: '50%', top: '50%', width: 60, height: 60, borderRadius: '50%', background: C.ink, transform: 'translate(-50%, -50%)'}} />
          </div>
        </div>
      )}
      {next && (
        <div
          style={{
            position: 'absolute',
            left: 1200,
            top: 2350,
            transform: `translate(-50%, -50%) rotate(-10deg) scale(${nextS})`,
            border: `22px solid ${C.oxblood}`,
            color: C.oxblood,
            padding: '0 60px',
            fontFamily: FONT.stamp,
            fontSize: 220,
            letterSpacing: 16,
            background: 'rgba(243,231,201,0.86)',
          }}
        >
          COMING NEXT
        </div>
      )}
    </>
  );
};

const EXTRAS: Record<string, React.FC<{t: number; fps: number}>> = {cover: Cover, teaser: Teaser};

// ---------- data → ComicBoard pages (once) ----------

const cutOf = (src: string) => `kothon/comic/cut/${src.split('/').pop()!.replace(/\.\w+$/, '')}.png`;
const PAGES = new Map<BoardSeg, Page[]>();
for (const s of SEGS) {
  if (s.kind !== 'board') continue;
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
      extra: pg.extra ? EXTRAS[pg.extra] : undefined,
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

const ALL_PINNED = [0, 0, 0, 0, 0, 0];

const SegView: React.FC<{s: Seg; t: number; frame: number}> = ({s, t, frame}) => {
  if (s.kind === 'board') return <ComicBoard pages={PAGES.get(s)!} keys={s.keys} time={t} turn={0.9} />;
  return (
    <Wall
      nt={t}
      frame={frame}
      keys={s.keys}
      lampOn={s.lampOn}
      pins={s.pins ?? ALL_PINNED}
      strings={s.strings ?? 0}
      circle={s.circle ?? 0}
      stamps={WALL_STAMPS}
      colour={s.colour}
    />
  );
};

const WHIP = 0.24;

export const Ep04: React.FC<{narration?: boolean}> = ({narration = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SEGS.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) i = t < SEGS[0].start ? 0 : SEGS.length - 1;
  const seg = SEGS[i];

  // whip out of the pages into the wall, and the wall's first frames whipping in
  let shift = 0;
  let speed = 0;
  let show: Seg = seg;
  const nextSeg = SEGS[i + 1];
  if (nextSeg && nextSeg.kind === 'wall' && t > seg.end - WHIP) {
    const k = Easing.in(Easing.cubic)(cl((t - (seg.end - WHIP)) / WHIP));
    shift = -k * 1400;
    speed = -k * 140;
  }
  if (seg.kind === 'wall' && i > 0 && t < seg.start + WHIP) {
    const k = 1 - Easing.out(Easing.cubic)(cl((t - seg.start) / WHIP));
    shift = k * 1400;
    speed = -k * 140;
  }
  // into the pages: white flash off the photo
  let flash = 0;
  if (seg.kind === 'board' && i > 0 && SEGS[i - 1].kind === 'wall') flash = Math.max(flash, 1 - cl((t - seg.start) / 0.4));
  if (nextSeg && nextSeg.kind === 'board' && seg.kind === 'wall') flash = Math.max(flash, cl((t - (seg.end - 0.08)) / 0.08));
  for (const f of FLASHES) {
    const d = t - f.t;
    if (d >= -0.05 && d < f.len) flash = Math.max(flash, f.k * (d < 0 ? 1 + d / 0.05 : 1 - d / f.len));
  }
  void show;
  const fadeOut = interpolate(t, [EP04_SEC - 1.0, EP04_SEC - 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeIn = interpolate(t, [0, 0.25], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <FilmLayer>
      {speed !== 0 && <MotionFilter id="ep4whip" vx={speed} vy={0} />}
      <AbsoluteFill style={{transform: shift ? `translateX(${shift}px)` : undefined, filter: speed !== 0 ? 'url(#ep4whip)' : undefined}}>
        <SegView s={show} t={t} frame={frame} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fff8e6', opacity: flash, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: 'black', opacity: Math.max(fadeIn, fadeOut)}} />
      {narration && <Audio src={staticFile('kothon/ep04/ep04-mix.wav')} />}
    </FilmLayer>
  );
};

export const EP04_FRAMES = Math.ceil(EP04_SEC * 30);
