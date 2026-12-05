"""Review and repair cut-out depth layers made by kothon-layers.py.

  python3 scripts/kothon-layer-tools.py sheet   out.jpg <ep> <id>...      layers on magenta, one row per shot
  python3 scripts/kothon-layer-tools.py ends    out.jpg <ep> <id> [amp]   the shot composited at both ends of the sweep
  python3 scripts/kothon-layer-tools.py unfloat <ep> <id> [ymax=0.3]      move detached front-layer blobs in the top band
                                                                           (hanging lamps cut off their cords) back into L0
  python3 scripts/kothon-layer-tools.py deghost <ep> <id>                  repaint L0 behind the front layer with a smooth fill
                                                                           (removes subject ghosts left by inpainting;
                                                                           only on flat/dark backgrounds, it smears patterns)

Always check `ends`: a cut that looks fine in the sheet can still show a ghost or a seam once the layers slide.
"""
import json
import sys

import cv2
import numpy as np


def layer_dir(ep, i):
    return f'public/kothon/{ep}/layers/{i}/'


def sheet(out, ep, ids):
    rows = []
    for i in ids:
        p = layer_dir(ep, i)
        L = json.load(open(p + 'layers.json'))['layers']
        t = [cv2.resize(cv2.imread(p + 'L0.jpg'), (480, 268))]
        for l in L[1:]:
            a = cv2.resize(cv2.imread(p + l['file'], -1), (480, 268), interpolation=cv2.INTER_AREA)
            al = a[..., 3:4] / 255
            t.append((a[..., :3] * al + np.array([255, 0, 255]) * (1 - al)).astype(np.uint8))
        while len(t) < 3:
            t.append(np.zeros_like(t[0]))
        r = np.hstack(t)
        cv2.putText(r, i, (4, 20), 0, 0.7, (0, 255, 255), 2)
        rows.append(r)
    cv2.imwrite(out, np.vstack(rows))


def ends(out, ep, i, amp):
    d = layer_dir(ep, i)
    J = json.load(open(d + 'layers.json'))
    s = 1920 / J['w'] * 1.05
    L = J['layers']
    panels = []
    for sg in (-1, 1):
        acc = None
        for k, l in enumerate(L):
            im = cv2.imread(d + l['file'], cv2.IMREAD_UNCHANGED)
            p = 0 if k == 0 else (1 if k == len(L) - 1 else 0.5)
            M = np.float32([[1, 0, sg * amp * p / s], [0, 1, 0]])
            w = cv2.warpAffine(im, M, (im.shape[1], im.shape[0]), borderMode=cv2.BORDER_REPLICATE)
            if acc is None:
                acc = w[:, :, :3].astype(float)
            else:
                a = w[:, :, 3:4] / 255.0
                acc = acc * (1 - a) + w[:, :, :3] * a
        panels.append(cv2.resize(acc.astype(np.uint8), (960, 536)))
    cv2.imwrite(out, cv2.hconcat(panels))


def unfloat(ep, i, ymax):
    d = layer_dir(ep, i)
    L1 = cv2.imread(d + 'L1.png', cv2.IMREAD_UNCHANGED)
    L0 = cv2.imread(d + 'L0.jpg')
    H = L1.shape[0]
    n, lab, st, _ = cv2.connectedComponentsWithStats((L1[:, :, 3] > 20).astype(np.uint8))
    al = (L1[:, :, 3] / 255.0)[..., None]
    blend = (L1[:, :, :3] * al + L0 * (1 - al)).astype(np.uint8)
    for c in range(1, n):
        x, y, w, h, ar = st[c]
        if ar > 500 and y + h < ymax * H:
            m = cv2.dilate((lab == c).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
            L0[m] = blend[m]
            L1[m, 3] = 0
            print('moved to L0:', st[c])
    cv2.imwrite(d + 'L0.jpg', L0, [cv2.IMWRITE_JPEG_QUALITY, 95])
    cv2.imwrite(d + 'L1.png', L1)


def deghost(ep, i):
    d = layer_dir(ep, i)
    L1 = cv2.imread(d + 'L1.png', cv2.IMREAD_UNCHANGED)
    L0 = cv2.imread(d + 'L0.jpg')
    H, W = L0.shape[:2]
    m = cv2.dilate((L1[:, :, 3] > 20).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    sm = cv2.resize(L0, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    mm = cv2.resize(m, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST)
    fu = cv2.resize(cv2.inpaint(sm, mm, 12, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
    soft = cv2.GaussianBlur(m.astype(np.float32), (21, 21), 0)[..., None]
    cv2.imwrite(d + 'L0.jpg', (fu * soft + L0 * (1 - soft)).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])


if __name__ == '__main__':
    cmd, a = sys.argv[1], sys.argv[2:]
    if cmd == 'sheet':
        sheet(a[0], a[1], a[2:])
    elif cmd == 'ends':
        ends(a[0], a[1], a[2], float(a[3]) if len(a) > 3 else 38)
    elif cmd == 'unfloat':
        unfloat(a[0], a[1], float(a[2]) if len(a) > 2 else 0.3)
    elif cmd == 'deghost':
        deghost(a[0], a[1])
    else:
        sys.exit(__doc__)
