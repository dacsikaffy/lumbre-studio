/**
 * PuertaCerradaPorQue: "¿Por qué Dios cierra la puerta que le pediste abrir? Tres razones, y la última duele." (31.4 s)
 * Experimento #1 (docs/EXPERIMENTS.md): crecer. Gancho en pregunta, serie dios-por-que, cierre "Confío" + compartir.
 * Locución: public/puerta-cerrada-por-que.mp3 (tensada de 35.6 s a 1.05). Loop: "…se está preguntando…" → la pregunta.
 * Un protagonista (él) y una sola puerta que cuenta la historia.
 *
 *   hook   noche: él tiende la mano a una puerta cerrada; no se abre (golpe seco en "abrir")
 *   s1     mismo plano: "la última duele" → su luz baja
 *   p1     tormenta: detrás de la puerta, dos sombras esperan; relámpago en "romper"
 *   p1b    "Dios ve": su corazón se enciende, las sombras se van
 *   p2     atardecer: otra puerta se abre hacia la luz en "mejor"; él cruza
 *   p2b    mismo plano ("lo abre con la otra"): chispas doradas
 *   rehook noche: él de rodillas, solo; latido
 *   p3     luz divina: el haz cae sobre él en "Él"; aura en "oración"
 *   cta    continúa el plano del 3: burbuja de comentario "Confío"
 */
import analysis from '../narration/puerta-cerrada-por-que.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import {defineVideo, type SectionCtx} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;
const GOLD = '#FBBF24';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`PuertaCerradaPorQue: palabra no encontrada "${needle}"`);
  return w.start;
};

/* ── Escenas ── */

/** Gancho: tiende la mano a la puerta y no se abre. `dimAt`: su luz baja (s1). */
const knock = (o: {knockAt: number; dimAt?: number}): StageProps => ({
  items: [{kind: 'door', x: 700, y: FEET, scale: 1.5, behind: true, t: 0}],
  actors: [
    {
      role: 'male',
      x: 380,
      y: FEET,
      scale: 1.02,
      heartColor: GOLD,
      poses: [{at: 0, pose: 'idle'}, {at: o.knockAt - 0.5, pose: 'reach'}, {at: o.knockAt + 0.7, pose: 'idle'}],
      keys: {heartGlow: o.dimAt !== undefined ? [{at: 0, value: 0.6}, {at: o.dimAt - 0.2, value: 0.6}, {at: o.dimAt + 0.6, value: 0.1}] : [{at: 0, value: 0.6}]},
    },
  ],
  sounds: [{type: 'thud', at: o.knockAt, intensity: 0.7}],
});
const hook = ({kw}: SectionCtx): StageProps => knock({knockAt: kw('abrir')});
const hurts = ({kw}: SectionCtx): StageProps => knock({knockAt: -10, dimAt: kw('duele')});

/** Uno: detrás de la puerta cerrada esperaban dos sombras; relámpago en "romper". */
const danger = ({kw}: SectionCtx): StageProps => {
  const romper = kw('romper');
  return {
    items: [{kind: 'door', x: 540, y: FEET, scale: 1.5, behind: true, t: 0}],
    actors: [
      {role: 'male', x: 230, y: FEET, scale: 1, heartColor: GOLD, pose: 'idle', keys: {heartGlow: [{at: 0, value: 0.2}]}},
      ...[790, 940].map((x, i) => ({
        role: 'shadow' as const,
        x,
        y: FEET,
        scale: 1.02 - i * 0.06,
        flipHorizontal: true,
        poses: [{at: 0, pose: 'idle' as const}, {at: romper - 0.3, pose: 'reach' as const}],
        keys: {x: [{at: 0.2, value: x + 120}, {at: romper, value: x, ease: 'out' as const}]},
      })),
    ],
    effects: [{kind: 'shockwave', at: romper, x: 540, y: 1100, color: '#93C5FD'}],
    sounds: [{type: 'lightning', at: romper - 0.05, intensity: 0.8}],
  };
};

