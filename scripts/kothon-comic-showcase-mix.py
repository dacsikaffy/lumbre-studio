"""KTH-ComicShowcase audio: FILE 003 narration 316.55–369.7 s after a 3.6 s cover, the episode's beds, room tone per
panel, and the board's own sound layer (whooshes on camera moves, page flips, typewriter on boxes, pops on bubbles,
a low hit on the break-out). Mastered to -14 LUFS / -1 dBTP.  python3 scripts/kothon-comic-showcase-mix.py
"""
import os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = 'public/kothon/audio'
T0, T_END, PRE = 316.55, 369.7, 3.6
DUR = T_END - T0 + PRE
r = lambda t: t - T0 + PRE
TMP = os.environ.get('TMPDIR', '/tmp')
WHOOSH = os.path.join(TMP, 'kth-whoosh.wav')
BOOM = os.path.join(TMP, 'kth-boom.wav')


def run(cmd):
    subprocess.run(cmd, check=True, cwd=ROOT)


# synthesized: a soft air whoosh (filtered pink noise, swelled) and a low sub hit
run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anoisesrc=d=0.75:c=pink:a=0.6',
     '-af', "highpass=f=250,lowpass=f=2600,afade=t=in:d=0.3:curve=qsin,afade=t=out:st=0.32:d=0.43:curve=qsin,aformat=channel_layouts=stereo,aresample=48000", WHOOSH])
run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='0.9*sin(2*PI*(55+70*exp(-12*t))*t)*exp(-4*t)':d=1.2:s=48000",
     '-af', 'aformat=channel_layouts=stereo', BOOM])

# (file, start in video s, gain dB, trim start, length, fade-in, fade-out)
EV = []
def ev(f, at, db, ss=0, d=None, fi=0.02, fo=0.1):
    EV.append((f, at, db, ss, d, fi, fo))

# music beds (levelled by ear against the episode mix)
ev(f'{A}/music/spy-glass.mp3', 0.0, -10, 0, 3.7, 0.05, 0.6)
ev(f'{A}/music/mystery-sax.mp3', 3.2, -15, 0, 33.6, 0.8, 1.4)
ev(f'{A}/music/crypto.mp3', r(349.63) - 0.4, -10.3, 60, 12.6, 1.0, 1.4)
ev(f'{A}/music/mystery-sax.mp3', r(361.5), -15.4, 30, DUR - r(361.5), 1.0, 2.0)
# room tone per panel
ev(f'{A}/sfx/rain-03.mp3', 3.0, -16, 2, 4.4, 0.6, 1.2)
ev(f'{A}/sfx/street-traffic-1.mp3', 6.4, -12, 5, 6.2, 0.6, 1.2)
ev(f'{A}/sfx/rain-03.mp3', r(349.5), -18, 8, 4.6, 0.6, 1.2)
# board sounds
for t in [0.05, r(316.5), r(319.55), r(325.3), r(334.3), r(335.1), r(336.2), r(338.45), r(349.6), r(354.05), r(355.95), r(361.8), r(364.95)]:
    ev(WHOOSH, t - 0.05, -17)
for t in [r(346.15), r(368.2)]:
    ev(WHOOSH, t, -21)
for t in [3.15, r(349.0)]:
    ev(f'{A}/sfx/page-flip-01a.mp3', t, -2)
for t, d in [(r(316.9), 0.7), (r(345.0), 0.55), (r(349.85), 0.55), (r(362.35), 0.4), (r(329.95), 1.3)]:
    ev(f'{A}/sfx/typewriter-1.mp3', t, -17, 3, d, 0.01, 0.08)
for t in [r(322.85), r(354.35), r(366.95)]:
    ev(f'{A}/sfx/switch-1.mp3', t, -16, 0, 0.3)
ev(f'{A}/sfx/coffee-cup-1.mp3', r(334.5), -10, 0, 1.0)
ev(f'{A}/sfx/paper-rustle-2.mp3', r(329.6), -16, 0, 0.8)
ev(f'{A}/sfx/door-1-close.mp3', 2.15, -9, 0, 0.6)  # the CLASSIFIED stamp
ev(BOOM, 0.75, -8)  # title slam
ev(BOOM, r(362.1), -6)  # break-out

cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(T0), '-t', str(T_END - T0), '-i', 'public/kothon/ep03.mp3']
fl = [f'[0:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={int(PRE * 1000)}:all=1,apad=whole_dur={DUR:.3f},asplit[voice][key]']
music, rest = [], []
for i, (f, at, db, ss, d, fi, fo) in enumerate(EV, start=1):
    cmd += ['-ss', str(ss)] + (['-t', str(d)] if d else []) + ['-i', f]
    chain = f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={db}dB'
    if d:
        chain += f',afade=t=in:d={fi},afade=t=out:st={max(0, d - fo):.3f}:d={fo}'
    chain += f',adelay={int(at * 1000)}:all=1[e{i}]'
    fl.append(chain)
    (music if '/music/' in f else rest).append(f'[e{i}]')
fl.append(f"{''.join(music)}amix=inputs={len(music)}:normalize=0:duration=longest[mraw]")
fl.append('[mraw][key]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=600:makeup=1[music]')
fl.append(f"[voice][music]{''.join(rest)}amix=inputs={2 + len(rest)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false,aresample=48000[out]")
cmd += ['-filter_complex', ';\n'.join(fl), '-map', '[out]', '-c:a', 'pcm_s16le', 'public/kothon/comic/showcase-mix.wav']
run(cmd)
print('public/kothon/comic/showcase-mix.wav')
