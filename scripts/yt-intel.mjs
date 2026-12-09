/**
 * MARKET INTEL (demand engine layers 2–3): what is breaking out in a niche, with what formats and packaging.
 *
 *   node scripts/yt-intel.mjs [--niche kothon] [--days 365] [--queries file.txt] [--max-searches 60] [--out name]
 *
 * For each query: the most-viewed videos of the last N days (YouTube Data API v3 search, 100 units each), their stats,
 * their channels, and each channel's last 50 uploads as a baseline. A video's OUTLIER score = its views ÷ the median
 * views of its channel's long-form uploads, so a small channel's breakout ranks above a big channel's normal video.
 * Also: breakout channels (young channels with big views), title-format and length patterns, top-outlier thumbnails
 * (downloaded for scripts/yt-intel-report.py), and viewer requests from the comments of the top outliers.
 *
 * Key: YOUTUBE_API_KEY (env or .env) sent as the X-Goog-Api-Key header. In cloud sessions the key is a network secret
 * that the proxy injects into requests to youtube.googleapis.com, so no key is needed in the environment.
 * Quota: 10,000 units/day free; a 55-query run uses ~6,500. Every response is cached under study/intel/cache/, so a re-run
 * (or a run cut short by the quota) spends nothing on what it already has.
 * Output: study/intel/<niche>-<date>/  videos.csv · channels.csv · intel.json · report.md · thumbs/
 */
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
const NICHE = opt('niche', 'kothon');
const DAYS = Number(opt('days', 365));
const MAX_SEARCHES = Number(opt('max-searches', 60));
if (existsSync('.env') && !process.env.YOUTUBE_API_KEY) {
  const m = readFileSync('.env', 'utf8').match(/^YOUTUBE_API_KEY=(.+)$/m);
  if (m) process.env.YOUTUBE_API_KEY = m[1].trim();
}
const KEY = process.env.YOUTUBE_API_KEY || 'injected-by-proxy';

const QUERIES = {
  kothon: [
    // agencies
    'mossad', 'mossad operation', 'mossad agent', 'history of mossad', 'kgb', 'kgb spy', 'history of the kgb', 'cia',
    'cia operation', 'history of the cia', 'mi6', 'stasi', 'gru', 'soviet spy', 'israeli spy', 'chinese spy',
    // formats
    'pov you are a spy', 'pov spy', 'what if you joined', 'entire history of', 'spy documentary', 'espionage documentary',
    'spy story', 'cold war spy', 'double agent', 'defector', 'declassified', 'spy animated', 'animated war history',
    'military history animated', 'explained day by day', 'operation explained', 'intelligence agency explained',
    'spy recruitment', 'spy training', 'how spies', 'secret mission',
    // military neighbours
    'special forces', 'navy seals', 'sas', 'delta force', 'sniper story', 'world war 2 spy',
    // famous cases (topic demand)
    'eli cohen', 'entebbe', 'eichmann capture', 'cambridge five', 'kim philby', 'aldrich ames', 'robert hanssen',
    'berlin tunnel', 'operation wrath of god', 'cuban missile crisis', 'u2 spy plane',
  ],
  // Lumbre (Spanish faith channel): long-form Bible stories. Formats, then characters and events, then the
  // relationship angle the channel's Shorts are built on.
  lumbre: [
    // formats
    'historias de la biblia', 'historias biblicas', 'historia biblica completa', 'biblia animada', 'historias biblicas animadas',
    'la biblia narrada', 'documental biblico', 'personajes biblicos', 'mujeres de la biblia', 'historias biblicas para dormir',
    'misterios de la biblia', 'lo que no te contaron de la biblia', 'la verdadera historia de', 'arqueologia biblica',
    'toda la historia de la biblia', 'la historia completa de', 'que paso despues biblia', 'como era la vida en tiempos de jesus',
    // themes with search pull
    'libro de enoc', 'libros prohibidos de la biblia', 'apocalipsis explicado', 'profecias biblicas', 'nefilim gigantes',
    'angeles caidos', 'el fin de los tiempos biblia',
    // Old Testament stories
    'adan y eva', 'cain y abel', 'el arca de noe', 'torre de babel', 'sodoma y gomorra', 'abraham e isaac', 'jacob y esau',
    'jose y sus hermanos', 'moises', 'las 10 plagas de egipto', 'sanson y dalila', 'rut y noemi', 'david y goliat',
    'rey david y betsabe', 'rey salomon', 'reina de saba', 'jezabel', 'profeta elias', 'jonas y la ballena',
    'daniel en el foso de los leones', 'la reina ester', 'job biblia',
    // New Testament stories
    'vida de jesus', 'maria madre de jesus', 'maria magdalena', 'judas iscariote', 'poncio pilato', 'rey herodes',
    'apostol pedro', 'apostol pablo', 'los 12 apostoles', 'la crucifixion de jesus', 'resurreccion de jesus',
    // the channel's own lane
    'historias de amor de la biblia', 'parejas de la biblia',
  ],
}[NICHE];
const LANG = {kothon: 'en', lumbre: 'es'}[NICHE];
const queries = (opt('queries') && existsSync(opt('queries'))
  ? readFileSync(opt('queries'), 'utf8').split(/\n/).map((s) => s.trim()).filter(Boolean)
  : QUERIES
).slice(0, MAX_SEARCHES);

