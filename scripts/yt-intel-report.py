"""Turn a yt-intel.mjs run into decisions: which formats, lengths, topics and packaging break out in the niche.

  python3 scripts/yt-intel-report.py study/intel/<niche>-<date>

Reads intel.json + thumbs/, writes report.md and sheet-*.jpg (contact sheets of the top outliers, labelled
with views, outlier score and thumbnail lightness) into the same folder.

Every table ranks by MEDIAN outlier (views / the channel's own median), not raw views, so a format wins because
it beats its channels' normal, not because big channels use it. "hit rate" = share of videos with outlier >= 3.
"""
import json
import re
import statistics as st
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

import cv2
import numpy as np

D = Path(sys.argv[1])
J = json.load(open(D / 'intel.json'))
CH = {c['id']: c for c in J['channels']}
# clean sample: English, on-niche non-fiction. Search drifts into film clips, cartoons ("Gru"), games, music and other
# languages; those are dropped. Outlier scores only count where the channel has a real baseline (>= 5 long uploads).
OFF = re.compile(r'full movie|movie|film\b|clip|scene|trailer|despicable|minion|\bgru (gets|and)|bluey|cartoon network|gameplay|'
                 r'android|\bgame\b|fortnite|roblox|minecraft|recitation|quran|surah|drama|episode|season \d|spy x family|anya|'
                 r'motu|patlu|lyric|remix|music video|full hd|dubbed|bollywood|hindi|bhojpuri|\bc-drama|asmr|fall asleep|sleep', re.I)
ONNICHE = re.compile(r'spy|spies|espionage|intelligence|mossad|kgb|\bcia\b|mi6|mi5|stasi|\bgru\b|\bfsb\b|nkvd|agent|defector|'
                     r'cold war|operation|special forces|navy seal|\bseals?\b|delta force|\bsas\b|sniper|assassin|declassified|'
                     r'soviet|commando|mission|raid|hostage|green beret|ranger|enigma|codebreak|ww2|wwii|world war', re.I)


def english(t):
    letters = [c for c in t if c.isalpha()]
    return letters and sum(c.isascii() for c in letters) / len(letters) > 0.97 and not re.search(
        r'\b(como|mataram|jak|kaise|ka|ki|ke|hai|se|ne|kya|der|die|und|les|el|los|las|del|di|il)\b', t, re.I)


ALL = [v for v in J['videos'] if v.get('views')]
V = [v for v in ALL if english(v['title']) and ONNICHE.search(v['title']) and not OFF.search(f"{v['title']} {v.get('channel', '')}")
     and CH.get(v['channelId'], {}).get('nLong', 0) >= 5 and CH[v['channelId']].get('median', 0) > 0]
print(f'clean sample: {len(V)} of {len(ALL)}')
NOW = datetime.now(timezone.utc)

