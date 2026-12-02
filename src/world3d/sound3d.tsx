/**
 * SONIDO DE LOS VIDEOS 3D (fase C, dic. 2026). Todo sale de los planos; no hay que escribir cues a mano:
 *   · AMBIENTE por set, continuo mientras el set no cambie (salón: reloj + viento nocturno; recuerdo: zumbido
 *     grave + risas lejanas; parque: pájaros + brisa), con fundidos en los cambios de lugar
 *   · FOLEY POR ACCIÓN, detectado muestreando el elenco de cada plano: pasos sincronizados con el ciclo de andar,
 *     roce de ropa al cambiar de pose, sofá al sentarse/levantarse, golpe suave al arrodillarse, vibración del
 *     móvil al sacarlo, respiración al llorar, brillo cuando sube la luz interior
 *   · TRANSICIONES: latigazo → whoosh, destello → brillo + golpe grave, fundido → barrido inverso suave
 *   · SALA: una capa "húmeda" de la propia narración (reflexiones tempranas) cuyo volumen depende del lugar:
 *     la voz suena dentro del salón y al aire libre en el parque
 *
 * Niveles: public/audio/sfx/mix3d/ son copias niveladas (camas a −24 LUFS, efectos a −20, sonidos cortos por pico a
 * −4 dBFS); los `vol` de aquí fijan el balance final (camas ~20 dB bajo la voz, foley ~14 dB).
 */
