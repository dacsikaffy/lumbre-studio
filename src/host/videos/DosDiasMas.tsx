/**
 * LUMBRE host format · «Dos días más» (ES, 62.27 s = 3737 frames @ 60 fps). Host: Gabriel (lumbre-host-b-adult)
 * in El Santuario. Narration: public/lumbre-host/dos-dias-mas.mp3 (tightened ×1.05, raw in narration/raw/),
 * words: src/data/narration/dos-dias-mas.json. Script: guiones/host-dos-dias-mas.txt (peaks marked).
 *
 * Rules applied: frame 0 = sharp face close-up, camera already moving, an event on the face at 0.3 s, hit on
 * frame 0, punch cut before 1 s (coldOpen). Every 3D cut / graphic lands on a word. Nothing still > 2 s.
 * Full-frame impacts: 2 (frame 0, the twist light cue at 52.68). Captions: 1–3 words, gold keywords, hidden
 * where a graphic already shows the words. Comment CTA: «Escribe Confío» (bubble stays to the loop).
 * The last line runs into the hook: «…porque a Jesús también / le avisaron que su mejor amigo se moría».
 *
 * Timeline (s): A cold open 0–2.53 · B punch "dos días más" –4.55 · Lázaro card –7.25 · C family –10.05 ·
 * Juan 11:5 –12.0 · D "no fue" –14.0 · timeline –21.55 · E "duele más" –24.0 · map –26.35 · 4 días –29.05 ·
 * F lectern –32.85 · Juan 11:21 –35.45 · H1 stool –38.4 · message –40.55 · H2 stool close –44.2 ·
 * I re-hook –46.75 · Juan 11:11 –50.1 · ἐδάκρυσεν –52.65 · J TWIST (light cue) –55.5 · felt/real –58.2 ·
 * K dawn + Confío –62.27.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Stage3D, type Actor3D} from '../../world3d/Stage3D';
import {CamPath, E, type CamState} from '../../world3d/camera';
import {coldOpen} from '../../world3d/shots';
import type {V3} from '../../world3d/core';
import {Captions, type Word} from '../../channels/undiamas/ff/Captions';
import narration from '../../data/narration/dos-dias-mas.json';
import {BigNumber, Declaration, FeltVsReal, MapRoute, NameCard, OriginalWord, StoryTimeline, UnansweredMessage, VerseCard} from '../Beats';
import {Chapter, Drift, L, RefTag, SANS, clamp01, eInOut, eOut, k} from '../kit';
import {SANCTUARY, SanctuarySet, sanctuaryLook, type SanctuaryVariant} from '../sets/Sanctuary';
import {talkFromEnvelope} from '../talk';
import '../LumbreHost';

const FPS = 60;
export const DOS_DIAS_FRAMES = 3717;
const ENV = (narration as {envelopeDb: number[]}).envelopeDb;
const RAW = (narration as {words: Word[]}).words;
/** Captions use the script's exact words (Whisper heard «muría»); same 175 words, Whisper's timing. */
const SCRIPT =
  'Le avisaron que su mejor amigo se moría… y se quedó dos días más. No era cualquier amigo. Era Lázaro. Jesús comía en su casa, con sus hermanas. Y la Biblia dice que lo amaba. Y aun así, no fue. Marta miraba el camino. Un día. Dos. Su hermano dejó de respirar… y Jesús todavía no llegaba. Pero lo que pasó después duele más. Cuando por fin llegó, Lázaro llevaba cuatro días en la tumba. Cuatro. Marta salió a su encuentro y le dijo lo mismo que tú le has dicho: «Señor, si hubieras estado aquí…» Tal vez tú se lo dijiste por esa relación que se rompió. Por ese mensaje que nunca llegó. Por esa oración que repites cada noche, cuando nadie te ve. Y aquí viene lo que casi nadie nota… Jesús sabía que lo iba a levantar. Lo sabía. Y aun así, lloró con ellas. Esos dos días más no eran olvido de su amigo. Eran para algo más grande que una sanidad. No te olvidó. Escribe Confío, porque a Jesús también…'.split(
    ' ',
  );
