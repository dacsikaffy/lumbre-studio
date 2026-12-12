/**
 * «Así murieron los 12 apóstoles» · the whole episode as data: comic pages per chapter (layout, Flow stills, code panels,
 * cards with their BIBLIA / TRADICIÓN stamps, narration boxes, bubbles), camera visits tied to narration words, the
 * chapter covers, and the sound cues. Video time everywhere (anchors.ts `A`). No React: the mix script bundles this file
 * and reads SFX / BEDS / ROOM from it. Built on the Kothon FILE 004 board rules:
 * a panel's `cue` is the word the camera lands on (it leaves LEAD s before); its ink wipes in just before; `visits`
 * reframe inside a panel on later words. Pages turn 0.6 s before their first cue and pull back to the page before turning.
 */
import type {Bubble, Card, CamKey, Fx, NarrBox, SfxText} from './board/ComicBoard';
import type {NodeSpec} from './nodes';
import {A, APO_SEC, B} from './anchors';
import {panelAt} from './geo';

export {APO_SEC};
const IMG_AR = 2752 / 1536;
/** '2-01' → b2/2-01.jpg; 'p01-pedro', 'ta-mesa', 'j2-…' → cast/ */
export const img = (id: string) => (id.includes('/') ? id : /^\d-\d\d$/.test(id) ? `longform/apostoles/b${id[0]}/${id}.jpg` : `longform/apostoles/cast/${id}.jpg`);

/** stamp colours: the Bible in indigo, tradition in terracotta, legend in olive */
export const BIB = '#2b3a78';
export const TRA = '#9a3220';
export const LEY = '#5d6330';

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
  cueAt?: [number, number];
  visits?: Visit[];
  duo?: number;
  breakout?: {at: number; push?: number};
  fx?: Fx[];
};
type Stack = {stack: (PSpec & {h?: number})[]; w?: number};
type Row = {h?: number; cells: (PSpec | Stack)[]};
export type CoverSpec = {
  at: number;
  /** roman numeral, or '' for the title cover */
  no: string;
  title: string;
  sub: string;
  src?: string;
  node?: NodeSpec;
  focus?: [number, number];
  /** title side: the figure sits on the other side */
  side?: 'l' | 'r';
  /** extra zoom of the cover image (move a centred portrait aside with `focus`) */
  zoom?: number;
  /** title box top (page px) and width for the font fit; defaults by cover kind */
  titleTop?: number;
  boxW?: number;
  stamp?: {text: string; t: number; color: string};
};
export type PageSpec = {tab: string; rows: Row[]; bubbles?: Bubble[]; boxes?: NarrBox[]; sfx?: SfxText[]; cards?: Card[]; extra?: string; cover?: CoverSpec};

export type BuiltPanel = Omit<PSpec, 'w' | 'visits' | 'cue' | 'cueAt'> & {x: number; y: number; w: number; h: number; ink?: number; src: string};
export type BuiltPage = {w: number; h: number; tab: string; panels: BuiltPanel[]; bubbles: Bubble[]; boxes: NarrBox[]; sfx: SfxText[]; cards: Card[]; extra?: string; cover?: CoverSpec; start: number};
export type BoardSeg = {kind: 'board'; name: string; start: number; end: number; pages: BuiltPage[]; keys: CamKey[]};
export type Seg = BoardSeg;

// ---------- layout ----------

export const PW = 3600;
export const PH = 2908;
const MARGIN = 90;
const GUT = 44;
const LEAD = 0.4;
/** the cover's picture panel, under the masthead */
export const COVER_PANEL = {x: 90, y: 640, w: 3420, h: 2178};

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
/** a card's photo: the face at (fx, fy) of a still or portrait */
const face = (id: string, fx = 0.5, fy = 0.3, z = 2.6) => ({src: img(id), c: crop(fx, fy, z, 508, 400), z});

// ---------- sound events ----------

export type SfxEv = {f: string; t: number; db: number; d?: number; ss?: number; fi?: number; fo?: number};
const SFX_EVENTS: SfxEv[] = [];
const G = 'public/audio/sfx/gen';
const K = 'public/kothon/audio/sfx';
const sfx = (f: string, t: number, db: number, d?: number, ss = 0, fi = 0.01, fo = 0.08) => SFX_EVENTS.push({f, t, db, d, ss, fi, fo});

// ---------- the board builder ----------

const board = (name: string, start: number, end: number, specs: PageSpec[]): BoardSeg => {
  const pages: BuiltPage[] = [];
  const keys: CamKey[] = [];
  specs.forEach((spec, pi) => {
    type KK = CamKey & {cue?: number};
    const visits: KK[] = [];
    let laid: (PSpec & {x: number; y: number; w: number; h: number})[];
    if (spec.cover) {
      const c = spec.cover;
      laid = [{id: 'cover', src: c.src, node: c.node, focus: c.focus, zoom: c.zoom, ...COVER_PANEL}];
      visits.push({t: c.at, page: pi, to: 'page', move: 0.6});
    } else {
      laid = layout(spec.rows);
      for (const p of laid) {
        const strip = p.w / p.h > 2.2 ? Math.min(2.4, ((1080 / (p.h + 140)) / (1920 / (p.w + 140))) * 0.97) : 0;
        if (p.cue !== undefined) visits.push({t: p.cue - LEAD, page: pi, to: p.id, cue: p.cue, ...(strip ? {z: strip, at: p.cueAt ?? p.focus ?? [0.5, 0.5]} : {})});
        for (const v of p.visits ?? []) visits.push({t: v.t, page: pi, to: p.id, z: strip ? strip * (v.z ?? 1) : v.z, at: v.at ?? (strip ? p.cueAt ?? p.focus : undefined), move: v.move ?? 1.1});
      }
    }
    visits.sort((a, b) => a.t - b.t);
    if (!visits.length) throw new Error(`apostoles ${name} page ${pi}: no cues`);
    let pageStart: number;
    if (pi === 0) {
      visits[0] = {...visits[0], t: start, move: 0};
      pageStart = start;
    } else {
      pageStart = spec.cover ? spec.cover.at : visits[0].t - 0.6;
      if (spec.cover) visits[0] = {...visits[0], t: pageStart};
      const prev = keys.filter((k) => k.page === pi - 1);
      const last = prev[prev.length - 1];
      const pull = Math.max(last.t + 0.9, pageStart - 0.85);
      if (pull > pageStart - 0.35) console.warn(`apostoles ${name}: page ${pi} turns ${(pageStart - last.t).toFixed(2)} s after its last visit`);
      keys.push({t: Math.min(pull, pageStart - 0.3), page: pi - 1, to: 'page', move: Math.max(0.3, Math.min(0.8, pageStart - pull - 0.02))});
      keys.push({t: pageStart, page: pi, to: 'page'});
      sfx(`${K}/page-flip-01a.mp3`, pageStart + 0.02, -3, 1.3);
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
      const first = (pi === 0 && p.id === visits[0].to) || spec.cover;
      return {...rest, src: p.src ? img(p.src) : '', ink: first ? undefined : fc !== undefined ? fc - 0.55 : pageStart + 0.3};
    });
    pages.push({w: PW, h: PH, tab: spec.tab, panels, bubbles: spec.bubbles ?? [], boxes: spec.boxes ?? [], sfx: spec.sfx ?? [], cards: spec.cards ?? [], extra: spec.extra ?? (spec.cover ? 'cover' : undefined), cover: spec.cover, start: pageStart});
  });
  const lastPage = specs.length - 1;
  const lk = keys.filter((k) => k.page === lastPage);
  if (!specs[lastPage].cover) keys.push({t: Math.max(lk[lk.length - 1].t + 0.9, end - 1.05), page: lastPage, to: 'page', move: 0.9});
  // auto sound: cards, boxes, stamps, breakouts, document lines, map routes
  for (const pg of pages) {
    for (const c of pg.cards) {
      sfx(`${G}/papel-${1 + (Math.round(c.t * 10) % 3)}.mp3`, c.t, -7, 1.2);
      sfx(`${G}/pluma.mp3`, c.t + 0.4, -14, 1.4, 0, 0.02, 0.3);
      if (c.stamp) {
        sfx(`${G}/sello-goma.mp3`, c.stamp.at - 0.04, -4, 1.0);
        sfx(`${G}/impacto-bajo-1.mp3`, c.stamp.at - 0.02, -15, 1.6);
      }
    }
    for (const b of pg.boxes) sfx(`${G}/pluma.mp3`, b.t, -18, Math.min(1.5, b.text.length / 30 + 0.3), 0, 0.02, 0.25);
    for (const b of pg.bubbles) sfx(`${G}/pop-${1 + (Math.round(b.t * 10) % 3)}.mp3`, b.t - 0.02, -20, 0.5);
    for (const p of pg.panels) {
      if (p.breakout) {
        sfx(`${G}/whoosh-cine-2.mp3`, p.breakout.at - 0.25, -13, 1.2);
        sfx(`${G}/impacto-cine-3.mp3`, p.breakout.at - 0.02, -14, 2.0, 0, 0.005, 0.8);
      }
      const n = p.node;
      if (!n) continue;
      const stamps = n.k === 'doc' ? n.stamps ?? [] : (n.k === 'quote' || n.k === 'year' || n.k === 'word') && n.stamp ? [n.stamp] : [];
      for (const s of stamps) {
        sfx(`${G}/sello-goma.mp3`, s.t - 0.04, -3, 1.0);
        sfx(`${G}/impacto-bajo-1.mp3`, s.t - 0.02, -14, 1.6);
      }
      if (n.k === 'doc') for (const l of n.lines) sfx(`${G}/pluma.mp3`, l.t, -15, Math.min(1.4, l.text.length / 28 + 0.2), 0, 0.02, 0.2);
      if (n.k === 'doc') for (const l of n.lines) if (l.strike !== undefined) sfx(`${G}/sd-marcador-trazo.mp3`, l.strike, -9, 0.7);
      if (n.k === 'quote') sfx(`${G}/pergamino.mp3`, n.t - 0.5, -12, 1.5);
      if (n.k === 'year') sfx(`${G}/golpe-cine-2.mp3`, n.t - 0.02, -11, 2.0);
      if (n.k === 'word') sfx(`${G}/golpe-cine-1.mp3`, n.t - 0.02, -11, 2.0);
      if (n.k === 'greek') for (const r of n.refs) sfx(`${G}/el-shine-2.mp3`, r.t - 0.05, -14, 1.6);
      if (n.k === 'map') {
        sfx(`${G}/rollo-desenrolla.mp3`, n.origin.t - 0.3, -10, 1.6);
        for (const pin of n.pins) {
          if (pin.route !== false) sfx(`${G}/sd-marcador-trazo.mp3`, pin.t - 0.1, -12, 1.0);
          sfx(`${G}/sello-1.mp3`, pin.t + (pin.route === false ? 0 : 0.85), -16, 0.8);
        }
      }
      if (n.k === 'roster') {
        sfx(`${G}/papel-2.mp3`, n.t0, -10, 1.0);
        if (n.gold) {
          sfx(`${G}/el-shine-1.mp3`, n.gold.t - 0.05, -10, 2.0);
          sfx(`${G}/coro-pad.mp3`, n.gold.t - 0.1, -16, 3.0, 0, 0.3, 1.2);
        }
      }
      if (n.k === 'wall') {
        const chars = n.letters.split('');
        chars.forEach((ch, i) => ch !== ' ' && sfx(`${G}/sd-marcador-trazo.mp3`, n.t0 + i * 0.32, -10, 0.35, 0, 0.005, 0.1));
        sfx(`${G}/luz-revelacion.mp3`, n.tTrans - 0.3, -10, 3.0, 0, 0.1, 1.0);
      }
    }
  }
  return {kind: 'board', name, start, end, pages, keys};
};

