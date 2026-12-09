"""FILE 004 English captions: script text (correct spelling of names) timed by the Whisper words, mapped to video time
with the reveal beats.   python3 scripts/kothon-ep04-srt.py <out.srt>"""
import json, re, difflib, subprocess, sys, os
W = json.load(open('src/data/narration/kothon-ep04.json'))['words']
js = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'kth-ep04-anchors.cjs')
subprocess.run(['npx', 'esbuild', 'src/channels/kothon/ep04/anchors.ts', '--bundle', '--platform=node', '--format=cjs', '--log-level=error', f'--outfile={js}'], check=True)
P = json.loads(subprocess.run(['node', '-e', f'console.log(JSON.stringify(require({json.dumps(js)}).PAUSES))'], capture_output=True, text=True, check=True).stdout)
V = lambda nt: nt + sum(p['d'] for p in P if p['nt'] <= nt)
lines = open('guiones/kothon/ep04-script.en.txt').read().splitlines()[3:]
text = ' '.join(l.replace('[beat]', '') for l in lines if l.strip() and not l.startswith('==='))
S = text.split()
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower().replace('’', "'").replace('ã', 'a').replace('ü', 'u').replace('ā', 'a'))
sm = difflib.SequenceMatcher(None, [norm(s) for s in S], [norm(w['text']) for w in W], autojunk=False)
T = [None] * len(S)
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        T[a + k] = (W[b + k]['start'], W[b + k]['end'])
matched = sum(t is not None for t in T)
# interpolate gaps
i = 0
while i < len(S):
    if T[i] is None:
        j = i
        while j < len(S) and T[j] is None: j += 1
        t0 = T[i - 1][1] if i > 0 else 0.0
        t1 = T[j][0] if j < len(S) else W[-1]['end']
        step = (t1 - t0) / (j - i + 1)
        for k in range(i, j): T[k] = (t0 + step * (k - i + 0.5), t0 + step * (k - i + 1))
        i = j
    i += 1
cues, cur = [], []
def flush():
    if cur: cues.append(list(cur)); cur.clear()
for k, w in enumerate(S):
    if cur:
        gap = V(T[k][0]) - V(T[cur[-1]][1])
        length = len(' '.join(S[c] for c in cur + [k]))
        if (gap > 0.6 and len(cur) >= 3) or length > 80 or T[k][1] - T[cur[0]][0] > 5.5: flush()
    cur.append(k)
    if re.search(r'[.!?]["”]?$', w) and len(' '.join(S[c] for c in cur)) > 28: flush()
flush()
def ts(x):
    ms = int(round(x * 1000)); return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
def wrap(s):
    if len(s) <= 42: return s
    best = min((abs(len(s[:m]) - len(s[m+1:])), m) for m in [i for i, c in enumerate(s) if c == ' '])[1]
    return s[:best] + '\n' + s[best + 1:]
out = []
for n, c in enumerate(cues):
    a, b = V(T[c[0]][0]), V(T[c[-1]][1]) + 0.15
    if n + 1 < len(cues): b = min(b, V(T[cues[n + 1][0]][0]) - 0.02)
    out.append(f'{n+1}\n{ts(a)} --> {ts(b)}\n{wrap(" ".join(S[k] for k in c))}\n')
open(sys.argv[1], 'w').write('\n'.join(out))
print(f'{len(S)} script words, {matched} matched to audio ({100*matched/len(S):.1f}%), {len(cues)} cues, last ends {V(T[-1][1]):.1f}s')
