/**
 * MOTOR DE DEMANDA, capa de EMPAQUE: qué patrones de título ganan en el nicho.
 *
 *   node scripts/packaging.mjs collect [--days 180] [--region MX]   → study/packaging/<fecha>/corpus.json  (YouTube Data API)
 *   node scripts/packaging.mjs analyze                               → study/packaging/<fecha>/packaging.md
 *
 * collect: para cada búsqueda del nicho pide los 50 vídeos MÁS VISTOS y los 50 MÁS RECIENTES (los recientes traen los que
 *          no despegaron: el contraste). Guarda título, vistas, fecha, duración, suscriptores del canal.
 * analyze: rendimiento = vistas por día (vídeos con ≥ 7 días) relativo al canal → grupo ALTO (25 % mejor) vs BAJO (50 % peor).
 *          Para cada rasgo del título (problema que nombra, promesa, ritual/imperativo, momento, para quién, gancho
 *          providencial, número, pregunta, emoji, mayúsculas, longitud…) calcula su "lift" = % en ALTO ÷ % en BAJO.
 */
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const [mode = 'analyze', ...args] = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
const DIR = resolve('study/packaging', new Date().toISOString().slice(0, 10));
mkdirSync(DIR, {recursive: true});

const QUERIES = [
  'oracion por mis hijos', 'oracion para dormir', 'oracion corta', 'oracion poderosa', 'salmo 91', 'oracion por mi familia',
  'oracion de la mañana', 'oracion de la noche', 'señales de que dios', 'dios te dice hoy', 'mensaje de dios para ti',
  'oracion por los enfermos', 'oracion para la ansiedad', 'oracion por mi esposo', 'oracion para el trabajo', 'oracion de proteccion',
  'oracion al espiritu santo', 'salmos para dormir', 'la persona que dios tiene para ti', 'oracion por mi matrimonio',
];

if (mode === 'collect') {
  const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
  const KEY = process.env.YOUTUBE_API_KEY ?? env.match(/^YOUTUBE_API_KEY=(.+)$/m)?.[1]?.trim();
  if (!KEY) throw new Error('Falta YOUTUBE_API_KEY en .env');
  const DAYS = Number(opt('days', 180));
  const REGION = opt('region', 'MX');
  const after = new Date(Date.now() - DAYS * 864e5).toISOString();
  let units = 0;
  let quotaOut = false;
  const call = async (path, params, cost) => {
    if (quotaOut && path === 'search') return {items: []};
    const u = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
    for (const [k, v] of Object.entries({...params, key: KEY})) u.searchParams.set(k, String(v));
    const j = await (await fetch(u)).json();
    units += cost;
    if (j.error) {
      if (j.error.code === 403 || j.error.code === 429) {
        quotaOut = true;
        console.log('! cuota del día agotada: se guarda lo recogido; vuelve a correr mañana y sigue donde se quedó');
        return {items: []};
      }
      throw new Error(`${path}: ${j.error.code} ${j.error.message} (unidades usadas: ${units})`);
    }
    return j;
  };
  const iso = (d) => {
    const m = (d ?? '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) ?? [];
    return +(m[1] ?? 0) * 3600 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0);
  };
  const vids = new Map();
  const ch = new Map();
  const RAW = join(DIR, 'raw');
  mkdirSync(RAW, {recursive: true});
  for (const q of QUERIES) {
    for (const order of ['viewCount', 'date']) {
      const cacheF = join(RAW, `${q.replace(/[^a-z0-9ñ]+/gi, '_')}_${order}.json`);
      if (existsSync(cacheF)) {
        for (const x of JSON.parse(readFileSync(cacheF, 'utf8'))) if (!vids.has(x.id)) vids.set(x.id, x);
        continue;
      }
      if (quotaOut) continue;
      const s = await call('search', {part: 'snippet', q, type: 'video', regionCode: REGION, relevanceLanguage: 'es', publishedAfter: after, order, maxResults: 50}, 100);
      const ids = s.items.map((i) => i.id.videoId).filter((id) => id && !vids.has(id));
      if (!ids.length) continue;
      const v = await call('videos', {part: 'snippet,statistics,contentDetails', id: ids.join(',')}, 1);
      const got = (v.items ?? []).map((x) => ({id: x.id, q, order, title: x.snippet.title, channelId: x.snippet.channelId, channel: x.snippet.channelTitle, published: x.snippet.publishedAt, views: +(x.statistics?.viewCount ?? 0), likes: +(x.statistics?.likeCount ?? 0), comments: +(x.statistics?.commentCount ?? 0), dur: iso(x.contentDetails?.duration), lang: x.snippet.defaultAudioLanguage ?? x.snippet.defaultLanguage ?? ''}));
      if (!quotaOut) writeFileSync(cacheF, JSON.stringify(got));
      for (const x of got) vids.set(x.id, x);
    }
    process.stdout.write(`  ${q}  (${vids.size} vídeos, ${units} u)\n`);
  }
  const need = [...new Set([...vids.values()].map((v) => v.channelId))];
  for (let i = 0; i < need.length; i += 50) {
    const c = await call('channels', {part: 'statistics', id: need.slice(i, i + 50).join(',')}, 1);
    for (const x of c.items) ch.set(x.id, {subs: +(x.statistics.subscriberCount ?? 0), videos: +(x.statistics.videoCount ?? 0)});
  }
  const out = [...vids.values()].map((v) => ({...v, subs: ch.get(v.channelId)?.subs ?? 0, chVideos: ch.get(v.channelId)?.videos ?? 0}));
  writeFileSync(join(DIR, 'corpus.json'), JSON.stringify(out));
  console.log(`✔ ${out.length} vídeos → ${join(DIR, 'corpus.json')}  (${units} unidades)`);
  process.exit(0);
}

