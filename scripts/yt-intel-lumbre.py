"""Lumbre market intel: Spanish long-form Bible stories. Reads a yt-intel.mjs --niche lumbre run and writes report.md
plus sheet-*.jpg (thumbnails of the top outliers) into the same folder.

    python3 scripts/yt-intel-lumbre.py study/intel/lumbre-<date>

Ranks by MEDIAN outlier (views / the channel's own median long-form views); "hit rate" = share of videos >= 3x.
Clean sample: Spanish, on-niche, narrated non-fiction (no films, songs, sermons, kids' cartoons, Portuguese), channels
with >= 5 long uploads.
"""
import json, re, statistics as st, sys
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image, ImageDraw

D = Path(sys.argv[1])
J = json.load(open(D / 'intel.json'))
CH = {c['id']: c for c in J['channels']}
OFF = re.compile(r"pel[ií]cula|movie|full movie|trailer|cap[ií]tulo \d|novela|serie\b|temporada|canci[oó]n|c[aá]ntico|cantos?\b|song|"
                 r"m[uú]sica|alabanza|adoraci[oó]n|letra|lyric|karaoke|minecraft|roblox|fortnite|\ben vivo\b|\blive\b|directo|"
                 r"pr[eé]dica|predicaci[oó]n|serm[oó]n|pastor|culto|estudio b[ií]blico|devocional|anime|para ni[nñ]os|infantil|"
                 r"crian[cç]as|kids|quiz|podcast|\bdr\.", re.I)
PT = re.compile(r"ção|ções|ões|\bnão\b|\bvocê\b|\bdos\b|\bdo\b|\bda\b|\bem\b|\bele\b|\bela\b|deus\b", re.I)
SPANISH = re.compile(r"[áéíóúñ¿¡]|\b(el|la|los|las|del|que|de|y|en|por|qu[eé]|c[oó]mo|as[ií]|nadie|nunca)\b", re.I)
ALL = [v for v in J['videos'] if v.get('views')]
V = [v for v in ALL if SPANISH.search(v['title']) and not PT.search(v['title']) and not OFF.search(f"{v['title']} {v.get('channel', '')}")
     and CH.get(v['channelId'], {}).get('nLong', 0) >= 5 and CH[v['channelId']].get('median', 0) > 0]
NOW = datetime.now(timezone.utc)


def stats(vs):
    if not vs:
        return 0, 0, 0, 0
    o = [v['outlier'] for v in vs]
    return len(vs), st.median(o), sum(x >= 3 for x in o) / len(o), st.median([v['views'] for v in vs])


def table(title, groups, note=''):
    rows = []
    base = stats(V)
    for name, rx in groups:
        r = re.compile(rx, re.I)
        vs = [v for v in V if r.search(v['title'])]
        if len(vs) >= 6:
            n, mo, hr, mv = stats(vs)
            best = max(vs, key=lambda v: v['outlier'])
            rows.append((mo, f"| {name} | {n} | {mo:.2f}x | {hr:.0%} | {mv:,.0f} | {best['title'][:70]} ({best['views']:,}, {best['outlier']:.0f}x) |"))
    rows.sort(key=lambda r: -r[0])
    out = [f"## {title}", note, '', f"All clean videos: n={base[0]}, median {base[1]:.2f}x, hit rate {base[2]:.0%}, median views {base[3]:,.0f}", '',
           '| group | n | median outlier | hit rate (≥3x) | median views | best |', '|---|---|---|---|---|---|'] + [r[1] for r in rows]
    return '\n'.join(out) + '\n'