/** "Dios ve lo que tú todavía no puedes ver": su corazón se enciende y las sombras se van. */
const godSees = ({kw}: SectionCtx): StageProps => {
  const ve = kw('ve');
  return {
    items: [{kind: 'door', x: 540, y: FEET, scale: 1.5, behind: true, t: 0}],
    actors: [
      {role: 'male', x: 230, y: FEET, scale: 1, heartColor: GOLD, poses: [{at: 0, pose: 'idle'}, {at: ve, pose: 'lookUp'}], keys: {heartGlow: [{at: ve - 0.2, value: 0.2}, {at: ve + 0.5, value: 1}], glowIntensity: [{at: ve, value: 0.6}, {at: ve + 0.6, value: 1}]}},
      ...[790, 940].map((x, i) => ({
        role: 'shadow' as const,
        x,
        y: FEET,
        scale: 1.02 - i * 0.06,
        flipHorizontal: true,
        pose: 'reach' as const,
        keys: {x: [{at: ve, value: x}, {at: ve + 0.9, value: x + 260, ease: 'out' as const}], visible: [{at: ve + 0.3, value: 1}, {at: ve + 0.9, value: 0}]},
      })),
    ],
    effects: [{kind: 'burst', at: ve, x: 230, y: 980, color: '#FFF4D6'}],
    sounds: [{type: 'glow.warm', at: ve}],
  };
};

/** Dos: una puerta se abre hacia la luz en "mejor" y él cruza. `sparkAt`: chispas (p2b). */
const better = (o: {openAt: number; sparkAt?: number}): StageProps => ({
  items: [{kind: 'door', x: 720, y: FEET, scale: 1.5, behind: true, keys: {t: [{at: o.openAt, value: 0}, {at: o.openAt + 0.8, value: 1, ease: 'overshoot'}]}}],
  actors: [
    {
      role: 'male',
      x: 300,
      y: FEET,
      scale: 1,
      view: 'profile',
      walkWhenMoving: true,
      heartColor: GOLD,
      keys: {x: [{at: o.openAt + 0.4, value: 300}, {at: o.openAt + 2.4, value: 620, ease: 'inOut'}], heartGlow: [{at: o.openAt, value: 0.4}, {at: o.openAt + 0.8, value: 1}]},
    },
  ],
  effects: [{kind: 'burst', at: o.openAt + 0.3, x: 720, y: 1230, color: '#FFF0C8'}, ...(o.sparkAt !== undefined ? [{kind: 'sparks' as const, at: o.sparkAt, x: 700, y: 1000, color: '#FEF3C7'}] : [])],
  sounds: [{type: 'door.open', at: o.openAt - 0.1}, ...(o.sparkAt !== undefined ? [{type: 'shine' as const, at: o.sparkAt, intensity: 0.6}] : [])],
});
const p2 = ({kw}: SectionCtx): StageProps => better({openAt: kw('mejor')});
const p2b = ({kw}: SectionCtx): StageProps => better({openAt: -10, sparkAt: kw('abre')});

/** Re-gancho: él solo y de rodillas. */
const rehook = (): StageProps => ({
  actors: [{role: 'male', x: 540, y: 1430, scale: 0.95, view: 'profile', pose: 'kneelPray', heartColor: GOLD, keys: {glowIntensity: [{at: 0, value: 0.3}]}}],
  sounds: [{type: 'heartbeat', at: 0.4}],
});

