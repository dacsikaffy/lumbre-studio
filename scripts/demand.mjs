/**
 * MAPA DE DEMANDA (fase 1): qué busca la gente en YouTube dentro del nicho, según el autocompletado de YouTube.
 * El autocompletado ordena las búsquedas reales por popularidad en cada país: es la señal de demanda gratuita más directa.
 *
 *   node scripts/demand.mjs [--gl MX,US,CO,HN] [--seeds archivo.txt] [--deep]
 *
 * Para cada semilla ("oración para", "salmo", "oración de la noche"…) consulta la semilla sola y la semilla + a…z
 * (y con --deep también + "por", "contra", "de"…), en cada país. Cada sugerencia suma puntos según su posición
 * (1.ª = 1.0, 10.ª ≈ 0.1) y según en cuántos países y consultas aparece.
 * Salida: study/demand/<fecha>/  demand.md (ranking + temas) · queries.csv · raw.json
 * Solo envía palabras clave genéricas del nicho (nada personal).
 */
import {mkdirSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
const COUNTRIES = opt('gl', 'MX,US,CO,HN').split(',').map((s) => s.trim().toUpperCase());
const DEEP = args.includes('--deep');
// --hl en: English suggestions (HauteSaint). Default stays Spanish for the Spanish channel.
const HL = opt('hl', 'es');
const DEFAULT_SEEDS = [
  'oracion para', 'oracion de la mañana', 'oracion de la noche', 'oracion por', 'oracion poderosa', 'oracion contra',
  'salmo', 'salmos para', 'palabra de dios para', 'versiculos para', 'reflexion cristiana', 'mensaje de dios para',
  'dios te dice', 'si dios', 'como saber si dios', 'por que dios', 'la persona que dios', 'el hombre que dios',
  'la mujer que dios', 'señales de que dios', 'que dice la biblia sobre', 'historia de la biblia', 'oracion a dios para',
  'oracion corta', 'oracion para dormir', 'oracion por mis hijos', 'oracion por mi esposo', 'oracion por mi familia',
];
const seeds = opt('seeds') && existsSync(opt('seeds')) ? readFileSync(opt('seeds'), 'utf8').split(/\n/).map((s) => s.trim()).filter(Boolean) : DEFAULT_SEEDS;
const suffixes = ['', ...'abcdefghijklmnopqrstuvwxyz'.split('').map((c) => ' ' + c), ...(DEEP ? (HL === 'en' ? [' for', ' vs', ' of', ' in', ' when', ' why', ' how'] : [' por', ' contra', ' de', ' en', ' cuando', ' que']) : [])];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const suggest = async (q, gl) => {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=${HL}&gl=${gl}&q=${encodeURIComponent(q)}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url, {headers: {'User-Agent': 'Mozilla/5.0 (demand-map)'}});
      if (r.status === 429) {
        await sleep(4000 * (attempt + 1));
        continue;
      }
      const j = JSON.parse(await r.text());
      return j[1] ?? [];
    } catch {
      await sleep(1500);
    }
  }
  return [];
};

const scores = new Map(); // query -> {score, hits, countries:Set, seeds:Set, best}
const raw = {};
const total = seeds.length * suffixes.length * COUNTRIES.length;
let done = 0;
// --concurrency N: N lookups in flight at once (default 1 = the original sequential pace)
const CONC = Math.max(1, Number(opt('concurrency', '1')));
const tally = (gl, seed, list) =>
  list.forEach((s, i) => {
    const k = fold(s);
    const e = scores.get(k) ?? {q: s, score: 0, hits: 0, countries: new Set(), seeds: new Set(), best: 99};
    e.score += 1 / (i + 1);
    e.hits++;
    e.countries.add(gl);
    e.seeds.add(seed);
    e.best = Math.min(e.best, i + 1);
    scores.set(k, e);
  });
for (const gl of COUNTRIES) {
  raw[gl] = {};
  const jobs = seeds.flatMap((seed) => suffixes.map((suf) => ({seed, q: seed + suf})));
  for (let i = 0; i < jobs.length; i += CONC) {
    const batch = jobs.slice(i, i + CONC);
    const lists = await Promise.all(batch.map((j) => suggest(j.q, gl)));
    batch.forEach((j, k) => {
      raw[gl][j.q] = lists[k];
      tally(gl, j.seed, lists[k]);
      done++;
      if (done % 50 === 0) process.stdout.write(`  ${done}/${total}\r`);
    });
    await sleep(120);
  }
}