// a video counts for the niche when its title/tags/description talk about it (search results drift off-topic)
const NICHE_RE = {
  kothon:
    /spy|spies|espionage|intelligence|mossad|kgb|cia\b|mi6|mi5|stasi|gru\b|fsb|nkvd|agent|defector|double agent|cold war|operation|special forces|seal|delta force|\bsas\b|sniper|assassin|secret|declassified|military|soldier|war\b|commando|mission|soviet|nazi|ww2|wwii|world war|army|navy|raid|hostage|missile/i,
  lumbre:
    /biblia|b[ií]blic|jes[uú]s|\bdios\b|cristo|se[nñ]or|profet|ap[oó]stol|evangeli|testamento|cristian|iglesia|[aá]ngel|enoc|apocalipsis|nefilim|fara[oó]n|israel|hebre|templo|salmo|mois[eé]s|\bdavid\b|goliat|salom[oó]n|abraham|\bnoe\b|\bno[eé]\b|magdalena|judas|pilato|herodes|\bpedro\b|\bpablo\b|crucifi|resurrecci|sans[oó]n|jezabel|el[ií]as|jon[aá]s|\bdaniel\b|\bester\b|\bjob\b|\bjacob\b|\bjos[eé]\b|\bcain\b|\bca[ií]n\b|\bad[aá]n\b|babel|sodoma|plagas|\brut\b|betsab[eé]|reina de saba/i,
}[NICHE];

const CACHE = resolve('study/intel/cache');
mkdirSync(CACHE, {recursive: true});
let units = 0;
const COST = {search: 100, videos: 1, channels: 1, playlistItems: 1, commentThreads: 1};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (endpoint, params) => {
  const qs = new URLSearchParams(params).toString();
  const url = `https://youtube.googleapis.com/youtube/v3/${endpoint}?${qs}`;
  const f = join(CACHE, createHash('sha1').update(url).digest('hex') + '.json');
  if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8'));
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await fetch(url, {headers: {'X-Goog-Api-Key': KEY, Accept: 'application/json'}});
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      units += COST[endpoint] ?? 1;
      writeFileSync(f, JSON.stringify(j));
      return j;
    }
    const reason = j?.error?.errors?.[0]?.reason ?? r.status;
    if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') throw new Error('QUOTA');
    if (r.status === 403 && reason !== 'rateLimitExceeded') {
      // comments disabled and similar per-item refusals are not fatal
      if (endpoint === 'commentThreads') return {items: []};
      throw new Error(`${endpoint} ${r.status} ${reason}: ${j?.error?.message ?? ''}`);
    }
    await sleep(1500 * (attempt + 1));
  }
  return {items: []};
};
const chunks = (a, n) => Array.from({length: Math.ceil(a.length / n)}, (_, i) => a.slice(i * n, i * n + n));
const isoDur = (s) => {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s ?? '') ?? [];
  return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0);
};
const median = (a) => {
  const b = [...a].sort((x, y) => x - y);
  return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : 0;
};
const days = (iso) => Math.max(1, (Date.now() - new Date(iso).getTime()) / 864e5);

