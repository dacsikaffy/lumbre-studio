/**
 * FILE 004 · the whole episode as data: comic pages (layout, stills, code panels, cards, boxes, bubbles), camera
 * visits tied to narration words, the seven visits to the wanted wall, and the sound cues. Video time everywhere
 * (anchors.ts `A`). No React: the mix script bundles this file and reads SFX / BEDS / ROOM from it.
 *
 * Board rules (Dec 2026): a panel's `cue` is the word the camera lands on; its ink wipes in just before; `visits`
 * reframe inside a panel on later words (a push on a face, a hat on the cobbles). Pages turn ~1 s before their first
 * cue and pull back to the whole page before turning.
 */
import type {Bubble, Card, CamKey, Fx, NarrBox, SfxText} from '../comic/ComicBoard';
import type {WallKey} from './Wall';
import type {NodeSpec} from './nodes';
import {A, EP04_SEC, N, V} from './anchors';

export {EP04_SEC};
const IMG_AR = 2752 / 1536;
export const img = (id: string) => `kothon/ep04/${id}.jpg`;

// ---------- types ----------

export type Visit = {t: number; z?: number; at?: [number, number]; move?: number};
export type PSpec = {
  id: string;
  w?: number;
  src?: string;
  node?: NodeSpec;
  focus?: [number, number];
  zoom?: number;
  ar?: number;
  cue?: number;
  /** where the camera lands first on a wide strip (the strip fills the screen's height and pans) */
  cueAt?: [number, number];
  visits?: Visit[];
  duo?: number;
  breakout?: {at: number; push?: number};
  fx?: Fx[];
};
type Stack = {stack: (PSpec & {h?: number})[]; w?: number};
type Row = {h?: number; cells: (PSpec | Stack)[]};
export type PageSpec = {tab: string; rows: Row[]; bubbles?: Bubble[]; boxes?: NarrBox[]; sfx?: SfxText[]; cards?: Card[]; extra?: string};

export type BuiltPanel = Omit<PSpec, 'w' | 'visits' | 'cue' | 'cueAt'> & {x: number; y: number; w: number; h: number; ink?: number; src: string};
export type BuiltPage = {w: number; h: number; tab: string; panels: BuiltPanel[]; bubbles: Bubble[]; boxes: NarrBox[]; sfx: SfxText[]; cards: Card[]; extra?: string; start: number};
export type BoardSeg = {kind: 'board'; name: string; start: number; end: number; pages: BuiltPage[]; keys: CamKey[]};
export type WallSeg = {
  kind: 'wall';
  name: string;
  start: number;
  end: number;
  keys: WallKey[];
  colour: {n: number; t: number}[];
  lampOn?: number;
  pins?: number[];
  strings?: number;
  circle?: number;
};
export type Seg = BoardSeg | WallSeg;

// ---------- layout ----------

const PW = 3600;
const PH = 2908;
const MARGIN = 90;
const GUT = 44;
const LEAD = 0.4; // the camera leaves this long before its word, lands just after it

const isStack = (c: PSpec | Stack): c is Stack => 'stack' in c;

const layout = (rows: Row[]) => {
  const out: (PSpec & {x: number; y: number; w: number; h: number})[] = [];
  const hs = rows.map((r) => r.h ?? 1);
  const availH = PH - 2 * MARGIN - GUT * (rows.length - 1);
  let y = MARGIN;
  rows.forEach((r, ri) => {
    const rh = (availH * hs[ri]) / hs.reduce((a, b) => a + b, 0);
    const ws = r.cells.map((c) => c.w ?? 1);
    const availW = PW - 2 * MARGIN - GUT * (r.cells.length - 1);
    let x = MARGIN;
    r.cells.forEach((c, ci) => {
      const cw = (availW * ws[ci]) / ws.reduce((a, b) => a + b, 0);
      if (isStack(c)) {
        const sh = c.stack.map((s) => s.h ?? 1);
        const ah = rh - GUT * (c.stack.length - 1);
        let sy = y;
        c.stack.forEach((s, si) => {
          const h = (ah * sh[si]) / sh.reduce((a, b) => a + b, 0);
          out.push({...s, x, y: sy, w: cw, h});
          sy += h + GUT;
        });
      } else out.push({...c, x, y, w: cw, h: rh});
      x += cw + GUT;
    });
    y += rh + GUT;
  });
  return out;
};

/** background-position for a crop of a 16:9 still centred on (fx, fy), in a box bw × bh, image width z × bw */
export const crop = (fx: number, fy: number, z: number, bw: number, bh: number): [number, number] => {
  const iw = z * bw;
  const ih = iw / IMG_AR;
  const px = iw === bw ? 0.5 : (fx * iw - bw / 2) / (iw - bw);
  const py = ih === bh ? 0.5 : (fy * ih - bh / 2) / (ih - bh);
  const c = (v: number) => Math.min(1, Math.max(0, v));
  return [c(px), c(py)];
};
/** a dossier card's photo: the face at (fx, fy) of a still */
const face = (id: string, fx: number, fy: number, z = 3.2) => ({src: id.includes('/') ? id : img(id), c: crop(fx, fy, z, 508, 400), z});
/** a document's clipped print (270 × 330 box) */
export const print = (id: string, fx: number, fy: number, z = 3) => ({src: id.includes('/') ? id : img(id), c: crop(fx, fy, z, 270, 330), z});

const SFX_EVENTS: SfxEv[] = [];
export type SfxEv = {f: string; t: number; db: number; d?: number; ss?: number; fi?: number; fo?: number};
const G = 'public/audio/sfx/gen';
const K = 'public/kothon/audio/sfx';
const sfx = (f: string, t: number, db: number, d?: number, ss = 0, fi = 0.01, fo = 0.08) => SFX_EVENTS.push({f, t, db, d, ss, fi, fo});

const board = (name: string, start: number, end: number, specs: PageSpec[]): BoardSeg => {
  const pages: BuiltPage[] = [];
  const keys: CamKey[] = [];
  specs.forEach((spec, pi) => {
    const laid = layout(spec.rows);
    type K = CamKey & {cue?: number};
    const visits: K[] = [];
    for (const p of laid) {
      // wide strips: fill the screen's height instead of letterboxing the strip, and pan along it
      const strip = p.w / p.h > 2.2 ? Math.min(2.4, ((1080 / (p.h + 140)) / (1920 / (p.w + 140))) * 0.97) : 0;
      if (p.cue !== undefined) visits.push({t: p.cue - LEAD, page: pi, to: p.id, cue: p.cue, ...(strip ? {z: strip, at: p.cueAt ?? p.focus ?? [0.5, 0.5]} : {})});
      for (const v of p.visits ?? [])
        visits.push({t: v.t, page: pi, to: p.id, z: strip ? strip * (v.z ?? 1) : v.z, at: v.at ?? (strip ? p.cueAt ?? p.focus : undefined), move: v.move ?? 1.1});
    }
    visits.sort((a, b) => a.t - b.t);
    if (!visits.length) throw new Error(`ep04 ${name} page ${pi}: no cues`);
    let pageStart: number;
    if (pi === 0) {
      visits[0] = {...visits[0], t: start, move: 0};
      pageStart = start;
    } else {
      pageStart = visits[0].t - 0.6;
      // pull the last page back to the whole page, then turn
      const prev = keys.filter((k) => k.page === pi - 1);
      const last = prev[prev.length - 1];
      const pull = Math.max(last.t + 0.9, pageStart - 0.85);
      if (pull > pageStart - 0.35) console.warn(`ep04 ${name}: page ${pi} turns ${(pageStart - last.t).toFixed(2)} s after its last visit`);
      keys.push({t: Math.min(pull, pageStart - 0.3), page: pi - 1, to: 'page', move: Math.max(0.3, Math.min(0.8, pageStart - pull - 0.02))});
      keys.push({t: pageStart, page: pi, to: 'page'});
      sfx(`${K}/page-flip-01a.mp3`, pageStart + 0.02, -2, 1.3);
    }
    for (let i = 0; i < visits.length; i++) {
      const v = visits[i];
      const next = visits[i + 1];
      let move = v.move ?? 0.65;
      if (next && move > 0) move = Math.min(move, Math.max(0.3, next.t - v.t - 0.15));
      const {cue, ...k} = v;
      keys.push({...k, move});
      void cue;
    }
    const firstCue = new Map<string, number>();
    for (const v of visits) if (v.cue !== undefined && !firstCue.has(v.to)) firstCue.set(v.to, v.cue);
    const panels: BuiltPanel[] = laid.map((p) => {
      const {visits: _v, cue: _c, cueAt: _a, ...rest} = p;
      void _a;
      void _v;
      void _c;
      const fc = firstCue.get(p.id);
      const first = pi === 0 && p.id === visits[0].to;
      return {...rest, src: p.src ? (p.src.includes('/') ? p.src : img(p.src)) : '', ink: first ? undefined : fc !== undefined ? fc - 0.55 : pageStart + 0.3};
    });
    pages.push({w: PW, h: PH, tab: spec.tab, panels, bubbles: spec.bubbles ?? [], boxes: spec.boxes ?? [], sfx: spec.sfx ?? [], cards: spec.cards ?? [], extra: spec.extra, start: pageStart});
  });
  const lastPage = specs.length - 1;
  const lk = keys.filter((k) => k.page === lastPage);
  if (name !== 'teaser') keys.push({t: Math.max(lk[lk.length - 1].t + 0.9, end - 1.05), page: lastPage, to: 'page', move: 0.9});
  // auto sound: cards clip on, boxes type, stamps slam, breakouts hit
  for (const pg of pages) {
    for (const c of pg.cards) {
      sfx(`${G}/papel-${1 + (Math.round(c.t * 10) % 3)}.mp3`, c.t, -6, 1.2);
      sfx(`${G}/maquina-escribir-1.mp3`, c.t + 0.35, -15, 1.3, 0, 0.02, 0.3);
      if (c.stamp) {
        sfx(`${G}/sello-goma.mp3`, c.stamp.at - 0.04, -4, 1.0);
        sfx(`${G}/impacto-bajo-1.mp3`, c.stamp.at - 0.02, -15, 1.6);
      }
    }
    for (const b of pg.boxes) sfx(`${G}/maquina-escribir-2.mp3`, b.t, -17, Math.min(1.6, b.text.length / 28 + 0.2), 0, 0.02, 0.25);
    for (const p of pg.panels) {
      if (p.breakout) {
        sfx(`${G}/whoosh-cine-2.mp3`, p.breakout.at - 0.25, -13, 1.2);
        sfx(`${G}/impacto-cine-3.mp3`, p.breakout.at - 0.02, -13, 2.0, 0, 0.005, 0.8);
      }
      if (p.node?.k === 'doc') {
        for (const l of p.node.lines ?? []) if (!l.bar) sfx(`${G}/maquina-escribir-${l.big ? 2 : 1}.mp3`, l.t, -16, Math.min(1.5, l.text.length / 26 + 0.15), 0, 0.02, 0.2);
        if (p.node.title && p.node.t0 !== undefined) sfx(`${G}/maquina-escribir-2.mp3`, p.node.t0, -15, Math.min(1.4, p.node.title.length / 30 + 0.15), 0, 0.02, 0.2);
        for (const s of p.node.stamps ?? []) {
          sfx(`${G}/sello-goma.mp3`, s.t - 0.04, -3, 1.0);
          sfx(`${G}/impacto-bajo-1.mp3`, s.t - 0.02, -14, 1.6);
        }
        for (const l of p.node.lines ?? []) if (l.hl !== undefined) sfx(`${G}/sd-marcador-trazo.mp3`, l.hl, -6, 0.8);
      }
    }
  }
  return {kind: 'board', name, start, end, pages, keys};
};

// =====================================================================================================
// COLD OPEN · the dirt road, July 1962
// =====================================================================================================