FORMATS = [
    ('POV / second person', r'\bpov\b|\byou\b|\byour\b|\byou\'re\b'),
    ('What if / hypothetical', r'\bwhat if\b|\bwhat would happen\b|\bif you\b'),
    ('Entire / full history', r'entire history|full history|complete history|history of'),
    ('How X did Y', r'^how\b|\bhow (the|a|an|one|this|mossad|cia|kgb|mi6|israel)'),
    ('Why X', r'^why\b|\bwhy (the|did|is|was|do)'),
    ('Question title', r'\?'),
    ('Number / listicle', r'^\d+\b|\b(top|\d+) (most|best|worst|deadliest|craziest|insane|times|ways|spies|operations|missions|things)\b'),
    ('Superlative (most/deadliest)', r'\bmost\b|deadliest|craziest|greatest|best|worst|insane|biggest|dangerous|brutal'),
    ('The X who / that', r'\bthe (spy|man|woman|agent|soldier|sniper|pilot|operator|kgb|cia|mossad)? ?(who|that)\b'),
    ('Story / untold / true', r'\bstory\b|\buntold\b|\btrue\b|\bsecret\b|\bhidden\b'),
    ('Explained / documentary', r'explained|documentary|\bdocu\b|analysis|breakdown'),
    ('Day by day / timeline', r'day by day|minute by minute|hour by hour|timeline|every (day|minute)'),
    ('Operation name', r'\boperation\b'),
    ('Animated (title/tags)', r'animat|cartoon|illustrat'),
    ('Real person / interview', r'interview|former|ex-|reacts|tells|reveals|explains'),
    ('Year / era in title', r'\b(19[0-9]{2}|20[0-2][0-9])\b'),
    ('ALL-CAPS word', None),
    ('Parentheses / brackets', r'[\(\[]'),
    ('Colon / pipe / dash split', r'[:|]| - | – | — '),
]
TOPICS = [
    ('Mossad / Israel', r'mossad|israel|shin bet|idf|unit 8200|eli cohen|entebbe|eichmann|munich'),
    ('KGB / Soviet', r'kgb|soviet|ussr|nkvd|smersh|stalin|kremlin'),
    ('GRU / modern Russia', r'\bgru\b|\bfsb\b|putin|russia|wagner|spetsnaz|ukrain'),
    ('CIA / US', r'\bcia\b|\bfbi\b|\bnsa\b|\boss\b|langley|american spy'),
    ('MI6 / British', r'mi6|mi5|british|cambridge five|philby|\bsis\b'),
    ('Stasi / East Germany', r'stasi|east german|berlin wall|\bgdr\b'),
    ('China / N. Korea / Iran / other', r'china|chinese|\bmss\b|north korea|iran|pakistan|\bisi\b|india|\braw\b'),
    ('Special forces', r'navy seal|\bseals?\b|delta force|green beret|ranger|special forces|\bsas\b|commando|sniper|tier one|jsoc'),
    ('WW2', r'world war|ww2|wwii|ww ii|nazi|gestapo|hitler|d-day|1944|1943|1942'),
    ('Cold War', r'cold war|iron curtain|cuban|berlin|u-?2|missile crisis|196\d|197\d|198\d'),
    ('Defectors / moles / traitors', r'defect|double agent|traitor|\bmole\b|betray|ames|hanssen'),
    ('Assassinations / hits', r'assassin|killed|kill|hit squad|poison|wrath of god'),
    ('Hostage / rescue / raid', r'hostage|rescue|raid|entebbe|siege'),
    ('Women spies', r'woman|women|female|girl|lady|she\b|her\b|honeytrap|honey trap'),
    ('Recruitment / training / selection', r'recruit|training|selection|test|how to become|join'),
    ('Modern / current events', r'2024|2025|2026|iran|gaza|hamas|hezbollah|ukrain|pager'),
]
DUR = [(0, 8, '3–8 min'), (8, 12, '8–12 min'), (12, 20, '12–20 min'), (20, 40, '20–40 min'), (40, 90, '40–90 min'), (90, 1e9, '90+ min')]


def caps(t):
    return any(len(w) >= 3 and w.isupper() and w.isalpha() for w in re.findall(r"[A-Za-z']+", t))


def stats(vs):
    o = [v['outlier'] for v in vs]
    return dict(n=len(vs), med_out=st.median(o) if o else 0, hit=sum(x >= 3 for x in o) / len(o) if o else 0,
                med_views=st.median([v['views'] for v in vs]) if vs else 0,
                med_vpd=st.median([v['vpd'] for v in vs]) if vs else 0)


def fmt_n(x):
    return f'{x / 1e6:.1f}M' if x >= 1e6 else f'{x / 1e3:.0f}k' if x >= 1e3 else f'{x:.0f}'


def table(rows, head):
    out = '| ' + ' | '.join(head) + ' |\n|' + '---|' * len(head) + '\n'
    for r in rows:
        out += '| ' + ' | '.join(str(x) for x in r) + ' |\n'
    return out


def group_table(groups, min_n=5):
    base = stats(V)
    rows = []
    for name, vs in groups:
        if len(vs) < min_n:
            continue
        s = stats(vs)
        rows.append((name, s['n'], f"{s['med_out']:.2f}", f"{s['hit'] * 100:.0f}%", fmt_n(s['med_views']), fmt_n(s['med_vpd']),
                     f"{s['med_out'] / max(base['med_out'], 1e-9):.2f}x"))
    rows.sort(key=lambda r: -float(r[2]))
    return table(rows, ['', 'videos', 'median outlier', 'hit rate (≥3x)', 'median views', 'median views/day', 'vs all']) + \
        f"\nAll niche long-form: {base['n']} videos, median outlier {base['med_out']:.2f}, hit rate {base['hit'] * 100:.0f}%.\n"


def text(v):
    return f"{v['title']} {v.get('tags', '')}".lower()


