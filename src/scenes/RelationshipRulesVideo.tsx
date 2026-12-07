import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ScriptData} from '../data/types';
import {MainCanvas} from '../components/MainCanvas';
import {AmbientDust} from '../components/AmbientDust';
import {CameraRig} from '../components/CameraRig';
import {FigmaCaption, getActiveBlockIndex} from '../components/FigmaCaption';
import {StepCoins} from '../components/StepCoins';
import {VersePill, getActiveVerse} from '../components/VersePill';
import {SoundDesign} from '../components/SoundDesign';
import {SafeZoneOverlay} from '../components/SafeZoneOverlay';
import {HookTitle, RehookTag} from '../components/HookTitle';
import {CinemaCaption, CinemaPointPop} from '../components/CinemaCaption';
import {CommentPrompt} from '../components/CommentPrompt';
import {SceneLayer} from './SceneLayer';
import {MUSIC_SRC, NARRATION_SRC, musicVolumeAt} from '../data/soundCues';
import {collectEvents} from '../engine/collectEvents';
import {cuesFromEvents} from '../engine/soundMap';
import {shakesFromEvents} from '../engine/cameraMap';
import {cameraAt, punchesFromEvents} from '../engine/camera';
import {CastContext} from '../characters/castContext';
import {clamp01, easeInOut} from '../utils/animation';
import {buildDuckingCurve} from '../utils/audio';
import {MIX} from '../engine/soundMap';

/** Subtítulos del layout 'center': centro en y 1240 (tercio medio-bajo), algo más grandes y estrechos (botones laterales). */
export const CENTER_CAPTION = {centerY: 1240, fontSize: 66, maxWidth: 820};

export type RelationshipRulesVideoProps = {
  script: ScriptData;
  /**
   * 'all' (por defecto) = imagen + audio. Para renders en equipos con poca RAM:
   * 'video' = sólo imagen (sin cargar los ~50 clips de audio), 'audio' = sólo la mezcla.
   */
  layers?: 'all' | 'video' | 'audio';
  /** Muestra las zonas que tapa la interfaz de TikTok/Reels/Shorts (sólo para revisar en Studio). */
  debugSafeZones?: boolean;
  /** false = sin subtítulos, monedas ni versículo (miniaturas). */
  overlays?: boolean;
  /**
   * Mundo propio en lugar de las escenas 2D (videos 3D, src/world3d/Video3D.tsx): se dibuja bajo la misma
   * capa del canal (gancho, subtítulos, monedas, re-gancho, comentario, versículo) y con la misma mezcla de audio.
   */
  world?: React.ReactNode;
};

/**
 * "4 pruebas de que te aman de verdad" — video completo.
 * Capas (de atrás hacia delante):
 *   fondo + grilla → polvo luminoso → [cámara: escenas con dolly + shake] → viñeta
 *   → HUD de monedas → subtítulos Figma → cita bíblica.  +  mezcla de audio multicapa.
 * El último `loop.bridgeSeconds` (45 frames) devuelve cada capa a su estado del frame 0.
 */