// =====================================================================================================
// 0 · APERTURA · the courtyard fire
// =====================================================================================================

const TAB0 = 'LUMBRE';
const S_OPEN = board('open', 0, A('paraEntender', -0.15), [
  {
    tab: TAB0,
    rows: [
      {
        cells: [
          {id: 'patio', w: 1.55, src: '2-01', focus: [0.5, 0.55], cue: 0, fx: [{kind: 'embers', at: [0.66, 0.78], w: 0.05, n: 22, h: 0.4}, {kind: 'glow', at: [0.66, 0.8], r: 0.09, strength: 0.55}], visits: [{t: A('pescador', -0.3), z: 1.55, at: [0.24, 0.36], move: 1.6}]},
          {id: 'muchacha', w: 1, src: '2-02', focus: [0.45, 0.4], cue: A('muchacha'), fx: [{kind: 'glow', at: [0.04, 0.82], r: 0.12, strength: 0.6}], visits: [{t: A('muchacha', 1.0), z: 1.3, at: [0.42, 0.3], move: 1.4}]},
        ],
      },
      {
        cells: [
          {id: 'tutambien', w: 1, src: 'tb-pedro-fuego', focus: [0.52, 0.42], cue: A('tuTambien'), fx: [{kind: 'embers', at: [0.07, 0.98], w: 0.08, n: 14, h: 0.5}, {kind: 'glow', at: [0.05, 0.92], r: 0.1, strength: 0.5}]},
          {id: 'niego', w: 1.35, src: '2-03', focus: [0.6, 0.45], cue: A('mujer'), breakout: {at: A('mujer', 0.25), push: 0.1}, fx: [{kind: 'embers', at: [0.6, 0.84], w: 0.06, n: 20, h: 0.45}], visits: [{t: A('tresVeces', -0.25), z: 1.3, at: [0.75, 0.32], move: 0.8}]},
          {id: 'gallo', w: 0.9, src: '2-04', focus: [0.78, 0.35], cue: A('momento', -0.1)},
        ],
      },
    ],
    bubbles: [
      {panel: 'tutambien', at: [0.28, 0.17], tail: [0.18, 0.42], text: 'Tú también estabas con él.', t: A('tuTambien', 0.05), until: A('mujer', -0.5), width: 640},
      {panel: 'niego', at: [0.42, 0.15], tail: [0.74, 0.22], text: 'Mujer, no lo conozco.', t: A('mujer', 0.05), width: 640},
    ],
    boxes: [
      {panel: 'patio', corner: 'tl', text: 'Jerusalén. La noche del arresto.', t: A('noche', 0.6), width: 980},
      {panel: 'niego', corner: 'br', text: 'Tres veces.', t: A('tresVeces', 0.1), width: 520},
    ],
  },
  {
    tab: TAB0,
    rows: [
      {
        cells: [
          {id: 'llora', w: 1, src: '2-05', focus: [0.4, 0.4], cue: A('hombresSig', -0.2), fx: [{kind: 'motes', box: [0.42, 0, 0.3, 0.7], n: 26}]},
          {id: 'huyen', w: 1.55, src: '2-06', focus: [0.48, 0.5], cue: A('dejaronSolo', -0.3), fx: [{kind: 'glow', at: [0.62, 0.13], r: 0.06, strength: 0.7}, {kind: 'glow', at: [0.73, 0.17], r: 0.06, strength: 0.7}, {kind: 'embers', at: [0.68, 0.18], w: 0.12, n: 16, h: 0.2}], visits: [{t: A('todosHuyeron', -0.55), z: 1.4, at: [0.3, 0.6], move: 0.7}]},
        ],
      },
      {
        h: 1.05,
        cells: [
          {id: 'doce', w: 1.9, cue: A('treinta'), node: {k: 'roster', t0: A('treinta', -0.2), dim: {t: A('soloUno', -0.1), except: [3], stagger: 0.05}, gold: {i: 3, t: A('soloUno', 0.25)}, swap: {i: 3, src: img('j2-juan-anciano'), t: A('viejo', -0.1)}}, visits: [{t: A('viejo', -0.3), z: 1.5, at: [0.42, 0.3], move: 0.9}]},
          {id: 'caldero', w: 1, src: '4-11', focus: [0.6, 0.4], cue: A('intentaron'), fx: [{kind: 'steam', at: [0.74, 0.45]}, {kind: 'embers', at: [0.75, 0.86], w: 0.08, n: 14, h: 0.25}]},
        ],
      },
    ],
    boxes: [
      {panel: 'huyen', corner: 'bl', text: 'Todos huyeron.', t: A('todosHuyeron', 0.05), width: 900},
      {panel: 'caldero', corner: 'bl', text: 'Y no pudieron.', t: A('noPudieron', -0.05), width: 700},
    ],
  },
  {
    tab: TAB0,
    rows: [],
    cover: {at: A('historia', -0.35), no: '', title: 'ASÍ MURIERON LOS 12 APÓSTOLES', sub: 'Lo que la Biblia no cuenta', src: 'ta-mesa', focus: [0.5, 0.45], side: 'r', stamp: {text: 'BIBLIA · TRADICIÓN', t: A('noLaCuenta', 0.25), color: TRA}},
  },
]);

// =====================================================================================================
// I · LA NOCHE QUE HUYERON · who they were, Gethsemane, the locked room, fifty days later
// =====================================================================================================

const TAB1 = 'I · LA NOCHE QUE HUYERON';
const S_1 = board('ch1', A('paraEntender', -0.15), B('elPrimero'), [
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {
            id: 'quienes',
            w: 1,
            cue: A('paraEntender'),
            node: {
              k: 'doc',
              head: 'LOS DOCE',
              title: '¿Quiénes eran?',
              t0: A('paraEntender', 0.1),
              lines: [
                {text: 'Soldados', t: A('soldados', -0.05), strike: A('soldados', 0.55)},
                {text: 'Sacerdotes', t: A('sacerdotes', -0.05), strike: A('sacerdotes', 0.55)},
                {text: '4 pescadores', t: A('cuatro')},
                {text: '1 cobrador de impuestos', t: A('cobraba')},
                {text: '1 rebelde', t: A('rebelde')},
                {text: 'Hombres comunes.', t: A('comunes'), big: true},
              ],
            },
          },
          {id: 'pescadores', w: 1.45, src: '2-08', focus: [0.45, 0.4], cue: A('cuatro'), fx: [{kind: 'shimmer', box: [0.55, 0.05, 0.45, 0.35], n: 30}], visits: [{t: A('cuatro', 1.2), z: 1.3, at: [0.35, 0.3], move: 1.8}]},
        ],
      },
      {
        cells: [
          {id: 'mateo', w: 1.45, src: '2-09', focus: [0.35, 0.45], cue: A('cobraba'), visits: [{t: A('odiado', -0.3), z: 1.45, at: [0.18, 0.4], move: 1.0}]},
          {id: 'simon', w: 1, src: 'p10-simon', focus: [0.5, 0.36], zoom: 1.15, cue: A('simon0')},
        ],
      },
    ],
    boxes: [
      {panel: 'pescadores', corner: 'tl', text: 'Mar de Galilea.', t: A('cuatro', 0.5)},
      {panel: 'mateo', corner: 'tr', text: 'Cobraba para Roma.', t: A('cobraba', 0.4)},
      {panel: 'simon', corner: 'bl', text: 'Simón el Zelote: el rebelde.', t: A('simon0', 0.2), width: 800},
    ],
  },
  {
    tab: TAB1,
    rows: [
      {h: 0.95, cells: [{id: 'antorchas', src: '2-06', focus: [0.5, 0.45], duo: A('entonces', -0.2), cue: A('soldadosLlegaron'), cueAt: [0.72, 0.35], fx: [{kind: 'glow', at: [0.62, 0.13], r: 0.06, strength: 0.7}, {kind: 'glow', at: [0.73, 0.17], r: 0.06, strength: 0.7}, {kind: 'embers', at: [0.68, 0.18], w: 0.12, n: 16, h: 0.2}], visits: [{t: A('hicieron', -0.3), at: [0.28, 0.6], move: 2.2}]}]},
      {
        cells: [
          {id: 'marcos', w: 1.1, cue: A('entonces'), node: {k: 'quote', text: 'Entonces todos los discípulos, dejándolo, huyeron.', ref: 'Marcos 14:50', t: A('entonces'), t1: A('huyeron2', 0.3), stamp: {text: 'BIBLIA', t: A('huyeron2', 0.45), color: BIB}}},
          {id: 'encerrados', w: 1.35, src: '2-07', focus: [0.5, 0.45], cue: A('diasSig'), fx: [{kind: 'glow', at: [0.555, 0.86], r: 0.05, strength: 0.7}], visits: [{t: A('escondidos', 0.7), z: 1.45, at: [0.14, 0.42], move: 1.2}]},
        ],
      },
    ],
    boxes: [
      {panel: 'antorchas', corner: 'tl', text: 'Getsemaní.', t: A('getsemani', 0.1)},
      {panel: 'encerrados', corner: 'tr', text: 'Las puertas cerradas.', t: A('escondidos', 0.5), width: 720},
    ],
  },
  {
    tab: TAB1,
    rows: [
      {
        cells: [
          {id: 'cincuenta', w: 1.55, src: '2-10', focus: [0.5, 0.4], cue: A('cincuenta'), visits: [{t: A('miles', -0.3), z: 1.35, at: [0.45, 0.28], move: 1.2}]},
          {id: 'concilio', w: 1.2, src: '2-11', focus: [0.48, 0.4], cue: A('arrestaron'), visits: [{t: A('prohibieron', -0.3), z: 1.45, at: [0.48, 0.36], move: 0.9}]},
        ],
      },
      {
        cells: [
          {id: 'nopodemos', w: 1.25, cue: A('noPodemos', -0.6), node: {k: 'quote', text: 'No podemos dejar de decir lo que hemos visto.', ref: 'Hechos 4:20', t: A('noPodemos'), t1: A('queHabian', -0.2), stamp: {text: 'BIBLIA', t: A('queHabian', -0.05), color: BIB}}},
          {id: 'cadauno', w: 1.4, cue: A('vivo0'), node: {k: 'roster', t0: A('vivo0', -0.3), sweep: {t0: A('cadaUno'), t1: A('final0', 0.3)}, title: '¿HASTA EL FINAL?'}},
        ],
      },
    ],
    boxes: [
      {panel: 'cincuenta', corner: 'tl', text: '50 días después.', t: A('cincuenta', 0.1)},
      {panel: 'concilio', corner: 'bl', text: 'Arrestados. Azotados.', t: A('azotaron', -0.1), width: 720},
    ],
  },
]);

// =====================================================================================================
// II · EL PRIMERO · Judas, Matías
// =====================================================================================================