/* ── temas: qué intención hay detrás de cada búsqueda ── */
const TOPICS = [
  ['dormir / noche', /dormir|noche|insomnio|descansar|antes de dormir/],
  ['mañana / empezar el día', /manana|empezar el dia|iniciar el dia|comenzar el dia|nuevo dia|amanecer/],
  ['enfermos / sanidad / salud', /enferm|sanidad|sanacion|salud|cancer|hospital|operacion|cirugia|sanar/],
  ['hijos', /hijo|hija|ninos|bebe/],
  ['esposo / matrimonio / pareja', /esposo|esposa|matrimonio|pareja|novio|novia|marido|mi amor|relacion/],
  ['familia / hogar', /familia|hogar|casa|mama|madre|padre/],
  ['trabajo / negocio / dinero', /trabajo|negocio|dinero|prosperidad|deudas|ventas|empleo|economi|abundancia|finanzas/],
  ['ansiedad / miedo / depresión', /ansiedad|miedo|angustia|depresion|tristeza|paz|preocupacion|estres/],
  ['protección / guerra espiritual', /proteccion|protegerme|enemig|guerra espiritual|liberacion|maldad|envidia|brujeria|armadura|peligro/],
  ['difuntos / duelo', /difunto|muerto|fallecid|duelo|perdida/],
  ['gratitud / alabanza', /gracias|gratitud|agradec|alabanza|adoracion/],
  ['milagros / urgente', /milagro|urgente|imposible|poderosa|caso dificil|desesperad/],
  ['perdón', /perdon|perdonar|arrepent/],
  ['Espíritu Santo', /espiritu santo/],
  ['Salmos', /salmo/],
  ['amor / pareja ideal (Dios eligió)', /dios eligio|persona correcta|persona que dios|hombre que dios|mujer que dios|pareja ideal|esperar en dios|la espera/],
  ['señales / Dios habla', /senales|dios te dice|dios te habla|mensaje de dios|dios quiere decirte|si dios/],
  ['estudio bíblico / historias', /historia|biblia|versiculo|explicacion|que dice la biblia|personajes/],
];
const topicOf = (k) => TOPICS.filter(([, re]) => re.test(k)).map(([n]) => n);

const rows = [...scores.entries()].map(([k, e]) => ({...e, k, nC: e.countries.size, topics: topicOf(k)}));
rows.sort((a, b) => b.score * (1 + 0.25 * (b.nC - 1)) - a.score * (1 + 0.25 * (a.nC - 1)));
const out = resolve('study/demand', opt('out', new Date().toISOString().slice(0, 10)));
mkdirSync(out, {recursive: true});
writeFileSync(join(out, 'raw.json'), JSON.stringify(raw));
const csv = ['query,score,hits,best_rank,countries,topics', ...rows.map((r) => [JSON.stringify(r.q), r.score.toFixed(2), r.hits, r.best, [...r.countries].join(' '), JSON.stringify(r.topics.join(' | '))].join(','))];
writeFileSync(join(out, 'queries.csv'), '﻿' + csv.join('\n'));

const topicAgg = new Map();
for (const r of rows) for (const t of r.topics.length ? r.topics : ['(otro)']) {
  const a = topicAgg.get(t) ?? {score: 0, n: 0, top: []};
  a.score += r.score;
  a.n++;
  if (a.top.length < 8) a.top.push(r.q);
  topicAgg.set(t, a);
}
const topics = [...topicAgg.entries()].sort((a, b) => b[1].score - a[1].score);
let md = `# Mapa de demanda (autocompletado de YouTube) — ${new Date().toISOString().slice(0, 10)}\n\nPaíses: ${COUNTRIES.join(', ')} · semillas: ${seeds.length} · consultas: ${total} · búsquedas distintas: ${rows.length}\n\n`;
md += `Puntos = suma de 1/posición en todas las consultas donde aparece (más arriba y en más consultas = más demanda). Bonus por aparecer en varios países.\n\n## Temas (demanda total)\n\n| tema | puntos | búsquedas | ejemplos |\n|---|---|---|---|\n`;
for (const [t, a] of topics) md += `| ${t} | ${a.score.toFixed(1)} | ${a.n} | ${a.top.slice(0, 5).join(' · ')} |\n`;
md += `\n## Top 120 búsquedas\n\n| # | búsqueda | puntos | mejor posición | países |\n|---|---|---|---|---|\n`;
rows.slice(0, 120).forEach((r, i) => (md += `| ${i + 1} | ${r.q} | ${r.score.toFixed(2)} | ${r.best} | ${[...r.countries].join(' ')} |\n`));
writeFileSync(join(out, 'demand.md'), md);
console.log(`\n✔ ${out}\\demand.md  (${rows.length} búsquedas, ${topics.length} temas)`);
