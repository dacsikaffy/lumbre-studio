/**
 * LoQueDiosVio: "¿Por qué Dios te alejó de esa persona? Cinco razones, y la última duele." (61.1 s)
 * Primer video Toon Glass + mundo 3D (dic. 2026). Corte largo de TikTok (60–80 s).
 * Locución: public/lo-que-dios-vio.mp3 (ElevenLabs "Abel", tensada de 69.6 s a 1.05).
 * Loop: "…a quien hoy se está preguntando…" → "¿Por qué Dios te alejó de esa persona?".
 *
 * Sofía = "tú". Tomás = "esa persona" (recuerdos fríos). Plan de planos aprobado por el usuario:
 *   S1 hook+s1   salón de noche: Sofía sentada mirando el móvil; empuje lento → rápido a su cara
 *   S2 p1        RECUERDO: Tomás le habla sonriendo; en "vivía" su cara se enfría y mira su móvil; órbita + foco
 *   S3 p2        su luz baja ("pequeña") con grúa hacia arriba; en "completa" vuelve a encenderse
 *   S4 p3        de rodillas, agotada, en el haz de la luna; contrapicado con iris → tilt a la ventana
 *   S5 p4        corte desde la luna: ella espera en la ventana; Tomás se va caminando
 *   S6 rehook    latigazo + empuje rápido a sus ojos
 *   S7 p5        sentada con el móvil; el haz de luz a su lado; en "paz" se gira hacia la luz
 *   S8 rescue+cta  destello → parque al atardecer: llanto → paz → alegría; luz dorada que sube; grúa atrás;
 *                al final mira a cámara (burbuja "Confío") y el loop vuelve al salón
 */
import React from 'react';
import analysis from '../narration/lo-que-dios-vio.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo} from '../../templates/defineVideo';
import type {ScriptData} from '../types';
import {Video3D, type Shot3D} from '../../world3d/Video3D';
import {CamPath, E} from '../../world3d/camera';
import type {Actor3D} from '../../world3d/Stage3D';
import type {V3} from '../../world3d/core';
import {parkHeight} from '../../world3d/ParkSunset';
import {poseAt} from '../../characters/poses';
import type {FaceExpr, FaceKey} from '../../characters/Face';

const A = analysis as unknown as NarrationAnalysis;
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** Segundo (absoluto) en que la voz dice `needle` (la primera vez después de `after`). */
const W = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`LoQueDiosVio: palabra no encontrada "${needle}"`);
  return w.start;
};
const GOLD = '#FBBF24';
const k = (at: number, expr: FaceExpr): FaceKey => ({at, expr});

/* ── Tiempos de la locución ── */
const T = {
  uno: W('uno'),
  vivia: W('vivia'),
  vacia: W('vacia'),
  dos: W('dos', 14),
  pequena: W('pequena'),
  completa: W('completa'),
  tres: W('tres', 20),
  cansancio: W('cansancio'),
  quereia: W('queria'),
  cuatro: W('cuatro'),
  cambiar: W('cambiar'),
  llegar: W('llegar'),
  quinta: W('quinta') - 0.25,
  vio5: W('vio', 40),
  paz: W('paz'),
  poreso: W('por', 49.5),
  rescatando: W('rescatando'),
  viene: W('viene', 56),
  escribe: W('escribe'),
  end: A.durationSec,
};
const LEAD = 0.15;
const cut = (sec: number) => +(sec - LEAD).toFixed(3);

/* ── Lugares (metros) ── */
const SOFA: V3 = [-0.35, 0, -1.55];
const SOFA_HEAD: V3 = [-0.35, 1.2, -1.55];
const MOONBEAM: V3 = [0.95, 0, -1.0];
const WINDOW_SPOT: V3 = [1.2, 0, -2.0];
const MOON: V3 = [1.92, 2.32, -2.9];
const SOFIA_H = 1.65;
const TOMAS_H = 1.82;

