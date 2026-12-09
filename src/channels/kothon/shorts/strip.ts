/**
 * Kothon Shorts · the vertical comic scroll. One tall page of stacked panels (a webtoon strip) on the desk; the
 * ComicBoard camera lands on each panel at its cue and scrolls down the strip, so the panels below show as blue-pencil
 * sketches until the camera reaches them and the ink wipes in. Same vocabulary as the 16:9 episodes (breakouts,
 * duotone, cards, boxes, bubbles, code-drawn documents), framed for a 1080×1920 screen.
 * Data only (no React): the mix script bundles the Short's data module and reads the SFX it collects.
 */
import type {Bubble, CamKey, Card, Fx, NarrBox, SfxText} from '../comic/ComicBoard';
import type {NodeSpec} from '../ep04/nodes';

/** `back`: a deliberate return up the strip to a panel already passed (the payoff); otherwise that is flagged */
export type Visit = {t: number; z?: number; at?: [number, number]; move?: number; back?: boolean};
export type SPanel = {
  id: string;
  /** panel height in board px (the strip is PW wide; a 1400 × 1900 panel fills a phone screen) */
  h: number;
  src?: string;
  node?: NodeSpec;
  focus?: [number, number];
  zoom?: number;
  ar?: number;
  cue: number;
  /** framing the camera lands on at the cue (push / point), instead of the whole panel */
  land?: {z?: number; at?: [number, number]};
  visits?: Visit[];
  duo?: number;
  breakout?: {at: number; push?: number};
  fx?: Fx[];
  /** with the next panel(s) marked `beside`, a row of panels side by side (width weights `w`) */
  w?: number;
  beside?: boolean;
};
export type StripSpec = {tab?: string; panels: SPanel[]; bubbles?: Bubble[]; boxes?: NarrBox[]; sfx?: SfxText[]; cards?: Card[]};

export type BuiltPanel = Omit<SPanel, 'cue' | 'visits' | 'h' | 'w' | 'beside' | 'land'> & {x: number; y: number; w: number; h: number; ink?: number; src: string};
export type BuiltStrip = {w: number; h: number; tab?: string; panels: BuiltPanel[]; bubbles: Bubble[]; boxes: NarrBox[]; sfx: SfxText[]; cards: Card[]; keys: CamKey[]};
export type SfxEv = {f: string; t: number; db: number; d?: number; ss?: number; fi?: number; fo?: number};

export const PW = 1500;
const MARGIN = 50;
const GUT = 56;
const LEAD = 0.4; // the camera leaves this long before its word, lands just after it
export const G = 'public/audio/sfx/gen';
export const K = 'public/kothon/audio/sfx';