/* ── analyze ── */
const latest = (() => {
  const root = resolve('study/packaging');
  const d = readdirSync(root).filter((x) => existsSync(join(root, x, 'corpus.json'))).sort().pop();
  return join(root, d);
})();
const corpus = JSON.parse(readFileSync(join(latest, 'corpus.json'), 'utf8'));
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const NOISE = /cancion|canción|remix|bachata|corrido|letra|lyrics|official|karaoke|#bts|perfume|cover|en vivo|live|tutorial|receta|fortnite|minecraft/i;
const IN = /oraci|salmo|reza|ora |orar|bendic|dios|señal|senal|jesus|jesús|esp[ií]ritu|biblia|sanidad|milagro|proteccion|protección/i;
const now = Date.now();
const rows = corpus
  .filter((v) => IN.test(v.title) && !NOISE.test(v.title))
  .map((v) => {
    const days = Math.max(1, (now - new Date(v.published)) / 864e5);
    return {...v, days, perDay: v.views / days, short: v.dur > 0 && v.dur <= 180};
  })
  .filter((v) => v.days >= 7);
// rendimiento relativo al tamaño del canal, DENTRO de cada formato (los Shorts tienen muchas más vistas/día que los largos):
// residuo de log(vistas/día) frente a log(suscriptores), ajustado por separado para Shorts y largos; ALTO/BAJO también por formato.
let slope = 0;
const HI = [];
const LO = [];
for (const isShort of [true, false]) {
  const G = rows.filter((r) => r.short === isShort);
  if (G.length < 8) continue;
  const xs = G.map((r) => Math.log10(r.subs + 1000));
  const ys = G.map((r) => Math.log10(r.perDay + 1));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const sl = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / (xs.reduce((a, x) => a + (x - mx) ** 2, 0) || 1);
  if (isShort) slope = sl;
  G.forEach((r, i) => (r.perf = ys[i] - (my + sl * (xs[i] - mx))));
  const s = [...G].sort((a, b) => b.perf - a.perf);
  HI.push(...s.slice(0, Math.round(G.length * 0.25)));
  LO.push(...s.slice(Math.round(G.length * 0.5)));
}
const sorted = [...rows].filter((r) => r.perf != null).sort((a, b) => b.perf - a.perf);

