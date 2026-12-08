"""KTH-Ep04-WallPreview audio: the two narration stretches, the music bed per stretch, room tone and the wall's own
sound layer, timed from the same anchor words as the picture (src/channels/kothon/ep04/wallTimes.ts).
Mastered to -14 LUFS / -1 dBTP.   python3 scripts/kothon-ep04-wall-mix.py  -> public/kothon/ep04/wall-preview-mix.wav

Sound layer:
- dark room before the lamp: clock tick and a low drone; the lamp switch clicks on "wall", the bed comes in with it;
- a thumbtack into cork for every card pin, the string pulled taut, a whoosh on every whip, a sub drop on card 6;
- grease pencil on the circle, a rubber stamp + low hit on CAPTURED;
- a reverse swell into each photo dive, a hard hit on the cut to black.
"""
import json, os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = 'public/kothon/audio'
G = 'public/audio/sfx/gen'
OUT = 'public/kothon/ep04/wall-preview-mix.wav'
TMP = os.environ.get('TMPDIR', '/tmp')


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, cwd=ROOT, **kw)


# timings from the TS module (bundled with esbuild, run in node)
js = os.path.join(TMP, 'kth-wall-times.cjs')
run(['npx', 'esbuild', 'src/channels/kothon/ep04/wallTimes.ts', '--bundle', '--platform=node', '--format=cjs',
     '--log-level=error', f'--outfile={js}'])
probe = f"const m=require({json.dumps(js)});console.log(JSON.stringify({{T:m.T,U:m.U,segs:m.WALL_SEGS,dur:m.WALL_PREVIEW_SEC,b:m.segStart(1)}}))"
W = json.loads(run(['node', '-e', probe], capture_output=True, text=True).stdout)
T, U, SEGS, DUR, BSTART = W['T'], W['U'], W['segs'], W['dur'], W['b']
AEND = SEGS[0][1] - SEGS[0][0]


def pt(nt):
    """video time of a narration time"""
    for i, (a, b) in enumerate(SEGS):
        if a - 1.0 <= nt <= b + 0.5:
            return (0 if i == 0 else BSTART) + (nt - a)
    raise ValueError(nt)


EV = []
def ev(f, at, db, ss=0, d=None, fi=0.01, fo=0.08):
    if at < 0:
        ss, d, at = ss - at, (d + at if d else None), 0
    EV.append((f, at, db, ss, d, fi, fo))

# ---- music (levelled to about -27 LUFS before ducking) ----
lamp = pt(T['wall'] + 0.05)
ev(f'{G}/sd-dron-oscuro.mp3', 0.0, -24, 0, lamp + 0.4, 0.4, 0.5)
ev(f'{A}/music/dark-walk.mp3', lamp - 0.05, -9.5, 0, AEND - lamp + 0.05, 0.25, 0.12)
ev(f'{A}/music/covert-affair.mp3', BSTART, -11.5, 14, DUR - BSTART, 0.4, 1.2)
# ---- room tone ----
ev(f'{A}/sfx/clock-ticking-2.mp3', 0.0, 12, 0, AEND, 0.3, 0.1)
ev(f'{A}/sfx/clock-ticking-2.mp3', BSTART, 9, 2, DUR - BSTART, 0.3, 1.0)

# ---- the wall ----
ev(f'{A}/sfx/switch-1.mp3', lamp - 0.04, -1, 0, 0.6)
ev(f'{G}/whoosh-cine-1.mp3', pt(T['wall']) - 0.1, -19, 0, 2.2, 0.2, 0.6)           # the big pull back
for i in range(6):
    ev(f'{G}/chincheta-corcho.mp3', pt(T['pinned'] + 0.05 + i * 0.13) - 0.03, 2 - (i % 2), 0, 0.5)
ev(f'{G}/hilo-tenso.mp3', pt(T['men'] + 0.1), -12, 0, 1.6, 0.05, 0.4)
# whips, one per card line
whips = ['captured', 'killed', 'found', 'twice', 'hired']
for i, k in enumerate(whips):
    ev(f'{G}/whoosh-corte-1.mp3', pt(T[k] - 0.18) - 0.06, -12 - (i % 2), 0, 0.9)
