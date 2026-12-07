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
// --niche kothon: English military/intelligence niche (Kothon Files); default is the Spanish faith channel
const NICHE = opt('niche', 'fe');
const HL = opt('hl', NICHE === 'kothon' ? 'en' : 'es');
const COUNTRIES = opt('gl', NICHE === 'kothon' ? 'US,GB,CA,AU' : 'MX,US,CO,HN').split(',').map((s) => s.trim().toUpperCase());
const DEEP = args.includes('--deep');
const DEFAULT_SEEDS = [
  'oracion para', 'oracion de la mañana', 'oracion de la noche', 'oracion por', 'oracion poderosa', 'oracion contra',
  'salmo', 'salmos para', 'palabra de dios para', 'versiculos para', 'reflexion cristiana', 'mensaje de dios para',
  'dios te dice', 'si dios', 'como saber si dios', 'por que dios', 'la persona que dios', 'el hombre que dios',
  'la mujer que dios', 'señales de que dios', 'que dice la biblia sobre', 'historia de la biblia', 'oracion a dios para',
  'oracion corta', 'oracion para dormir', 'oracion por mis hijos', 'oracion por mi esposo', 'oracion por mi familia',
];
const KOTHON_SEEDS = [
  'mossad', 'kgb', 'cia', 'mi6', 'stasi', 'gru', 'nkvd', 'spy', 'spies', 'cold war', 'secret agent', 'double agent',
  'pov you are', 'pov you', 'entire history of', 'operation', 'israeli spy', 'soviet spy', 'famous spies', 'the spy who',
  'how the cia', 'how mossad', 'how the kgb', 'declassified', 'espionage', 'navy seals', 'sas', 'delta force',
  'assassination of', 'secret mission', 'intelligence agency', 'kgb defector', 'cia agent', 'mossad agent', 'spy training',
  'what if you joined', 'life as a', 'most dangerous spy', 'world war 2 spies', 'special forces', 'black ops', 'sniper',
];
if (NICHE === 'kothon') DEFAULT_SEEDS.splice(0, DEFAULT_SEEDS.length, ...KOTHON_SEEDS);
const seeds = opt('seeds') && existsSync(opt('seeds')) ? readFileSync(opt('seeds'), 'utf8').split(/\n/).map((s) => s.trim()).filter(Boolean) : DEFAULT_SEEDS;
const suffixes = ['', ...'abcdefghijklmnopqrstuvwxyz'.split('').map((c) => ' ' + c), ...(DEEP ? [' por', ' contra', ' de', ' en', ' cuando', ' que'] : [])];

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
const total = seeds.length * suffixes.length * COUNTRIES.length;
// --conc N lookups in flight (default 6); answers are cached in study/demand/cache-<niche>.json as they arrive,
// so a run that gets cut off resumes where it stopped
const CONC = Number(opt('conc', 6));
const cacheFile = resolve('study/demand', `cache-${NICHE}-${HL}.json`);
mkdirSync(resolve('study/demand'), {recursive: true});
const raw = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {};
const jobs = [];
for (const gl of COUNTRIES) for (const seed of seeds) for (const suf of suffixes) jobs.push([gl, seed, seed + suf]);
let done = 0, next = 0;
const worker = async () => {
  while (next < jobs.length) {
    const [gl, , q] = jobs[next++];
    raw[gl] ??= {};
    if (!raw[gl][q]) {
      raw[gl][q] = await suggest(q, gl);
      await sleep(120);
    }
    if (++done % 100 === 0) {
      writeFileSync(cacheFile, JSON.stringify(raw));
      console.log(`  ${done}/${total}`);
    }
  }
};
await Promise.all(Array.from({length: CONC}, worker));
writeFileSync(cacheFile, JSON.stringify(raw));
for (const [gl, seed, q] of jobs) {
  (raw[gl][q] ?? []).forEach((s, i) => {
    const k = fold(s);
    const e = scores.get(k) ?? {q: s, score: 0, hits: 0, countries: new Set(), seeds: new Set(), best: 99};
    e.score += 1 / (i + 1);
    e.hits++;
    e.countries.add(gl);
    e.seeds.add(seed);
    e.best = Math.min(e.best, i + 1);
    scores.set(k, e);
  });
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
const KOTHON_TOPICS = [
  ['Mossad / Israel', /mossad|israel|shin bet|idf|unit 8200|eli cohen|entebbe|eichmann/],
  ['KGB / Soviet', /kgb|soviet|ussr|nkvd|smersh|stalin|kremlin/],
  ['GRU / modern Russia', /gru|fsb|putin|russian (spy|agent|intelligence)|wagner|spetsnaz/],
  ['CIA / US', /cia|fbi|nsa|oss|american spy|langley/],
  ['MI6 / British', /mi6|mi5|sas|sbs|british (spy|intelligence)|cambridge five|sis\b/],
  ['Stasi / East Germany', /stasi|east germany|berlin wall|gdr/],
  ['China / Asia / other agencies', /mss|china|chinese|north korea|isi|raw\b|pakistan|india|iran|savak/],
  ['Special forces', /navy seal|seals|delta force|green beret|ranger|special forces|marsoc|sas\b|commando|sniper|black ops/],
  ['WW2', /world war|ww2|wwii|nazi|gestapo|hitler|d-day|ss\b/],
  ['Cold War', /cold war|iron curtain|cuban|berlin/],
  ['Operations / assassinations', /operation|assassinat|mission|raid|kill|hit\b/],
  ['Defectors / double agents / traitors', /defector|double agent|traitor|mole|betray/],
  ['POV / you format', /\bpov\b|what if you|you are a|if you joined|life as a|day in the life/],
  ['History explainers', /history of|entire history|explained|documentary|story of/],
  ['Recruitment / training / selection', /training|recruit|selection|test|how to become|join/],
  ['Real agents / interviews', /interview|former|ex |real (spy|agent)|agent reveals|reacts/],
];
const topicOf = (k) => (NICHE === 'kothon' ? KOTHON_TOPICS : TOPICS).filter(([, re]) => re.test(k)).map(([n]) => n);

const rows = [...scores.entries()].map(([k, e]) => ({...e, k, nC: e.countries.size, topics: topicOf(k)}));
rows.sort((a, b) => b.score * (1 + 0.25 * (b.nC - 1)) - a.score * (1 + 0.25 * (a.nC - 1)));
const out = resolve('study/demand', opt('out', (NICHE === 'fe' ? '' : NICHE + '-') + new Date().toISOString().slice(0, 10)));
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