TOPICS = [
    ('Jesús: vida, pasión, resurrección', r'jes[uú]s|cristo|crucifi|resurrec|pasi[oó]n|nazaret|cruz'),
    ('María, madre de Jesús', r'\bmar[ií]a\b(?! magdalena)|virgen'),
    ('María Magdalena', r'magdalena'),
    ('Mujeres de la Biblia (any named woman)', r'mujer|ester|\brut\b|d[eé]bora|jezabel|dalila|betsab[eé]|reina|sara\b|rahab|abigail|rizpa|ana\b|eva\b|agar|noem[ií]|magdalena|mar[ií]a'),
    ('Enoc / prohibido / nefilim / caídos', r'enoc|prohibid|nefilim|gigantes|[aá]ngeles ca[ií]dos|vigilantes|lucifer|sellad'),
    ('Apocalipsis / profecía / fin', r'apocalipsis|profec|fin de los tiempos|segunda venida|anticristo|juicio final|revelaci[oó]n'),
    ('Ángeles (Miguel, Gabriel)', r'[aá]ngel|miguel|gabriel|querub|seraf'),
    ('Génesis (Adán, Caín, Noé, Babel)', r'ad[aá]n|\beva\b|ca[ií]n|abel|no[eé]\b|diluvio|babel|g[eé]nesis|ed[eé]n'),
    ('Patriarcas (Abraham, Isaac, Jacob, José)', r'abraham|isaac|jacob|esa[uú]|\bjos[eé]\b'),
    ('Moisés / Éxodo / plagas', r'mois[eé]s|[eé]xodo|plagas|fara[oó]n|egipto|mar rojo'),
    ('Reyes (David, Salomón, Saúl)', r'\bdavid\b|goliat|salom[oó]n|sa[uú]l\b|rey\b'),
    ('Ciudades malditas (Sodoma, Nínive, Babilonia, Jericó)', r'sodoma|gomorra|n[ií]nive|babilonia|jeric[oó]'),
    ('Profetas (Elías, Daniel, Jonás, Isaías…)', r'el[ií]as|eliseo|daniel|jon[aá]s|isa[ií]as|jerem[ií]as|ezequiel|zacar[ií]as|profeta'),
    ('Job / sufrimiento', r'\bjob\b|sufrimiento|lo perdi[oó] todo'),
    ('Apóstoles (Pedro, Pablo, Judas, los 12)', r'ap[oó]stol|pedro|pablo|judas|\b12\b|doce'),
    ('Villanos (Judas, Pilato, Herodes, Jezabel)', r'judas|pilato|herodes|jezabel|fara[oó]n|goliat|ca[ií]n|lucifer|sat[aá]n|diablo'),
    ('Vida cotidiana / historia ("así era")', r'as[ií] era|as[ií] viv|vida (cotidiana|en|de las)|en tiempos de|higiene|comida|c[oó]mo era'),
    ('Arqueología / ciencia', r'arqueolog|cient[ií]fic|hallaz|descubr|encontrar|hallaron|tumba|evidencia'),
    ('Amor / parejas / matrimonio', r'amor|pareja|esposa|esposo|matrimonio|casad|boda|romance|enamor'),
]
FORMATS = [
    ('"Así era…" (immersive, place/time)', r'\bas[ií] era|\bas[ií] viv|\bas[ií] ocurri|c[oó]mo era la vida'),
    ('"¿Qué pasó con X después…?"', r'qu[eé] pas[oó]|despu[eé]s de|qu[eé] hizo|qu[eé] fue de'),
    ('Hidden / untold ("nadie te contó", "oculta", "secreto")', r'nadie|nunca te|no te contaron|oculta|secret|verdad|revel|no sab[ei]s|desconocid'),
    ('Tragic / final ("el trágico final", "muerte")', r'tr[aá]gic|final|muri[oó]|muerte|c[oó]mo muri'),
    ('Explained / complete', r'explicad|explicaci[oó]n|completa|en orden|resumen|de principio a fin'),
    ('Why question ("¿Por qué…?")', r'por qu[eé]'),
    ('Any question', r'\?|¿'),
    ('Number / list', r'^\d|\b\d+ (cosas|secretos|mujeres|veces|razones|se[nñ]ales|personajes|profec|hombres|libros)'),
    ('Character name first ("Rut:", "Job:")', r'^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+( [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?\s*[:—–-]'),
    ('"La historia de…" / story', r'historia (de|completa)|la historia'),
    ('Emotional ("llorar", "impactante")', r'llor|impact|conmov|desgarr|escalofr|temblar|helad'),
    ('Second person ("tú", "si entiendes")', r'\bt[uú]\b|\bte\b|\bsi entiendes|\btu\b'),
    ('ALL CAPS words (≥ 2)', r'(\b[A-ZÁÉÍÓÚÑ]{4,}\b.*){2,}'),
    ('Year / date in title', r'\b\d{3,4} ?(a\.? ?c|d\.? ?c)|\ba[nñ]o \d'),
]
LENGTHS = [('3–8 min', 3, 8), ('8–15 min', 8, 15), ('15–25 min', 15, 25), ('25–40 min', 25, 40), ('40–60 min', 40, 60), ('60 min+', 60, 999)]

