/**
 * Un Día Más channel: all its compositions live under the "UnDiaMas" folder in Remotion Studio.
 * Rules for this channel: src/channels/undiamas/CLAUDE.md. Shared engine map: docs/ENGINE.md.
 *
 * Add each new video's <Composition> here (ids prefixed `UDM-`, e.g. `UDM-PrimerVideo`).
 */
import React from 'react';
import {AbsoluteFill, Composition, Folder, interpolate, useCurrentFrame} from 'remotion';
import {LookTest} from './LookTest';
import {Avatar} from './Avatar';
import {UdmFrames} from './ff/Frames';
import {ThumbAutopilot, ThumbDay47, ThumbDirtyTrick, ThumbOneSecond} from './ff/Thumb';
import {OneSecond, ONE_SECOND_FRAMES} from './videos/OneSecond';
import {DirtyTrick, DIRTY_TRICK_FRAMES} from './videos/DirtyTrick';
import {FramingTest} from './long/FramingTest';
import {AutomationLong, AUTOMATION_FRAMES, SoundTrack as AutomationSound} from './videos/AutomationLong';
import {Autopilot, AUTOPILOT_FRAMES, AutopilotSound} from './videos/Autopilot';
import {Day47, DAY47_FRAMES, Day47Sound} from './videos/Day47';
import {LookDev} from './long/LookDev';
import {LookDevStudio} from './long/LookDevStudio';
import {MOCAP_TEST_CLIPS, MocapTest} from './long/MocapTest';
import {ThumbAutomationA, ThumbAutomationB} from './long/Thumb16';
import {WorldTest, WORLD_TEST_FRAMES} from './long/WorldTest';
import './characters/cast';
import {withSafeProbe} from '../../qa/SafeProbe';

// Shorts measured by the safe-zone QA (`node scripts/safe-zone.mjs <id>`): wrap every new vertical video the same way.
const OneSecondV = withSafeProbe(OneSecond);
const DirtyTrickV = withSafeProbe(DirtyTrick);
const AutopilotV = withSafeProbe(Autopilot);
const Day47V = withSafeProbe(Day47);

/** Placeholder slate: proves the channel is wired into the studio and the render pipeline. Delete once real videos exist. */
const Slate: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#0E0F12', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity: o, color: '#F2F2EE', fontFamily: 'sans-serif', fontWeight: 900, fontSize: 110, letterSpacing: 2}}>UN DÍA MÁS</div>
    </AbsoluteFill>
  );
};

export const UnDiaMasCompositions: React.FC = () => (
  <Folder name="UnDiaMas">
    <Composition id="UDM-Slate" component={Slate} durationInFrames={120} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Avatar" component={Avatar} durationInFrames={1} fps={60} width={1080} height={1080} />
    <Composition id="UDM-Frames" component={UdmFrames} durationInFrames={60} fps={60} width={1080} height={1920} defaultProps={{which: 'plate' as const}} />
    <Composition id="UDM-OneSecond" component={OneSecondV} durationInFrames={ONE_SECOND_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="UDM-DirtyTrick" component={DirtyTrickV} durationInFrames={DIRTY_TRICK_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Thumb-DirtyTrick" component={ThumbDirtyTrick} durationInFrames={60} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Autopilot" component={AutopilotV} durationInFrames={AUTOPILOT_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Autopilot-Sound" component={AutopilotSound} durationInFrames={AUTOPILOT_FRAMES} fps={60} width={320} height={180} />
    <Composition id="UDM-Day47" component={Day47V} durationInFrames={DAY47_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Thumb-Day47" component={ThumbDay47} durationInFrames={60} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Day47-Sound" component={Day47Sound} durationInFrames={DAY47_FRAMES} fps={60} width={320} height={180} />
    <Composition id="UDM-Thumb-Autopilot" component={ThumbAutopilot} durationInFrames={60} fps={60} width={1080} height={1920} />
    <Composition id="UDM-LookDev-Old" component={LookDev} defaultProps={{film: false}} durationInFrames={300} fps={60} width={1080} height={1920} />
    <Composition id="UDM-LookDev-Film" component={LookDev} defaultProps={{film: true}} durationInFrames={300} fps={60} width={1080} height={1920} />
    <Composition id="UDM-LookDev-HeroRaw" component={LookDev} defaultProps={{film: false, hero: true}} durationInFrames={300} fps={60} width={1080} height={1920} />
    <Composition id="UDM-LookDev-Studio-Old" component={LookDevStudio} defaultProps={{hero: false}} durationInFrames={300} fps={60} width={1080} height={1920} />
    <Composition id="UDM-LookDev-Studio-Hero" component={LookDevStudio} defaultProps={{hero: true}} durationInFrames={300} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Mocap-Test" component={MocapTest} defaultProps={{each: 3, film: false}} durationInFrames={MOCAP_TEST_CLIPS.length * 180} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Thumb-OneSecond" component={ThumbOneSecond} durationInFrames={60} fps={60} width={1080} height={1920} />
    <Composition id="UDM-Long-FramingTest" component={FramingTest} durationInFrames={8} fps={60} width={1920} height={1080} />
    <Composition id="UDM-Automation" component={AutomationLong} durationInFrames={AUTOMATION_FRAMES} fps={60} width={1920} height={1080} />
    {/* sound only (mix checks without rendering the 3D) */}
    <Composition id="UDM-Automation-Sound" component={AutomationSound} durationInFrames={AUTOMATION_FRAMES} fps={60} width={320} height={180} />
    <Composition id="UDM-WorldTest" component={WorldTest} durationInFrames={WORLD_TEST_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="UDM-Thumb-Automation-A" component={ThumbAutomationA} durationInFrames={60} fps={60} width={1920} height={1080} />
    <Composition id="UDM-Thumb-Automation-B" component={ThumbAutomationB} durationInFrames={60} fps={60} width={1920} height={1080} />
    <Composition id="UDM-LookTest" component={LookTest} durationInFrames={480} fps={60} width={1080} height={1920} />
  </Folder>
);
