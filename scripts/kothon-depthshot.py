"""
Kothon Files 2.5D test renderer: one Flow image -> a short camera move with real depth (parallax), as an MP4.
Two layers, each moved per pixel by its own depth (so floors, walls and bodies move smoothly, never sliced):
  FG = whole figures/objects that stand out from their surroundings (depth minus a large-scale opening of depth,
       or plain depth > --t for close-ups), cut out with guided-filter edges;
  BG = the image with FG removed and filled by LaMa, moved by the smoothed background depth.
Usage: python3 scripts/kothon-depthshot.py img.jpg depth.png out.mp4 --sec 2.5 --focus .5,.45 --zoom 1.06,1.14
       [--t 0.42 | --open 260 --pop 0.08] [--amp 60] [--dolly 0.10] [--flat]
"""
import sys, os, argparse, subprocess, cv2, numpy as np, onnxruntime as ort
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('img'); ap.add_argument('depth'); ap.add_argument('out')
ap.add_argument('--sec', type=float, default=2.5); ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--focus', default='0.5,0.45'); ap.add_argument('--zoom', default='1.06,1.14')
ap.add_argument('--t', type=float, default=None, help='FG = depth > t')
ap.add_argument('--open', type=int, default=260, help='FG = depth - opening(depth, k px) > pop')
ap.add_argument('--pop', type=float, default=0.08)
ap.add_argument('--amp', type=float, default=60, help='lateral parallax, source px at nearness 1')
ap.add_argument('--dir', default='1,0.25', help='lateral direction x,y')
ap.add_argument('--dolly', type=float, default=0.10, help='extra zoom at nearness 1 over the shot')
ap.add_argument('--flat', action='store_true'); ap.add_argument('--cache', default=None)
a = ap.parse_args()

im = cv2.imread(a.img)
H, W = im.shape[:2]
d = cv2.imread(a.depth, -1).astype(np.float32) / 65535
guide = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
cache = a.cache or os.path.splitext(a.out)[0] + '.layers.npz'

