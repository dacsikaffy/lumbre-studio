/**
 * KOTHON SHORT 01 · "The Mossad hired a Nazi" (Otto Skorzeny), 1080×1920. Script: guiones/kothon/sh01-skorzeny.md.
 * Word timings: src/data/narration/kothon-sh01.json (estimated until the narration exists; then
 * `npm run narration -- public/kothon/sh01.mp3 kothon-sh01 en` overwrites it and everything re-syncs).
 * Art: FILE 004 (Skorzeny's stretch), as one vertical strip.
 */
import narration from '../../../data/narration/kothon-sh01.json';
import {makeTimeline, Word} from './timeline';
import {buildStrip, G, K, SfxEv} from './strip';
import type {Card} from '../comic/ComicBoard';

const WORDS = (narration as {words: Word[]}).words;
export const SH01_ESTIMATE = Boolean((narration as {estimate?: boolean}).estimate);

const LIST: [string, string][] = [
  ['y1962', '^In 1962'],
  ['hired', 'Mossad ^hired'],
  ['nazi', 'hired a ^Nazi'],
  ['notJust', '^Not just any'],
  ['otto', '^Otto Skorzeny'],
  ['commando', 'favourite ^commando'],
  ['snatched', 'who ^snatched'],
  ['mussolini', '^Mussolini'],
  ['allies', 'The ^Allies'],
  ['dangerous', 'most ^dangerous'],
  ['egypt', 'Now ^Egypt'],
  ['rockets', 'building ^rockets'],
  ['scientists', 'German ^scientists'],
  ['wayIn', 'needs a ^way'],
  ['according', '^according to former'],
  ['madrid', 'a Madrid ^bar'],
  ['manWoman', 'a ^man and a woman'],
  ['wife', 'his ^wife'],
  ['offer', 'an ^offer'],
  ['saysYes', '^He says yes'],
  ['yes', 'says ^yes'],
  ['names', '^Names'],
  ['addresses', '^Addresses'],
  ['inside', 'The ^inside'],
  ['september', 'That ^September'],
  ['vanishes', '^vanishes'],
  ['sameAgents', 'The ^same agents'],
  ['himself', 'did it ^himself'],
  ['price', 'His ^price'],
  ['money', "wasn't ^money"],
  ['wiesenthal', "Simon ^Wiesenthal's"],
  ['list', "Wiesenthal's ^list"],
  ['saidNo', 'Wiesenthal ^said no'],
  ['letter', 'But a ^letter'],
  ['offList', 'was off the ^list'],
  ['believed', 'He ^believed'],
  ['bed', 'his ^bed'],
  ['y1975', 'in ^1975'],
  ['letterFake', '^The letter was'],
  ['fake', 'a ^fake'],
  ['mossadWrote', 'The ^Mossad wrote'],
  ['wrote', 'Mossad ^wrote'],
];
const BEATS: [string, number][] = [
  ['saysYes', 0.6],
  ['names', 0.45],
  ['letterFake', 0.75],
];
const TL = makeTimeline(WORDS, LIST, BEATS);
export const {A, V} = TL;
export const SH01_WORDS = WORDS;
/** hold the stamped letter a beat after the last word */
export const SH01_SEC = +(TL.end + 1.1).toFixed(3);

export const img = (id: string) => `kothon/ep04/${id}.jpg`;
const IMG_AR = 2752 / 1536;
const crop = (fx: number, fy: number, z: number, bw: number, bh: number): [number, number] => {
  const iw = z * bw;
  const ih = iw / IMG_AR;
  const c = (v: number) => Math.min(1, Math.max(0, v));
  return [c(iw === bw ? 0.5 : (fx * iw - bw / 2) / (iw - bw)), c(ih === bh ? 0.5 : (fy * ih - bh / 2) / (ih - bh))];
};

const SFX: SfxEv[] = [];
const sfx = (e: SfxEv) => SFX.push(e);

const card: Card = {
  panel: 'face',
  at: [0.72, 0.8],
  t: A('otto', -0.05),
  photo: {src: 'kothon/thumbs/ep04-p5.jpg', c: crop(0.5, 0.36, 1.6, 508, 400), z: 1.6},
  lines: ['OTTO SKORZENY', '"Scarface"', 'commando, 1943'],
  rotate: 4,
};

