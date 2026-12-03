/**
 * VIDEO 3D (fase 5): una lista de planos 3D (set + recorrido de cámara + elenco) bajo la MISMA capa del canal
 * que los videos 2D (RelationshipRulesVideo con `world`): gancho cinético, subtítulos, monedas, re-gancho,
 * burbuja de comentario, versículo, música con ducking y loop.
 *
 * Tiempo: cada plano vive en su <Sequence> → dentro, `t` (cámara, elenco, caras) es LOCAL al inicio del plano.
 * Transiciones de entrada: 'cut' · 'dissolve' (el plano anterior sigue debajo) · 'flash' (destello cálido) ·
 * 'whip' (latigazo: barrido lateral con desenfoque de movimiento a ambos lados del corte).
 * 'memory' = recuerdo: desaturado, frío y con bordes blancos suaves.
 */
import React from 'react';
import {AbsoluteFill, Freeze, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ScriptData} from '../data/types';
import {RelationshipRulesVideo} from '../scenes/RelationshipRulesVideo';
import {Stage3D, type Actor3D} from './Stage3D';
import type {CamPath} from './camera';
import {SETS, setVariant, shadowsOf, type SetName} from './sets';
import {Sound3D} from './sound3d';
import {InsertView, type InsertSpec} from './Inserts';
import {Weather, withMood, type Mood, type WeatherSpec} from './kits';
import {Bus, LightFx, type BusSpec, type LightFxSpec} from './Bus';

export type {SetName} from './sets';

export interface Shot3D {
  id: string;
  /** Segundos absolutos del video. */
  start: number;
  end: number;
  set: SetName;
  /** Variante del set (hora, clima, ocasión): ver SETS[set].variants. Por defecto la primera. */
  variant?: string;
  /** Recorrido de cámara en tiempo LOCAL (0 = inicio del plano). */
  path: CamPath;
  /** Elenco en tiempo LOCAL. */
  cast: (t: number) => Actor3D[];
  memory?: boolean;
  /** Sin figurantes del set en este plano. */
  noExtras?: boolean;
  /** Plano de detalle (pantalla del móvil, reloj, anillo, Biblia, manos) sobre el set desenfocado. */
  insert?: InsertSpec;
  in?: 'cut' | 'dissolve' | 'flash' | 'whip';
  /** Duración de la transición de entrada (s). */
  inDur?: number;
  /** Clima añadido a este plano (lluvia, neblina, hojas, pétalos, luciérnagas), con su sonido. */
  weather?: WeatherSpec;
  /** Ánimo de luz: etalonaje que se mezcla encima del del set (golden, blue, overcast, tense, hope, intimate). */
  mood?: Mood;
  /** Ajustes de etalonaje de este plano (encima del set y del ánimo), p. ej. `{brightness: 1.15}` en la apertura. */
  grade?: import('./Stage3D').Grade3D;
  /** Autobús en el plano (posición, cuándo se cierran las puertas y cuándo arranca). */
  bus?: BusSpec;
  /** El autobús pasa DELANTE de algún personaje (se redibuja en la capa fg). Por defecto no. */
  busFront?: boolean;
  /** Luces que se encienden en el plano (halo + haz), p. ej. una puerta que se abre. */
  lights?: LightFxSpec[];
  /** Golpe de sonido al empezar el plano (también en el frame 0: el primer plano del video lo debería llevar). */
  hit?: boolean;
}