def lama_fill(img, mask):
  lama = ort.InferenceSession(os.path.join(ROOT, 'tools/depth/lama.onnx'))
  out = img.copy()
  n, lab, stats, _ = cv2.connectedComponentsWithStats(mask)
  boxes = []
  for i in range(1, n):
    x, y, w, h, area = stats[i]
    if area < 50: continue
    m = int(max(w, h) * 0.3) + 48
    boxes.append([max(0, x - m), max(0, y - m), min(W, x + w + m), min(H, y + h + m)])
  changed = True
  while changed:
    changed = False
    for i in range(len(boxes)):
      for j in range(i + 1, len(boxes)):
        p, q = boxes[i], boxes[j]
        if p[0] < q[2] and q[0] < p[2] and p[1] < q[3] and q[1] < p[3]:
          boxes[i] = [min(p[0], q[0]), min(p[1], q[1]), max(p[2], q[2]), max(p[3], q[3])]; boxes.pop(j); changed = True; break
      if changed: break
  # big regions: overlapping tiles of <= 900 source px so the 512² model works at <= 1.8x down (keeps the flat shapes crisp)
  T, S = 900, 700
  tiles = []
  for x0, y0, x1, y1 in boxes:
    xs = list(range(x0, max(x0 + 1, x1 - T + 1), S)) + ([x1 - T] if x1 - x0 > T else [])
    ys = list(range(y0, max(y0 + 1, y1 - T + 1), S)) + ([y1 - T] if y1 - y0 > T else [])
    for ty in sorted(set(ys)):
      for tx in sorted(set(xs)):
        tiles.append([max(0, tx), max(0, ty), min(W, tx + T) if x1 - x0 > T else x1, min(H, ty + T) if y1 - y0 > T else y1])
  for x0, y0, x1, y1 in tiles:
    crop = out[y0:y1, x0:x1]; mc = mask[y0:y1, x0:x1]
    if mc.max() == 0: continue
    ci = cv2.resize(cv2.cvtColor(crop, cv2.COLOR_BGR2RGB), (512, 512), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    cm = (cv2.resize(mc, (512, 512), interpolation=cv2.INTER_NEAREST) > 127).astype(np.float32)
    r = lama.run(None, {'image': ci.transpose(2, 0, 1)[None], 'mask': cm[None, None]})[0][0].transpose(1, 2, 0)
    if r.max() <= 1.5: r = r * 255
    r = cv2.resize(cv2.cvtColor(np.clip(r, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR), (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC)
    k = cv2.GaussianBlur((mc > 127).astype(np.float32), (0, 0), 3)[..., None]
    out[y0:y1, x0:x1] = (crop * (1 - k) + r * k).astype(np.uint8)
  return out

if os.path.exists(cache):
  z = np.load(cache); fga, bg, bgd = z['fga'], z['bg'], z['bgd']
else:
  if a.t is not None:
    f = d - a.t
  else:
    s = 4  # opening on a quarter-res depth for speed
    ds = cv2.resize(d, (W // s, H // s), interpolation=cv2.INTER_AREA)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (a.open // s | 1, a.open // s | 1))
    base = cv2.resize(cv2.morphologyEx(ds, cv2.MORPH_OPEN, k), (W, H), interpolation=cv2.INTER_LINEAR)
    f = d - base - a.pop
  fga = np.clip(f / 0.03 + 0.5, 0, 1).astype(np.float32)
  fga = cv2.ximgproc.guidedFilter(guide, fga, 6, 1e-4)
  fga = np.clip((fga - 0.5) * 1.8 + 0.5, 0, 1).astype(np.float32)
  # solid figures: fill holes inside each cut-out (no background showing through a sweater), drop specks
  m = (fga > 0.5).astype(np.uint8)
  m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
  ff = np.pad(m, 1).copy() * 255
  cv2.floodFill(ff, None, (0, 0), 128)
  solid = ((ff[1:-1, 1:-1] != 128)).astype(np.uint8)
  n, lab, st, _ = cv2.connectedComponentsWithStats(solid)
  keep = np.zeros(n, bool); keep[1:] = st[1:, 4] > 3000
  solid = keep[lab].astype(np.float32)
  inner = cv2.erode(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
  fga = np.maximum(fga * cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))), inner).astype(np.float32)
  hole = cv2.dilate((fga > 0.03).astype(np.uint8) * 255, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (51, 51)))
  bg = lama_fill(im, hole)
  # background depth: the depth with FG pushed back to what surrounds it (inpaint the depth field too), then smoothed
  ds = cv2.resize(d, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
  hs = cv2.resize(hole, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST)
  bgd = cv2.inpaint((ds * 65535).astype(np.uint16).astype(np.float32).astype(np.uint16) if False else (ds * 255).astype(np.uint8), hs, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
  bgd = cv2.resize(cv2.GaussianBlur(bgd, (0, 0), 6), (W, H), interpolation=cv2.INTER_LINEAR)
  np.savez(cache, fga=fga, bg=bg, bgd=bgd)
  cv2.imwrite(os.path.splitext(a.out)[0] + '.fg.png', np.dstack([im, (fga * 255).astype(np.uint8)]))
  cv2.imwrite(os.path.splitext(a.out)[0] + '.bg.jpg', bg)

fgd = cv2.GaussianBlur(d, (0, 0), 3)  # FG moves by its own (continuous) depth
OW, OH = 1920, 1080
fx, fy = [float(x) for x in a.focus.split(',')]
z0, z1 = [float(x) for x in a.zoom.split(',')]
dx, dy = [float(x) for x in a.dir.split(',')]
N = round(a.sec * a.fps)
qx, qy = np.meshgrid(np.arange(OW, dtype=np.float32), np.arange(OH, dtype=np.float32))
K = W / 1920.0 * (1920 / (H * 1920 / 1080)) if False else H / 1080.0  # source px per output px at zoom 1 (cover by height)
ease = lambda t: t * t * (3 - 2 * t)

def warp(src, depth, t, s, cx, cy, interp):
  # base camera: output q -> source p0
  px = cx + (qx - OW / 2) * K / s
  py = cy + (qy - OH / 2) * K / s
  if a.flat: return cv2.remap(src, px, py, interp, borderMode=cv2.BORDER_REFLECT)
  T = (ease(t) - 0.5) * 2 * a.amp  # lateral sweep, -amp .. +amp
  Z = a.dolly * ease(t)
  sx, sy = px.copy(), py.copy()
  for _ in range(3):  # fixed point: sample depth where the pixel actually comes from
    n = cv2.remap(depth, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    sx = cx + (px - cx) / (1 + Z * n) - T * dx * n
    sy = cy + (py - cy) / (1 + Z * n) - T * dy * n
  return cv2.remap(src, sx, sy, interp, borderMode=cv2.BORDER_REFLECT)

ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{OW}x{OH}', '-r', str(a.fps), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', a.out], stdin=subprocess.PIPE)
fg4 = np.dstack([im, fga]).astype(np.float32) if False else None
for i in range(N):
  t = i / max(1, N - 1)
  s = z0 + (z1 - z0) * ease(t)
  hw, hh = OW / 2 * K / s, OH / 2 * K / s
  cx = min(W - hw, max(hw, fx * W)); cy = min(H - hh, max(hh, fy * H))
  if a.flat:
    frame = warp(im, None, t, s, cx, cy, cv2.INTER_CUBIC)
  else:
    b = warp(bg, bgd, t, s, cx, cy, cv2.INTER_CUBIC).astype(np.float32)
    fc = warp(im, fgd, t, s, cx, cy, cv2.INTER_CUBIC).astype(np.float32)
    al = warp(fga, fgd, t, s, cx, cy, cv2.INTER_LINEAR)[..., None]
    frame = np.clip(fc * al + b * (1 - al), 0, 255).astype(np.uint8)
  ff.stdin.write(frame.tobytes())
ff.stdin.close(); ff.wait()
print(a.out, N, 'frames')
