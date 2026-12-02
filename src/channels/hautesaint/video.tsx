/**
 * HauteSaint video assembly (character videos): a list of shots cut to the narration, joined by
 * house transitions, with captions and the print finish laid over the whole film.
 *
 * A shot is any component that draws a full frame from its own clock (`useCurrentFrame()` starts at 0):
 * the `*Shot` components in `scenes/`. `from` starts it partway into its own timeline.
 *
 * Transitions (the incoming shot's `in`), all in the channel's cut-paper language:
 * - cut: the default; most cuts should be hard cuts on a word.
 * - blinds: obsidian venetian slats close over the outgoing shot and open on the next.
 * - pillar: an obsidian pillar passes close to the lens and reveals the next shot behind it.
 * - fade: a slow cross-dissolve (sparingly: time passing).
 * - dip: down to ink and back up (a chapter break).
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions, emphasize, PLAYFAIR, type CaptionOpts, type CapWord, type CaptionStyle} from './captions';
import {easeIn, easeInOut, easeOut} from './characters/motion';
import {PaperFinish} from './finish';
import {HS} from './style';

export type Transition = {kind: 'cut' | 'blinds' | 'pillar' | 'fade' | 'dip'; dur?: number};

export interface ShotDef {
  comp: React.FC;
  /** Frames on screen (until the next shot's transition starts). */
  dur: number;
  /** Start this many frames into the shot's own timeline. */
  from?: number;
  /** Caption placement and label for this shot. */
  caption?: CaptionStyle;
  /** How this shot comes in. */
  in?: Transition;
  /** Print finish for this shot (dark rooms take a little less grain, a little more ink fibre). */
  finish?: {seed?: number; grain?: number; ink?: number};
}

const T_DEFAULT: Record<Transition['kind'], number> = {cut: 0, blinds: 28, pillar: 34, fade: 40, dip: 36};
const tdur = (t?: Transition) => (t ? (t.dur ?? T_DEFAULT[t.kind]) : 0);

/** Start frame of each shot and the total length. */
export const layout = (shots: ShotDef[]) => {
  const starts: number[] = [];
  let f = 0;
  shots.forEach((s) => {
    starts.push(f);
    f += s.dur;
  });
  // the last shot's transition window never extends the film
  return {starts, total: f};
};
export const videoLength = (shots: ShotDef[]) => layout(shots).total;

const W = 1080, H = 1920;

/** Venetian slats: `c` = 0 open … 1 closed. Top slats lead slightly, like a blind drawn by its cord. */
const Slats: React.FC<{c: number}> = ({c}) => {
  const n = 16, gap = H / n;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: n}, (_, i) => {
        const k = Math.max(0, Math.min(1, c * 1.25 - (i / n) * 0.25));
        const h = gap * k;
        return <rect key={i} x={0} y={i * gap + (gap - h) / 2} width={W} height={h + 0.5} fill={HS.obsidian} />;
      })}
    </svg>
  );
};

/** A near-lens pillar crossing right → left; returns its left x so the incoming shot can be revealed behind it. */
const PILLAR_W = 300;
const pillarX = (u: number) => W - easeInOut(u) * (W + PILLAR_W);
const Pillar: React.FC<{u: number}> = ({u}) => {
  const x = pillarX(u);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <rect x={x} y={0} width={PILLAR_W} height={H} fill={HS.obsidian} />
      <rect x={x + PILLAR_W - 18} y={0} width={18} height={H} fill={HS.espresso} />
    </svg>
  );
};