const TAB2 = 'II · EL PRIMERO';
const S_2 = board('ch2', B('elPrimero'), B('aSantiago'), [
  {tab: TAB2, rows: [], cover: {at: B('elPrimero'), no: 'II', title: 'EL PRIMERO', sub: 'Judas Iscariote · Matías', src: 'p11-judas', focus: [0.3, 0.4], zoom: 1.25, side: 'l'}},
  {
    tab: TAB2,
    rows: [
      {
        cells: [
          {id: 'judas', w: 1.5, src: '2-12', focus: [0.6, 0.45], cue: A('judas'), visits: [{t: A('volvioTemplo', -0.3), z: 1.25, at: [0.62, 0.4], move: 1.2}, {t: A('tiro', -0.1), z: 1.5, at: [0.62, 0.78], move: 0.6}]},
          {id: 'monedas', w: 1, cue: A('treintaMonedas'), node: {k: 'word', text: '30', sub: 'monedas de plata', t: A('treintaMonedas')}},
        ],
      },
      {
        cells: [
          {id: 'mateo27', w: 1, cue: A('mateoCuenta', -0.4), node: {k: 'quote', text: 'Arrepentido, devolvió las treinta piezas de plata.', ref: 'Mateo 27:3', t: A('mateoCuenta'), t1: A('domingo', 0.2), size: 0.95, stamp: {text: 'BIBLIA', t: A('domingo', 0.35), color: BIB}}},
          {id: 'campo', w: 1.5, src: '2-13', focus: [0.5, 0.55], cue: A('conEsas'), visits: [{t: A('terreno', -0.2), z: 1.3, at: [0.42, 0.6], move: 2.0}]},
        ],
      },
    ],
    cards: [{panel: 'judas', at: [0.2, 0.62], t: A('arrepintio', -0.1), photo: face('p11-judas'), lines: ['JUDAS ISCARIOTE', 'el que lo entregó', 'murió esa misma mañana'], rotate: -4}],
    boxes: [
      {panel: 'judas', corner: 'tl', text: 'El templo.', t: A('volvioTemplo', 0.2)},
      {panel: 'campo', corner: 'bl', text: 'El Campo de Sangre.', t: A('campo', 0.1), width: 760},
    ],
  },
  {
    tab: TAB2,
    rows: [
      {
        cells: [
          {id: 'suertes', w: 1.3, src: '2-14', focus: [0.42, 0.55], cue: A('suertes', -0.1), visits: [{t: A('suertes', 0.8), z: 1.4, at: [0.38, 0.72], move: 1.0}]},
          {id: 'matias', w: 1.3, src: '2-15', focus: [0.5, 0.35], cue: A('matias', -0.1)},
        ],
      },
      {
        cells: [
          {
            id: 'matiasdoc',
            w: 1,
            cue: A('deMatias'),
            node: {
              k: 'doc',
              head: 'EL APÓSTOL NÚMERO DOCE',
              title: 'MATÍAS',
              t0: A('deMatias'),
              lines: [
                {text: 'La Biblia: nada más.', t: A('nada', -0.2)},
                {text: '¿Murió en Jerusalén?', t: A('jerusalen2', -0.3)},
                {text: '¿O junto al mar Negro?', t: A('marNegro', -0.3)},
              ],
              stamps: [{text: 'TRADICIÓN', t: A('tradNo', 0.2), at: [0.68, 0.8], rot: -9, color: TRA}],
            },
          },
          {
            id: 'frase',
            w: 1.5,
            cue: A('acostumbrate'),
            node: {k: 'quote', text: 'La Biblia se calla… y la tradición no se pone de acuerdo.', t: A('seCalla', -0.6), t1: A('tradNo2', 1.0), dark: true, stamp: {text: 'ACOSTÚMBRATE', t: A('acostumbrate', 0.5), color: '#c9933f', at: [0.62, 0.15], rot: 5, size: 0.55}},
          },
        ],
      },
    ],
    boxes: [{panel: 'matias', corner: 'bl', text: 'Matías.', t: A('matias', 0.1)}],
  },
]);

// =====================================================================================================
// III · LOS HIJOS DEL TRUENO · the cup, Santiago, the accuser, Pedro's door · IV the scattering
// =====================================================================================================

const TAB3 = 'III · LOS HIJOS DEL TRUENO';
const TAB4 = 'IV · HASTA LO ÚLTIMO DE LA TIERRA';
const MAP_W = 3420;
const MAP_H = 1620;
const pin = (lon: number, lat: number, z = 1.7): {z: number; at: [number, number]} => ({z, at: panelAt(lon, lat, MAP_W, MAP_H)});
const S_3 = board('ch3', B('aSantiago'), B('andresFue'), [
  {tab: TAB3, rows: [], cover: {at: B('aSantiago'), no: 'III', title: 'LOS HIJOS DEL TRUENO', sub: 'Santiago y Juan', titleTop: 1960, boxW: 1500, node: {k: 'portraits', srcs: [img('p03-santiago'), img('p04-juan')], names: ['Santiago', 'Juan'], t0: B('aSantiago', 0.2)}}},
  {
    tab: TAB3,
    rows: [
      {h: 1.15, cells: [{id: 'copa', src: '3-01', focus: [0.45, 0.45], cue: A('derecha', -0.2), cueAt: [0.32, 0.35], visits: [{t: A('puedenBeber', -0.35), at: [0.62, 0.5], move: 0.9}, {t: A('podemos', -0.35), at: [0.32, 0.3], move: 0.6}, {t: A('laBeberan', -0.3), z: 1.12, at: [0.48, 0.55], move: 0.8}]}]},
      {
        cells: [
          {id: 'anio44', w: 0.75, cue: A('santiagoPrimero'), node: {k: 'year', prefix: 'AÑO', value: 44, t: A('santiagoPrimero', 0.35), label: 'SANTIAGO FUE EL PRIMERO'}},
          {id: 'herodes', w: 1.4, src: '3-02', focus: [0.6, 0.35], cue: A('herodes'), visits: [{t: A('perseguir', -0.3), z: 1.45, at: [0.72, 0.2], move: 1.0}]},
        ],
      },
    ],
    bubbles: [
      {panel: 'copa', at: [0.72, 0.16], tail: [0.82, 0.38], text: '¿Pueden beber la copa que yo voy a beber?', t: A('puedenBeber'), until: A('podemos', -0.2), width: 900},
      {panel: 'copa', at: [0.2, 0.12], tail: [0.27, 0.27], text: 'Podemos.', t: A('podemos'), until: A('santiagoPrimero', -0.8), width: 420},
      {panel: 'copa', at: [0.72, 0.16], tail: [0.82, 0.38], text: 'La beberán.', t: A('laBeberan'), width: 520},
    ],
    boxes: [
      {panel: 'copa', corner: 'bl', text: '«Boanerges»: los hijos del trueno.', t: A('trueno', 0.0), width: 1000},
      {panel: 'herodes', corner: 'tl', text: 'Herodes Agripa I.', t: A('herodes', 0.3)},
    ],
  },
  {
    tab: TAB3,
    rows: [
      {
        cells: [
          {id: 'hechos12', w: 1.05, cue: A('unaSola', -0.3), node: {k: 'quote', text: 'Mató a espada a Santiago, hermano de Juan.', ref: 'Hechos 12:2', t: A('mato'), t1: A('unaLinea', -0.3), stamp: {text: 'BIBLIA', t: A('unaLinea'), color: BIB}}},
          {id: 'tribunal', w: 1.45, src: '3-03', focus: [0.55, 0.35], cue: A('maestro'), visits: [{t: A('acuso', -0.3), z: 1.4, at: [0.75, 0.3], move: 1.0}, {t: A('conmovido', -0.3), z: 1.6, at: [0.76, 0.25], move: 1.6}]},
        ],
      },
      {
        cells: [
          {id: 'beso', w: 1.5, src: '3-04', focus: [0.6, 0.35], cue: A('juntos'), visits: [{t: A('loMiro', -0.3), z: 1.4, at: [0.62, 0.28], move: 1.0}]},
          {id: 'camino', w: 1.1, src: '3-05', focus: [0.5, 0.45], cue: A('segunTrad3'), visits: [{t: A('espana', -0.2), z: 1.3, at: [0.66, 0.3], move: 1.4}]},
        ],
      },
    ],
    bubbles: [{panel: 'beso', at: [0.3, 0.14], tail: [0.55, 0.22], text: 'La paz sea contigo.', t: A('paz'), width: 600}],
    boxes: [
      {panel: 'tribunal', corner: 'tl', text: 'Clemente de Alejandría · siglo II', t: A('alejandria', 0.1), width: 900},
      {panel: 'camino', corner: 'bl', text: 'Santiago de Compostela.', t: A('caminoSantiago', 0.1), width: 760},
    ],
    cards: [{panel: 'beso', at: [0.2, 0.62], t: A('murieronJuntos', -0.1), photo: face('p03-santiago'), lines: ['SANTIAGO', 'hijo de Zebedeo', 'Jerusalén · año 44'], stamp: {text: 'BIBLIA', at: A('murieronJuntos', 0.7), color: BIB}, rotate: -4}],
  },
  {
    tab: TAB3,
    rows: [
      {
        cells: [
          {id: 'carcel', w: 1.55, src: '3-06', focus: [0.6, 0.45], cue: A('noHabiaTerminado'), fx: [{kind: 'motes', box: [0.72, 0.05, 0.25, 0.6], n: 24}], visits: [{t: A('aPedro', -0.3), z: 1.4, at: [0.68, 0.42], move: 1.0}, {t: A('pedroSalvo', -0.2), z: 1.25, at: [0.82, 0.38], move: 1.2}]},
          {id: 'otravez', w: 1, cue: A('noSeria', -0.2), node: {k: 'doc', head: 'HECHOS 12', title: 'PEDRO', t0: A('noSeria', -0.2), lines: [{text: 'Arrestado por Herodes.', t: A('noSeria', -0.1)}, {text: 'Esa vez, se salvó.', t: A('noSeria', 0.5)}, {text: 'No sería la última.', t: A('noSeria', 1.1), big: true}], stamps: [{text: 'BIBLIA', t: A('noSeria', 1.8), at: [0.7, 0.86], rot: -8, color: BIB}]}},
        ],
      },
      {
        cells: [
          {id: 'dispersan', w: 1.55, src: '3-07', focus: [0.5, 0.5], cue: A('despuesDeEso'), visits: [{t: A('dispersaron', 0.5), z: 1.3, at: [0.5, 0.62], move: 1.6}]},
          {id: 'vayan', w: 1, cue: A('vayan', -0.4), node: {k: 'quote', text: 'Hasta lo último de la tierra.', ref: 'Hechos 1:8', t: A('vayan'), t1: A('tierra', 0.4), stamp: {text: 'BIBLIA', t: A('alPie', -0.2), color: BIB}}},
        ],
      },
    ],
  },
  {
    tab: TAB4,
    rows: [
      {
        h: 1.62,
        cells: [
          {
            id: 'mapa',
            cue: A('andres4', -0.2),
            node: {
              k: 'map',
              origin: {name: 'Jerusalén', lon: 35.2, lat: 31.8, t: A('andres4', -0.6)},
              pins: [
                {name: 'Grecia', sub: 'Andrés', lon: 21.7, lat: 38.25, t: A('andres4'), dx: -1, dy: 0},
                {name: 'India', sub: 'Tomás', lon: 80.3, lat: 13.1, t: A('tomas4'), dx: -1, dy: -1},
                {name: 'Armenia', sub: 'Bartolomé', lon: 44.5, lat: 40.2, t: A('bartolome4'), dx: 1, dy: -1},
                {name: 'Turquía', sub: 'Felipe', lon: 29.1, lat: 37.9, t: A('felipe4'), dx: 1, dy: -1},
                {name: 'Persia', sub: 'Simón y Judas Tadeo', lon: 52.5, lat: 32.6, t: A('simon4'), dx: 1, dy: 1},
              ],
            },
            visits: [
              {t: A('grecia4', -0.5), ...pin(28, 36, 1.5), move: 0.9},
              {t: A('india4', -0.6), ...pin(68, 20, 1.35), move: 1.0},
              {t: A('armenia4', -0.7), ...pin(42, 38, 1.45), move: 0.9},
              {t: A('turquia4', -0.6), ...pin(33, 36, 1.5), move: 0.7},
              {t: A('persia4', -0.6), ...pin(45, 33, 1.4), move: 0.8},
              {t: A('galilea4', -0.3), z: 1, move: 1.6},
            ],
          },
        ],
      },
      {
        cells: [
          {id: 'calla', w: 1, cue: A('seCalla4', -0.3), node: {k: 'doc', head: 'DESDE AQUÍ', title: 'La Biblia se calla', t0: A('seCalla4', -0.2), lines: [{text: 'Escritores de los primeros siglos', t: A('escritores')}, {text: 'Iglesias que no olvidaron', t: A('iglesias')}, {text: 'Tumbas', t: A('tumbas')}]}},
          {
            id: 'leyenda',
            w: 1.15,
            cue: A('antiguas', -0.3),
            node: {
              k: 'legend',
              t0: A('antiguas', -0.3),
              items: [
                {text: 'BIBLIA', color: BIB, t: A('antiguas', 0.1), note: 'Lo que dice la Escritura.'},
                {text: 'TRADICIÓN', color: TRA, t: A('leyenda4', -0.1), note: 'Muy antigua, no un registro.'},
                {text: 'LEYENDA', color: LEY, t: A('cualEsCual'), note: 'Lo que se añadió después.'},
              ],
            },
          },
        ],
      },
    ],
  },
]);

