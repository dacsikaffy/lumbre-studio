/**
 * HauteSaint set kit: flat cut-paper architecture pieces in world units (floor y = 0, up −y).
 * Light: one hard key from the upper right through venetian blinds. Edges facing it are lit,
 * the others carry a crisp shadow line. No outlines, no gradients.
 */
import React from 'react';
import {poly, v, type V} from '../characters/geom';
import {HS} from '../style';

const rect = (x: number, y: number, w: number, h: number): V[] => [v(x, y), v(x + w, y), v(x + w, y + h), v(x, y + h)];
export const Rect: React.FC<{x: number; y: number; w: number; h: number; fill: string; opacity?: number}> = ({x, y, w, h, fill, opacity}) => <path d={poly(rect(x, y, w, h))} fill={fill} opacity={opacity} />;

/** Hash → [0, 1) for deterministic scatter. */
export const rnd = (i: number, s = 0) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A patch of venetian-blind sunlight: `n` parallel bands rising to the right (slope = rise per unit x),
 * inside the sheared window footprint [x, x + w] × [yTop, yBot]. `shift` slides the bands along the
 * light (animate it slowly: the sun moving).
 */
/** The band polygons of a blind-light patch (see BlindPatch). */
export const blindBands = (x: number, w: number, yTop: number, n: number, gap: number, thick: number, slope: number, shift = 0): V[][] =>
  Array.from({length: n}, (_, i) => {
    const y0 = yTop + i * gap + shift;
    // the light's footprint is sheared too: each band ends on a slanted window jamb
    const j = i * gap * 0.18;
    return [v(x - j, y0), v(x + w - j, y0 - w * slope), v(x + w - j, y0 - w * slope + thick), v(x - j, y0 + thick)];
  });

export const BlindPatch: React.FC<{x: number; w: number; yTop: number; n: number; gap: number; thick: number; slope: number; shift?: number; fill?: string; clip?: string}> = ({x, w, yTop, n, gap, thick, slope, shift = 0, fill = HS.cream, clip}) => (
  <g fill={fill} clipPath={clip ? `url(#${clip})` : undefined}>
    {blindBands(x, w, yTop, n, gap, thick, slope, shift).map((p, i) => (
      <path key={i} d={poly(p)} />
    ))}
  </g>
);

/** Recessed wall panel: shadow line on the top and left (under the lip), lit line bottom and right. */
export const Panel: React.FC<{x: number; y: number; w: number; h: number; t?: number; dark?: string; lit?: string}> = ({x, y, w, h, t = 7, dark = HS.wallDeep, lit = HS.cream}) => (
  <g>
    <path d={poly([v(x, y), v(x + w, y), v(x + w - t, y + t), v(x + t, y + t), v(x + t, y + h - t), v(x, y + h)])} fill={dark} />
    <path d={poly([v(x + w, y), v(x + w, y + h), v(x, y + h), v(x + t, y + h - t), v(x + w - t, y + h - t), v(x + w - t, y + t)])} fill={lit} />
  </g>
);

/**
 * Doorway into a dark room: moulded casing (lit right edge, shadow left), obsidian depth,
 * the near reveal catching a little light. `ajar` opens a warm cognac sliver (a lamp inside).
 */
