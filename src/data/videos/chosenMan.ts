/**
 * ChosenMan — "El hombre que Dios eligió para ti jamás te hará estas tres cosas."
 * Locución: public/chosen-man.mp3 (tensada: 52.69 → 45.33 s; original en narration/raw/chosen-man.mp3).
 *
 * Coreografía (alternancia de planos):
 *   hook   pareja; él con aura dorada protectora; monedas en "tres"; empuje a su corazón en "cuida"
 *   p1a    ella entera con estática roja en la cabeza ("confusión")
 *   p1b    corte rayos X de su cabeza de perfil: caos rojo creciente → onda dorada en "paz" → calma
 *   p2a    macro: la llama de luz en su pecho
 *   p2b    plano general: campana de sombra baja en "callar" y apaga la llama; él la rompe en "amor"
 *          y la llama se expande con rayos en "orgullo"
 *   p3     tormenta: ella arrastra un yugo rojo pesado; él llega en "se queda", lo sostiene en "yugo":
 *          se enderezan y el yugo pasa a dorado ligero
 *   rest   amanecer: ella en calma con su aura ("tu alma descansa")
 *   cta    vuelve al plano del gancho → loop invisible con el frame 0 (sin HUD)
 */
import analysis from '../narration/chosen-man.json';
import type {NarrationAnalysis} from '../../engine/narration';
import type {StageProps} from '../../metaphors/StageScene';
import {defineVideo, type SectionCtx, type VideoDef} from '../../templates/defineVideo';

const A = analysis as unknown as NarrationAnalysis;
const FEET = 1440;

/** Segundo absoluto de una palabra de la locución (para cámara y monedas). */
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const at = (needle: string, after = 0) => {
  const w = A.words.find((x) => x.start >= after && fold(x.text).includes(fold(needle)));
  if (!w) throw new Error(`ChosenMan: palabra no encontrada "${needle}"`);
  return w.start;
};

/* ── Escenas ── */

/** Gancho y cierre (mismo plano → el loop no se nota). `cuida` < 0 = sin empuje al corazón. */
const couple = (heartAt = -1, heartOff = -1): StageProps => ({
  actors: [
    {role: 'male', x: 380, y: FEET, scale: 1.02, pose: 'idle'},
    {
      role: 'female',
      x: 650,
      y: FEET,
      scale: 0.97,
      flipHorizontal: true,
      pose: 'idle',
      heartColor: '#FBBF24',
      keys: heartAt >= 0 ? {heartGlow: [{at: heartAt - 0.3, value: 0}, {at: heartAt + 0.3, value: 0.9}, ...(heartOff > 0 ? [{at: heartOff, value: 0.9}, {at: heartOff + 0.6, value: 0}] : [])]} : undefined,
    },
  ],
  items: [{kind: 'aura', x: 0, y: 0, behind: true, t: 0.85, onActor: {actor: 0, anchor: 'feet'}}],
});

const hook = ({kw, length}: SectionCtx): StageProps => couple(kw('corazón'), length + 1);

/** Uno: ella con la cabeza llena de estática. */
const confusion = ({kw}: SectionCtx): StageProps => ({
  actors: [{role: 'female', x: 540, y: FEET, scale: 1.08, poses: [{at: 0, pose: 'think'}, {at: kw('confusión'), pose: 'despair'}]}],
  items: [{kind: 'chaosCloud', x: 0, y: 0, scale: 1.1, onActor: {actor: 0, anchor: 'head', dy: 120}, keys: {t: [{at: 0, value: 0.25}, {at: kw('confusión'), value: 1, ease: 'snap'}]}}],
  sounds: [{type: 'heartbeat', at: kw('confusión')}],
});

/** Rayos X de la mente: caos → onda dorada → paz. */
const mind = ({kw}: SectionCtx): StageProps => {
  const paz = kw('paz');
  return {
    items: [
      {
        kind: 'mindHead',
        x: 560,
        y: 2000,
        scale: 1.38,
        shadow: false,
        keys: {
          t: [
            {at: 0, value: 0.3},
            {at: kw('mente'), value: 0.7},
            {at: kw('rogar'), value: 1, ease: 'snap'},
            {at: paz - 0.15, value: 1},
            {at: paz + 1.3, value: 2, ease: 'inOut'},
          ],
        },
      },
    ],
    effects: [{kind: 'burst', at: paz + 1.2, x: 545, y: 950, color: '#FEF3C7', size: 0.8}],
    sounds: [
      {type: 'heartbeat', at: kw('mente')},
      {type: 'shine', at: paz},
    ],
  };
};