// =====================================================================================================
// V · ANDRÉS
// =====================================================================================================

const TAB5 = 'V · ANDRÉS';
const S_5 = board('ch5', B('andresFue'), B('aTomas'), [
  {tab: TAB5, rows: [], cover: {at: B('andresFue'), no: 'V', title: 'ANDRÉS', sub: 'El que traía a otros', src: 'p02-andres', focus: [0.3, 0.38], zoom: 1.25, side: 'l'}},
  {
    tab: TAB5,
    rows: [
      {
        cells: [
          {id: 'hermanos', w: 1.5, src: '3-08', focus: [0.45, 0.4], cue: A('buscar', -0.3), fx: [{kind: 'shimmer', box: [0.75, 0.15, 0.25, 0.3], n: 16}], visits: [{t: A('hemos', -0.3), z: 1.35, at: [0.3, 0.28], move: 0.8}, {t: A('suHermano', -0.3), z: 1.4, at: [0.62, 0.35], move: 0.9}]},
          {id: 'andres', w: 1, src: 'p02-andres', focus: [0.5, 0.36], zoom: 1.12, cue: A('todaLaVida')},
        ],
      },
      {
        cells: [
          {id: 'patras', w: 1.45, src: '3-09', focus: [0.45, 0.4], cue: A('tradDice5'), fx: [{kind: 'shimmer', box: [0.5, 0.35, 0.5, 0.35], n: 34}], visits: [{t: A('patras', -0.2), z: 1.25, at: [0.7, 0.35], move: 1.4}, {t: A('gobernador', -0.3), z: 1.4, at: [0.42, 0.25], move: 1.0}]},
          {id: 'equis', w: 1.25, src: '3-10', focus: [0.45, 0.5], cue: A('ataron', -0.2), duo: A('equis', -0.3), visits: [{t: A('dosDias', -0.2), z: 1.35, at: [0.6, 0.4], move: 1.6}, {t: A('equis', -0.4), z: 1.35, at: [0.3, 0.72], move: 1.0}, {t: A('llevoAPedro', -0.3), z: 1.05, at: [0.45, 0.5], move: 2.0}]},
        ],
      },
    ],
    bubbles: [{panel: 'hermanos', at: [0.36, 0.12], tail: [0.3, 0.26], text: '¡Hemos encontrado al Mesías!', t: A('hemos'), until: A('todaLaVida', -0.4), width: 720}],
    boxes: [
      {panel: 'hermanos', corner: 'br', text: 'Su hermano era Pedro.', t: A('suHermano', 0.05), width: 760},
      {panel: 'andres', corner: 'bl', text: 'Siempre el que traía a otros.', t: A('traia', -0.2), width: 760},
      {panel: 'patras', corner: 'tl', text: 'Patras, Grecia.', t: A('patras', 0.1)},
      {panel: 'equis', corner: 'bl', text: 'La cruz de San Andrés.', t: A('cruzSanAndres', 0.1), width: 760},
    ],
    cards: [{panel: 'patras', at: [0.2, 0.66], t: A('cruz5', -0.2), photo: face('p02-andres'), lines: ['ANDRÉS', 'Patras, Grecia', 'atado a una cruz'], stamp: {text: 'TRADICIÓN', at: A('cruz5', 0.6), color: TRA}, rotate: -4}],
  },
]);

// =====================================================================================================
// VI · TOMÁS
// =====================================================================================================

const TAB6 = 'VI · TOMÁS';
const S_6 = board('ch6', B('aTomas'), B('felipeEs'), [
  {tab: TAB6, rows: [], cover: {at: B('aTomas'), no: 'VI', title: 'TOMÁS', sub: 'El que más dudó', src: 'p07-tomas', focus: [0.3, 0.38], zoom: 1.25, side: 'l'}},
  {
    tab: TAB6,
    rows: [
      {
        cells: [
          {id: 'duda', w: 1.45, src: '3-11', focus: [0.4, 0.4], cue: A('siNoLoVeo', -0.2), fx: [{kind: 'glow', at: [0.09, 0.42], r: 0.05, strength: 0.6}, {kind: 'glow', at: [0.94, 0.33], r: 0.05, strength: 0.6}], visits: [{t: A('incredulo', -0.3), z: 1.45, at: [0.25, 0.32], move: 0.9}, {t: A('judea', -0.3), z: 1.2, at: [0.62, 0.45], move: 1.2}]},
          {id: 'vamos', w: 1.05, cue: A('vamos', -0.4), node: {k: 'quote', text: 'Vamos también nosotros, para morir con él.', ref: 'Juan 11:16', t: A('vamos'), t1: A('morirConEl', 0.5), stamp: {text: 'BIBLIA', t: A('esaNoche6', -0.05), color: BIB}}},
        ],
      },
      {
        cells: [
          {id: 'rodillas', w: 1.45, src: '3-12', focus: [0.6, 0.4], cue: A('ochoDias'), breakout: {at: A('senorMio', 0.05), push: 0.1}, fx: [{kind: 'motes', box: [0, 0, 0.4, 1], n: 30}], visits: [{t: A('cayo', -0.3), z: 1.35, at: [0.7, 0.35], move: 1.0}]},
          {id: 'barco', w: 1.2, src: '3-13', focus: [0.45, 0.45], cue: A('cruzoMar'), fx: [{kind: 'shimmer', box: [0, 0.55, 1, 0.45], n: 40}]},
        ],
      },
    ],
    bubbles: [
      {panel: 'duda', at: [0.3, 0.12], tail: [0.26, 0.24], text: 'Si no lo veo, no lo creo.', t: A('siNoLoVeo'), until: A('otraCosa', 0.2), width: 640},
      {panel: 'rodillas', at: [0.36, 0.14], tail: [0.66, 0.26], text: '¡Señor mío, y Dios mío!', t: A('senorMio'), width: 680},
    ],
    boxes: [{panel: 'barco', corner: 'tl', text: 'El que más dudó… llegó más lejos.', t: A('masDudo', -0.1), width: 900}],
  },
  {
    tab: TAB6,
    rows: [
      {
        cells: [
          {id: 'kerala', w: 1.5, src: '3-14', focus: [0.5, 0.45], cue: A('costaSur', -0.2), visits: [{t: A('chennai', -0.3), z: 1.35, at: [0.52, 0.4], move: 1.2}]},
          {id: 'leyenda6', w: 1, cue: A('leyenda6', -0.3), node: {k: 'word', text: '¿LEYENDA?', sub: 'Puede ser. Pero hay algo que no lo es.', t: A('leyenda6', -0.1), stamp: {text: 'TRADICIÓN', t: A('algoQue', 0.3), color: TRA}}},
        ],
      },
      {
        cells: [
          {id: 'millones', w: 1, cue: A('millones6', -0.3), node: {k: 'word', text: 'MILLONES', sub: '«Cristianos de Santo Tomás» · sur de la India', t: A('millones6')}},
          {id: 'basilica', w: 1.5, src: '3-15', focus: [0.55, 0.45], cue: A('basilica6', -0.3), visits: [{t: A('tumba6', -0.4), z: 1.3, at: [0.7, 0.35], move: 1.6}]},
        ],
      },
    ],
    cards: [{panel: 'kerala', at: [0.2, 0.62], t: A('lanza', -0.4), photo: face('p07-tomas'), lines: ['TOMÁS', 'cerca de Chennai, India', 'muerto con una lanza'], stamp: {text: 'TRADICIÓN', at: A('lanza', 0.4), color: TRA}, rotate: -4}],
    boxes: [{panel: 'basilica', corner: 'tl', text: 'Santo Tomé, Chennai.', t: A('basilica6', 0.1)}],
  },
]);

// =====================================================================================================
// VII · FELIPE
// =====================================================================================================

