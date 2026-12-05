/** FILE 001 close-ups that blink (scripts/kothon-blink.py). box = patch position in the image (x, y, w, h, 0–1). */
export const BLINKS: Record<string, {dir: string; box: [number, number, number, number]}> = {
  'kothon/ep01/b1-05.jpg': {dir: 'kothon/ep01/blink/b1-05', box: [0.40988, 0.26367, 0.20603, 0.14844]},
  'kothon/ep01/b1-06.jpg': {dir: 'kothon/ep01/blink/b1-06', box: [0.51272, 0.30078, 0.16715, 0.11784]},
  'kothon/ep01/b2-12.jpg': {dir: 'kothon/ep01/blink/b2-12', box: [0.41424, 0.27083, 0.26199, 0.18164]},
  'kothon/ep01/b4-11.jpg': {dir: 'kothon/ep01/blink/b4-11', box: [0.36919, 0.37630, 0.26926, 0.12305]},
  'kothon/ep01/b5-06.jpg': {dir: 'kothon/ep01/blink/b5-06', box: [0.54724, 0.23763, 0.19004, 0.13086]},
  'kothon/ep01/b5-10.jpg': {dir: 'kothon/ep01/blink/b5-10', box: [0.41279, 0.29557, 0.16315, 0.12956]},
  'kothon/ep01/b6-13.jpg': {dir: 'kothon/ep01/blink/b6-13', box: [0.52217, 0.30273, 0.15807, 0.11328]},
};
