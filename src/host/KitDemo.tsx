/**
 * LUMBRE host format — graphics kit demo (Dec 2026). ~30 s, Gabriel (`lumbre-host-b-adult`) cut with the story
 * graphics, on sample content from Juan 11 (Lázaro). Not a finished video: no narration yet (the mouth follows the
 * sample word timings), it shows the kit's look, pacing and how host shots and graphics alternate.
 *   Lumbre-HostFrames  {which: 'plate'} → public/lumbre-host/plate.jpg (the host's room, defocused, empty)
 *   Lumbre-KitDemo                       → the demo
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Stage3D, type Actor3D} from '../world3d/Stage3D';
import {CamPath, E, type CamState} from '../world3d/camera';
import {SETS, shadowsOf, type SetDef} from '../world3d/sets';
import type {V3} from '../world3d/core';
import {Captions, type Word} from '../channels/undiamas/ff/Captions';
import {BigNumber, Declaration, FeltVsReal, MapRoute, OriginalWord, StoryTimeline, VerseCard} from './Beats';
import {Chapter, Drift, L, RefTag, SANS} from './kit';
import './LumbreHost';
import {SanctuarySet, sanctuaryLook} from './sets/Sanctuary';
import {talkFromPhrases} from './talk';

/* ───────────── sample narration (Spanish): phrase timings → per-word timings ───────────── */
const PHRASES: [number, number, string][] = [
  [0.05, 1.5, 'Le dijeron que su amigo se moría.'],
  [1.6, 3.2, 'Y Jesús se quedó dos días más.'],
  [3.4, 5.6, 'A propósito. Juan once, seis.'],
  [5.9, 8.6, 'Caminó desde el otro lado del Jordán hasta Betania.'],
  [8.9, 11.9, 'Cuando llegó, Lázaro llevaba cuatro días en la tumba.'],
  [12.2, 15.8, 'Le avisan. Muere. Él espera. Llega tarde.'],
  [16.0, 18.6, 'Marta le dijo: si hubieras estado aquí…'],
  [18.8, 22.2, 'Ellas sentían que Dios llegó tarde. Él estaba preparando algo más grande.'],
  [22.5, 25.4, 'Y aun sabiendo el final, Jesús lloró.'],
  [25.7, 28.2, 'Si estás esperando, no te olvidó.'],
];
const WORDS: Word[] = PHRASES.flatMap(([a, b, s]) => {
  const ws = s.split(' ');
  const len = ws.reduce((n, w) => n + w.length + 2, 0);
  let c = a;
  return ws.map((w) => {
    const d = ((b - a) * (w.length + 2)) / len;
    const o = {text: w, start: c, end: c + d * 0.9};
    c += d;
    return o;
  });
});
const KEYWORDS = ['dos', 'días', 'propósito', 'Betania', 'cuatro', 'tarde', 'lloró', 'olvidó', 'grande'];
/** Smooth speech presence from the sample phrases (real videos: talkFromEnvelope on the tightened narration). */
const talkAt = talkFromPhrases(PHRASES.map(([a, b]) => [a, b]));

/* ───────────── Gabriel in the living room at night (temporary set until his own is built) ───────────── */
const AT: V3 = [-0.3, 0, -0.9];
const HY = 1.5;
type Expr = string | {at: number; expr: string}[];
const gabriel = (t: number, expr: Expr, extra: Record<string, unknown> = {}): Actor3D => ({
  at: AT,
  height: 1.8,
  facing: [0.2, 0, 2],
  rig: {role: 'male', rigStyle: 'lumbre-host-b-adult', face: {expr, talk: talkAt(t), gaze: [0.05, 0]}, ...extra} as Actor3D['rig'],
});
const cam = (side: number, dist: number, fov: number, dy = 0): CamState => ({pos: [AT[0] + side, HY + 0.06 + dy, AT[2] + dist], target: [AT[0], HY + 0.02 + dy * 0.5, AT[2]], fov, aperture: 0});

const HostShot: React.FC<{from: number; to: number; path: CamPath; expr: Expr; extra?: Record<string, unknown>}> = ({from, to, path, expr, extra}) => {
  const def = SETS.living as SetDef;
  const look = def.look('night');
  return (
    <Sequence from={Math.round(from * 60)} durationInFrames={Math.round(to * 60) - Math.round(from * 60)}>
      <Stage3D
        path={path}
        set={def.node('night')}
        fog={look.fog}
        light={look.light}
        grade={look.grade}
        shadows={shadowsOf(look)}
        bloom={look.bloom}
        cast={(lt) => [gabriel(lt + from, typeof expr === 'string' ? expr : expr.map((k) => ({at: k.at - from, expr: k.expr})), extra)]}
      />
    </Sequence>
  );
};

export const HostFrames: React.FC<{which: 'plate'}> = () => {
  // the host's room (El Santuario, night), empty and out of focus: the cross glows soft on the left third
  const look = sanctuaryLook('night');
  return (
    <Stage3D
      path={new CamPath({pos: [1.3, 1.55, 2.2], target: [0.8, 1.75, -3.0], fov: 50, focus: 0.5, aperture: 24}, 0).hold(1, {drift: [0, 0, 0]})}
      set={<SanctuarySet variant="night" />}
      fog={look.fog}
      light={look.light}
      grade={look.grade}
      shadows={{}}
      bloom={look.bloom}
      cast={() => []}
    />
  );
};

