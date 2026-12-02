/**
 * HauteSaint channel: all its compositions live under the "HauteSaint" folder in Remotion Studio.
 * Rules for this channel: src/channels/hautesaint/CLAUDE.md. Shared engine map: docs/ENGINE.md.
 *
 * Add each new video's <Composition> here (ids prefixed `HS-`, e.g. `HS-FirstVideo`).
 */
import React from 'react';
import {AbsoluteFill, Composition, Folder, interpolate, useCurrentFrame} from 'remotion';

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

export const HauteSaintCompositions: React.FC = () => (
  <Folder name="HauteSaint">
    <Composition id="HS-Slate" component={Slate} durationInFrames={120} fps={60} width={1080} height={1920} />
  </Folder>
);
