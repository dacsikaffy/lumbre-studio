/**
 * Safe zones for vertical Shorts (Dec 2026, after «Autopilot» on a phone: captions at y 1690 sat under the title and
 * channel row, the right-side buttons covered lower-right labels, and the FRAME counter sat under the back arrow).
 * Masks live in `src/data/safe-zones.json` (shared with `scripts/safe-zone.mjs`, the QA check):
 *
 *   - keep text out of the top 200 px and the bottom 420 px (y > 1500);
 *   - between y 700 and 1700 keep text left of x 920 (the like / comment / share column);
 *   - keep 48 px from the left and right edges, and nothing cut off by the frame.
 *
 * Captions clamp themselves into the zone by default (`Captions safe`), so a beat that needs the lower screen moves its
 * graphic up instead of pushing the captions down. Check a render with `node scripts/safe-zone.mjs <CompId>`.
 */
import zones from '../../../data/safe-zones.json';

export const SAFE = zones.safe;
export const SAFE_ZONES = zones.platforms;

/** Caption font metrics (Inter Tight 900 at 88 px): line box and a rough average advance per character. */
const LINE = 92;
const ADV = 0.6 * 88;
const GAP = 22;
/** Caption box: centred a little left of the frame so a full line stays clear of the button column. */
export const CAP_BOX = {left: 64, right: 1080 - SAFE.buttonsX + 12};

/** Lines a caption chunk wraps to inside the caption box (an estimate from character counts). */
export const captionLines = (words: string[]) => {
  const width = 1080 - CAP_BOX.left - CAP_BOX.right;
  let lines = 1;
  let cur = 0;
  for (const w of words) {
    const ww = w.length * ADV;
    if (cur > 0 && cur + GAP + ww > width) {
      lines++;
      cur = ww;
    } else cur += (cur > 0 ? GAP : 0) + ww;
  }
  return lines;
};

/** Clamp a caption's vertical centre so the whole block sits between the top bar and the bottom mask. */
export const safeCaptionY = (y: number, lines: number) => {
  const half = (lines * LINE) / 2 + 8;
  return Math.max(SAFE.top + half, Math.min(SAFE.bottom - half, y));
};
