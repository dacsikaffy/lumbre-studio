"""
Kothon Files 2.5D: slices a Flow image into depth layers for DepthShot (look.tsx).
Each layer k shows what is at depth band >= t_k; everything nearer is removed and the hole filled by LaMa, so a
nearer layer can slide and reveal plausible background behind it. Alpha edges are snapped to the image's own colour
edges with a guided filter (flat illustration = crisp cut-outs).

Setup (once): pip install onnxruntime opencv-contrib-python-headless
  tools/depth/da2-small.onnx  <- huggingface.co/onnx-community/depth-anything-v2-small  onnx/model.onnx
  tools/depth/lama.onnx       <- huggingface.co/Carve/LaMa-ONNX  lama_fp32.onnx
Usage: python3 scripts/kothon-parallax.py <image.jpg> <outdir> [t1 t2 ...]   (thresholds on 0–1 nearness)
Run scripts/kothon-depth.py first (writes <outdir>.depth.png next to outdir, or pass --depth path).
"""
import sys, os, json, cv2, numpy as np, onnxruntime as ort
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src, out = args[0], args[1]
ts = [float(x) for x in args[2:]] or [0.35, 0.55, 0.72]
dpath = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--depth=')), out.rstrip('/') + '.depth.png')
im = cv2.imread(src)
H, W = im.shape[:2]
d = cv2.imread(dpath, -1).astype(np.float32) / 65535
lama = ort.InferenceSession(os.path.join(ROOT, 'tools/depth/lama.onnx'))
guide = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255


def alpha_for(t):
  a = np.clip((d - t) / 0.03 + 0.5, 0, 1).astype(np.float32)
  a = cv2.ximgproc.guidedFilter(guide, a, 6, 1e-4)
  a = np.clip((a - 0.5) * 1.6 + 0.5, 0, 1)  # firmer edges
  return a


def lama_fill(img, mask):
  """Fill mask (uint8 0/255) in img (BGR uint8); runs per region on crops so the 512² model keeps detail."""
  out = img.copy()
  n, lab, stats, _ = cv2.connectedComponentsWithStats(mask)
  boxes = []
  for i in range(1, n):
    x, y, w, h, area = stats[i]
    if area < 50:
      continue
    m = int(max(w, h) * 0.35) + 40
    boxes.append([max(0, x - m), max(0, y - m), min(W, x + w + m), min(H, y + h + m)])
  # merge overlapping boxes
  merged = True
  while merged:
    merged = False
    for i in range(len(boxes)):
      for j in range(i + 1, len(boxes)):
        a, b = boxes[i], boxes[j]
        if a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]:
          boxes[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
          boxes.pop(j)
          merged = True
          break
      if merged:
        break
  for x0, y0, x1, y1 in boxes:
    crop = out[y0:y1, x0:x1]
    mc = mask[y0:y1, x0:x1]
    ci = cv2.resize(cv2.cvtColor(crop, cv2.COLOR_BGR2RGB), (512, 512), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    cm = (cv2.resize(mc, (512, 512), interpolation=cv2.INTER_NEAREST) > 127).astype(np.float32)
    r = lama.run(None, {'image': ci.transpose(2, 0, 1)[None], 'mask': cm[None, None]})[0][0].transpose(1, 2, 0)
    if r.max() <= 1.5:
      r = r * 255
    r = cv2.cvtColor(np.clip(r, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
    r = cv2.resize(r, (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC)
    k = cv2.GaussianBlur((mc > 127).astype(np.float32), (0, 0), 2)[..., None]
    out[y0:y1, x0:x1] = (crop * (1 - k) + r * k).astype(np.uint8)
  return out


os.makedirs(out, exist_ok=True)
alphas = [None] + [alpha_for(t) for t in ts]
bands = [0] + ts + [1.01]
layers = []
dil = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))
for k in range(len(bands) - 1):
  img = im
  if k + 1 < len(alphas):  # remove everything nearer than this band
    m = cv2.dilate((alphas[k + 1] > 0.15).astype(np.uint8) * 255, dil)
    img = lama_fill(im, m)
  sel = (d >= bands[k]) & (d < bands[k + 1])
  z = float(np.median(d[sel])) if sel.any() else bands[k]
  name = f'L{k}.png' if k else 'L0.jpg'
  if k == 0:
    cv2.imwrite(os.path.join(out, name), img, [cv2.IMWRITE_JPEG_QUALITY, 92])
  else:
    a = (alphas[k] * 255).astype(np.uint8)
    rgba = np.dstack([img, a])
    # trim to the alpha bbox would save bytes; keep full size so layers share one coordinate space
    cv2.imwrite(os.path.join(out, name), rgba, [cv2.IMWRITE_PNG_COMPRESSION, 6])
  layers.append({'file': name, 'z': round(z, 3)})
  print(name, 'z', round(z, 3))
json.dump({'w': W, 'h': H, 'layers': layers}, open(os.path.join(out, 'layers.json'), 'w'), indent=1)
