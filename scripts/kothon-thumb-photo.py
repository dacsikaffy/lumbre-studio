"""Put a portrait into a blank (dark) photo on a Flow thumbnail image.
  python3 scripts/kothon-thumb-photo.py art.jpg portrait.jpg out.jpg x1,y1 x2,y2 x3,y3 x4,y4
Corners: the dark photo area, TL TR BR BL, in art pixels. Only dark pixels inside the quad are replaced, so fingers or
clips over the photo stay on top. The portrait is cropped to the quad's aspect around its upper part (the face)."""
import sys

import cv2
import numpy as np

art, por, out = sys.argv[1:4]
q = np.float32([[float(v) for v in p.split(',')] for p in sys.argv[4:8]])
im = cv2.imread(art)
P = cv2.imread(por)
qw = (np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2
qh = (np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2
ph, pw = P.shape[:2]
ch = int(pw * qh / qw)
y0 = int(ph * 0.12)
P = P[y0:y0 + ch]
# old print: a touch of sepia and lower contrast
g = cv2.cvtColor(P, cv2.COLOR_BGR2GRAY)[..., None].astype(float)
P = np.clip(0.7 * P + 0.3 * g * np.array([0.82, 0.95, 1.08]), 0, 255)
P = np.clip((P - 128) * 0.9 + 135, 0, 255).astype(np.uint8)
src = np.float32([[0, 0], [P.shape[1], 0], [P.shape[1], P.shape[0]], [0, P.shape[0]]])
M = cv2.getPerspectiveTransform(src, q)
warped = cv2.warpPerspective(P, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC)
poly = np.zeros(im.shape[:2], np.uint8)
cv2.fillConvexPoly(poly, q.astype(np.int32), 1)
lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
mask = ((poly > 0) & (lum < 70)).astype(np.uint8)
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
a = cv2.GaussianBlur(mask.astype(np.float32), (3, 3), 0)[..., None]
cv2.imwrite(out, (warped * a + im * (1 - a)).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