export const STRIP = buildStrip(
  {
    tab: 'FILE 004',
    panels: [
      // the hook: the scarred face, camera already moving; he breaks out of the panel on "Nazi"
      {
        id: 'face',
        h: 1900,
        src: 'b9-01',
        focus: [0.45, 0.42],
        cue: 0,
        // frame 0 is tight on the eyes and already pushing; on "Nazi" it snaps out and he breaks out of the panel
        land: {z: 1.5, at: [0.47, 0.38]},
        breakout: {at: A('nazi', -0.05), push: 0.12},
        visits: [
          {t: 0.02, z: 1.62, at: [0.47, 0.38], move: A('nazi', -0.3)},
          {t: A('nazi', -0.2), z: 1.0, move: 0.35},
          {t: A('commando', -0.25), z: 1.75, at: [0.33, 0.6], move: 0.9},
        ],
      },
      {id: 'gliders', h: 1500, src: 'b9-02', focus: [0.6, 0.55], cue: A('snatched', -0.05), visits: [{t: A('mussolini', 0), z: 1.35, at: [0.62, 0.55], move: 1.4}]},
      {
        id: 'headline',
        h: 1500,
        cue: A('allies', -0.1),
        node: {k: 'doc', style: 'clip', head: 'WAR BULLETIN · 1943', title: '"THE MOST DANGEROUS MAN IN EUROPE"', sub: 'Allied intelligence on Otto Skorzeny', t0: A('allies', -0.2), photo: {src: img('b9-01'), c: [0.48, 0.35], z: 1.8}},
      },
      {id: 'rocket', h: 1750, src: 'b9-05', focus: [0.72, 0.42], cue: A('egypt', -0.05), visits: [{t: A('rockets', 0), z: 1.3, at: [0.72, 0.35], move: 1.2}]},
      {id: 'sci', h: 1500, src: 'b9-06', focus: [0.6, 0.5], cue: A('scientists', -0.15), visits: [{t: A('wayIn', -0.3), z: 1.35, at: [0.72, 0.5], move: 1.4}]},
      // a wider panel, so the whole bar fits: the agents on the right, Skorzeny and his wife on the left
      {
        id: 'bar',
        h: 1250,
        src: 'b9-07',
        focus: [0.5, 0.45],
        cue: A('madrid', -0.15),
        fx: [{kind: 'glow', at: [0.6, 0.62], r: 0.05, strength: 0.7}],
        visits: [
          {t: A('manWoman', -0.1), z: 1.6, at: [0.82, 0.45], move: 1.0},
          {t: A('wife', -0.15), z: 1.6, at: [0.2, 0.55], move: 1.0},
          {t: A('offer', -0.25), z: 1.12, at: [0.5, 0.5], move: 1.0},
        ],
      },
      {id: 'yes', h: 1750, src: 'b9-08', focus: [0.42, 0.45], cue: A('saysYes', -0.05), land: {z: 1.15, at: [0.5, 0.52]}},
      {
        id: 'names',
        h: 1400,
        cue: A('names', -0.2),
        node: {
          k: 'doc',
          style: 'list',
          head: 'WHAT HE GAVE THEM',
          t0: A('names', -0.3),
          lines: [
            {text: '— names', t: A('names')},
            {text: '— addresses', t: A('addresses')},
            {text: "— Egypt's rocket programme", t: A('inside')},
          ],
        },
      },
      {id: 'krug', h: 1800, src: 'b9-09', focus: [0.45, 0.55], cue: A('september', -0.15), visits: [{t: A('vanishes', 0.1), z: 1.7, at: [0.45, 0.86], move: 1.3}]},
      {id: 'faceR', h: 1500, src: 'b9-01', focus: [0.42, 0.45], zoom: 1.2, cue: A('sameAgents', -0.15), duo: A('himself', -0.35), visits: [{t: A('himself', -0.1), z: 1.4, at: [0.42, 0.36], move: 0.9}]},
      {
        id: 'listN',
        h: 1400,
        cue: A('wiesenthal', -0.3),
        node: {
          k: 'doc',
          style: 'list',
          head: 'S. WIESENTHAL · WANTED WAR CRIMINALS',
          t0: A('wiesenthal', -0.35),
          lines: [
            {text: '', t: A('wiesenthal', -0.25), bar: true},
            {text: '', t: A('wiesenthal', -0.15), bar: true},
            {text: 'SKORZENY, Otto', t: A('wiesenthal', -0.05), hl: A('list', 0.25)},
            {text: '', t: A('wiesenthal', 0.05), bar: true},
            {text: '', t: A('wiesenthal', 0.15), bar: true},
          ],
        },
      },
      {id: 'wiesenthal', h: 1800, src: 'b9-10', focus: [0.5, 0.42], cue: A('saidNo', -0.3), fx: [{kind: 'glow', at: [0.88, 0.32], r: 0.06, strength: 0.6}]},
      {
        id: 'letterN',
        h: 1500,
        cue: A('letter', -0.15),
        node: {
          k: 'doc',
          style: 'paper',
          head: 'VIENNA',
          title: 'RE: OTTO SKORZENY',
          t0: A('letter', -0.3),
          lines: [
            {text: 'Your name has been removed', t: A('letter', 0.35)},
            {text: 'from the list.', t: A('offList', -0.4)},
          ],
          bars: 5,
          stamps: [{text: 'FORGED', t: A('wrote', 0.02), at: [0.55, 0.6], rot: -12, size: 1.25}],
        },
        // the payoff: back up the strip to the letter, and the stamp slams on "wrote"
        visits: [
          {t: A('letterFake', -0.45), z: 1.0, move: 0.75, back: true},
          {t: A('wrote', 0.1), z: 1.18, at: [0.55, 0.62], move: 0.35, back: true},
        ],
      },
      {id: 'bed', h: 1700, src: 'b9-11', focus: [0.45, 0.5], zoom: 1.1, cue: A('bed', -0.45), visits: [{t: A('y1975', -0.1), z: 1.28, at: [0.4, 0.55], move: 1.6}]},
    ],
    boxes: [
      {panel: 'bar', corner: 'tl', text: 'Madrid. According to former Mossad agents.', t: A('according', 0.1), width: 620},
      {panel: 'krug', corner: 'tl', text: 'Munich. September 1962.', t: A('september', 0.1)},
      {panel: 'bed', corner: 'tl', text: 'Madrid, 1975.', t: A('y1975', 0.05)},
    ],
    bubbles: [{panel: 'wiesenthal', at: [0.26, 0.16], tail: [0.42, 0.3], text: 'No.', t: A('saidNo', 0.05), width: 440}],
    cards: [card],
  },
  0,
  img,
  sfx,
);

