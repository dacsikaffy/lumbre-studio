/**
 * LUMBRE host format · «Lea» (ES, 67.2 s = 4032 frames @ 60 fps). Host: Gabriel (lumbre-host-b-adult) in
 * El Santuario. Narration: public/lumbre-host/lea.mp3 (tightened ×1.05, raw in narration/raw/), words:
 * src/data/narration/lea.json. Script: guiones/host-lea.txt (peaks marked). Génesis 29:16–35, Mateo 1:2–16.
 *
 * Same grammar as «Dos días más»: frame 0 = sharp face close-up, camera already moving, an event on the face at
 * 0.3 s, hit on frame 0, punch cut before 1 s (coldOpen). Cuts and graphics land on words; nothing still > 2 s.
 * Full-frame impacts: 2 (frame 0, the twist light cue at 54.24 «Esta vez alabaré al Señor»).
 * «Amaneció» (12.56) cuts to the dawn sanctuary: the morning Jacob sees who he married.
 * The last line runs into the hook: «…porque a Lea también / la llevaron a su noche de bodas con velo».
 *
 * Timeline (s): A cold open 0–2.36 · B "él quería a otra" –4.75 · Lea card –7.19 · 7 años –9.40 ·
 * C lectern "le cambió a la novia" –12.56 · D dawn "vio su rostro" –14.93 · Gn 29:25 –17.15 · E "otra boda" –20.20 ·
 * Gn 29:30 –24.17 · F stool "imagínate" –28.04 · G stool close "no eras la elegida" –30.23 · sons timeline –38.26 ·
 * H "tal vez tú" –41.12 · message –44.39 · I "segunda opción" –46.51 · J re-hook –49.85 · K "la mujer del velo" –54.24 ·
 * L TWIST (light cue) –56.20 · יְהוּדָה –58.6 · line to Jesús –61.42 · M dawn + Confío –67.2.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Stage3D, type Actor3D} from '../../world3d/Stage3D';
import {CamPath, E, type CamState} from '../../world3d/camera';
import {coldOpen} from '../../world3d/shots';
import type {V3} from '../../world3d/core';
import {Captions, type Word} from '../../channels/undiamas/ff/Captions';
import narration from '../../data/narration/lea.json';
import {BigNumber, Declaration, NameCard, OriginalWord, StoryTimeline, UnansweredMessage, VerseCard} from '../Beats';
import {Chapter, Drift, L, RefTag, SANS, clamp01, eInOut, eOut, k} from '../kit';
import {SANCTUARY, SanctuarySet, sanctuaryLook, type SanctuaryVariant} from '../sets/Sanctuary';
import {talkFromEnvelope} from '../talk';
import '../LumbreHost';

const FPS = 60;
export const LEA_FRAMES = 4032;
const ENV = (narration as {envelopeDb: number[]}).envelopeDb;
const RAW = (narration as {words: Word[]}).words;
/** Whisper mishears a few words and splits «Confío»; captions use the script's words on Whisper's timing. */
const FIX: Record<number, string> = {47: '«¿Por', 51: 'engañado?»', 96: '«Ahora', 100: 'marido».', 105: '«Ahora', 108: 'unirá', 110: 'mí».', 124: 'eligiera,', 162: '«Ahora', 164: 'amará».', 166: '«Esta', 170: 'Señor».', 180: 'rey', 200: 'también…'};
const WORDS: Word[] = RAW.flatMap((w, i) => {
  if (i === 195) return [{...w, text: 'Confío,', end: RAW[196].end}];
  if (i === 196) return [];
  return [{...w, text: FIX[i] ?? w.text}];
});
const KEYWORDS = ['noche', 'bodas', 'velo', 'otra', 'Lea', 'siete', 'cambió', 'novia', 'engañado', 'más', 'elegida', 'amará', 'nada', 'tú', 'todo', 'segunda', 'opción', 'cuarto', 'nadie', 'alabaré', 'Señor', 'Judá', 'David', 'Jesús', 'eligió', 'primero', 'Confío'];
const talk = talkFromEnvelope(ENV);

