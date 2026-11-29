/**
 * PRODUCIR un video del registro de principio a fin:
 *   render → master (-14 LUFS) → QA (loop, audio, subtítulos, hoja de contactos) → miniatura
 *
 *   npm run make -- GodClosesDoor              → out/god-closes-door.master.mp4 + out/thumbs/GodClosesDoor.png
 *   npm run make -- GodClosesDoor --draft      → borrador a media resolución (rápido, sin master)
 *   npm run make -- GodClosesDoor --lowmem     → render por tramos (si Chrome se queda sin memoria)
 *   npm run thumb -- GodClosesDoor             → solo la miniatura
 *
 * Versiones por plataforma (pop-up de la comunidad de WhatsApp superpuesto con ffmpeg, sin re-render):
 *   out/<id>.fb.mp4 ("Enlace en el primer comentario"), .tt.mp4 y .ig.mp4 ("Enlace en mi perfil").
 *   --platforms fb,tt   → solo esas      --no-promo → sin versiones
 *   npm run make -- GodClosesDoor --promo-only  → solo las versiones, sobre el master que ya existe
 * El pop-up se renderiza una vez (transparente) en out/promo/<plataforma>.mov y se reutiliza;
 * se vuelve a renderizar si cambia src/components/CommunityPopup.tsx.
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
// Nube (Linux): Chromium completo (el headless shell no confía en el proxy → las fuentes no cargan).
const LINUX_CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const BROWSER = process.env.REMOTION_BROWSER ?? (process.platform === 'linux' && existsSync(LINUX_CHROME) ? LINUX_CHROME : undefined);
const BROWSER_ARGS = BROWSER ? [`--browser-executable=${BROWSER}`] : [];
const remotion = (...a) => run(process.execPath, [CLI, ...a, ...(['render', 'still', 'compositions'].includes(a[0]) ? BROWSER_ARGS : [])]);
const t0 = Date.now();
const mins = () => `${((Date.now() - t0) / 60000).toFixed(1)} min`;

// Número de frames de la composición (para el render por tramos).
const frameCount = () => {
  const r = spawnSync(process.execPath, [CLI, 'compositions', 'src/index.ts', ...BROWSER_ARGS] /* sin --log=error (con él no imprime la lista) */, {encoding: 'utf8'});
  const line = r.stdout.split('\n').find((l) => l.trim().split(/\s+/)[0] === id);
  if (!line) throw new Error(`No existe la composición ${id} (¿está en src/data/videos/index.ts?)`);
  return Number(line.match(/(\d+) \(/)?.[1]);
};

const thumb = () => {
  mkdirSync('out/thumbs', {recursive: true});
  remotion('still', 'src/index.ts', `Thumb-${id}`, `out/thumbs/${id}.png`, '--frame=0', '--log=error');
  console.log(`✔ miniatura: out/thumbs/${id}.png`);
};

const PROMO_SRC = 'src/components/CommunityPopup.tsx';
const platformVersions = async (master) => {
  if (flag('--no-promo')) return;
  const pi = args.indexOf('--platforms');
  const platforms = (pi >= 0 ? args[pi + 1] : 'fb,tt,ig').split(',').map((p) => p.trim()).filter(Boolean);
  const script = await loadVideoScript(id);
  if (!script.promo) {
    console.log('• sin pop-up de comunidad (promo: false o el video es demasiado corto)');
    return;
  }
  mkdirSync('out/promo', {recursive: true});
  for (const p of platforms) {
    const overlay = `out/promo/${p}.mov`;
    if (!existsSync(overlay) || statSync(overlay).mtimeMs < statSync(PROMO_SRC).mtimeMs) {
      remotion('render', 'src/index.ts', `Promo-${p}`, overlay, '--codec=prores', '--prores-profile=4444', '--pixel-format=yuva444p10le', '--image-format=png', '--log=error');
    }
    const out = `out/${kebab}.${p}.mp4`;
    const T = script.promo.at.toFixed(3);
    runFfmpeg([
      '-y', '-i', master, '-i', overlay,
      '-filter_complex', `[1:v]format=yuva420p,setpts=PTS-STARTPTS+${T}/TB[p];[0:v][p]overlay=0:0:eof_action=pass,format=yuv420p[v]`,
      '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-c:a', 'copy', '-movflags', '+faststart', out,
    ]);
    console.log(`✔ ${p}: ${out} (pop-up a los ${T} s)`);
  }
};

if (flag('--promo-only')) {
  await platformVersions(`out/${kebab}.master.mp4`);
  process.exit(0);
}

if (flag('--thumb-only')) {
  thumb();
  process.exit(0);
}

const total = frameCount();
console.log(`\n▶ ${id}: ${total} frames (${(total / 60).toFixed(1)} s)\n`);

if (flag('--draft')) {
  remotion('render', 'src/index.ts', id, `out/${kebab}.draft.mp4`, '--scale=0.5', '--jpeg-quality=70');
  console.log(`\n✔ borrador: out/${kebab}.draft.mp4 (${mins()})`);
  process.exit(0);
}

const raw = `out/${kebab}.mp4`;
const master = `out/${kebab}.master.mp4`;
if (flag('--lowmem')) run(process.execPath, ['scripts/render-lowmem.mjs', id, raw], {env: {...process.env, TOTAL_FRAMES: String(total)}});
// Linux sin GPU (nube): varios Chrome en paralelo, ~1.5× más rápido (ver scripts/render-parallel.mjs). --single lo desactiva.
else if (process.platform === 'linux' && !flag('--single')) run(process.execPath, ['scripts/render-parallel.mjs', id, raw]);
else remotion('render', 'src/index.ts', id, raw);
console.log(`\n✔ render (${mins()})`);
run(process.execPath, ['scripts/master.mjs', raw, master]);
run(process.execPath, ['scripts/qa.mjs', master, 'src/data/videos/index.ts', id]);
thumb();
await platformVersions(master);
console.log(`\n✔ ${id} listo en ${mins()}: ${master}`);
