"""Kothon Shorts soundtrack: the tightened narration with its beats put back, the music beds ducked under the voice and
every SFX event, all timed by the Short's data module (src/channels/kothon/shorts/<id>.ts, export MIX). Same chain as
FILE 004 (scripts/kothon-ep04-mix.py): SFX bus limiter, glue, two-pass loudnorm to -14 LUFS, and the AAC-safe ceiling.

    python3 scripts/kothon-short-mix.py sh01        -> public/kothon/shorts/sh01-mix.wav
Without the narration file yet, it mixes music + SFX only (for checking levels and timing) and says so.
"""
import json, os, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.environ.get('TMPDIR', '/tmp')
SR = 48000
DUCK = 7.0
sid = sys.argv[1]


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, cwd=ROOT, **kw)


js = os.path.join(TMP, f'kth-short-{sid}.cjs')
run(['npx', 'esbuild', f'src/channels/kothon/shorts/{sid}.ts', '--bundle', '--platform=node', '--format=cjs', '--log-level=error', f'--outfile={js}'])
D = json.loads(run(['node', '-e', f'console.log(JSON.stringify(require({json.dumps(js)}).MIX))'], capture_output=True, text=True).stdout)
DUR = D['sec']
N = int(round(DUR * SR))
OUT = os.path.join(ROOT, D['out'])
os.makedirs(os.path.dirname(OUT), exist_ok=True)
_cache = {}


def load(f):
    if f not in _cache:
        raw = run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        _cache[f] = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
    return _cache[f]


def db(x):
    return 10 ** (x / 20)


def place(bus, f, at, gain_db, ss=0.0, d=None, fi=0.01, fo=0.08, loop=False):
    src = load(f)
    s0 = int(round(ss * SR))
    if at < 0:
        s0 += int(round(-at * SR))
        d = None if d is None else d + at
        at = 0
    n = len(src) - s0 if d is None else int(round(d * SR))
    if loop:
        body = src[s0:] if s0 < len(src) else src
        seg = np.concatenate([body] + [src] * (int(np.ceil(n / max(1, len(src)))) + 1))[:n]
    else:
        seg = src[s0:s0 + n]
    n = len(seg)
    if n <= 0:
        return
    env = np.ones(n, dtype=np.float32)
    a, b = min(n, int(fi * SR)), min(n, int(fo * SR))
    if a > 0:
        env[:a] = np.linspace(0, 1, a)
    if b > 0:
        env[n - b:] *= np.linspace(1, 0, b)
    p = int(round(at * SR))
    m = min(n, N - p)
    if m > 0:
        bus[p:p + m] += seg[:m] * db(gain_db) * env[:m, None]


def limit(bus, ceil_db, look=0.004, rel=0.09):
    B = SR // 1000
    nb = len(bus) // B
    pk = np.abs(bus[:nb * B]).reshape(nb, B * 2).max(axis=1)
    want = np.minimum(1.0, db(ceil_db) / np.maximum(pk, 1e-9))
    L = int(look * 1000) + 1
    w = np.pad(want, (0, L), constant_values=1.0)
    want = np.min(np.stack([w[i:i + nb] for i in range(L)]), axis=0)
    g = np.empty(nb, dtype=np.float32)
    kr, y = 1 - np.exp(-0.001 / rel), 1.0
    for i in range(nb):
        y = want[i] if want[i] < y else y + (want[i] - y) * kr
        g[i] = y
    bus[:nb * B] *= np.repeat(g, B)[:, None]
    return 20 * np.log10(g.min())


# ---- voice, with the beats put back ----
voice = np.zeros((N, 2), dtype=np.float32)
have_voice = os.path.exists(os.path.join(ROOT, D['narration']))
if have_voice:
    narr = load(D['narration'])
    cuts = [0.0] + [p['nt'] for p in D['pauses']] + [len(narr) / SR]
    shift = 0.0
    for i in range(len(cuts) - 1):
        a, b = cuts[i], cuts[i + 1]
        seg = narr[int(a * SR):int(b * SR)].copy()
        f = min(len(seg), int(0.006 * SR))
        if i > 0:
            seg[:f] *= np.linspace(0, 1, f)[:, None]
        if i < len(cuts) - 2:
            seg[len(seg) - f:] *= np.linspace(1, 0, f)[:, None]
        p = int(round((a + shift) * SR))
        m = min(len(seg), N - p)
        voice[p:p + m] += seg[:m]
        if i < len(D['pauses']):
            shift += D['pauses'][i]['d']
else:
    print(f"no {D['narration']} yet: music + SFX only")

music = np.zeros((N, 2), dtype=np.float32)
for bd in D['beds']:
    place(music, bd['f'], bd['a'], bd['db'], bd['ss'], bd['b'] - bd['a'], bd['fi'], bd['fo'], loop=True)
fx = np.zeros((N, 2), dtype=np.float32)
for e in D['sfx']:
    place(fx, e['f'], e['t'], e['db'], e.get('ss') or 0, e.get('d'), e.get('fi') or 0.01, e.get('fo') or 0.08)
print(f"{len(D['beds'])} beds, {len(D['sfx'])} sfx, sfx bus limiter {limit(fx, -7.0):.1f} dB at most")

# ducking under the voice (envelope follower, 5 ms blocks)
H = int(0.005 * SR)
nb = N // H
lv = 20 * np.log10(np.sqrt(np.mean(voice[:nb * H].reshape(nb, H, 2) ** 2, axis=(1, 2)) + 1e-12))
target = np.clip((lv + 50) / 12, 0, 1)
g = np.empty(nb, dtype=np.float32)
ka, kr, y = 1 - np.exp(-0.005 / 0.06), 1 - np.exp(-0.005 / 0.45), 0.0
for i in range(nb):
    y += (target[i] - y) * (ka if target[i] > y else kr)
    g[i] = y
gain = db(-DUCK * np.repeat(g, H))
gain = np.concatenate([gain, np.full(N - len(gain), gain[-1] if len(gain) else 1.0)]).astype(np.float32)
music *= gain[:, None]

pre = os.path.join(TMP, f'kth-{sid}-premix.f32')
(voice + music + fx).astype(np.float32).tofile(pre)
inp = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', pre]
GLUE = 'acompressor=threshold=0.09:ratio=2.5:attack=8:release=160:knee=4:makeup=1'
r = run(['ffmpeg', '-hide_banner', '-nostats'] + inp + ['-af', f'{GLUE},loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
j = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
# limited to -3.3 dBFS: AAC adds ~2 dB of true peak (FILE 004)
af = (f"{GLUE},loudnorm=I=-14:TP=-1.5:LRA=20:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},"
      "alimiter=limit=0.68:level=false:attack=2:release=60,aresample=48000")
run(['ffmpeg', '-loglevel', 'error', '-y'] + inp + ['-af', af, '-c:a', 'pcm_s16le', OUT])
os.remove(pre)
r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', OUT, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
tail = r.stderr[r.stderr.rindex('Summary'):]
print(f"{OUT}  {DUR:.2f}s  {tail.split('I:')[1].split('LUFS')[0].strip()} LUFS  {tail.split('Peak:')[1].split('dBFS')[0].strip()} dBTP" + ('' if have_voice else '  (no voice)'))