export const HSVideo: React.FC<{shots: ShotDef[]; words?: CapWord[]; audio?: string; captionDefault?: CaptionStyle; captionOpts?: CaptionOpts; signatureAt?: number; markers?: MarkerSpan[]}> = ({shots, words, audio, captionDefault, captionOpts, signatureAt, markers}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {starts} = layout(shots);
  const active = Math.max(0, starts.findIndex((s, i) => frame >= s && (i === shots.length - 1 || frame < starts[i + 1])));
  const capStyle = (t: number): CaptionStyle => {
    const f = t * fps;
    let i = 0;
    // a shot owns the captions from the middle of its incoming transition
    // (2 frames of tolerance: a phrase that opens on the cut belongs to the incoming shot)
    // (from the first frame of its transition: a phrase starting under a wipe belongs to the incoming shot)
    for (let k = 0; k < shots.length; k++) if (f + 2 >= starts[k]) i = k;
    return {...captionDefault, ...shots[i].caption};
  };
  return (
    <AbsoluteFill style={{background: HS.obsidian}}>
      {shots.map((s, i) => {
        const start = starts[i];
        const next = shots[i + 1];
        const tOut = next?.in?.kind && next.in.kind !== 'cut' ? tdur(next.in) : 0;
        const end = i === shots.length - 1 ? Infinity : start + s.dur + tOut;
        if (frame < start || frame >= end) return null;
        // this shot as the incoming one
        const tin = s.in && s.in.kind !== 'cut' ? tdur(s.in) : 0;
        const uIn = tin ? (frame - start) / tin : 1;
        // this shot as the outgoing one
        const uOut = tOut ? (frame - (start + s.dur)) / tOut : -1;
        let style: React.CSSProperties = {};
        if (uIn < 1 && s.in) {
          if (s.in.kind === 'fade') style = {opacity: easeInOut(uIn)};
          if (s.in.kind === 'blinds' || s.in.kind === 'dip') style = uIn < 0.5 ? {display: 'none'} : {};
          if (s.in.kind === 'pillar') {
            const x = pillarX(uIn) + PILLAR_W;
            style = {clipPath: `inset(0 0 0 ${Math.max(0, x)}px)`};
          }
        }
        if (uOut >= 0 && next?.in && (next.in.kind === 'blinds' || next.in.kind === 'dip') && uOut >= 0.5) style = {display: 'none'};
        return (
          <AbsoluteFill key={i} style={style}>
            <Sequence from={start - (s.from ?? 0)} layout="none">
              <s.comp />
            </Sequence>
          </AbsoluteFill>
        );
      })}
      {/* transition overlays */}
      {shots.map((s, i) => {
        if (!s.in || s.in.kind === 'cut' || i === 0) return null;
        const T = tdur(s.in);
        const u = (frame - starts[i]) / T;
        if (u < 0 || u >= 1) return null;
        if (s.in.kind === 'blinds') return <Slats key={i} c={u < 0.5 ? easeIn(u * 2) : 1 - easeOut(u * 2 - 1)} />;
        if (s.in.kind === 'pillar') return <Pillar key={i} u={u} />;
        if (s.in.kind === 'dip') return <AbsoluteFill key={i} style={{background: HS.obsidian, opacity: u < 0.5 ? easeInOut(u * 2) : 1 - easeInOut(u * 2 - 1)}} />;
        return null;
      })}
      {audio ? <Audio src={staticFile(audio)} /> : null}
      {markers?.map((m, k) => (frame >= m.f0 && frame < m.f1 ? <RuleMarker key={k} m={m} f={frame - m.f0} out={m.f1 - frame} /> : null))}
      {words ? <Captions words={words} style={capStyle} opts={captionOpts} /> : null}
      {signatureAt != null && frame >= signatureAt ? <Signature f={frame - signatureAt} /> : null}
      <PaperFinish {...(shots[active]?.finish ?? {})} />
    </AbsoluteFill>
  );
};

/* ───────────── numbered rules (Episode rules §3) ───────────── */

export interface Marker {
  /** The script word the rule begins on (matched in order, like beats). */
  at: string;
  numeral: string;
  name: string;
}
export type MarkerSpan = {f0: number; f1: number; numeral: string; name: string};

/** Resolve markers to frame spans: each holds until the next marker (the last one until `endWord`, or ~4 s). */
export const markerSpans = (words: CapWord[], markers: Marker[], fps = 60, endWord?: string): MarkerSpan[] => {
  const n = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
  let wi = 0;
  const at = (w: string) => {
    let j = wi;
    while (j < words.length && n(words[j].text) !== n(w)) j++;
    if (j >= words.length) throw new Error(`marker word "${w}" not found`);
    wi = j + 1;
    return Math.floor(words[j].start * fps) - 2;
  };
  const f0s = markers.map((m) => at(m.at));
  const endF = endWord ? at(endWord) : f0s[f0s.length - 1] + 4 * fps;
  return markers.map((m, k) => ({f0: f0s[k], f1: k + 1 < markers.length ? f0s[k + 1] : endF, numeral: m.numeral, name: m.name}));
};

/**
 * A rule marker above the running captions: a cream plate with the roman numeral, an ink label with the rule's
 * name in spaced capitals. It wipes in from the left on the rule's first word and holds for the whole rule.
 */
const RuleMarker: React.FC<{m: MarkerSpan; f: number; out: number}> = ({m, f, out}) => {
  const wipe = easeOut(Math.min(1, f / 12));
  const fade = Math.min(1, out / 8);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 186, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: fade, clipPath: `inset(-20% ${(1 - wipe) * 100}% -20% -2%)`}}>
        <div style={{display: 'flex', alignItems: 'stretch', fontFamily: PLAYFAIR}}>
          <div style={{background: HS.cream, color: HS.obsidian, fontWeight: 600, fontSize: 58, lineHeight: 1, padding: '14px 26px 16px', minWidth: 46, textAlign: 'center'}}>{m.numeral}</div>
          <div style={{background: HS.obsidian, color: HS.cream, fontWeight: 500, fontSize: 30, letterSpacing: '0.34em', padding: '0 26px 0 30px', display: 'flex', alignItems: 'center'}}>{m.name}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * The closing signature: the last image settles under a veil of ink, then a restrained letterspaced
 * HAUTESAINT and a short brass rule. Not an end card: no call to action, no logo animation.
 */
