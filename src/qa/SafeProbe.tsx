/**
 * Safe-zone probe (Dec 2026). Renders nothing and does nothing unless the render's input props carry `safeProbe: true`,
 * which only `scripts/safe-zone.mjs` sets. Then, on every rendered frame, once fonts are ready, it measures every
 * visible piece of DOM text (opacity, `display`, `visibility` and clipping ancestors taken into account) and logs it as
 * `SAFEPROBE {"f":frame,"w":..,"h":..,"items":[{t, b:[x0,y0,x1,y1], cap}]}` for the script to check against the
 * platform UI masks. Text drawn inside the 3D canvas is not DOM and is not measured.
 *
 * Mark an element `data-safe-ignore` to leave it out (e.g. a deliberate edge-to-edge texture of words), and captions
 * `data-ff-caption` (the First Frame `Captions` does) so overlaps with graphic text are reported.
 */
import React, {useLayoutEffect} from 'react';
import {continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig} from 'remotion';

type Item = {t: string; b: [number, number, number, number]; cap: boolean};

const measure = (W: number, H: number): Item[] => {
  const out: Item[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const styles = new Map<Element, CSSStyleDeclaration>();
  const cs = (e: Element) => {
    let s = styles.get(e);
    if (!s) {
      s = getComputedStyle(e);
      styles.set(e, s);
    }
    return s;
  };
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const txt = (n.textContent ?? '').replace(/\s+/g, ' ').trim();
    const el = n.parentElement;
    if (!txt || !el || el.closest('script,style,title,[data-safe-ignore]')) continue;
    let op = 1;
    let clip = [-1e9, -1e9, 1e9, 1e9];
    let gone = false;
    for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
      const s = cs(a);
      if (s.display === 'none' || s.visibility === 'hidden') {
        gone = true;
        break;
      }
      op *= parseFloat(s.opacity || '1');
      const clips = a !== el && (s.overflow !== 'visible' || s.clipPath !== 'none');
      if (clips) {
        const r = a.getBoundingClientRect();
        // the composition's own frame-sized containers don't count: text pushed past the frame edge is what we look for
        if (!(r.left <= 1 && r.top <= 1 && r.right >= W - 1 && r.bottom >= H - 1)) clip = [Math.max(clip[0], r.left), Math.max(clip[1], r.top), Math.min(clip[2], r.right), Math.min(clip[3], r.bottom)];
      }
    }
    if (gone || op < 0.15) continue;
    const col = cs(el).color;
    if (/rgba\([^)]*,\s*0\)$/.test(col) && !(el instanceof SVGElement)) continue;
    range.selectNodeContents(n);
    const rects = Array.from(range.getClientRects()).filter((r) => r.width > 2 && r.height > 2);
    if (!rects.length) continue;
    let b: [number, number, number, number] = [Math.min(...rects.map((r) => r.left)), Math.min(...rects.map((r) => r.top)), Math.max(...rects.map((r) => r.right)), Math.max(...rects.map((r) => r.bottom))];
    b = [Math.max(b[0], clip[0]), Math.max(b[1], clip[1]), Math.min(b[2], clip[2]), Math.min(b[3], clip[3])];
    if (b[2] - b[0] < 2 || b[3] - b[1] < 2) continue;
    out.push({t: txt.slice(0, 48), b: b.map((v) => Math.round(v)) as Item['b'], cap: !!el.closest('[data-ff-caption]')});
  }
  return out;
};

const Probe: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  useLayoutEffect(() => {
    const h = delayRender(`safe-zone probe ${frame}`);
    let done = false;
    const finish = () => {
      if (!done) continueRender(h);
      done = true;
    };
    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!done) console.log('SAFEPROBE ' + JSON.stringify({f: frame, w: window.innerWidth, h: window.innerHeight, items: measure(width, height)}));
          finish();
        }),
      ),
    );
    return finish;
  }, [frame, width, height]);
  return null;
};

export const SafeProbe: React.FC = () => ((getInputProps() as {safeProbe?: boolean}).safeProbe ? <Probe /> : null);

/** Wraps a composition's component so the probe runs after it (its text is laid out by then). */
export function withSafeProbe<P extends object>(C: React.ComponentType<P>): React.FC<P> {
  const Wrapped: React.FC<P> = (p) => (
    <>
      <C {...p} />
      <SafeProbe />
    </>
  );
  Wrapped.displayName = `SafeProbe(${C.displayName ?? C.name})`;
  return Wrapped;
}