type Rig = Omit<Actor3D['rig'], 'role'>;
const sofia = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: SOFIA_H, rig: {outfit: 'dress', heartColor: GOLD, ...rig, role: 'female'}, ...extra});
const tomas = (rig: Rig, at: V3, extra: Partial<Actor3D> = {}): Actor3D => ({at, height: TOMAS_H, rig: {outfit: 'jacket-jeans', ...rig, role: 'male'}, ...extra});

/* ── Planos ── */

const s1: Shot3D = (() => {
  const start = 0;
  const end = cut(T.uno);
  const d = end - start;
  return {
    id: 's1',
    start,
    end,
    set: 'living',
    path: new CamPath({pos: [0.7, 1.55, 4.6], target: [-0.2, 0.95, -1.6], fov: 42}).pushIn(d, {to: {pos: [-0.22, 1.28, -0.35], target: SOFA_HEAD, fov: 32, focus: 1.25, aperture: 7}}),
    cast: () => [sofia({posture: 'sitting', face: {expr: [k(0, 'worried'), k(1.9, 'sad'), k(3.6, 'worried')], gaze: [0.2, 0.7]}, heartGlow: 0.15, glowIntensity: 0.6}, SOFA, {phone: true})],
  };
})();

const s2: Shot3D = (() => {
  const start = cut(T.uno);
  const end = cut(T.dos);
  const L = (abs: number) => abs - start;
  const TOM: V3 = [-0.7, 0, -0.3];
  const SOF: V3 = [0.6, 0, -0.5];
  const path = new CamPath({pos: [0.35, 1.45, 3.4], target: [-0.05, 1.35, -0.4], fov: 40, focus: 3.6, aperture: 0})
    .orbit(L(T.vivia), {center: [-0.05, 1.3, -0.4], degrees: 30, dolly: -0.4})
    .move(end - T.vivia, {pos: [-0.25, 1.55, 1.35], target: [-0.7, 1.62, -0.3], fov: 34}, E.inOut);
  path.rack(L(T.vivia) - 0.2, 0.8, {focus: 1.7, aperture: 6});
  return {
    id: 's2',
    start,
    end,
    set: 'living',
    memory: true,
    in: 'whip',
    path,
    cast: (t) => {
      const cold = t > L(T.vivia);
      return [
        tomas({pose: cold ? 'idle' : poseAt(t, [{at: 0, pose: 'offer'}, {at: 2.4, pose: 'beckon'}]), face: {expr: [k(0, 'smile'), k(1.3, 'joy'), k(3.0, 'smile'), k(L(T.vivia), 'neutral'), k(L(T.vivia) + 0.9, 'smug')], talk: cold ? 0 : 0.9, gaze: cold ? [0.2, 0.85] : [0.85, 0]}}, TOM, {phone: t > L(T.vivia) + 0.6}),
        sofia({flipHorizontal: true, pose: 'idle', heartGlow: 0.55, face: {expr: [k(0, 'love'), k(L(T.vivia) + 0.3, 'worried'), k(L(T.vacia), 'sad')], gaze: [0.85, 0]}}, SOF),
      ];
    },
  };
})();

