/**
 * Mide y etiqueta todos los audios de public/audio → src/data/sfxCatalog.json
 *   - sonoridad integrada (LUFS, EBU R128), pico real (dBTP), duración
 *   - categoría y etiquetas a partir de la ruta y el nombre
 *   - gainDb: ajuste para llevar cada archivo al objetivo de su categoría
 *
 * Uso: npm run sfx:catalog   (vuelve a ejecutarlo al añadir sonidos)
 */
import {readdirSync, statSync, writeFileSync} from 'node:fs';
import {join, relative, extname, basename} from 'node:path';
import {durationSec, loudness} from './lib/ffmpeg.mjs';

const ROOT = 'public';
const AUDIO = join(ROOT, 'audio');
const OUT = 'src/data/sfxCatalog.json';
const EXT = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac']);

/** Objetivo de sonoridad por categoría (LUFS). Las camas van más bajas que los golpes. */
const TARGETS = {
  impact: -16,
  thunder: -18,
  whoosh: -20,
  ui: -21,
  riser: -20,
  warm: -20,
  heartbeat: -20,
  sting: -18,
  foley: -22,
  ambience: -24,
  music: -18,
  misc: -20,
};

const RULES = [
  ['thunder', /trueno|thunder|rayo/],
  ['impact', /golpe|impact|impacto|crack|choque|escudo|lanza|ariete|muro-cae|terremoto|sub-?drop|boom|subboom|jarra-rompe|idolo-cae|mazo|hacha|tapa-oro|zumbido-shock/],
  ['whoosh', /whoosh|swoosh|fire-whoosh|flechas/],
  ['riser', /riser|subida|reverse-swell|suspenso-cola|cola-reverb/],
  ['ui', /pop-|^pop|click|marker|sello|chincheta|papel|page|paper|pluma|polaroid|contador|flash-camara|pitido|marcador|maquina-escribir/],
  ['heartbeat', /latido|heartbeat/],
  ['warm', /sanacion|luz|campana|coro|revelacion|maravilla|esperanza|shofar|cielo/],
  ['sting', /sting|veredicto|logo-lumbre|piano-nota/],
  ['ambience', /^bed-|ambiente|viento|wind|lluvia|rain|storm|tormenta|mar-|olas|rio|reloj-bed|drone|dron|noche|desierto|multitud|crowd|birds|fuego|fire|ola-rompiendo|carros-guerra|ciudad-arde|grito-guerra|plaga/],
  ['foley', /pasos|paso-|puerta|cadena|cadenas|tela|cuerda|piedra|tijera|agua|water|monedas|coins|copa|cerrojo|archivador|antorcha|pergamino|rollo|capa|remo|espada|armadura|bronce|honda|caball|camell|ovejas|vacas|gallo|lion|struggle|respiracion|vela|molino|estaca|march|tambor|trompetas|cuerno|hilo-tenso|hoz|lampara|reloj|proyector|pelo-cae/],
];

const categorize = (rel) => {
  const name = basename(rel, extname(rel)).toLowerCase();
  if (rel.includes('/music/')) return 'music';
  for (const [cat, re] of RULES) if (re.test(name)) return cat;
  return 'misc';
};

const tagsFor = (rel, cat, dur) => {
  const name = basename(rel, extname(rel)).toLowerCase();
  const tags = new Set(name.split(/[-_ ]+/).filter((t) => t && !/^\d+$/.test(t) && t !== 'sv' && t !== 'sd' && t !== 'st'));
  tags.add(cat);
  if (dur < 1) tags.add('short');
  else if (dur > 6) tags.add('long');
  if (rel.includes('/gen/')) tags.add('generated');
  if (rel.includes('/real/')) tags.add('recorded');
  return [...tags];
};

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n.startsWith('_') ? [] : walk(p);
    return EXT.has(extname(n).toLowerCase()) ? [p] : [];
  });

const files = walk(AUDIO).sort();
const entries = [];
let i = 0;
for (const f of files) {
  i++;
  const src = relative(ROOT, f).replace(/\\/g, '/');
  const category = categorize(src);
  let dur = 0;
  let L = {lufs: null, truePeak: null, lra: null};
  try {
    dur = durationSec(f);
    L = loudness(f);
  } catch (e) {
    console.warn(`! ${src}: ${e.message.split('\n')[0]}`);
  }
  const target = TARGETS[category];
  // Archivos muy cortos o casi en silencio no tienen LUFS integrado fiable → usa el pico.
  let gainDb = 0;
  if (L.lufs !== null) gainDb = target - L.lufs;
  else if (L.truePeak !== null) gainDb = -6 - L.truePeak;
  if (L.truePeak !== null) gainDb = Math.min(gainDb, -1 - L.truePeak); // nunca por encima de -1 dBTP
  gainDb = Math.max(-18, Math.min(12, +gainDb.toFixed(2)));
  entries.push({src, category, tags: tagsFor(src, category, dur), durationSec: +dur.toFixed(3), lufs: L.lufs, truePeak: L.truePeak, gainDb});
  process.stdout.write(`\r${i}/${files.length} ${src.padEnd(60).slice(0, 60)}`);
}
process.stdout.write('\n');

writeFileSync(OUT, JSON.stringify({generatedAt: new Date().toISOString(), targets: TARGETS, entries}, null, 2));
const byCat = entries.reduce((m, e) => ((m[e.category] = (m[e.category] ?? 0) + 1), m), {});
console.log(`✔ ${entries.length} archivos → ${OUT}`);
console.log(byCat);