/** Tres: vuelve a Él. El haz cae en "Él"; aura en "oración". El cierre sigue en este plano. */
const returns = ({kw}: SectionCtx): StageProps => {
  const el = kw('el', 1);
  const prayer = kw('oracion');
  return {
    actors: [
      {
        role: 'male',
        x: 540,
        y: 1430,
        scale: 0.95,
        view: 'profile',
        pose: 'kneelPray',
        heartColor: GOLD,
        keys: {glowIntensity: [{at: 0, value: 0.3}, {at: el - 0.1, value: 0.3}, {at: el + 0.7, value: 1, ease: 'out'}], heartGlow: [{at: prayer - 0.3, value: 0.3}, {at: prayer + 0.5, value: 1}]},
      },
    ],
    items: [
      {kind: 'lightBeam', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: el - 0.15, value: 0}, {at: el + 0.7, value: 1, ease: 'out'}]}},
      {kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: prayer - 0.2, value: 0}, {at: prayer + 0.6, value: 1, ease: 'out'}]}},
    ],
    effects: [{kind: 'sparks', at: prayer + 0.2, x: 540, y: 1000, color: '#FEF3C7'}],
    sounds: [
      {type: 'reveal', at: el - 0.05},
      {type: 'glow.warm', at: prayer},
    ],
  };
};

/* ── Video ── */

export const puertaCerradaPorQue = defineVideo({
  id: 'PuertaCerradaPorQue',
  title: '¿Por qué Dios cierra la puerta que le pediste abrir?',
  template: 'listicle',
  analysis: A,
  narration: 'puerta-cerrada-por-que.mp3',
  cast: 'modern',
  music: 'audio/music/gen/reflexion-final.mp3',
  thumbnailTitle: '¿Por qué Dios cierra la [puerta] que le pediste abrir?',
  rehook: true,
  comment: {text: 'Confío', at: 'escribe', until: 'preguntando'},
  text: `
#hook ¿Por qué Dios cierra la [puerta] | que le pediste abrir? |
#s1 Tres razones, | y la última [duele]. |
#p1 Uno: porque detrás había algo | que te iba a [romper]. |
#p1b Dios [ve] lo que tú | todavía no puedes ver. |
#p2 Dos: porque te estaba guardando | para algo [mejor]. |
#p2b Lo que Dios cierra con una mano, | lo [abre] con la otra. |
#rehook Y la tercera | es la que más cuesta [aceptar]... |
#p3 Porque necesitaba que volvieras a [Él]. | A veces una puerta cerrada | es lo único que te devuelve a la [oración]. |
#cta Escribe [Confío] | y envíaselo a quien hoy | se está preguntando... |
`,
  sections: [
    {id: 'hook', env: {mood: 'night'}, scene: hook},
    {id: 's1', env: {mood: 'night'}, transition: 'none', lead: 0.05, scene: hurts},
    {id: 'p1', point: 'Te estaba protegiendo', verse: 'Isaías 55:8', env: {mood: 'storm'}, scene: danger},
    {id: 'p1b', verse: 'Isaías 55:8', env: {mood: 'storm'}, transition: 'none', lead: 0.05, scene: godSees},
    {id: 'p2', point: 'Te guarda algo mejor', verse: 'Apocalipsis 3:8', env: {mood: 'sunset'}, transition: 'lightWipe', scene: p2},
    {id: 'p2b', verse: 'Apocalipsis 3:8', env: {mood: 'sunset'}, transition: 'none', lead: 0.05, scene: p2b},
    {id: 'rehook', rehook: true, env: {mood: 'night', particles: 'none'}, transition: 'zoom', scene: rehook},
    {id: 'p3', point: 'Quería que volvieras a Él', verse: 'Jeremías 29:13', env: {mood: 'divine'}, transition: 'dipWhite', scene: returns},
    {id: 'cta', continue: true},
  ],
  thumbnailAt: at('oracion') + 0.8,
});

// Loop: del dorado (oración) a la noche (puerta) hay mucho salto de luz; un puente más largo lo funde
// mientras la voz dice "…se está preguntando…", y el loop arranca en la pregunta.
puertaCerradaPorQue.script.loop.bridgeSeconds = 1.3;

// La moneda 3 sale con "Y la tercera" (el re-gancho).
if (puertaCerradaPorQue.script.steps) {
  puertaCerradaPorQue.script.steps.chapters[2].start = at('Y', 15);
}
