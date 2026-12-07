// Fotogramas de revisión de un corto: node scripts/film-stills.mjs <CompId> <seg1,seg2,...> [scale]
// → out/film/stills/<CompId>-<seg>.jpg y una hoja de contacto out/film/stills/<CompId>-sheet.jpg
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const [id = 'Film-Soledad', secsArg = '3', scaleArg = '0.5'] = process.argv.slice(2);
const secs = secsArg.split(',').map(Number);
const scale = Number(scaleArg);
const outDir = path.resolve('out/film/stills');
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
// nube: Chrome preinstalado vía scripts/cloud-chrome.sh (REMOTION_BROWSER=scripts/cloud-chrome.sh)
const browserExecutable = process.env.REMOTION_BROWSER ? path.resolve(process.env.REMOTION_BROWSER) : undefined;
const composition = await selectComposition({serveUrl, id, browserExecutable});
const files = [];
for (const s of secs) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const output = path.join(outDir, `${id}-${s}.jpg`);
  await renderStill({serveUrl, composition, frame, output, scale, browserExecutable, imageFormat: 'jpeg', jpegQuality: 85});
  files.push(output);
  console.log('✓', s, 's');
}
if (files.length > 1) {
  const cols = 4;
  const rows = Math.ceil(files.length / cols);
  const inputs = files.flatMap((f) => ['-i', f]);
  const w = Math.round(1920 * scale * 0.5);
  const scaled = files.map((_, i) => `[${i}:v]scale=${w}:-1[v${i}]`).join(';');
  const layout = files.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * Math.round((w * 9) / 16)}`).join('|');
  const sheet = path.join(outDir, `${id}-sheet.jpg`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${scaled};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black`, sheet]);
  console.log('hoja:', sheet, `(${cols}×${rows})`);
}