/** `shut` 0 → 1 swings an ajar door closed (the warm sliver narrows to nothing, the leaf fills the opening). */
export const Doorway: React.FC<{x: number; w?: number; h?: number; ajar?: boolean; shut?: number; id: string}> = ({x, w = 470, h = 1200, ajar, shut = 0, id}) => {
  const c = 46;
  return (
    <g>
      {/* casing */}
      <Rect x={x - c} y={-h - c} w={w + 2 * c} h={h + c} fill={HS.ivory} />
      <Rect x={x - c} y={-h - c} w={10} h={h + c} fill={HS.wallDeep} />
      <Rect x={x + w + c - 9} y={-h - c} w={9} h={h + c} fill={HS.cream} />
      <Rect x={x - c} y={-h - c} w={w + 2 * c} h={9} fill={HS.cream} />
      <Rect x={x - 8} y={-h - 8} w={w + 16} h={8} fill={HS.wallDeep} />
      {/* the room */}
      <clipPath id={`${id}-in`}>
        <path d={poly(rect(x, -h, w, h))} />
      </clipPath>
      <Rect x={x} y={-h} w={w} h={h} fill={HS.obsidian} />
      <g clipPath={`url(#${id}-in)`}>
        {/* reveal: the jamb thickness on the left side catches the light */}
        <path d={poly([v(x, -h), v(x + 54, -h + 40), v(x + 54, 0), v(x, 0)])} fill={HS.espresso} />
        <path d={poly([v(x, -h), v(x + w, -h), v(x + w - 6, -h + 40), v(x + 54, -h + 40)])} fill={HS.roomLit} />
        {ajar ? (
          (() => {
            // the leaf is hinged on the right jamb; its free edge travels from 56 % across to the left jamb
            const e = x + w * 0.56 * (1 - shut) - 2 * shut;
            const sliver = 16 * (1 - shut);
            return (
              <g>
                <path d={poly([v(e, -h + 40 * (1 - shut)), v(x + w, -h + 6), v(x + w, 0), v(e, -6 * (1 - shut))])} fill={HS.espresso} />
                {/* panel mouldings appear as the leaf faces us */}
                {shut > 0.4 ? (
                  <g opacity={Math.min(1, (shut - 0.4) / 0.4)}>
                    <path d={poly([v(e + 40, -h + 90), v(x + w - 40, -h + 70), v(x + w - 40, -h + 560), v(e + 40, -h + 570)])} fill={HS.obsidian} />
                    <path d={poly([v(e + 40, -h + 640), v(x + w - 40, -h + 630), v(x + w - 40, -60), v(e + 40, -60)])} fill={HS.obsidian} />
                  </g>
                ) : null}
                {sliver > 0.5 ? <path d={poly([v(e - sliver, -h + 44), v(e, -h + 40), v(e, -6), v(e - sliver, -8)])} fill={HS.cognac} /> : null}
                <path d={poly([v(e + 40, -540), v(e + 62, -542), v(e + 62, -528), v(e + 40, -526)])} fill={HS.brass} />
              </g>
            );
          })()
        ) : null}
      </g>
    </g>
  );
};

/** Floating dust in the sun: tiny cream flecks drifting slowly up and left (seen against the dark). */
export const Motes: React.FC<{frame: number; x: number; w: number; yTop: number; h: number; n?: number; seed?: number; fill?: string}> = ({frame, x, w, yTop, h, n = 26, seed = 1, fill = HS.cream}) => (
  <g fill={fill}>
    {Array.from({length: n}, (_, i) => {
      const sp = 0.25 + rnd(i, seed) * 0.35;
      const px = x + ((rnd(i, seed + 1) * w - frame * sp * 0.6) % w + w) % w;
      const py = yTop + ((rnd(i, seed + 2) * h - frame * sp) % h + h) % h;
      const s = 1.6 + rnd(i, seed + 3) * 2;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / (40 + rnd(i, seed + 4) * 50) + i));
      return <rect key={i} x={px} y={py} width={s} height={s} opacity={tw} transform={`rotate(45 ${px} ${py})`} />;
    })}
  </g>
);

