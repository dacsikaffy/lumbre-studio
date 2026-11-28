import React from 'react';
import type {RigConfig, SceneTiming} from '../../data/types';
import {SvgStage} from '../SvgStage';
import {SilhouetteRig, getRigAnchors} from '../SilhouetteRig';
import {GlowFilter} from '../GlowFilter';
import {useSvgId} from '../../utils/svg';
import {bezier2, clamp01, decay, loopPhase, progress, randRange, springAt, type Point} from '../../utils/animation';
import {COLORS} from '../../utils/theme';

export type SpeechMode = 'harsh' | 'gentle';

/** Ráfaga de proyectiles. `firstHitSec` = segundo LOCAL en que impacta el primero (se lanza antes). */
export interface SpeechVolley {
  mode: SpeechMode;
  firstHitSec: number;
  count: number;
  everySec: number;
}

export interface SpeechProjectilesProps {
  /** Modo simple (flujo continuo) si no se pasan `volleys`. */
  mode?: SpeechMode;
  speaker?: RigConfig;
  receiver?: RigConfig;
  everySec?: number;
  flightFrames?: number;
  startSec?: number;
  /** Ráfagas sincronizadas a palabras del guion (tiene prioridad sobre `mode`). */
  volleys?: SpeechVolley[];
  /** Impactos duros para la grieta total. */
  hitsToMax?: number;
  /** Impactos suaves para sanar del todo. */
  healHits?: number;
  /** Grieta inicial del receptor (útil si sólo hay modo 'gentle'). */
  receiverStartCrack?: number;
  /** Ventana [inicio, fin] (s locales) en la que el emisor está "enojado" (tinte rojo, se inclina). */
  angerSec?: [number, number];
}

const DEFAULT_SPEAKER: RigConfig = {role: 'male', x: 280, y: 1440, scale: 0.95, rightArmAngle: 55, rightElbow: 30};
const DEFAULT_RECEIVER: RigConfig = {role: 'female', x: 800, y: 1440, scale: 0.92, flipHorizontal: true};

interface Shot {
  mode: SpeechMode;
  launch: number;
  seed: string;
}

