/**
 * UN DÍA MÁS: the "vinyl toy" character style (Dec 2026, look "Night grind studio").
 *
 *   · matte, opaque skin and clothes (no glass, no inner light), no outline, no fine lines
 *   · soft two-tone shading toward the room's graphite, plus a lime rim from the monitor/neon side
 *   · big head (≈ 1:3 with headScale 1.35), chunky body, simple dot eyes with short brows
 *
 * It reuses the shared skeleton (poses, sitting, IK, walking) through ToonPerson + `toonStyle`, so every
 * camera and acting tool of the engine works unchanged. Actors pick it with `rig: {rigStyle: 'udm-vinyl'}`.
 */
import React from 'react';
import {ToonPerson, type Look, type ToonStyle} from '../../../characters/ToonPerson';
import {autoBlink, autoGaze, faceAt, talkOpen} from '../../../characters/Face';
import {registerRigStyle} from '../../../characters/rigStyles';
import type {SilhouetteRigProps} from '../../../data/types';

export const UDM = {
  graphite: '#16181D',
  wall: '#23262D',
  lime: '#C6FF3D',
  ink: '#121317',
  warm: '#FFB86B',
};

/**
 * The host (Dec 2026, "more money" direction): dark navy suit jacket open over a white shirt with a
 * loosened tie, white cuffs, gold watch and pocket square, charcoal trousers, black shoes, slicked-back
 * hair with a quiff, stubble. An operator at 2 a.m., not a kid's mascot.
 */
export const HOST_LOOK: Look = {
  name: 'host',
  top: '#EDEBE5',
  over: '#1B2233',
  sleeves: 'long',
  sleeveColor: '#1B2233',
  cuff: '#EDEBE5',
  bottom: '#1E2128',
  shoes: '#0E0F12',
  hair: '#17110F',
  defaultHair: 'slick',
  accent: '#D9A93A',
  accent2: '#2A1418',
  extras: ['collar', 'tie', 'watch', 'stubble', 'pocketSquare', 'quiff'],
};

const f = (n: number) => n.toFixed(1);

/**
 * Focused face: dark almond eyes under a heavy upper-lid line (half-lidded, locked in), thick low brows,
 * a smirk by default. Uses the shared expression presets, so `expr` / `talk` / blinks work as everywhere.
 */
export type DotFaceOpts = {
  /** Extra hood on the upper lid (0.04 = Leo's focused look; 0 = wide awake; 0.14 = tired). */
  lid?: number;
  /** Brow stroke width (Leo 8). */
  brow?: number;
  /** Brows sit this much higher (px, negative = higher). */
  browLift?: number;
  /** Default smirk tilt (Leo 3). */
  smirk?: number;
  /** Show a row of white teeth whenever the mouth smiles (the guru's veneers). */
  veneers?: boolean;
  /** Mouth width multiplier (Leo 1.7). */
  mouthW?: number;
};