/** Dos (macro): la llama en su pecho. */
const flameMacro = ({kw}: SectionCtx): StageProps => ({
  actors: [{role: 'female', x: 540, y: 2080, scale: 2.05, pose: 'idle'}],
  items: [
    {
      kind: 'chestFlame',
      x: 0,
      y: 0,
      scale: 1.35,
      onActor: {actor: 0, anchor: 'chest', dy: 70},
      keys: {t: [{at: kw('apagues') - 0.1, value: 0}, {at: kw('apagues') + 0.4, value: 0.45}, {at: kw('brille'), value: 0.1, ease: 'out'}]},
    },
  ],
});

/** Dos (general): la campana de sombra apaga la llama; él la rompe y la llama florece. */
const flameJar = ({kw, length}: SectionCtx): StageProps => {
  const callar = kw('callar');
  const enoje = kw('enoje');
  const amor = kw('amor');
  const orgullo = kw('orgullo');
  return {
    actors: [
      {role: 'female', x: 690, y: FEET, scale: 1, flipHorizontal: true, poses: [{at: 0, pose: 'idle'}, {at: enoje - 0.4, pose: 'grieve'}, {at: amor + 0.3, pose: 'praise'}], keys: {crouch: [{at: callar, value: 0}, {at: enoje, value: 0.22}, {at: amor + 0.2, value: 0}]}},
      {role: 'male', x: 175, y: FEET, scale: 1.02, poses: [{at: 0, pose: 'idle'}, {at: amor - 0.5, pose: 'reach'}, {at: orgullo + 0.3, pose: 'bless'}], keys: {x: [{at: amor - 0.75, value: 175}, {at: amor - 0.05, value: 360, ease: 'out'}]}},
    ],
    items: [
      {kind: 'chestFlame', x: 0, y: 0, scale: 0.62, onActor: {actor: 0, anchor: 'chest', dy: 40}, keys: {t: [{at: callar, value: 0}, {at: enoje + 0.2, value: 1, ease: 'inOut'}, {at: amor, value: 1}, {at: orgullo + 0.3, value: 2, ease: 'overshoot'}, {at: length, value: 2}]}},
      {
        kind: 'bellJar',
        x: 690,
        y: FEET + 10,
        scale: 1.9,
        shadow: false,
        keys: {
          y: [{at: callar - 0.2, value: -60}, {at: callar + 0.6, value: FEET + 10, ease: 'snap'}],
          t: [{at: callar + 0.4, value: 0.2}, {at: enoje + 0.2, value: 1}],
          opacity: [{at: amor, value: 1}, {at: amor + 0.12, value: 0}],
        },
      },
    ],
    effects: [
      {kind: 'shockwave', at: callar + 0.6, x: 690, y: FEET, color: '#6D28D9'},
      {kind: 'shatter', at: amor, x: 690, y: 1000, color: '#DDD6FE'},
      {kind: 'burst', at: orgullo + 0.2, x: 690, y: 900, color: '#FEF3C7', size: 1.1},
    ],
  };
};

/** Tres: el yugo en la tormenta. */
const yoke = ({kw, length}: SectionCtx): StageProps => {
  const queda = kw('queda');
  const sostiene = kw('sostiene');
  const herX = (s: number) => 430 + (200 * s) / length; // ella avanza despacio
  const join = sostiene - 0.1;
  return {
    actors: [
      {
        role: 'female',
        x: 430,
        y: FEET,
        scale: 1,
        view: 'profile',
        walkWhenMoving: true,
        tintColor: '#EF4444',
        keys: {
          x: [{at: 0, value: herX(0)}, {at: length, value: herX(length), ease: 'linear'}],
          torsoLean: [{at: 0, value: 20}, {at: sostiene, value: 20}, {at: sostiene + 0.7, value: 3, ease: 'out'}],
          crouch: [{at: 0, value: 0.2}, {at: sostiene, value: 0.2}, {at: sostiene + 0.7, value: 0, ease: 'out'}],
          tintAmount: [{at: 0, value: 0.35}, {at: sostiene, value: 0.35}, {at: sostiene + 0.8, value: 0}],
        },
      },
      {
        role: 'male',
        x: -160,
        y: FEET,
        scale: 1.02,
        view: 'profile',
        walkWhenMoving: true,
        keys: {
          x: [{at: queda - 0.4, value: -160}, {at: join, value: herX(join) - 330, ease: 'out'}, {at: length, value: herX(length) - 330, ease: 'linear'}],
        },
      },
    ],
    beams: [
      {
        from: {actor: 0, anchor: 'shoulder', dx: 6},
        to: {actor: 0, anchor: 'feet', dx: -400, dy: -12},
        toAlt: {actor: 1, anchor: 'shoulder', dx: 6},
        overhang: 50,
        width: 38,
        keys: {attach: [{at: sostiene - 0.15, value: 0}, {at: sostiene + 0.45, value: 1, ease: 'out'}], t: [{at: sostiene, value: 0}, {at: sostiene + 0.9, value: 1}]},
      },
    ],
    effects: [{kind: 'sparks', at: sostiene + 0.5, x: herX(sostiene + 0.5) - 165, y: 820}],
    sounds: [
      {type: 'ambience.rain', at: 0, seconds: length},
      {type: 'thud', at: 0.35},
      {type: 'rise', at: sostiene},
      {type: 'glow.warm', at: sostiene + 0.6},
    ],
  };
};

