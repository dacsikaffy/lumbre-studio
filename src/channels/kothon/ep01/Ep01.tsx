/**
 * KTH-Ep01 · FILE 001 "The Recruit". Picture only follows timeline.ts; the narration pieces are placed here so Studio
 * previews in sync. The delivered sound is the ffmpeg mix (scripts/kothon-mix.mjs): render with --muted, then mux.
 */
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {CameraShot, FilmLayer, ImageShot} from '../look';
import {Dossier, FileTitle, Newspaper} from '../graphics';
import {Calendar, IndexCard, MapRoute, PassportText} from '../cards';
import {FPS, NARR_SEGMENTS, SHOTS, SUPER_EVENTS, type ImgRun} from './timeline';
import {Blink, ImgGlow, LightLeak, Super} from '../fx';
import {BLINKS} from './blinks';

/** Practical lights that flicker on their own (image space): match flames, lamps. */
const GLOWS: Record<string, {x: number; y: number; r?: number; strength?: number}> = {
  'kothon/ep01/b2-11.jpg': {x: 0.51, y: 0.6, r: 190, strength: 0.6},
};
import type {Shot} from './cues';

const ShotView: React.FC<{shot: Shot | ImgRun}> = ({shot}) => {
  switch (shot.kind) {
    case 'cam':
      return (
        <CameraShot src={shot.src} keys={shot.keys} flicker={shot.fl} filter={shot.filter} layers={shot.layers} par={shot.par}>
          {shot.passport ? <PassportText start={14} /> : null}
          {GLOWS[shot.src] ? <ImgGlow {...GLOWS[shot.src]} /> : null}
          {BLINKS[shot.src] ? <Blink {...BLINKS[shot.src]} seed={shot.keys.length + shot.src.length} /> : null}
        </CameraShot>
      );
    case 'img':
      return (
        <ImageShot src={shot.src} focus={shot.f} from={shot.z?.[0] ?? 1.04} to={shot.z?.[1] ?? 1.11} drift={shot.d} flicker={shot.fl} filter={shot.filter}>
          {shot.passport ? <PassportText start={14} /> : null}
        </ImageShot>
      );
    case 'dossier':
      return <Dossier {...shot.props} />;
    case 'card':
      return <IndexCard {...shot.props} />;
    case 'calendar':
      return <Calendar />;
    case 'map':
      return <MapRoute {...shot.props} />;
    case 'title':
      return <FileTitle {...shot.props} />;
    case 'news':
      return <Newspaper />;
  }
};

/** Light leaks on the way into and out of every chapter card. */
const isChapter = (s: (typeof SHOTS)[number]) => s.shot.kind === 'card' && /PART \d/.test(s.shot.props.lines[0]?.t ?? '');
const LEAKS = SHOTS.filter(isChapter).flatMap((s) => [s.from, s.from + s.dur]);

export const Ep01: React.FC<{narration?: boolean}> = ({narration = true}) => (
  <FilmLayer>
    {SHOTS.map((s) => (
      <Sequence key={s.key} from={s.from} durationInFrames={s.dur} name={`${s.key} ${s.shot.kind === 'img' || s.shot.kind === 'cam' ? s.shot.src.slice(-9, -4) : s.shot.kind}`}>
        <ShotView shot={s.shot} />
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
            <Audio src={staticFile('kothon/ep01.mp3')} startFrom={Math.round(n.from * FPS)} endAt={Math.round(n.to * FPS)} />
          </Sequence>
        ))
      : null}
  </FilmLayer>
);
