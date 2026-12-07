/**
 * FIRST FRAME · the cast around Leo (Dec 2026, "a world, not a room").
 *
 *   udm-vinyl   LEO         the host (VinylPerson.tsx): navy suit, loosened burgundy tie, gold watch, lime rim
 *   udm-young   YOUNG LEO   flashbacks, ~3 years earlier: charcoal hoodie (hood down), headphones round the neck,
 *                           hair, no stubble, a little tired. Same face, so viewers read "him, before".
 *   udm-guru    CHASE       the guru, Leo's foil (original character, never a real person): cream linen suit over a black
 *                           tee, gold chain, shades pushed up on bleached hair, white sneakers, a veneer grin.
 *                           His rim light is coral, the channel's colour for "what loses viewers".
 *
 * Every member is the same matte vinyl style (no outline, two-tone shading), so they share shots with Leo.
 */
import React from 'react';
import {ToonPerson, type Look, type ToonStyle} from '../../../characters/ToonPerson';
import {registerRigStyle} from '../../../characters/rigStyles';
import type {SilhouetteRigProps} from '../../../data/types';
import {UDM, VINYL_STYLE, makeDotFace} from './VinylPerson';

export const CORAL = '#FF6B5A';

export const YOUNG_LOOK: Look = {
  name: 'young-leo',
  top: '#4A4E58',
  sleeves: 'long',
  sleeveColor: '#4A4E58',
  bottom: '#36415E',
  shoes: '#EDEAE2',
  hair: '#17110F',
  defaultHair: 'short',
  accent: UDM.lime,
  extras: ['headphones'],
};

export const GURU_LOOK: Look = {
  name: 'guru',
  top: '#16171B',
  over: '#E6D8BE',
  sleeves: 'long',
  sleeveColor: '#E6D8BE',
  bottom: '#E6D8BE',
  shoes: '#F6F4EE',
  hair: '#D9B36A',
  defaultHair: 'slick',
  accent: '#E8C14A',
  extras: ['chain', 'shadesUp', 'watch', 'quiff'],
};

const YOUNG_STYLE: ToonStyle = {...VINYL_STYLE, look: YOUNG_LOOK, face: makeDotFace({lid: 0.12, smirk: 1}), chest: 1.08, hairSheen: undefined};
const GURU_STYLE: ToonStyle = {
  ...VINYL_STYLE,
  look: GURU_LOOK,
  skin: '#D99A6C',
  rimColor: CORAL,
  hairSheen: '#F4DDA0',
  chest: 1.12,
  face: makeDotFace({lid: 0, brow: 6.5, browLift: -5, smirk: 0, veneers: true, mouthW: 1.95}),
};

export const YoungLeo: React.FC<SilhouetteRigProps> = (props) => (
  <ToonPerson {...props} outfit={props.outfit === 'robe' || !props.outfit ? 'jacket-jeans' : props.outfit} headScale={props.headScale ?? 0.88} build={props.build ?? 'regular'} toonStyle={YOUNG_STYLE} />
);
export const Guru: React.FC<SilhouetteRigProps> = (props) => (
  <ToonPerson {...props} outfit={props.outfit === 'robe' || !props.outfit ? 'jacket-jeans' : props.outfit} headScale={props.headScale ?? 0.84} build={props.build ?? 'broad'} toonStyle={GURU_STYLE} />
);

registerRigStyle('udm-young', YoungLeo);
registerRigStyle('udm-guru', Guru);

export type CastId = 'leo' | 'young' | 'guru';
export const RIG_STYLE: Record<CastId, string> = {leo: 'udm-vinyl', young: 'udm-young', guru: 'udm-guru'};
/** Default resting face per character. */
export const BASE_EXPR = {leo: 'smug', young: 'worried', guru: 'smile'} as const;