/* ───────────── Gabriel shots ───────────── */
type Expr = {at: number; expr: string}[];
const F = SANCTUARY.front;
const HY = 1.8 * 0.86;
const gab = (gt: number, o: {at?: V3; expr: Expr; gaze?: [number, number] | ((gt: number) => [number, number]); facing?: V3; extra?: Record<string, unknown>}): Actor3D => ({
  at: o.at ?? F,
  height: 1.8,
  facing: o.facing ?? [0.12, 0, 2],
  rig: {
    role: 'male',
    rigStyle: 'lumbre-host-b-adult',
    face: {expr: o.expr, talk: talk(gt), gaze: typeof o.gaze === 'function' ? o.gaze(gt) : (o.gaze ?? [0.05, 0])},
    ...o.extra,
  } as Actor3D['rig'],
});
const cam = (at: V3, dx: number, dist: number, fov: number, dy = 0, ty = HY + 0.02): CamState => ({pos: [at[0] + dx, ty + 0.05 + dy, at[2] + dist], target: [at[0], ty + dy * 0.4, at[2]], fov, aperture: 0});

type Shot = {from: number; to: number; path: CamPath; v?: SanctuaryVariant; fg?: boolean; cue?: (gt: number) => number; actor: (gt: number) => Actor3D};
const move = (a: CamState, b: CamState, dur: number, hand = 0.25, ease = E.inOut) => new CamPath(a, hand).move(dur, b, ease);

