/** FILE 002 close-ups that blink (scripts/kothon-blink.py). box = patch position in the image (x, y, w, h, 0–1). */
export const BLINKS: Record<string, {dir: string; box: [number, number, number, number]}> = {
  'kothon/ep02/b4-01.jpg': {dir: 'kothon/ep02/blink/b4-01', box: [0.47129, 0.23568, 0.16243, 0.14583]},
  'kothon/ep02/b5-05.jpg': {dir: 'kothon/ep02/blink/b5-05', box: [0.42587, 0.26432, 0.15153, 0.11458]},
  'kothon/ep02/b6-07.jpg': {dir: 'kothon/ep02/blink/b6-07', box: [0.39789, 0.29492, 0.20785, 0.13281]},
  'kothon/ep02/b6-10.jpg': {dir: 'kothon/ep02/blink/b6-10', box: [0.53997, 0.31641, 0.15080, 0.11133]},
};