const s3: Shot3D = (() => {
  const start = cut(T.dos);
  const end = cut(T.tres);
  const L = (abs: number) => abs - start;
  const SOF: V3 = [0, 0, -0.6];
  const path = new CamPath({pos: [0.35, 1.45, 2.2], target: [0, 1.25, -0.6], fov: 38})
    .hold(L(T.pequena) - 0.6, {drift: [0.1, 0, -0.15]})
    .crane(L(T.completa) - L(T.pequena) + 0.3, {up: 1.5, back: 2.4, target: [0, 0.9, -0.6], fov: 44})
    .pushIn(0.9, {to: {pos: [0.2, 1.45, 1.4], target: [0, 1.38, -0.6], fov: 34}, ease: E.out})
    .hold(Math.max(0.3, end - start - (L(T.completa) + 0.3 + 0.9)));
  return {
    id: 's3',
    start,
    end,
    set: 'living',
    in: 'dissolve',
    path,
    cast: (t) => {
      const lit = t > L(T.completa);
      const dim = t < L(T.pequena) ? 1 : lit ? 1 : Math.max(0.15, 1 - (t - L(T.pequena)) / 2.2);
      return [
        sofia(
          {
            pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: L(T.pequena), pose: 'grieve', dur: 0.8}, {at: L(T.completa), pose: 'praise', dur: 0.5}]),
            glowIntensity: dim,
            heartGlow: lit ? 1 : 0.3 * dim,
            face: {expr: [k(0, 'neutral'), k(L(T.pequena), 'sad'), k(L(T.completa), 'joy')], fx: [{kind: 'sparkle', at: L(T.completa)}], fill: {color: GOLD, amount: lit ? Math.min(0.6, (t - L(T.completa)) * 1.2) : 0}},
          },
          SOF,
        ),
      ];
    },
  };
})();

const s4: Shot3D = (() => {
  const start = cut(T.tres);
  const end = cut(T.cuatro);
  const L = (abs: number) => abs - start;
  const head: V3 = [MOONBEAM[0], 1.0, MOONBEAM[2]];
  const path = new CamPath({pos: [0.65, 0.35, 1.7], target: [0.95, 0.85, -1.0], fov: 46, iris: 0.42})
    .move(L(T.quereia) - 0.3, {pos: [0.72, 0.42, 1.15]}, E.inOut, 'POV')
    .tiltReveal(end - start - (L(T.quereia) - 0.3), {to: [1.75, 2.15, -2.85], drift: [0.1, 0.5, 0.2], fov: 40});
  path.rack(L(T.quereia), 1.2, {iris: 0});
  void head;
  return {
    id: 's4',
    start,
    end,
    set: 'living',
    in: 'dissolve',
    path,
    cast: (t) => [
      sofia(
        {
          posture: 'kneeling',
          pose: 'grieve',
          heartGlow: t > L(T.quereia) ? Math.min(0.8, (t - L(T.quereia)) * 0.6) : 0.1,
          glowIntensity: 0.5,
          face: {expr: [k(0, 'worried'), k(2.0, 'sad'), k(3.8, 'cry'), k(L(T.quereia) + 0.6, 'peace')], fx: [{kind: 'sweat', at: 0.4, until: 3.6}, {kind: 'tear', at: 3.9, until: L(T.quereia) + 0.4}], gaze: [0.4, 0.6]},
        },
        MOONBEAM,
      ),
    ],
  };
})();

const s5: Shot3D = (() => {
  const start = cut(T.cuatro);
  const end = cut(T.quinta + 0.25);
  const L = (abs: number) => abs - start;
  const path = new CamPath({pos: [0.85, 1.6, 1.0], target: MOON, fov: 34}).tiltReveal(2.6, {to: [1.2, 1.4, -2.0], drift: [-0.3, -0.15, 0.5], fov: 42}).hold(end - start - 2.6, {drift: [-0.25, 0, -0.2]});
  return {
    id: 's5',
    start,
    end,
    set: 'living',
    path,
    cast: (t) => {
      const walkT = Math.max(0, t - 1.6);
      const x = 0.9 - walkT * 0.85;
      return [
        sofia({flipHorizontal: true, pose: 'lookUp', heartGlow: 0.25, face: {expr: [k(0, 'sad'), k(L(T.cambiar), 'worried'), k(L(T.llegar), 'sad')], gaze: [-0.3, -0.6]}}, WINDOW_SPOT),
        ...(x > -3.4
          ? [tomas({view: 'profile', flipHorizontal: true, posture: 'walking', walkPhase: (walkT * 1.5) % 1, tintColor: '#5A7BE0', tintAmount: 0.7, glowIntensity: 0.3, face: {expr: 'neutral', gaze: [0.6, 0]}}, [x, 0, -0.7] as V3)]
          : []),
      ];
    },
  };
})();

