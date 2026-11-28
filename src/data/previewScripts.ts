import type {SceneSpec, SceneType, ScriptData} from './types';

/** Guion mínimo de 6s con una sola metáfora, para iterar cada componente en Remotion Studio. */
export const makePreviewScript = (type: SceneType, props: Record<string, unknown> = {}, seconds = 6): ScriptData => ({
  title: `Preview ${type}`,
  fps: 60,
  durationInSeconds: seconds,
  loop: {enabled: false, bridgeSeconds: 1},
  captions: [],
  verses: [],
  scenes: [{type, start: 0, end: seconds, props} as SceneSpec],
});

export const PREVIEWS: {id: string; type: SceneType; props?: Record<string, unknown>}[] = [
  {id: 'Preview-WeatherShield', type: 'weatherShield'},
  {id: 'Preview-RisingBarToCross', type: 'risingBarToCross'},
  {id: 'Preview-FragileVessel-Crack', type: 'fragileVessel', props: {mode: 'crack', level: 0.55}},
  {id: 'Preview-FragileVessel-Fill', type: 'fragileVessel', props: {mode: 'fill', initialCracks: 1, kintsugi: true}},
  {id: 'Preview-BlockedPrayerCeiling', type: 'blockedPrayerCeiling'},
  {id: 'Preview-SpeechProjectiles-Harsh', type: 'speechProjectiles', props: {mode: 'harsh'}},
  {id: 'Preview-SpeechProjectiles-Gentle', type: 'speechProjectiles', props: {mode: 'gentle'}},
  {id: 'Preview-SharedPainLink', type: 'sharedPainLink'},
];
