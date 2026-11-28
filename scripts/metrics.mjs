/**
 * REGISTRO DE EXPERIMENTOS: qué hace que un video funcione, con datos y no con corazonadas.
 *
 *   metrics/videos.csv   un renglón por video: sus ATRIBUTOS (serie, tipo de gancho, CTA, duración…)
 *   metrics/results.csv  un renglón por video y plataforma: los NÚMEROS a las ~72 h
 *
 *   npm run stats -- add <Id> <fb|tt|ig|yt> <horas> views=.. likes=.. comments=.. shares=.. saves=.. watch=<s> pct=<% visto> done=<% completo> follows=..
 *   npm run stats -- video <Id> <fecha> <serie> <gancho> <cta> [notas]   (la duración se lee del registro de videos)
 *   npm run stats -- report [fb|tt|ig|yt]                                 (agrupa por atributo)
 *
 * Reglas para que el informe signifique algo:
 *   · Compara TASAS (compartidos / vistas, seguidores / vistas, % visto), no vistas brutas.
 *   · Usa la MEDIANA (un viral no arrastra el promedio).
 *   · Mide siempre a la misma edad (72 h); el informe usa la medición más cercana a 72 h y avisa si es temprana.
 *   · Grupos con menos de 3 videos se marcan "(poco dato)".
 */
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const V = 'metrics/videos.csv';
const R = 'metrics/results.csv';
const RCOLS = ['id', 'platform', 'hours', 'views', 'likes', 'comments', 'shares', 'saves', 'avg_watch_s', 'watched_pct', 'completion_pct', 'follows'];