const COVER_START = A('trial', 2.25);
const S_COLD = board('cold', 0, A('understand', -0.25), [
  {
    tab: 'FILE 004',
    rows: [
      {
        h: 1,
        cells: [
          {id: 'road', w: 2.2, src: 'b3-01', focus: [0.55, 0.55], cue: 0.0, fx: [{kind: 'leaves', n: 7}], visits: [{t: A('road', 2.6), z: 1.25, at: [0.62, 0.62], move: 2.6}]},
          {id: 'parked', w: 1.35, src: 'b3-02r', focus: [0.68, 0.4], cue: A('parked')},
        ],
      },
      {h: 0.42, cells: [{id: 'eyes', src: 'b3-04', focus: [0.5, 0.42], cue: A('manInCar'), cueAt: [0.5, 0.45]}]},
      {
        h: 1.2,
        cells: [
          {id: 'few', w: 1.4, src: 'b3-03', focus: [0.5, 0.45], cue: A('few'), visits: [{t: A('few', 1.0), z: 1.35, at: [0.5, 0.42], move: 1.6}]},
          {id: 'walker', w: 0.62, src: 'b3-06', ar: 1536 / 2752, focus: [0.5, 0.42], cue: A('short'), visits: [{t: A('mengele0', -0.4), z: 1.0}]},
          {id: 'flash', w: 1.5, src: 'b3-05', focus: [0.5, 0.45], cue: A('twoYears'), duo: A('twoYears', -0.3), visits: [{t: A('foundE', 0.2), z: 1.3, at: [0.6, 0.4], move: 2}]},
        ],
      },
    ],
    boxes: [
      {panel: 'road', corner: 'tl', text: 'Outside São Paulo, Brazil. July 1962.', t: A('road', 0.5), width: 900},
      {panel: 'flash', corner: 'tl', text: 'Buenos Aires, 1960.', t: A('twoYears', 0.2)},
    ],
    cards: [{panel: 'walker', at: [0.5, 0.66], t: A('mengele0', -0.1), photo: face('b3-12', 0.7, 0.38, 2.4), lines: ['JOSEF MENGELE', 'the doctor of Auschwitz', 'wanted since 1945'], rotate: -4}],
  },
  {
    tab: 'FILE 004',
    rows: [
      {
        h: 1,
        cells: [
          {id: 'wheel', w: 1.0, src: 'b3-07', focus: [0.55, 0.5], cue: A('wants')},
          {id: 'chief', w: 1.35, src: 'b3-08', focus: [0.5, 0.4], cue: A('chief'), fx: [{kind: 'glow', at: [0.62, 0.3], r: 0.06, strength: 0.6, color: 'rgba(170,255,170,0.7)'}]},
          {id: 'stopP', w: 1.15, src: 'b3-09', focus: [0.5, 0.3], cue: A('answer'), visits: [{t: A('stop', -0.35), z: 1.3, at: [0.5, 0.32], move: 0.5}]},
        ],
      },
      {
        h: 1.15,
        cells: [
          {id: 'past', w: 1.6, src: 'b3-10', focus: [0.45, 0.5], cue: A('mustache'), visits: [{t: A('downRoad', -0.3), z: 1.3, at: [0.25, 0.45], move: 1.4}]},
          {id: 'look', w: 1.05, src: 'b3-12', focus: [0.68, 0.42], zoom: 1.08, cue: A('trial'), breakout: {at: A('trial', 0.3), push: 0.12}},
        ],
      },
    ],
    bubbles: [{panel: 'stopP', at: [0.24, 0.2], tail: [0.42, 0.36], text: 'Stop.', t: A('stop'), width: 400}],
    boxes: [{panel: 'chief', corner: 'tl', text: 'Tel Aviv.', t: A('chief', 0.3)}],
  },
  {tab: '1945 – 1979', rows: [{cells: [{id: 'cover', src: 'b3-11', focus: [0.5, 0.55], cue: COVER_START + LEAD + 0.6, fx: [{kind: 'leaves', n: 9}]}]}], extra: 'cover'},
]);
// the cover is drawn bespoke: full page panel under the masthead
S_COLD.pages[2].panels[0] = {...S_COLD.pages[2].panels[0], x: 90, y: 640, w: 3420, h: 2178};
// on the cover the camera stays on the whole page
S_COLD.keys = S_COLD.keys.filter((k) => !(k.page === 2 && k.to === 'cover'));

// =====================================================================================================
// WALL A · the office, the six cards, the dive into Eichmann
// =====================================================================================================

const W_A: WallSeg = {
  kind: 'wall',
  name: 'wallA',
  start: A('understand', -0.25),
  end: A('bus', -0.12),
  keys: [
    {t: A('understand', -0.25), to: {cx: 1600, cy: 560, s: 1.5}, move: 0},
    {t: A('wall'), to: 'all', move: 2.4, zoom: 1.05},
    {t: A('office'), to: {cx: 1250, cy: 760, s: 0.72}, move: 4},
    {t: A('six'), to: 'all', move: 1.4, zoom: 1.12},
    {t: A('men'), to: {cx: 1600, cy: 900, s: 0.66}, move: 2.6},
    {t: A('captured0', -0.18), to: 1, move: 0.5},
    {t: A('killed0', -0.18), to: 2, move: 0.45},
    {t: A('found0', -0.18), to: 3, move: 0.45},
    {t: A('twice0', -0.18), to: 4, move: 0.45},
    {t: A('hired0', -0.18), to: 5, move: 0.45},
    {t: A('walk0', -0.3), to: 6, move: 0.55, zoom: 0.8},
    {t: A('start', -0.1), to: 'all', move: 0.7, zoom: 1.08},
    {t: A('famous', -0.65), to: 1, on: 'photo', move: 1.45},
  ],
  colour: [{n: 1, t: A('famous', -0.2)}],
  lampOn: A('wall', 0.05),
  pins: [0, 1, 2, 3, 4, 5].map((i) => A('pinned', 0.05 + i * 0.13)),
  strings: A('men', 0.1),
  circle: A('walk0', 0.05),
};

// =====================================================================================================
// 01 · EICHMANN
// =====================================================================================================

