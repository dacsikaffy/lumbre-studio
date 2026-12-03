/**
 * HauteSaint Episode #2 "Counter-Signaling" (1080×1920, 30 fps, 80 s): 13 modular shots sequenced from TIMINGS.
 * Retime everything in ./timings.ts (seconds). Toggle SHOW_SAFE_ZONES there to check platform UI clearance.
 * Sound design is deferred (the user's call); AUDIO_SRC plays the narration once it exists.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HS} from '../../style';
import {S01SplitContrast, S02MatchSweep, S03CorridorEntrance, S04InspectionStamps, S05AuditionReveal} from './ActI';
import {S06ClutteredReply, S07FourWords, S08Bluff, S09FreezeRoom, S10RigidGrid, S11BreakGrid} from './ActII';
import {S12Blueprint, S13Close} from './ActIII';
import {Ep02Finish, Pill, SafeZones, sine} from './kit';
import {AUDIO_SRC, FPS, SHOTS, SHOW_SAFE_ZONES, TIMINGS, type ShotKey} from './timings';

export const EP02_FPS = FPS;
export const EP02_FRAMES = Math.round(TIMINGS.total * FPS);

const SHOT_COMPONENTS: Record<ShotKey, React.FC> = {
  s01: S01SplitContrast,
  s02: S02MatchSweep,
  s03: S03CorridorEntrance,
  s04: S04InspectionStamps,
  s05: S05AuditionReveal,
  s06: S06ClutteredReply,
  s07: S07FourWords,
  s08: S08Bluff,
  s09: S09FreezeRoom,
  s10: S10RigidGrid,
  s11: S11BreakGrid,
  s12: S12Blueprint,
  s13: S13Close,
};

const Pills: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const p = TIMINGS.pills.find((x) => t >= x.start && t < x.end);
  if (!p) return null;
  const o = sine((t - p.start) / 0.3) * (1 - sine((t - (p.end - 0.25)) / 0.25));
  return <Pill text={p.text} o={o} />;
};

export const Episode02CounterSignaling: React.FC<{showSafeZones?: boolean}> = ({showSafeZones = SHOW_SAFE_ZONES}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: HS.obsidian}}>
      {SHOTS.map((k) => {
        const s = TIMINGS[k];
        const C = SHOT_COMPONENTS[k];
        return (
          <Sequence key={k} from={Math.round(s.start * fps)} durationInFrames={Math.round((s.end - s.start) * fps)} name={k}>
            <C />
          </Sequence>
        );
      })}
      <Pills />
      {AUDIO_SRC ? <Audio src={staticFile(AUDIO_SRC)} /> : null}
      <Ep02Finish />
      {showSafeZones ? <SafeZones /> : null}
    </AbsoluteFill>
  );
};