const STOOL_HY = 1.18;
const ST = SANCTUARY.stool;
const sit = {extra: {sit: 1}, at: ST, facing: [-0.15, 0, 2] as V3};
const TWIST = 54.24;
const SHOTS: Shot[] = [
  // A · cold open: eyes down, snap up to us at 0.3 s; camera already pushing; punch cut at 0.75 s
  {from: 0, to: 2.36, path: coldOpen(F, 2.36, {h: 1.8, side: 1, punch: 0.75, dist: 1.5}), actor: (gt) => gab(gt, {expr: [{at: 0, expr: 'neutral'}, {at: 0.3, expr: 'sad'}], gaze: (gt) => (gt < 0.3 ? [0.35, 0.85] : [0.04, 0])})},
  // B · "y al amanecer, él quería a otra": tighter, other side; the face falls on «otra»
  {from: 2.36, to: 4.75, path: move(cam(F, -0.35, 1.6, 30, -0.02), cam(F, -0.22, 1.5, 27, -0.03), 2.39), actor: (gt) => gab(gt, {expr: [{at: 2.36, expr: 'sad'}, {at: 3.9, expr: 'cry'}]})},
  // C · lectern: "y esa noche, su propio padre le cambió a la novia" (eyes on the page, then up on «padre»)
  {
    from: 9.4,
    to: 12.56,
    fg: true,
    path: move(cam(SANCTUARY.lectern, 0.7, 2.6, 44, -0.12), cam(SANCTUARY.lectern, 0.42, 2.1, 37, -0.08), 3.16),
    actor: (gt) => gab(gt, {at: SANCTUARY.lectern, facing: [0.3, 0, 2], expr: [{at: 9.4, expr: 'neutral'}, {at: 11.0, expr: 'doubt'}], gaze: (gt) => (gt < 10.9 ? [-0.25, 0.55] : [0.06, 0])}),
  },
  // D · DAWN: "Cuando amaneció, Jacob vio su rostro y gritó" — morning light; shock on «gritó»
  {from: 12.56, to: 14.93, v: 'dawn', path: move(cam(F, 0.45, 2.4, 42, 0.02), cam(F, 0.2, 1.75, 33), 2.37, 0.25, E.out), actor: (gt) => gab(gt, {expr: [{at: 12.56, expr: 'sad'}, {at: 14.85, expr: 'shock'}]})},
  // E · "Una semana después, se casó también con Raquel": slow arc from the left
  {from: 17.15, to: 20.2, path: new CamPath(cam(F, -1.0, 2.3, 44, -0.1), 0.2).orbit(3.05, {center: [F[0], HY - 0.1, F[2]], degrees: 9, fov: 40}), actor: (gt) => gab(gt, {expr: [{at: 17.15, expr: 'doubt'}, {at: 18.6, expr: 'sad'}], facing: [-0.3, 0, 2]})},
  // F · stool: "Imagínate vivir así, compartir la casa, la mesa…"
  {from: 24.17, to: 28.04, path: move(cam(ST, 0.6, 2.5, 44, 0, STOOL_HY), cam(ST, 0.42, 2.15, 39, 0, STOOL_HY), 3.87), actor: (gt) => gab(gt, {...sit, expr: [{at: 24.17, expr: 'worried'}, {at: 26.6, expr: 'sad'}]})},
  // G · stool, close, other side: "…y saber que tú no eras la elegida." (eyes to us on «tú»)
  {from: 28.04, to: 30.23, path: move(cam(ST, -0.15, 1.85, 35, 0, STOOL_HY), cam(ST, -0.06, 1.62, 30, 0, STOOL_HY), 2.19), actor: (gt) => gab(gt, {...sit, expr: [{at: 28.04, expr: 'sad'}], gaze: (gt) => (gt < 28.6 ? [-0.3, 0.35] : [0.05, 0])})},
  // H · standing, direct: "Tal vez tú también hiciste de todo para que te eligiera"
  {from: 38.26, to: 41.12, path: move(cam(F, 0.25, 2.2, 40), cam(F, 0.1, 1.7, 33), 2.86), actor: (gt) => gab(gt, {expr: [{at: 38.26, expr: 'worried'}, {at: 40.2, expr: 'sad'}]})},
  // I · "…y seguías siendo la segunda opción": close from the left, almost still, push in
  {from: 44.39, to: 46.51, path: move(cam(F, -0.32, 1.75, 32, -0.02), cam(F, -0.2, 1.5, 27, -0.03), 2.12), actor: (gt) => gab(gt, {expr: [{at: 44.39, expr: 'sad'}]})},
  // J · re-hook: fast push from a medium to his face
  {from: 46.51, to: 49.85, path: move(cam(F, -0.5, 2.9, 46, -0.12), cam(F, -0.18, 1.7, 33), 1.1, 0.2, E.out).hold(2.24, {drift: [0.02, 0, -0.05]}), actor: (gt) => gab(gt, {expr: [{at: 46.51, expr: 'determined'}]})},
  // K · "La mujer que llevaron con velo ya no dijo «ahora me amará». Dijo…" — slow arc, the face opens
  {from: 49.85, to: TWIST, path: new CamPath(cam(F, 0.9, 2.3, 42, -0.06), 0.2).orbit(TWIST - 49.85, {center: [F[0], HY - 0.05, F[2]], degrees: -10, fov: 36}), actor: (gt) => gab(gt, {expr: [{at: 49.85, expr: 'neutral'}, {at: 52.2, expr: 'doubt'}, {at: 53.5, expr: 'peace'}], facing: [0.3, 0, 2]})},
  // L · TWIST: "Esta vez alabaré al Señor", "y lo llamó Judá" — the cross flares behind him
  {
    from: TWIST,
    to: 56.2,
    path: move(cam(F, 0.15, 2.2, 40, 0.05), cam(F, 0.08, 1.8, 35), 1.96),
    cue: (gt) => clamp01((gt - TWIST - 0.02) / 0.9),
    actor: (gt) => gab(gt, {expr: [{at: TWIST, expr: 'peace'}, {at: 54.9, expr: 'love'}]}),
  },
  // M · dawn: "La que nadie eligió, Dios la eligió primero. Escribe Confío, porque a Lea también…"
  {from: 61.42, to: LEA_FRAMES / FPS, v: 'dawn', path: move(cam(F, -0.3, 2.1, 40), cam(F, -0.14, 1.62, 31), LEA_FRAMES / FPS - 61.42), actor: (gt) => gab(gt, {expr: [{at: 61.42, expr: 'peace'}, {at: 62.4, expr: 'smile'}]})},
];

/**
 * Expression keys are written in global seconds; the rig reads its own (shot-local) clock, so shift them.
 * The first key is moved before the cut, so a shot never opens on the automatic "expression change" blink.
 */
const localFace = (a: Actor3D, from: number): Actor3D => {
  const face = a.rig.face;
  if (!face || !Array.isArray(face.expr)) return a;
  const keys = (face.expr as {at: number; expr: string}[]).map((kk, i) => ({...kk, at: i === 0 ? -1 : kk.at - from}));
  return {...a, rig: {...a.rig, face: {...face, expr: keys as never}}};
};

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const v = s.v ?? 'night';
  const look = sanctuaryLook(v);
  return (
    <Stage3D
      path={s.path}
      set={<SanctuarySet variant={v} cue={s.cue ? (lt) => s.cue!(lt + s.from) : undefined} />}
      foreground={s.fg ? <SanctuarySet variant={v} layer="fg" /> : undefined}
      fog={look.fog}
      light={look.light}
      grade={look.grade}
      shadows={{}}
      bloom={look.bloom}
      cast={(lt) => [localFace(s.actor(lt + s.from), s.from)]}
    />
  );
};