# ── thumbnails: lightness (LAB L mean, 0–100), saturation, contrast ──
for v in V:
    f = D / 'thumbs' / f"{v['id']}.jpg"
    if f.exists():
        im = cv2.imread(str(f))
        if im is not None:
            lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(float)
            hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(float)
            v['light'] = lab[..., 0].mean() / 2.55
            v['sat'] = hsv[..., 1].mean() / 2.55
            v['contrast'] = lab[..., 0].std() / 2.55
            # share of near-pure-red/yellow pixels (accent colour use)
            h, s, val = hsv[..., 0], hsv[..., 1], hsv[..., 2]
            v['red'] = float((((h < 8) | (h > 170)) & (s > 140) & (val > 90)).mean())
            v['yellow'] = float(((h > 18) & (h < 35) & (s > 140) & (val > 120)).mean())

md = f"# Market intel: {J['niche']} ({D.name})\n\n"
md += f"Searches: {len(J['queries'])} (most-viewed of the last {J['days']} days each) · niche long-form videos: {len(V)} · " \
      f"clean sample (English, on-niche non-fiction, channel baseline ≥ 5 uploads): {len(V)} · channels: {len(CH)} · API units: {J['units']}{' · STOPPED BY QUOTA' if J.get('stoppedByQuota') else ''}\n\n"
md += 'Outlier = views ÷ the channel\'s median long-form views (last 50 uploads). It shows what beats a channel\'s normal.\n\n'

# 1. top outliers
md += '## 1. Top 40 breakout videos (by outlier)\n\n'
top = sorted([v for v in V if v['views'] >= 50000], key=lambda v: -v['outlier'])[:40]
md += table([(i + 1, v['title'].replace('|', '/'), v['channel'].replace('|', '/'), fmt_n(v['subs']), fmt_n(v['views']),
              f"{v['outlier']:.1f}x", f"{v['dur'] / 60:.0f}", v['published'][:10], f"{v.get('light', 0):.0f}")
             for i, v in enumerate(top)],
            ['#', 'title', 'channel', 'subs', 'views', 'outlier', 'min', 'published', 'thumb L']) + '\n'

# 2. formats
groups = []
for name, rx in FORMATS:
    if rx is None:
        groups.append((name, [v for v in V if caps(v['title'])]))
    else:
        r = re.compile(rx, re.I)
        groups.append((name, [v for v in V if r.search(v['title'] if name != 'Animated (title/tags)' else text(v))]))
md += '## 2. Title formats\n\n' + group_table(groups) + '\n'
tl = [len(v['title']) for v in top]
md += f"Top-40 title length: median {st.median(tl):.0f} characters (range {min(tl)}–{max(tl)}).\n\n"

# 3. length
md += '## 3. Video length\n\n' + group_table([(n, [v for v in V if a <= v['dur'] / 60 < b]) for a, b, n in DUR], 3) + '\n'

# 4. topics
md += '## 4. Topics and agencies\n\n' + group_table([(n, [v for v in V if re.search(rx, text(v), re.I)]) for n, rx in TOPICS]) + '\n'

# 5. thumbnails
lv = [v for v in V if 'light' in v]
if lv:
    md += '## 5. Thumbnails (downloaded top outliers)\n\n'
    lv.sort(key=lambda v: -v['outlier'])
    half = len(lv) // 2
    for name, grp in (('top half by outlier', lv[:half]), ('bottom half', lv[half:])):
        md += f"- {name} ({len(grp)}): lightness median {st.median([v['light'] for v in grp]):.0f}, saturation {st.median([v['sat'] for v in grp]):.0f}, " \
              f"contrast {st.median([v['contrast'] for v in grp]):.0f}, red accent {st.median([v['red'] for v in grp]) * 100:.1f}%, yellow {st.median([v['yellow'] for v in grp]) * 100:.1f}%\n"
    bands = [(0, 35, 'dark (<35)'), (35, 45, '35–45'), (45, 55, '45–55'), (55, 101, 'bright (55+)')]
    md += '\n' + group_table([(n, [v for v in lv if a <= v['light'] < b]) for a, b, n in bands], 3) + '\n'
    md += 'Our FILE 001 thumbnails: V3 bright comic 56–64; the first dark rounds 22–39.\n\n'

# 6. breakout channels
md += '## 6. Breakout channels (created in the last 24 months, niche videos ≥ 100k views)\n\n'
by_ch = defaultdict(list)
for v in V:
    by_ch[v['channelId']].append(v)
