/**
 * REGISTRO DE SETS 3D (fase D). Cada set declara sus variantes (hora, clima, ocasión) y, por variante:
 * el nodo 3D, la niebla, la luz que reciben los personajes, el etalonaje y el sonido (camas de ambiente,
 * pasos, sala de la narración). Un plano elige `set` + `variant`; Video3D y sound3d leen todo de aquí.
 * Añadir un set = un archivo de set + una entrada aquí.
 */
import React from 'react';
import type {Grade3D} from './Stage3D';
import type {V3} from './core';
import {LIVING_ROOM, LivingRoomSet, type LivingVariant} from './LivingRoom';
import {PARK_LOOK, ParkSunsetSet, type ParkVariant} from './ParkSunset';
import {BEDROOM, BedroomSet, type BedroomVariant} from './Bedroom';
import {CAFE, CafeSet, cafeExtras, type CafeVariant} from './Cafe';
import {STREET, StreetSet, type StreetVariant} from './Street';
import {CAR, CarSet, type CarVariant} from './Car';
import {CHURCH, ChurchSet, churchExtras, type ChurchVariant} from './Church';
import {KITCHEN, KitchenSet, type KitchenVariant} from './Kitchen';
import {STUDIO, StudioSet, type StudioVariant} from '../channels/undiamas/sets/Studio';
import {StreetHeroSet} from '../channels/undiamas/sets/StreetHero';
import {StudioHeroSet} from '../channels/undiamas/sets/StudioHero';
import {STREET as UDM_STREET, StreetSet as UdmStreetSet} from '../channels/undiamas/sets/Street';
import {APARTMENT, ApartmentSet, type ApartmentVariant} from '../channels/undiamas/sets/Apartment';
import {GURU_STAGE, GuruStageSet} from '../channels/undiamas/sets/GuruStage';

export interface SetLook {
  fog: {color: string; near: number; far: number};
  light: {pos: V3; color: string; ambient: string; intensity?: number};
  grade: Grade3D;
  /** Sombras reales (fase E). Por defecto encendidas con suelo en y = 0; false donde el suelo no es plano. */
  shadows?: import('./polish').ShadowSpec | false;
  /** Bloom propio del set (cielos muy claros: umbral más alto). */
  bloom?: false | {threshold?: number; radius?: number; strength?: number};
}
/** Sombras efectivas de un set: las suyas o las de por defecto. */
export const shadowsOf = (L: SetLook) => (L.shadows === false ? undefined : (L.shadows ?? {}));
export interface SetSound {
  beds: {src: string; vol: number}[];
  steps: string[];
  /** Nivel de la capa de sala de la narración (0 = exterior). */
  room: number;
}
export interface SetDef {
  variants: readonly string[];
  node: (variant: string) => React.ReactNode;
  /** Objetos que tapan a los personajes (se dibujan otra vez encima de ellos). */
  fg?: (variant: string) => React.ReactNode;
  /** Sólo las luces del set (para iluminar en la capa fg lo que añade un plano). */
  lightsOnly?: (variant: string) => React.ReactNode;
  /** Figurantes (gente al fondo) por variante. */
  extras?: (variant: string) => (t: number) => import('./Stage3D').Actor3D[];
  look: (variant: string) => SetLook;
  sound: (variant: string) => SetSound;
}

const M = (f: string) => `audio/sfx/mix3d/${f}.mp3`;
const WOOD_STEPS = [M('paso-madera-1'), M('paso-madera-2'), M('paso-madera-3')];
const GRAVEL_STEPS = [M('paso-grava-1'), M('paso-grava-2'), M('paso-grava-3')];
const STONE_STEPS = [M('paso-piedra-1'), M('paso-piedra-2'), M('paso-piedra-3')];

