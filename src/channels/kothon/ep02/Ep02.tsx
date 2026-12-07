/**
 * KTH-Ep02 · FILE 002 "Operation Diamond". Picture only follows timeline.ts; the narration pieces are placed here so
 * Studio previews in sync. The delivered sound is the ffmpeg mix (scripts/kothon-mix.mjs ep02): render with --muted,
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
import {FlightMap, NoseNumber} from './gfx';
import type {Shot} from './cues';

/** Practical lights that flicker on their own (image space). */
const GLOWS: Record<string, {x: number; y: number; r?: number; strength?: number}> = {
  'kothon/ep02/b2-13.jpg': {x: 0.47, y: 0.4, r: 150, strength: 0.5},
  'kothon/ep02/b4-02.jpg': {x: 0.93, y: 0.55, r: 160, strength: 0.45},
};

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
          {shot.nose !== undefined ? <NoseNumber start={shot.nose} /> : null}
          {GLOWS[shot.src] ? <ImgGlow {...GLOWS[shot.src]} /> : null}
          {BLINKS[shot.src] ? <Blink {...BLINKS[shot.src]} seed={shot.keys.length + shot.src.length} /> : null}
        </CameraShot>
      );
    case 'dossier':
      return <Dossier {...shot.props} />;
    case 'card':
      return <IndexCard {...shot.props} />;
    case 'flight':
      return <FlightMap {...shot.props} />;
    case 'title':
      return <FileTitle {...shot.props} />;
  }
};

/** Light leaks on the way into and out of every chapter card. */
const isChapter = (s: (typeof SHOTS)[number]) => s.shot.kind === 'card' && /PART \d/.test(s.shot.props.lines[0]?.t ?? '');
const LEAKS = SHOTS.filter(isChapter).flatMap((s) => [s.from, s.from + s.dur]);

export const Ep02: React.FC<{narration?: boolean}> = ({narration = true}) => (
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
            <Audio src={staticFile('kothon/ep02.mp3')} startFrom={Math.round(n.from * FPS)} endAt={Math.round(n.to * FPS)} />
          </Sequence>
        ))
      : null}
  </FilmLayer>
);