const TAB1 = 'FILE 004/01';
const S_E = board('eichmann', A('bus', -0.12), A('onWall', -0.45), [
  // E1 · the bus, Malkin, Fruma
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {id: 'bus', w: 1.65, src: 'b4-01', focus: [0.6, 0.55], cue: A('bus'), visits: [{t: A('bus', 1.0), z: 1.3, at: [0.6, 0.55], move: 1.8}]},
          {id: 'malkin', w: 1.3, src: 'b4-03', focus: [0.45, 0.38], cue: A('tonight'), visits: [{t: A('job', -0.3), z: 1.3, at: [0.42, 0.36]}]},
        ],
      },
      {
        cells: [
          {id: 'fruma', w: 1.4, src: 'b4-04', focus: [0.55, 0.45], cue: A('poland'), visits: [{t: A('palestine', -0.3), z: 1.3, at: [0.62, 0.4]}]},
          {id: 'boy', w: 1.1, src: 'b4-05', focus: [0.68, 0.45], cue: A('fruma')},
          {id: 'photo', w: 1.0, src: 'b4-06', focus: [0.5, 0.45], cue: A('was23'), duo: A('murdered', -0.1), visits: [{t: A('murdered', -0.2), z: 1.45, at: [0.5, 0.42], move: 3.2}]},
        ],
      },
    ],
    cards: [{panel: 'malkin', at: [0.87, 0.62], t: A('malkin'), photo: face('b4-03', 0.45, 0.33, 2.6), lines: ['PETER MALKIN', 'Mossad agent, age 32', 'born Poland, 1928'], rotate: 4}],
    boxes: [
      {panel: 'bus', corner: 'tl', text: 'Buenos Aires. 1960.', t: A('bus', 0.3)},
      {panel: 'fruma', corner: 'tl', text: 'Poland, 1933.', t: A('poland', 0.15)},
      {panel: 'photo', corner: 'bl', text: 'Fruma. 23.', t: A('was23', 0.2), width: 520},
    ],
  },
  // E2a · the trains, the office, he vanished
  {
    tab: TAB1,
    rows: [
      {h: 0.78, cells: [{id: 'trains', src: 'b4-07', focus: [0.55, 0.5], cue: A('trains'), cueAt: [0.25, 0.5], duo: A('trains', 0.6), visits: [{t: A('trains', 1.0), at: [0.75, 0.5], move: 2.6}]}]},
      {
        cells: [
          {id: 'office', w: 1.35, src: 'b4-08', focus: [0.5, 0.45], cue: A('ranOffice'), duo: A('camps1')},
          {id: 'gone', w: 1.0, src: 'b4-09', focus: [0.45, 0.5], cue: A('endWar')},
          {
            id: 'wanted',
            w: 1.05,
            cue: A('years15'),
            node: {
              k: 'doc',
              style: 'file',
              head: 'WANTED · WAR CRIMES',
              title: 'EICHMANN, ADOLF',
              t0: A('years15', -0.3),
              photo: print('kothon/thumbs/ep04-p1.jpg', 0.5, 0.36, 1.6),
              counter: {from: 1945, to: 1960, t0: A('years15', 0.2), t1: A('tip', -0.5)},
              lines: [
                {text: 'Last seen: 1945', t: A('years15', 0.3)},
                {text: 'Whereabouts:', t: A('years15', 1.0)},
              ],
              stamps: [{text: 'UNKNOWN', t: A('years15', 1.9), at: [0.5, 0.78], rot: -9}],
            },
          },
        ],
      },
    ],
    boxes: [{panel: 'gone', corner: 'tl', text: '1945.', t: A('endWar', 0.2)}],
  },
  // E2b · the tip
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {id: 'hermann', w: 1.4, src: 'b4-10', focus: [0.6, 0.35], cue: A('tip'), fx: [{kind: 'flicker', strength: 0.05}]},
          {id: 'sylvia', w: 1.25, src: 'b4-11', focus: [0.5, 0.45], cue: A('sylvia'), visits: [{t: A('fatherWar', -0.4), z: 1.35, at: [0.62, 0.4]}]},
          {id: 'klaus', w: 1.1, src: 'b4-12', focus: [0.55, 0.4], cue: A('lastName')},
        ],
      },
      {
        cells: [
          {id: 'wrote', w: 1.1, src: 'b4-13', focus: [0.55, 0.45], cue: A('wrote'), fx: [{kind: 'glow', at: [0.5, 0.03], r: 0.08, strength: 0.6}]},
          {id: 'bauer', w: 1.2, src: 'b4-14', focus: [0.55, 0.45], cue: A('bauer'), visits: [{t: A('israel0', -0.4), z: 1.3, at: [0.55, 0.42]}]},
          {id: 'visit', w: 1.2, src: 'b4-15', focus: [0.45, 0.5], cue: A('sentSomeone'), visits: [{t: A('blind', -0.35), z: 1.5, at: [0.32, 0.45], move: 0.8}]},
          {
            id: 'shelved',
            w: 0.95,
            cue: A('shelved'),
            node: {
              k: 'doc',
              style: 'file',
              head: 'MOSSAD · ARGENTINA',
              title: 'TIP: "KLEMENT"',
              t0: A('shelved', -0.3),
              lines: [
                {text: 'Source: L. Hermann', t: A('shelved', 0.1)},
                {text: 'Source is blind.', t: A('shelved', 0.6), hl: A('shelved', 1.1)},
              ],
              stamps: [
                {text: 'SHELVED', t: A('shelved', 0.25), at: [0.5, 0.58], rot: -12},
                {text: 'REOPENED', t: A('secondTip', 0.25), at: [0.55, 0.8], rot: 7, color: '#1d3c78'},
              ],
            },
          },
        ],
      },
    ],
    cards: [{panel: 'hermann', at: [0.2, 0.55], t: A('hermann', 0.1), photo: face('b4-10', 0.62, 0.3, 3), lines: ['LOTHAR HERMANN', 'Coronel Suárez, Argentina', 'survived Dachau'], rotate: -4}],
    boxes: [
      {panel: 'klaus', corner: 'tl', text: 'His last name was EICHMANN.', t: A('lastName'), redact: {word: 'EICHMANN', at: A('eichmannW')}, width: 700},
      {panel: 'bauer', corner: 'tl', text: 'Fritz Bauer. Frankfurt.', t: A('bauer', 0.2)},
      {panel: 'visit', corner: 'tl', text: 'He was blind.', t: A('blind')},
      {panel: 'visit', corner: 'br', text: '…nearly.', t: A('nearly'), width: 420},
    ],
  },
  // E3 · Aharoni, Garibaldi Street, the flowers
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {id: 'arrive', w: 1.15, src: 'b5-01', focus: [0.5, 0.4], cue: A('aharoni')},
          {id: 'binoc', w: 1.35, src: 'b3-05', focus: [0.55, 0.45], cue: A('brick'), visits: [{t: A('garibaldi', 0.3), z: 1.4, at: [0.68, 0.38], move: 1.6}]},
          {id: 'street', w: 1.1, src: 'b5-02', focus: [0.45, 0.5], cue: A('almostNothing')},
        ],
      },
      {
        cells: [
          {id: 'klement', w: 1.6, src: 'b5-03', focus: [0.5, 0.45], cue: A('clement'), visits: [{t: A('proof', -0.3), z: 1.45, at: [0.5, 0.42]}]},
          {id: 'busF', w: 1.3, src: 'b5-04', focus: [0.3, 0.45], cue: A('march21')},
        ],
      },
      {
        cells: [
          {id: 'flowers', w: 1.0, src: 'b5-05', focus: [0.55, 0.45], cue: A('flowers', 0.15)},
          {id: 'window', w: 1.5, src: 'b5-06', focus: [0.5, 0.4], cue: A('thatDate'), fx: [{kind: 'glow', at: [0.53, 0.08], r: 0.06, strength: 0.7}]},
        ],
      },
    ],
    cards: [
      {panel: 'arrive', at: [0.2, 0.55], t: A('aharoni', 0.2), photo: face('b3-02-town', 0.62, 0.3, 2.8), lines: ['ZVI AHARONI', 'Mossad interrogator', 'the man from the dirt road'], rotate: -3},
      {panel: 'klement', at: [0.84, 0.5], t: A('clement', 0.1), photo: face('b5-05', 0.4, 0.15, 2.6), lines: ['RICARDO KLEMENT', 'Mercedes-Benz plant', 'Garibaldi Street'], rotate: 4},
    ],
    boxes: [
      {panel: 'binoc', corner: 'tl', text: 'Garibaldi Street, San Fernando.', t: A('garibaldi'), width: 760},
      {panel: 'busF', corner: 'tl', text: '21 March 1960.', t: A('march21', 0.15)},
      {panel: 'window', corner: 'bl', text: 'Their 25th wedding anniversary.', t: A('anniversary', -0.2), width: 760},
    ],
  },
  // E4a · 11 May 1960, the cars, the plan
  {
    tab: TAB1,
    rows: [
      {
        h: 1.1,
        cells: [
          {id: 'cars', w: 1.7, src: 'b5-07', focus: [0.5, 0.5], cue: A('nowHere'), visits: [{t: A('hood', -0.3), z: 1.6, at: [0.3, 0.62], move: 1.2}]},
          {id: 'wheelT', w: 1.25, src: 'b3-02-town', focus: [0.62, 0.35], cue: A('wheel')},
        ],
      },
      {
        cells: [
          {id: 'eitan', w: 1.25, src: 'b5-08', focus: [0.6, 0.3], cue: A('aitan')},
          {
            id: 'plan',
            w: 1.5,
            cue: A('plan'),
            node: {
              k: 'doc',
              style: 'card',
              title: 'PLAN · 11 MAY 1960',
              t0: A('plan', -0.2),
              lines: [
                {text: '19:40  bus 203, he gets off', t: A('getsOff'), hl: A('getsOff', 0.7)},
                {text: '19:41  he walks home', t: A('walksHome')},
                {text: '19:42  TAKE HIM', t: A('takeHim'), big: true},
              ],
            },
          },
        ],
      },
    ],
    cards: [{panel: 'eitan', at: [0.2, 0.55], t: A('aitan', 0.1), photo: face('b5-08', 0.62, 0.24, 3), lines: ['RAFI EITAN', 'team leader'], rotate: -4}],
    boxes: [{panel: 'cars', corner: 'tl', text: 'Garibaldi Street. 11 May 1960. 19:30.', t: A('may11'), width: 900}],
  },
  // E4b · the wait, the man in the long coat, "Un momentito"
  {
    tab: TAB1,
    rows: [
      {
        h: 0.85,
        cells: [
          {id: 'watch', w: 1.2, src: 'b5-09', focus: [0.5, 0.42], cue: A('s740')},
          {id: 'busC', w: 1.55, src: 'b5-10', focus: [0.55, 0.5], cue: A('busComes'), visits: [{t: A('another', -0.3), z: 1.45, at: [0.72, 0.5], move: 0.8}], fx: [{kind: 'glow', at: [0.7, 0.13], r: 0.05, strength: 0.6}]},
        ],
      },
      {
        h: 1.1,
        cells: [
          {id: 'wait', w: 1.6, src: 'b5-11', focus: [0.45, 0.45], cue: A('everyMinute'), visits: [{t: A('nobodySays', -0.4), z: 1.4, at: [0.38, 0.42], move: 2.5}]},
          {id: 'steps', w: 0.85, src: 'b5-12', focus: [0.5, 0.45], zoom: 1.04, cue: A('halfHour'), breakout: {at: A('stepsDown', 0.1), push: 0.12}},
        ],
      },
      {
        cells: [
          {id: 'toward', w: 0.9, src: 'b5-13', focus: [0.45, 0.5], cue: A('pocket', -1.0), fx: [{kind: 'glow', at: [0.66, 0.1], r: 0.05, strength: 0.7}]},
          {id: 'guide', w: 1.25, cue: A('spanish'), node: {k: 'guide', sketches: ['kothon/comic/pencil/b5-13.jpg'], t0: A('spanish', -0.5), pencil: {text: 'Un momentito, señor', t: A('practiced', -0.3)}}},
          {id: 'moment', w: 1.3, src: 'b5-14', focus: [0.55, 0.4], cue: A('momentito', -0.25)},
        ],
      },
    ],
    bubbles: [{panel: 'moment', at: [0.22, 0.16], tail: [0.32, 0.3], text: 'Un momentito, señor.', t: A('momentito'), width: 560}],
    boxes: [{panel: 'wait', corner: 'bl', text: "He's not coming.", t: A('notComing')}],
    sfx: [{panel: 'busC', at: [0.7, 0.3], text: 'HSSSS', t: A('busComes', 0.55), size: 110, rotate: -6, color: C_CREAM()}],
  },
  // E5a · the grab
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {id: 'grabP', w: 1.0, src: 'b6-01', focus: [0.55, 0.45], cue: A('stepsBack'), breakout: {at: A('grab'), push: 0.14}},
          {id: 'ditch', w: 1.45, src: 'b6-02', focus: [0.4, 0.6], cue: A('ditch')},
          {id: 'glasses', w: 1.0, src: 'b6-03', focus: [0.45, 0.55], cue: A('screams', 0.1)},
        ],
      },
      {
        cells: [
          {id: 'blanket', w: 1.4, src: 'b6-04', focus: [0.5, 0.45], cue: A('blanket')},
          {id: 'carGo', w: 1.0, src: 'b6-05', focus: [0.5, 0.55], cue: A('moving')},
          {id: 'safe', w: 1.1, src: 'b6-06', focus: [0.5, 0.45], cue: A('nightOver'), fx: [{kind: 'glow', at: [0.5, 0.12], r: 0.06, strength: 0.7}]},
        ],
      },
      {h: 0.95, cells: [{id: 'name', src: 'b6-07', focus: [0.5, 0.36], cue: A('realName', -0.2), cueAt: [0.56, 0.4]}]},
    ],
    bubbles: [{panel: 'name', at: [0.69, 0.24], tail: [0.6, 0.45], text: 'I am Adolf Eichmann.', t: A('realName', 0.45), width: 520}],
    sfx: [{panel: 'ditch', at: [0.7, 0.3], text: 'THUD', t: A('ditch', 0.35), size: 150, rotate: 8}],
  },
  // E5b · nine days, the flight, Jerusalem
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {id: 'watchN', w: 1.3, src: 'b6-08', focus: [0.6, 0.45], cue: A('nineDays'), fx: [{kind: 'glow', at: [0.38, 0.8], r: 0.06, strength: 0.6}]},
          {id: 'airport', w: 1.6, src: 'b6-09', focus: [0.5, 0.5], zoom: 1.07, cue: A('may20'), visits: [{t: A('uniform', -0.4), z: 1.4, at: [0.42, 0.55], move: 1.2}]},
        ],
      },
      {
        cells: [
          {id: 'crew', w: 1.2, src: 'b6-10', focus: [0.5, 0.45], cue: A('plane')},
          {id: 'landP', w: 1.5, src: 'b6-11', focus: [0.5, 0.45], cue: A('lands')},
        ],
      },
      {h: 0.95, cells: [{id: 'trialP', src: 'b6-12', focus: [0.5, 0.42], cue: A('jerusalem'), cueAt: [0.15, 0.4], visits: [{t: A('world', 0.1), at: [0.55, 0.4], move: 2.2}, {t: A('hanged', -0.5), at: [0.9, 0.5], move: 0.9}]}]},
    ],
    boxes: [
      {panel: 'watchN', corner: 'tl', text: 'Nine days.', t: A('nineDays', 0.2)},
      {panel: 'airport', corner: 'tl', text: 'Ezeiza Airport. 20 May 1960.', t: A('may20', 0.1), width: 760},
      {panel: 'trialP', corner: 'tl', text: 'Jerusalem, 1961.', t: A('jerusalem', 0.2)},
      {panel: 'trialP', corner: 'br', text: 'Hanged, 1962.', t: A('hanged', 0.1)},
    ],
  },
  // E5c · the silence, the sketches, Hermann honoured
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {id: 'silence', w: 1.5, src: 'b6-13', focus: [0.55, 0.45], cue: A('asForYou'), visits: [{t: A('mother', -0.3), z: 1.35, at: [0.62, 0.5], move: 1.6}]},
          {id: 'sketches', w: 1.2, cue: A('sketched'), node: {k: 'guide', sketches: ['kothon/comic/pencil/b6-07.jpg', 'kothon/comic/pencil/b5-08.jpg'], t0: A('sketched', 0.2)}},
        ],
      },
      {
        cells: [
          {id: 'museum', w: 1.1, src: 'b6-14', focus: [0.6, 0.5], cue: A('museums')},
          {id: 'hermann2', w: 1.1, src: 'b4-10', focus: [0.6, 0.35], cue: A('herman2'), duo: A('couldntSee', -0.5)},
          {id: 'honored', w: 1.3, src: 'b6-15', focus: [0.3, 0.5], zoom: 1.5, cue: A('years50'), visits: [{t: A('honored', 0.2), z: 1.3, at: [0.3, 0.4], move: 2}]},
        ],
      },
    ],
    boxes: [
      {panel: 'silence', corner: 'tl', text: '30 years.', t: A('secret30', 0.1)},
      {panel: 'honored', corner: 'bl', text: 'The man who found Eichmann.', t: A('honored', 0.6), width: 700},
    ],
  },
]);

function C_CREAM() {
  return '#f3e7c9';
}

// =====================================================================================================
// WALL B · CAPTURED, subscribe, the dive into Cukurs
// =====================================================================================================

const W_B: WallSeg = {
  kind: 'wall',
  name: 'wallB',
  start: A('onWall', -0.45),
  end: A('nextOne', -0.08),
  keys: [
    {t: A('onWall', -0.45), to: {cx: 1600, cy: 900, s: 0.75}, move: 0},
    {t: A('onWall'), to: 1, move: 1.6, zoom: 0.92},
    {t: A('rest'), to: 'all', move: 3.2, zoom: 1.04},
    {t: A('because'), to: {cx: 1000, cy: 1100, s: 0.7}, move: 3.4},
    {t: A('write', -0.3), to: 2, on: 'photo', move: 1.4},
  ],
  colour: [{n: 2, t: A('write', 0.2)}],
};

// =====================================================================================================
// 02 · CUKURS
// =====================================================================================================