const ShotView: React.FC<{shot: Shot3D}> = ({shot}) => {
  const v = setVariant(shot.set, shot.variant);
  const def = SETS[shot.set] as import('./sets').SetDef;
  const L = def.look(v);
  const extra = (
    <>
      {shot.weather && <Weather spec={shot.weather} />}
      {shot.bus && <Bus spec={shot.bus} />}
      {(shot.lights ?? []).map((l, i) => (
        <LightFx key={i} spec={l} />
      ))}
    </>
  );
  const hasExtra = !!(shot.weather || shot.bus || shot.lights?.length);
  const S = {...L, grade: {...withMood(L.grade, shot.mood), ...(shot.grade ?? {})}, node: () => (hasExtra ? <>{def.node(v)}{extra}</> : def.node(v))};
  // clima y autobús también DELANTE de los personajes (la capa fg respeta su profundidad)
  const fgSet = def.fg?.(v);
  const busFg = shot.bus && shot.busFront;
  const fg = shot.weather || busFg ? <>{fgSet}{shot.weather && <Weather spec={shot.weather} />}{busFg && <Bus spec={shot.bus!} />}{fgSet ? null : def.lightsOnly?.(v) ?? <ambientLight intensity={0.9} />}</> : fgSet;
  const extras = def.extras?.(v);
  const stage = shot.insert ? (
    <InsertView spec={shot.insert} background={<Stage3D path={shot.path} set={S.node()} fog={S.fog} light={S.light} cast={() => []} grade={S.grade} />} />
  ) : (
    <Stage3D path={shot.path} set={S.node()} fog={S.fog} light={S.light} cast={shot.cast} grade={S.grade} foreground={fg} extras={shot.noExtras ? undefined : extras} shadows={shadowsOf(L)} bloom={L.bloom} />
  );
  if (!shot.memory) return stage;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'saturate(0.55) brightness(1.04) contrast(0.95)'}}>{stage}</AbsoluteFill>
      <AbsoluteFill style={{background: '#5A7BE0', opacity: 0.22, mixBlendMode: 'color'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 62% at 50% 46%, rgba(255,255,255,0) 60%, rgba(230,236,255,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Plano con su transición de entrada (opacidad o barrido) y el destello/latigazo de salida. */
const ShotLayer: React.FC<{shot: Shot3D; next?: Shot3D}> = ({shot, next}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = shot.end - shot.start;
  const inDur = shot.inDur ?? (shot.in === 'whip' ? 0.16 : shot.in === 'flash' ? 0.3 : 0.4);
  let opacity = 1;
  let dx = 0;
  let blur = 0;
  if (shot.in === 'dissolve' && t < inDur) opacity = t / inDur;
  if (shot.in === 'whip' && t < inDur) {
    const k = 1 - t / inDur;
    dx = -1100 * k * k;
    blur = 60 * k;
  }
  const nDur = next?.inDur ?? 0.16;
  if (next?.in === 'whip' && t > dur - nDur) {
    const k = (t - (dur - nDur)) / nDur;
    dx = 1100 * k * k;
    blur = 60 * k;
  }
  // el plano saliente sigue dibujándose debajo durante el fundido del entrante
  const body = <ShotView shot={shot} />;
  return (
    <AbsoluteFill style={{opacity}}>
      {blur > 0.5 ? (
        <>
          <svg width={0} height={0} style={{position: 'absolute'}}>
            <filter id={`v3d-whip-${shot.id}`} x="-20%" y="-5%" width="140%" height="110%">
              <feGaussianBlur stdDeviation={`${blur.toFixed(1)} 0`} edgeMode="duplicate" />
            </filter>
          </svg>
          <AbsoluteFill style={{transform: `translateX(${dx}px)`, filter: `url(#v3d-whip-${shot.id})`}}>{body}</AbsoluteFill>
        </>
      ) : (
        body
      )}
    </AbsoluteFill>
  );
};

/** Envolvente del pico: entra en ~0.07 s y se va en ~0.7 s (como el punch de la cámara 2D). */
const peakEnv = (dt: number) => (dt < 0 ? 0 : (1 - Math.exp(-dt * 30)) * Math.exp(-dt * 3.2));

export const World3D: React.FC<{shots: Shot3D[]; total: number; bridgeSeconds: number; roomTrack?: string; sound?: boolean; peaks?: ScriptData['peaks']}> = ({shots, total, bridgeSeconds, roomTrack, sound = true, peaks = []}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // destellos cálidos de las transiciones 'flash' (pico en el corte)
  let flash = 0;
  for (const s of shots) {
    if (s.in !== 'flash') continue;
    const d = s.inDur ?? 0.3;
    const x = t - s.start;
    if (x > -d && x < d) flash = Math.max(flash, 1 - Math.abs(x) / d);
  }
  const bridge = Math.max(0, (t - (total - bridgeSeconds)) / bridgeSeconds);
  // picos del arco: punch de cámara (zoom rápido que vuelve) + pulso de luz cálida
  // (pulso frío y neutro en los picos normales —a menudo son frases de dolor—; dorado y cálido en el giro)
  let pk = 0;
  let warm = false;
  for (const p of peaks) {
    const dt = t - p.at;
    if (dt >= 0 && dt < 1.6) {
      const v = p.strength * peakEnv(dt);
      if (v > pk) {
        pk = v;
        warm = p.strength > 1;
      }
    }
  }
  return (
    <AbsoluteFill style={{background: '#0b0a14'}}>
      <AbsoluteFill style={pk > 0.005 ? {transform: `scale(${1 + 0.055 * pk})`} : undefined}>
      {shots.map((s, i) => {
        const next = shots[i + 1];
        // si el siguiente entra con fundido, este plano se alarga por debajo
        const tail = next?.in === 'dissolve' ? (next.inDur ?? 0.4) : 0;
        const from = Math.round(s.start * fps);
        const to = Math.round((s.end + tail) * fps);
        return (
          <Sequence key={s.id} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
            <ShotLayer shot={s} next={next} />
          </Sequence>
        );
      })}
      </AbsoluteFill>
      {pk > 0.01 && (
        <AbsoluteFill
          style={{
            background: warm
              ? 'radial-gradient(ellipse 75% 60% at 50% 42%, #FFE3A8 0%, rgba(255,214,150,0.35) 55%, rgba(255,200,140,0) 100%)'
              : 'radial-gradient(ellipse 80% 65% at 50% 42%, #EEF2FF 0%, rgba(220,228,255,0.25) 55%, rgba(220,228,255,0) 100%)',
            mixBlendMode: 'screen',
            opacity: Math.min(0.32, (warm ? 0.2 : 0.12) * pk),
          }}
        />
      )}
      {flash > 0.01 && <AbsoluteFill style={{background: '#FFF1D6', opacity: flash * flash}} />}
      {sound && <Sound3D shots={shots} total={total} roomTrack={roomTrack} />}
      {/* loop: en el último tramo vuelve el primer frame del video */}
      {bridge > 0 && (
        <AbsoluteFill style={{opacity: bridge * bridge * (3 - 2 * bridge)}}>
          <Freeze frame={0}>
            <ShotView shot={shots[0]} />
          </Freeze>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** El video completo: mundo 3D + capa del canal. */
export const Video3D: React.FC<{script: ScriptData; shots: Shot3D[]; total: number; roomTrack?: string; layers?: 'all' | 'video' | 'audio'; overlays?: boolean}> = ({script, shots, total, roomTrack, layers, overlays}) => (
  <RelationshipRulesVideo
    script={script}
    layers={layers}
    overlays={overlays}
    world={<World3D shots={shots} total={total} roomTrack={roomTrack} sound={layers !== 'video'} peaks={script.peaks} bridgeSeconds={script.loop.enabled ? script.loop.bridgeSeconds : 0} />}
  />
);
