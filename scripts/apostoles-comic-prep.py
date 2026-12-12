"""Lumbre · Largo 01 (apóstoles) comic board: per-image assets for the forked ComicBoard (Dec 2026).
Same tools as scripts/kothon-comic-prep.py, re-coloured for the Bible look:

  python3 scripts/apostoles-comic-prep.py pencil <img.jpg>...   -> public/longform/apostoles/comic/pencil/<id>.jpg
        (sanguine: a red-brown chalk sketch on parchment, like a Renaissance study, instead of non-photo blue)
  python3 scripts/apostoles-comic-prep.py duo <img.jpg>...      -> public/longform/apostoles/comic/duo/<id>.jpg
        (indigo / parchment duotone; only fire and lamp gold keep their colour: the "fire" thread of the story)
  python3 scripts/apostoles-comic-prep.py cut <img.jpg> x0,y0,x1,y1  -> public/longform/apostoles/comic/cut/<id>.png
        (figure cut-out for a break-out, ISNet in tools/seg/isnet.onnx)
"""
import os, sys
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/longform/apostoles/comic')
PAPER = np.array([196, 228, 242], np.float32)  # BGR parchment #f2e4c4
CHALK = np.array([52, 78, 150], np.float32)  # BGR sanguine red-brown
INDIGO = np.array([48, 22, 16], np.float32)  # BGR #10162f
CREAM = np.array([200, 230, 244], np.float32)

sys.path.insert(0, os.path.join(ROOT, 'scripts'))


def ident(p):
    return os.path.splitext(os.path.basename(p))[0]


def pencil(p):
    img = cv2.imread(p)
    img = cv2.resize(img, (1600, int(1600 * img.shape[0] / img.shape[1])), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    inv = 255 - g
    blur = cv2.GaussianBlur(inv, (0, 0), 6)
    sk = np.clip(g * 255 / np.maximum(1, 255 - blur), 0, 255)
    lines = 1 - sk / 255
    lines = np.clip((lines - 0.04) * 2.6, 0, 1) ** 0.8
    wash = np.clip((150 - g) / 150, 0, 1) * 0.2
    a = np.clip(lines + wash, 0, 1)[..., None]
    out = PAPER * (1 - a) + CHALK * a
    rng = np.random.default_rng(3)
    out += rng.normal(0, 4, out.shape[:2])[..., None]
    os.makedirs(f'{OUT}/pencil', exist_ok=True)
    cv2.imwrite(f'{OUT}/pencil/{ident(p)}.jpg', np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])


def duo(p):
    img = cv2.imread(p)
    f = img.astype(np.float32)
    lum = (cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255) ** 1.1
    base = INDIGO * (1 - lum[..., None]) + CREAM * lum[..., None]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    fire = (h >= 5) & (h <= 28) & (s > 120) & (v > 170)
    m = cv2.GaussianBlur(fire.astype(np.float32), (0, 0), 2.0)[..., None]
    out = base * (1 - m) + f * m
    os.makedirs(f'{OUT}/duo', exist_ok=True)
    cv2.imwrite(f'{OUT}/duo/{ident(p)}.jpg', np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])


def cut(p, box):
    import importlib.util
    spec = importlib.util.spec_from_file_location('kprep', os.path.join(ROOT, 'scripts/kothon-comic-prep.py'))
    k = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(k)
    k.OUT = OUT
    k.cut(p, box)


if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'pencil':
        [pencil(a) for a in args]
    elif cmd == 'duo':
        [duo(a) for a in args]
    elif cmd == 'cut':
        cut(args[0], args[1] if len(args) > 1 else None)
