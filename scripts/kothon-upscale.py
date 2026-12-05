#!/usr/bin/env python3
"""Kothon Files: AI 2x upscale for Flow images that came down at 1376x768 (Flow's 2K upscale wasn't offered).

EDSR x2 (OpenCV dnn_superres) keeps the flat shapes' edges crisp; a plain resize goes soft.
CPU only, ~5 min per image in a cloud container.

Setup once per session:
  pip install "opencv-contrib-python-headless<5"      # OpenCV 5 can't read the TF model
  mkdir -p tools/sr && curl -sSL -o tools/sr/EDSR_x2.pb \
    https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x2.pb
Use:
  python3 scripts/kothon-upscale.py in.jpg out.jpg [more pairs...]
"""
import sys, time
import cv2

MODEL = 'tools/sr/EDSR_x2.pb'
args = sys.argv[1:]
if not args or len(args) % 2:
    sys.exit(__doc__)
sr = cv2.dnn_superres.DnnSuperResImpl_create()
sr.readModel(MODEL)
sr.setModel('edsr', 2)
for src, dst in zip(args[::2], args[1::2]):
    t = time.time()
    img = cv2.imread(src)
    if img is None:
        sys.exit(f'cannot read {src}')
    out = sr.upsample(img)
    cv2.imwrite(dst, out, [cv2.IMWRITE_JPEG_QUALITY, 95])
    print(f'{src} {img.shape[1]}x{img.shape[0]} -> {dst} {out.shape[1]}x{out.shape[0]} ({time.time() - t:.0f} s)')