const s6: Shot3D = (() => {
  const start = cut(T.quinta + 0.25);
  const end = cut(T.vio5);
  const head: V3 = [WINDOW_SPOT[0], 1.48, WINDOW_SPOT[2]];
  return {
    id: 's6',
    start,
    end,
    set: 'living',
    in: 'whip',
    path: new CamPath({pos: [0.9, 1.5, -0.2], target: head, fov: 40, focus: 1.9, aperture: 5}).pushIn(end - start, {to: {pos: [1.12, 1.5, -1.25], target: head, fov: 30, focus: 0.8}}),
    cast: () => [sofia({flipHorizontal: true, pose: 'idle', heartGlow: 0.2, face: {expr: [k(0, 'shock'), k(1.3, 'sad')], fx: [{kind: 'shock', at: 0.05}], gaze: [0, 0]}}, WINDOW_SPOT)],
  };
})();

const s7: Shot3D = (() => {
  const start = cut(T.vio5);
  const end = cut(T.poreso);
  const L = (abs: number) => abs - start;
  const turn = L(T.paz) - 0.4;
  const path = new CamPath({pos: [-1.25, 1.35, 0.7], target: [-0.35, 1.0, -1.55], fov: 38, focus: 2.4, aperture: 5})
    .orbit(turn, {center: [-0.35, 1.0, -1.55], degrees: -28, dolly: -0.3})
    .move(end - start - turn, {target: [0.6, 1.25, -1.6], fov: 42}, E.inOut);
  path.rack(turn, 1.0, {focus: 3.2});
  return {
    id: 's7',
    start,
    end,
    set: 'living',
    in: 'dissolve',
    path,
    cast: (t) => {
      const looked = t > turn;
      return [
        sofia({posture: 'sitting', heartGlow: looked ? Math.min(1, (t - turn) * 0.8) : 0.15, glowIntensity: looked ? 1 : 0.55, face: {expr: [k(0, 'neutral'), k(2.6, 'worried'), k(5.0, 'sad'), k(turn, 'shock'), k(turn + 0.7, 'peace')], gaze: looked ? [0.85, -0.5] : [0.1, 0.75]}}, SOFA, {phone: !looked}),
      ];
    },
  };
})();

const s8: Shot3D = (() => {
  const start = cut(T.poreso);
  const end = T.end;
  const L = (abs: number) => abs - start;
  const at: V3 = [0, parkHeight(0, -0.2), -0.2];
  const head: V3 = [0, at[1] + 1.45, -0.2];
  const path = new CamPath({pos: [0.25, at[1] + 1.45, 1.55], target: head, fov: 36})
    .hold(L(T.rescatando) - 0.6, {drift: [0.08, 0.02, 0.1]})
    .crane(L(T.escribe) - L(T.rescatando) + 0.6, {up: 1.3, back: 4.2, target: [0, at[1] + 1.6, -6], fov: 46})
    .hold(end - start - L(T.escribe), {drift: [0.15, 0.05, -0.25]});
  return {
    id: 's8',
    start,
    end,
    set: 'park',
    in: 'flash',
    path,
    cast: (t) => {
      const fillUp = Math.max(0, Math.min(1, (t - L(T.rescatando)) / 1.2));
      const fillDown = Math.max(0, Math.min(1, (t - L(T.viene)) / 1.5));
      return [
        sofia(
          {
            pose: poseAt(t, [{at: 0, pose: 'idle'}, {at: L(T.rescatando), pose: 'offer'}, {at: L(T.viene) - 0.4, pose: 'praise', dur: 0.6}, {at: L(T.escribe) + 0.4, pose: 'idle', dur: 0.7}]),
            heartGlow: Math.min(1, 0.3 + fillUp),
            face: {
              expr: [k(0, 'cry'), k(L(T.rescatando) - 2.0, 'peace'), k(L(T.rescatando), 'joy'), k(L(T.escribe), 'smile'), k(L(T.escribe) + 1.6, 'love')],
              fx: [{kind: 'tear', at: 0, until: 1.6}, {kind: 'sparkle', at: L(T.rescatando), color: '#FFF1B8'}],
              fill: {color: GOLD, amount: 0.85 * fillUp * (1 - 0.6 * fillDown)},
              gaze: t > L(T.escribe) ? [0, 0] : [0, -0.5],
            },
          },
          at,
        ),
      ];
    },
  };
})();