export const SETS = {
  living: {
    variants: ['night', 'day'],
    node: (v: string) => <LivingRoomSet variant={v as LivingVariant} />,
    fg: (v: string) => <LivingRoomSet variant={v as LivingVariant} layer="fg" />,
    look: (v: string) =>
      v === 'day'
        ? {fog: {color: LIVING_ROOM.day.fog, near: 7, far: 16}, light: LIVING_ROOM.day.light, grade: {wash: '#FFC890', washOpacity: 0.05, vignette: 0.35}, bloom: {threshold: 0.8}}
        : {fog: {color: LIVING_ROOM.fog, near: 7, far: 16}, light: {pos: LIVING_ROOM.lamp, color: LIVING_ROOM.lampColor, ambient: LIVING_ROOM.ambient}, grade: {}},
    sound: (v: string) =>
      v === 'day'
        ? {beds: [{src: M('dawn-birds'), vol: 0.2}, {src: M('reloj-bed'), vol: 0.16}, {src: M('film-calle-noche'), vol: 0.06}], steps: WOOD_STEPS, room: 0.3}
        : {beds: [{src: M('reloj-bed'), vol: 0.32}, {src: M('bed-noche-viento'), vol: 0.22}], steps: WOOD_STEPS, room: 0.3},
  },
  park: {
    variants: ['sunset', 'dawn', 'stars'],
    node: (v: string) => <ParkSunsetSet variant={v as ParkVariant} />,
    look: (v: string) => {
      const L = PARK_LOOK[(v as ParkVariant) ?? 'sunset'] ?? PARK_LOOK.sunset;
      return {
        fog: {color: L.fog, near: 12, far: v === 'stars' ? 55 : 70},
        light: L.light,
        grade: v === 'stars' ? {wash: '#3A4AA0', washOpacity: 0.08, vignette: 0.6} : v === 'dawn' ? {wash: '#FFC8C0', washOpacity: 0.06, vignette: 0.35} : {wash: '#FF9A5A', washOpacity: 0.1, vignette: 0.45},
        // el cielo claro del amanecer no debe velar todo
        bloom: v === 'dawn' ? {threshold: 0.86} : undefined,
        shadows: {size: 10},
      };
    },
    sound: (v: string) =>
      v === 'stars'
        ? {beds: [{src: M('bed-noche-viento'), vol: 0.26}, {src: M('bed-montana-viento'), vol: 0.1}], steps: GRAVEL_STEPS, room: 0.06}
        : {beds: [{src: M('dawn-birds'), vol: v === 'dawn' ? 0.44 : 0.36}, {src: M('bed-montana-viento'), vol: 0.2}], steps: GRAVEL_STEPS, room: 0.06},
  },
  bedroom: {
    variants: ['night', 'dawn'],
    node: (v: string) => <BedroomSet variant={v as BedroomVariant} />,
    look: (v: string) => {
      const L = BEDROOM.look[(v as BedroomVariant) ?? 'night'] ?? BEDROOM.look.night;
      return {fog: {color: L.fog, near: 6, far: 14}, light: L.light, grade: v === 'dawn' ? {wash: '#FFB070', washOpacity: 0.1, vignette: 0.4} : {}};
    },
    sound: (v: string) =>
      v === 'dawn'
        ? {beds: [{src: M('dawn-birds'), vol: 0.3}, {src: M('bed-noche-viento'), vol: 0.08}], steps: WOOD_STEPS, room: 0.32}
        : {beds: [{src: M('reloj-bed'), vol: 0.26}, {src: M('bed-noche-viento'), vol: 0.18}], steps: WOOD_STEPS, room: 0.34},
  },
  cafe: {
    variants: ['day', 'rain'],
    node: (v: string) => <CafeSet variant={v as CafeVariant} />,
    fg: (v: string) => <CafeSet variant={v as CafeVariant} layer="fg" />,
    extras: (v: string) => cafeExtras(v as CafeVariant),
    look: (v: string) => {
      const L = CAFE.look[(v as CafeVariant) ?? 'day'] ?? CAFE.look.day;
      return {fog: {color: L.fog, near: 7, far: 18}, light: L.light, grade: v === 'rain' ? {wash: '#5A6AB0', washOpacity: 0.08, vignette: 0.55} : {wash: '#FFB070', washOpacity: 0.06, vignette: 0.4}, bloom: v === 'rain' ? undefined : {threshold: 0.8}};
    },
    sound: (v: string) =>
      v === 'rain'
        ? {beds: [{src: M('bed-lluvia-suave'), vol: 0.34}, {src: M('bed-multitud'), vol: 0.1}, {src: M('film-cubiertos'), vol: 0.12}], steps: WOOD_STEPS, room: 0.26}
        : {beds: [{src: M('bed-multitud'), vol: 0.16}, {src: M('film-cubiertos'), vol: 0.16}, {src: M('film-calle-noche'), vol: 0.06}], steps: WOOD_STEPS, room: 0.26},
  },
  street: {
    variants: ['night', 'rain', 'dusk'],
    node: (v: string) => <StreetSet variant={v as StreetVariant} />,
    /** Sólo luces: lo que un plano ponga delante (autobús, clima) se ilumina igual que en el set. */
    lightsOnly: (v: string) => <StreetSet variant={v as StreetVariant} layer="lights" />,
    look: (v: string) => {
      const L = STREET.look[(v as StreetVariant) ?? 'night'] ?? STREET.look.night;
      return {
        fog: {color: L.fog, near: 9, far: 26},
        light: L.light,
        grade: v === 'dusk' ? {wash: '#FF9A5A', washOpacity: 0.08, vignette: 0.45} : v === 'rain' ? {wash: '#4A5AA0', washOpacity: 0.1, vignette: 0.6} : {vignette: 0.55},
      };
    },
    sound: (v: string) =>
      v === 'rain'
        ? {beds: [{src: M('bed-lluvia-suave'), vol: 0.5}, {src: M('film-calle-noche'), vol: 0.12}], steps: STONE_STEPS, room: 0.04}
        : v === 'dusk'
          ? {beds: [{src: M('film-calle-noche'), vol: 0.24}, {src: M('dawn-birds'), vol: 0.14}], steps: STONE_STEPS, room: 0.04}
          : {beds: [{src: M('film-calle-noche'), vol: 0.3}, {src: M('bed-noche-viento'), vol: 0.16}], steps: STONE_STEPS, room: 0.04},
  },
  car: {
    variants: ['night', 'day'],
    node: (v: string) => <CarSet variant={v as CarVariant} />,
    fg: (v: string) => <CarSet variant={v as CarVariant} layer="fg" />,
    look: (v: string) => {
      const L = CAR.look[(v as CarVariant) ?? 'night'] ?? CAR.look.night;
      return {fog: {color: L.fog, near: 6, far: 22}, light: L.light, grade: v === 'night' ? {wash: '#3A5AB0', washOpacity: 0.1, vignette: 0.6} : {vignette: 0.4}, shadows: false};
    },
    sound: (v: string) =>
      v === 'night'
        ? {beds: [{src: M('bed-lluvia-suave'), vol: 0.4}, {src: M('low-drone'), vol: 0.16}], steps: WOOD_STEPS, room: 0.18}
        : {beds: [{src: M('low-drone'), vol: 0.16}, {src: M('film-calle-noche'), vol: 0.1}], steps: WOOD_STEPS, room: 0.18},
  },
  church: {
    variants: ['weekday', 'sunday', 'wedding'],
    node: (v: string) => <ChurchSet variant={v as ChurchVariant} />,
    // las bancas tapan a quien está sentado detrás (la capa fg respeta la profundidad de cada personaje)
    fg: (v: string) => <ChurchSet variant={v as ChurchVariant} layer="fg" />,
    extras: (v: string) => churchExtras(v as ChurchVariant),
    look: (v: string) => {
      const L = CHURCH.look[(v as ChurchVariant) ?? 'weekday'] ?? CHURCH.look.weekday;
      return {
        fog: {color: L.fog, near: 9, far: 24},
        light: L.light,
        grade: v === 'weekday' ? {wash: '#FFB070', washOpacity: 0.04, vignette: 0.45} : v === 'wedding' ? {wash: '#FFC8A0', washOpacity: 0.08, vignette: 0.4} : {vignette: 0.35},
        bloom: {threshold: 0.76},
      };
    },
    sound: (v: string) =>
      v === 'sunday'
        ? {beds: [{src: M('bed-multitud'), vol: 0.14}, {src: M('low-drone'), vol: 0.1}], steps: STONE_STEPS, room: 0.45}
        : v === 'wedding'
          ? {beds: [{src: M('bed-multitud'), vol: 0.1}, {src: M('dawn-birds'), vol: 0.08}], steps: STONE_STEPS, room: 0.45}
          : {beds: [{src: M('dawn-birds'), vol: 0.12}, {src: M('bed-noche-viento'), vol: 0.06}], steps: STONE_STEPS, room: 0.5},
  },
  kitchen: {
    variants: ['morning', 'evening'],
    node: (v: string) => <KitchenSet variant={v as KitchenVariant} />,
    fg: (v: string) => <KitchenSet variant={v as KitchenVariant} layer="fg" />,
    look: (v: string) => {
      const L = KITCHEN.look[(v as KitchenVariant) ?? 'morning'] ?? KITCHEN.look.morning;
      return {fog: {color: L.fog, near: 7, far: 16}, light: L.light, grade: v === 'morning' ? {wash: '#FFC890', washOpacity: 0.06, vignette: 0.35} : {wash: '#FF9A5A', washOpacity: 0.06, vignette: 0.5}, bloom: v === 'morning' ? {threshold: 0.8} : undefined};
    },
    sound: (v: string) =>
      v === 'morning'
        ? {beds: [{src: M('dawn-birds'), vol: 0.24}, {src: M('film-cubiertos'), vol: 0.1}], steps: STONE_STEPS, room: 0.3}
        : {beds: [{src: M('reloj-bed'), vol: 0.18}, {src: M('film-cubiertos'), vol: 0.12}, {src: M('bed-noche-viento'), vol: 0.08}], steps: STONE_STEPS, room: 0.3},
  },
  // ── Un Día Más (src/channels/undiamas/): the creator studio at 2 a.m. ──
  'udm-studio': {
    variants: ['night', 'dawn', 'hero'],
    node: (v: string) => (v === 'hero' ? <StudioHeroSet /> : <StudioSet variant={v as StudioVariant} />),
    look: (v: string) => {
      const L = STUDIO.look[(v as StudioVariant) ?? 'night'] ?? STUDIO.look.night;
      return {fog: {color: L.fog, near: 6, far: 15}, light: L.light, grade: v === 'dawn' ? {wash: '#FFB8C8', washOpacity: 0.06, vignette: 0.45} : {wash: '#3A4A80', washOpacity: 0.04, vignette: 0.4}, bloom: {threshold: 0.72}};
    },
    sound: (v: string) =>
      v === 'dawn'
        ? {beds: [{src: M('dawn-birds'), vol: 0.12}, {src: M('low-drone'), vol: 0.1}], steps: WOOD_STEPS, room: 0.22}
        : {beds: [{src: M('bed-lluvia-suave'), vol: 0.26}, {src: M('low-drone'), vol: 0.1}], steps: WOOD_STEPS, room: 0.22},
  },
  // ── First Frame (src/channels/undiamas/sets/): the world around the studio, Dec 2026 ──
  'udm-street': {
    variants: ['night', 'hero'],
    node: (v: string) => (v === 'hero' ? <StreetHeroSet /> : <UdmStreetSet />),
    look: () => ({fog: {color: UDM_STREET.look.night.fog, near: 6, far: 18}, light: UDM_STREET.look.night.light, grade: {wash: '#3A3A70', washOpacity: 0.05, vignette: 0.45}, bloom: {threshold: 0.7}}),
    sound: () => ({beds: [{src: M('bed-lluvia-suave'), vol: 0.3}, {src: M('film-calle-noche'), vol: 0.16}], steps: STONE_STEPS, room: 0.12}),
  },
  'udm-apartment': {
    variants: ['night', 'day'],
    node: (v: string) => <ApartmentSet variant={v as ApartmentVariant} />,
    look: (v: string) => {
      const L = APARTMENT.look[(v as ApartmentVariant) ?? 'night'] ?? APARTMENT.look.night;
      return {fog: {color: L.fog, near: 5, far: 12}, light: L.light, grade: v === 'day' ? {wash: '#C8D4E8', washOpacity: 0.06, vignette: 0.4, saturation: 0.9} : {wash: '#3A4060', washOpacity: 0.05, vignette: 0.5}, bloom: {threshold: 0.75}};
    },
    sound: (v: string) =>
      v === 'day'
        ? {beds: [{src: M('dawn-birds'), vol: 0.1}, {src: M('reloj-bed'), vol: 0.12}], steps: WOOD_STEPS, room: 0.18}
        : {beds: [{src: M('reloj-bed'), vol: 0.14}, {src: M('bed-lluvia-suave'), vol: 0.12}], steps: WOOD_STEPS, room: 0.18},
  },
  'udm-guru-stage': {
    variants: ['live'],
    node: () => <GuruStageSet />,
    look: () => ({fog: {color: GURU_STAGE.look.live.fog, near: 7, far: 20}, light: GURU_STAGE.look.live.light, grade: {wash: '#8A3A9A', washOpacity: 0.05, vignette: 0.5, saturation: 1.05}, bloom: {threshold: 0.66}}),
    sound: () => ({beds: [{src: M('bed-multitud'), vol: 0.16}, {src: M('low-drone'), vol: 0.08}], steps: WOOD_STEPS, room: 0.5}),
  },
} satisfies Record<string, SetDef>;

export type SetName = keyof typeof SETS;

/** Sonido de los recuerdos (cualquier set con `memory`). */
export const MEMORY_SOUND: SetSound = {beds: [{src: M('low-drone'), vol: 0.3}, {src: M('film-risas-lejanas'), vol: 0.22}], steps: WOOD_STEPS, room: 0.5};

export const setVariant = (set: SetName, variant?: string) => variant ?? SETS[set].variants[0];
