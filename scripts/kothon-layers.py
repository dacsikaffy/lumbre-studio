"""
Kothon Files 2.5D, the clean way: rigid paper-cutout layers (a pop-up book), not per-pixel warping.
  1. depth (scripts/kothon-depth.py) only gives rough planes: label each pixel by depth band;
  2. the exact edge is found by watershed on the image itself, inside a band around each rough edge, so every cut
     follows the illustration's own colour edges (flat art = crisp, true outlines);
  3. each layer is cut with a 1 px choke + 0.8 px soft edge (no halo), holes inside a figure filled;
  4. the background behind the figures is filled with LaMa: whole image for the far interior, then sharp tiles along
     the edge band, the only part a moving layer ever reveals.
Output: <outdir>/L0.jpg (background), L1.png … (RGBA, full size, nearest last), layers.json.
Usage: python3 scripts/kothon-layers.py img.jpg depth.png outdir c1 [c2 …]   (depth cut points, 0–1 nearness)
       [--band 28] [--minarea 4000] [--keep x,y:k …] (force the component at image point x,y (0–1) into layer k)
"""
import sys, os, json, cv2, numpy as np, onnxruntime as ort
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pos = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {a.split('=')[0][2:]: a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--') and '=' in a}
src, dpath, out = pos[:3]
cuts = [float(x) for x in pos[3:]]
BAND = int(opt.get('band', 28)); MINA = int(opt.get('minarea', 4000))
im = cv2.imread(src); H, W = im.shape[:2]
d = cv2.imread(dpath, -1).astype(np.float32) / 65535
N = len(cuts) + 1
ell = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))

# 1. rough labels by depth band, cleaned (closing, small specks merged into the layer behind)
rough = np.zeros((H, W), np.int32)
for k, c in enumerate(cuts):
  rough[d >= c] = k + 1
# magic wand: --wand=x,y:k[;x,y:k] takes the flat-colour region at image point (x, y) (0–1) into layer k (for a figure
# whose depth is too close to what is behind it, e.g. a dark silhouette against the back wall)
forced = []
for spec in filter(None, opt.get('wand', '').split(';')):
  xy, k = spec.split(':'); x, y = [float(v) for v in xy.split(',')]; k = int(k)
  ff = np.zeros((H + 2, W + 2), np.uint8)
  tol = int(opt.get('tol', 20))
  cv2.floodFill(cv2.GaussianBlur(im, (5, 5), 0).copy(), ff, (int(x * W), int(y * H)), 0, (tol,) * 3, (tol,) * 3, cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8) | 8)
  reg = cv2.dilate(ff[1:-1, 1:-1], ell(int(opt.get('rim', 12)))) > 0  # + the thin rim light on a silhouette's edge
  hi = cuts[k] if k < len(cuts) else 9
  rough[reg & (d < hi)] = k
  forced.append((reg & (d < hi), k))
  print('wand', spec, 'px', int(reg.sum()))
for k in range(N - 1, 0, -1):
  m = (rough >= k).astype(np.uint8)
  m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ell(6))
  n, lab, st, _ = cv2.connectedComponentsWithStats(m)
  good = np.zeros(n, bool); good[1:] = st[1:, 4] >= MINA
  m = good[lab]
  rough[(rough >= k) & ~m] = k - 1
  rough[m & (rough < k)] = k
# 2. markers: rough labels eroded away from every edge; the band in between is decided by watershed on the image
markers = np.zeros((H, W), np.int32)
for k in range(N):
  sure = cv2.erode((rough == k).astype(np.uint8), ell(BAND))
  markers[sure > 0] = k + 1