/** Palabras como proyectiles: duras (púas que agrietan) o suaves (luz que sana). */
export const SpeechProjectiles: React.FC<SpeechProjectilesProps & {timing: SceneTiming}> = ({
  timing,
  mode = 'harsh',
  speaker = DEFAULT_SPEAKER,
  receiver = DEFAULT_RECEIVER,
  everySec = 0.45,
  flightFrames = 38,
  startSec = 0.25,
  volleys,
  hitsToMax = 5,
  healHits = 5,
  receiverStartCrack,
  angerSec,
}) => {
  const {frame, fps, durationInFrames, globalFrame, loopTotal, skipIntro} = timing;
  const harshGlow = useSvgId('sp-glow-h');
  const gentleGlow = useSvgId('sp-glow-g');
  const orbId = useSvgId('sp-orb');

  const intro = skipIntro ? 1 : springAt(frame, fps, 0);
  const breathe = loopPhase(globalFrame, loopTotal, 180);

  // Programa de disparos
  const shots: Shot[] = [];
  if (volleys && volleys.length) {
    volleys.forEach((v, vi) => {
      for (let k = 0; k < v.count; k++) {
        shots.push({mode: v.mode, launch: (v.firstHitSec + k * v.everySec) * fps - flightFrames, seed: `${vi}-${k}`});
      }
    });
  } else {
    const interval = Math.max(1, everySec * fps);
    for (let k = 0; ; k++) {
      const launch = startSec * fps + k * interval;
      if (launch > durationInFrames - flightFrames - 6) break;
      shots.push({mode, launch, seed: `s-${k}`});
    }
  }
  shots.sort((a, b) => a.launch - b.launch);

  const onlyGentle = shots.length > 0 && shots.every((s) => s.mode === 'gentle');
  const startCrack = receiverStartCrack ?? (onlyGentle ? 0.8 : 0);

  // Estado del emisor (enojo)
  const anger = angerSec ? progress(frame, angerSec[0] * fps, angerSec[0] * fps + 12) * (1 - progress(frame, angerSec[1] * fps, angerSec[1] * fps + 20)) : 0;
  const speakerNow: RigConfig = {
    ...speaker,
    breathe,
    tintColor: COLORS.danger,
    tintAmount: Math.max(speaker.tintAmount ?? 0, 0.5 * anger),
    torsoLean: (speaker.torsoLean ?? 0) + 8 * anger,
    rightArmAngle: (speaker.rightArmAngle ?? 10) + 30 * anger,
  };
  const receiverBase: RigConfig = {...receiver, breathe: (breathe + 0.5) % 1};
  const mouth = getRigAnchors(speakerNow).mouth;
  const target = getRigAnchors(receiverBase).chest;

  // Simulación de impactos en orden temporal
  let crack = startCrack;
  let healed = 0;
  let lastHarstAge = Infinity;
  let lastGentleAge = Infinity;
  const flying: React.ReactNode[] = [];
  const bursts: React.ReactNode[] = [];

  shots.forEach((s, idx) => {
    const age = frame - s.launch;
    if (age < 0) return;
    const harsh = s.mode === 'harsh';
    const end: Point = {x: target.x, y: target.y + randRange(`sp-jy-${s.seed}`, -36, 36)};
    const ctrl: Point = {x: (mouth.x + end.x) / 2, y: Math.min(mouth.y, end.y) - (harsh ? 40 : 150)};
    if (age >= flightFrames) {
      const hitAge = age - flightFrames;
      if (harsh) {
        crack = Math.min(1, crack + 1 / hitsToMax);
        lastHarstAge = Math.min(lastHarstAge, hitAge);
      } else {
        crack = Math.max(0, crack - 1 / healHits);
        healed = Math.min(1, healed + 1 / healHits);
        lastGentleAge = Math.min(lastGentleAge, hitAge);
      }
      if (hitAge < 16) {
        if (harsh) {
          for (let k = 0; k < 6; k++) {
            const ang = randRange(`sp-ba-${s.seed}-${k}`, 0, Math.PI * 2);
            const dist = hitAge * randRange(`sp-bd-${s.seed}-${k}`, 3, 6);
            bursts.push(
              <polygon
                key={`bs-${idx}-${k}`}
                points="8,0 -5,-4 -5,4"
                transform={`translate(${end.x + Math.cos(ang) * dist} ${end.y + Math.sin(ang) * dist}) rotate(${(ang * 180) / Math.PI})`}
                fill={COLORS.dangerLight}
                opacity={1 - hitAge / 16}
              />,
            );
          }
        } else {
          bursts.push(<circle key={`bg-${idx}`} cx={end.x} cy={end.y} r={14 + hitAge * 5} fill="none" stroke={COLORS.goldLight} strokeWidth={4} opacity={1 - hitAge / 16} />);
        }
      }
      return;
    }
    const t = age / flightFrames;
    const p = bezier2(mouth, ctrl, end, t);
    const p2 = bezier2(mouth, ctrl, end, Math.min(1, t + 0.02));
    const ang = (Math.atan2(p2.y - p.y, p2.x - p.x) * 180) / Math.PI;
    if (harsh) {
      flying.push(
        <g key={`s-${idx}`} transform={`translate(${p.x} ${p.y}) rotate(${ang})`} filter={`url(#${harshGlow})`}>
          <polygon points="30,0 -16,-13 -8,0 -16,13" fill={COLORS.danger} stroke={COLORS.dangerLight} strokeWidth={2} strokeLinejoin="round" />
          <polygon points="12,0 -26,-6 -26,6" fill="#7F1D1D" opacity={0.7} />
        </g>,
      );
    } else {
      [0.09, 0.06, 0.03].forEach((back, i) => {
        const q = bezier2(mouth, ctrl, end, Math.max(0, t - back));
        flying.push(<circle key={`tr-${idx}-${i}`} cx={q.x} cy={q.y} r={5 + i * 2.5} fill={COLORS.goldLight} opacity={0.2 + i * 0.15} />);
      });
      flying.push(<circle key={`s-${idx}`} cx={p.x} cy={p.y} r={15} fill={`url(#${orbId})`} filter={`url(#${gentleGlow})`} />);
    }
  });

  const flinch = decay(lastHarstAge, 8);
  const warm = decay(lastGentleAge, 20);
  const receiverNow: RigConfig = {
    ...receiverBase,
    crack: Math.max(receiver.crack ?? 0, crack),
    glowIntensity: clamp01(1 - 0.55 * crack + 0.2 * healed),
    tintColor: flinch > warm ? COLORS.danger : COLORS.gold,
    tintAmount: Math.max(0.65 * flinch, 0.35 * warm),
    heartGlow: Math.max(Number(receiver.heartGlow ?? 0), warm, 0.35 * healed),
    heartColor: COLORS.gold,
    torsoLean: (receiver.torsoLean ?? 0) - 12 * flinch - 6 * crack,
    headTilt: (receiver.headTilt ?? 0) - 10 * flinch - 8 * crack,
  };

  return (
    <SvgStage>
      <defs>
        <GlowFilter id={harshGlow} blur={7} strength={2} color={COLORS.danger} />
        <GlowFilter id={gentleGlow} blur={8} strength={2} color={COLORS.gold} />
        <radialGradient id={orbId}>
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor={COLORS.goldLight} />
          <stop offset="100%" stopColor={COLORS.gold} stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <SilhouetteRig {...speakerNow} visible={intro * (speaker.visible ?? 1)} />
      <SilhouetteRig {...receiverNow} visible={intro * (receiver.visible ?? 1)} />
      {flying}
      {bursts}
    </SvgStage>
  );
};