const TAB2 = 'FILE 004/02';
const S_C = board('cukurs', A('nextOne', -0.08), A('card2', -0.5), [
  {
    tab: TAB2,
    rows: [
      {
        cells: [
          {id: 'letter', w: 1.3, src: 'b7-01', focus: [0.55, 0.35], cue: A('nextOne'), visits: [{t: A('lettersC', -0.2), z: 1.35, at: [0.45, 0.6], move: 1.2}]},
          {id: 'hero', w: 1.45, src: 'b7-02', focus: [0.5, 0.4], cue: A('cukurs')},
        ],
      },
      {
        cells: [
          {id: 'africaP', w: 1.2, src: 'b7-03', focus: [0.45, 0.45], cue: A('africa', -0.4)},
          {id: 'tokyoP', w: 1.2, src: 'b7-04', focus: [0.5, 0.45], cue: A('tokyo', -0.2)},
        ],
      },
      {
        cells: [
          {id: 'riga', w: 1.35, src: 'b7-05', focus: [0.55, 0.45], zoom: 1.08, cue: A('warC'), duo: A('witnesses', 0.3), visits: [{t: A('witnesses', -0.3), z: 1.5, at: [0.62, 0.32], move: 2.4}]},
          {
            id: 'arajs',
            w: 1.05,
            cue: A('survivorsC'),
            node: {
              k: 'doc',
              style: 'file',
              head: 'INVESTIGATION · RIGA, 1941',
              title: 'ARĀJS KOMMANDO',
              t0: A('survivorsC', -0.2),
              lines: [
                {text: 'Latvian auxiliary unit', t: A('arais', 0.4)},
                {text: 'The largest mass murders of Jews in Latvia', t: A('latvianUnit', 0.3), hl: A('latvianUnit', 2.4)},
                {text: 'Named: H. CUKURS', t: A('latvianUnit', 3.6)},
              ],
            },
          },
          {id: 'brazilP', w: 1.25, src: 'b7-06', focus: [0.55, 0.45], cue: A('brazil')},
        ],
      },
    ],
    cards: [{panel: 'hero', at: [0.82, 0.55], t: A('cukurs', 0.2), photo: face('b7-01', 0.55, 0.24, 3), lines: ['HERBERTS CUKURS', 'aviator, Latvia', 'a national hero'], rotate: 4}],
    boxes: [
      {panel: 'letter', corner: 'tl', text: 'São Paulo, Brazil. 1964.', t: A('nextOne', 0.4)},
      {panel: 'riga', corner: 'tl', text: 'Riga, 1941.', t: A('warC', 0.15)},
      {panel: 'brazilP', corner: 'tl', text: 'Under his own name.', t: A('ownName', -0.2)},
    ],
  },
  {
    tab: TAB2,
    rows: [
      {
        cells: [
          {id: 'kunzleP', w: 1.3, src: 'b7-07', focus: [0.55, 0.4], cue: A('meets')},
          {id: 'shake', w: 1.3, src: 'b7-08', focus: [0.5, 0.4], cue: A('money')},
        ],
      },
      {
        cells: [
          {id: 'plans', w: 1.25, src: 'b7-09', focus: [0.5, 0.45], cue: A('partner')},
          {id: 'lettersN', w: 1.1, cue: A('months'), node: {k: 'letters', times: [A('months', -0.2), A('months', 0.7), A('months', 1.5), A('months', 2.3)], to: ['Sr. H. Cukurs', 'São Paulo', 'BRASIL'], from: 'A. Künzle'}},
        ],
      },
      {
        cells: [
          {id: 'shadow', w: 1.0, src: 'b7-11', focus: [0.45, 0.4], cue: A('noKunzle')},
          {id: 'typing', w: 1.3, src: 'b7-10', focus: [0.55, 0.45], zoom: 1.06, cue: A('writingLetters'), fx: [{kind: 'glow', at: [0.17, 0.45], r: 0.06, strength: 0.6}]},
        ],
      },
    ],
    cards: [
      {panel: 'kunzleP', at: [0.2, 0.55], t: A('kunzle', 0.1), photo: face('b7-07', 0.56, 0.3, 4), lines: ['ANTON KÜNZLE', 'Austrian businessman', 'tourism · aviation'], rotate: -4},
      {panel: 'typing', at: [0.82, 0.56], t: A('meidad', 0.1), photo: face('b7-10', 0.55, 0.3, 3), lines: ['YAAKOV MEIDAD', 'Mossad', 'Buenos Aires team, 1960'], rotate: 4},
    ],
    boxes: [{panel: 'shadow', corner: 'bl', text: 'There is no Anton Künzle.', t: A('noKunzle', 0.4), width: 640}],
    sfx: [],
  },
  {
    tab: TAB2,
    rows: [
      {
        cells: [
          {id: 'monte', w: 1.5, src: 'b7-12', focus: [0.5, 0.45], cue: A('feb1965'), visits: [{t: A('casa', -0.4), z: 1.3, at: [0.3, 0.5], move: 2}]},
          {id: 'house', w: 1.15, src: 'b7-14', focus: [0.45, 0.45], cue: A('quietHouse'), duo: A('notWalkOut', -0.1), visits: [{t: A('notWalkOut', -0.35), z: 1.25, at: [0.4, 0.45], move: 1.6}]},
        ],
      },
      {
        h: 1.15,
        cells: [
          {id: 'doorP', w: 0.85, src: 'b7-13', focus: [0.55, 0.5], cue: A('feb23'), breakout: {at: A('door', 0.05), push: 0.12}, visits: [{t: A('inside', -0.3), z: 1.5, at: [0.2, 0.45], move: 0.9}]},
          {
            id: 'verdictN',
            w: 1.2,
            cue: A('verdict'),
            node: {k: 'doc', style: 'paper', head: 'TO BE READ ALOUD', title: 'VERDICT', t0: A('verdict', -0.2), bars: 10, lines: [{text: 'Herberts Cukurs:', t: A('verdict', 0.5)}]},
          },
        ],
      },
      {
        cells: [
          {id: 'trunkP', w: 1.4, src: 'b7-15', focus: [0.4, 0.55], cue: A('trunk')},
          {
            id: 'noteN',
            w: 1.05,
            cue: A('documentC', -0.2),
            node: {
              k: 'doc',
              style: 'paper',
              head: 'MONTEVIDEO · 1965',
              t0: A('documentC', -0.4),
              bars: 8,
              lines: [{text: '"Those who can never forget"', t: A('signed', 0.15), big: true, hl: A('forget', 0.3)}],
            },
          },
        ],
      },
    ],
    boxes: [
      {panel: 'monte', corner: 'tl', text: 'Montevideo, Uruguay. February 1965.', t: A('feb1965', 0.15), width: 900},
      {panel: 'doorP', corner: 'bl', text: '23 February.', t: A('feb23', 0.2), width: 480},
    ],
  },
]);

// =====================================================================================================
// WALL C · KILLED, the dive into Müller
// =====================================================================================================

const W_C: WallSeg = {
  kind: 'wall',
  name: 'wallC',
  start: A('card2', -0.5),
  end: A('muller', -0.1),
  keys: [
    {t: A('card2', -0.5), to: {cx: 1100, cy: 1050, s: 0.62}, move: 0},
    {t: A('card2', -0.35), to: 2, move: 0.9, zoom: 0.92},
    {t: A('thatOne'), to: 'all', move: 1.6, zoom: 1.04},
    {t: A('neverAtAll', -1.3), to: 3, on: 'photo', move: 1.5},
  ],
  colour: [{n: 3, t: A('neverAtAll', -0.6)}],
};

// =====================================================================================================
// 03 · MÜLLER
// =====================================================================================================

const TAB3 = 'FILE 004/03';
const S_M = board('muller', A('muller', -0.1), A('card3', -0.5), [
  {
    tab: TAB3,
    rows: [
      {
        cells: [
          {id: 'mullerP', w: 1.25, src: 'b8-01', focus: [0.58, 0.45], cue: A('muller'), visits: [{t: A('boss', -0.2), z: 1.35, at: [0.6, 0.35], move: 1.4}]},
          {id: 'bunker', w: 1.3, src: 'b8-02', focus: [0.5, 0.5], cue: A('lastDays')},
        ],
      },
      {
        cells: [
          {id: 'goneP', w: 1.1, src: 'b8-03', focus: [0.5, 0.5], cue: A('gone', -0.2)},
          {id: 'ghostP', w: 1.4, src: 'b8-04', focus: [0.5, 0.45], cue: A('ghost'), fx: [{kind: 'steam', at: [0.89, 0.25]}]},
        ],
      },
      {
        cells: [
          {
            id: 'clues',
            w: 1.3,
            cue: A('sighting'),
            node: {
              k: 'doc',
              style: 'list',
              head: 'MÜLLER, HEINRICH · SIGHTINGS',
              t0: A('sighting', -0.3),
              lines: [
                {text: '1946 · ARGENTINA?', t: A('sighting', 0.2)},
                {text: '1950s · TAKEN BY THE SOVIETS?', t: A('soviets'), strike: A('cafe', -0.2)},
                {text: '1960s · A MAN IN A CAFÉ?', t: A('cafe', -0.3)},
              ],
            },
          },
          {id: 'cafeP', w: 1.2, src: 'b8-05', focus: [0.4, 0.45], cue: A('cafe', -0.1)},
        ],
      },
    ],
    cards: [{panel: 'mullerP', at: [0.18, 0.55], t: A('muller', 0.2), photo: face('kothon/thumbs/ep04-p3.jpg', 0.5, 0.36, 1.6), lines: ['HEINRICH MÜLLER', 'chief of the Gestapo', "Eichmann's boss"], rotate: -4}],
    boxes: [{panel: 'bunker', corner: 'tl', text: 'Berlin. April 1945.', t: A('lastDays', 0.15)}],
  },
  {
    tab: TAB3,
    rows: [
      {
        cells: [
          {id: 'apt', w: 1.5, src: 'b8-06', focus: [0.45, 0.5], cue: A('sixties'), fx: [{kind: 'rain', n: 70, slant: 0.1}]},
          {id: 'wife', w: 1.15, src: 'b8-07', focus: [0.6, 0.45], cue: A('wifeApt')},
        ],
      },
      {
        cells: [
          {id: 'arrestP', w: 1.3, src: 'b8-08', focus: [0.55, 0.45], cue: A('arrested')},
          {
            id: 'clip',
            w: 1.3,
            cue: A('lawyer'),
            node: {k: 'doc', style: 'clip', head: 'MÜNCHEN · ABENDBLATT', title: 'TWO ISRAELIS HELD IN MUNICH', sub: 'Break-in at the Müller apartment', t0: A('lawyer', -0.2), photo: {src: img('b8-08'), c: [0.55, 0.4], z: 1.6}},
          },
        ],
      },
      {h: 0.9, cells: [{id: 'court', src: 'b8-09', focus: [0.6, 0.42], cue: A('prosecutor2'), cueAt: [0.35, 0.5], visits: [{t: A('sentenced', -0.3), at: [0.85, 0.5], move: 1.6}]}]},
    ],
    boxes: [
      {panel: 'apt', corner: 'tl', text: 'Munich. His wife’s apartment.', t: A('munich'), width: 760},
      {panel: 'court', corner: 'br', text: 'Sentenced. Flown home.', t: A('flownHome', -0.2)},
    ],
  },
  {
    tab: TAB3,
    rows: [
      {
        cells: [
          {id: 'decadesP', w: 1.4, src: 'b8-10', focus: [0.5, 0.5], cue: A('decades'), visits: [{t: A('decades', 1.4), z: 1.5, at: [0.5, 0.6], move: 4}]},
          {id: 'historian', w: 1.2, src: 'b8-11', focus: [0.5, 0.4], cue: A('y2013'), fx: [{kind: 'glow', at: [0.27, 0.2], r: 0.06, strength: 0.6}]},
        ],
      },
      {
        h: 1.1,
        cells: [
          {
            id: 'doc1945',
            w: 1.15,
            cue: A('aug1945', -0.2),
            node: {
              k: 'doc',
              style: 'paper',
              head: 'BERLIN · AUGUST 1945',
              title: 'BURIAL RECORD',
              t0: A('aug1945', -0.4),
              lines: [
                {text: "Body found in a general's uniform", t: A('bodyM', 0.1)},
                {text: 'HEINRICH MÜLLER', t: A('uniformM', 0.6), big: true, hl: A('uniformM', 1.4)},
                {text: 'Buried: mass grave', t: A('massGrave', -0.2)},
              ],
            },
          },
          {id: 'cem', w: 1.5, src: 'b8-12', focus: [0.667, 0.5], zoom: 1.5, cue: A('massGrave', 0.4), duo: A('cemetery', 0.4)},
        ],
      },
    ],
    boxes: [
      {panel: 'decadesP', corner: 'tl', text: 'Decades.', t: A('decades', 0.3)},
      {panel: 'historian', corner: 'tl', text: '2013. An archive in Berlin.', t: A('y2013', 0.2), width: 700},
      {panel: 'cem', corner: 'bl', text: 'A Jewish cemetery.', t: A('cemetery', 0.2)},
    ],
  },
]);