const TAB7 = 'VII · FELIPE';
const S_7 = board('ch7', B('felipeEs'), B('deOtros'), [
  {tab: TAB7, rows: [], cover: {at: B('felipeEs'), no: 'VII', title: 'FELIPE', sub: 'La pregunta sencilla', src: 'p05-felipe', focus: [0.3, 0.38], zoom: 1.25, side: 'l'}},
  {
    tab: TAB7,
    rows: [
      {
        cells: [
          {id: 'cena', w: 1.4, src: '4-01', focus: [0.48, 0.4], cue: A('ultimaCena', -0.2), fx: [{kind: 'glow', at: [0.39, 0.6], r: 0.04, strength: 0.6}, {kind: 'glow', at: [0.68, 0.66], r: 0.04, strength: 0.6}], visits: [{t: A('muestranos', -0.3), z: 1.4, at: [0.48, 0.3], move: 0.9}]},
          {id: 'hierapolis', w: 1.35, src: '4-02', focus: [0.45, 0.4], cue: A('hierapolis'), visits: [{t: A('crucificaron7', -0.4), z: 1.35, at: [0.48, 0.3], move: 1.0}]},
        ],
      },
      {
        cells: [
          {id: 'anio2011', w: 0.85, cue: A('dosMil7', -0.3), node: {k: 'year', value: 2011, from: 60, t: A('dosMil7'), t1: A('anio2011', 0.15), label: 'HASTA EL AÑO'}},
          {id: 'excavacion', w: 1.5, src: '4-03', focus: [0.5, 0.5], cue: A('arqueologos'), visits: [{t: A('tumbaF', -0.3), z: 1.45, at: [0.42, 0.78], move: 1.2}, {t: A('peregrinos', -0.3), z: 1.1, at: [0.5, 0.45], move: 1.6}]},
        ],
      },
    ],
    bubbles: [{panel: 'cena', at: [0.7, 0.13], tail: [0.52, 0.26], text: 'Señor, muéstranos al Padre, y eso nos basta.', t: A('muestranos'), width: 820}],
    boxes: [
      {panel: 'hierapolis', corner: 'tl', text: 'Hierápolis (hoy Turquía).', t: A('hierapolis', 0.2), width: 800},
      {panel: 'excavacion', corner: 'tl', text: 'Misión arqueológica italiana.', t: A('arqueologos', 0.3), width: 900},
      {panel: 'excavacion', corner: 'br', text: 'Peregrinos: hace 1.500 años.', t: A('anios1500', -0.2), width: 820},
    ],
    cards: [{panel: 'hierapolis', at: [0.8, 0.64], t: A('crucificaron7', -0.4), photo: face('p05-felipe'), lines: ['FELIPE', 'Hierápolis, Turquía', 'su tumba, hallada en 2011'], stamp: {text: 'TRADICIÓN', at: A('crucificaron7', 0.4), color: TRA}, rotate: 4}],
  },
]);

// =====================================================================================================
// VIII · LOS OLVIDADOS · Bartolomé, Mateo, Santiago de Alfeo, Simón y Judas Tadeo · menos a uno
// =====================================================================================================

const TAB8 = 'VIII · LOS OLVIDADOS';
const S_8 = board('ch8', B('deOtros'), B('juan'), [
  {
    tab: TAB8,
    rows: [],
    cover: {at: B('deOtros'), no: 'VIII', title: 'LOS OLVIDADOS', sub: 'De otros sabemos todavía menos', titleTop: 1880, boxW: 1700, node: {k: 'portraits', srcs: [img('p06-bartolome'), img('p12-mateo'), img('p08-santiago-alfeo'), img('p10-simon'), img('p09-tadeo')], names: [], t0: B('deOtros', 0.2)}},
  },
  {
    tab: TAB8,
    rows: [
      {
        cells: [
          {id: 'armenia', w: 1.5, src: '4-04', focus: [0.45, 0.35], cue: A('bartolome'), visits: [{t: A('armenia8', -0.4), z: 1.2, at: [0.65, 0.3], move: 1.6}]},
          {id: 'mesa', w: 1.2, src: '4-05', focus: [0.35, 0.5], cue: A('mateo8'), visits: [{t: A('mesa8', -0.3), z: 1.4, at: [0.2, 0.6], move: 0.8}]},
        ],
      },
      {
        cells: [
          {id: 'escribe', w: 1.4, src: '4-06', focus: [0.5, 0.4], cue: A('escribio8'), fx: [{kind: 'glow', at: [0.335, 0.6], r: 0.05, strength: 0.75}]},
          {
            id: 'mateodoc',
            w: 1.1,
            cue: A('etiopia', -0.4),
            node: {
              k: 'doc',
              head: 'MATEO · EL PUBLICANO',
              title: '¿Cómo murió?',
              t0: A('etiopia', -0.4),
              lines: [
                {text: 'Una tradición: en Etiopía.', t: A('etiopia', -0.2)},
                {text: 'Otra, también antigua: en paz.', t: A('enPaz', -0.4)},
              ],
              stamps: [
                {text: 'TRADICIÓN', t: A('enPaz', 0.4), at: [0.3, 0.8], rot: -8, color: TRA},
                {text: 'SIN ACUERDO', t: A('acuerdo8', 0.1), at: [0.7, 0.66], rot: 7, color: LEY, size: 0.8},
              ],
            },
          },
        ],
      },
    ],
    bubbles: [{panel: 'armenia', at: [0.22, 0.14], tail: [0.38, 0.14], text: '¿De Nazaret puede salir algo bueno?', t: A('nazaret', -0.2), until: A('armenia8', -0.3), width: 760}],
    boxes: [{panel: 'mesa', corner: 'tr', text: 'Dejó su mesa en una tarde.', t: A('mesa8', 0.1), width: 760}],
    cards: [{panel: 'armenia', at: [0.76, 0.6], t: A('armenia8', -0.2), photo: face('p06-bartolome'), lines: ['BARTOLOMÉ', 'Armenia', 'uno de sus fundadores'], stamp: {text: 'TRADICIÓN', at: A('armenia8', 0.5), color: TRA}, rotate: 4}],
  },
  {
    tab: TAB8,
    rows: [
      {
        cells: [
          {id: 'alfeo', w: 1.4, src: '4-07', focus: [0.6, 0.45], cue: A('alfeo'), visits: [{t: A('confundieron', -0.3), z: 1.5, at: [0.82, 0.42], move: 1.0}]},
          {id: 'persia', w: 1.35, src: '4-08', focus: [0.45, 0.4], cue: A('simon8'), visits: [{t: A('otroJudas', -0.4), z: 1.4, at: [0.6, 0.3], move: 1.0}, {t: A('persia8', -0.3), z: 1.1, at: [0.6, 0.45], move: 1.4}]},
        ],
      },
      {
        cells: [
          {id: 'mismo', w: 1, cue: A('casiNinguno', -0.3), node: {k: 'quote', text: 'Los mataron por no callarse.', t: A('mataron'), t1: A('aTodos', -0.2), dark: true, size: 1.1}},
          {id: 'todos', w: 1.6, cue: A('versiones', -0.3), node: {k: 'roster', t0: A('versiones', -0.3), dimOne: [{i: 11, t: A('versiones', -0.2)}], dim: {t: A('mataron', 0.1), except: [3, 11], stagger: 0.09}, gold: {i: 3, t: A('menos', 0.15)}}, visits: [{t: A('menos', -0.25), z: 1.6, at: [0.42, 0.3], move: 0.8}]},
        ],
      },
    ],
    boxes: [
      {panel: 'alfeo', corner: 'tl', text: 'Santiago, hijo de Alfeo.', t: A('alfeo', 0.3), width: 760},
      {panel: 'persia', corner: 'tl', text: 'No Judas Iscariote: el otro Judas.', t: A('noNo', 0.1), width: 900},
      {panel: 'persia', corner: 'br', text: 'San Judas Tadeo, el de las causas difíciles.', t: A('causas', -0.4), width: 900},
    ],
    cards: [{panel: 'persia', at: [0.8, 0.6], t: A('persia8', -0.3), photo: face('p09-tadeo'), lines: ['SIMÓN Y JUDAS TADEO', 'Persia', 'murieron juntos'], stamp: {text: 'TRADICIÓN', at: A('murieronJ8', 0.2), color: TRA}, rotate: 4}],
  },
]);

// =====================================================================================================
// IX · JUAN · the one they could not kill
// =====================================================================================================

