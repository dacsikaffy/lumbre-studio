import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {ScriptData} from '../data/types';
import {MainCanvas} from '../components/MainCanvas';
import {FigmaCaption, getActiveBlockIndex} from '../components/FigmaCaption';
import {StepCoins} from '../components/StepCoins';
import {VersePill, getActiveVerse} from '../components/VersePill';
import {SceneLayer} from './SceneLayer';
import {clamp01, easeInOut} from '../utils/animation';

export type MainVideoProps = {script: ScriptData};

/**
 * Composición principal. Cada capa es una función pura del frame:
 *   escenas (metáforas + personajes) → viñeta → HUD de monedas → subtítulos → cita.
 * En el último `loop.bridgeSeconds` cada overlay hace crossfade hacia su estado del
 * frame 0 (salvo que ya sea idéntico), para un loop invisible.
 */
export const MainVideo: React.FC<MainVideoProps> = ({script}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const totalSeconds = durationInFrames / fps;

  const bridgeFrames = script.loop.enabled ? Math.min(durationInFrames - 1, Math.round(script.loop.bridgeSeconds * fps)) : 0;
  const p = bridgeFrames > 0 ? clamp01((frame - (durationInFrames - bridgeFrames)) / bridgeFrames) : 0;
  const e = easeInOut(p);

  const sameCaption = getActiveBlockIndex(script.captions, t) === getActiveBlockIndex(script.captions, 0);
  const vNow = getActiveVerse(script.verses, t);
  const vZero = getActiveVerse(script.verses, 0);
  const sameVerse = (vNow?.reference ?? null) === (vZero?.reference ?? null);

  return (
    <MainCanvas
      overlay={
        <>
          <StepCoins config={script.steps} time={t} fps={fps} opacity={1 - e} />
          {e > 0 && <StepCoins config={script.steps} time={0} fps={fps} opacity={e} />}

          <FigmaCaption blocks={script.captions} time={t} fps={fps} opacity={sameCaption ? 1 : 1 - e} />
          {e > 0 && !sameCaption && <FigmaCaption blocks={script.captions} time={0} fps={fps} opacity={e} />}

          <VersePill verse={vNow} time={t} fps={fps} totalSeconds={totalSeconds} opacity={sameVerse ? 1 : 1 - e} />
          {e > 0 && !sameVerse && <VersePill verse={vZero} time={0} fps={fps} totalSeconds={totalSeconds} opacity={e} />}
        </>
      }
    >
      <SceneLayer scenes={script.scenes} frame={frame} fps={fps} total={durationInFrames} bridgeFrames={bridgeFrames} />
    </MainCanvas>
  );
};