// =====================================================================================================
// WALL D · NEVER FOUND, the dive into Brunner
// =====================================================================================================

const W_D: WallSeg = {
  kind: 'wall',
  name: 'wallD',
  start: A('card3', -0.5),
  end: A('mailTwice', -0.1),
  keys: [
    {t: A('card3', -0.5), to: {cx: 900, cy: 600, s: 0.6}, move: 0},
    {t: A('card3', -0.35), to: 3, move: 0.9, zoom: 0.92},
    {t: A('some'), to: 'all', move: 1.4, zoom: 1.04},
    {t: A('damascus0', -0.4), to: 4, on: 'photo', move: 1.5},
  ],
  colour: [{n: 4, t: A('damascus0', 0.1)}],
};

// =====================================================================================================
// 04 · BRUNNER
// =====================================================================================================

const TAB4 = 'FILE 004/04';
const S_B = board('brunner', A('mailTwice', -0.1), A('card4', -0.5), [
  {
    tab: TAB4,
    rows: [
      {
        cells: [
          {id: 'parcels', w: 1.2, cue: A('mailTwice'), node: {k: 'parcels', times: [A('mailTwice', -0.1), A('twiceB', -0.1)], to: ['Herr Georg Fischer', 'Damascus', 'SYRIA'], marks: ['1961', '1980']}},
          {id: 'brunnerP', w: 1.4, src: 'b8-13', focus: [0.7, 0.35], cue: A('brunner'), visits: [{t: A('bestMan', -0.35), z: 1.4, at: [0.72, 0.3]}]},
        ],
      },
      {h: 0.85, cells: [{id: 'num', cue: A('blamed'), node: {k: 'number', value: 128000, t: A('n128', -0.3), label: 'people sent to the camps', tags: [{text: 'AUSTRIA', t: A('austria')}, {text: 'GREECE', t: A('greece')}, {text: 'FRANCE', t: A('france')}, {text: 'SLOVAKIA', t: A('slovakia')}]}}]},
      {
        cells: [
          {id: 'escort', w: 1.3, src: 'b8-14', focus: [0.5, 0.45], cue: A('fifties'), visits: [{t: A('protection', -0.3), z: 1.35, at: [0.45, 0.4], move: 1.6}]},
          {id: 'cityP', w: 1.2, src: 'b8-15', focus: [0.5, 0.5], cue: A('cantSend')},
        ],
      },
    ],
    cards: [{panel: 'brunnerP', at: [0.22, 0.55], t: A('brunner', 0.1), photo: face('b8-13', 0.72, 0.24, 3.4), lines: ['ALOIS BRUNNER', "Eichmann's right hand", 'alias GEORG FISCHER'], rotate: -3}],
    boxes: [{panel: 'escort', corner: 'tl', text: 'Damascus.', t: A('damascus1', 0.1)}],
  },
  {
    tab: TAB4,
    rows: [
      {
        cells: [
          {id: 'arrives', w: 1.3, src: 'b8-16', focus: [0.45, 0.45], cue: A('y1961')},
          {id: 'opens', w: 1.3, src: 'b8-17', focus: [0.5, 0.5], cue: A('explodes', -0.6)},
        ],
      },
      {
        cells: [
          {
            id: 'clipB',
            w: 1.3,
            cue: A('whoSent'),
            node: {
              k: 'doc',
              style: 'clip',
              head: 'DAMASCUS · 1961',
              title: 'PARCEL BOMB',
              sub: '"Dr. Georg Fischer" loses an eye',
              t0: A('whoSent', -0.3),
              stamps: [
                {text: 'MOSSAD?', t: A('manySay', 0.5), at: [0.68, 0.72], rot: -10},
                {text: 'CONFIRMED', t: A('confirmed', 0.4), at: [0.38, 0.5], rot: 8, size: 1.15},
              ],
            },
            visits: [{t: A('yearsLater', -0.2), z: 1.0, move: 0.8}],
          },
          {id: 'letter80', w: 1.1, cue: A('y1980'), node: {k: 'parcels', times: [A('y1980', -0.2), A('y1980', 99)], to: ['Herr Georg Fischer', 'Damascus', 'SYRIA'], marks: ['1980', '']}},
        ],
      },
      {
        cells: [
          {id: 'interview', w: 1.4, src: 'b8-18', focus: [0.45, 0.45], cue: A('survivesAgain'), fx: [{kind: 'glow', at: [0.43, 0.3], r: 0.06, strength: 0.55}]},
          {id: 'basementP', w: 1.1, src: 'b8-19', focus: [0.5, 0.5], cue: A('nobodyKnows'), visits: [{t: A('basement', -0.2), z: 1.35, at: [0.5, 0.55], move: 2.4}]},
        ],
      },
    ],
    bubbles: [{panel: 'interview', at: [0.2, 0.14], tail: [0.32, 0.3], text: 'I regret nothing.', t: A('regrets', -0.1), width: 520}],
    boxes: [
      {panel: 'arrives', corner: 'tl', text: '1961.', t: A('y1961', 0.1)},
      {panel: 'basementP', corner: 'tl', text: 'Damascus. 2001?', t: A('report2001', 0.1)},
    ],
  },
]);

// =====================================================================================================
// WALL E · SURVIVED, the dive into Skorzeny
// =====================================================================================================

const W_E: WallSeg = {
  kind: 'wall',
  name: 'wallE',
  start: A('card4', -0.5),
  end: A('face', -0.1),
  keys: [
    {t: A('card4', -0.5), to: {cx: 2300, cy: 800, s: 0.62}, move: 0},
    {t: A('card4', -0.35), to: 4, move: 0.8, zoom: 0.92},
    {t: A('bombed', -0.15), to: 'all', move: 0.8, zoom: 1.06},
    {t: A('hiredE', -0.25), to: 5, on: 'photo', move: 1.3},
  ],
  colour: [{n: 5, t: A('hiredE', 0.2)}],
};

// =====================================================================================================
// 05 · SKORZENY
// =====================================================================================================

const TAB5 = 'FILE 004/05';
const S_K = board('skorzeny', A('face', -0.1), A('card5', -0.5), [
  {
    tab: TAB5,
    rows: [
      {
        h: 1.2,
        cells: [
          {
            id: 'faceP',
            w: 0.95,
            src: 'b9-01',
            focus: [0.48, 0.45],
            cue: A('face'),
            breakout: {at: A('face', 0.3), push: 0.14},
            visits: [
              {t: A('scar', -0.35), z: 1.5, at: [0.62, 0.55], move: 0.9},
              {t: A('skorzeny', -0.3), z: 1.0, move: 0.8},
            ],
          },
          {id: 'gliders', w: 1.35, src: 'b9-02', focus: [0.55, 0.5], cue: A('y1943'), visits: [{t: A('gliders', 0.5), z: 1.35, at: [0.55, 0.6], move: 1.6}]},
        ],
      },
      {
        cells: [
          {id: 'flyout', w: 1.2, src: 'b9-03', focus: [0.4, 0.4], cue: A('mussolini', -0.3)},
          {id: 'headline', w: 1.3, cue: A('allies'), node: {k: 'doc', style: 'clip', head: 'WAR BULLETIN · 1943', title: '"THE MOST DANGEROUS MAN IN EUROPE"', sub: 'Allied intelligence on Otto Skorzeny', t0: A('allies', -0.2), photo: {src: img('b9-01'), c: [0.48, 0.35], z: 1.8}}},
        ],
      },
      {
        cells: [
          {
            id: 'acquit',
            w: 1.0,
            cue: A('triedOnce'),
            node: {k: 'doc', style: 'file', head: 'MILITARY TRIBUNAL · DACHAU, 1947', title: 'SKORZENY, OTTO', t0: A('triedOnce', -0.3), lines: [{text: 'Charge: a wartime operation', t: A('triedOnce', 0.4)}], stamps: [{text: 'ACQUITTED', t: A('acquitted', 0.05), at: [0.5, 0.66], rot: -10}]},
          },
          {id: 'madridP', w: 1.5, src: 'b9-04', focus: [0.5, 0.45], cue: A('madrid')},
        ],
      },
    ],
    cards: [{panel: 'faceP', at: [0.74, 0.7], t: A('skorzeny', 0.1), photo: face('b9-01', 0.48, 0.42, 2.2), lines: ['OTTO SKORZENY', '"Scarface"', 'commando · 6 ft 4'], rotate: 4}],
    boxes: [
      {panel: 'gliders', corner: 'tl', text: 'Gran Sasso, Italy. 1943.', t: A('y1943', 0.15), width: 700},
      {panel: 'madridP', corner: 'tl', text: 'Madrid.', t: A('madrid', 0.15)},
    ],
  },
  {
    tab: TAB5,
    rows: [
      {
        cells: [
          {id: 'rocket', w: 1.45, src: 'b9-05', focus: [0.6, 0.45], cue: A('y1962'), visits: [{t: A('rockets', -0.3), z: 1.4, at: [0.72, 0.38], move: 1.2}]},
          {id: 'sci', w: 1.25, src: 'b9-06', focus: [0.55, 0.45], cue: A('scientists'), visits: [{t: A('openDoors', -0.3), z: 1.35, at: [0.62, 0.5], move: 2.2}]},
        ],
      },
      {
        cells: [
          {
            id: 'source',
            w: 1.2,
            cue: A('whatFollows'),
            node: {
              k: 'doc',
              style: 'card',
              title: 'SOURCE',
              t0: A('whatFollows', -0.2),
              lines: [
                {text: 'Former Mossad agents,', t: A('anonymously', -0.6)},
                {text: 'speaking anonymously,', t: A('anonymously', 0.2)},
                {text: 'to two journalists, 2016', t: A('y2016', -0.6)},
                {text: 'Plan A: kill him.', t: A('killing', -0.2), strike: A('instead', -0.4)},
              ],
              stamps: [{text: 'DISPUTED', t: A('notEveryone', 0.4), at: [0.6, 0.68], rot: -9}],
            },
          },
          {id: 'barP', w: 1.5, src: 'b9-07', focus: [0.55, 0.45], cue: A('instead'), fx: [{kind: 'glow', at: [0.56, 0.62], r: 0.05, strength: 0.7}], visits: [{t: A('offer', -0.3), z: 1.3, at: [0.45, 0.45], move: 1.4}]},
        ],
      },
      {h: 0.95, cells: [{id: 'yesP', src: 'b9-08', focus: [0.5, 0.4], cue: A('saidYes'), cueAt: [0.4, 0.4], duo: A('hiredHim', -0.15), visits: [{t: A('hiredHim', -0.2), z: 1.1, at: [0.9, 0.6], move: 0.5}]}]},
    ],
    boxes: [
      {panel: 'rocket', corner: 'tl', text: 'Egypt, 1962.', t: A('y1962', 0.15)},
      {panel: 'barP', corner: 'tl', text: 'A bar in Madrid.', t: A('bar', 0.1)},
      {panel: 'yesP', corner: 'br', text: 'THEY HIRED HIM.', t: A('hiredHim'), width: 700},
    ],
  },
  {
    tab: TAB5,
    rows: [
      {
        cells: [
          {
            id: 'namesN',
            w: 1.2,
            cue: A('names', -0.3),
            node: {
              k: 'doc',
              style: 'list',
              head: 'WHAT HE GAVE THEM',
              t0: A('sameAccount', -0.2),
              lines: [
                {text: '— names', t: A('names')},
                {text: '— addresses', t: A('addresses')},
                {text: "— Egypt's rocket program", t: A('egyptProgram')},
              ],
            },
          },
          {id: 'krugP', w: 1.4, src: 'b9-09', focus: [0.45, 0.5], cue: A('krug'), visits: [{t: A('eitherWay', -0.3), z: 1.7, at: [0.45, 0.85], move: 1.8}]},
        ],
      },
      {
        cells: [
          {id: 'faceR', w: 1.0, src: 'b9-01', focus: [0.48, 0.42], zoom: 1.15, cue: A('why'), duo: A('why', -0.4)},
          {
            id: 'listN',
            w: 1.25,
            cue: A('price'),
            node: {
              k: 'doc',
              style: 'list',
              head: 'S. WIESENTHAL · WANTED WAR CRIMINALS',
              t0: A('price', -0.3),
              lines: [
                {text: '', t: A('price', -0.2), bar: true},
                {text: '', t: A('price', -0.1), bar: true},
                {text: 'SKORZENY, Otto', t: A('price'), hl: A('wiesenthalList', 0.4)},
                {text: '', t: A('price', 0.1), bar: true},
                {text: '', t: A('price', 0.2), bar: true},
              ],
            },
          },
          {id: 'wiesenthal', w: 1.2, src: 'b9-10', focus: [0.5, 0.4], cue: A('saidNo'), fx: [{kind: 'glow', at: [0.88, 0.32], r: 0.06, strength: 0.6}]},
        ],
      },
      {
        cells: [
          {
            id: 'forgedN',
            w: 1.2,
            cue: A('forged', -0.3),
            node: {
              k: 'doc',
              style: 'paper',
              head: 'VIENNA',
              title: 'RE: OTTO SKORZENY',
              t0: A('forged', -0.5),
              lines: [
                {text: 'Your name has been removed', t: A('forged', 0.3)},
                {text: 'from the list.', t: A('forged', 1.2)},
              ],
              bars: 5,
              stamps: [{text: 'FORGED', t: A('believedIt', 0.1), at: [0.55, 0.72], rot: -12}],
            },
          },
          {id: 'bedP', w: 1.35, src: 'b9-11', focus: [0.45, 0.5], zoom: 1.08, cue: A('died1975'), visits: [{t: A('bed', -0.2), z: 1.3, at: [0.4, 0.55], move: 2}]},
        ],
      },
    ],
    boxes: [
      {panel: 'krugP', corner: 'tl', text: 'Munich. September 1962.', t: A('vanishedMunich', 0.1), width: 700},
      {panel: 'faceR', corner: 'bl', text: 'Why?', t: A('why', 0.1), width: 400},
      {panel: 'bedP', corner: 'bl', text: 'Madrid, 1975. In his bed.', t: A('bed', -0.1), width: 700},
    ],
  },
]);

