/**
 * FIRST FRAME · hand props, matte vinyl style (no outline, two-tone: a lit face and a shaded side toward the
 * room's graphite, a thin lime rim on the edge facing the monitors). Drawn in the character's local units with
 * (0, 0) at the hand's grip, so `Actor3D.held` places, scales and mirrors them with the character.
 *
 *   phone     generic black phone; the screen is a feed of vertical videos (no app branding)
 *   coffee    paper cup, lime sleeve, lid, a wisp of steam
 *   marker    whiteboard marker, lime cap
 *   notebook  black notebook with an elastic band and a lime ribbon
 *   mic       handheld stage mic (the guru)
 *   box       shipping box with tape (the dropshipping story)
 *
 * Use `heldProp('coffee', {x, y})` to get the `held` field; animate x/y for a sip or a raise.
 */
import React from 'react';
import type {Actor3D} from '../../../world3d/Stage3D';
import {UDM} from '../characters/VinylPerson';

const SHADE = 'rgba(14,15,20,0.32)';
const RIM = (d: string, w = 3) => <path d={d} stroke={UDM.lime} strokeWidth={w} fill="none" opacity={0.55} strokeLinecap="round" />;

export type PropKind = 'phone' | 'coffee' | 'marker' | 'notebook' | 'mic' | 'box';

export const PropArt: React.FC<{kind: PropKind; t?: number; glow?: number}> = ({kind, t = 0, glow = 1}) => {
  switch (kind) {
    case 'phone':
      return (
        <g transform="translate(0 -30)">
          <rect x={-26} y={-46} width={52} height={92} rx={10} fill="#111215" />
          <rect x={-22} y={-41} width={44} height={82} rx={7} fill="#1E2230" />
          {/* a scrolling feed of vertical videos */}
          <clipPath id="udm-phone-clip">
            <rect x={-22} y={-41} width={44} height={82} rx={7} />
          </clipPath>
          <g clipPath="url(#udm-phone-clip)">
            {[0, 1, 2].map((i) => {
              const y = -41 + i * 84 - ((t * 70) % 84);
              return (
                <g key={i}>
                  <rect x={-22} y={y} width={44} height={80} fill={['#3A4A80', '#7A3A5A', '#2E6A5A'][i]} />
                  <circle cx={0} cy={y + 30} r={11} fill="#F2D2B8" opacity={0.85} />
                  <rect x={-14} y={y + 56} width={28} height={5} rx={2.5} fill="#FFFFFF" opacity={0.85} />
                </g>
              );
            })}
          </g>
          <rect x={-26} y={-46} width={14} height={92} rx={7} fill={SHADE} opacity={0.5} />
          {RIM('M 26 -36 L 26 36')}
          {/* screen light on the face */}
          <ellipse cx={0} cy={-170} rx={110} ry={130} fill="#9FC0FF" opacity={0.08 * glow} style={{mixBlendMode: 'screen'}} />
        </g>
      );
    case 'coffee':
      return (
        <g transform="translate(0 -18)">
          <path d="M -24 -38 L 24 -38 L 19 34 Q 0 39 -19 34 Z" fill="#F1EEE6" />
          <path d="M -22 -12 L 22 -12 L 20 14 L -20 14 Z" fill={UDM.lime} />
          <path d="M 0 -38 L 24 -38 L 19 34 Q 10 37 0 37 Z" fill={SHADE} opacity={0.6} />
          <rect x={-28} y={-48} width={56} height={11} rx={4} fill="#22242A" />
          <rect x={-20} y={-54} width={40} height={7} rx={3} fill="#22242A" />
          {RIM('M -24 -36 L -19 32', 2.5)}
          <path d={`M -4 -62 q ${8 + 3 * Math.sin(t * 2.1)} -14 0 -28 q -8 -12 2 -24`} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.28} strokeLinecap="round" />
        </g>
      );
    case 'marker':
      return (
        <g transform="rotate(-24)">
          <rect x={-8} y={-44} width={16} height={70} rx={6} fill="#ECECE6" />
          <rect x={-8} y={-44} width={16} height={22} rx={6} fill={UDM.lime} />
          <rect x={0} y={-44} width={8} height={70} rx={4} fill={SHADE} opacity={0.6} />
          <path d="M -5 26 L 5 26 L 2 36 L -2 36 Z" fill="#2A2D33" />
        </g>
      );
    case 'notebook':
      return (
        <g transform="translate(0 -20) rotate(-6)">
          <rect x={-36} y={-48} width={72} height={96} rx={6} fill="#C8A878" />
          <rect x={16} y={-48} width={20} height={96} rx={4} fill={SHADE} />
          <rect x={22} y={-48} width={5} height={96} fill="#2A2D33" />
          <rect x={-26} y={-30} width={36} height={14} rx={2} fill="#F4F1EA" opacity={0.9} />
          <path d="M -12 48 L -12 70 L -6 64 L 0 70 L 0 48 Z" fill={UDM.lime} />
          {RIM('M -36 -40 L -36 40')}
        </g>
      );
    case 'mic':
      return (
        <g transform="rotate(-16)">
          <path d="M -10 -30 L 10 -30 L 6 46 L -6 46 Z" fill="#1A1B20" />
          <circle cx={0} cy={-46} r={21} fill="#5A5E68" />
          <path d="M -15 -56 L 15 -56 M -19 -46 L 19 -46 M -15 -36 L 15 -36" stroke="#3A3E48" strokeWidth={2.5} />
          <circle cx={6} cy={-46} r={21} fill={SHADE} opacity={0.5} />
          <rect x={-10} y={-24} width={20} height={6} fill="#E8C14A" />
        </g>
      );
    case 'box':
      return (
        <g transform="translate(0 -10)">
          <rect x={-66} y={-52} width={132} height={98} rx={4} fill="#C99A62" />
          <path d="M -66 -52 L -40 -70 L 92 -70 L 66 -52 Z" fill="#E0B57A" />
          <path d="M 66 -52 L 92 -70 L 92 28 L 66 46 Z" fill="#9E7446" />
          <rect x={-12} y={-52} width={24} height={98} fill="#D8C9A8" opacity={0.85} />
          <path d="M 4 -70 L 28 -70 L 12 -52 L -12 -52 Z" fill="#E4D8BC" opacity={0.85} />
          <rect x={-56} y={0} width={34} height={22} rx={2} fill="#F4F1EA" />
          <path d="M -52 6 L -28 6 M -52 12 L -36 12" stroke="#6A6E78" strokeWidth={2} />
        </g>
      );
  }
};

