#!/usr/bin/env python3
"""Kothon Files: AI upscale for Veo clips that only download at 1280x720.

Every frame goes through FSRCNN x2 (same model as kothon-upscale.py, 2560x1440), then INTER_AREA down to
1920x1080, then x264 CRF 14. Audio is dropped (Veo audio is never used).
Setup: see kothon-upscale.py (opencv-contrib-python-headless<5 + tools/sr/FSRCNN_x2.pb).

Use:
  python3 scripts/kothon-upscale-video.py in.mp4 out.mp4 [--flip] [--start S] [--dur S]
  --flip   mirror horizontally (e.g. a car with the wheel on the wrong side)
"""
import subprocess, sys, time
import cv2

args = sys.argv[1:]
flip = '--flip' in args
args = [a for a in args if a != '--flip']
opts = {}
for k in ('--start', '--dur'):
    if k in args:
        i = args.index(k)
        opts[k] = float(args[i + 1])
        del args[i:i + 2]
if len(args) != 2:
    sys.exit(__doc__)
src, dst = args

cap = cv2.VideoCapture(src)
if not cap.isOpened():
    sys.exit(f'cannot read {src}')
fps = cap.get(cv2.CAP_PROP_FPS) or 24
first = round(opts.get('--start', 0) * fps)
last = first + round(opts['--dur'] * fps) if '--dur' in opts else 10 ** 9
sr = cv2.dnn_superres.DnnSuperResImpl_create()
sr.readModel('tools/sr/FSRCNN_x2.pb')
sr.setModel('fsrcnn', 2)

enc = subprocess.Popen(
    ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', str(fps),
     '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p',
     '-movflags', '+faststart', dst],
    stdin=subprocess.PIPE)
t, n, i = time.time(), 0, 0
while True:
    ok, frame = cap.read()
    if not ok or i >= last:
        break
    if i >= first:
        if flip:
            frame = cv2.flip(frame, 1)
        big = sr.upsample(frame)
        enc.stdin.write(cv2.resize(big, (1920, 1080), interpolation=cv2.INTER_AREA).tobytes())
        n += 1
    i += 1
enc.stdin.close()
enc.wait()
print(f'{src} -> {dst}: {n} frames at {fps:g} fps, 1920x1080{" (mirrored)" if flip else ""} ({time.time() - t:.0f} s)')