const Signature: React.FC<{f: number}> = ({f}) => {
  const veil = easeInOut(Math.min(1, f / 36)) * 0.84;
  const word = easeOut(Math.max(0, Math.min(1, (f - 14) / 30)));
  const rule = easeInOut(Math.max(0, Math.min(1, (f - 26) / 30)));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: HS.obsidian, opacity: veil}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{opacity: word, transform: `translateY(${(1 - word) * 10}px)`, fontFamily: PLAYFAIR, fontWeight: 500, fontSize: 46, letterSpacing: '0.46em', paddingLeft: '0.46em', color: HS.cream}}>HAUTESAINT</div>
        <div style={{marginTop: 26, width: 140 * rule, height: 2, background: HS.brass}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── a produced video: narration + script + shot list ───────────── */

/** Narration analysis (`src/data/narration/hs-<slug>.json`, written by `npm run hs:prep`). */
export interface NarrationData {
  durationSec: number;
  words: CapWord[];
  speech?: Array<{start: number; end: number}>;
  /** True when Whisper was unavailable and the words were spread over the speech segments (approximate). */
  approxWords?: boolean;
}

export interface HSVideoData {
  /** PascalCase id; the composition is `HS-<id>`. */
  id: string;
  slug: string;
  /** Tightened narration under public/ (e.g. `hautesaint/<slug>.mp3`). */
  audio: string;
  narration: NarrationData;
  /** The script as written, with `*emphasis*` marks. */
  script: string;
  shots: ShotDef[];
  captionDefault?: CaptionStyle;
  /** Opening words shown complete on frame 0 (the hook phrase). */
  hook?: number;
  /** Seconds the film runs past the narration: a held last image, then the signature. */
  tailSec?: number;
  /** Close on the HAUTESAINT signature (starts 0.5 s after the last word). */
  signature?: boolean;
  /** Bold headline for the hook (shown instead of the spoken hook words). */
  headline?: string;
  /** Numbered rule markers. */
  markers?: MarkerSpan[];
}

/** The film runs exactly as long as the tightened narration. */
export const videoFrames = (v: HSVideoData, fps = 60) => Math.max(1, Math.ceil((v.narration.durationSec + (v.tailSec ?? 0)) * fps));

export const HSVideoFromData: React.FC<{v: HSVideoData}> = ({v}) => {
  const words = React.useMemo(() => emphasize(v.narration.words, v.script), [v]);
  const sig = v.signature ? Math.round((v.narration.durationSec + 0.5) * 60) : undefined;
  return <HSVideo shots={v.shots} words={words} audio={v.audio} captionDefault={v.captionDefault} captionOpts={v.hook ? {hook: v.hook, headline: v.headline} : undefined} signatureAt={sig} markers={v.markers} />;
};

/* ───────────── shots anchored to words ───────────── */

export interface BeatCtx {
  /** Frame (relative to this shot's start) at which the next occurrence of `word` (after the beat's own word) starts. */
  wordAt: (word: string) => number;
}
export interface Beat {
  /** The script word the shot cuts in on (matched in order, case and punctuation ignored). */
  at: string;
  make: (ctx: BeatCtx) => Omit<ShotDef, 'dur'>;
}

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Turn word-anchored beats into a shot list: each shot starts a few frames before its word is spoken,
 * so re-timing the narration re-times the edit. The last shot runs to `totalFrames`.
 */
export const shotsFromBeats = (words: CapWord[], beats: Beat[], totalFrames: number, fps = 60, lead = 4): ShotDef[] => {
  let wi = 0;
  const starts: Array<{f: number; wi: number}> = beats.map((b, k) => {
    if (k === 0) return {f: 0, wi: 0};
    const target = norm(b.at);
    let j = wi;
    while (j < words.length && norm(words[j].text) !== target) j++;
    if (j >= words.length) throw new Error(`beat "${b.at}" not found after word ${wi}`);
    wi = j + 1;
    return {f: Math.max(0, Math.floor(words[j].start * fps) - lead), wi: j};
  });
  return beats.map((b, k) => {
    const f0 = starts[k].f;
    const f1 = k + 1 < beats.length ? starts[k + 1].f : totalFrames;
    const ctx: BeatCtx = {
      wordAt: (word) => {
        const t = norm(word);
        for (let j = starts[k].wi; j < words.length; j++) if (norm(words[j].text) === t) return Math.floor(words[j].start * fps) - f0;
        return 0;
      },
    };
    return {...b.make(ctx), dur: f1 - f0};
  });
};
