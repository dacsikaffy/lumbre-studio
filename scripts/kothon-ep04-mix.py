"""KTH-Ep04 (FILE 004) soundtrack: the tightened narration with its reveal beats put back, the music bed per stretch
ducked under the voice, room tone and every SFX event, all timed in video seconds by src/channels/kothon/ep04/script.ts
(PAUSES, BEDS, ROOM, SFX). Mastered to -14 LUFS / -1 dBTP.

    python3 scripts/kothon-ep04-mix.py            -> public/kothon/ep04/ep04-mix.wav (gitignored, ~160 MB)

numpy mixer: every file is decoded once (ffmpeg, 48 kHz stereo float), events are placed sample-exact, beds and room
tone loop if the stretch outlasts the file. Ducking: an envelope follower on the voice (attack 60 ms, release 450 ms)
pulls the music bus down by up to DUCK dB while someone is talking. Loudness: two-pass ffmpeg loudnorm (linear) and a
true-peak limiter.
"""
import json, os, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/kothon/ep04/ep04-mix.wav')
TMP = os.environ.get('TMPDIR', '/tmp')
SR = 48000
DUCK = 6.5  # dB the music drops under the voice


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, cwd=ROOT, **kw)


js = os.path.join(TMP, 'kth-ep04-script.cjs')
run(['npx', 'esbuild', 'src/channels/kothon/ep04/script.ts', '--bundle', '--platform=node', '--format=cjs',
     '--log-level=error', f'--outfile={js}'])
probe = (f"const m=require({json.dumps(js)});"
         "console.log(JSON.stringify({sfx:m.SFX,beds:m.BEDS,room:m.ROOM,dur:m.EP04_SEC}))")
D = json.loads(run(['node', '-e', probe], capture_output=True, text=True).stdout)
js2 = os.path.join(TMP, 'kth-ep04-anchors.cjs')
run(['npx', 'esbuild', 'src/channels/kothon/ep04/anchors.ts', '--bundle', '--platform=node', '--format=cjs',
     '--log-level=error', f'--outfile={js2}'])
P = json.loads(run(['node', '-e', f"const m=require({json.dumps(js2)});console.log(JSON.stringify({{p:m.PAUSES,end:m.NARR_END}}))"],
                   capture_output=True, text=True).stdout)
DUR = D['dur']
N = int(round(DUR * SR))

_cache = {}


def load(f):
    if f not in _cache:
        raw = run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                  capture_output=True).stdout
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
        reps = int(np.ceil(n / max(1, len(body)))) + 1
        seg = np.concatenate([body] + [src] * reps)[:n]
    else:
        seg = src[s0:s0 + n]
    n = len(seg)
    if n <= 0:
        return
    seg = seg * db(gain_db)
    env = np.ones(n, dtype=np.float32)
    a = min(n, int(fi * SR))
    b = min(n, int(fo * SR))
    if a > 0:
        env[:a] = np.linspace(0, 1, a)
    if b > 0:
        env[n - b:] *= np.linspace(1, 0, b)
    p = int(round(at * SR))
    m = min(n, N - p)
    if m <= 0:
        return
    bus[p:p + m] += seg[:m] * env[:m, None]


# ---- voice: cut at each reveal beat and put the silence back ----
voice = np.zeros((N, 2), dtype=np.float32)
narr = load('public/kothon/ep04.mp3')
cuts = [0.0] + [p['nt'] for p in P['p']] + [len(narr) / SR]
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
    if i < len(P['p']):
        shift += P['p'][i]['d']
print(f"voice: {len(P['p'])} beats, +{shift:.2f}s, ends {P['end'] + shift:.2f}s of {DUR:.2f}s")

# ---- music and room ----
music = np.zeros((N, 2), dtype=np.float32)
for bd in D['beds']:
    place(music, bd['f'], bd['a'], bd['db'], bd['ss'], bd['b'] - bd['a'], bd['fi'], bd['fo'], loop=True)
room = np.zeros((N, 2), dtype=np.float32)
for bd in D['room']:
    place(room, bd['f'], bd['a'], bd['db'], bd['ss'], bd['b'] - bd['a'], bd['fi'], bd['fo'], loop=True)

# ---- SFX ----
fx = np.zeros((N, 2), dtype=np.float32)
TRIM = {'impacto-bajo-1.mp3': -3.0, 'impacto-cine-1.mp3': -2.0}  # the low hits stack up over 20 uses
for e in D['sfx']:
    trim = TRIM.get(os.path.basename(e['f']), 0.0)
    place(fx, e['f'], e['t'], e['db'] + trim, e.get('ss') or 0, e.get('d'), e.get('fi') or 0.01, e.get('fo') or 0.08)