/** Amanecer: ella en calma, con su aura intacta. */
const rest = ({kw}: SectionCtx): StageProps => ({
  actors: [{role: 'female', x: 540, y: FEET, scale: 1.04, heartColor: '#FBBF24', poses: [{at: 0, pose: 'idle'}, {at: kw('estándar'), pose: 'lookUp'}], keys: {heartGlow: [{at: kw('descansa') - 0.6, value: 0.2}, {at: kw('descansa') + 0.3, value: 1}]}}],
  items: [{kind: 'aura', x: 0, y: 0, behind: true, onActor: {actor: 0, anchor: 'feet'}, keys: {t: [{at: 0, value: 0.4}, {at: kw('descansa'), value: 1}]}}],
});

/* ── Video ── */

export const chosenManDef: VideoDef = {
  id: 'ChosenMan',
  title: 'El hombre que Dios eligió para ti jamás te hará estas tres cosas',
  template: 'listicle',
  analysis: A,
  narration: 'chosen-man.mp3',
  cast: 'modern',
  thumbnailTitle: 'El hombre que Dios eligió [jamás] te hará estas 3 cosas',
  // Publicado así; los videos nuevos usan layout 'center' + gancho + re-gancho (ver Revision → Retention-Preview).
  layout: 'classic',
  hook: false,
  rehook: false,
  text: `
#hook El hombre que Dios [eligió] para ti | jamás te hará estas [tres] cosas. |
Cualquiera dice amarte, | pero la Biblia lo mide | por cómo cuida tu [corazón]. |
#p1a Uno: jamás te hará vivir en [confusión]. |
#p1b No desaparece, | no juega con tu [mente], | ni te hace rogar atención. | Lo que viene de Dios | trae [paz], | nunca ansiedad. |
#p2a Dos: jamás te pedirá | que apagues tu [luz] | para que él brille. |
#p2b Si tienes que [callar] tu fe | o tus sueños | para que no se enoje... | eso no es amor, | es [orgullo]. |
#p3 Y tres: jamás te dejará | cargar el [peso] sola. | En la tormenta no huye, | se queda, | ora contigo | y sostiene el [yugo] | cuando te faltan fuerzas. |
#rest No bajes tu [estándar]. | Cuando viene de Dios, | tu alma [descansa]. |
#cta Envíaselo a esa amiga | que hoy necesita | recordar su [valor], | porque...
`,
  sections: [
    {id: 'hook', env: {mood: 'sunset'}, scene: hook},
    {id: 'p1a', point: 'Sin confusión', verse: '1 Corintios 14:33', env: {mood: 'night', particles: 'none'}, transition: 'whip', scene: confusion},
    {id: 'p1b', verse: '1 Corintios 14:33', env: {mood: 'night', particles: 'none'}, transition: 'zoom', lead: 0.1, scene: mind},
    {id: 'p2a', point: 'No apaga tu luz', verse: 'Efesios 5:25', env: {mood: 'interior', particles: 'none'}, transition: 'lightWipe', scene: flameMacro},
    {id: 'p2b', verse: 'Efesios 5:25', env: {mood: 'night'}, transition: 'crossfade', lead: 0.1, scene: flameJar},
    {id: 'p3', point: 'Carga contigo', verse: 'Gálatas 6:2', env: {mood: 'storm', particles: 'rain'}, transition: 'slideUp', scene: yoke},
    {id: 'rest', verse: 'Salmo 62:1', env: {mood: 'dawn'}, transition: 'dipWhite', scene: rest},
    {id: 'cta', outro: true, env: {mood: 'sunset'}, transition: 'crossfade', scene: () => couple()},
  ],
  camera: [
    {at: at('Cualquiera') - 0.2, zoom: 1, ease: 'soft'},
    {at: at('corazón') + 0.4, zoom: 1.09, y: -40, ease: 'soft'},
    {at: at('sostiene') - 0.2, zoom: 1.03, ease: 'soft'},
    {at: at('sostiene') + 1.2, zoom: 0.98, ease: 'soft'},
  ],
  thumbnailAt: at('fuerzas'),
};

export const buildChosenMan = (over: Partial<VideoDef> = {}) => {
  const v = defineVideo({...chosenManDef, ...over});
  // Las 3 monedas aparecen en fila en "tres" (no al empezar el punto 1).
  if (v.script.steps) v.script.steps.introStart = at('tres');
  return v;
};
export const chosenMan = buildChosenMan();
