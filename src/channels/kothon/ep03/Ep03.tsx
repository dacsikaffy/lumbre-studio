/**
 * KTH-Ep03 · FILE 003 "The Honeypot". Picture only follows timeline.ts; the narration pieces are placed here so
 * Studio previews in sync. The delivered sound is the ffmpeg mix (scripts/kothon-mix.mjs ep03): render with --muted,
 * then mux.
 */
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraShot, FilmLayer} from '../look';
import {Dossier, FileTitle} from '../graphics';
import {IndexCard} from '../cards';
import {FPS, NARR_SEGMENTS, SHOTS, SUPER_EVENTS, type ImgRun} from './timeline';
import {Blink, ImgGlow, LightLeak, Super} from '../fx';
import {BLINKS} from './blinks';
import type {Shot} from './cues';
import {loadFont as loadKalam} from '@remotion/google-fonts/Kalam';

const INK = loadKalam('normal', {weights: ['400']}).fontFamily;

/**
 * Part 9: the ballpoint message on the palm pressed to the van window (b5-09). Flow can't spell, so the palm was
 * generated empty and the words are drawn here, in image space (1935 x 1080), so they ride the camera move.
 */
const PALM_LINES = ['VANUNU M', 'WAS HIJACKED', 'IN ROME', '30.9.86  21:00', 'CAME TO ROME', 'BY FLY BA 504'];
const PalmInk: React.FC = () => (
  <>
  {/* Flow drew a stranger's face behind the glass: sink it into a silhouette */}
  <div style={{position: 'absolute', left: 700, top: -60, width: 560, height: 640, background: 'radial-gradient(ellipse at 50% 50%, rgba(3,5,14,0.82) 0%, rgba(3,5,14,0.7) 45%, rgba(3,5,14,0) 72%)'}} />
  <div style={{position: 'absolute', left: 724 - 110, top: 577 - 104, width: 220, transform: 'rotate(-5deg)', transformOrigin: '50% 50%', mixBlendMode: 'multiply', opacity: 0.9, filter: 'blur(0.35px)'}}>
    {PALM_LINES.map((l, i) => (
      <div key={l} style={{fontFamily: INK, fontSize: 25, lineHeight: '33px', letterSpacing: 0.5, color: '#1c2a6e', whiteSpace: 'nowrap', textAlign: 'center', transform: `translateX(${[2, -3, 1, -2, 3, -1][i]}px) rotate(${[-1.5, 1, -0.5, 1.5, -1, 0.5][i]}deg)`}}>
        {l}
      </div>
    ))}
  </div>
  </>
);

/** Practical lights that flicker on their own (image space). */
const GLOWS: Record<string, {x: number; y: number; r?: number; strength?: number}> = {};

/** A Veo animation of a Flow still: the clip plays (rate fitted to the run) under a slow push-in. */
const VeoShot: React.FC<{src: string; from: number; rate: number}> = ({src, from, rate}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [1.0, 1.04]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`}} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{shot: Exclude<Shot, {kind: 'img'}> | ImgRun}> = ({shot}) => {
  switch (shot.kind) {
    case 'cam':
      if (shot.veo) return <VeoShot {...shot.veo} />;
      return (
        <CameraShot src={shot.src} keys={shot.keys} flicker={shot.fl} filter={shot.filter} layers={shot.layers} par={shot.par}>
          {GLOWS[shot.src] ? <ImgGlow {...GLOWS[shot.src]} /> : null}
          {BLINKS[shot.src] ? <Blink {...BLINKS[shot.src]} seed={shot.keys.length + shot.src.length} /> : null}
          {shot.src.endsWith('/b5-09.jpg') ? <PalmInk /> : null}
        </CameraShot>
      );
    case 'dossier':
      return <Dossier {...shot.props} />;
    case 'card':
      return <IndexCard {...shot.props} />;
    case 'title':
      return <FileTitle {...shot.props} />;
  }
};

/** Light leaks on the way into and out of every chapter card. */
const isChapter = (s: (typeof SHOTS)[number]) => s.shot.kind === 'card' && /PART \d/.test(s.shot.props.lines[0]?.t ?? '');
const LEAKS = SHOTS.filter(isChapter).flatMap((s) => [s.from, s.from + s.dur]);

export const Ep03: React.FC<{narration?: boolean}> = ({narration = true}) => (
  <FilmLayer>
    {SHOTS.map((s) => (
      <Sequence key={s.key} from={s.from} durationInFrames={s.dur} name={`${s.key} ${s.shot.kind === 'cam' ? s.shot.src.replace(/^.*\//, '').slice(0, -4) : s.shot.kind}`}>
        <ShotView shot={s.shot as Exclude<Shot, {kind: 'img'}> | ImgRun} />
      </Sequence>
    ))}
    {SUPER_EVENTS.map((s, i) => (
      <Sequence key={`sup${i}`} from={s.from} durationInFrames={110} name={`super ${s.text}`}>
        <Super text={s.text} />
      </Sequence>
    ))}
    {LEAKS.map((at, i) => (
      <Sequence key={`leak${i}`} from={Math.max(0, at - 11)} durationInFrames={22} name="leak">
        <LightLeak flip={i % 2 === 1} />
      </Sequence>
    ))}
    {narration
      ? NARR_SEGMENTS.map((n, i) => (
          <Sequence key={`n${i}`} from={Math.round(n.at * FPS)} durationInFrames={Math.ceil((n.to - n.from) * FPS) + 1} name={`voice ${i}`}>
            <Audio src={staticFile('kothon/ep03.mp3')} startFrom={Math.round(n.from * FPS)} endAt={Math.round(n.to * FPS)} />
          </Sequence>
        ))
      : null}
  </FilmLayer>
);
