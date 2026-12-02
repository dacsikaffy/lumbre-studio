/**
 * Registry of HauteSaint character videos. `npm run hs:prep` adds each new video here (keep the two
 * marker comments); every entry becomes the composition `HS-<Id>`.
 */
import type {HSVideoData} from '../video';
import {VIDEO as PricedToRefuse} from './priced-to-refuse';
// @hs-imports

export const HS_VIDEOS: HSVideoData[] = [
  PricedToRefuse,
  // @hs-list
];