const WORDS: Word[] = RAW.map((w, i) => ({...w, text: SCRIPT[i] ?? w.text}));
const KEYWORDS = ['dos', 'días', 'más', 'Lázaro', 'amaba', 'fue', 'camino', 'respirar', 'duele', 'cuatro', 'tumba', 'tú', 'relación', 'mensaje', 'oración', 'nadie', 'levantar', 'lloró', 'olvido', 'grande', 'olvidó', 'Confío'];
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
const SHOTS: Shot[] = [
  // A · cold open: eyes down, snap up to us at 0.3 s; camera already pushing; punch cut at 0.75 s
  {from: 0, to: 2.53, path: coldOpen(F, 2.53, {h: 1.8, side: 1, punch: 0.75, dist: 1.5}), actor: (gt) => gab(gt, {expr: [{at: 0, expr: 'neutral'}, {at: 0.3, expr: 'worried'}], gaze: (gt) => (gt < 0.3 ? [0.35, 0.85] : [0.04, 0])})},
  // B · "y se quedó dos días más": tighter, from the other side, disbelief
  {from: 2.53, to: 4.55, path: move(cam(F, -0.35, 1.6, 30, -0.02), cam(F, -0.22, 1.5, 27, -0.03), 2.02), actor: (gt) => gab(gt, {expr: [{at: 2.53, expr: 'worried'}, {at: 3.2, expr: 'doubt'}]})},
  // C · "Jesús comía en su casa, con sus hermanas": warm, a memory; slow arc from the left
  {from: 7.25, to: 10.05, path: new CamPath(cam(F, -1.0, 2.3, 44, -0.1), 0.2).orbit(2.8, {center: [F[0], HY - 0.1, F[2]], degrees: 9, fov: 41}), actor: (gt) => gab(gt, {expr: [{at: 7.25, expr: 'smile'}], facing: [-0.35, 0, 2]})},
  // D · "Y aun así, no fue.": close, front, slow push; the smile drops
  {from: 12.0, to: 14.0, path: move(cam(F, 0.2, 1.95, 38), cam(F, 0.12, 1.7, 34), 2.0), actor: (gt) => gab(gt, {expr: [{at: 12.0, expr: 'neutral'}, {at: 12.4, expr: 'sad'}]})},
  // E · "Pero lo que pasó después duele más": he leans in, camera meets him
  {from: 21.55, to: 24.0, path: move(cam(F, 0.3, 2.3, 42), cam(F, 0.12, 1.7, 34), 2.45, 0.25, E.out), actor: (gt) => gab(gt, {expr: [{at: 21.55, expr: 'worried'}]})},
  // F · lectern: "Marta salió a su encuentro… lo mismo que tú le has dicho" (eyes to us on «tú»)
  {
    from: 29.05,
    to: 32.85,
    fg: true,
    path: move(cam(SANCTUARY.lectern, 0.7, 2.6, 44, -0.12), cam(SANCTUARY.lectern, 0.45, 2.15, 38, -0.08), 3.8),
    actor: (gt) => gab(gt, {at: SANCTUARY.lectern, facing: [0.3, 0, 2], expr: [{at: 29.05, expr: 'neutral'}, {at: 31.6, expr: 'peace'}], gaze: (gt) => (gt < 31.6 ? [-0.25, 0.55] : [0.06, 0])}),
  },
  // H1 · stool: "Tal vez tú se lo dijiste por esa relación que se rompió"
  {
    from: 35.45,
    to: 38.4,
    path: move(cam(SANCTUARY.stool, 0.6, 2.5, 44, 0, STOOL_HY), cam(SANCTUARY.stool, 0.45, 2.2, 40, 0, STOOL_HY), 2.95),
    actor: (gt) => gab(gt, {at: SANCTUARY.stool, facing: [-0.15, 0, 2], expr: [{at: 35.45, expr: 'sad'}], extra: {sit: 1}}),
  },
  // H2 · stool, close, other side: "por esa oración que repites cada noche, cuando nadie te ve"
  {
    from: 40.55,
    to: 44.2,
    path: move(cam(SANCTUARY.stool, -0.15, 1.9, 36, 0, STOOL_HY), cam(SANCTUARY.stool, -0.05, 1.65, 31, 0, STOOL_HY), 3.65),
    actor: (gt) => gab(gt, {at: SANCTUARY.stool, facing: [-0.15, 0, 2], expr: [{at: 40.55, expr: 'sad'}, {at: 42.8, expr: 'peace'}], extra: {sit: 1}}),
  },
  // I · re-hook: he is standing again; fast push from a medium to his face
  {from: 44.2, to: 46.75, path: move(cam(F, -0.5, 2.9, 46, -0.12), cam(F, -0.18, 1.7, 33), 1.1, 0.2, E.out).hold(1.45, {drift: [0.02, 0, -0.05]}), actor: (gt) => gab(gt, {expr: [{at: 44.2, expr: 'determined'}]})},
  // J · TWIST: "Esos dos días más no eran olvido de su amigo" — the cross flares behind him
  {
    from: 52.65,
    to: 55.5,
    path: move(cam(F, 0.15, 2.3, 42, 0.05), cam(F, 0.08, 1.8, 35), 2.85),
    cue: (gt) => clamp01((gt - 52.68) / 0.9) * (1 - 0.3 * k(gt, 54.6, 55.5)),
    actor: (gt) => gab(gt, {expr: [{at: 52.65, expr: 'peace'}, {at: 53.4, expr: 'love'}]}),
  },
  // K · dawn: "No te olvidó. Escribe Confío, porque a Jesús también…"
  {
    from: 58.2,
    to: 61.95,
    v: 'dawn',
    path: move(cam(F, -0.3, 2.1, 40), cam(F, -0.14, 1.65, 32), 3.75),
    actor: (gt) => gab(gt, {expr: [{at: 58.2, expr: 'peace'}, {at: 58.9, expr: 'smile'}]}),
  },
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
  {at: 2.53, src: U('swoosh-quick'), vol: 0.3},
  {at: 4.55, src: U('swoosh-slow'), vol: 0.32},
  {at: 6.45, src: U('typewriter-hit-soft'), vol: 0.4},
  {at: 7.25, src: U('swoosh-quick'), vol: 0.22},
  {at: 10.05, src: M3('page'), vol: 0.45},
  {at: 11.2, src: U('marker-pen-line'), vol: 0.35},
  {at: 12.0, src: U('transition-snap'), vol: 0.22},
  {at: 14.0, src: U('swoosh-slow'), vol: 0.28},
  {at: 14.12, src: M3('pop-1'), vol: 0.22},
  {at: 15.67, src: U('clock-tick-single'), vol: 0.55},
  {at: 16.58, src: U('clock-tick-single'), vol: 0.55},
  {at: 17.3, src: 'audio/sfx/heartbeat.mp3', vol: 0.38, dur: 1.55},
  {at: 21.55, src: U('swoosh-quick'), vol: 0.25},
  {at: 24.0, src: U('swoosh-slow'), vol: 0.28},
  {at: 24.15, src: M3('pop-1'), vol: 0.2},
  {at: 25.2, src: M3('pop-1'), vol: 0.28},
  {at: 26.42, src: U('bass-hit-short'), vol: 0.45},
  {at: 28.2, src: M3('sv-golpe-seco'), vol: 0.4},
  {at: 29.05, src: M3('paso-madera-2'), vol: 0.3},
  {at: 29.3, src: M3('page'), vol: 0.3},
  {at: 32.85, src: M3('page'), vol: 0.4},
  {at: 34.0, src: U('marker-pen-line'), vol: 0.28},
  {at: 35.45, src: M3('sofa-creak'), vol: 0.22},
  {at: 38.4, src: U('swoosh-quick'), vol: 0.2},
  {at: 38.55, src: M3('el-send-1'), vol: 0.32},
  {at: 39.2, src: U('keyboard'), vol: 0.12, dur: 0.7},
  {at: 40.55, src: U('swoosh-slow'), vol: 0.2},
  {at: 44.2, src: U('whoosh-fast'), vol: 0.32},
  {at: 46.75, src: M3('page'), vol: 0.35},
  {at: 48.4, src: U('marker-pen-line'), vol: 0.25},
  {at: 50.1, src: U('swoosh-slow'), vol: 0.2},
  {at: 52.65 - 1.4, src: M3('el-reverse-1'), vol: 0.35},
  {at: 52.66, src: U('bass-hit-short'), vol: 0.55},
  {at: 52.7, src: M3('film-luz-crece'), vol: 0.45, dur: 3.0},
  {at: 55.5, src: U('swoosh-slow'), vol: 0.22},
  {at: 58.2, src: U('swoosh-slow'), vol: 0.22},
  {at: 59.5, src: U('pop'), vol: 0.35},
];

