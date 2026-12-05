"""
Kothon Files: depth map for a Flow image (Depth Anything V2 small, ONNX, CPU). Writes <out>.depth.png (16-bit, near = high).
Setup: pip install onnxruntime opencv-contrib-python-headless; models in tools/depth/ (see kothon-parallax.py).
Usage: python3 scripts/kothon-depth.py public/kothon/ep01/b3-07.jpg out/kothon/depth/b3-07
"""
import sys, cv2, numpy as np, onnxruntime as ort, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src)
H, W = im.shape[:2]
h, w = 518, 14 * round(518 * W / H / 14)
x = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2RGB), (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
s = ort.InferenceSession(os.path.join(ROOT, 'tools/depth/da2-small.onnx'))
d = s.run(None, {'pixel_values': x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
d = cv2.resize(d, (W, H), interpolation=cv2.INTER_CUBIC)
d = (d - d.min()) / (d.max() - d.min())
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
cv2.imwrite(out + '.depth.png', (d * 65535).astype(np.uint16))
print(out + '.depth.png', d.shape)
