#!/usr/bin/env python3
"""Kothon Files: AI 2x upscale for Flow images that came down at 1376x768 (Flow's 2K upscale wasn't offered).

FSRCNN x2 (OpenCV dnn_superres, default): ~2 s per image, and at video size it looks the same as
EDSR x2 (--best, ~5.5 min per image on CPU). Both keep the flat shapes' edges crisper than a plain resize.

Setup once per session:
  pip install "opencv-contrib-python-headless<5"      # OpenCV 5 can't read the TF model
  mkdir -p tools/sr && curl -sSL -o tools/sr/FSRCNN_x2.pb \
    https://raw.githubusercontent.com/Saafke/FSRCNN_Tensorflow/master/models/FSRCNN_x2.pb
  (for --best: EDSR_x2.pb from https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x2.pb)
Use:
  python3 scripts/kothon-upscale.py [--best] in.jpg out.jpg [more pairs...]
"""
import sys, time
import cv2

args = sys.argv[1:]
best = '--best' in args
args = [a for a in args if a != '--best']
name = 'edsr' if best else 'fsrcnn'
MODEL = f'tools/sr/{name.upper()}_x2.pb' 
if not args or len(args) % 2:
    sys.exit(__doc__)
sr = cv2.dnn_superres.DnnSuperResImpl_create()
sr.readModel(MODEL)
sr.setModel(name, 2)
for src, dst in zip(args[::2], args[1::2]):
    t = time.time()
    img = cv2.imread(src)
    if img is None:
        sys.exit(f'cannot read {src}')
    out = sr.upsample(img)
    cv2.imwrite(dst, out, [cv2.IMWRITE_JPEG_QUALITY, 95])
    print(f'{src} {img.shape[1]}x{img.shape[0]} -> {dst} {out.shape[1]}x{out.shape[0]} ({time.time() - t:.0f} s)')