export const buildStrip = (spec: StripSpec, start: number, img: (id: string) => string, sfx: (e: SfxEv) => void): BuiltStrip => {
  // layout: rows top to bottom; a panel marked `beside` joins the previous one's row
  const rows: SPanel[][] = [];
  for (const p of spec.panels) {
    if (p.beside && rows.length) rows[rows.length - 1].push(p);
    else rows.push([p]);
  }
  const laid: (SPanel & {x: number; y: number; pw: number})[] = [];
  let y = MARGIN;
  for (const r of rows) {
    const ws = r.map((p) => p.w ?? 1);
    const avail = PW - 2 * MARGIN - GUT * (r.length - 1);
    const rh = Math.max(...r.map((p) => p.h));
    let x = MARGIN;
    r.forEach((p, i) => {
      const w = (avail * ws[i]) / ws.reduce((a, b) => a + b, 0);
      laid.push({...p, x, y, pw: w, h: rh});
      x += w + GUT;
    });
    y += rh + GUT;
  }
  const H = y - GUT + MARGIN;

  type KK = CamKey & {cue?: number; back?: boolean};
  const visits: KK[] = [];
  for (const p of laid) {
    visits.push({t: p.cue - LEAD, page: 0, to: p.id, cue: p.cue, z: p.land?.z, at: p.land?.at});
    for (const v of p.visits ?? []) visits.push({t: v.t, page: 0, to: p.id, z: v.z, at: v.at, move: v.move ?? 1.1, back: v.back});
  }
  visits.sort((a, b) => a.t - b.t);
  visits[0] = {...visits[0], t: start, move: 0};
  // a visit that lands after the camera has already moved on down the strip pulls it back up: only on purpose
  const order = new Map(laid.map((p, i) => [p.id, i]));
  let furthest = 0;
  for (const v of visits) {
    const o = order.get(v.to as string)!;
    if (o < furthest && !v.back) console.warn(`short strip: visit to ${v.to} at ${v.t.toFixed(2)} s comes after the camera reached a later panel`);
    furthest = Math.max(furthest, o);
  }
  const keys: CamKey[] = [];
  for (let i = 0; i < visits.length; i++) {
    const v = visits[i];
    const next = visits[i + 1];
    let move = v.move ?? 0.6;
    if (next && move > 0) move = Math.min(move, Math.max(0.28, next.t - v.t - 0.12));
    const {cue, back, ...k} = v;
    void cue;
    void back;
    keys.push({...k, move});
    // a scroll to another panel gets a swish
    if (i > 0 && v.to !== visits[i - 1].to) sfx({f: `${G}/whoosh-corte-${1 + (i % 2)}.mp3`, t: v.t - 0.04, db: -21, d: 0.8});
  }
  const firstCue = new Map<string, number>();
  for (const v of visits) if (v.cue !== undefined && !firstCue.has(v.to)) firstCue.set(v.to, v.cue);
  const panels: BuiltPanel[] = laid.map((p) => {
    const {cue: _c, visits: _v, beside: _b, pw, w: _w, land: _l, ...rest} = p;
    void _l;
    void _c;
    void _v;
    void _b;
    void _w;
    const fc = firstCue.get(p.id)!;
    const first = p.id === visits[0].to;
    return {...rest, w: pw, src: p.src ? (p.src.includes('/') ? p.src : img(p.src)) : '', ink: first ? undefined : fc - 0.55};
  });

  // auto sound, as in the episodes: cards clip on, boxes type, documents type and stamp, breakouts hit
  for (const c of spec.cards ?? []) {
    sfx({f: `${G}/papel-${1 + (Math.round(c.t * 10) % 3)}.mp3`, t: c.t, db: -6, d: 1.2});
    sfx({f: `${G}/maquina-escribir-1.mp3`, t: c.t + 0.35, db: -15, d: 1.3, fi: 0.02, fo: 0.3});
  }
  for (const b of spec.boxes ?? []) sfx({f: `${G}/maquina-escribir-2.mp3`, t: b.t, db: -17, d: Math.min(1.6, b.text.length / 28 + 0.2), fi: 0.02, fo: 0.25});
  for (const p of panels) {
    if (p.breakout) {
      sfx({f: `${G}/whoosh-cine-2.mp3`, t: p.breakout.at - 0.25, db: -13, d: 1.2});
      sfx({f: `${G}/impacto-cine-3.mp3`, t: p.breakout.at - 0.02, db: -12, d: 2.0, fi: 0.005, fo: 0.8});
    }
    if (p.node?.k === 'doc') {
      for (const l of p.node.lines ?? []) if (!l.bar) sfx({f: `${G}/maquina-escribir-${l.big ? 2 : 1}.mp3`, t: l.t, db: -16, d: Math.min(1.5, l.text.length / 26 + 0.15), fi: 0.02, fo: 0.2});
      if (p.node.title && p.node.t0 !== undefined) sfx({f: `${G}/maquina-escribir-2.mp3`, t: p.node.t0, db: -15, d: Math.min(1.4, p.node.title.length / 30 + 0.15), fi: 0.02, fo: 0.2});
      for (const s of p.node.stamps ?? []) {
        sfx({f: `${G}/sello-goma.mp3`, t: s.t - 0.04, db: -3, d: 1.0});
        sfx({f: `${G}/impacto-bajo-1.mp3`, t: s.t - 0.02, db: -12, d: 1.6});
      }
      for (const l of p.node.lines ?? []) if (l.hl !== undefined) sfx({f: `${G}/sd-marcador-trazo.mp3`, t: l.hl, db: -6, d: 0.8});
    }
  }
  return {w: PW, h: H, tab: spec.tab, panels, bubbles: spec.bubbles ?? [], boxes: spec.boxes ?? [], sfx: spec.sfx ?? [], cards: spec.cards ?? [], keys};
};
