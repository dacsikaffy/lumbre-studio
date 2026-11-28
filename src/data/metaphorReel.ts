/**
 * Carrete de revisión: cada metáfora de la biblioteca 3 s en su ambiente, con transiciones.
 * Composición "MetaphorReel" (carpeta Revision). Sirve de catálogo visual y de prueba de integración.
 */
import type {EnvironmentSpec, SceneSpec, ScriptData} from './types';
import type {TransitionName} from '../engine/transitions';
import {METAPHORS, type MetaphorName} from '../metaphors/presets';
import {NARRATIVE} from '../metaphors/narrative';

const ORDER: [MetaphorName, EnvironmentSpec][] = [
  ['chainsBreak', {mood: 'cave'}],
  ['maskFalls', {mood: 'night'}],
  ['doorOpens', {mood: 'interior'}],
  ['seedGrows', {mood: 'garden'}],
  ['hourglass', {mood: 'desert'}],
  ['scalesWeigh', {mood: 'temple'}],
  ['lampInDarkness', {mood: 'camp', particles: 'fireflies'}],
  ['tombOpens', {mood: 'dawn'}],
  ['heartHeals', {mood: 'sunset', particles: 'petals'}],
  ['lockAndKey', {mood: 'cityGates'}],
  ['crownGiven', {mood: 'divine'}],
  ['ringsUnite', {mood: 'galilee'}],
  ['crossLight', {mood: 'mountain'}],
  ['breadShared', {mood: 'interior', props: [{kind: 'candle', x: 160, y: 1470}, {kind: 'candle', x: 920, y: 1480, scale: 0.8}]}],
];
const TRANSITIONS: TransitionName[] = ['whip', 'zoom', 'iris', 'slideUp', 'lightWipe', 'dipWhite', 'crossfade'];
const SEG = 3;

export const metaphorReelScript: ScriptData = {
  title: 'Metaphor reel',
  fps: 60,
  durationInSeconds: ORDER.length * SEG,
  cast: 'modern',
  loop: {enabled: false, bridgeSeconds: 0.75},
  captions: [],
  verses: [],
  scenes: ORDER.map(([name, environment], i): SceneSpec => ({
    type: 'stage',
    start: i * SEG,
    end: (i + 1) * SEG,
    environment,
    transition: i === 0 ? undefined : TRANSITIONS[i % TRANSITIONS.length],
    props: METAPHORS[name](),
  })),
};

export const METAPHOR_REEL_ORDER = ORDER.map(([n]) => n);

/* ── Segunda tanda + plantillas narrativas ── */

const ORDER2: [MetaphorName, EnvironmentSpec][] = [
  ['houseOnRock', {mood: 'storm'}],
  ['roadFork', {mood: 'desert'}],
  ['bridgeBuilt', {mood: 'mountain'}],
  ['ladderClimb', {mood: 'night'}],
  ['tugOfWar', {mood: 'sunset'}],
  ['wallBuilt', {mood: 'dawn'}],
  ['wallTorn', {mood: 'sunset'}],
  ['plantWatered', {mood: 'garden'}],
  ['lightDispelsShadows', {mood: 'fire'}],
  ['anchorHolds', {mood: 'galilee'}],
  ['puzzleFit', {mood: 'interior'}],
  ['mirrorSelf', {mood: 'interior', particles: 'none'}],
  ['boatInStorm', {mood: 'galilee'}],
  ['netsFull', {mood: 'galilee'}],
  ['jarFills', {mood: 'temple'}],
];
const NARR = [NARRATIVE.journey(), NARRATIVE.confrontation(), NARRATIVE.miracle({object: 'plant', mood: 'garden'}), NARRATIVE.revelation()];

export const metaphorReel2Script: ScriptData = {
  title: 'Metaphor reel 2',
  fps: 60,
  durationInSeconds: (ORDER2.length + NARR.length) * SEG,
  cast: 'modern',
  loop: {enabled: false, bridgeSeconds: 0.75},
  captions: [],
  verses: [],
  scenes: [
    ...ORDER2.map(([name, environment], i): SceneSpec => ({
      type: 'stage',
      start: i * SEG,
      end: (i + 1) * SEG,
      environment,
      transition: i === 0 ? undefined : TRANSITIONS[i % TRANSITIONS.length],
      props: METAPHORS[name](),
    })),
    ...NARR.map((n, k): SceneSpec => {
      const i = ORDER2.length + k;
      return {type: 'stage', start: i * SEG, end: (i + 1) * SEG, environment: n.environment, transition: TRANSITIONS[i % TRANSITIONS.length], props: n.props};
    }),
  ],
};

/** Plantillas narrativas con el elenco bíblico (túnica), para historias. */
export const narrativeReelScript: ScriptData = {
  ...metaphorReel2Script,
  title: 'Narrative templates (robe cast)',
  cast: 'robe',
  durationInSeconds: NARR.length * SEG,
  scenes: NARR.map((n, k): SceneSpec => ({type: 'stage', start: k * SEG, end: (k + 1) * SEG, environment: n.environment, transition: k ? TRANSITIONS[k] : undefined, props: n.props})),
};