export const RelationshipRulesVideo: React.FC<RelationshipRulesVideoProps> = ({script, layers = 'all', debugSafeZones = false, overlays = true, world}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const totalSeconds = durationInFrames / fps;

  // Línea de tiempo por eventos: escenas y overlays declaran qué pasa; de ahí salen sonido y cámara.
  const events = useMemo(() => collectEvents(script, durationInFrames, {world3d: !!world}), [script, durationInFrames, world ? 1 : 0]);
  const cues = useMemo(() => cuesFromEvents(events, fps, durationInFrames), [events, fps, durationInFrames]);
  const shakes = useMemo(() => shakesFromEvents(events), [events]);
  const punches = useMemo(() => punchesFromEvents(events), [events]);
  const camera = cameraAt(frame, fps, script.camera, punches);

  const bridgeFrames = script.loop.enabled ? Math.min(durationInFrames - 1, Math.round(script.loop.bridgeSeconds * fps)) : 0;
  const p = bridgeFrames > 0 ? clamp01((frame - (durationInFrames - bridgeFrames)) / bridgeFrames) : 0;
  const e = easeInOut(p);

  // Con gancho, los subtítulos esperan a que se vaya el título (la primera frase ya está en pantalla).
  const hook = script.hook;
  const captionAt = (time: number) => (hook && time < (hook.captionsFrom ?? hook.until) ? -1 : getActiveBlockIndex(script.captions, time));
  const sameCaption = captionAt(t) === captionAt(0);
  const showCaption = captionAt(t) >= 0;
  const vNow = getActiveVerse(script.verses, t);
  const vZero = getActiveVerse(script.verses, 0);
  const sameVerse = (vNow?.reference ?? null) === (vZero?.reference ?? null);

  // Audio por video (script.audio); si trae envolvente de voz, la música hace ducking real.
  const ducking = useMemo(
    () => (script.audio?.envelopeDb ? buildDuckingCurve(script.audio.envelopeDb, {duckedVolume: MIX.music, openVolume: MIX.musicInPauses, totalFrames: durationInFrames}) : null),
    [script.audio?.envelopeDb, durationInFrames],
  );
  const baseMusic = ducking ? (f: number) => ducking[Math.max(0, Math.min(ducking.length - 1, Math.round(f)))] ?? 0 : musicVolumeAt;
  // Dinámica de la música (subida al re-gancho, silencio antes del clímax, crecida) × ganancia de la pista.
  const dyn = script.audio?.dynamics ?? [];
  const musicGain = script.audio?.musicGain ?? 1;
  const dynDb = (sec: number) => {
    if (!dyn.length || sec <= dyn[0].at) return dyn.length ? dyn[0].db : 0;
    for (let i = 1; i < dyn.length; i++) {
      if (sec <= dyn[i].at) {
        const a = dyn[i - 1];
        const b = dyn[i];
        const p = (sec - a.at) / Math.max(1e-6, b.at - a.at);
        const s = p * p * (3 - 2 * p);
        return a.db + (b.db - a.db) * s;
      }
    }
    return dyn[dyn.length - 1].db;
  };
  const musicVolume = (f: number) => Math.min(1, baseMusic(f) * musicGain * Math.pow(10, dynDb(f / fps) / 20));
  const sound = (
    <SoundDesign
      narration={script.audio?.narration ?? NARRATION_SRC}
      music={script.audio?.music ?? MUSIC_SRC}
      musicVolume={musicVolume}
      cues={cues}
      durationInFrames={durationInFrames}
    />
  );
  // Posición de textos (ver ScriptData.layout).
  const centerLayout = script.layout === 'center';
  const cinema = script.overlay === 'cinema';
  const cap = {captionStyle: script.captionStyle, accent: script.captionAccent, ...(centerLayout ? CENTER_CAPTION : {})};
  const pill = centerLayout ? {top: 250} : {};
  if (layers === 'audio') return <AbsoluteFill style={{background: '#000'}}>{sound}</AbsoluteFill>;

  return (
    <AbsoluteFill>
      <MainCanvas
        overlay={
          !overlays ? null : <>
            {cinema ? (
              <>
                <CinemaPointPop steps={script.steps} time={t} fps={fps} />
                <CinemaCaption blocks={script.captions} time={t} fps={fps} opacity={1 - e} accent={script.captionAccent} />
                {e > 0 && <CinemaCaption blocks={script.captions} time={0} fps={fps} opacity={e} accent={script.captionAccent} />}
                {script.comment && <CommentPrompt {...script.comment} time={t} fps={fps} opacity={1 - e} />}
              </>
            ) : (
              <>
              <StepCoins config={script.steps} time={t} fps={fps} opacity={1 - e} />
              {e > 0 && <StepCoins config={script.steps} time={0} fps={fps} opacity={e} />}

              {showCaption && <FigmaCaption {...cap} blocks={script.captions} time={t} fps={fps} opacity={sameCaption ? 1 : 1 - e} />}
              {e > 0 && !sameCaption && captionAt(0) >= 0 && <FigmaCaption {...cap} blocks={script.captions} time={0} fps={fps} opacity={e} />}

              {hook && <HookTitle title={hook.title} words={hook.words} until={hook.until} badge={hook.badge} time={t} fps={fps} />}
              {hook && e > 0 && <HookTitle title={hook.title} words={hook.words} until={hook.until} badge={hook.badge} time={0} fps={fps} opacity={e} />}
              {script.rehook && <RehookTag {...script.rehook} time={t} />}
              {script.comment && <CommentPrompt {...script.comment} time={t} fps={fps} opacity={1 - e} />}

              <VersePill {...pill} verse={vNow} time={t} fps={fps} totalSeconds={totalSeconds} opacity={sameVerse ? 1 : 1 - e} />
              {e > 0 && !sameVerse && <VersePill {...pill} verse={vZero} time={0} fps={fps} totalSeconds={totalSeconds} opacity={e} />}
              </>
            )}
          </>
        }
      >
        {world ?? (
          <>
            <AmbientDust count={40} />
            <CastContext.Provider value={script.cast ?? 'robe'}>
              <CameraRig frame={frame} fps={fps} shakes={shakes} camera={camera}>
                <SceneLayer scenes={script.scenes} frame={frame} fps={fps} total={durationInFrames} bridgeFrames={bridgeFrames} dollyAmount={0.05} focus={camera.focus} camZoom={1.02 * camera.zoom} />
              </CameraRig>
            </CastContext.Provider>
          </>
        )}
      </MainCanvas>

      {layers === 'all' && sound}
      {debugSafeZones && <SafeZoneOverlay />}
    </AbsoluteFill>
  );
};