const out = resolve('study/intel', opt('out', `${NICHE}-${new Date().toISOString().slice(0, 10)}`));
mkdirSync(join(out, 'thumbs'), {recursive: true});
const after = new Date(Date.now() - DAYS * 864e5).toISOString();

const videos = new Map(); // id -> record
const hitsByQuery = {};
let stoppedByQuota = false;
try {
  // 1. searches
  for (const [qi, q] of queries.entries()) {
    const r = await api('search', {
      part: 'snippet', type: 'video', q, maxResults: 50, order: 'viewCount', publishedAfter: after,
      relevanceLanguage: LANG, safeSearch: 'none',
    });
    hitsByQuery[q] = (r.items ?? []).map((it) => it.id.videoId);
    for (const id of hitsByQuery[q]) if (!videos.has(id)) videos.set(id, {id, queries: []});
    for (const id of hitsByQuery[q]) videos.get(id).queries.push(q);
    process.stdout.write(`  search ${qi + 1}/${queries.length} (${units} units)\r`);
  }
  // 2. video stats
  for (const ids of chunks([...videos.keys()], 50)) {
    const r = await api('videos', {part: 'snippet,statistics,contentDetails', id: ids.join(','), maxResults: 50});
    for (const v of r.items ?? []) {
      Object.assign(videos.get(v.id), {
        title: v.snippet.title, channelId: v.snippet.channelId, channel: v.snippet.channelTitle,
        published: v.snippet.publishedAt, tags: (v.snippet.tags ?? []).join(' '), desc: (v.snippet.description ?? '').slice(0, 400),
        lang: v.snippet.defaultAudioLanguage ?? v.snippet.defaultLanguage ?? '',
        views: +v.statistics.viewCount || 0, likes: +v.statistics.likeCount || 0, comments: +v.statistics.commentCount || 0,
        dur: isoDur(v.contentDetails.duration), thumb: v.snippet.thumbnails?.medium?.url ?? v.snippet.thumbnails?.default?.url,
      });
    }
  }
} catch (e) {
  if (e.message !== 'QUOTA') throw e;
  stoppedByQuota = true;
}

// English, on-niche non-fiction (the report's clean sample)
const OFF = /full movie|movie|film\b|clip|scene|trailer|despicable|minion|\bgru (gets|and)|bluey|cartoon network|gameplay|android|\bgame\b|fortnite|roblox|minecraft|recitation|quran|surah|drama|episode|season \d|spy x family|anya|motu|patlu|lyric|remix|music video|full hd|dubbed|bollywood|hindi|bhojpuri|\bc-drama|asmr|fall asleep|sleep/i;
const ONNICHE = /spy|spies|espionage|intelligence|mossad|kgb|\bcia\b|mi6|mi5|stasi|\bgru\b|\bfsb\b|nkvd|agent|defector|cold war|operation|special forces|navy seal|\bseals?\b|delta force|\bsas\b|sniper|assassin|declassified|soviet|commando|mission|raid|hostage|green beret|ranger|enigma|codebreak|ww2|wwii|world war/i;
const english = (t) => {
  const L = [...t].filter((c) => /\p{L}/u.test(c));
  return L.length > 0 && L.filter((c) => c.charCodeAt(0) < 128).length / L.length > 0.97 &&
    !/\b(como|mataram|jak|kaise|ka|ki|ke|hai|se|ne|kya|der|die|und|les|el|los|las|del|di|il)\b/i.test(t);
};
// Spanish, on-niche narrated stories: no films, series, music, sermons or Portuguese (the Bible niche is full of them)
const OFF_ES = /pel[ií]cula|full movie|trailer|cap[ií]tulo \d|novela|serie\b|temporada|canci[oó]n|m[uú]sica|alabanza|adoraci[oó]n|letra|karaoke|minecraft|roblox|fortnite|\ben vivo\b|\blive\b|directo|pr[eé]dica|predicaci[oó]n|serm[oó]n|pastor|culto|estudio b[ií]blico|reflexi[oó]n del d[ií]a|devocional|oraci[oó]n de la|anime|dibujos para ni[nñ]os|para ni[nñ]os|infantil/i;
const spanish = (t) => /[áéíóúñ¿¡]|\b(el|la|los|las|del|que|de|y|en|historia|biblia|nadie|nunca|por|qu[eé]|c[oó]mo)\b/i.test(t) &&
  !/ção|ções|ões|\bnão\b|\bvocê\b|\bdos\b|\bdo\b|\bda\b|\bhistória da\b|\bem\b|\bpara o\b|\bele\b|\bela\b/i.test(t);