// ---------- sound (read by the mix) ----------
sfx({f: `${G}/impacto-cine-1.mp3`, t: 0, db: -7, d: 2.4, fi: 0.002, fo: 1.0}); // frame 0
sfx({f: `${G}/latido-profundo.mp3`, t: 0.05, db: -12, d: A('notJust', 0), fi: 0.05, fo: 0.4}); // pulse under the hook
sfx({f: `${K}/propeller-plane-fly-by-01.mp3`, t: A('snatched', -0.3), db: -16, d: 2.2, fi: 0.3, fo: 0.8});
sfx({f: `${G}/flash-camara-antigua.mp3`, t: A('allies', 0), db: -12, d: 0.8});
sfx({f: `${G}/sub-drop.mp3`, t: A('rockets', -0.1), db: -16, d: 2.2, fo: 0.8});
sfx({f: `${G}/reverse-swell-1.mp3`, t: A('saysYes', -1.6), db: -12, d: 1.55, fi: 0.3, fo: 0.02});
sfx({f: `${G}/impacto-cine-2.mp3`, t: A('yes', -0.02), db: -6, d: 2.4, fi: 0.005, fo: 1.0});
sfx({f: `${G}/sub-drop.mp3`, t: A('vanishes', 0), db: -15, d: 2.2, fo: 0.8});
sfx({f: `${G}/latido-profundo.mp3`, t: A('sameAgents', -0.1), db: -13, d: 2.6, fi: 0.2, fo: 0.6});
sfx({f: `${G}/golpe-veredicto.mp3`, t: A('saidNo', 0.02), db: -9, d: 1.4});
sfx({f: `${K}/clock-ticking-2.mp3`, t: A('bed', -0.4), db: 6, d: 2.6, fi: 0.3, fo: 0.5});
sfx({f: `${G}/reverse-swell-2.mp3`, t: A('wrote', -1.45), db: -10, d: 1.42, fi: 0.3, fo: 0.02});
sfx({f: `${G}/impacto-cine-1.mp3`, t: A('wrote', 0), db: -6, d: 2.6, fi: 0.005, fo: 1.2});
export const SH01_SFX = SFX.sort((a, b) => a.t - b.t);

export type Bed = {f: string; a: number; b: number; ss: number; db: number; fi: number; fo: number};
const M = 'public/kothon/audio/music';
/** music: tense under the story, out for "He says yes" and for the last line */
export const SH01_BEDS: Bed[] = [
  {f: `${M}/deadly-roulette.mp3`, a: 0, b: A('saysYes', -0.25), ss: 40, db: -6, fi: 0.02, fo: 0.25},
  {f: `${M}/crypto.mp3`, a: A('yes', 0.5), b: A('letterFake', -0.3), ss: 20, db: -9.5, fi: 0.6, fo: 0.3},
];

/** everything the mix needs (scripts/kothon-short-mix.py sh01) */
export const MIX = {sec: SH01_SEC, sfx: SH01_SFX, beds: SH01_BEDS, pauses: TL.pauses, narration: 'public/kothon/sh01.mp3', out: 'public/kothon/shorts/sh01-mix.wav'};
