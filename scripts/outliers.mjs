/**
 * MOTOR DE DEMANDA, capa 2–3: prueba de explosión (outliers) + peticiones en comentarios. Guía: docs/DEMAND_ENGINE.md
 *
 *   node scripts/outliers.mjs [--top 40] [--days 90] [--region MX] [--queries "a;b;c"]
 *
 * Toma las búsquedas con más demanda del último mapa (study/demand/<fecha>/queries.csv) y, para cada una, pide a la
 * YouTube Data API los vídeos más vistos de los últimos N días en español. Mide:
 *   · vistas, vistas/día, duración (Short ≤ 3 min o largo), suscriptores del canal
 *   · OUTLIER = vistas ÷ suscriptores del canal (≥ 5× = el tema/título hizo más que el canal)
 *   · saturación = cuántos canales grandes (≥ 500K) dominan la búsqueda
 *   · peticiones literales en los comentarios de los mejores outliers ("oración por mi hijo…")
 * Salida: study/outliers/<fecha>/ outliers.md · videos.csv · requests.md
 * Cuota: ~100 unidades por búsqueda (10.000/día gratis). Clave en .env: YOUTUBE_API_KEY.
 */
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
const KEY = process.env.YOUTUBE_API_KEY ?? env.match(/^YOUTUBE_API_KEY=(.+)$/m)?.[1]?.trim();
if (!KEY) throw new Error('Falta YOUTUBE_API_KEY en .env');
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
const TOP = Number(opt('top', 40));
const DAYS = Number(opt('days', 90));
const REGION = opt('region', 'MX');
// --duration medium,long → solo vídeos largos (medium = 4–20 min, long = > 20 min): una búsqueda por duración.
const DURS = opt('duration', 'any').split(',').map((s) => s.trim());
// --demand <carpeta> = otro mapa de demanda (p. ej. study/demand/longform); --exclude = regex de búsquedas a saltar
const DEMAND_DIR = opt('demand');
const EXCLUDE = opt('exclude') ? new RegExp(opt('exclude'), 'i') : null;
const API = 'https://www.googleapis.com/youtube/v3';
let units = 0;

const call = async (path, params, cost) => {
  const u = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries({...params, key: KEY})) u.searchParams.set(k, String(v));
  const r = await fetch(u);
  units += cost;
  const j = await r.json();
  if (j.error) {
    if (j.error.code === 403 && /comment/i.test(path)) return {items: []};
    throw new Error(`${path}: ${j.error.code} ${j.error.message}`);
  }
  return j;
};

/* ── búsquedas a analizar ── */
const parseCsvLine = (line) => {
  const out = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      out.push(cell);
      cell = '';
    } else cell += c;
  }
  out.push(cell);
  return out;
};
let queries = [];
let demandScore = {};
if (opt('queries')) queries = opt('queries').split(';').map((s) => s.trim()).filter(Boolean);
else {
  const dir = resolve('study/demand');
  const latest = DEMAND_DIR ? resolve(DEMAND_DIR) : join(dir, readdirSync(dir).filter((d) => /^\d{4}-/.test(d) && existsSync(join(dir, d, 'queries.csv'))).sort().pop() ?? '');
  if (!existsSync(join(latest, 'queries.csv'))) throw new Error('Primero: npm run demand');
  const lines = readFileSync(join(latest, 'queries.csv'), 'utf8').replace(/^﻿/, '').trim().split('\n').slice(1);
  const rows = lines.map(parseCsvLine).map(([q, score]) => ({q, score: +score}));
  // evita casi-duplicados ("oracion para dormir" / "oracion para dormir tranquilo")
  for (const r of rows) {
    if (queries.length >= TOP) break;
    const k = r.q.toLowerCase();
    if (EXCLUDE?.test(k)) continue;
    if (queries.some((x) => k.startsWith(x.toLowerCase()) && k.split(' ').length - x.split(' ').length <= 1)) continue;
    queries.push(r.q);
    demandScore[r.q] = r.score;
  }
}
console.log(`▶ ${queries.length} búsquedas · últimos ${DAYS} días · región ${REGION}`);