/* ───────────── timeline ───────────── */
const on = (t: number, a: number, b: number) => t >= a && t < b;
const REFS = [
  {at: 0, ref: 'Juan 11'},
  {at: 3.4, ref: 'Juan 11:6'},
  {at: 5.9, ref: 'Juan 10:40 · 11:17'},
  {at: 16.0, ref: 'Juan 11:21'},
  {at: 22.5, ref: 'Juan 11:35'},
];

export const KitDemo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <AbsoluteFill style={{background: L.bg}}>
      {/* host shots */}
      <HostShot
        from={0}
        to={3.4}
        expr={[{at: 0, expr: 'neutral'}, {at: 0.4, expr: 'worried'}, {at: 1.7, expr: 'doubt'}]}
        path={new CamPath(cam(0.55, 1.95, 42, 0.02), 0.25).move(0.7, cam(0.18, 1.75, 37), E.out).hold(2.7, {drift: [0.04, 0, -0.08]})}
      />
      <HostShot from={16.0} to={18.8} expr="sad" path={new CamPath(cam(-0.45, 1.95, 42), 0.3).move(2.8, cam(-0.25, 1.8, 38), E.inOut)} />
      <HostShot
        from={25.5}
        to={30}
        expr={[{at: 25.5, expr: 'peace'}, {at: 27.2, expr: 'smile'}]}
        path={new CamPath(cam(0.35, 2.0, 44), 0.25).move(2.0, cam(0.2, 1.75, 38), E.out).hold(2.5, {drift: [0.02, 0, -0.05]})}
      />

      {/* story graphics */}
      {on(t, 3.4, 5.9) && (
        <Drift t={t} a={3.4} b={5.9} amt={0.04}>
          <VerseCard t={t} a={3.4} b={5.9} text="se quedó dos días más en el lugar donde estaba." refText="Juan 11:6" mark={['dos', 'días', 'más']} markAt={4.7} reveal={1.1} />
        </Drift>
      )}
      {on(t, 5.9, 8.9) && (
        <MapRoute
          t={t}
          a={5.9}
          b={8.9}
          title="EL CAMINO A BETANIA"
          draw={[6.5, 8.0]}
          places={[
            {x: 880, y: 820, label: 'Al otro lado', sub: 'del Jordán', at: 6.2},
            {x: 430, y: 1150, label: 'Jerusalén', at: 8.1, side: 'left', small: true},
            {x: 600, y: 1170, label: 'Betania', at: 7.9, main: true},
          ]}
        />
      )}
      {on(t, 8.9, 12.2) && (
        <Drift t={t} a={8.9} b={12.2} amt={0.05}>
          <BigNumber t={t} a={8.9} b={12.2} n={4} unit="DÍAS" sub="en la tumba" refText="Juan 11:17" />
        </Drift>
      )}
      {on(t, 12.2, 16.0) && (
        <StoryTimeline
          t={t}
          a={12.2}
          b={16.0}
          title="LO QUE PASÓ, DÍA POR DÍA"
          ticks={['DÍA 0', '1', '2', '3', '4']}
          events={[
            {at: 12.4, pos: 0, label: 'Le avisan', sub: 'Lázaro muere', tone: 'ash'},
            {at: 13.4, pos: 0.5, label: 'Él espera', sub: '2 días', tone: 'ember'},
            {at: 14.7, pos: 1, label: 'Llega', sub: '4 días después', tone: 'gold'},
          ]}
          span={{from: 0, to: 1, at: 14.0, label: '“TARDE”'}}
        />
      )}
      {on(t, 18.8, 22.5) && (
        <Drift t={t} a={18.8} b={22.5} amt={0.03}>
          <FeltVsReal t={t} a={18.8} b={22.5} felt="LO QUE SENTÍAN" real="LO QUE DIOS HACÍA" reveal={20.6} xLabels={['DÍA 0', 'DÍA 4']} />
        </Drift>
      )}
      {on(t, 22.5, 25.5) && (
        <Drift t={t} a={22.5} b={25.5} amt={0.04}>
          <OriginalWord t={t} a={22.5} b={25.5} script="greek" word="ἐδάκρυσεν" translit="edákrysen" meaning="lloró" note="Sabía que lo iba a resucitar. Y lloró igual." />
        </Drift>
      )}

      {/* overlay */}
      <RefTag t={t} refs={REFS} />
      <Chapter t={t} a={5.9} b={8.6} n="01" label="LA ESPERA" />
      <Chapter t={t} a={18.8} b={21.6} n="02" label="EL GIRO" />
      <Captions t={t} words={WORDS} keywords={KEYWORDS} accent={L.gold} font={SANS} hide={[[3.4, 5.9], [8.9, 11.9], [22.5, 25.4], [28.2, 30]]} y={(tt) => (on(tt, 5.9, 8.9) || on(tt, 12.2, 16) || on(tt, 18.8, 22.5) ? 1560 : 1430)} />
      <Declaration t={t} a={28.2} lead="Escribe" word="Confío" top={1400} />
    </AbsoluteFill>
  );
};