// =====================================================================================================
// WALL F · RECRUITED, back to card six
// =====================================================================================================

const W_F: WallSeg = {
  kind: 'wall',
  name: 'wallF',
  start: A('card5', -0.5),
  end: A('mengele', -0.1),
  keys: [
    {t: A('card5', -0.5), to: {cx: 1560, cy: 1300, s: 0.62}, move: 0},
    {t: A('card5', -0.35), to: 5, move: 0.8, zoom: 0.92},
    {t: A('firstCard', -0.3), to: 'all', move: 1.0, zoom: 1.06},
    {t: A('noStamp', -0.3), to: 6, move: 0.9, zoom: 0.95},
    {t: A('dirtRoad2', -0.2), to: 6, on: 'photo', move: 1.8},
  ],
  colour: [],
};

// =====================================================================================================
// 06 · MENGELE
// =====================================================================================================

const TAB6 = 'FILE 004/06';
const S_G = board('mengele', A('mengele', -0.1), A('card6', -0.5), [
  {
    tab: TAB6,
    rows: [
      {
        cells: [
          {id: 'rampP', w: 1.45, src: 'b9-12', focus: [0.55, 0.5], zoom: 1.12, cue: A('mengele'), duo: A('lived', -0.3), visits: [{t: A('lived', -0.2), z: 1.35, at: [0.72, 0.4], move: 2.4}]},
          {id: 'twinsP', w: 1.2, src: 'b9-13', focus: [0.55, 0.55], zoom: 1.4, cue: A('children', -0.2), duo: A('twins', -0.2)},
        ],
      },
      {
        cells: [
          {
            id: 'mapN',
            w: 1.35,
            cue: A('fled'),
            node: {
              k: 'map',
              title: 'MENGELE · 1949 – 1979',
              pins: [
                {name: 'BUENOS AIRES', sub: 'Argentina, 1949', lon: -58.4, lat: -34.6, t: A('fled', 0.4)},
                {name: 'ASUNCIÓN', sub: 'Paraguay', lon: -57.6, lat: -25.3, t: A('paraguay')},
                {name: 'SÃO PAULO', sub: 'Brazil', lon: -46.6, lat: -23.5, t: A('brazil2')},
              ],
            },
          },
          {id: 'roadR', w: 1.15, src: 'b3-02r', focus: [0.68, 0.4], cue: A('july62')},
        ],
      },
      {
        h: 1.15,
        cells: [
          {id: 'walkerR', w: 0.62, src: 'b3-06', ar: 1536 / 2752, focus: [0.5, 0.42], cue: A('manOnRoad')},
          {id: 'parisP', w: 1.3, src: 'b9-14', focus: [0.5, 0.45], cue: A('paris'), visits: [{t: A('certain', -0.3), z: 1.35, at: [0.3, 0.4], move: 1.4}]},
          {id: 'stopR', w: 1.05, src: 'b3-09', focus: [0.5, 0.3], cue: A('harelStop', -1.1)},
        ],
      },
    ],
    cards: [{panel: 'rampP', at: [0.18, 0.55], t: A('mengele', 0.5), photo: face('b3-12', 0.7, 0.38, 2.4), lines: ['JOSEF MENGELE', 'SS doctor, Auschwitz', '"the Angel of Death"'], rotate: -4}],
    boxes: [
      {panel: 'rampP', corner: 'br', text: 'Auschwitz.', t: A('ramp', 0.1), width: 480},
      {panel: 'roadR', corner: 'tl', text: 'São Paulo. July 1962.', t: A('july62', 0.15)},
      {panel: 'parisP', corner: 'tl', text: 'Paris.', t: A('paris', 0.15)},
    ],
    bubbles: [{panel: 'stopR', at: [0.24, 0.2], tail: [0.42, 0.36], text: 'Stop.', t: A('harelStop'), width: 400}],
  },
  {
    tab: TAB6,
    rows: [
      {
        cells: [
          {
            id: 'file17',
            w: 1.15,
            cue: A('whenMossad'),
            node: {
              k: 'doc',
              style: 'file',
              head: 'MOSSAD ARCHIVE · RELEASED 2017',
              title: 'MENGELE',
              t0: A('files2017', -0.6),
              photo: print('b3-12', 0.7, 0.38, 2.4),
              lines: [
                {text: 'July 1962: located', t: A('files2017', 0.6)},
                {text: 'near São Paulo', t: A('files2017', 1.2)},
                {text: 'Same summer: Egypt.', t: A('sameSummer', -0.2), hl: A('sameSummer', 0.6)},
              ],
              stamps: [{text: 'DECLASSIFIED', t: A('files2017', 0.3), at: [0.5, 0.84], rot: -8, size: 0.85}],
            },
          },
          {id: 'rocketR', w: 1.45, src: 'b9-05', focus: [0.62, 0.45], cue: A('july21'), duo: A('july21', -0.3), visits: [{t: A('testFired', -0.2), z: 1.4, at: [0.72, 0.4], move: 1.2}]},
        ],
      },
      {
        cells: [
          {id: 'harelMap', w: 1.4, src: 'b9-15', focus: [0.55, 0.45], cue: A('movedEverything'), fx: [{kind: 'glow', at: [0.5, 0.18], r: 0.06, strength: 0.6}], visits: [{t: A('cairo', -0.4), z: 1.4, at: [0.42, 0.4], move: 1.2}]},
          {id: 'shakeR', w: 1.15, src: 'b9-08', focus: [0.6, 0.45], cue: A('sameWar'), duo: A('sameWar', -0.3)},
        ],
      },
      {
        cells: [
          {id: 'drawer', w: 1.3, src: 'b9-16', focus: [0.55, 0.45], cue: A('backOfFile', -0.4)},
          {id: 'officeR', w: 1.1, src: 'b3-08', focus: [0.5, 0.42], cue: A('harelGone'), duo: A('harelGone', 0.3)},
          {id: 'ghostR', w: 1.0, src: 'b8-04', focus: [0.5, 0.45], cue: A('nextChief'), duo: A('cold', -0.2)},
        ],
      },
    ],
    boxes: [
      {panel: 'rocketR', corner: 'tl', text: '21 July 1962.', t: A('july21', 0.1)},
      {panel: 'harelMap', corner: 'tl', text: 'Cairo.', t: A('cairo', 0.1)},
      {panel: 'ghostR', corner: 'bl', text: 'The hunt went cold.', t: A('cold', -0.3), width: 560},
    ],
  },
  {
    tab: TAB6,
    rows: [
      {
        cells: [
          {
            id: 'beginN',
            w: 1.1,
            cue: A('y1977'),
            node: {
              k: 'doc',
              style: 'file',
              head: "PRIME MINISTER'S OFFICE · 1977",
              title: 'MENGELE, JOSEF',
              t0: A('y1977', -0.3),
              lines: [{text: 'Order: find him.', t: A('begin', 0.3)}],
              stamps: [
                {text: 'REOPENED', t: A('reopened', 0.05), at: [0.48, 0.65], rot: -10, color: '#1d3c78'},
                {text: 'TOO LATE', t: A('tooLate', 0.35), at: [0.52, 0.84], rot: 6, size: 1.15},
              ],
            },
          },
          {id: 'beach', w: 1.5, src: 'b9-17', focus: [0.4, 0.5], cue: A('feb1979'), visits: [{t: A('stroke', -0.3), z: 1.4, at: [0.35, 0.5], move: 1.6}]},
        ],
      },
      {
        cells: [
          {id: 'sea', w: 1.35, src: 'b9-18', focus: [0.55, 0.6], cue: A('drowns', -0.2)},
          {id: 'graveN', w: 1.25, cue: A('falseName', -0.3), node: {k: 'grave', name: 'WOLFGANG GERHARD', sub: '1925 – 1979', t: A('falseName', 0.1)}},
        ],
      },
      {h: 1.1, cells: [{id: 'lookR', src: 'b3-12', focus: [0.7, 0.4], zoom: 1.08, cue: A('neverCaught', -0.2), cueAt: [0.15, 0.6], breakout: {at: A('freeMan', 0.05), push: 0.14}, visits: [{t: A('questioned', -0.2), z: 1.05, at: [0.72, 0.4], move: 1.4}]}]},
    ],
    boxes: [
      {panel: 'beach', corner: 'tl', text: 'Bertioga, Brazil. 7 February 1979.', t: A('feb1979', 0.15), width: 900},
      {panel: 'lookR', corner: 'bl', text: 'Never caught. Never tried. Never questioned.', t: A('neverCaught', 0.1), width: 1200},
    ],
  },
  {
    tab: TAB6,
    rows: [
      {h: 1.15, cells: [{id: 'graveP', src: 'b9-19', focus: [0.55, 0.5], cue: A('y1985'), cueAt: [0.15, 0.5], visits: [{t: A('forensic', -0.3), z: 1.15, at: [0.6, 0.45], move: 1.8}]}]},
      {
        cells: [
          {
            id: 'dnaN',
            w: 1.2,
            cue: A('y1992', -0.2),
            node: {
              k: 'doc',
              style: 'file',
              head: 'FORENSIC REPORT · 1992',
              title: 'DNA',
              t0: A('y1992', -0.4),
              lines: [
                {text: 'Remains of "Wolfgang Gerhard"', t: A('y1992', 0.4)},
                {text: 'JOSEF MENGELE', t: A('dna', 0.5), big: true},
              ],
              stamps: [{text: 'CONFIRMED', t: A('dna', 1.3), at: [0.5, 0.75], rot: -8}],
            },
          },
          {id: 'harelOld', w: 1.4, src: 'b9-20', focus: [0.65, 0.4], cue: A('harelLast'), fx: [{kind: 'glow', at: [0.3, 0.28], r: 0.07, strength: 0.6}], visits: [{t: A('refused', -0.2), z: 1.35, at: [0.72, 0.4], move: 1.6}]},
        ],
      },
    ],
    boxes: [{panel: 'graveP', corner: 'tl', text: 'Embu, Brazil. 1985.', t: A('y1985', 0.15)}],
  },
]);