rows = []
for cid, vs in by_ch.items():
    c = CH.get(cid, {})
    if not c.get('created'):
        continue
    age_m = (NOW - datetime.fromisoformat(c['created'].replace('Z', '+00:00'))).days / 30.4
    big = max(v['views'] for v in vs)
    if age_m <= 24 and big >= 100000:
        rows.append((c['name'].replace('|', '/'), f'{age_m:.0f}', fmt_n(c['subs']), fmt_n(c.get('median', 0)), c.get('nLong', ''),
                     c.get('nShorts', ''), f"{c.get('medianDur', 0) / 60:.0f}", c.get('uploads90', ''), fmt_n(big),
                     ' / '.join(t.replace('|', '/')[:60] for t in (c.get('recentTitles') or [])[:3])))
rows.sort(key=lambda r: -float(r[2].rstrip('kM')) * (1e6 if r[2].endswith('M') else 1e3 if r[2].endswith('k') else 1))
md += table(rows, ['channel', 'age (months)', 'subs', 'median views', 'long', 'shorts', 'median min', 'uploads 90d', 'best niche video', 'recent titles']) + '\n'

# 7. established channels in the niche (who owns the feed)
md += '## 7. Channels with the most niche views in the sample\n\n'
agg = sorted(by_ch.items(), key=lambda kv: -sum(v['views'] for v in kv[1]))[:25]
md += table([(CH.get(cid, {}).get('name', '?').replace('|', '/'), fmt_n(CH.get(cid, {}).get('subs', 0)), CH.get(cid, {}).get('created', '')[:7],
              len(vs), fmt_n(sum(v['views'] for v in vs)), fmt_n(CH.get(cid, {}).get('median', 0)),
              f"{CH.get(cid, {}).get('medianDur', 0) / 60:.0f}", CH.get(cid, {}).get('uploads90', ''))
             for cid, vs in agg], ['channel', 'subs', 'created', 'videos in sample', 'views in sample', 'median views', 'median min', 'uploads 90d']) + '\n'

# 8. per-query demand (what the top results of each search pull)
md += '## 8. Search pull per query (median views of the top 50 results of the last year)\n\n'
byid = {v['id']: v for v in V}
qrows = []
for q, ids in J['hitsByQuery'].items():
    vs = [byid[i] for i in ids if i in byid]
    if len(vs) >= 5:
        qrows.append((q, len(vs), fmt_n(st.median([v['views'] for v in vs])), fmt_n(max(v['views'] for v in vs)),
                      f"{st.median([v['outlier'] for v in vs]):.2f}"))
qrows.sort(key=lambda r: -float(r[2].rstrip('kM')) * (1e6 if r[2].endswith('M') else 1e3 if r[2].endswith('k') else 1))
md += table(qrows, ['query', 'niche long-form results', 'median views', 'max views', 'median outlier']) + '\n'

# 9. comment requests
md += '## 9. What viewers ask for in the comments of the top outliers\n\n'
for r in sorted(J['requests'], key=lambda r: -r['likes'])[:60]:
    md += f"- ({r['likes']} likes) {r['text']}\n"

(D / 'report.md').write_text(md)

# contact sheets: top outliers with thumbnails, 4 x 6 per sheet
tv = [v for v in sorted(V, key=lambda v: -v['outlier']) if (D / 'thumbs' / f"{v['id']}.jpg").exists()]
for s in range(0, min(len(tv), 72), 24):
    tiles = []
    for v in tv[s:s + 24]:
        im = cv2.resize(cv2.imread(str(D / 'thumbs' / f"{v['id']}.jpg")), (480, 270))
        bar = np.full((54, 480, 3), 20, np.uint8)
        cv2.putText(bar, f"#{tv.index(v) + 1} {v['outlier']:.1f}x  {fmt_n(v['views'])}  {v['dur'] / 60:.0f}m  L{v.get('light', 0):.0f}",
                    (6, 22), 0, 0.6, (0, 255, 255), 2)
        cv2.putText(bar, v['title'][:58], (6, 46), 0, 0.45, (230, 230, 230), 1)
        tiles.append(np.vstack([im, bar]))
    while len(tiles) % 4:
        tiles.append(np.zeros_like(tiles[0]))
    sheet = np.vstack([np.hstack(tiles[i:i + 4]) for i in range(0, len(tiles), 4)])
    cv2.imwrite(str(D / f'sheet-{s // 24 + 1}.jpg'), sheet, [cv2.IMWRITE_JPEG_QUALITY, 85])
print(D / 'report.md')