/* ───────────── sound ───────────── */
type Sfx = {at: number; src: string; vol: number; dur?: number; skip?: number};
const U = (f: string) => `undiamas/sfx/${f}.mp3`;
const M3 = (f: string) => `audio/sfx/mix3d/${f}.mp3`;
const SFX: Sfx[] = [
  {at: 0.0, src: U('bass-hit-short'), vol: 0.8},
  {at: 0.74, src: U('transition-snap'), vol: 0.28},
  {at: 2.36, src: U('swoosh-quick'), vol: 0.28},
  {at: 4.75, src: U('swoosh-slow'), vol: 0.32},
  {at: 5.31, src: U('typewriter-hit-soft'), vol: 0.4},
  {at: 7.19, src: U('bass-hit-short'), vol: 0.42},
  {at: 9.4, src: M3('paso-madera-2'), vol: 0.3},
  {at: 9.55, src: M3('page'), vol: 0.3},
  {at: 12.56, src: U('swoosh-slow'), vol: 0.26},
  {at: 14.93, src: M3('sv-golpe-seco'), vol: 0.42},
  {at: 15.0, src: M3('page'), vol: 0.35},
  {at: 16.25, src: U('marker-pen-line'), vol: 0.32},
  {at: 17.15, src: U('swoosh-quick'), vol: 0.22},
  {at: 20.2, src: M3('page'), vol: 0.4},
  {at: 22.55, src: U('marker-pen-line'), vol: 0.35},
  {at: 24.17, src: M3('sofa-creak'), vol: 0.22},
  {at: 28.04, src: U('swoosh-slow'), vol: 0.2},
  {at: 30.23, src: U('swoosh-slow'), vol: 0.28},
  {at: 31.97, src: M3('pop-1'), vol: 0.26},
  {at: 33.65, src: M3('pop-1'), vol: 0.22},
  {at: 34.81, src: M3('pop-1'), vol: 0.22},
  {at: 37.05, src: 'audio/sfx/heartbeat.mp3', vol: 0.36, dur: 1.2},
  {at: 38.26, src: U('swoosh-quick'), vol: 0.22},
  {at: 41.12, src: U('swoosh-quick'), vol: 0.2},
  {at: 41.25, src: M3('el-send-1'), vol: 0.32},
  {at: 42.0, src: U('keyboard'), vol: 0.12, dur: 0.8},
  {at: 44.39, src: U('swoosh-slow'), vol: 0.2},
  {at: 46.51, src: U('whoosh-fast'), vol: 0.32},
  {at: TWIST - 1.4, src: M3('el-reverse-1'), vol: 0.35},
  {at: TWIST + 0.01, src: U('bass-hit-short'), vol: 0.55},
  {at: TWIST + 0.05, src: M3('film-luz-crece'), vol: 0.45, dur: 3.0},
  {at: 56.2, src: U('swoosh-slow'), vol: 0.22},
  {at: 58.6, src: U('swoosh-slow'), vol: 0.2},
  {at: 58.97, src: M3('pop-1'), vol: 0.2},
  {at: 60.51, src: M3('pop-1'), vol: 0.26},
  {at: 61.42, src: U('swoosh-slow'), vol: 0.22},
  {at: 64.55, src: U('pop'), vol: 0.35},
];

const MUSIC_A_END = 46.51;
const END = LEA_FRAMES / FPS;
/** Music under the voice: −~5 dB while Gabriel talks, breathes up in the gaps. */
const duck = (gf: number, base: number) => {
  let m = -90;
  for (let i = gf - 6; i <= gf + 6; i += 3) m = Math.max(m, ENV[i] ?? -90);
  return base * (m > -34 ? 0.55 : 1);
};