const after = new Date(Date.now() - DAYS * 864e5).toISOString();
const iso = (d) => {
  const m = (d ?? "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) ?? [];
  return (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0);
};
const chCache = new Map();
const results = [];
const allVideos = new Map();
for (const q of queries) {
  const ids = [];
  for (const dur of DURS) {
    const s = await call('search', {part: 'snippet', q, type: 'video', regionCode: REGION, relevanceLanguage: 'es', publishedAfter: after, order: 'viewCount', maxResults: 25, ...(dur !== 'any' ? {videoDuration: dur} : {})}, 100);
    for (const i of s.items) if (i.id.videoId && !ids.includes(i.id.videoId)) ids.push(i.id.videoId);
  }
  if (!ids.length) continue;
  const v = {items: []};
  for (let i = 0; i < ids.length; i += 50) v.items.push(...(await call('videos', {part: 'snippet,statistics,contentDetails', id: ids.slice(i, i + 50).join(',')}, 1)).items);
  const need = [...new Set(v.items.map((x) => x.snippet.channelId))].filter((c) => !chCache.has(c));
  for (let i = 0; i < need.length; i += 50) {
    const c = await call('channels', {part: 'statistics,snippet', id: need.slice(i, i + 50).join(',')}, 1);
    for (const ch of c.items) chCache.set(ch.id, {subs: +(ch.statistics.subscriberCount ?? 0), vids: +(ch.statistics.videoCount ?? 0), name: ch.snippet.title});
  }
  const vids = v.items.map((x) => {
    const ch = chCache.get(x.snippet.channelId) ?? {subs: 0, vids: 0, name: '?'};
    const views = +(x.statistics.viewCount ?? 0);
    const days = Math.max(1, (Date.now() - new Date(x.snippet.publishedAt)) / 864e5);
    const dur = iso(x.contentDetails.duration);
    return {
      id: x.id,
      q,
      title: x.snippet.title,
      channel: ch.name,
      subs: ch.subs,
      views,
      likes: +(x.statistics.likeCount ?? 0),
      comments: +(x.statistics.commentCount ?? 0),
      days: +days.toFixed(1),
      perDay: Math.round(views / days),
      dur,
      short: dur <= 180,
      outlier: +(views / Math.max(ch.subs, 1000)).toFixed(1),
      published: x.snippet.publishedAt.slice(0, 10),
    };
  });
  for (const x of vids) allVideos.set(x.id, x);
  const med = (a) => {
    const s2 = [...a].sort((x, y) => x - y);
    return s2.length ? s2[Math.floor(s2.length / 2)] : 0;
  };
  results.push({
    q,
    demand: demandScore[q] ?? null,
    n: vids.length,
    medViews: med(vids.map((x) => x.views)),
    over100k: vids.filter((x) => x.views >= 1e5).length,
    outliers: vids.filter((x) => x.outlier >= 5 && x.views >= 2e4).length,
    smallWinners: vids.filter((x) => x.subs < 1e5 && x.views >= 1e5).length,
    bigChannels: new Set(vids.filter((x) => x.subs >= 5e5).map((x) => x.channel)).size,
    shortsShare: Math.round((vids.filter((x) => x.short).length / vids.length) * 100),
    top: [...vids].sort((a, b) => b.outlier - a.outlier).slice(0, 3),
  });
  process.stdout.write(`  ${results.length}/${queries.length} ${q}\r`);
}

/* ── comentarios: peticiones literales en los 2 mejores outliers de cada búsqueda ── */
const reqCount = new Map();
const commentTargets = [...new Set(results.flatMap((r) => r.top.slice(0, 2).map((x) => x.id)))];
const REQ = /(oraci[oó]n|ora|orar|oren|pido|pidan|petici[oó]n|hagan?|haz|sub[ae]n?|hablen?|habla)\s+(una\s+)?(oraci[oó]n\s+)?(por|para|de|sobre|acerca de)\s+([^.!?\n]{3,60})/gi;
for (const id of commentTargets) {
  const c = await call('commentThreads', {part: 'snippet', videoId: id, maxResults: 100, order: 'relevance', textFormat: 'plainText'}, 1);
  for (const it of c.items ?? []) {
    const txt = it.snippet.topLevelComment.snippet.textDisplay;
    for (const m of txt.matchAll(REQ)) {
      const what = m[5].toLowerCase().replace(/[^a-záéíóúñü\s]/gi, '').trim().split(/\s+/).slice(0, 4).join(' ');
      if (what.length < 4) continue;
      reqCount.set(`${m[4].toLowerCase()} ${what}`, (reqCount.get(`${m[4].toLowerCase()} ${what}`) ?? 0) + 1);
    }
  }
}

/* ── salida ── */
const out = resolve('study/outliers', opt('out', new Date().toISOString().slice(0, 10)));
mkdirSync(out, {recursive: true});
const vs = [...allVideos.values()].sort((a, b) => b.outlier - a.outlier);
const cols = ['q', 'title', 'channel', 'subs', 'views', 'perDay', 'outlier', 'likes', 'comments', 'dur', 'short', 'published', 'id'];
writeFileSync(join(out, 'videos.csv'), '﻿' + [cols.join(','), ...vs.map((x) => cols.map((c) => JSON.stringify(x[c] ?? '')).join(','))].join('\n'));
// oportunidad: demanda × prueba de explosión × (canales pequeños que ganan) ÷ saturación
for (const r of results) r.opp = +(((r.demand ?? 1) * (1 + r.outliers) * (1 + r.smallWinners) * Math.log10(10 + r.medViews)) / (1 + r.bigChannels)).toFixed(1);
results.sort((a, b) => b.opp - a.opp);
const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(n));
let md = `# Outliers por búsqueda — últimos ${DAYS} días, ${REGION} (${new Date().toISOString().slice(0, 10)})\n\nUnidades de API usadas: ${units}\n\n`;
md += `**Oportunidad** = demanda × (1 + outliers) × (1 + canales pequeños con >100K) × log(vistas típicas) ÷ (1 + canales grandes). Outlier = vistas ÷ suscriptores ≥ 5 y ≥ 20K vistas.\n\n`;
md += `| # | búsqueda | oportunidad | demanda | vistas típicas (top 25) | >100K | outliers | canales <100K que ganan | canales ≥500K | % Shorts |\n|---|---|---|---|---|---|---|---|---|---|\n`;
results.forEach((r, i) => (md += `| ${i + 1} | ${r.q} | ${r.opp} | ${r.demand?.toFixed(1) ?? '—'} | ${fmt(r.medViews)} | ${r.over100k} | ${r.outliers} | ${r.smallWinners} | ${r.bigChannels} | ${r.shortsShare}% |\n`));
md += `\n## Mejores outliers (vistas ÷ suscriptores)\n\n| × | vistas | /día | subs | Short | título | canal | búsqueda |\n|---|---|---|---|---|---|---|---|\n`;
vs.filter((x) => x.views >= 2e4).slice(0, 60).forEach((x) => (md += `| ${x.outlier} | ${fmt(x.views)} | ${fmt(x.perDay)} | ${fmt(x.subs)} | ${x.short ? 'sí' : 'no'} | ${x.title.replace(/\|/g, '/')} | ${x.channel.replace(/\|/g, '/')} | ${x.q} |\n`));
writeFileSync(join(out, 'outliers.md'), md);
const reqs = [...reqCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 80);
writeFileSync(join(out, 'requests.md'), `# Peticiones en comentarios (${commentTargets.length} vídeos outlier)\n\n| veces | petición |\n|---|---|\n` + reqs.map(([k, n]) => `| ${n} | ${k} |`).join('\n') + '\n');
console.log(`\n✔ ${out}  (${units} unidades de cuota)`);