import React, {useMemo} from 'react';
import {Html5Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import type {Shot3D, SetName} from './Video3D';
import type {Actor3D} from './Stage3D';
import type {FaceKey} from '../characters/Face';
import {insertSounds} from './Inserts';

interface Bed {
  src: string;
  vol: number;
}
const SET_SOUND: Record<SetName | 'memory', {beds: Bed[]; steps: string[]; room: number}> = {
  living: {
    beds: [
      {src: 'audio/sfx/mix3d/reloj-bed.mp3', vol: 0.32},
      {src: 'audio/sfx/mix3d/bed-noche-viento.mp3', vol: 0.22},
    ],
    steps: ['audio/sfx/mix3d/paso-madera-1.mp3', 'audio/sfx/mix3d/paso-madera-2.mp3', 'audio/sfx/mix3d/paso-madera-3.mp3'],
    room: 0.3,
  },
  memory: {
    beds: [
      {src: 'audio/sfx/mix3d/low-drone.mp3', vol: 0.3},
      {src: 'audio/sfx/mix3d/film-risas-lejanas.mp3', vol: 0.22},
    ],
    steps: ['audio/sfx/mix3d/paso-madera-1.mp3', 'audio/sfx/mix3d/paso-madera-2.mp3', 'audio/sfx/mix3d/paso-madera-3.mp3'],
    room: 0.5,
  },
  park: {
    beds: [
      {src: 'audio/sfx/mix3d/dawn-birds.mp3', vol: 0.36},
      {src: 'audio/sfx/mix3d/bed-montana-viento.mp3', vol: 0.2},
    ],
    steps: ['audio/sfx/mix3d/paso-grava-1.mp3', 'audio/sfx/mix3d/paso-grava-2.mp3', 'audio/sfx/mix3d/paso-grava-3.mp3'],
    room: 0.06,
  },
};

const FX = {
  whip: ['audio/sfx/mix3d/swoosh-1.mp3', 'audio/sfx/mix3d/swoosh-2.mp3', 'audio/sfx/mix3d/whoosh-corte-1.mp3'],
  flashShine: 'audio/sfx/mix3d/el-shine-2.mp3',
  flashLow: 'audio/sfx/mix3d/el-subdrop-1.mp3',
  dissolve: 'audio/sfx/mix3d/el-reverse-1.mp3',
  cloth: ['audio/sfx/mix3d/capa-tela.mp3', 'audio/sfx/mix3d/film-frotar-tela.mp3'],
  sofa: 'audio/sfx/mix3d/sofa-creak.mp3',
  kneel: 'audio/sfx/mix3d/sv-golpe-seco.mp3',
  phone: 'audio/sfx/mix3d/phone-buzz.mp3',
  breath: ['audio/sfx/mix3d/film-voz-aliento.mp3'],
  shine: ['audio/sfx/mix3d/el-shine-1.mp3', 'audio/sfx/mix3d/el-shine-3.mp3'],
  lightRise: 'audio/sfx/mix3d/film-luz-crece.mp3',
  shock: 'audio/sfx/mix3d/el-reverse-2.mp3',
  msgIn: 'audio/sfx/mix3d/pop-1.mp3',
  msgOut: 'audio/sfx/mix3d/el-send-1.mp3',
  typing: 'audio/sfx/mix3d/el-typing-1.mp3',
  tick: 'audio/sfx/mix3d/reloj-tictac.mp3',
  page: 'audio/sfx/mix3d/page.mp3',
};

export interface Cue3D {
  src: string;
  /** Familia (se fusionan las de la misma familia a < 0.5 s). */
  kind?: string;
  /** Segundo absoluto. */
  at: number;
  vol: number;
  /** Máxima duración (s). */
  max?: number;
}

const setKey = (s: Shot3D): SetName | 'memory' => (s.memory ? 'memory' : s.set);
const poseName = (r: Actor3D['rig']) => (typeof r.pose === 'string' ? r.pose : (r.pose as {to?: string} | undefined)?.to ?? 'idle');
const actorKey = (a: Actor3D) => `${a.rig.role}-${a.rig.outfit ?? ''}`;

/** Cues de foley y transiciones (puros: dependen sólo de los planos). */
export const foleyCues = (shots: Shot3D[]): Cue3D[] => {
  const cues: Cue3D[] = [];
  let rot = 0;
  const pick = (arr: string[]) => arr[rot++ % arr.length];
  shots.forEach((s, i) => {
    const dur = s.end - s.start;
    // transición de entrada
    if (i > 0 && s.in === 'whip') cues.push({src: pick(FX.whip), at: s.start - 0.12, vol: 0.55});
    if (s.in === 'flash') {
      cues.push({src: FX.flashShine, at: s.start - 0.2, vol: 0.5});
      cues.push({src: FX.flashLow, at: s.start, vol: 0.45});
    }
    if (s.in === 'dissolve') cues.push({src: FX.dissolve, kind: 'shine', at: s.start - 0.35, vol: 0.12, max: 1.0});
    // planos de detalle: el sonido del objeto (mensajes, escribir, vibración, reloj, página)
    if (s.insert) {
      for (const e of insertSounds(s.insert)) {
        const at = s.start + e.at;
        if (e.kind === 'msgIn') cues.push({src: FX.msgIn, at, vol: 0.4});
        if (e.kind === 'msgOut') cues.push({src: FX.msgOut, at, vol: 0.4});
        if (e.kind === 'typing') cues.push({src: FX.typing, at, vol: 0.3, max: 1.4});
        if (e.kind === 'buzz') cues.push({src: FX.phone, at, vol: 0.5}, {src: FX.phone, at: at + 1.0, vol: 0.45});
        if (e.kind === 'tick') cues.push({src: FX.tick, at, vol: 0.35, max: Math.max(0.5, s.end - s.start - 0.3)});
        if (e.kind === 'page') cues.push({src: FX.page, at, vol: 0.45});
        if (e.kind === 'shine') cues.push({src: pick(FX.shine), at, vol: 0.35});
        if (e.kind === 'cloth') cues.push({src: pick(FX.cloth), at, vol: 0.35, max: 0.9});
      }
    }
    // muestreo del elenco
    const steps = SET_SOUND[setKey(s)].steps;
    const prev = new Map<string, {phone: boolean; posture: string; pose: string; step: number; heart: number; fill: number; lastCloth: number}>();
    const seenKeys = new Set<string>();
    const DT = 1 / 30;
    for (let t = 0; t < dur; t += DT) {
      for (const a of s.cast(t)) {
        const k = actorKey(a);
        const r = a.rig;
        const posture = (r.posture as string | undefined) ?? (poseName(r) === 'kneelPray' ? 'kneeling' : 'standing');
        const heart = typeof r.heartGlow === 'number' ? r.heartGlow : r.heartGlow ? 1 : 0;
        const fill = r.face?.fill?.amount ?? 0;
        const step = r.posture === 'walking' ? Math.floor((r.walkPhase ?? 0) * 2) : -1;
        const now = {phone: !!a.phone, posture, pose: poseName(r), step, heart, fill, lastCloth: -9};
        const p = prev.get(k);
        const at = s.start + t;
        // lo que hace un personaje lejos de la cámara suena más bajo
        const cam = s.path.at(t).pos;
        const dist = Math.hypot(cam[0] - a.at[0], cam[1] - 1.0, cam[2] - a.at[2]);
        const att = Math.max(0.25, Math.min(1.2, 2.4 / Math.max(0.5, dist)));
        if (p) {
          now.lastCloth = p.lastCloth;
          if (now.phone !== p.phone) {
            cues.push({src: pick(FX.cloth), kind: 'cloth', at, vol: 0.32 * att, max: 0.9});
            if (now.phone) cues.push({src: FX.phone, kind: 'phone', at: at + 0.15, vol: 0.35 * att});
          }
          if (now.posture !== p.posture) {
            if (now.posture === 'sitting' || p.posture === 'sitting') cues.push({src: FX.sofa, kind: 'sofa', at, vol: 0.4 * att});
            else if (now.posture === 'kneeling') cues.push({src: FX.kneel, kind: 'kneel', at: at + 0.25, vol: 0.18 * att});
            cues.push({src: pick(FX.cloth), kind: 'cloth', at, vol: 0.3 * att, max: 0.9});
            now.lastCloth = t;
          } else if (now.pose !== p.pose && t - p.lastCloth > 0.6) {
            cues.push({src: pick(FX.cloth), kind: 'cloth', at, vol: 0.24 * att, max: 0.8});
            now.lastCloth = t;
          }
          if (now.step >= 0 && p.step >= 0 && now.step !== p.step) cues.push({src: pick(steps), kind: 'step', at, vol: 0.35 * att});
          if (now.heart >= 0.6 && p.heart < 0.6) cues.push({src: FX.lightRise, kind: 'light', at, vol: 0.28, max: 3});
          if (now.fill >= 0.15 && p.fill < 0.15) cues.push({src: pick(FX.shine), kind: 'shine', at, vol: 0.35});
        }
        prev.set(k, now);
        // claves de cara y efectos: una vez por plano y personaje
        if (!seenKeys.has(k)) {
          seenKeys.add(k);
          const expr = r.face?.expr;
          if (Array.isArray(expr)) {
            (expr as FaceKey[]).forEach((fk, j) => {
              if (fk.at < 0 || fk.at >= dur || j === 0) return;
              if (fk.expr === 'cry' || fk.expr === 'sad') cues.push({src: pick(FX.breath), kind: 'breath', at: s.start + fk.at - 0.1, vol: 0.32, max: 1.6});
            });
          }
          (r.face?.fx ?? []).forEach((fx) => {
            const fa = s.start + (fx.at ?? 0);
            if (fa < s.start || fa >= s.end) return;
            if (fx.kind === 'sparkle' || fx.kind === 'hearts') cues.push({src: pick(FX.shine), kind: 'shine', at: fa, vol: 0.3});
            if (fx.kind === 'shock') cues.push({src: FX.shock, at: fa - 0.1, vol: 0.3, max: 1.2});
          });
        }
      }
    }
  });
  // fusionar: misma familia a menos de 0.5 s → se queda la primera (no se apilan brillos ni roces)
  const out: Cue3D[] = [];
  const lastByKind = new Map<string, number>();
  for (const c of cues.filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)) {
    if (c.kind && c.kind !== 'step') {
      const last = lastByKind.get(c.kind);
      if (last !== undefined && c.at - last < 0.5) continue;
      lastByKind.set(c.kind, c.at);
    }
    out.push(c);
  }
  return out;
};