const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile('lumbre-host/lea.mp3')} />
    {/* A: the unchosen — sorrow, until the re-hook */}
    <Sequence durationInFrames={Math.round(MUSIC_A_END * FPS)}>
      <Audio src={staticFile('audio/music/sorrow.wav')} volume={(f) => duck(f, 0.22) * Math.min(1, 0.6 + 0.4 * k(f / FPS, 0, 0.5)) * (1 - k(f / FPS, MUSIC_A_END - 0.4, MUSIC_A_END))} />
    </Sequence>
    {/* the held breath: a low drone only, from the re-hook to the twist */}
    <Sequence from={Math.round(MUSIC_A_END * FPS)} durationInFrames={Math.round((TWIST + 0.6 - MUSIC_A_END) * FPS)}>
      <Audio src={staticFile(M3('low-drone'))} volume={(f) => 0.3 * Math.min(k(f / FPS, 0, 0.5), 1 - k(f / FPS, TWIST - MUSIC_A_END, TWIST + 0.6 - MUSIC_A_END))} />
    </Sequence>
    {/* B: the twist opens into dawn */}
    <Sequence from={Math.round(TWIST * FPS)}>
      <Audio src={staticFile('audio/music/gen/amanecer.mp3')} startFrom={Math.round(9 * FPS)} volume={(f) => duck(f + Math.round(TWIST * FPS), 0.3) * k(f / FPS, 0, 0.25) * (1 - k(f / FPS + TWIST, END - 0.35, END))} />
    </Sequence>
    <Sequence from={Math.round(12.56 * FPS)} durationInFrames={Math.round(2.37 * FPS)}>
      <Audio src={staticFile(M3('dawn-birds'))} volume={(f) => 0.06 * k(f / FPS, 0, 0.4) * (1 - k(f / FPS, 2.0, 2.37))} />
    </Sequence>
    <Sequence from={Math.round(61.42 * FPS)}>
      <Audio src={staticFile(M3('dawn-birds'))} volume={(f) => 0.07 * k(f / FPS, 0, 0.8) * (1 - k(f / FPS + 61.42, END - 0.35, END))} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={s.dur ? Math.round(s.dur * FPS) : undefined}>
        <Audio src={staticFile(s.src)} startFrom={s.skip ? Math.round(s.skip * FPS) : undefined} volume={(f) => (s.dur ? s.vol * (1 - k(f / FPS, s.dur - 0.25, s.dur)) : s.vol)} />
      </Sequence>
    ))}
  </>
);

/* ───────────── overlay ───────────── */
const REFS = [
  {at: 0, ref: 'Génesis 29'},
  {at: 7.19, ref: 'Génesis 29:20'},
  {at: 9.4, ref: 'Génesis 29:23'},
  {at: 14.93, ref: 'Génesis 29:25'},
  {at: 17.15, ref: 'Génesis 29:28'},
  {at: 20.2, ref: 'Génesis 29:30'},
  {at: 30.23, ref: 'Génesis 29:32–34'},
  {at: 49.85, ref: 'Génesis 29:35'},
  {at: 58.6, ref: 'Mateo 1:2–16'},
];
/** Where a graphic already says the words (and the CTA bubble at the end). */
const CAP_HIDE: [number, number][] = [
  [4.75, 5.9],
  [7.19, 9.4],
  [14.93, 17.15],
  [22.1, 24.17],
  [56.2, 61.42],
  [64.5, 67.3],
];
const GRAPHIC: [number, number][] = [
  [4.75, 9.4],
  [14.93, 17.15],
  [20.2, 24.17],
  [30.23, 38.26],
  [41.12, 44.39],
  [56.2, 61.42],
];

