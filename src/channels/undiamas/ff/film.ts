/**
 * Film-look presets per set (visual upgrade, Dec 2026; `VISUAL_UPGRADE.md`). Passed to `LeoStage film={FILM[set]}`.
 * env = the colour the room bounces back (top / eye level / floor) plus its practical lights as hot spots.
 */
import type {FilmSpec} from '../../../world3d/film';
import type {Grade3D} from '../../../world3d/Stage3D';

export const FILM: Record<'udm-studio' | 'udm-studio-hero' | 'udm-street' | 'udm-street-hero' | 'udm-apartment' | 'udm-guru-stage', FilmSpec> = {
  'udm-guru-stage': {
    env: {top: '#1E0C24', horizon: '#6A2458', bottom: '#120A12', intensity: 0.55, spots: [
      {dir: [0, 0.25, -1], color: '#FF4FA0', size: 0.28, power: 0.9},
      {dir: [0, 1, 0.2], color: '#FFF0DC', size: 0.12, power: 0.8},
    ]},
    roughness: 0.62,
    lightBoost: 1.35,
    bloom: {intensity: 1.0, threshold: 0.68},
    ao: {radius: 0.6, intensity: 2.8},
  },
  'udm-street': {
    env: {top: '#10142A', horizon: '#3A2E36', bottom: '#0C0D12', intensity: 0.5, spots: [
      {dir: [-0.6, 0.6, -0.2], color: '#FFB060', size: 0.1, power: 0.9},
      {dir: [0.7, 0.6, -0.2], color: '#FFB060', size: 0.1, power: 0.7},
      {dir: [-0.3, 0.1, -1], color: '#C6FF3D', size: 0.06, power: 0.5},
    ]},
    roughness: 0.55,
    lightBoost: 1.35,
    bloom: {intensity: 1.05, threshold: 0.66},
    ao: {radius: 0.55, intensity: 2.6},
  },
  /** The hero street (`udm-street` variant `hero`): its lights are authored for this look. */
  'udm-street-hero': {
    env: {top: '#121630', horizon: '#3A2E3A', bottom: '#0C0D12', intensity: 0.45, spots: [
      {dir: [-0.6, 0.6, -0.2], color: '#FFB060', size: 0.1, power: 0.9},
      {dir: [0.7, 0.6, -0.2], color: '#FFB060', size: 0.1, power: 0.7},
      {dir: [0, 0.1, -1], color: '#FFD8A0', size: 0.3, power: 0.5},
    ]},
    roughness: 0.6,
    lightBoost: 1,
    bloom: {intensity: 0.95, threshold: 0.7},
    ao: {radius: 0.5, intensity: 3},
  },
  'udm-studio': {
    env: {top: '#121828', horizon: '#2C3450', bottom: '#120E0C', intensity: 0.55, spots: [
      {dir: [0, 0.15, -1], color: '#9FB8FF', size: 0.25, power: 0.8},
      {dir: [0.7, 0.2, -0.7], color: '#C6FF3D', size: 0.05, power: 0.5},
    ]},
    roughness: 0.7,
    lightBoost: 1.3,
    ao: {radius: 0.55, intensity: 2.6},
  },
  /** The hero studio (`udm-studio` variant `hero`): practical lights, screens and window as soft area lights. */
  'udm-studio-hero': {
    env: {top: '#141A2E', horizon: '#2E3654', bottom: '#1A120C', intensity: 0.45, spots: [
      {dir: [0, 0.25, -1], color: '#7A8ACC', size: 0.3, power: 0.6},
      {dir: [0.35, 0.3, -0.9], color: '#FFB870', size: 0.08, power: 0.8},
      {dir: [0.7, 0.3, -0.7], color: '#C6FF3D', size: 0.05, power: 0.5},
      {dir: [0.1, 0.9, -0.4], color: '#FFC890', size: 0.08, power: 0.6},
    ]},
    roughness: 0.7,
    lightBoost: 1,
    bloom: {intensity: 0.9, threshold: 0.72},
    ao: {radius: 0.45, intensity: 3},
    cast: {
      key: {color: '#F6E6D8', az: 315, shadow: '#2A2648', shade: 0.5, wrap: 70},
      rims: [
        {color: '#8AB0FF', az: 200, k: 0.85, width: 10},
        {color: '#C6FF3D', az: 350, k: 0.5, width: 7},
        {color: '#FFC080', az: 265, k: 0.45, width: 8},
      ],
    },
  },
  'udm-apartment': {
    env: {top: '#1A1C2A', horizon: '#3A3A48', bottom: '#14100C', intensity: 0.55, spots: [{dir: [-0.4, 0.3, -1], color: '#BFD4FF', size: 0.2, power: 0.7}]},
    roughness: 0.78,
    lightBoost: 1.3,
    ao: {radius: 0.5, intensity: 2.8},
  },
};

/** The film grade over set + characters: lifted, slightly warm blacks, soft vignette, fine grain. */
export const FILM_GRADE: Grade3D = {vignette: 0.42, grain: 0.07, contrast: 1.04, saturation: 1.06, lift: '#2A1424', liftOpacity: 0.025};