ws = cv2.watershed(cv2.GaussianBlur(im, (3, 3), 0), markers.copy())
lab = ws - 1
lab[lab < 0] = rough[lab < 0]  # watershed ridge pixels: take the rough label
# where the picture has no edge to follow (dark coat against a dark silhouette), watershed wanders: there, use the
# smooth depth outline instead. Edge strength = colour gradient, widened a little.
g = cv2.cvtColor(cv2.GaussianBlur(im, (5, 5), 0), cv2.COLOR_BGR2LAB).astype(np.float32)
gm = sum(np.abs(cv2.Sobel(g[..., c], cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(g[..., c], cv2.CV_32F, 0, 1)) for c in range(3))
strong = cv2.dilate((gm > float(opt.get('edge', 60))).astype(np.uint8), ell(4)) > 0
smooth = np.zeros_like(lab)
dsm = cv2.GaussianBlur(d, (0, 0), 4)
for k, c in enumerate(cuts):
  smooth[dsm >= c] = k + 1
lab = np.where(strong, lab, smooth)
# tidy: per layer, drop specks and smooth the outline a touch (median), keeping real corners
for k in range(N - 1, 0, -1):
  m = (lab >= k).astype(np.uint8) * 255
  m = cv2.morphologyEx(cv2.medianBlur(m, 9), cv2.MORPH_OPEN, ell(6)) > 127  # no thin slivers riding on a figure
  n, cl, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
  good = np.zeros(n, bool); good[1:] = st[1:, 4] >= MINA
  m = good[cl]
  lab[(lab >= k) & ~m] = k - 1
  lab[m & (lab < k)] = k
for reg, k in forced:  # wand regions are flat inside, so the depth fallback must not undo them
  lab[reg & (lab < k)] = k
# small pieces of a layer that sit mostly against the next nearer layer belong to it (the rim of an ear, a cuff)
for k in range(1, N - 1):
  n, cl, st, _ = cv2.connectedComponentsWithStats((lab == k).astype(np.uint8))
  for i in range(1, n):
    if st[i, 4] > 80000: continue
    comp = (cl == i).astype(np.uint8)
    ring = cv2.dilate(comp, ell(3)) - comp
    if (lab[ring > 0] > k).mean() > 0.3:
      lab[comp > 0] = k + 1
# fill holes inside each figure layer (no background showing through a coat)
for k in range(1, N):
  m = (lab >= k).astype(np.uint8) * 255
  ff = np.pad(m, 1).copy(); cv2.floodFill(ff, None, (0, 0), 128)
  inside = (ff[1:-1, 1:-1] == 0)
  lab[inside & (lab < k)] = k

# 3. LaMa fill
lama = ort.InferenceSession(os.path.join(ROOT, 'tools/depth/lama.onnx'))
def run(img, mask):
  ci = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (512, 512), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
  cm = (cv2.resize(mask, (512, 512), interpolation=cv2.INTER_NEAREST) > 127).astype(np.float32)
  r = lama.run(None, {'image': ci.transpose(2, 0, 1)[None], 'mask': cm[None, None]})[0][0].transpose(1, 2, 0)
  if r.max() <= 1.5: r = r * 255
  return cv2.resize(cv2.cvtColor(np.clip(r, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR), (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC)
def fill(img, hole):
  out = img.copy()
  g = run(out, hole)  # pass 1: whole frame, for context
  k = (hole > 0)[..., None]
  out = np.where(k, g, out)
  # pass 2: sharp tiles along the edge band (what a moving layer reveals)
  dist = cv2.distanceTransform((hole > 0).astype(np.uint8), cv2.DIST_L2, 5)
  ring = ((hole > 0) & (dist < int(opt.get("ring", 110)))).astype(np.uint8) * 255
  T, S = 640, 480
  for y in range(0, max(1, H - T + S), S):
    for x in range(0, max(1, W - T + S), S):
      y0, x0 = min(y, H - T), min(x, W - T)
      mc = ring[y0:y0 + T, x0:x0 + T]
      if mc.max() == 0: continue
      r = run(out[y0:y0 + T, x0:x0 + T], mc)
      kk = cv2.GaussianBlur((mc > 0).astype(np.float32), (0, 0), 2)[..., None]
      out[y0:y0 + T, x0:x0 + T] = (out[y0:y0 + T, x0:x0 + T] * (1 - kk) + r * kk).astype(np.uint8)
  return out

os.makedirs(out, exist_ok=True)
layers = []
for k in range(N):
  nearer = (lab > k).astype(np.uint8) * 255
  img = fill(im, cv2.dilate(nearer, ell(16))) if nearer.any() else im
  if k == 0:
    cv2.imwrite(os.path.join(out, 'L0.jpg'), img, [cv2.IMWRITE_JPEG_QUALITY, 94]); layers.append({'file': 'L0.jpg', 'z': float(np.median(d[lab == 0]))})
    continue
  m = (lab == k).astype(np.uint8)
  a = cv2.erode(m, ell(1)).astype(np.float32)  # 1 px choke: no fringe of the colour behind
  a = cv2.GaussianBlur(a, (0, 0), 0.8)
  # extend this layer's colours under its own soft edge so the edge never carries a dark/bright rim
  x0, y0, w, h = cv2.boundingRect(m)
  cv2.imwrite(os.path.join(out, f'L{k}.png'), np.dstack([img, (a * 255).astype(np.uint8)]))
  layers.append({'file': f'L{k}.png', 'z': float(np.median(d[lab == k])), 'box': [x0 / W, y0 / H, w / W, h / H]})
  print(f'L{k}', 'px', int(m.sum()), 'z', round(layers[-1]['z'], 2))
json.dump({'w': W, 'h': H, 'layers': layers}, open(os.path.join(out, 'layers.json'), 'w'), indent=1)
cv2.imwrite(os.path.join(out, 'labels.png'), (lab * (255 // max(1, N - 1))).astype(np.uint8))