// =====================================================================================================
// FINAL WALL · DIED FREE, the litany, subscribe
// =====================================================================================================

const W_G: WallSeg = {
  kind: 'wall',
  name: 'wallG',
  start: A('card6', -0.5),
  end: A('file5', -0.12),
  keys: [
    {t: A('card6', -0.5), to: {cx: 2400, cy: 1200, s: 0.62}, move: 0},
    {t: A('card6', -0.35), to: 6, move: 0.8, zoom: 0.92},
    {t: A('yourWall', -0.2), to: 'all', move: 1.3, zoom: 1.04},
    {t: A('lCaptured', -0.15), to: 1, move: 0.4, zoom: 0.85},
    {t: A('lKilled', -0.15), to: 2, move: 0.38, zoom: 0.85},
    {t: A('lNever', -0.15), to: 3, move: 0.38, zoom: 0.85},
    {t: A('lSurvived', -0.15), to: 4, move: 0.38, zoom: 0.85},
    {t: A('lRecruited', -0.15), to: 5, move: 0.38, zoom: 0.85},
    {t: A('lDied', -0.15), to: 6, move: 0.38, zoom: 0.85},
    {t: A('oneManBus', -0.3), to: 1, on: 'photo', move: 1.2, zoom: 0.7},
    {t: A('oneManRoad', -0.3), to: 6, move: 1.3, zoom: 0.92},
    {t: A('everyFile', -0.2), to: 'all', move: 3.0, zoom: 0.94},
    {t: A('subscribe2', -0.5), to: {cx: 1600, cy: 900, s: 0.45}, move: 2.2},
  ],
  colour: [{n: 1, t: A('blindMan', -0.4)}],
};

// =====================================================================================================
// TEASER · FILE 005
// =====================================================================================================

const S_T = board('teaser', A('file5', -0.12), EP04_SEC, [
  {
    tab: 'FILE 005',
    rows: [{cells: [{id: 'jet', src: 'b9-21', focus: [0.5, 0.42], cue: A('file5'), visits: [{t: A('hostages', -0.3), z: 1.3, at: [0.5, 0.38], move: 1.6}, {t: A('clock', -0.4), z: 1.0, move: 1.0}]}]}],
    extra: 'teaser',
  },
]);
S_T.pages[0].panels[0] = {...S_T.pages[0].panels[0], x: 90, y: 640, w: 3420, h: 2178};
S_T.keys.push({t: A('running', 0.6), page: 0, to: 'page', move: 2.2});

// =====================================================================================================
// the running order
// =====================================================================================================

export const WALL_STAMPS = [
  {n: 1, text: 'CAPTURED', t: A('captured1', 0.02)},
  {n: 2, text: 'KILLED', t: A('killed1', 0.02)},
  {n: 3, text: 'NEVER FOUND', t: A('neverFound2', 0.02)},
  {n: 4, text: 'SURVIVED', t: A('survived4', 0.02)},
  {n: 5, text: 'RECRUITED', t: A('recruited', 0.02)},
  {n: 6, text: 'DIED FREE', t: A('diedFree6', 0.02)},
];
export const WALL_A = W_A;
export const SEGS: Seg[] = [S_COLD, W_A, S_E, W_B, S_C, W_C, S_M, W_D, S_B, W_E, S_K, W_F, S_G, W_G, S_T];
export const COVER_T = COVER_START;
export const TEASER_T = A('file5', -0.12);

/** white flashes over everything (the parcel bomb, the hit on "They hired him") */
export const FLASHES = [
  {t: A('explodes'), k: 1, len: 0.7},
  {t: A('hiredHim', -0.05), k: 0.55, len: 0.45},
];

// =====================================================================================================
// sound: hand-placed cues, room tone, music beds (scripts/kothon-ep04-mix.py)
// =====================================================================================================

// wall visits: lamp, pins, string, whips, stamps, dives
{
  const lamp = A('wall', 0.05);
  sfx(`${K}/switch-1.mp3`, lamp - 0.04, -1, 0.6);
  sfx(`${G}/whoosh-cine-1.mp3`, A('wall', -0.1), -19, 2.2, 0, 0.2, 0.6);
  for (let i = 0; i < 6; i++) sfx(`${G}/chincheta-corcho.mp3`, A('pinned', 0.02 + i * 0.13), 2 - (i % 2), 0.5);
  sfx(`${G}/hilo-tenso.mp3`, A('men', 0.1), -12, 1.6, 0, 0.05, 0.4);
  ['captured0', 'killed0', 'found0', 'twice0', 'hired0'].forEach((k, i) => sfx(`${G}/whoosh-corte-1.mp3`, A(k, -0.24), -12 - (i % 2), 0.9));
  sfx(`${G}/whoosh-corte-1.mp3`, A('walk0', -0.36), -11, 0.9);
  sfx(`${G}/sub-drop.mp3`, A('walk0', -0.05), -18, 2.2, 0, 0.01, 0.8);
  sfx(`${G}/sd-marcador-trazo.mp3`, A('walk0', 0.05), -3, 1.4);
  sfx(`${G}/whoosh-cine-2.mp3`, A('start', -0.15), -18, 1.2);
}
for (const s of WALL_STAMPS) {
  sfx(`${G}/sello-goma.mp3`, s.t - 0.05, -2, 1.0);
  sfx(`${G}/impacto-bajo-1.mp3`, s.t - 0.02, -11, 1.8, 0, 0.005, 0.8);
}
// dives into a photo: reverse swell, old flash; then the hard cut into the pages
for (const w of [W_A, W_B, W_C, W_D, W_E, W_F]) {
  const dive = w.keys[w.keys.length - 1];
  sfx(`${G}/reverse-swell-${w === W_A ? 1 : 2}.mp3`, w.end - 2.4, -13, 2.4, 0, 0.3, 0.02);
  sfx(`${G}/flash-camara-antigua.mp3`, dive.t + 0.5, -15, 0.8);
  sfx(`${G}/impacto-cine-1.mp3`, w.end - 0.02, -11, 2.4, 0, 0.005, 1.2);
}
// leaving the pages for the wall: a whip
for (const w of [W_A, W_B, W_C, W_D, W_E, W_F, W_G]) sfx(`${G}/whoosh-cine-${w === W_A ? 3 : 1}.mp3`, w.start - 0.35, -14, 1.4, 0, 0.05, 0.4);
// the litany: one whip per word
['lCaptured', 'lKilled', 'lNever', 'lSurvived', 'lRecruited', 'lDied'].forEach((k, i) => sfx(`${G}/whoosh-corte-${1 + (i % 2)}.mp3`, A(k, -0.2), -14, 0.8));
sfx(`${G}/sub-drop.mp3`, A('everyFile', -0.2), -16, 2.4);

// the cold open
sfx(`${G}/pasos-grava.mp3`, A('few'), -16, 4.5, 0, 0.6, 1.2);
sfx(`${G}/latido-profundo.mp3`, A('manInCar', -0.2), -12, 3.0, 0, 0.3, 0.8);
sfx(`${G}/impacto-bajo-1.mp3`, A('stop', -0.02), -8, 2.0);
sfx(`${G}/sub-drop.mp3`, A('stop', -0.05), -16, 2.0);
sfx(`${G}/pasos-grava.mp3`, A('mustache'), -15, 2.7, 0.3, 0.4, 1.0);
sfx(`${G}/reverse-swell-1.mp3`, A('trial', -1.8), -13, 1.8, 0, 0.3, 0.02);
sfx(`${G}/impacto-cine-2.mp3`, COVER_START + 0.95, -3, 2.5, 0, 0.005, 1.0);
sfx(`${G}/sello-goma.mp3`, COVER_START + 2.1, -2, 1.0);
sfx(`${G}/impacto-bajo-1.mp3`, COVER_START + 2.12, -10, 1.6);

// Eichmann
sfx(`${K}/bus-pass-by-01.mp3`, A('bus', -0.3), -10, 5.0, 0, 0.5, 1.5);
sfx(`${G}/sd-dron-oscuro.mp3`, A('trains', -0.3), -18, 8.0, 0, 1.0, 2.0);
sfx(`${K}/typewriter-1.mp3`, A('ranOffice', 0.6), -20, 2.5, 0, 0.2, 0.6);
sfx(`${G}/pluma.mp3`, A('wrote', 0.2), -10, 2.2, 0, 0.1, 0.5);
sfx(`${K}/door-2-open.mp3`, A('sentSomeone', 0.4), -10, 1.6);
sfx(`${G}/archivador-cajon.mp3`, A('shelved', 0.1), -8, 1.4);
sfx(`${K}/bus-pass-by-01.mp3`, A('march21', -0.4), -14, 4.0, 0, 0.4, 1.2);
sfx(`${G}/film-calle-noche.mp3`, A('nowHere', -0.4), -14, 10, 0, 1.0, 1.5);
sfx(`${K}/clock-ticking-2.mp3`, A('s740', -0.5), 14, 16, 0, 0.5, 1.5);
sfx(`${K}/bus-pass-by-01.mp3`, A('busComes', -0.8), -9, 4.5, 0, 0.4, 1.2);
sfx(`${K}/bus-door-open-01.mp3`, A('busComes', 0.5), -8, 2.0);
sfx(`${K}/bus-pass-by-01.mp3`, A('another', -0.8), -12, 3.5, 1, 0.4, 1.2);
sfx(`${G}/latidos.mp3`, A('nobodySays', -0.2), -14, 4.8, 0, 0.8, 1.0);
sfx(`${K}/bus-door-open-01.mp3`, A('stepsDown', -0.6), -8, 2.0);
sfx(`${K}/footsteps-1.mp3`, A('stepsDown', 0.6), -12, 4.5, 0, 0.3, 0.8);
sfx(`${G}/sv-respiracion.mp3`, A('spanish', -0.2), -18, 3.5, 0, 0.4, 0.8);
sfx(`${G}/film-pasos-rapidos.mp3`, A('grab', -0.3), -8, 1.6);
sfx(`${G}/sv-golpe-seco.mp3`, A('ditch', 0.3), -2, 1.0);
sfx(`${G}/film-frotar-tela.mp3`, A('blanket', -0.1), -8, 1.4);
sfx(`${K}/door-1-close.mp3`, A('blanket', 0.9), -8, 1.2);
sfx(`${G}/sv-subboom.mp3`, A('moving', -0.2), -16, 2.5);
sfx(`${K}/airplane-take-off-01.mp3`, A('plane', -0.5), -14, 6, 0, 0.8, 2.0);
sfx(`${K}/airplane-landing-01.mp3`, A('lands', -0.6), -12, 3.5, 2, 0.6, 1.2);
sfx(`${G}/bed-multitud.mp3`, A('jerusalem', -0.3), -22, 6.0, 0, 0.8, 1.5);
sfx(`${G}/golpe-veredicto.mp3`, A('hanged', -0.05), -10, 2.0);
sfx(`${K}/page-flip-01a.mp3`, A('sketched', 0.3), -8, 1.2);

// Cukurs
sfx(`${K}/paper-rustle-2.mp3`, A('lettersC', -0.2), -8, 1.4);
sfx(`${G}/multitud-celebra.mp3`, A('cukurs', -0.1), -22, 3.2, 0, 0.4, 1.2);
sfx(`${K}/propeller-plane-fly-by-01.mp3`, A('africa', -0.6), -12, 4.0, 0, 0.5, 1.2);
sfx(`${G}/ciudad-arde.mp3`, A('warC', -0.2), -18, 10, 0, 1.0, 2.0);
sfx(`${K}/glass-clink-1.mp3`, A('money', 0.3), -12, 1.2);
sfx(`${K}/typewriter-1.mp3`, A('writingLetters', 0.2), -16, 3.0, 0, 0.2, 0.6);
sfx(`${G}/bed-mar-olas.mp3`, A('feb1965', -0.3), -22, 9, 0, 1.0, 1.5);
sfx(`${K}/door-2-open.mp3`, A('door', -0.2), -6, 1.6);
sfx(`${G}/zumbido-shock.mp3`, A('inside', -0.1), -16, 2.5, 0, 0.2, 1.0);
sfx(`${K}/door-1-close.mp3`, A('notWalkOut', -0.1), -2, 1.4);
sfx(`${G}/cerrojo.mp3`, A('trunk', 0.2), -6, 1.2);
sfx(`${G}/tapa-oro-pesada.mp3`, A('bodyC', -0.1), -12, 1.8);