const MUSIC_A_END = 44.2;
const TWIST = 52.66;
const END = DOS_DIAS_FRAMES / FPS;
/** Music under the voice: −~6 dB while Gabriel talks, breathes up in the gaps. */
const duck = (gf: number, base: number) => {
  let m = -90;
  for (let i = gf - 6; i <= gf + 6; i += 3) m = Math.max(m, ENV[i] ?? -90);
  return base * (m > -34 ? 0.55 : 1);
};

const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile('lumbre-host/dos-dias-mas.mp3')} />
    {/* A: the waiting — sorrow, until the re-hook */}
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
    <Sequence from={Math.round(58.2 * FPS)}>
      <Audio src={staticFile(M3('dawn-birds'))} volume={(f) => 0.07 * k(f / FPS, 0, 0.8) * (1 - k(f / FPS + 58.2, END - 0.35, END))} />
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
  {at: 0, ref: 'Juan 11'},
  {at: 10.05, ref: 'Juan 11:5'},
  {at: 12.0, ref: 'Juan 11:6'},
  {at: 24.0, ref: 'Juan 11:17'},
  {at: 29.05, ref: 'Juan 11:20–21'},
  {at: 35.45, ref: 'Juan 11'},
  {at: 46.75, ref: 'Juan 11:11'},
  {at: 50.1, ref: 'Juan 11:35'},
  {at: 52.65, ref: 'Juan 11'},
];
/** Where a graphic already says the words (and the CTA bubble at the end). */
const CAP_HIDE: [number, number][] = [
  [4.55, 7.25],
  [10.05, 12.0],
  [15.6, 17.35],
  [26.35, 29.05],
  [32.85, 35.45],
  [46.75, 50.1],
  [50.1, 52.65],
  [59.45, 62.0],
];
const GRAPHIC: [number, number][] = [
  [4.55, 7.25],
  [10.05, 12.0],
  [14.0, 21.55],
  [24.0, 29.05],
  [32.85, 35.45],
  [38.4, 40.55],
  [46.75, 52.65],
  [55.5, 58.2],
];

