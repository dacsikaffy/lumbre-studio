"""Kothon FILE 004 · the wanted wall: textures, generated once (Dec 2026).

  python3 scripts/kothon-wall-tex.py   -> public/kothon/ep04/wall/{cork.jpg, plaster.jpg, smoke-1..3.png}

Cork: multi-scale granules in the episode palette, old pin holes, darker worn edges. Plaster: the office wall
around the board. Smoke: soft wisps (alpha) the scene drifts and fades in the lamp beam.
"""
import os
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/kothon/ep04/wall')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(4)


def noise(h, w, sigma):
    n = rng.normal(0, 1, (h, w)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigma)
    return n / (n.std() + 1e-6)


def cork(W=3200, H=1800):
    # granules: sharp-edged blobs at a few scales
    g = 0.42 * noise(H, W, 1.2) + 0.35 * noise(H, W, 2.5) + 0.25 * noise(H, W, 6) + 0.18 * noise(H, W, 40)
    gran = np.tanh(g * 1.4)
    base = np.array([64, 112, 168], np.float32)  # BGR warm cork
    light = np.array([118, 168, 214], np.float32)
    dark = np.array([30, 58, 98], np.float32)
    t = (gran[..., None] + 1) / 2
    img = dark * (1 - t) + light * t
    img = img * 0.55 + base * 0.45
    # dark flecks
    fl = (noise(H, W, 0.8) > 2.3).astype(np.float32)
    img = img * (1 - 0.45 * fl[..., None])
    # old pin holes, each with a faint ring
    for _ in range(170):
        x, y = rng.integers(40, W - 40), rng.integers(40, H - 40)
        cv2.circle(img, (int(x), int(y)), int(rng.integers(2, 4)), (34, 52, 78), -1, cv2.LINE_AA)
    # worn, darker edges and sun-faded centre
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.minimum(np.minimum(xx, W - xx) / W, np.minimum(yy, H - yy) / H)
    vig = np.clip(d * 9, 0, 1) ** 0.6
    img = img * (0.72 + 0.28 * vig[..., None])
    cv2.imwrite(f'{OUT}/cork.jpg', np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])


def plaster(W=2400, H=1350):
    g = 0.5 * noise(H, W, 1.5) + 0.5 * noise(H, W, 18) + 0.4 * noise(H, W, 90)
    base = np.array([58, 40, 26], np.float32)  # BGR dark navy-brown wall
    img = base[None, None, :] * (1 + 0.09 * g[..., None])
    cv2.imwrite(f'{OUT}/plaster.jpg', np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 85])


def smoke(i, W=900, H=1400):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # a rising ribbon: wobbling centreline, widening as it climbs, broken up by noise
    t = 1 - yy / H
    cx = W / 2 + 140 * np.sin(t * (5 + i) + i) * t + 60 * np.sin(t * 13 + i * 2) * t
    width = 18 + 260 * t ** 1.4
    ribbon = np.exp(-((xx - cx) / width) ** 2)
    n = 0.6 * noise(H, W, 14) + 0.4 * noise(H, W, 40)
    a = ribbon * np.clip(0.55 + 0.45 * n, 0, 1) * np.clip(t * 3, 0, 1) * np.clip((1 - t) * 4, 0, 1)
    a = cv2.GaussianBlur(a, (0, 0), 6)
    a = np.clip(a / a.max(), 0, 1) * 255
    out = np.dstack([np.full_like(a, 235), np.full_like(a, 238), np.full_like(a, 240), a]).astype(np.uint8)
    cv2.imwrite(f'{OUT}/smoke-{i}.png', cv2.resize(out, (W // 2, H // 2), interpolation=cv2.INTER_AREA))


if __name__ == '__main__':
    cork()
    plaster()
    for i in (1, 2, 3):
        smoke(i)
    print(OUT)
