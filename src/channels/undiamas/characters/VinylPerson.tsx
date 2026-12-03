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

/** The host: charcoal hoodie with lime drawstrings, black cap, white sneakers. One recurring character. */
export const HOST_LOOK: Look = {
  name: 'host',
  top: '#30343C',
  sleeves: 'long',
  sleeveColor: '#30343C',
  bottom: '#1F2228',
  shoes: '#ECECE6',
  hair: '#1C1716',
  defaultHair: 'short',
  accent: UDM.lime,
  extras: ['cap'],
};

const f = (n: number) => n.toFixed(1);

/** Dot eyes + short brows + small mouth. Reads at phone size; uses the shared expression presets. */
const DotFace: ToonStyle['face'] = ({cx, cy, t, view, spec, seed}) => {
  const {params: p, sinceChange} = faceAt(spec.expr ?? 'neutral', t);
  const blink = spec.blink === false ? 0 : autoBlink(t, seed, sinceChange);
  const gaze = spec.gaze === 'auto' || spec.gaze === undefined ? autoGaze(t, seed) : spec.gaze;
  const tq = view === 'threeQuarter';
  const ex = tq ? [-14, 30] : [-30, 30];
  const ey = cy - 10;
  const lid = Math.max(blink, p.lidTop * 0.6);
  const open = Math.max(p.mouthOpen, talkOpen(t, spec.talk ?? 0, seed));
  const mw = p.mouthW * 1.5;
  const mx = cx + (tq ? 10 : 0);
  const my = cy + 30;
  const curve = p.mouthCurve * 1.6;
  return (
    <g>
      {ex.map((dx, i) => {
        const x = cx + dx + gaze[0] * 5;
        const y = ey + gaze[1] * 4;
        const r = (tq && i === 0 ? 9.5 : 11) * (0.85 + 0.15 * p.pupil);
        const side = i === 0 ? -1 : 1;
        const tilt = p.browTilt * side + (i === 0 ? -p.browAsym : 0) * 0.6;
        const by = ey - 30 + p.browY * 1.6 - (i === 0 ? p.browAsym * 1.2 : 0);
        return (
          <g key={i}>
            {p.eyeHappy > 0.5 ? (
              <path d={`M ${f(x - r)} ${f(y + 3)} Q ${f(x)} ${f(y - r * 1.3)} ${f(x + r)} ${f(y + 3)}`} stroke={UDM.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
            ) : (
              <ellipse cx={x} cy={y} rx={r} ry={Math.max(1.6, r * 1.15 * (1 - lid))} fill={UDM.ink} />
            )}
            {p.eyeHappy <= 0.5 && lid < 0.6 && <circle cx={x + 3.5} cy={y - 4} r={2.6} fill="#FFFFFF" opacity={0.85} />}
            <path d={`M ${f(x - 13)} ${f(by)} L ${f(x + 13)} ${f(by)}`} transform={`rotate(${f(tilt)} ${f(x)} ${f(by)})`} stroke={UDM.ink} strokeWidth={5.5} strokeLinecap="round" />
          </g>
        );
      })}
      {open > 0.08 ? (
        <path d={`M ${f(mx - mw / 2)} ${f(my)} Q ${f(mx)} ${f(my + curve)} ${f(mx + mw / 2)} ${f(my)} Q ${f(mx)} ${f(my + curve + 6 + 18 * open)} ${f(mx - mw / 2)} ${f(my)} Z`} fill="#3A1A22" stroke={UDM.ink} strokeWidth={4} strokeLinejoin="round" />
      ) : (
        <path d={`M ${f(mx - mw / 2)} ${f(my - p.mouthTilt)} Q ${f(mx)} ${f(my + curve)} ${f(mx + mw / 2)} ${f(my + p.mouthTilt)}`} stroke={UDM.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
      {p.blush > 0.05 &&
        [-1, 1].map((s) => <ellipse key={s} cx={cx + s * 46 + (tq ? 8 : 0)} cy={cy + 14} rx={13} ry={7} fill="#FF7A6A" opacity={0.35 * p.blush} />)}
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
  rim: 0.5,
  rimColor: UDM.lime,
  rimWidth: 5,
  innerLight: false,
  specular: false,
  capStripes: false,
  capColor: '#111215',
  face: DotFace,
};

export const VinylPerson: React.FC<SilhouetteRigProps> = (props) => (
  <ToonPerson {...props} outfit={props.outfit === 'robe' || !props.outfit ? 'hoodie-jeans' : props.outfit} headScale={props.headScale ?? 1.35} build={props.build ?? 'broad'} toonStyle={VINYL_STYLE} />
);

registerRigStyle('udm-vinyl', VinylPerson);
