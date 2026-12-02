/**
 * PRODUCIR un video del registro de principio a fin:
 *   render → master (-14 LUFS) → QA (loop, audio, subtítulos, hoja de contactos) → miniatura
 *
 *   npm run make -- GodClosesDoor              → out/god-closes-door.master.mp4 + out/thumbs/GodClosesDoor.png
 *   npm run make -- GodClosesDoor --draft      → borrador a media resolución (rápido, sin master)
 *   npm run make -- GodClosesDoor --lowmem     → render por tramos (si Chrome se queda sin memoria)
 *   npm run thumb -- GodClosesDoor             → solo la miniatura
 *
 * Un solo archivo para todas las plataformas (dic. 2026: se quitó el pop-up de WhatsApp / enlace en la bio).
 */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, statSync} from 'node:fs';
import {resolve} from 'node:path';
import {runFfmpeg} from './lib/ffmpeg.mjs';
import {loadVideoScript} from './lib/video-data.mjs';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const flag = (f) => args.includes(f);
if (!id) {
  console.error('Uso: npm run make -- <Id> [--draft] [--lowmem] [--thumb-only]');
  process.exit(1);
}
const kebab = id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const CLI = resolve('node_modules/@remotion/cli/remotion-cli.js');
const run = (cmd, argv, opts = {}) => {
  const r = spawnSync(cmd, argv, {stdio: 'inherit', ...opts});
  if (r.status !== 0) throw new Error(`${[cmd, ...argv].join(' ')} → exit ${r.status}`);
  return r;
};
const remotion = (...a) => run(process.execPath, [CLI, ...a]);
const t0 = Date.now();
const mins = () => `${((Date.now() - t0) / 60000).toFixed(1)} min`;

// Número de frames de la composición (para el render por tramos).
const frameCount = () => {
  const r = spawnSync(process.execPath, [CLI, 'compositions', 'src/index.ts'] /* sin --log=error (con él no imprime la lista) */, {encoding: 'utf8'});
  const line = r.stdout.split('\n').find((l) => l.trim().split(/\s+/)[0] === id);
  if (!line) throw new Error(`No existe la composición ${id} (¿está en src/data/videos/index.ts?)`);
  return Number(line.match(/(\d+) \(/)?.[1]);
};

const thumb = () => {
  mkdirSync('out/thumbs', {recursive: true});
  remotion('still', 'src/index.ts', `Thumb-${id}`, `out/thumbs/${id}.png`, '--frame=0', '--log=error');
  console.log(`✔ miniatura: out/thumbs/${id}.png`);
};

if (flag('--thumb-only')) {
  thumb();
  process.exit(0);
}

const total = frameCount();
console.log(`\n▶ ${id}: ${total} frames (${(total / 60).toFixed(1)} s)\n`);

if (flag('--draft')) {
  // videos 3D: sin desenfoque de movimiento, foco ni grano (Stage3D lee REMOTION_DRAFT) → mucho más rápido
  process.env.REMOTION_DRAFT = '1';
  remotion('render', 'src/index.ts', id, `out/${kebab}.draft.mp4`, '--scale=0.5', '--jpeg-quality=70');
  console.log(`\n✔ borrador: out/${kebab}.draft.mp4 (${mins()})`);
  process.exit(0);
}

const raw = `out/${kebab}.mp4`;
const master = `out/${kebab}.master.mp4`;
if (flag('--lowmem')) run(process.execPath, ['scripts/render-lowmem.mjs', id, raw], {env: {...process.env, TOTAL_FRAMES: String(total)}});
else remotion('render', 'src/index.ts', id, raw);
console.log(`\n✔ render (${mins()})`);
run(process.execPath, ['scripts/master.mjs', raw, master]);
run(process.execPath, ['scripts/qa.mjs', master, 'src/data/videos/index.ts', id]);
thumb();
console.log(`\n✔ ${id} listo en ${mins()}: ${master}`);