/** Tramos seguidos con el mismo ambiente (el reloj no se reinicia en cada corte). */
const bedRuns = (shots: Shot3D[]) => {
  const runs: {key: SetName | 'memory'; start: number; end: number}[] = [];
  for (const s of shots) {
    const key = setKey(s);
    const last = runs[runs.length - 1];
    if (last && last.key === key) last.end = s.end;
    else runs.push({key, start: s.start, end: s.end});
  }
  return runs;
};

export const Sound3D: React.FC<{shots: Shot3D[]; total: number; roomTrack?: string}> = ({shots, total, roomTrack}) => {
  const {fps} = useVideoConfig();
  const cues = useMemo(() => foleyCues(shots), [shots]);
  const runs = useMemo(() => bedRuns(shots), [shots]);
  const F = (sec: number) => Math.max(0, Math.round(sec * fps));
  const fade = Math.round(0.35 * fps);
  // volumen de la sala por frame (suavizado en los cortes)
  const roomAt = (f: number) => {
    const t = f / fps;
    const s = shots.find((x) => t >= x.start && t < x.end) ?? shots[shots.length - 1];
    return SET_SOUND[setKey(s)].room;
  };
  return (
    <>
      {runs.map((r, i) => {
        const from = F(r.start);
        const dur = Math.max(1, Math.min(F(total), F(r.end) + fade) - from);
        return SET_SOUND[r.key].beds.map((b, j) => (
          <Sequence key={`bed-${i}-${j}`} from={from} durationInFrames={dur} layout="none" name={`Ambiente ${r.key}`}>
            <Html5Audio
              src={staticFile(b.src)}
              loop
              volume={(f) => b.vol * Math.min(1, f / fade, (dur - f) / fade)}
            />
          </Sequence>
        ));
      })}
      {cues.map((c, i) => {
        const from = F(c.at);
        const dur = Math.max(1, Math.min(F(total) - from, c.max ? Math.round(c.max * fps) : Infinity));
        if (from >= F(total)) return null;
        return (
          <Sequence key={`fx-${i}`} from={from} durationInFrames={Number.isFinite(dur) ? dur : undefined} layout="none" name={`Foley ${c.src.split('/').pop()}`}>
            <Html5Audio src={staticFile(c.src)} volume={(f) => c.vol * (c.max ? Math.min(1, (dur - f) / 6) : 1)} />
          </Sequence>
        );
      })}
      {roomTrack && <Html5Audio src={staticFile(roomTrack)} name="Sala (narración)" volume={(f) => {
        // media móvil de ±6 frames para que el cambio de sala no salte
        let acc = 0;
        for (let d = -6; d <= 6; d++) acc += roomAt(Math.max(0, f + d));
        return acc / 13;
      }} />}
    </>
  );
};