const isClean = NICHE === 'lumbre'
  ? (v) => spanish(v.title) && NICHE_RE.test(v.title) && !OFF_ES.test(`${v.title} ${v.channel}`)
  : (v) => english(v.title) && ONNICHE.test(v.title) && !OFF.test(`${v.title} ${v.channel}`);
const all = [...videos.values()].filter((v) => v.title);
const longform = all.filter((v) => v.dur >= 180 && NICHE_RE.test(`${v.title} ${v.tags} ${v.desc}`));

// 3. channels + baselines (last 50 uploads)
const channels = new Map();
try {
  const chIds = [...new Set(longform.map((v) => v.channelId))];
  for (const ids of chunks(chIds, 50)) {
    const r = await api('channels', {part: 'snippet,statistics,contentDetails', id: ids.join(','), maxResults: 50});
    for (const c of r.items ?? [])
      channels.set(c.id, {
        id: c.id, name: c.snippet.title, created: c.snippet.publishedAt, country: c.snippet.country ?? '',
        subs: +c.statistics.subscriberCount || 0, totalViews: +c.statistics.viewCount || 0, videoCount: +c.statistics.videoCount || 0,
        uploads: c.contentDetails?.relatedPlaylists?.uploads,
      });
  }
  // baseline for the channels that matter most (by their best niche video)
  const best = new Map();
  for (const v of longform) best.set(v.channelId, Math.max(best.get(v.channelId) ?? 0, v.views));
  // clean on-niche channels first (search drifts into film clips, cartoons and other languages), then the rest by best video
  const cleanCh = new Set(longform.filter(isClean).map((v) => v.channelId));
  const order = [...channels.values()]
    .sort((a, b) => (cleanCh.has(b.id) - cleanCh.has(a.id)) || (best.get(b.id) ?? 0) - (best.get(a.id) ?? 0))
    .slice(0, Number(opt('baselines', 700)));
  for (const [i, c] of order.entries()) {
    if (!c.uploads) continue;
    const pl = await api('playlistItems', {part: 'contentDetails', playlistId: c.uploads, maxResults: 50});
    const ids = (pl.items ?? []).map((it) => it.contentDetails.videoId);
    if (!ids.length) continue;
    const vr = await api('videos', {part: 'statistics,contentDetails,snippet', id: ids.join(','), maxResults: 50});
    const ups = (vr.items ?? []).map((v) => ({
      views: +v.statistics.viewCount || 0, dur: isoDur(v.contentDetails.duration), published: v.snippet.publishedAt, title: v.snippet.title,
    }));
    const lf = ups.filter((u) => u.dur >= 180 && days(u.published) >= 7);
    c.median = median(lf.map((u) => u.views));
    c.nLong = lf.length;
    c.nShorts = ups.filter((u) => u.dur < 180).length;
    c.medianDur = median(lf.map((u) => u.dur));
    c.uploads90 = ups.filter((u) => days(u.published) <= 90).length;
    c.oldestInSample = ups.length ? ups[ups.length - 1].published : '';
    c.recentTitles = ups.slice(0, 12).map((u) => u.title);
    process.stdout.write(`  baselines ${i + 1}/${order.length} (${units} units)\r`);
  }
} catch (e) {
  if (e.message !== 'QUOTA') throw e;
  stoppedByQuota = true;
}