/** Where each prop sits by default (body-local rig units from the feet; see `Actor3D.held`). */
export const PROP_GRIP: Record<PropKind, {x: number; y: number; hands: 'right' | 'both'}> = {
  phone: {x: 28, y: 430, hands: 'both'},
  coffee: {x: 74, y: 380, hands: 'right'},
  marker: {x: 92, y: 450, hands: 'right'},
  notebook: {x: 60, y: 360, hands: 'right'},
  mic: {x: 58, y: 520, hands: 'right'},
  box: {x: 20, y: 360, hands: 'both'},
};

/**
 * The `held` field for an actor. `lift` 0..1 moves it from the default grip toward the mouth (a sip, talking
 * into the mic) or up to show it (phone toward camera).
 */
export const heldProp = (kind: PropKind, t: number, o: {lift?: number; dx?: number; dy?: number} = {}): NonNullable<Actor3D['held']> => {
  const g = PROP_GRIP[kind];
  const lift = o.lift ?? 0;
  const toMouth = kind === 'coffee' || kind === 'mic' ? {x: 58, y: 548} : {x: g.x + 20, y: g.y + 140};
  return {
    node: <PropArt kind={kind} t={t} />,
    x: g.x + (toMouth.x - g.x) * lift + (o.dx ?? 0),
    y: g.y + (toMouth.y - g.y) * lift + (o.dy ?? 0),
    hands: g.hands,
    grip: kind === 'box' ? 62 : kind === 'phone' ? 22 : undefined,
    rot: kind === 'coffee' ? -14 * lift : 0,
  };
};
