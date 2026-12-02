/**
 * HS-Scene-Lounge (10 s): a slow push past a heavy drape into a private lounge. The Seated Power Figure
 * turns a page of his paper; The Patron, silhouetted against the blind-sliced window, takes a sip.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer, Stage, drift, type Cam} from '../camera';
import {PATRON, SEATED} from '../characters/cast';
import {pageTurn, sip, track} from '../characters/gestures';
import {breathe, easeInOut, poseAt, stateAt} from '../characters/motion';
import {PaperFinish} from '../finish';
import {LoungeBack, LoungeFront, SideTable} from '../sets/Lounge';
import {Captions, previewWords} from '../captions';
import {HS} from '../style';
import {Actor} from './Actor';

export const LOUNGE_SCENE_FRAMES = 600;

/** Placeholder line until the narration exists (evenly paced, not Whisper). */
const CAPTION_PREVIEW = previewWords('A Birkin is never simply sold. It is *allocated* — to clients with the right history.', 0.8, 2.5);

/** The shot itself (set, cast, camera): no captions or print finish, so a video can sequence it. */
export const LoungeShot: React.FC = () => {
  const frame = useCurrentFrame();
  const seatTrack = useMemo(() => track(pageTurn(70), pageTurn(400)), []);
  const patTrack = useMemo(() => sip(170), []);
  const sp = breathe(poseAt(seatTrack, frame), frame, 60, 1.3, 0.7);
  const pp = breathe(poseAt(patTrack, frame), frame, 60, 0.2);
  const p = easeInOut(frame / LOUNGE_SCENE_FRAMES);
  const cam: Cam = drift({x: 300 + 90 * p, y: -760 + 30 * p, zoom: 0.74 * (1 + 0.2 * p)}, frame);
  return (
    <AbsoluteFill style={{background: HS.espresso}}>
      <Stage cam={cam} bg={HS.espresso}>
        <LoungeBack frame={frame} />
        <Layer d={1}>
          <g transform="translate(-250 0)">
            <SideTable x={0} />
          </g>
          <Actor a={SEATED} id="sp" x={40} pose={sp} st={stateAt(seatTrack, frame)} />
          <Actor a={PATRON} id="pat" x={860} pose={pp} st={stateAt(patTrack, frame)} backlit={{depth: 0.5, rim: 6, side: 'right'}} />
        </Layer>
        <LoungeFront x={-40} />
      </Stage>
    </AbsoluteFill>
  );
};

/** Standalone preview: the shot with placeholder captions and the print finish. */
export const LoungeScene: React.FC = () => (
  <AbsoluteFill>
    <LoungeShot />
    <Captions words={CAPTION_PREVIEW} style={{plate: 'paper', y: 1470}} />
    <PaperFinish seed={9} grain={0.13} ink={0.08} />
  </AbsoluteFill>
);