const parseCsv = (file) => {
  if (!existsSync(file)) return [];
  const [head, ...rows] = readFileSync(file, 'utf8').replace(/\r/g, '').trim().split('\n');
  const cols = head.split(',');
  return rows.filter(Boolean).map((line) => {
    const cells = [];
    let cur = '';
    let q = false;
    for (const ch of line) {
      if (ch === '"') q = !q;
      else if (ch === ',' && !q) {
        cells.push(cur);
        cur = '';
      } else cur += ch;
    }
    cells.push(cur);
    return Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? '']));
  });
};
const esc = (v) => (/[",]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''));
const append = (file, cols, row) => {
  const line = cols.map((c) => esc(row[c] ?? '')).join(',');
  const txt = existsSync(file) ? readFileSync(file, 'utf8').replace(/\s*$/, '\n') : cols.join(',') + '\n';
  writeFileSync(file, txt + line + '\n');
};
const num = (x) => (x === '' || x === undefined || x === null ? NaN : Number(String(x).replace(/k$/i, '000')));
const median = (xs) => {
  const a = xs.filter((x) => Number.isFinite(x)).sort((p, q) => p - q);
  if (!a.length) return NaN;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'add') {
  const [id, platform, hours, ...kv] = args;
  if (!id || !platform || !hours) throw new Error('Uso: npm run stats -- add <Id> <fb|tt|ig|yt> <horas> views=.. likes=.. ...');
  const alias = {watch: 'avg_watch_s', pct: 'watched_pct', done: 'completion_pct'};
  const row = {id, platform, hours};
  for (const p of kv) {
    const [k, v] = p.split('=');
    row[alias[k] ?? k] = num(v);
  }
  append(R, RCOLS, row);
  if (!parseCsv(V).some((v) => v.id === id)) console.log(`• ${id} no está en ${V}: añádelo con "npm run stats -- video ${id} <fecha> <serie> <gancho> <cta>"`);
  console.log(`✔ ${id} · ${platform} · ${hours} h añadido`);
} else if (cmd === 'video') {
  const [id, posted, series, hook, cta, ...notes] = args;
  if (!cta) throw new Error('Uso: npm run stats -- video <Id> <fecha> <serie> <gancho> <cta> [notas]');
  let length = '';
  try {
    const kebab = id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    const a = JSON.parse(readFileSync(`src/data/narration/${kebab}.json`, 'utf8'));
    length = (a.durationSec ?? a.words?.[a.words.length - 1]?.end ?? '').toFixed?.(1) ?? '';
  } catch {
    /* sin análisis: se deja vacía */
  }
  append(V, ['id', 'posted', 'length_s', 'series', 'hook', 'cta', 'points', 'notes'], {id, posted, length_s: length, series, hook, cta, points: '', notes: notes.join(' ')});
  console.log(`✔ ${id} registrado (${series} · ${hook} · ${cta}${length ? ` · ${length} s` : ''})`);
} else if (cmd === 'report') {
  const only = args[0];
  const vids = Object.fromEntries(parseCsv(V).map((v) => [v.id, v]));
  // la medición más cercana a 72 h por video y plataforma
  const best = {};
  for (const r of parseCsv(R)) {
    if (only && r.platform !== only) continue;
    const k = `${r.id}|${r.platform}`;
    if (!best[k] || Math.abs(num(r.hours) - 72) < Math.abs(num(best[k].hours) - 72)) best[k] = r;
  }
  const rows = Object.values(best).map((r) => {
    const v = vids[r.id] ?? {};
    const views = num(r.views);
    const len = num(v.length_s);
    const watched = Number.isFinite(num(r.watched_pct)) ? num(r.watched_pct) : (100 * num(r.avg_watch_s)) / len;
    return {
      ...r,
      v,
      early: num(r.hours) < 48,
      views,
      share: (100 * num(r.shares)) / views,
      comment: (100 * num(r.comments)) / views,
      follow: (100 * num(r.follows)) / views,
      like: (100 * num(r.likes)) / views,
      watched,
      lenBucket: !Number.isFinite(len) ? '?' : len < 35 ? '<35 s' : len <= 50 ? '35–50 s' : '>50 s',
    };
  });
  const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '–');
  const fv = (x) => (!Number.isFinite(x) ? '–' : x >= 1000 ? `${(x / 1000).toFixed(x >= 100000 ? 0 : 1)}K` : String(Math.round(x)));
  const mature = rows.filter((r) => !r.early);
  console.log(`\nVideos medidos${only ? ` (${only})` : ''}: ${rows.length} · a ≥ 48 h: ${mature.length} (las tasas de grupo usan solo estos)\n`);
  const groups = [
    ['Serie', (r) => r.v.series],
    ['Gancho', (r) => r.v.hook],
    ['CTA', (r) => r.v.cta],
    ['Duración', (r) => r.lenBucket],
    ['Plataforma', (r) => r.platform],
  ];
  for (const [label, key] of groups) {
    const by = {};
    for (const r of mature) (by[key(r) || '?'] ??= []).push(r);
    console.log(`── ${label}`);
    console.log('   valor                 n   vistas(med)  comparte%  comenta%  sigue%  visto%');
    for (const [val, rs] of Object.entries(by).sort((p, q) => median(q[1].map((r) => r.views)) - median(p[1].map((r) => r.views)))) {
      const n = rs.length;
      console.log(
        `   ${val.padEnd(20)} ${String(n).padStart(2)}   ${fv(median(rs.map((r) => r.views))).padStart(10)}  ${f(median(rs.map((r) => r.share)), 2).padStart(9)}  ${f(median(rs.map((r) => r.comment)), 2).padStart(8)}  ${f(median(rs.map((r) => r.follow)), 2).padStart(6)}  ${f(median(rs.map((r) => r.watched)), 0).padStart(6)}${n < 3 ? '   (poco dato)' : ''}`,
      );
    }
    console.log('');
  }
  const pend = rows.filter((r) => r.early);
  if (pend.length) console.log(`Pendientes de medir a 72 h: ${pend.map((r) => `${r.id} (${r.platform}, ${r.hours} h)`).join(', ')}\n`);
} else {
  console.log('Uso: npm run stats -- add | video | report   (ver cabecera de scripts/metrics.mjs)');
}
