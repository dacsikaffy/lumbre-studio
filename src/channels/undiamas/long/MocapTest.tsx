/**
 * Motion-library test (visual upgrade phase 3): Leo, full body, playing each baked Mixamo clip for `each` s with
 * its name on screen. Seated clips sit on the studio chair.
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {CamPath} from '../../../world3d/camera';
import {FRONT, LeoStage, leoRig} from '../ff/Shots';
import {FILM, FILM_GRADE} from '../ff/film';
import {SEATED, mocap, type ClipName} from '../mocap';
import '../characters/cast';

type V3 = [number, number, number];
export const MOCAP_TEST_CLIPS: ClipName[] = ['Breathing_Idle', 'Talking', 'Talking_1', 'Talking_2', 'Pointing', 'Angry_Point', 'Shrugging', 'Surprised', 'Thoughtful_Head_Nod', 'Clapping', 'Sitting_Idle', 'Typing', 'Walking'];

const Label: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', fontFamily: 'Inter Tight, Arial', fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,0.8)'}}>{text}</div>
);

const One: React.FC<{clip: ClipName; film: boolean}> = ({clip, film}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const seated = SEATED.includes(clip);
  const at: V3 = seated ? [0, 0, -0.75] : FRONT;
  const path = new CamPath({pos: [at[0] + 0.15, 1.05, at[2] + 3.1], target: [at[0], seated ? 0.75 : 0.92, at[2]], fov: 42, aperture: 0}, 0).hold(10);
  return (
    <AbsoluteFill>
      <LeoStage
        set="udm-studio"
        variant={film ? 'hero' : 'night'}
        offset={0}
        film={film ? FILM['udm-studio-hero'] : undefined}
        grade={film ? FILM_GRADE : undefined}
        path={path}
        cast={(t) => {
          const m = mocap(clip, t);
          return [{at: [at[0] + m.sway, 0, at[2]] as V3, height: 1.75, facing: [0, 0, 2] as V3, rig: leoRig({...m.rig, ...(seated ? {sit: 1} : {}), face: {expr: 'smug', gaze: m.gaze}} as never)}];
        }}
      />
      <Label text={`${clip.replace(/_/g, ' ')}  ·  ${(frame / fps).toFixed(1)} s`} />
    </AbsoluteFill>
  );
};

export const MocapTest: React.FC<{clips?: ClipName[]; each?: number; film?: boolean}> = ({clips = MOCAP_TEST_CLIPS, each = 3, film = false}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {clips.map((c, i) => (
        <Sequence key={c} from={Math.round(i * each * fps)} durationInFrames={Math.round(each * fps)}>
          <One clip={c} film={film} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
