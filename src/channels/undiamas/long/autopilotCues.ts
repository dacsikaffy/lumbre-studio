/**
 * Sound cues for «Autopilot» (Short, 62.38 s; global seconds, word-timed from src/data/narration/udm-autopilot.json).
 * Rules (long/sound.ts): glue = pools only; accents ≤ 3 and ≥ 20 s apart; signatures ONE use each.
 * Audit: node scripts/sfx-audit.mjs src/channels/undiamas/long/autopilotCues.ts
 */
import {G, M, U, auditCues, resolveCues, type CueIn} from './sound';

export {auditCues};

const RAW: CueIn[] = [
  /* ── Chase on stage, the fly-back, Leo turns ── */
  {at: 0.0, s: G('sv-subboom'), vol: 0.32, note: 'frame-0 hit'},
  {at: 0.75, s: '@tick', vol: 0.22, note: 'punch-in cut'},
  {at: 2.55, s: '@whoosh', vol: 0.3, note: 'the fly-back starts'},
  {at: 3.85, s: G('multitud-celebra'), vol: 0.22, dur: 2.4, note: 'crowd cheers "full autopilot!"'},
  {at: 4.42, s: '@swish', vol: 0.26, note: 'Leo turns round'},
  {at: 5.2, s: '@thud', vol: 0.18, note: '"bought"'},

  /* ── 70 % in one second ── */
  {at: 8.45, s: '@whoosh', vol: 0.24, note: 'retention cliff in'},
  {at: 9.48, s: G('sub-drop'), vol: 0.3, note: '70% — impact'},
  {at: 11.8, s: '@thud', vol: 0.22, note: '"one second"'},
  {at: 12.85, s: '@swish', vol: 0.22, note: 'back to the aisle'},

  /* ── 01 the safe version ── */
  {at: 15.0, s: '@swell', vol: 0.2, endOn: true, note: 'chapter 01'},
  {at: 15.05, s: '@pop', vol: 0.26, note: 'chip'},
  {at: 16.8, s: '@tick', vol: 0.2, note: '"safe"'},
  {at: 17.55, s: '@whoosh', vol: 0.24, note: 'two videos in'},
  {at: 18.98, s: '@pop', vol: 0.24, note: 'same length'},
  {at: 19.84, s: '@pop', vol: 0.24, note: 'same tools'},
  {at: 20.35, s: '@swish', vol: 0.2, note: 'bars'},
  {at: 20.84, s: G('contador-1'), vol: 0.16, dur: 0.6, note: '2.4% rolls'},
  {at: 23.45, s: '@thud', vol: 0.24, note: '0.17'},
  {at: 25.3, s: G('sello-1'), vol: 0.4, note: '×14 stamp'},
  {at: 27.72, s: '@shine', vol: 0.22, note: '"story"'},

  /* ── 02 too many words ── */
  {at: 28.25, s: G('pasos-madera'), vol: 0.26, dur: 2.5, note: 'Leo walks up the aisle'},
  {at: 30.9, s: '@swell', vol: 0.2, endOn: true, note: 'chapter 02'},
  {at: 30.88, s: '@whoosh', vol: 0.24, note: 'cut to Chase babbling'},
  {at: 32.95, s: '@swish', vol: 0.2, note: 'text compare in'},
  {at: 35.4, s: '@thud', vol: 0.22, note: '28%'},
  {at: 36.8, s: '@swish', vol: 0.2},
  {at: 38.28, s: '@pop', vol: 0.26, note: '43'},
  {at: 39.06, s: '@shine', vol: 0.22, note: '51'},

  /* ── the twist: AUTO falls off ── */
  {at: 39.62, s: '@swish', vol: 0.2},
  {at: 41.28, s: '@whoosh', vol: 0.26, note: 'stage wide'},
  {at: 42.75, s: G('sv-riser-corto'), vol: 0.22, note: 'rises into "pilot"'},
  {at: 44.37, s: G('zumbido-shock'), vol: 0.22, dur: 0.5, note: 'LED glitch'},
  {at: 44.42, s: U('glitch-virtual-quick'), vol: 0.28},
  {at: 44.82, s: G('idolo-cae'), vol: 0.42, dur: 2.2, note: 'AUTO falls'},
  {at: 45.42, s: G('el-impact-cine-1'), vol: 0.36, note: 'AUTO lands — impact'},
  {at: 45.3, s: '@shine', vol: 0.24, note: 'PILOT turns lime'},
  {at: 48.94, s: '@thud', vol: 0.22, note: '"Nobody"'},

  /* ── the fix (street) ── */
  {at: 50.95, s: '@whoosh', vol: 0.26, note: 'out to the street'},
  {at: 51.15, s: G('film-calle-noche'), vol: 0.16, dur: 4.0, note: 'street ambience'},
  {at: 54.44, s: '@tick', vol: 0.24, note: '"judge" — phone tap'},
  {at: 55.1, s: '@swish', vol: 0.2, note: 'chat in'},
  {at: 55.24, s: U('keyboard'), vol: 0.22, dur: 2.3, note: 'typing the prompt'},
  {at: 57.6, s: M('el-send-1'), vol: 0.24, note: 'send'},
  {at: 57.85, s: '@paper', vol: 0.26, note: 'script page'},
  {at: 58.72, s: G('sv-tijera-snip'), vol: 0.34, note: '"cut"'},
  {at: 59.3, s: '@shine', vol: 0.2, note: 'the kept line glows'},
  {at: 60.25, s: '@swish', vol: 0.2, note: 'back to Leo'},
  {at: 61.95, s: '@whoosh', vol: 0.16, note: 'into the loop'},
];

export const CUES = resolveCues(RAW);
export const ALLOW = {};