export const makeDotFace = (o: DotFaceOpts = {}): NonNullable<ToonStyle['face']> => ({cx, cy, t, view, spec, seed}) => {
  const LID = o.lid ?? 0.04;
  const BROW = o.brow ?? 8;
  const LIFT = o.browLift ?? 0;
  const SMIRK = o.smirk ?? 3;
  const MW = o.mouthW ?? 1.7;
  const {params: p, sinceChange} = faceAt(spec.expr ?? 'smug', t);
  const blink = spec.blink === false ? 0 : autoBlink(t, seed, sinceChange);
  const gaze = spec.gaze === 'auto' || spec.gaze === undefined ? autoGaze(t, seed) : spec.gaze;
  const tq = view === 'threeQuarter';
  const ex = tq ? [-12, 30] : [-30, 30];
  const ey = cy - 8;
  // always a little hooded: this is what reads "adult, focused" instead of "cute"
  const lid = Math.min(1, Math.max(blink, LID + p.lidTop * 0.28 - (p.browY < -5 ? 0.04 : 0)));
  const open = Math.max(p.mouthOpen, spec.mouth !== undefined ? spec.mouth : talkOpen(t, spec.talk ?? 0, seed));
  const mw = p.mouthW * MW;
  const mx = cx + (tq ? 10 : 2);
  const my = cy + 34;
  const curve = p.mouthCurve * 1.3;
  const tilt = p.mouthTilt + SMIRK; // the smirk: one corner higher
  return (
    <g>
      {ex.map((dx, i) => {
        const x = cx + dx + gaze[0] * 4;
        const y = ey + gaze[1] * 3;
        const rx = tq && i === 0 ? 10 : 13;
        const ry = 10;
        const side = i === 0 ? -1 : 1;
        const bt = 8 + p.browTilt * 0.9; // inner end lower by default: intensity
        const by = ey - 22 + LIFT + p.browY * 1.4 - (i === 0 ? p.browAsym * 1.2 : 0);
        const lidY = y - ry + 2 * ry * lid;
        return (
          <g key={i}>
            {p.eyeHappy > 0.5 ? (
              <path d={`M ${f(x - rx)} ${f(y + 2)} Q ${f(x)} ${f(y - ry * 1.4)} ${f(x + rx)} ${f(y + 2)}`} stroke={UDM.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
            ) : (
              <>
                <clipPath id={`udm-eye-${seed}-${i}`}>
                  <rect x={x - rx - 4} y={lidY} width={rx * 2 + 8} height={ry * 3} />
                </clipPath>
                <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={UDM.ink} clipPath={`url(#udm-eye-${seed}-${i})`} />
                {lid < 0.7 && <circle cx={x + 4} cy={Math.max(lidY + 3, y - 2)} r={2.4} fill="#FFFFFF" opacity={0.8} />}
                <path d={`M ${f(x - rx - 3)} ${f(lidY + 1)} Q ${f(x)} ${f(lidY - 3)} ${f(x + rx + 3)} ${f(lidY + 1)}`} stroke={UDM.ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
              </>
            )}
            <path d={`M ${f(x - 16)} ${f(by)} Q ${f(x)} ${f(by - 5)} ${f(x + 16)} ${f(by)}`} transform={`rotate(${f(bt * side)} ${f(x)} ${f(by)})`} stroke={UDM.ink} strokeWidth={BROW} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {/* nose: a small shadow, adults have noses */}
      <path d={`M ${f(cx + (tq ? 14 : 4))} ${f(cy + 4)} q 6 10 -2 14`} stroke="#000000" strokeOpacity={0.28} strokeWidth={4} fill="none" strokeLinecap="round" />
      {o.veneers && open <= 0.08 && curve > 1 ? (
        <path d={`M ${f(mx - mw / 2)} ${f(my - tilt / 2)} Q ${f(mx)} ${f(my + curve * 1.6 + 6)} ${f(mx + mw / 2)} ${f(my - tilt / 2 - tilt / 2)} Q ${f(mx)} ${f(my + curve * 0.6 - 2)} ${f(mx - mw / 2)} ${f(my - tilt / 2)} Z`} fill="#FFFFFF" stroke={UDM.ink} strokeWidth={4} strokeLinejoin="round" />
      ) : open > 0.08 ? (
        <path d={`M ${f(mx - mw / 2)} ${f(my - tilt / 2)} Q ${f(mx)} ${f(my + curve)} ${f(mx + mw / 2)} ${f(my + tilt / 2 - tilt)} Q ${f(mx)} ${f(my + curve + 6 + 16 * open)} ${f(mx - mw / 2)} ${f(my - tilt / 2)} Z`} fill="#3A1A22" stroke={UDM.ink} strokeWidth={4} strokeLinejoin="round" />
      ) : (
        <path d={`M ${f(mx - mw / 2)} ${f(my)} Q ${f(mx)} ${f(my + curve)} ${f(mx + mw / 2)} ${f(my - tilt)}`} stroke={UDM.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

export const VINYL_STYLE: ToonStyle = {
  look: HOST_LOOK,
  skin: '#C98E6A',
  outline: 0,
  lines: false,
  shade: 0.42,
  shadeColor: UDM.graphite,
  rim: 0.3,
  rimColor: UDM.lime,
  rimWidth: 3.5,
  innerLight: false,
  specular: false,
  capStripes: false,
  capColor: '#111215',
  face: makeDotFace(),
  limbs: 1.4,
  chest: 1.18,
  ears: true,
  hairSheen: '#5A4A44',
};

export const VinylPerson: React.FC<SilhouetteRigProps> = (props) => (
  <ToonPerson {...props} outfit={props.outfit === 'robe' || !props.outfit ? 'jacket-jeans' : props.outfit} headScale={props.headScale ?? 0.86} build={props.build ?? 'broad'} toonStyle={VINYL_STYLE} />
);

registerRigStyle('udm-vinyl', VinylPerson);