ev(f'{G}/whoosh-corte-1.mp3', pt(T['walk'] - 0.3) - 0.06, -11, 0, 0.9)
ev(f'{G}/sub-drop.mp3', pt(T['walk'] - 0.05), -18, 0, 2.2, 0.01, 0.8)           # card 6, the mystery
ev(f'{G}/sd-marcador-trazo.mp3', pt(T['walk'] + 0.05), -3, 0, 1.4)
ev(f'{G}/whoosh-cine-2.mp3', pt(T['start'] - 0.1) - 0.05, -18, 0, 1.2)
# dive into Eichmann's photo, then the hard cut
dive = pt(T['famous'] - 0.65)
ev(f'{G}/reverse-swell-1.mp3', AEND - 3.0, -13, 0, 3.0, 0.3, 0.02)
ev(f'{G}/flash-camara-antigua.mp3', pt(T['famous'] - 0.2), -14, 0, 0.8)
ev(f'{G}/impacto-cine-1.mp3', AEND - 0.02, -10, 0, 2.6, 0.005, 1.2)

# B: card 1 gets its stamp
ev(f'{G}/whoosh-cine-3.mp3', pt(U['onwall']) - 0.05, -18, 0, 1.6)
ev(f'{G}/sello-goma.mp3', pt(U['captured']) - 0.05, -3, 0, 1.0)
ev(f'{G}/impacto-bajo-1.mp3', pt(U['captured']) - 0.02, -12, 0, 1.8, 0.005, 0.8)
ev(f'{G}/whoosh-cine-1.mp3', pt(U['rest']) - 0.1, -20, 0, 2.2, 0.2, 0.6)
ev(f'{G}/papel-2.mp3', pt(U['because']), -8, 0, 1.0)
ev(f'{G}/reverse-swell-2.mp3', pt(U['write'] - 0.3) - 0.2, -11, 0, 1.6, 0.4, 0.3)
ev(f'{G}/maquina-escribir-1.mp3', pt(U['write']) + 0.3, -12, 0, 1.0)
ev(f'{G}/impacto-cine-2.mp3', DUR - 0.32, -3, 0, 0.32, 0.005, 0.25)

# ---- build ----
cmd = ['ffmpeg', '-loglevel', 'error', '-y']
fl, voices = [], []
for i, (a, b) in enumerate(SEGS):
    cmd += ['-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', 'public/kothon/ep04.mp3']
    at = 0 if i == 0 else BSTART
    fl.append(f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st={b - a - 0.06:.3f}:d=0.06,adelay={int(at * 1000)}:all=1[v{i}]')
    voices.append(f'[v{i}]')
fl.append(f"{''.join(voices)}amix=inputs={len(voices)}:normalize=0,apad=whole_dur={DUR:.3f},asplit[voice][key]")
music, rest = [], []
n0 = len(SEGS)
for j, (f, at, db, ss, d, fi, fo) in enumerate(EV):
    i = n0 + j
    cmd += ['-ss', f'{ss:.3f}'] + (['-t', f'{d:.3f}'] if d else []) + ['-i', f]
    chain = f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={db}dB'
    if d:
        chain += f',afade=t=in:d={fi},afade=t=out:st={max(0, d - fo):.3f}:d={fo}'
    chain += f',adelay={int(at * 1000)}:all=1[e{i}]'
    fl.append(chain)
    (music if ('/music/' in f or 'dron' in f) else rest).append(f'[e{i}]')
fl.append(f"{''.join(music)}amix=inputs={len(music)}:normalize=0:duration=longest[mraw]")
fl.append('[mraw][key]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=600:makeup=1[music]')
fl.append(f"[voice][music]{''.join(rest)}amix=inputs={2 + len(rest)}:normalize=0:duration=first,"
          f"atrim=0:{DUR:.3f},loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false,aresample=48000[out]")
cmd += ['-filter_complex', ';\n'.join(fl), '-map', '[out]', '-c:a', 'pcm_s16le', OUT]
run(cmd)
print(OUT, f'{DUR:.2f}s')