const TAB9 = 'IX · JUAN';
const S_9 = board('ch9', B('juan'), B('yPedro'), [
  {tab: TAB9, rows: [], cover: {at: B('juan'), no: 'IX', title: 'EL QUE NO PUDIERON MATAR', sub: 'Juan, el otro hijo del trueno', src: 'j2-juan-anciano', focus: [0.3, 0.36], zoom: 1.25, side: 'l'}},
  {
    tab: TAB9,
    rows: [
      {
        cells: [
          {id: 'huyoJ', w: 1, src: '2-06', focus: [0.3, 0.55], zoom: 1.25, duo: A('esaNoche9', -0.6), cue: A('esaNoche9')},
          {id: 'cruz', w: 1.5, src: '4-09', focus: [0.45, 0.4], cue: A('volvio9'), visits: [{t: A('pieCruz', -0.3), z: 1.35, at: [0.42, 0.3], move: 1.2}]},
        ],
      },
      {
        cells: [
          {id: 'madre', w: 1.05, cue: A('ahiTienes', -0.4), node: {k: 'quote', text: 'Ahí tienes a tu madre.', ref: 'Juan 19:27', t: A('ahiTienes'), t1: A('desdeEsaHora', -0.3), stamp: {text: 'BIBLIA', t: A('desdeEsaHora'), color: BIB}}},
          {id: 'casa', w: 1.45, src: '4-10', focus: [0.5, 0.45], cue: A('desdeEsaHora', 0.2), fx: [{kind: 'glow', at: [0.63, 0.5], r: 0.1, strength: 0.45}]},
        ],
      },
    ],
    boxes: [
      {panel: 'huyoJ', corner: 'tl', text: 'Huyó como todos.', t: A('esaNoche9', 0.6), width: 640},
      {panel: 'cruz', corner: 'tl', text: 'El único de los doce al pie de la cruz.', t: A('unico9', 0.1), width: 1000},
    ],
  },
  {
    tab: TAB9,
    rows: [
      {
        cells: [
          {id: 'rumor', w: 1, cue: A('alFinal9', -0.2), node: {k: 'doc', head: 'JUAN 21:23', title: 'El rumor', t0: A('alFinal9', -0.1), lines: [{text: '«Ese discípulo no morirá.»', t: A('rumor', 0.2), strike: A('nuncaDijo', 0.2)}, {text: 'Jesús nunca dijo eso.', t: A('nuncaDijo', -0.1), big: true}], stamps: [{text: 'BIBLIA', t: A('loQuePaso', -0.2), at: [0.68, 0.84], rot: -8, color: BIB}]}},
          {id: 'aceite', w: 1.5, src: '4-11', focus: [0.6, 0.4], cue: A('tertuliano'), fx: [{kind: 'steam', at: [0.74, 0.45]}, {kind: 'steam', at: [0.8, 0.42]}, {kind: 'embers', at: [0.75, 0.86], w: 0.08, n: 16, h: 0.25}], visits: [{t: A('aceite', -0.3), z: 1.3, at: [0.7, 0.5], move: 1.0}, {t: A('rasguno', -0.3), z: 1.45, at: [0.55, 0.25], move: 0.8}]},
        ],
      },
      {
        cells: [
          {id: 'noSabemos', w: 1, cue: A('paso9', -0.3), node: {k: 'word', text: '¿PASÓ?', sub: 'Una tradición antigua, no un registro.', t: A('paso9'), stamp: {text: 'TRADICIÓN', t: A('noRegistro', 0.1), color: TRA}}},
          {id: 'patmos', w: 1.5, src: '4-12', focus: [0.6, 0.45], cue: A('patmos'), fx: [{kind: 'shimmer', box: [0, 0.32, 0.62, 0.62], n: 44}], visits: [{t: A('isla', -0.2), z: 1.4, at: [0.76, 0.35], move: 1.2}]},
        ],
      },
    ],
    boxes: [
      {panel: 'aceite', corner: 'tl', text: 'Tertuliano · hacia el año 200.', t: A('tertuliano', 0.3), width: 860},
      {panel: 'patmos', corner: 'tl', text: 'Patmos.', t: A('patmos', 0.1)},
    ],
  },
  {
    tab: TAB9,
    rows: [
      {
        cells: [
          {id: 'yojuan', w: 1.05, cue: A('yoJuan', -0.4), node: {k: 'quote', text: 'Yo, Juan, estaba en la isla llamada Patmos, por causa de la palabra de Dios.', ref: 'Apocalipsis 1:9', t: A('yoJuan'), t1: A('palabraDios', 0.3), size: 0.95, stamp: {text: 'BIBLIA', t: A('ultimoLibro'), color: BIB}}},
          {id: 'efeso', w: 1.45, src: '4-13', focus: [0.45, 0.45], cue: A('efeso'), visits: [{t: A('vivioMas', -0.2), z: 1.35, at: [0.42, 0.35], move: 1.6}]},
        ],
      },
      {
        cells: [
          {id: 'masQue', w: 1.35, cue: A('suHermano9', -0.3), node: {k: 'roster', t0: A('suHermano9', -0.5), dimOne: [{i: 2, t: A('suHermano9')}, {i: 0, t: A('quePedro')}, {i: 1, t: A('cena9', -0.3)}, {i: 4, t: A('cena9', -0.15)}, {i: 5, t: A('cena9')}, {i: 6, t: A('cena9', 0.1)}, {i: 7, t: A('cena9', 0.2)}, {i: 8, t: A('cena9', 0.3)}, {i: 9, t: A('cena9', 0.4)}, {i: 10, t: A('cena9', 0.5)}, {i: 11, t: A('cena9', 0.6)}], gold: {i: 3, t: A('cena9', 0.8)}, swap: {i: 3, src: img('j2-juan-anciano'), t: A('cena9', 0.6)}}},
          {id: 'anio100', w: 1, cue: A('murioViejo', -0.1), node: {k: 'year', prefix: 'c.', value: 100, t: A('murioViejo', 0.1), label: 'MURIÓ DE VIEJO', sub: 'Éfeso', stamp: {text: 'BIBLIA + TRADICIÓN', t: A('anio100', 0.6), color: '#c9933f', size: 0.6}}},
        ],
      },
    ],
    boxes: [{panel: 'efeso', corner: 'tl', text: 'Éfeso.', t: A('efeso', 0.1)}],
  },
  {
    tab: TAB9,
    rows: [
      {
        cells: [
          {id: 'copa2', w: 1, src: '3-01', focus: [0.47, 0.55], zoom: 1.5, duo: A('bebioPrimero', 0.2), cue: A('copa9')},
          {id: 'manos', w: 1.5, src: '4-15', focus: [0.45, 0.55], cue: A('juanBebio'), fx: [{kind: 'glow', at: [0.95, 0.42], r: 0.08, strength: 0.7}], visits: [{t: A('setenta', 0.2), z: 1.3, at: [0.45, 0.6], move: 3.5}]},
        ],
      },
      {h: 1.1, cells: [{id: 'hijitos', src: '4-14', focus: [0.45, 0.35], cue: A('cuentan'), cueAt: [0.44, 0.3], fx: [{kind: 'glow', at: [0.13, 0.27], r: 0.05, strength: 0.6}, {kind: 'glow', at: [0.82, 0.25], r: 0.05, strength: 0.6}], visits: [{t: A('preguntaron', -0.3), at: [0.6, 0.45], move: 1.4}, {t: A('porque9', -0.3), at: [0.44, 0.28], z: 1.1, move: 1.0}]}]},
    ],
    bubbles: [
      {panel: 'hijitos', at: [0.24, 0.2], tail: [0.4, 0.26], text: 'Hijitos, ámense los unos a los otros.', t: A('hijitos'), until: A('preguntaron', 0.6), width: 900},
      {panel: 'hijitos', at: [0.24, 0.2], tail: [0.4, 0.26], text: 'Es el mandamiento del Señor. Si se cumple esto… basta.', t: A('porque9'), width: 1000},
    ],
    boxes: [
      {panel: 'copa2', corner: 'tl', text: '¿Recuerdas la copa?', t: A('copa9', 0.1), width: 640},
      {panel: 'manos', corner: 'tl', text: 'Setenta años.', t: A('setenta', 0.1)},
    ],
    cards: [{panel: 'manos', at: [0.82, 0.62], t: A('amigos', -0.3), photo: face('j2-juan-anciano', 0.5, 0.3, 2.4), lines: ['JUAN', 'Éfeso · hacia el año 100', 'murió de viejo'], stamp: {text: 'BIBLIA + TRADICIÓN', at: A('amigos', 0.6), color: TRA}, rotate: 4}],
  },
]);

// =====================================================================================================
// X · PEDRO · the fire of coals, Rome, Quo vadis, the red wall
// =====================================================================================================

const TAB10 = 'X · PEDRO';
const S_10 = board('ch10', B('yPedro'), B('once'), [
  {tab: TAB10, rows: [], cover: {at: B('yPedro'), no: 'X', title: 'ESTA VEZ, NO', sub: 'Pedro', src: 'tc-pedro-anciano', focus: [0.3, 0.4], zoom: 1.25, side: 'l'}},
  {
    tab: TAB10,
    rows: [
      {
        cells: [
          {id: 'fuegoNoche', w: 1, src: '2-03', focus: [0.72, 0.45], zoom: 1.2, duo: A('noLoConozco10', -0.4), cue: A('noLoConozco10', -0.2), fx: [{kind: 'embers', at: [0.6, 0.84], w: 0.06, n: 20, h: 0.45}]},
          {id: 'orilla', w: 1.5, src: '5-01', focus: [0.45, 0.5], cue: A('resurreccion10'), fx: [{kind: 'embers', at: [0.42, 0.82], w: 0.05, n: 18, h: 0.35}, {kind: 'shimmer', box: [0.3, 0.2, 0.7, 0.45], n: 30}], visits: [{t: A('desayuno', -0.3), z: 1.5, at: [0.38, 0.75], move: 1.2}]},
        ],
      },
      {
        cells: [
          {id: 'greek', w: 1.25, cue: A('enTodo', -0.3), node: {k: 'greek', word: 'ἀνθρακιά', translit: 'ANTHRAKIÁ', gloss: 'fuego de brasas', t0: A('enTodo', -0.2), refs: [{text: 'Juan 18:18', sub: 'la noche en que lo negó', t: A('nocheNego')}, {text: 'Juan 21:9', sub: 'esa mañana', t: A('esaManana')}]}},
          {id: 'brasas', w: 1.3, src: '5-02', focus: [0.5, 0.55], cue: A('esaManana', 0.2), fx: [{kind: 'embers', at: [0.48, 0.62], w: 0.12, n: 22, h: 0.3}, {kind: 'steam', at: [0.6, 0.45]}]},
        ],
      },
    ],
    boxes: [
      {panel: 'fuegoNoche', corner: 'bl', text: '«No lo conozco.»', t: A('noLoConozco10', 0.1), width: 620},
      {panel: 'orilla', corner: 'tl', text: 'El mar de Galilea.', t: A('orilla', 0.1)},
      {panel: 'greek', corner: 'bl', text: 'Solo dos veces en todo el Nuevo Testamento.', t: A('dosVeces', -0.2), width: 900},
    ],
  },
  {
    tab: TAB10,
    rows: [
      {
        cells: [
          {id: 'meamas', w: 1.5, src: '5-03', focus: [0.45, 0.4], cue: A('meAmas', -0.3), fx: [{kind: 'embers', at: [0.6, 0.86], w: 0.05, n: 16, h: 0.35}, {kind: 'shimmer', box: [0.15, 0.05, 0.55, 0.25], n: 20}], visits: [{t: A('tresNeg', -0.3), z: 1.4, at: [0.35, 0.3], move: 1.0}]},
          {id: 'tres', w: 1, cue: A('tresNeg', -0.2), node: {k: 'doc', title: 'Tres y tres', t0: A('tresNeg', -0.2), lines: [{text: 'Tres negaciones.', t: A('tresNeg'), big: true, color: TRA}, {text: 'Tres preguntas.', t: A('tresPreg'), big: true, color: BIB}]}},
        ],
      },
      {
        cells: [
          {id: 'viejo', w: 1.35, cue: A('cuandoSeas', -0.4), node: {k: 'quote', text: 'Cuando seas viejo, extenderás tus manos, y otro te llevará a donde no quieras.', ref: 'Juan 21:18', t: A('cuandoSeas'), t1: A('treinta10', -0.3), stamp: {text: 'BIBLIA', t: A('treinta10', -0.2), color: BIB}}},
          {id: 'roma64', w: 1, cue: A('treinta10'), node: {k: 'year', prefix: 'AÑO', value: 64, from: 33, t: A('treinta10', 0.15), t1: A('anio64', 0.1), label: 'ROMA'}},
        ],
      },
    ],
    bubbles: [{panel: 'meamas', at: [0.66, 0.14], tail: [0.86, 0.34], text: 'Pedro, ¿me amas?', t: A('meAmas'), width: 560}],
  },
  {
    tab: TAB10,
    rows: [
      {
        cells: [
          {id: 'incendio', w: 1.55, src: '5-04', focus: [0.5, 0.45], cue: A('incendio'), fx: [{kind: 'embers', at: [0.5, 0.45], w: 0.9, n: 44, h: 0.5}], visits: [{t: A('neron', -0.6), z: 1.3, at: [0.6, 0.25], move: 0.8}]},
          {id: 'neron', w: 1.15, src: '5-05', focus: [0.45, 0.4], cue: A('neron'), fx: [{kind: 'embers', at: [0.18, 0.5], w: 0.3, n: 20, h: 0.4}], visits: [{t: A('culpa', -0.3), z: 1.45, at: [0.48, 0.25], move: 0.8}]},
        ],
      },
      {
        cells: [
          {id: 'tacito', w: 1.05, cue: A('tacito', -0.3), node: {k: 'doc', head: 'TÁCITO · ANALES 15.44', title: 'Lo que les hizo', t0: A('tacito', -0.2), lines: [{text: 'un historiador romano, no cristiano', t: A('tacito', 0.4)}], bars: 5, barsAt: A('cruel', -0.3), stamps: [{text: 'NO LO REPETIREMOS', t: A('repetir', 0.1), at: [0.5, 0.7], rot: -8, color: TRA, size: 0.75}]}},
          {id: 'vete', w: 1.45, src: '5-06', focus: [0.55, 0.4], cue: A('tradAntigua'), fx: [{kind: 'glow', at: [0.07, 0.3], r: 0.05, strength: 0.7}, {kind: 'glow', at: [0.97, 0.5], r: 0.04, strength: 0.6}], visits: [{t: A('rogaron', -0.3), z: 1.35, at: [0.5, 0.3], move: 1.0}]},
        ],
      },
    ],
    bubbles: [{panel: 'vete', at: [0.24, 0.14], tail: [0.38, 0.3], text: 'Vete, Pedro. Sálvate.', t: A('rogaron', 0.1), width: 560}],
    boxes: [
      {panel: 'incendio', corner: 'tl', text: 'Roma. Julio del año 64.', t: A('incendio', 0.2), width: 820},
      {panel: 'vete', corner: 'br', text: 'Una tradición muy antigua.', t: A('tradAntigua', 0.4), width: 760},
    ],
  },
  {
    tab: TAB10,
    rows: [
      {
        cells: [
          {id: 'huye', w: 1.4, src: '5-07', focus: [0.6, 0.45], cue: A('huyoOtra'), fx: [{kind: 'embers', at: [0.4, 0.32], w: 0.4, n: 18, h: 0.3}], visits: [{t: A('saliendo', -0.2), z: 1.3, at: [0.66, 0.35], move: 1.6}]},
          {id: 'alguien', w: 1.4, src: '5-08', focus: [0.55, 0.45], cue: A('alguien'), fx: [{kind: 'glow', at: [0.78, 0.48], r: 0.14, strength: 0.7, color: 'rgba(255,236,170,0.9)'}, {kind: 'motes', box: [0.66, 0.2, 0.25, 0.65], n: 20}], visits: [{t: A('eraJesus', -0.75), z: 1.55, at: [0.76, 0.48], move: 1.2}]},
        ],
      },
      {
        cells: [
          {id: 'adonde', w: 1.3, src: '5-09', focus: [0.45, 0.4], cue: A('adonde', -0.1), breakout: {at: A('adonde', 0.15), push: 0.08}},
          {id: 'vuelta', w: 1.4, src: '5-10', focus: [0.6, 0.4], cue: A('parado', -0.1), visits: [{t: A('dioVuelta', -0.4), z: 1.35, at: [0.68, 0.3], move: 1.2}]},
        ],
      },
    ],
    bubbles: [
      {panel: 'adonde', at: [0.8, 0.18], tail: [0.62, 0.36], text: 'Señor, ¿adónde vas?', t: A('adonde', 0.05), until: A('voy', -0.25), width: 560},
      {panel: 'adonde', at: [0.8, 0.18], tail: [1.02, 0.4], text: 'Voy a Roma… a que me crucifiquen otra vez.', t: A('voy'), width: 640},
    ],
    boxes: [
      {panel: 'alguien', corner: 'tl', text: 'Era Jesús.', t: A('eraJesus'), width: 520},
      {panel: 'vuelta', corner: 'bl', text: 'Y dio la vuelta.', t: A('dioVuelta', 0.2), width: 640},
    ],
  },
  {
    tab: TAB10,
    rows: [
      {
        cells: [
          {id: 'llevan', w: 1.35, src: '5-11', focus: [0.5, 0.4], cue: A('loArrestaron'), visits: [{t: A('condenaron', -0.2), z: 1.3, at: [0.5, 0.3], move: 1.0}]},
          {id: 'origenes', w: 1.1, cue: A('origenes', -0.4), node: {k: 'quote', text: 'Pidió que lo crucificaran cabeza abajo.', ref: 'Orígenes, en Eusebio', t: A('unaSolaCosa', -0.2), t1: A('cabezaAbajo', 0.6), stamp: {text: 'TRADICIÓN', t: A('porQue10', -0.1), color: TRA}}},
        ],
      },
      {
        cells: [
          {id: 'fuegoMirror', w: 1, src: '2-03', focus: [0.75, 0.4], zoom: 1.35, duo: A('ultimaVez', -0.5), cue: A('ultimaVez')},
          {id: 'novez', w: 1.55, src: '5-12', focus: [0.45, 0.35], cue: A('estaVez', -0.9), visits: [{t: A('estaVez', -0.3), z: 1.35, at: [0.48, 0.28], move: 2.2}]},
        ],
      },
    ],
    boxes: [
      {panel: 'origenes', corner: 'bl', text: 'No se sentía digno de morir como su Señor.', t: A('digno', -0.6), width: 900},
      {panel: 'fuegoMirror', corner: 'bl', text: 'Dijo que no.', t: A('dijoQueNo', 0.05), width: 520},
    ],
    cards: [{panel: 'novez', at: [0.82, 0.64], t: A('nego', 0.3), photo: face('tc-pedro-anciano', 0.85, 0.32, 2.8), lines: ['PEDRO', 'Roma · hacia el año 64', 'esta vez, no lo negó'], stamp: {text: 'BIBLIA + TRADICIÓN', at: A('nego', 1.1), color: TRA}, rotate: 4}],
  },
  {
    tab: TAB10,
    rows: [
      {
        cells: [
          {id: 'excava', w: 1.4, src: '5-13', focus: [0.45, 0.45], cue: A('anios40'), fx: [{kind: 'motes', box: [0.25, 0.25, 0.4, 0.5], n: 22}, {kind: 'glow', at: [0.31, 0.24], r: 0.05, strength: 0.7}], visits: [{t: A('tumbaSencilla', -0.4), z: 1.35, at: [0.55, 0.62], move: 1.2}]},
          {id: 'vaticano', w: 1, cue: A('altar'), node: {k: 'doc', head: 'BAJO SAN PEDRO', title: '1939 – 1949', t0: A('altar'), lines: [{text: 'Bajo el altar mayor.', t: A('altar', 0.3)}, {text: 'Una tumba muy sencilla.', t: A('tumbaSencilla', -0.2)}, {text: 'Un muro rojo.', t: A('muroRojo', -0.1), color: TRA}]}},
        ],
      },
      {h: 1.25, cells: [{id: 'muro', cue: A('muroRojo', 0.1), node: {k: 'wall', src: img('5-14'), t0: A('griego', -0.1), letters: 'ΠΕΤΡ ΕΝΙ', trans: '«Pedro está aquí»', tTrans: A('estaAqui', -0.05)}, visits: [{t: A('griego', -0.3), z: 1.35, at: [0.5, 0.42], move: 1.4}, {t: A('estaAqui', -0.3), z: 1.12, at: [0.5, 0.55], move: 1.0}]}]},
    ],
    boxes: [{panel: 'muro', corner: 'tl', text: 'Algunos expertos leen así:', t: A('leen', -0.1), width: 820}],
  },
]);