export const DosDiasMas: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const on = (a: number, b: number) => frame >= Math.round(a * FPS) && frame < Math.round(b * FPS);
  const inGraphic = GRAPHIC.some(([a, b]) => on(a, b));
  // "Cuatro." — the number lands a second time on the word
  const four = 1 + 0.06 * Math.sin(Math.PI * k(t, 28.2, 28.45));
  return (
    <AbsoluteFill style={{background: L.bg}}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * FPS)} durationInFrames={Math.round(s.to * FPS) - Math.round(s.from * FPS)}>
          <ShotView s={s} />
        </Sequence>
      ))}

      {/* ── story graphics ── */}
      {on(4.55, 7.25) && (
        <Drift t={t} a={4.55} b={7.25} amt={0.04}>
          <NameCard t={t} a={4.55} b={7.25} kicker="NO ERA CUALQUIER AMIGO" name="Lázaro" sub="de Betania" nameAt={6.45} />
        </Drift>
      )}
      {on(10.05, 12.0) && (
        <Drift t={t} a={10.05} b={12.0} amt={0.04}>
          <VerseCard t={t} a={10.05} b={12.0} text="Y amaba Jesús a Marta, a su hermana y a Lázaro." refText="Juan 11:5" mark={['amaba']} markAt={11.2} reveal={0.9} />
        </Drift>
      )}
      {on(14.0, 21.55) && (
        <Drift t={t} a={14.0} b={21.55} amt={0.03}>
          <StoryTimeline
            t={t}
            a={14.0}
            b={21.55}
            title="BETANIA · ESPERANDO"
            ticks={['AVISO', 'DÍA 1', 'DÍA 2', '']}
            events={[
              {at: 14.1, pos: 0, label: 'Le avisan', sub: 'Marta espera', tone: 'ash', side: 'up'},
              {at: 15.67, pos: 0.34, label: 'Un día', tone: 'ash', side: 'down'},
              {at: 16.58, pos: 0.67, label: 'Dos', tone: 'ash', side: 'down'},
              {at: 17.45, pos: 0.02, label: 'Lázaro', sub: 'ya no respira', tone: 'ember', side: 'down'},
            ]}
            span={{from: 0, to: 1, at: 19.35, label: 'TODAVÍA NO LLEGA'}}
          />
        </Drift>
      )}
      {on(24.0, 26.35) && (
        <MapRoute
          t={t}
          a={24.0}
          b={26.35}
          title="POR FIN LLEGA"
          draw={[24.2, 25.3]}
          places={[
            {x: 880, y: 820, label: 'Al otro lado', sub: 'del Jordán', at: 24.1},
            {x: 430, y: 1150, label: 'Jerusalén', at: 25.4, side: 'left', small: true},
            {x: 600, y: 1170, label: 'Betania', at: 25.2, main: true},
          ]}
        />
      )}
      {on(26.35, 29.05) && (
        <Drift t={t} a={26.35} b={29.05} amt={0.05}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${four})`}}>
            <BigNumber t={t} a={26.35} b={29.05} n={4} unit="DÍAS" sub="en la tumba" refText="Juan 11:17" slam />
          </div>
        </Drift>
      )}
      {on(32.85, 35.45) && (
        <Drift t={t} a={32.85} b={35.45} amt={0.04}>
          <VerseCard t={t} a={32.85} b={35.45} text="Señor, si hubieses estado aquí, mi hermano no habría muerto." refText="Juan 11:21" mark={['si', 'hubieses', 'estado', 'aquí,']} markAt={33.9} reveal={1.1} />
        </Drift>
      )}
      {on(38.4, 40.55) && <UnansweredMessage t={t} a={38.4} b={40.55} text="¿Podemos hablar?" sentAt={38.55} typingAt={39.15} typingEnd={39.95} />}
      {on(46.75, 50.1) && (
        <Drift t={t} a={46.75} b={50.1} amt={0.04}>
          <VerseCard t={t} a={46.75} b={50.1} text="Nuestro amigo Lázaro duerme; mas voy para despertarle." refText="Juan 11:11" mark={['despertarle.']} markAt={48.4} reveal={1.2} />
        </Drift>
      )}
      {on(50.1, 52.65) && (
        <Drift t={t} a={50.1} b={52.65} amt={0.04}>
          <OriginalWord t={t} a={50.1} b={52.65} script="greek" word="ἐδάκρυσεν" translit="edákrysen" meaning="lloró" note="Sabía el final. Y lloró igual." />
        </Drift>
      )}
      {on(55.5, 58.2) && (
        <Drift t={t} a={55.5} b={58.2} amt={0.03}>
          <FeltVsReal t={t} a={55.5} b={58.2} felt="LO QUE ELLAS SENTÍAN" real="LO QUE ÉL PREPARABA" reveal={56.05} xLabels={['EL AVISO', 'DÍA 4']} />
        </Drift>
      )}

      {/* the twist: a warm flash that settles (impact #2) */}
      {on(52.65, 53.4) && <AbsoluteFill style={{background: '#FFE6B8', opacity: 0.55 * (1 - eOut(k(t, 52.66, 53.4))), mixBlendMode: 'screen'}} />}
      {/* frame 0 hit: a short white-warm flash (impact #1) */}
      {on(0, 0.2) && <AbsoluteFill style={{background: '#FFF0DA', opacity: 0.18 * (1 - k(t, 0, 0.2)), mixBlendMode: 'screen'}} />}

      {/* soft vignette over everything (one world) */}
      <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,4,${0.35 + 0.1 * eInOut(k(t, 44.2, 46.75))}) 100%)`}} />

      {/* ── overlay ── */}
      <RefTag t={t} refs={REFS} hidden={on(0, 0.75) || on(58.2, 62.3)} />
      <Chapter t={t} a={14.0} b={16.4} n="01" label="LA ESPERA" />
      <Chapter t={t} a={44.26} b={46.6} n="02" label="LO QUE CASI NADIE NOTA" />
      <Captions t={t} words={WORDS} keywords={KEYWORDS} accent={L.gold} font={SANS} hide={CAP_HIDE} y={(tt) => (inGraphic && GRAPHIC.some(([a, b]) => tt >= a && tt < b) ? 1580 : 1440)} />
      <Declaration t={t} a={59.48} lead="Escribe" word="Confío" top={1400} />
      <SoundTrack />
    </AbsoluteFill>
  );
};