const SHOTS: Shot3D[] = [s1, s2, s3, s4, s5, s6, s7, s8];

/* ── Capa del canal (gancho, subtítulos, monedas, re-gancho, comentario, música) ── */

const built = defineVideo({
  id: 'LoQueDiosVio',
  title: '¿Por qué Dios te alejó de esa persona?',
  template: 'listicle',
  analysis: A,
  narration: 'lo-que-dios-vio.mp3',
  cast: 'modern',
  music: 'audio/music/gen/esperanza-crece.mp3',
  thumbnailTitle: '¿Por qué Dios te [alejó] de esa persona?',
  rehook: true,
  comment: {text: 'Confío', at: 'escribe', until: 'preguntando'},
  text: `
#hook ¿Por qué Dios te alejó | de esa [persona]? |
#s1 Cinco razones, | y la última [duele]. |
#p1 Uno: vio su [corazón], | cuando tú solo escuchabas | sus palabras. |
#p1b Lo que te decía | no era lo que [vivía], | y Dios no iba a dejar | que construyeras tu vida | sobre una promesa [vacía]. |
#p2 Dos: vio tu [futuro]. | Esa relación te hacía [pequeña], | te apagaba poco a poco, | y Dios te quiere [completa]. |
#p3 Tres: vio tu [cansancio]. | Llevabas tanto tiempo | sosteniéndolo todo tú sola... | y Él no quería verte [cargar] | lo que no te tocaba. |
#p4 Cuatro: vio lo que [venía]. | Esa persona no iba a cambiar, | y Dios no iba a dejarte esperando | algo que nunca iba a [llegar]. |
#rehook Y la quinta | es la que más cuesta [aceptar]... |
#p5 Vio que esa persona | ocupaba el lugar de [Él]. | Le contabas todo a esa persona | y casi nada a Dios. | La buscabas para sentir una [paz] | que solo Él te puede dar. |
#rescue Por eso dolió tanto [soltarla]. | Pero Dios no te quitó nada: | te estaba [rescatando]. | Y lo que viene ahora, | viene de [Él]. |
#cta Escribe [Confío] | y envíaselo a quien hoy | se está preguntando... |
`,
  sections: [
    {id: 'hook'},
    {id: 's1', transition: 'none'},
    {id: 'p1', point: 'Vio su corazón', transition: 'whip'},
    {id: 'p1b', transition: 'none'},
    {id: 'p2', point: 'Vio tu futuro', transition: 'crossfade'},
    {id: 'p3', point: 'Vio tu cansancio', transition: 'crossfade'},
    {id: 'p4', point: 'Vio lo que venía', transition: 'none'},
    {id: 'rehook', rehook: true, transition: 'whip'},
    {id: 'p5', point: 'Ocupaba Su lugar', verse: 'Éxodo 20:3', transition: 'crossfade'},
    {id: 'rescue', verse: 'Salmo 34:18', transition: 'dipWhite'},
    {id: 'cta', continue: true},
  ],
});

type VideoProps = {script: ScriptData; layers?: 'all' | 'video' | 'audio'; overlays?: boolean};
export const loQueDiosVio = {
  ...built,
  // miniatura: sentada con el móvil, de noche (p5) — plano estable, cara triste, título arriba
  thumbnailAt: 44,
  component: ((p: VideoProps) => <Video3D {...p} shots={SHOTS} total={built.durationInFrames / built.fps} />) as React.FC<VideoProps>,
};