// 4. scores
for (const v of longform) {
  const c = channels.get(v.channelId) ?? {};
  v.subs = c.subs ?? 0;
  v.chMedian = c.median ?? 0;
  v.chCreated = c.created ?? '';
  v.age = days(v.published);
  v.vpd = v.views / v.age;
  // outlier vs the channel's own median; fall back to subs when the channel has no baseline
  const base = c.median > 0 ? c.median : Math.max(1000, (c.subs ?? 0) * 0.05);
  v.outlier = v.views / Math.max(base, 500);
  v.engagement = v.views ? (v.likes + v.comments) / v.views : 0;
}

// 5. comments on the top outliers: what viewers ask for
const strong = longform.filter((v) => v.views >= 50000).sort((a, b) => b.outlier - a.outlier).slice(0, 30);
const requests = [];
try {
  for (const v of strong) {
    const r = await api('commentThreads', {part: 'snippet', videoId: v.id, maxResults: 100, order: 'relevance', textFormat: 'plainText'});
    for (const t of r.items ?? []) {
      const s = t.snippet.topLevelComment.snippet;
      const txt = s.textDisplay.replace(/\s+/g, ' ');
      const REQ = NICHE === 'lumbre'
        ? /\b(haz|hagan|has|haga|hacer|podr[ií]as|pueden|podr[ií]an)\b.{0,30}\b(video|historia|uno|una)\b|por favor (haz|hagan|cuenten|cuenta|hablen|habla)|me gustar[ií]a (que|ver)|pr[oó]ximo video|siguiente video|segunda parte|parte 2|cu[eé]ntanos|cuenten|hablen de|habla de|ojal[aá] (hagan|hicieran|hables)/i
        : /(do|make|cover)( a| one| an)? (video|episode|one)|please (do|cover|make)|you should (do|cover|make)|next (video|episode|one)|part 2|can you (do|make|cover)/i;
      if (REQ.test(txt))
        requests.push({video: v.id, likes: s.likeCount, text: txt.slice(0, 300)});
    }
  }
} catch (e) {
  if (e.message !== 'QUOTA') throw e;
  stoppedByQuota = true;
}

// 6. thumbnails of the top outliers (for the report script)
const top = longform.filter((v) => v.views >= 20000 && isClean(v)).sort((a, b) => b.outlier - a.outlier).slice(0, 400);
for (const v of top) {
  const f = join(out, 'thumbs', `${v.id}.jpg`);
  if (existsSync(f) || !v.thumb) continue;
  try {
    const r = await fetch(v.thumb);
    if (r.ok) writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  } catch {}
}

// 7. write
const esc = (s) => JSON.stringify(String(s ?? ''));
writeFileSync(join(out, 'intel.json'), JSON.stringify({niche: NICHE, days: DAYS, queries, hitsByQuery, units, stoppedByQuota, videos: longform, channels: [...channels.values()], requests, top: top.map((v) => v.id)}));
writeFileSync(
  join(out, 'videos.csv'),
  ['id,title,channel,subs,channel_median,views,outlier,views_per_day,days,dur_min,likes,comments,published,queries',
    ...longform.sort((a, b) => b.outlier - a.outlier).map((v) => [v.id, esc(v.title), esc(v.channel), v.subs, Math.round(v.chMedian), v.views, v.outlier.toFixed(2), Math.round(v.vpd), Math.round(v.age), (v.dur / 60).toFixed(1), v.likes, v.comments, v.published.slice(0, 10), esc(v.queries.join(' | '))].join(','))].join('\n'),
);
writeFileSync(
  join(out, 'channels.csv'),
  ['id,name,created,country,subs,total_views,videos,median_long_views,n_long,n_shorts,median_dur_min,uploads_90d',
    ...[...channels.values()].map((c) => [c.id, esc(c.name), (c.created ?? '').slice(0, 10), c.country, c.subs, c.totalViews, c.videoCount, Math.round(c.median ?? 0), c.nLong ?? '', c.nShorts ?? '', ((c.medianDur ?? 0) / 60).toFixed(1), c.uploads90 ?? ''].join(','))].join('\n'),
);
console.log(`\n✔ ${out}  (${longform.length} niche long-form videos, ${channels.size} channels, ${requests.length} comment requests, ${units} units${stoppedByQuota ? ', STOPPED BY QUOTA: run again tomorrow, cached calls are free' : ''})`);