// Müller
sfx(`${G}/bed-batalla-lejana.mp3`, A('lastDays', -0.3), -18, 7, 0, 0.8, 1.5);
sfx(`${G}/puerta-pesada.mp3`, A('gone', -0.1), -10, 1.8);
sfx(`${K}/restaurant-1.mp3`, A('cafe', -0.3), -10, 4.5, 0, 0.5, 1.2);
sfx(`${K}/rain-07.mp3`, A('sixties', -0.3), -6, 9, 0, 1.0, 1.5);
sfx(`${G}/film-pasos-rapidos.mp3`, A('arrested', -0.2), -10, 1.6);
sfx(`${G}/golpe-veredicto.mp3`, A('sentenced', -0.05), -10, 2.0);
sfx(`${G}/archivador-cajon.mp3`, A('archive', -0.1), -8, 1.4);
sfx(`${K}/paper-rustle-2.mp3`, A('aug1945', -0.3), -8, 1.4);
sfx(`${G}/viento-frio.mp3`, A('massGrave', -0.3), -18, 5, 0, 0.8, 1.5);

// Brunner
sfx(`${G}/bed-desierto-viento.mp3`, A('fifties', -0.4), -20, 9, 0, 1.0, 1.5);
sfx(`${G}/llamar-puerta.mp3`, A('parcel', 0.1), -6, 1.4);
sfx(`${G}/film-cremallera.mp3`, A('explodes', -0.6), -14, 0.6);
sfx(`${G}/impacto-cine-3.mp3`, A('explodes', -0.02), -2, 2.6, 0, 0.005, 1.4);
sfx(`${G}/sv-subboom.mp3`, A('explodes', -0.02), -6, 2.4);
sfx(`${G}/sv-pitido.mp3`, A('explodes', 0.2), -24, 2.4, 0, 0.1, 1.2);
sfx(`${G}/llamar-puerta.mp3`, A('y1980', 0.2), -10, 1.4);
sfx(`${K}/camera-shutter-click-01.mp3`, A('interviews', 0.1), -10, 0.6);
sfx(`${K}/camera-shutter-click-01.mp3`, A('interviews', 0.6), -12, 0.6);

// Skorzeny
sfx(`${G}/viento-fuerte.mp3`, A('y1943', -0.3), -14, 5, 0, 0.4, 1.4);
sfx(`${K}/propeller-plane-take-off-01.mp3`, A('mussolini', -0.6), -12, 3.5, 2, 0.4, 1.2);
sfx(`${G}/golpe-veredicto.mp3`, A('acquitted', -0.05), -12, 2.0);
sfx(`${K}/people-in-lounge-1.mp3`, A('madrid', -0.3), -2, 5, 0, 0.6, 1.2);
sfx(`${G}/fuego-aviva.mp3`, A('rockets', -0.3), -10, 3.5, 0, 0.2, 1.2);
sfx(`${G}/sub-drop.mp3`, A('rockets', -0.1), -14, 2.4);
sfx(`${K}/people-in-lounge-1.mp3`, A('instead', -0.3), 0, 8, 10, 0.6, 1.2);
sfx(`${K}/glass-clink-1.mp3`, A('offer', 0.2), -10, 1.2);
sfx(`${G}/impacto-cine-1.mp3`, A('hiredHim', -0.04), -6, 2.6, 0, 0.005, 1.2);
sfx(`${K}/rain-07.mp3`, A('krug', -0.3), -8, 6, 4, 0.8, 1.5);
sfx(`${K}/door-1-close.mp3`, A('eitherWay', 0.2), -12, 1.2);
sfx(`${K}/clock-ticking-2.mp3`, A('died1975', -0.2), 10, 5, 0, 0.5, 1.5);

// Mengele
sfx(`${G}/sd-dron-oscuro.mp3`, A('mengele', -0.3), -16, 11, 0, 1.0, 2.0);
sfx(`${K}/street-traffic-1.mp3`, A('paris', -0.3), -14, 5, 0, 0.6, 1.2);
sfx(`${G}/fuego-aviva.mp3`, A('testFired', -0.2), -12, 3.0, 0, 0.2, 1.2);
sfx(`${G}/archivador-cajon.mp3`, A('backOfFile', -0.2), -6, 1.4);
sfx(`${G}/bed-mar-olas.mp3`, A('feb1979', -0.4), -12, 13, 0, 1.0, 2.0);
sfx(`${G}/ola-rompiendo.mp3`, A('stroke', -0.1), -12, 3.5);
sfx(`${G}/pasos-grava.mp3`, A('y1985', -0.2), -18, 3.0, 0, 0.4, 1.0);
sfx(`${K}/camera-shutter-click-01.mp3`, A('graveOpened', 0.2), -10, 0.6);
sfx(`${K}/camera-shutter-click-01.mp3`, A('graveOpened', 0.8), -12, 0.6);
sfx(`${K}/clock-ticking-2.mp3`, A('harelLast', -0.3), 10, 5, 0, 0.5, 1.2);

// teaser + end card
sfx(`${K}/airplane-fly-over-01.mp3`, A('file5', -0.3), -12, 5, 0, 0.4, 1.4);
sfx(`${K}/clock-ticking-2.mp3`, A('clock', -0.6), 20, 7.5, 0, 0.2, 1.2);
sfx(`${G}/impacto-cine-2.mp3`, A('running', 0.7), -4, 2.5, 0, 0.005, 1.4);
sfx(`${G}/sello-goma.mp3`, A('running', 2.0), -2, 1.0);

SFX_EVENTS.sort((a, b) => a.t - b.t);
export const SFX = SFX_EVENTS;

/** music beds (video seconds): file, in, out, offset into the file, gain to about -27 LUFS before ducking */
export type Bed = {f: string; a: number; b: number; ss: number; db: number; fi: number; fo: number};
const M = 'public/kothon/audio/music';
const bed = (f: string, a: number, b: number, ss: number, db: number, fi = 1.2, fo = 1.5): Bed => ({f: `${M}/${f}.mp3`, a, b, ss, db, fi, fo});
export const BEDS: Bed[] = [
  bed('lightless-dawn', 0, A('trial', 1.6), 0, -2.5, 0.8, 1.2),
  bed('spy-glass', COVER_START + 0.8, A('understand', -0.25), 0, -10.5, 0.05, 0.6),
  bed('dark-walk', A('wall', 0), A('bus', -0.12), 0, -10.5, 0.25, 0.15),
  bed('mystery-sax', A('bus', -0.12), A('poland', -0.5), 8, -15.5, 0.4, 1.5),
  bed('heartbreaking', A('poland', -0.8), A('tip', -0.4), 0, 4, 1.5, 1.5),
  bed('mystery-sax', A('tip', -0.6), A('aharoni', -0.3), 60, -15.5, 1.2, 1.2),
  bed('spy-glass', A('aharoni', -0.5), A('nowHere', -0.3), 30, -10.5, 1.0, 1.2),
  bed('deadly-roulette', A('nowHere', -0.5), A('stepsBack', -0.1), 0, -6, 1.2, 0.3),
  bed('crypto', A('stepsBack', -0.2), A('nineDays', -0.3), 20, -9, 0.1, 1.2),
  bed('night-on-the-docks-trumpet', A('nineDays', -0.5), A('asForYou', -0.3), 0, -2, 1.2, 1.5),
  bed('echoes-of-time-v2', A('asForYou', -0.6), A('onWall', -0.45), 0, -11, 1.5, 0.4),
  bed('covert-affair', A('onWall', -0.45), A('nextOne', -0.08), 14, -11.5, 0.4, 0.3),
  bed('night-on-the-docks-sax', A('nextOne', -0.1), A('warC', -0.3), 0, -3, 0.4, 1.2),
  bed('dark-times', A('warC', -0.5), A('meets', -0.3), 0, -4.5, 1.2, 1.5),
  bed('covert-affair', A('meets', -0.5), A('feb1965', -0.3), 60, -12, 1.5, 1.5),
  bed('deadly-roulette', A('feb1965', -0.5), A('card2', -0.5), 40, -6.5, 1.5, 0.5),
  bed('dark-walk', A('card2', -0.5), A('muller', -0.1), 20, -11, 0.3, 0.2),
  bed('lightless-dawn', A('muller', -0.2), A('decades', -0.3), 60, -2.5, 0.6, 1.5),
  bed('sad-trio', A('decades', -0.6), A('card3', -0.5), 0, 9, 1.5, 0.6),
  bed('dark-walk', A('card3', -0.5), A('mailTwice', -0.1), 40, -11, 0.3, 0.2),
  bed('crypto', A('mailTwice', -0.2), A('whoSent', -0.3), 70, -9.5, 0.5, 1.5),
  bed('spy-glass', A('whoSent', -0.5), A('card4', -0.5), 90, -10.5, 1.2, 0.6),
  bed('dark-walk', A('card4', -0.5), A('face', -0.1), 55, -11, 0.3, 0.2),
  bed('covert-affair', A('face', -0.2), A('y1962', -0.3), 100, -12, 0.3, 1.5),
  bed('deadly-roulette', A('y1962', -0.5), A('sameAccount', -0.3), 80, -6.5, 1.5, 1.2),
  bed('mystery-sax', A('sameAccount', -0.5), A('card5', -0.5), 120, -15.5, 1.2, 0.6),
  bed('dark-walk', A('card5', -0.5), A('mengele', -0.1), 10, -11, 0.3, 0.2),
  bed('heartbreaking', A('mengele', -0.2), A('files2017', -0.5), 30, 4, 0.8, 1.5),
  bed('lightless-dawn', A('files2017', -0.8), A('feb1979', -0.4), 150, -2.5, 1.5, 1.5),
  bed('sad-trio', A('feb1979', -0.8), A('card6', -0.5), 60, 9, 1.5, 0.6),
  bed('echoes-of-time-v2', A('card6', -0.5), A('file5', -0.12), 120, -11, 0.6, 0.3),
  bed('crypto', A('file5', -0.15), EP04_SEC, 0, -9.5, 0.05, 2.5),
];

/** room tone under the pages: low, continuous, cross-faded */
export const ROOM: Bed[] = [
  {f: `${G}/bed-noche-viento.mp3`, a: 0, b: A('trial', 1.6), ss: 0, db: -22, fi: 0.6, fo: 1.2},
  {f: `${K}/clock-ticking-2.mp3`, a: A('understand', -0.25), b: A('bus', -0.12), ss: 0, db: 12, fi: 0.3, fo: 0.1},
  {f: `${K}/street-traffic-1.mp3`, a: A('bus', -0.12), b: A('poland', -0.4), ss: 0, db: -8, fi: 0.4, fo: 1.2},
  {f: `${G}/bed-noche-viento.mp3`, a: A('nowHere', -0.4), b: A('nightOver', -0.3), ss: 20, db: -20, fi: 1.0, fo: 1.2},
  {f: `${K}/clock-ticking-2.mp3`, a: A('onWall', -0.45), b: A('nextOne', -0.08), ss: 2, db: 9, fi: 0.3, fo: 1.0},
  {f: `${K}/clock-ticking-2.mp3`, a: A('card2', -0.5), b: A('muller', -0.1), ss: 5, db: 9, fi: 0.3, fo: 0.3},
  {f: `${K}/clock-ticking-2.mp3`, a: A('card3', -0.5), b: A('mailTwice', -0.1), ss: 9, db: 9, fi: 0.3, fo: 0.3},
  {f: `${K}/clock-ticking-2.mp3`, a: A('card4', -0.5), b: A('face', -0.1), ss: 13, db: 9, fi: 0.3, fo: 0.3},
  {f: `${K}/clock-ticking-2.mp3`, a: A('card5', -0.5), b: A('mengele', -0.1), ss: 17, db: 9, fi: 0.3, fo: 0.3},
  {f: `${K}/clock-ticking-2.mp3`, a: A('card6', -0.5), b: A('file5', -0.12), ss: 21, db: 9, fi: 0.3, fo: 0.6},
];

export const CHECK = {N, V};