// =====================================================================================================
// XI · CIERRE · they never ran again
// =====================================================================================================

const TABC = 'YA NO HUYERON MÁS';
const S_END = board('end', B('once'), APO_SEC, [
  {
    tab: TABC,
    rows: [
      {
        cells: [
          {id: 'huyenFin', w: 1, src: '2-06', focus: [0.35, 0.55], zoom: 1.15, duo: B('once', 0.2), cue: B('once', 0.45), fx: [{kind: 'glow', at: [0.62, 0.13], r: 0.06, strength: 0.7}]},
          {id: 'yaNo', w: 1.55, src: '5-15', focus: [0.55, 0.45], cue: A('unoPorUno', -0.2), fx: [{kind: 'motes', box: [0.3, 0, 0.6, 0.5], n: 26}], visits: [{t: A('grecia11', 0.2), z: 1.12, at: [0.55, 0.55], move: 4.0}]},
        ],
      },
      {
        cells: [
          {id: 'mentira', w: 1.35, cue: A('mentira1', -0.6), node: {k: 'quote', text: 'Nadie muere por una mentira que él mismo inventó.', t: A('nadieMuere'), t1: A('invento', 0.3), dark: true}},
          {id: 'vivos', w: 1.2, src: '5-01', focus: [0.25, 0.4], zoom: 1.35, cue: A('ellosDijeron'), fx: [{kind: 'shimmer', box: [0.3, 0.2, 0.7, 0.45], n: 30}]},
        ],
      },
    ],
    boxes: [
      {panel: 'huyenFin', corner: 'bl', text: 'Una noche huyeron.', t: A('once', 0.4), width: 640},
      {panel: 'yaNo', corner: 'bl', text: 'Grecia. La India. Armenia. Roma.', t: A('grecia11'), width: 1000},
      {panel: 'vivos', corner: 'bl', text: 'Nunca se retractaron.', t: A('retractaron', -0.1), width: 720},
    ],
  },
  {tab: TABC, rows: [], extra: 'cta', cover: {at: A('siTu', -0.45), no: '', title: 'YO NO LO NIEGO', sub: 'Escríbelo en los comentarios', src: '5-15', focus: [0.6, 0.5], side: 'l'}},
]);

export const SEGS: Seg[] = [S_OPEN, S_1, S_2, S_3, S_5, S_6, S_7, S_8, S_9, S_10, S_END];

// =====================================================================================================
// SOUND: hand cues, music beds, room tone
// =====================================================================================================