def limit(bus, ceil_db, look=0.004, rel=0.09):
    """lookahead peak limiter on a bus (1 ms blocks): the gain is down before the peak arrives, recovers over rel s"""
    B = SR // 1000
    nb = len(bus) // B
    pk = np.abs(bus[:nb * B]).reshape(nb, B * 2).max(axis=1)
    want = np.minimum(1.0, db(ceil_db) / np.maximum(pk, 1e-9))
    L = int(look * 1000) + 1
    w = np.pad(want, (0, L), constant_values=1.0)
    want = np.min(np.stack([w[i:i + nb] for i in range(L)]), axis=0)  # look ahead
    g = np.empty(nb, dtype=np.float32)
    kr = 1 - np.exp(-0.001 / rel)
    y = 1.0
    for i in range(nb):
        y = want[i] if want[i] < y else y + (want[i] - y) * kr
        g[i] = y
    gg = np.repeat(g, B)
    bus[:len(gg)] *= gg[:, None]
    return 20 * np.log10(g.min())


print(f"sfx bus limiter: {limit(fx, -7.0):.1f} dB at most")
print(f"{len(D['beds'])} beds, {len(D['room'])} room, {len(D['sfx'])} sfx, {len(_cache)} files")

# ---- ducking: envelope follower on the voice, 5 ms blocks ----
H = int(0.005 * SR)
nb = N // H
lv = np.sqrt(np.mean(voice[:nb * H].reshape(nb, H, 2) ** 2, axis=(1, 2)) + 1e-12)
lvdb = 20 * np.log10(lv)
target = np.clip((lvdb + 50) / 12, 0, 1)  # 0 below -50 dBFS, full duck from -38 dBFS up
g = np.empty(nb, dtype=np.float32)
ka, kr = 1 - np.exp(-0.005 / 0.06), 1 - np.exp(-0.005 / 0.45)
y = 0.0
for i in range(nb):
    t = target[i]
    y += (t - y) * (ka if t > y else kr)
    g[i] = y
gain = db(-DUCK * np.repeat(g, H))
gain = np.concatenate([gain, np.full(N - len(gain), gain[-1] if len(gain) else 1.0)]).astype(np.float32)
music *= gain[:, None]
room *= (0.5 + 0.5 * gain)[:, None]

if '--stems' in sys.argv:
    for name, bus in [('voice', voice), ('music', music), ('room', room), ('fx', fx)]:
        sp = os.path.join(TMP, f'kth-ep04-{name}.f32')
        bus.astype(np.float32).tofile(sp)
        r = run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', sp, '-af', 'ebur128=peak=true',
                 '-f', 'null', '-'], capture_output=True, text=True)
        t = r.stderr[r.stderr.rindex('Summary'):]
        pk = np.abs(bus).max(axis=1)
        top = np.argsort(pk[::SR // 100])[-3:] / 100
        print(f"{name:6s} {t.split('I:')[1].split('LUFS')[0].strip():>6} LUFS  peak {t.split('Peak:')[1].split('dBFS')[0].strip():>5} dBFS  loudest at {np.round(top, 2)}")
        os.remove(sp)
    sys.exit(0)
mix = voice + music + room + fx
pre = os.path.join(TMP, 'kth-ep04-premix.f32')
mix.astype(np.float32).tofile(pre)
del voice, music, room, fx

# ---- master: two-pass loudnorm (linear) + true-peak limiter ----
inp = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', pre]
# glue: gentle compression so the voice's peaks and the hits fit under -1 dBTP at -14 LUFS without the limiter crushing them
GLUE = 'acompressor=threshold=0.09:ratio=2.5:attack=8:release=160:knee=4:makeup=1'
r = run(['ffmpeg', '-hide_banner', '-nostats'] + inp + ['-af', f'{GLUE},loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json', '-f', 'null', '-'],
        capture_output=True, text=True)
j = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
print('pre-master (after glue)', j['input_i'], 'LUFS', j['input_tp'], 'dBTP', '| needs', round(-14 - float(j['input_i']), 1), 'dB')
af = (f"{GLUE},loudnorm=I=-14:TP=-1.5:LRA=20:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},"
      "alimiter=limit=0.86:level=false:attack=2:release=60,aresample=48000")
run(['ffmpeg', '-loglevel', 'error', '-y'] + inp + ['-af', af, '-c:a', 'pcm_s16le', OUT])
os.remove(pre)
r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', OUT, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, text=True)
tail = r.stderr[r.stderr.rindex('Summary'):]
I = float(tail.split('I:')[1].split('LUFS')[0])
TP = float(tail.split('Peak:')[1].split('dBFS')[0])
print(f'{OUT}  {DUR:.2f}s  {I:.1f} LUFS  {TP:.1f} dBTP')
if abs(I + 14) > 0.5 or TP > -1.0:
    sys.exit('master out of spec')