export const Lea: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const on = (a: number, b: number) => frame >= Math.round(a * FPS) && frame < Math.round(b * FPS);
  const inGraphic = GRAPHIC.some(([a, b]) => on(a, b));
  return (
    <AbsoluteFill style={{background: L.bg}}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * FPS)} durationInFrames={Math.round(s.to * FPS) - Math.round(s.from * FPS)}>
          <ShotView s={s} />
        </Sequence>
      ))}

      {/* ── story graphics ── */}
      {on(4.75, 7.19) && (
        <Drift t={t} a={4.75} b={7.19} amt={0.04}>
          <NameCard t={t} a={4.75} b={7.19} kicker="LA QUE NO ELIGIERON" name="Lea" sub="la hermana mayor" nameAt={5.31} />
        </Drift>
      )}
      {on(7.19, 9.4) && (
        <Drift t={t} a={7.19} b={9.4} amt={0.05}>
          <BigNumber t={t} a={7.19} b={9.4} n={7} unit="AÑOS" sub="por Raquel" refText="Génesis 29:20" slam />
        </Drift>
      )}
      {on(14.93, 17.15) && (
        <Drift t={t} a={14.93} b={17.15} amt={0.04}>
          <VerseCard t={t} a={14.93} b={17.15} text="¿Qué es esto que me has hecho? … ¿Por qué, pues, me has engañado?" refText="Génesis 29:25" mark={['engañado?']} markAt={16.25} reveal={0.8} />
        </Drift>
      )}
      {on(20.2, 24.17) && (
        <Drift t={t} a={20.2} b={24.17} amt={0.04}>
          <VerseCard t={t} a={20.2} b={24.17} text="Y la amó también más que a Lea." refText="Génesis 29:30" mark={['más']} markAt={22.55} reveal={1.0} />
        </Drift>
      )}
      {on(30.23, 38.26) && (
        <Drift t={t} a={30.23} b={38.26} amt={0.03}>
          <StoryTimeline
            t={t}
            a={30.23}
            b={38.26}
            title="LOS HIJOS DE LEA"
            ticks={['1º', '2º', '3º', '4º']}
            events={[
              {at: 31.97, pos: 0, label: 'Rubén', sub: '«ahora me amará»', tone: 'ash', side: 'down'},
              {at: 33.65, pos: 1 / 3, label: 'Simeón', tone: 'ash', side: 'up'},
              {at: 35.35, pos: 2 / 3, label: 'Leví', sub: 'se unirá a mí', tone: 'ash', side: 'down'},
            ]}
            span={{from: 0, to: 2 / 3, at: 36.9, label: 'NADA CAMBIÓ'}}
          />
        </Drift>
      )}
      {on(41.12, 44.39) && <UnansweredMessage t={t} a={41.12} b={44.39} text="Ya cambié. Por ti." sentAt={41.25} typingAt={42.0} typingEnd={43.3} />}
      {on(56.2, 58.6) && (
        <Drift t={t} a={56.2} b={58.6} amt={0.04}>
          <OriginalWord t={t} a={56.2} b={58.6} script="hebrew" word="יְהוּדָה" translit="Yehudá" meaning="alabanza" />
        </Drift>
      )}
      {on(58.6, 61.42) && (
        <Drift t={t} a={58.6} b={61.42} amt={0.03}>
          <StoryTimeline
            t={t}
            a={58.6}
            b={61.42}
            title="LA QUE NADIE ELIGIÓ"
            events={[
              {at: 58.65, pos: 0, label: 'Lea', tone: 'ash', side: 'down'},
              {at: 58.75, pos: 1 / 3, label: 'Judá', tone: 'gold', side: 'up'},
              {at: 58.97, pos: 2 / 3, label: 'David', sub: 'el rey', tone: 'gold', side: 'down'},
              {at: 60.51, pos: 1, label: 'Jesús', tone: 'gold', side: 'up'},
            ]}
          />
        </Drift>
      )}

      {/* the twist: a warm flash that settles (impact #2) */}
      {on(TWIST, TWIST + 0.75) && <AbsoluteFill style={{background: '#FFE6B8', opacity: 0.55 * (1 - eOut(k(t, TWIST + 0.01, TWIST + 0.75))), mixBlendMode: 'screen'}} />}
      {/* frame 0 hit: a short white-warm flash (impact #1) */}
      {on(0, 0.2) && <AbsoluteFill style={{background: '#FFF0DA', opacity: 0.18 * (1 - k(t, 0, 0.2)), mixBlendMode: 'screen'}} />}

      {/* soft vignette over everything (one world) */}
      <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,4,${0.35 + 0.1 * eInOut(k(t, 46.51, 49.85))}) 100%)`}} />

      {/* ── overlay ── */}
      <RefTag t={t} refs={REFS} hidden={on(0, 0.75) || on(7.19, 9.4) || on(12.56, 14.93) || on(61.42, 67.3)} />
      <Chapter t={t} a={30.29} b={32.6} n="01" label="LOS HIJOS" />
      <Chapter t={t} a={46.57} b={49.2} n="02" label="LO QUE CASI NADIE NOTA" />
      <Captions t={t} words={WORDS} keywords={KEYWORDS} accent={L.gold} font={SANS} hide={CAP_HIDE} y={(tt) => (tt < 4.75 || (inGraphic && GRAPHIC.some(([a, b]) => tt >= a && tt < b)) ? 1580 : 1440)} />
      <Declaration t={t} a={64.55} lead="Escribe" word="Confío" top={1400} />
      <SoundTrack />
    </AbsoluteFill>
  );
};