// covers: a low hit and a soft reverse swell into each one (the whip)
for (const s of SEGS) {
  for (const pg of s.pages) {
    if (!pg.cover) continue;
    sfx(`${G}/reverse-swell-1.mp3`, pg.cover.at - 0.9, -12, 1.0, 0, 0.05, 0.05);
    sfx(`${G}/impacto-cine-1.mp3`, pg.cover.at, -9, 3.0, 0, 0.005, 1.2);
    sfx(`${G}/golpe-cine-3.mp3`, pg.cover.at + 0.75, -12, 2.0);
  }
}
// the story's hand cues
sfx(`${G}/fuego-aviva.mp3`, 0.05, -12, 4.0, 0, 0.3, 1.5);
sfx(`${G}/latido-profundo.mp3`, A('mujer', -0.05), -12, 2.0);
sfx(`${G}/campana-lejana.mp3`, A('gallo', -0.1), -16, 3.5, 0, 0.1, 1.5);
sfx(`${G}/viento-frio.mp3`, A('esaNoche', -0.3), -18, 5.0, 0, 0.8, 1.5);
sfx(`${G}/film-pasos-rapidos.mp3`, A('hombresSig', 0.1), -14, 3.0, 0, 0.1, 0.8);
sfx(`${G}/sub-drop.mp3`, A('todosHuyeron', -0.1), -8, 3.0);
sfx(`${G}/zumbido-shock.mp3`, A('soloUno', -0.2), -18, 3.0, 0, 0.2, 1.0);
sfx(`${G}/antorcha.mp3`, A('soldadosLlegaron', -0.3), -13, 4.0, 0, 0.2, 1.0);
sfx(`${G}/cerrojo.mp3`, A('escondidos', -0.1), -10, 1.5);
sfx(`${G}/multitud-celebra.mp3`, A('cincuenta', 0.2), -24, 5.0, 0, 0.6, 1.5);
sfx(`${G}/cadenas.mp3`, A('arrestaron', -0.05), -14, 2.0);
sfx(`${G}/monedas.mp3`, A('tiro', -0.05), -9, 2.5);
sfx(`${G}/el-coins-cascade-1.mp3`, A('treintaMonedas', -0.05), -16, 2.0);
sfx(`${G}/viento-cueva.mp3`, A('conEsas', -0.2), -18, 6.0, 0, 0.6, 1.5);
sfx(`${G}/piedra-arrastra.mp3`, A('suertes', -0.1), -14, 1.5);
sfx(`${G}/trueno-2.mp3`, A('trueno', -0.15), -9, 4.0, 0, 0.01, 1.5);
sfx(`${G}/copa-piedra.mp3`, A('puedenBeber', 0.2), -12, 1.5);
sfx(`${G}/golpe-veredicto.mp3`, A('santiagoPrimero', -0.05), -9, 3.0);
sfx(`${G}/cuerno-romano.mp3`, A('herodes', -0.1), -18, 3.0, 0, 0.1, 1.0);
sfx(`${G}/sv-cadena.mp3`, A('juntos', -0.1), -14, 2.0);
sfx(`${G}/campana-cielo.mp3`, A('caminoSantiago', -0.3), -20, 4.0, 0, 0.2, 1.5);
sfx(`${G}/puerta-pesada.mp3`, A('pedroSalvo', -0.4), -12, 2.5);
sfx(`${G}/pasos-arena.mp3`, A('despuesDeEso', 0.1), -16, 4.0, 0, 0.2, 1.0);
sfx(`${G}/ola-rompiendo.mp3`, A('patras', -0.3), -18, 4.0, 0, 0.3, 1.5);
sfx(`${G}/cuerda-barco.mp3`, A('ataron', -0.1), -14, 2.0);
sfx(`${G}/luz-revelacion.mp3`, A('senorMio', -0.4), -12, 3.0, 0, 0.1, 1.0);
sfx(`${G}/remo-agua.mp3`, A('cruzoMar', 0.1), -16, 3.0, 0, 0.2, 1.0);
sfx(`${G}/lanza-impacto.mp3`, A('lanza', -0.05), -18, 1.5);
sfx(`${G}/campana-templo.mp3`, A('basilica6', 0.1), -20, 4.0, 0, 0.1, 1.5);
sfx(`${G}/hacha-madera.mp3`, A('excavando', -0.1), -20, 1.0);
sfx(`${G}/piedra-arrastra.mp3`, A('tumbaF', -0.2), -12, 2.0);
sfx(`${G}/viento-recio.mp3`, A('armenia8', -0.3), -20, 4.0, 0, 0.5, 1.5);
sfx(`${G}/monedas.mp3`, A('mesa8', -0.1), -16, 1.5);
sfx(`${G}/pluma.mp3`, A('escribio8', 0.1), -10, 2.0);
sfx(`${G}/sub-drop.mp3`, A('menos', -0.05), -9, 3.0);
sfx(`${G}/trueno-1.mp3`, A('otroHijo', -0.1), -14, 3.0, 0, 0.01, 1.2);
sfx(`${G}/fuego-aviva.mp3`, A('aceite', -0.2), -14, 3.0, 0, 0.1, 1.0);
sfx(`${G}/ola-rompiendo.mp3`, A('patmos', -0.2), -18, 4.0, 0, 0.3, 1.5);
sfx(`${G}/copa-piedra.mp3`, A('copa9', 0.1), -11, 1.5);
sfx(`${G}/latido-profundo.mp3`, A('juanBebio', -0.05), -16, 2.0);
sfx(`${G}/ola-rompiendo.mp3`, A('orilla', -0.2), -20, 4.0, 0, 0.3, 1.5);
sfx(`${G}/fuego-aviva.mp3`, A('brasas1', -0.2), -14, 3.0, 0, 0.1, 1.0);
sfx(`${G}/ciudad-arde.mp3`, A('incendio', -0.3), -12, 6.0, 0, 0.4, 2.0);
sfx(`${G}/multitud-grito.mp3`, A('incendio', 0.6), -24, 3.0, 0, 0.3, 1.0);
sfx(`${G}/sv-pasos-sigilo.mp3`, A('saliendo', -0.1), -14, 3.0, 0, 0.1, 1.0);
sfx(`${G}/luz-revelacion.mp3`, A('alguien', 0.2), -12, 3.5, 0, 0.3, 1.2);
sfx(`${G}/zumbido-shock.mp3`, A('eraJesus', -0.6), -16, 2.5, 0, 0.1, 0.8);
sfx(`${G}/pasos-grava.mp3`, A('dioVuelta', 0.2), -12, 3.0, 0, 0.1, 1.0);
sfx(`${G}/cadenas.mp3`, A('loArrestaron', -0.05), -13, 2.0);
sfx(`${G}/golpe-veredicto.mp3`, A('estaVez', -0.05), -8, 3.0);
sfx(`${G}/pasos-madera.mp3`, A('anios40', 0.1), -18, 2.5);
sfx(`${G}/sub-drop.mp3`, A('once', -0.05), -10, 3.0);
sfx(`${G}/campana-cielo.mp3`, A('yoNo', -0.1), -12, 4.0, 0, 0.05, 2.0);

export const SFX = SFX_EVENTS.sort((a, b) => a.t - b.t);

const M = 'public/audio/music/gen';
const KM = 'public/kothon/audio/music';
export type Bed = {f: string; a: number; b: number; ss: number; db: number; fi: number; fo: number};
const bed = (f: string, a: number, b: number, db: number, fi = 1.2, fo = 1.6, ss = 0): Bed => ({f, a, b, ss, db, fi, fo});
/**
 * The score: one bed per stretch, crossfading. Levels are set loose here and levelled per file by the mixer
 * (each bed is normalised to −27 LUFS before its `db`). Silence before the twist and the payoff beats.
 */
export const BEDS: Bed[] = [
  bed(`${M}/patio-lamento.mp3`, 0, A('todosHuyeron', -0.3), 0, 0.4, 0.4),
  bed(`${KM}/lightless-dawn.mp3`, A('todosHuyeron', 0.4), A('paraEntender', -0.2), 0, 0.3, 1.2, 8),
  bed(`${M}/misterio.mp3`, A('paraEntender', -0.3), A('cincuenta', -0.2), -1, 1.0, 1.2),
  bed(`${M}/esperanza-crece.mp3`, A('cincuenta', -0.4), B('elPrimero', 0.2), -1, 0.8, 1.0),
  bed(`${KM}/sad-trio.mp3`, B('elPrimero', 0.6), B('aSantiago', 0.2), -1, 1.0, 1.0),
  bed(`${M}/juicio-oscuridad.mp3`, B('aSantiago', 0.6), A('maestro', -0.2), -1, 1.0, 1.0),
  bed(`${KM}/heartbreaking.mp3`, A('maestro', -0.4), A('noHabiaTerminado', -0.1), -1, 1.0, 1.0),
  bed(`${M}/tension-investigativa.mp3`, A('noHabiaTerminado', -0.3), A('despuesDeEso', -0.2), -1, 0.6, 0.8),
  bed(`${M}/viaje-travesia.mp3`, A('despuesDeEso', -0.3), B('andresFue', 0.2), 0, 0.6, 1.0),
  bed(`${M}/paz-pastoral.mp3`, B('andresFue', 0.6), A('tradDice5', -0.2), -1, 1.0, 1.0),
  bed(`${M}/lamento.mp3`, A('tradDice5', -0.4), B('aTomas', 0.2), -1, 1.0, 1.0),
  bed(`${M}/underscore-neutro-1.mp3`, B('aTomas', 0.6), A('ochoDias', -0.3), -1, 1.0, 0.8),
  bed(`${M}/maravilla-milagro.mp3`, A('ochoDias', -0.5), A('cruzoMar', -0.1), -1, 0.8, 1.0),
  bed(`${M}/viaje-travesia.mp3`, A('cruzoMar', -0.4), B('felipeEs', 0.2), -1, 1.0, 1.0, 20),
  bed(`${M}/tension-investigativa.mp3`, B('felipeEs', 0.6), B('deOtros', 0.2), -1, 1.0, 1.0, 30),
  bed(`${KM}/echoes-of-time-v2.mp3`, B('deOtros', 0.6), A('menos', -0.4), -1, 1.0, 0.5, 30),
  bed(`${M}/revelacion.mp3`, B('juan', 0.4), A('tertuliano', -0.3), -1, 0.6, 1.0),
  bed(`${M}/sv-musica-tension.mp3`, A('tertuliano', -0.5), A('patmos', -0.2), -1, 0.8, 1.0),
  bed(`${M}/amanecer.mp3`, A('patmos', -0.4), A('copa9', -0.3), -1, 1.0, 1.0),
  bed(`${M}/reflexion-final.mp3`, A('copa9', -0.5), B('yPedro', 0.2), -1, 1.0, 1.2),
  bed(`${M}/amanecer.mp3`, B('yPedro', 0.6), A('treinta10', -0.2), -2, 1.0, 1.0, 10),
  bed(`${M}/persecucion-tension.mp3`, A('treinta10', -0.4), A('tradAntigua', -0.2), -1, 0.8, 1.0),
  bed(`${KM}/lightless-dawn.mp3`, A('tradAntigua', -0.4), A('eraJesus', -0.5), -1, 1.0, 0.6, 120),
  bed(`${M}/giro-dramatico.mp3`, A('eraJesus', -0.2), A('dioVuelta', -0.3), -1, 0.4, 0.6),
  bed(`${KM}/despair-and-triumph.mp3`, A('dioVuelta', 0.3), A('anios40', -0.2), -1, 1.0, 1.2, 150),
  bed(`${M}/maravilla-milagro.mp3`, A('anios40', -0.4), B('once', 0.3), -1, 1.0, 1.2, 15),
  bed(`${M}/cierre-devocional.mp3`, B('once', 0.5), APO_SEC, 0, 1.2, 1.5),
];

/** room tone per place, under the music (levelled to −30 LUFS by the mixer) */
export const ROOM: Bed[] = [
  bed(`${G}/bed-fuego-patio.mp3`, 0, A('esaNoche', 0.2), 0, 0.3, 1.0),
  bed(`${G}/bed-huerto-olivos.mp3`, A('soldadosLlegaron', -0.4), A('diasSig', 0.2), -2, 0.8, 0.8),
  bed(`${G}/bed-multitud.mp3`, A('cincuenta', 0.0), A('respondieron', 0.2), -4, 1.0, 1.0),
  bed(`${G}/bed-templo-eco.mp3`, A('judas', -0.3), A('conEsas', 0.2), -4, 0.8, 0.8),
  bed(`${G}/bed-desierto-viento.mp3`, A('conEsas', -0.2), A('semanas', 0.2), -2, 0.8, 0.8),
  bed(`${G}/bed-sala-piedra.mp3`, A('herodes', -0.3), A('segunTrad3', 0.2), -4, 0.8, 0.8),
  bed(`${G}/bed-desierto-viento.mp3`, A('despuesDeEso', -0.2), A('andres4', 0.2), -2, 0.8, 0.8),
  bed(`${G}/bed-lago-galilea.mp3`, A('buscar', -0.4), A('todaLaVida', 0.2), -2, 0.8, 0.8),
  bed(`${G}/bed-mar-olas.mp3`, A('tradDice5', -0.2), B('aTomas', 0.2), -3, 0.8, 1.0),
  bed(`${G}/bed-barco-mar.mp3`, A('cruzoMar', -0.3), A('millones6', 0.2), -3, 0.8, 0.8),
  bed(`${G}/bed-montana-viento.mp3`, A('bartolome', -0.3), A('mateo8', 0.2), -3, 0.8, 0.8),
  bed(`${G}/bed-mar-olas.mp3`, A('patmos', -0.3), A('efeso', 0.2), -3, 0.8, 0.8),
  bed(`${G}/bed-lago-galilea.mp3`, A('resurreccion10', -0.4), A('treinta10', 0.2), -2, 0.8, 0.8),
  bed(`${G}/bed-noche-viento.mp3`, A('huyoOtra', -0.3), A('loArrestaron', 0.2), -3, 0.8, 0.8),
  bed(`${G}/bed-cueva-prision.mp3`, A('anios40', -0.2), B('once', 0.2), -4, 0.8, 0.8),
];

/** white flashes on the twist and payoff beats */
export const FLASHES: {t: number; len: number; k: number}[] = [
  {t: A('soloUno', 0.25), len: 0.35, k: 0.25},
  {t: A('menos', 0.15), len: 0.45, k: 0.35},
  {t: A('eraJesus', -0.05), len: 0.5, k: 0.35},
  {t: A('estaAqui', -0.05), len: 0.4, k: 0.3},
];
