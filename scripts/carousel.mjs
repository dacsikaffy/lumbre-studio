// Exporta un carrusel de fotos: node scripts/carousel.mjs <id> [--only 3,5] [--jpg]
//   → out/carousel/<id>/01.png … NN.png  +  out/carousel/<id>/hoja.jpg (hoja de contacto)
// Imágenes base: public/carousel/<id>/<base>.png|jpg|jpeg|webp (de Google Flow); si no hay, usa <base>.svg (provisional).
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
if (!id) {
  console.error('Uso: npm run carousel -- <id> [--only 3,5] [--jpg]');
  process.exit(1);
}
const onlyIdx = args.indexOf('--only');
const only = onlyIdx >= 0 ? args[onlyIdx + 1].split(',').map((n) => Number(n) - 1) : null;
const jpg = args.includes('--jpg');

const imgDir = path.resolve('public/carousel', id);
if (!fs.existsSync(imgDir)) {
  console.error(`Falta la carpeta ${imgDir} con las imágenes base.`);
  process.exit(1);
}
const outDir = path.resolve('out/carousel', id);
fs.mkdirSync(outDir, {recursive: true});

// Navegador: en la nube no se puede descargar el de Remotion y su headless-shell no confía en el proxy,
// así que se usa el Chromium completo preinstalado (o el que indique REMOTION_BROWSER). En el PC: el de Remotion.
const CLOUD_CHROME = '/opt/pw-browsers/chromium';
const browserExecutable = process.env.REMOTION_BROWSER ?? (fs.existsSync(CLOUD_CHROME) ? CLOUD_CHROME : null);

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const meta = await selectComposition({serveUrl, id: 'Carrusel', inputProps: {carouselId: id, index: 0}, browserExecutable});
const {count, baseNames} = meta.props;

// base → archivo real (prefiere la imagen de Flow sobre el .svg provisional).
const files = {};
const missing = [];
for (const b of baseNames) {
  const hit = ['png', 'jpg', 'jpeg', 'webp', 'svg'].map((e) => `${b}.${e}`).find((f) => fs.existsSync(path.join(imgDir, f)));
  if (hit) files[b] = hit;
  else missing.push(b);
  if (hit?.endsWith('.svg')) console.log(`  ⚠ ${b}: usando la imagen PROVISIONAL (${hit}); pon ${b}.png de Flow en ${path.relative('.', imgDir)}`);
}
if (missing.length) {
  console.error(`Faltan imágenes base: ${missing.join(', ')} en ${imgDir}`);
  process.exit(1);
}

const out = [];
const aspect = meta.height / meta.width;
for (let i = 0; i < count; i++) {
  if (only && !only.includes(i)) continue;
  const inputProps = {carouselId: id, index: i, files};
  const composition = await selectComposition({serveUrl, id: 'Carrusel', inputProps, browserExecutable});
  const output = path.join(outDir, `${String(i + 1).padStart(2, '0')}.${jpg ? 'jpg' : 'png'}`);
  await renderStill({serveUrl, composition, inputProps, frame: 0, output, imageFormat: jpg ? 'jpeg' : 'png', ...(jpg ? {jpegQuality: 95} : {}), browserExecutable});
  out.push(output);
  console.log('✓', path.relative('.', output));
}

// Hoja de contacto (6 columnas, miniaturas de 270 px de ancho) para revisar el carrusel de un vistazo.
if (out.length > 1) {
  const cols = Math.min(6, out.length);
  const w = 270;
  const h = Math.round(w * aspect);
  const inputs = out.flatMap((f) => ['-i', f]);
  const scaled = out.map((_, i) => `[${i}:v]scale=${w}:${h}[v${i}]`).join(';');
  const layout = out.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|');
  const sheet = path.join(outDir, 'hoja.jpg');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${scaled};${out.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${out.length}:layout=${layout}:fill=white`, '-q:v', '3', sheet]);
  console.log('hoja:', path.relative('.', sheet));
}
console.log(`\n${out.length} diapositivas en ${path.relative('.', outDir)} (TikTok: modo foto, hasta 35; Instagram: hasta 20).`);
