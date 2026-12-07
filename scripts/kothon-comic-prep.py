"""Kothon Files comic board: per-image assets for ComicBoard (Dec 2026).

  python3 scripts/kothon-comic-prep.py pencil <img.jpg>...      -> public/kothon/comic/pencil/<id>.jpg  (blue-pencil sketch on paper)
  python3 scripts/kothon-comic-prep.py duo <img.jpg>...         -> public/kothon/comic/duo/<id>.jpg     (navy/cream duotone, oxblood reds kept)
  python3 scripts/kothon-comic-prep.py glass <img.jpg> "x,y x,y …;x,y …"  -> public/kothon/comic/glass/<id>.png  (window mask for rain: inside
                                                                    the polygons, image-fractions ('-' first = cut out), keep only the pale low-saturation outside view;
                                                                    add 'plain' for night windows: the polygons alone)
  python3 scripts/kothon-comic-prep.py cut <img.jpg> [x0,y0,x1,y1]  -> public/kothon/comic/cut/<id>.png  (figure cut-out, ISNet; optional
                                                                    box in 0-1 image fractions keeps only the figure(s) inside it)

Setup: pip install opencv-contrib-python-headless onnxruntime; ISNet model at tools/seg/isnet.onnx
(github.com/danielgatis/rembg releases, isnet-general-use.onnx).
"""
import os, sys
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/kothon/comic')
PAPER = np.array([201, 231, 243], np.float32)  # BGR of C.cream #f3e7c9
PENCIL = np.array([150, 112, 72], np.float32)  # BGR, non-photo blue-grey pencil
NAVY = np.array([33, 17, 9], np.float32)  # BGR #091121
CREAM = np.array([206, 233, 245], np.float32)


def ident(p):
    return os.path.splitext(os.path.basename(p))[0]


def pencil(p):
    img = cv2.imread(p)
    img = cv2.resize(img, (1600, int(1600 * img.shape[0] / img.shape[1])), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    # colour-dodge sketch: grey / (1 - blurred inverse)
    inv = 255 - g
    blur = cv2.GaussianBlur(inv, (0, 0), 6)
    sk = np.clip(g * 255 / np.maximum(1, 255 - blur), 0, 255)
    lines = 1 - sk / 255  # 0 = paper, 1 = line
    lines = np.clip((lines - 0.04) * 2.6, 0, 1) ** 0.8
    # light construction wash where the image is dark (the pencil artist's shading)
    wash = np.clip((150 - g) / 150, 0, 1) * 0.16
    a = np.clip(lines + wash, 0, 1)[..., None]
    out = PAPER * (1 - a) + PENCIL * a
    # paper tooth
    rng = np.random.default_rng(3)
    out += rng.normal(0, 4, out.shape[:2])[..., None]
    os.makedirs(f'{OUT}/pencil', exist_ok=True)
    cv2.imwrite(f'{OUT}/pencil/{ident(p)}.jpg', np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])


def duo(p):
    img = cv2.imread(p)
    f = img.astype(np.float32)
    lum = (cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255) ** 1.15
    base = NAVY * (1 - lum[..., None]) + CREAM * lum[..., None]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    red = ((h < 9) | (h > 170)) & (s > 90) & (v > 50)
    m = cv2.GaussianBlur(red.astype(np.float32), (0, 0), 1.5)[..., None]
    out = base * (1 - m) + f * m
    os.makedirs(f'{OUT}/duo', exist_ok=True)
    cv2.imwrite(f'{OUT}/duo/{ident(p)}.jpg', np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])


def cut(p, box=None):
    import onnxruntime as ort
    img = cv2.imread(p)
    H, W = img.shape[:2]
    sess = ort.InferenceSession(os.path.join(ROOT, 'tools/seg/isnet.onnx'))
    x = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (1024, 1024)).astype(np.float32) / 255
    x = (x - 0.5) / 1.0
    x = x.transpose(2, 0, 1)[None]
    y = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
    y = (y - y.min()) / (y.max() - y.min() + 1e-6)
    m = cv2.resize(y, (W, H), interpolation=cv2.INTER_LINEAR)
    m = np.clip((m - 0.35) / 0.3, 0, 1)
    if box:
        x0, y0, x1, y1 = [float(v) for v in box.split(',')]
        bx = np.zeros_like(m)
        bx[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 1
        # feather the bottom 12 % of the image height, so a figure cut mid-body fades out instead of ending in a hard line
        fade = np.clip((y1 * H - np.arange(H)) / (0.12 * H), 0, 1)[:, None]
        m = m * bx * fade
        hard = (m > 0.5).astype(np.uint8)
        n, lab = cv2.connectedComponents(hard)
        keep = np.zeros_like(hard)
        for i in range(1, n):
            ys, xs = np.nonzero(lab == i)
            if len(xs) < 2000:
                continue
            cx, cy = xs.mean() / W, ys.mean() / H
            if x0 <= cx <= x1 and y0 <= cy <= y1:
                keep[lab == i] = 1
        keep = cv2.dilate(keep, np.ones((9, 9), np.uint8))
        m = m * keep
    rgba = np.dstack([img, (m * 255).astype(np.uint8)])
    os.makedirs(f'{OUT}/cut', exist_ok=True)
    cv2.imwrite(f'{OUT}/cut/{ident(p)}.png', rgba)


def glass(p, polys, plain=False):
    img = cv2.imread(p)
    H, W = img.shape[:2]
    poly = np.zeros((H, W), np.uint8)
    for ps in polys.split(';'):
        cut = ps.strip().startswith('-')  # a polygon starting with '-' is taken out (a hand on the glass, a head)
        pts = np.array([[float(a) * W, float(b) * H] for a, b in (q.split(',') for q in ps.strip().lstrip('-').split())], np.int32)
        cv2.fillPoly(poly, [pts], 0 if cut else 255)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    view = ((hsv[..., 1] < 70) & (hsv[..., 2] > 110)).astype(np.uint8) * 255
    # close small gaps (drops drawn on the glass), drop specks, then soften the edge
    view = cv2.morphologyEx(view, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    view = cv2.morphologyEx(view, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    m = cv2.GaussianBlur(poly if plain else cv2.bitwise_and(view, poly), (0, 0), 2)
    out = np.dstack([np.full_like(m, 255)] * 3 + [m])
    os.makedirs(f'{OUT}/glass', exist_ok=True)
    cv2.imwrite(f'{OUT}/glass/{ident(p)}.png', cv2.resize(out, (W // 2, H // 2), interpolation=cv2.INTER_AREA))


if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'pencil':
        [pencil(a) for a in args]
    elif cmd == 'duo':
        [duo(a) for a in args]
    elif cmd == 'glass':
        glass(args[0], args[1], len(args) > 2 and args[2] == 'plain')
    elif cmd == 'cut':
        cut(args[0], args[1] if len(args) > 1 else None)