const F = {
  // problema que nombra
  'problema: ansiedad/miedo/preocupación': /ansiedad|miedo|angusti|preocupaci|estres|estrés|nervios|temor/,
  'problema: no poder dormir': /no puedes dormir|insomnio|no duermes|no puedo dormir|desvelad/,
  'problema: enfermedad': /enferm|cancer|cáncer|dolor|hospital|sanar|sanidad|sanacion|sanación|salud/,
  'problema: dinero/trabajo/deudas': /deuda|dinero|trabajo|empleo|negocio|economi|prosperidad|abundancia|finanz/,
  'problema: ataque espiritual/envidia': /envidia|enemig|brujer|maldad|demonio|ataque|mal de ojo|liberaci/,
  'problema: soledad/tristeza/llanto': /soledad|solo|sola|triste|tristeza|llor|corazon roto|corazón roto|desanim/,
  'problema: espera/pareja': /espera|pareja|persona que dios|esposo|esposa|matrimonio|novi/,
  // promesa / resultado
  'promesa: paz/calma': /\bpaz\b|calma|tranquil|descans/,
  'promesa: milagro/lo imposible': /milagro|imposible|poderos|urgente/,
  'promesa: protección': /proteg|protecci|escudo|cubre|cubierto|armadura|sangre de cristo/,
  'promesa: bendición/provisión': /bendic|provisi|abundan|prosper|puertas/,
  'promesa: resultado garantizado/rápido': /funciona|efectiva|resultados|al instante|inmediat|rapid|rápid|en minutos|esta noche/,
  // para quién
  'para: hijos': /hijo|hija|nietos|niños|ninos/,
  'para: familia/hogar/casa': /familia|hogar|casa/,
  'para: esposo/matrimonio': /esposo|esposa|matrimonio|marido/,
  // ritual / instrucción
  'ritual: imperativo (reza, pon, escucha, dile, haz, repite)': /^(reza|pon |escucha|dile|haz |repite|ora |di |lee|mira|recibe|declara|entrega|deja|no te duermas|no ignores|no pases|guarda)|\b(reza esta|pon esta|escucha esta|dile esto|haz esta|repite esta|declara esto)\b/,
  'ritual: momento concreto (antes de dormir, al despertar, hoy)': /antes de dormir|al despertar|al levantarte|esta noche|esta mañana|hoy|cada mañana|cada noche|antes de salir|3 am|madrugada/,
  'ritual: "poner en casa"': /pon (esta|estos|este)|en tu casa|en tu hogar|en casa/,
  // gancho
  'gancho: providencial (no es casualidad, Dios quiere decirte)': /casualidad|no es por accidente|dios quiere|dios te dice|dios te habla|mensaje de dios|esto es para ti|para ti hoy|llego a ti|llegó a ti|te encontr/,
  'gancho: advertencia (no ignores, no te duermas sin)': /no ignores|no te duermas sin|no pases|no lo ignores|antes de que sea tarde|urgente/,
  'gancho: pregunta': /\?|¿/,
  'gancho: lista/números': /\b\d+\b/,
  'gancho: señales': /señal|senal/,
  // autoridad / fuente
  'autoridad: Salmo/versículo citado': /salmo|isaias|isaías|juan \d|mateo|filipenses|romanos|proverbios|jeremias|jeremías|\d+:\d+/,
  'autoridad: santo/virgen/sacerdote': /virgen|santo |san |padre pio|padre pío|rosario|maria|maría|arcangel|arcángel/,
  'autoridad: Jesús/Espíritu Santo': /jesus|jesús|cristo|espiritu santo|espíritu santo/,
  // forma
  'forma: palabra "oración" al inicio': /^.{0,4}oraci/,
  'forma: "corta"': /corta|breve|minuto/,
  'forma: "poderosa"': /poderos/,
  'forma: emoji 🙏': /🙏/,
};
const tFold = (t) => fold(t);
const share = (G, re) => G.filter((r) => re.test(tFold(r.title)) || re.test(r.title.toLowerCase())).length / G.length;
const pct = (x) => Math.round(x * 100) + '%';
const featRows = Object.entries(F).map(([name, re]) => {
  const hi = share(HI, re);
  const lo = share(LO, re);
  const all = share(rows, re);
  return {name, hi, lo, all, lift: lo > 0 ? hi / lo : hi > 0 ? 9.9 : 1, n: Math.round(all * rows.length)};
});
// rasgos de forma numéricos
const mean = (G, f) => G.reduce((a, r) => a + f(r), 0) / G.length;
const words = (t) => t.replace(/[#|/\-–—]/g, ' ').split(/\s+/).filter(Boolean).length;
const capsRatio = (t) => {
  const letters = t.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '');
  return letters ? letters.replace(/[^A-ZÁÉÍÓÚÑ]/g, '').length / letters.length : 0;
};
const emojis = (t) => (t.match(/\p{Extended_Pictographic}/gu) ?? []).length;
const numeric = [
  ['palabras en el título', (r) => words(r.title)],
  ['% de mayúsculas', (r) => capsRatio(r.title) * 100],
  ['emojis', (r) => emojis(r.title)],
  ['% Shorts', (r) => (r.short ? 100 : 0)],
  ['duración (min, solo largos)', (r) => (r.short ? NaN : r.dur / 60)],
];
const meanNum = (G, f) => {
  const v = G.map(f).filter((x) => !Number.isNaN(x));
  return v.reduce((a, b) => a + b, 0) / v.length;
};

featRows.sort((a, b) => b.lift - a.lift);
let md = `# Empaque en el nicho: qué títulos ganan (${latest.split(/[\\/]/).pop()})\n\n`;
md += `${corpus.length} vídeos recogidos (20 búsquedas × más vistos + más recientes, últimos 180 días, MX) → ${rows.length} del nicho con ≥ 7 días.\n`;
md += `Rendimiento = vistas/día descontando el tamaño del canal (residuo de log vistas/día vs log suscriptores, pendiente ${slope.toFixed(2)}).\n`;
md += `ALTO = 25 % mejor (${HI.length} vídeos) · BAJO = 50 % peor (${LO.length}). Lift = % en ALTO ÷ % en BAJO (> 1.3 = favorece, < 0.77 = perjudica).\n\n`;
md += `| rasgo del título | en ALTO | en BAJO | lift | vídeos con el rasgo |\n|---|---|---|---|---|\n`;
for (const f of featRows) md += `| ${f.name} | ${pct(f.hi)} | ${pct(f.lo)} | **${f.lift.toFixed(2)}** | ${f.n} |\n`;
md += `\n| forma (media) | ALTO | BAJO |\n|---|---|---|\n`;
for (const [n, f] of numeric) md += `| ${n} | ${meanNum(HI, f).toFixed(1)} | ${meanNum(LO, f).toFixed(1)} |\n`;
const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(Math.round(n)));
md += `\n## 40 títulos del grupo ALTO (más rendimiento para su tamaño)\n\n| vistas | subs | /día | Short | título |\n|---|---|---|---|---|\n`;
HI.slice(0, 40).forEach((r) => (md += `| ${fmt(r.views)} | ${fmt(r.subs)} | ${fmt(r.perDay)} | ${r.short ? 'sí' : 'no'} | ${r.title.replace(/\|/g, '/')} |\n`));
md += `\n## 25 títulos del grupo BAJO (para contrastar)\n\n| vistas | subs | /día | Short | título |\n|---|---|---|---|---|\n`;
LO.slice(-25).forEach((r) => (md += `| ${fmt(r.views)} | ${fmt(r.subs)} | ${fmt(r.perDay)} | ${r.short ? 'sí' : 'no'} | ${r.title.replace(/\|/g, '/')} |\n`));
writeFileSync(join(latest, 'packaging.md'), md);
writeFileSync(join(latest, 'scored.json'), JSON.stringify(sorted.map(({id, title, views, subs, perDay, perf, short, channel, q}) => ({id, title, views, subs, perDay: Math.round(perDay), perf: +perf.toFixed(3), short, channel, q}))));
console.log(`✔ ${join(latest, 'packaging.md')}  (${rows.length} vídeos analizados)`);
