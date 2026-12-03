/**
 * HauteSaint channel: all its compositions live under the "HauteSaint" folder in Remotion Studio.
 * Rules for this channel: src/channels/hautesaint/CLAUDE.md. Shared engine map: docs/ENGINE.md.
 *
 * Add each new video's <Composition> here (ids prefixed `HS-`, e.g. `HS-FirstVideo`).
 */
import React from 'react';
import {AbsoluteFill, Composition, Folder, Still, interpolate, useCurrentFrame} from 'remotion';
import {CastLineup} from './CastLineup';
import {StyleFrame} from './StyleFrame';
import {HSVideoFromData, videoFrames} from './video';
import {EP02_FPS, EP02_FRAMES, Episode02CounterSignaling} from './episodes/ep02/Episode02';
import {HS_VIDEOS} from './videos';
import {WalkSheet} from './dev/WalkSheet';
import {REEL_FRAMES, Reel} from './dev/Reel';
import {SIT_FRAMES, SitTest} from './dev/SitTest';
import {PRICED_PREVIEW_FRAMES, PricedPreview} from './dev/PricedPreview';
import {FOUR_PREVIEW_FRAMES, FourTestsPreview} from './dev/FourTestsPreview';
import {BookShot, BoxShot, PriceCardShot, PriceTagShot} from './scenes/Inserts';
import {DoorShutShot, FurnaceShot, VitrineShot, WaitingShot} from './scenes/MoreShots';
import {DiningShot, SilenceShot, StandoffCloseShot, StandoffShot} from './scenes/StatusShots';
import {DiagInversion, DiagMeter, DiagRule, DiagSplitBars, DiagSplitFigures, DiagTimer, DiagTrend} from './dev/DiagramSamples';
import {CORRIDOR_SCENE_FRAMES, CorridorScene} from './scenes/CorridorScene';
import {LOUNGE_SCENE_FRAMES, LoungeScene} from './scenes/LoungeScene';
import {BOUTIQUE_SCENE_FRAMES, BoutiqueScene} from './scenes/BoutiqueScene';
import {QUAI_SCENE_FRAMES, QuaiScene} from './scenes/QuaiScene';

/** Placeholder slate: proves the channel is wired into the studio and the render pipeline. Delete once real videos exist. */
const Slate: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#101014', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity: o, color: '#F4F1EA', fontFamily: 'serif', fontSize: 96, letterSpacing: 6}}>HauteSaint</div>
    </AbsoluteFill>
  );
};

/** One component per registered video (props stay out of Remotion's serialised defaultProps). */
const VIDEO_COMPS = HS_VIDEOS.map((v) => ({v, C: () => <HSVideoFromData v={v} />}));

export const HauteSaintCompositions: React.FC = () => (
  <Folder name="HauteSaint">
    <Folder name="HS-Episodes">
      <Composition id="HS-Episode02-CounterSignaling" component={Episode02CounterSignaling} durationInFrames={EP02_FRAMES} fps={EP02_FPS} width={1080} height={1920} />
      <Composition id="HS-Episode02-SafeZones" component={() => <Episode02CounterSignaling showSafeZones />} durationInFrames={EP02_FRAMES} fps={EP02_FPS} width={1080} height={1920} />
    </Folder>
    <Folder name="HS-Videos">
      {VIDEO_COMPS.map(({v, C}) => (
        <Composition key={v.id} id={`HS-${v.id}`} component={C} durationInFrames={videoFrames(v)} fps={60} width={1080} height={1920} />
      ))}
    </Folder>
    <Still id="HS-CastLineup" component={CastLineup} width={1920} height={1080} />
    <Still id="HS-StyleFrame" component={StyleFrame} width={1080} height={1920} />
    <Folder name="HS-Scenes">
      <Composition id="HS-Scene-Quai" component={QuaiScene} durationInFrames={QUAI_SCENE_FRAMES} fps={60} width={1080} height={1920} />
      <Composition id="HS-Scene-Boutique" component={BoutiqueScene} durationInFrames={BOUTIQUE_SCENE_FRAMES} fps={60} width={1080} height={1920} />
      <Composition id="HS-Scene-Lounge" component={LoungeScene} durationInFrames={LOUNGE_SCENE_FRAMES} fps={60} width={1080} height={1920} />
      <Composition id="HS-Scene-Corridor" component={CorridorScene} durationInFrames={CORRIDOR_SCENE_FRAMES} fps={60} width={1080} height={1920} />
    </Folder>
    <Composition id="HS-Preview-PricedToRefuse" component={PricedPreview} durationInFrames={PRICED_PREVIEW_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="HS-Preview-FourQuietTests" component={FourTestsPreview} durationInFrames={FOUR_PREVIEW_FRAMES} fps={60} width={1080} height={1920} />
    <Folder name="HS-Shots">
      <Composition id="HS-Shot-PriceTag" component={PriceTagShot} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-PriceCard" component={PriceCardShot} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Box" component={BoxShot} durationInFrames={240} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Furnace" component={FurnaceShot} durationInFrames={480} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-DoorShut" component={DoorShutShot} durationInFrames={420} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Vitrine" component={VitrineShot} durationInFrames={420} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Waiting" component={WaitingShot} durationInFrames={480} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Standoff" component={StandoffShot} durationInFrames={420} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-StandoffClose" component={StandoffCloseShot} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Silence" component={SilenceShot} durationInFrames={420} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Dining" component={DiningShot} durationInFrames={420} fps={60} width={1080} height={1920} />
      <Composition id="HS-Shot-Book" component={BookShot} durationInFrames={360} fps={60} width={1080} height={1920} />
    </Folder>
    <Folder name="HS-Diagrams">
      <Composition id="HS-Diagram-Timer" component={DiagTimer} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Diagram-Meter" component={DiagMeter} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Diagram-Inversion" component={DiagInversion} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Diagram-SplitFigures" component={DiagSplitFigures} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Diagram-SplitBars" component={DiagSplitBars} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Diagram-Trend" component={DiagTrend} durationInFrames={300} fps={60} width={1080} height={1920} />
      <Composition id="HS-Diagram-Rule" component={DiagRule} durationInFrames={300} fps={60} width={1080} height={1920} />
    </Folder>
    <Folder name="HS-Dev">
      <Composition id="HS-Dev-Reel" component={Reel} durationInFrames={REEL_FRAMES} fps={60} width={1080} height={1920} />
      <Composition id="HS-Dev-Sit" component={SitTest} durationInFrames={SIT_FRAMES} fps={60} width={1080} height={1920} />
      <Still id="HS-Dev-WalkSheet" component={WalkSheet} width={1920} height={2160} />
    </Folder>
    <Composition id="HS-Slate" component={Slate} durationInFrames={120} fps={60} width={1080} height={1920} />
  </Folder>
);