/** Museum frame with an abstract mid-century composition (Bass-like: one disc, one cut, one hairline). */
export const Artwork: React.FC<{x: number; y: number; w: number; h: number; variant?: 0 | 1; id: string}> = ({x, y, w, h, variant = 0, id}) => {
  const f = 20, m = 46;
  const ax = x + f + m, ay = y + f + m, aw = w - 2 * (f + m), ah = h - 2 * (f + m);
  return (
    <g>
      {/* picture light: a slim brass bar and its arm */}
      <Rect x={x + w / 2 - 4} y={y - 70} w={8} h={50} fill={HS.obsidian} />
      <Rect x={x + w / 2 - 70} y={y - 78} w={140} h={14} fill={HS.brass} />
      {/* frame: lit top/right, shadow bottom/left; cast shadow on the wall to the lower left */}
      <path d={poly([v(x - 14, y + 16), v(x, y + 16), v(x, y + h), v(x + w - 16, y + h), v(x + w - 16, y + h + 16), v(x - 14, y + h + 16)])} fill={HS.wallDeep} />
      <Rect x={x} y={y} w={w} h={h} fill={HS.obsidian} />
      <Rect x={x + 4} y={y} w={w - 4} h={5} fill={HS.espressoLit} />
      <Rect x={x + w - 5} y={y} w={5} h={h - 4} fill={HS.espressoLit} />
      <Rect x={x + f} y={y + f} w={w - 2 * f} h={h - 2 * f} fill={HS.ivory} />
      <clipPath id={`${id}-art`}>
        <path d={poly(rect(ax, ay, aw, ah))} />
      </clipPath>
      <Rect x={ax} y={ay} w={aw} h={ah} fill={HS.cream} />
      <g clipPath={`url(#${id}-art)`}>
        {variant === 0 ? (
          <>
            <circle cx={ax + aw * 0.58} cy={ay + ah * 0.4} r={aw * 0.3} fill={HS.oxblood} />
            <path d={poly([v(ax - 10, ay + ah * 0.98), v(ax + aw * 1.1, ay + ah * 0.36), v(ax + aw * 1.1, ay + ah + 10), v(ax - 10, ay + ah + 10)])} fill={HS.obsidian} />
            <Rect x={ax + aw * 0.14} y={ay + ah * 0.18} w={aw * 0.72} h={3} fill={HS.brass} />
          </>
        ) : (
          <>
            <Rect x={ax} y={ay} w={aw * 0.46} h={ah} fill={HS.obsidian} />
            <circle cx={ax + aw * 0.46} cy={ay + ah * 0.62} r={aw * 0.2} fill={HS.camel} />
            <path d={poly([v(ax + aw * 0.46, ay + ah * 0.62 - aw * 0.2), v(ax + aw * 0.46, ay + ah * 0.62 + aw * 0.2), v(ax + aw * 0.26, ay + ah * 0.62 + aw * 0.2), v(ax + aw * 0.26, ay + ah * 0.62 - aw * 0.2)])} fill={HS.oxblood} />
          </>
        )}
      </g>
      {/* mat bevel: thin shadow under the frame's top lip */}
      <Rect x={x + f} y={y + f} w={w - 2 * f} h={6} fill={HS.wallDeep} />
    </g>
  );
};

/** Slim mid-century console with a single bare branch in a black vase. */
export const Console: React.FC<{x: number; w?: number}> = ({x, w = 520}) => {
  const top = -560;
  return (
    <g>
      <path d={poly([v(x - 26, top + 22), v(x + w - 30, top + 22), v(x + w - 30, top + 60), v(x - 26, top + 60)])} fill={HS.wallDeep} />
      <Rect x={x} y={top} w={w} h={24} fill={HS.espresso} />
      <Rect x={x} y={top} w={w} h={6} fill={HS.roomLit} />
      {[[x + 30, -1], [x + w - 46, 1]].map(([lx, s], i) => (
        <path key={i} d={poly([v(lx, top + 24), v(lx + 16, top + 24), v(lx + 16 + s * 18, 0), v(lx + 6 + s * 18, 0)])} fill={HS.espresso} />
      ))}
      <Rect x={x + 20} y={top + 34} w={w - 40} h={8} fill={HS.espresso} />
      {/* vase */}
      <path d={poly([v(x + 330, top), v(x + 396, top), v(x + 404, top - 70), v(x + 386, top - 150), v(x + 376, top - 210), v(x + 350, top - 210), v(x + 340, top - 150), v(x + 322, top - 70)])} fill={HS.obsidian} />
      <path d={poly([v(x + 386, top - 150), v(x + 404, top - 70), v(x + 396, top), v(x + 384, top), v(x + 390, top - 72)])} fill={HS.espressoLit} />
      {/* branch: straight-cut twigs */}
      <g fill={HS.obsidian}>
        <path d={poly([v(x + 360, top - 205), v(x + 366, top - 205), v(x + 300, top - 560), v(x + 296, top - 558)])} />
        <path d={poly([v(x + 330, top - 380), v(x + 334, top - 378), v(x + 420, top - 500), v(x + 416, top - 502)])} />
        <path d={poly([v(x + 312, top - 470), v(x + 315, top - 468), v(x + 250, top - 610), v(x + 247, top - 609)])} />
        <path d={poly([v(x + 393, top - 462), v(x + 396, top - 460), v(x + 450, top - 470), v(x + 449, top - 474)])} />
      </g>
    </g>
  );
};
