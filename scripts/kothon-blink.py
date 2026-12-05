"""
Kothon Files blinks: closed and half-closed eyelid patches for a Flow close-up, so a held face can blink.
Each eye is an almond given by centre and size (fractions of the image: cx, cy, w, h with w of width, h of height).
The lid is painted in the face's own colour sampled per column just above the eye's upper lash line (so the light and
shadow sides of a face both match), with a closed lash line in the lash colour. Patches are full-size RGBA crops.
Usage: python3 scripts/kothon-blink.py img.jpg outdir "cx,cy,w,h" ["cx,cy,w,h" …] [--lash=0.006] [--sag=0.62]
Writes outdir/blink-half.png, blink-closed.png and blink.json (crop box as image fractions).
"""
import sys, os, json, cv2, numpy as np
pos = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {a.split('=')[0][2:]: a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--')}
src, out = pos[0], pos[1]
eyes = [[float(v) for v in e.split(',')] for e in pos[2:]]
im = cv2.imread(src); H, W = im.shape[:2]
LASH = float(opt.get('lash', 0.006)); SAG = float(opt.get('sag', 0.62))
os.makedirs(out, exist_ok=True)
pad = 40
xs0 = min(int((cx - w * 0.75) * W) for cx, cy, w, h in eyes) - pad
xs1 = max(int((cx + w * 0.75) * W) for cx, cy, w, h in eyes) + pad
ys0 = min(int((cy - h * 1.6) * H) for cx, cy, w, h in eyes) - pad
ys1 = max(int((cy + h * 1.0) * H) for cx, cy, w, h in eyes) + pad
xs0, ys0, xs1, ys1 = max(0, xs0), max(0, ys0), min(W, xs1), min(H, ys1)

def almond(cx, cy, w, h, close):
  """Lid region for closure `close` (0 open … 1 closed): from the upper lid down to the descending lid edge."""
  X0, X1 = (cx - w / 2) * W, (cx + w / 2) * W
  n = 60
  xs = np.linspace(X0, X1, n)
  t = (xs - X0) / (X1 - X0)
  arc = np.sin(np.pi * t)
  top = cy * H - h / 2 * H * arc - LASH * H * 1.6 * arc   # above the upper lash line
  bot_open = cy * H + h / 2 * H * arc + 3
  edge = top + (cy * H + (SAG - 0.5) * h * H * arc - top) * close  # descending lid edge; closed = sagging line
  if close >= 0.999:
    edge = cy * H + (SAG - 0.5) * h * H * arc * 1.4
  return xs, top, edge, bot_open

for name, close in (('half', 0.55), ('closed', 1.0)):
  rgba = np.zeros((ys1 - ys0, xs1 - xs0, 4), np.uint8)
  for cx, cy, w, h in eyes:
    xs, top, edge, bot = almond(cx, cy, w, h, close)
    # lid colour per column: median of a short strip above the lash line
    lid = np.zeros((ys1 - ys0, xs1 - xs0, 3), np.float32)
    m = np.zeros((ys1 - ys0, xs1 - xs0), np.uint8)
    pts = np.concatenate([np.stack([xs, top - 2], 1), np.stack([xs[::-1], (edge if close < 1 else bot + 3)[::-1] + 2], 1)]) - [xs0, ys0]
    cv2.fillPoly(m, [pts.astype(np.int32)], 255)
    by0 = int((cy - h * float(opt.get('band0', 1.15))) * H); by1 = int((cy - h * 0.62) * H)
    band = im[max(0, by0):by1, int((cx - w * 0.4) * W):int((cx + w * 0.4) * W)].reshape(-1, 3).astype(np.float32)
    lit = band[band.sum(1) > 150]  # skip brow and lash ink unless the whole side is in shadow
    if len(lit) > 0.3 * len(band): band = lit
    _, lab, cen = cv2.kmeans(band, 2, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0), 3, cv2.KMEANS_PP_CENTERS)
    skin = cen[np.bincount(lab.ravel()).argmax()]
    # --lidat=<eye index>:x,y[;…] takes the lid colour from a chosen skin point instead (eye crossed by a shadow edge)
    for spec in filter(None, opt.get('lidat', '').split(';')):
      ei, xy = spec.split(':'); px, py = [float(v) for v in xy.split(',')]
      if int(ei) == eyes.index([cx, cy, w, h]):
        skin = np.median(im[int(py * H) - 6:int(py * H) + 6, int(px * W) - 6:int(px * W) + 6].reshape(-1, 3), 0)
    lid[:] = skin
    a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.0)
    # lash line along the lid edge: colour = darkest of the upper lash
    y0 = int(cy * H - h / 2 * H - LASH * H); x0 = int(cx * W)
    lashc = np.percentile(im[max(0, y0 - 8):y0 + 8, x0 - 20:x0 + 20].reshape(-1, 3), 3, axis=0)
    line = np.zeros_like(m)
    e = (edge if close < 1 else edge) - [0]
    cv2.polylines(line, [np.stack([xs - xs0, e - ys0], 1).astype(np.int32)], False, 255, max(2, int(LASH * H * 0.75)), cv2.LINE_AA)
    la = line.astype(np.float32)[..., None] / 255
    col = lid * (1 - la) + lashc * la
    alpha = np.maximum(a, line.astype(np.float32) / 255)
    keep = alpha > rgba[..., 3] / 255
    rgba[..., :3] = np.where(keep[..., None], np.clip(col, 0, 255), rgba[..., :3]).astype(np.uint8)
    rgba[..., 3] = np.maximum(rgba[..., 3], (alpha * 255).astype(np.uint8))
  cv2.imwrite(os.path.join(out, f'blink-{name}.png'), rgba)
json.dump({'box': [xs0 / W, ys0 / H, (xs1 - xs0) / W, (ys1 - ys0) / H]}, open(os.path.join(out, 'blink.json'), 'w'))
print('blink', out, [xs0, ys0, xs1, ys1])