rep = ['# Lumbre: Spanish long-form Bible stories, market intel', '',
       f"Run: {D.name}. {len(J['queries'])} searches (YouTube, Spanish, last {J['days']} days), {len(ALL)} long-form videos, "
       f"{len(J['channels'])} channels; clean sample {len(V)} videos.", '',
       table('1. Topics', TOPICS), table('2. Title formats', FORMATS)]

rep += ['## 3. Length', '', '| length | n | median outlier | hit rate | median views |', '|---|---|---|---|---|']
for name, a, b in LENGTHS:
    n, mo, hr, mv = stats([v for v in V if a * 60 <= v['dur'] < b * 60])
    rep.append(f'| {name} | {n} | {mo:.2f}x | {hr:.0%} | {mv:,.0f} |')

# breakout channels: young channels whose median is already strong, or with a big hit
rep += ['', '## 4. Breakout channels (created in the last 18 months)', '',
        '| channel | created | subs | median long views | median length | uploads 90 d | best video |', '|---|---|---|---|---|---|---|']
young = []
for c in J['channels']:
    if not c.get('created') or not c.get('median'):
        continue
    age = (NOW - datetime.fromisoformat(c['created'].replace('Z', '+00:00'))).days
    vs = [v for v in V if v['channelId'] == c['id']]
    if age <= 548 and vs:
        best = max(vs, key=lambda v: v['views'])
        young.append((best['views'], f"| {c['name'][:32]} | {c['created'][:10]} | {c['subs']:,} | {c['median']:,.0f} | {c.get('medianDur', 0) / 60:.0f} min | {c.get('uploads90', '')} | {best['title'][:60]} ({best['views']:,}) |"))
young.sort(key=lambda r: -r[0])
rep += [r[1] for r in young[:30]]

rep += ['', '## 5. Top 60 outliers (clean sample)', '', '| outlier | views | min | subs | published | title | channel |', '|---|---|---|---|---|---|---|']
top = sorted(V, key=lambda v: -v['outlier'])
for v in top[:60]:
    rep.append(f"| {v['outlier']:.0f}x | {v['views']:,} | {v['dur'] / 60:.0f} | {v['subs']:,} | {v['published'][:10]} | {v['title'][:90]} | {v['channel'][:28]} |")
rep += ['', '## 6. Viewer requests in comments', ''] + [f"- ({r['likes']} likes) {r['text'][:200]}" for r in sorted(J['requests'], key=lambda r: -r['likes'])]
(D / 'report.md').write_text('\n'.join(rep) + '\n')

# contact sheets of the top outliers' thumbnails
thumbs = [v for v in top if (D / 'thumbs' / f"{v['id']}.jpg").exists()][:48]
for s in range(0, len(thumbs), 24):
    W = Image.new('RGB', (6 * 320, 4 * 205), 'white')
    d = ImageDraw.Draw(W)
    for i, v in enumerate(thumbs[s:s + 24]):
        im = Image.open(D / 'thumbs' / f"{v['id']}.jpg").convert('RGB').resize((320, 180))
        x, y = (i % 6) * 320, (i // 6) * 205
        W.paste(im, (x, y))
        d.text((x + 3, y + 182), f"{v['outlier']:.0f}x {v['views'] / 1e6:.2f}M {v['title'][:40]}", fill='black')
    W.save(D / f'sheet-{s // 24 + 1}.jpg', quality=88)
print(f'clean {len(V)} of {len(ALL)}; thumbs {len(thumbs)} -> {D}/report.md')
