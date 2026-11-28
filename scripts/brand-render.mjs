// Renderiza los archivos de marca: node scripts/brand-render.mjs [--guides]
// → out/brand/logo-night.png, logo-dawn.png, banner-youtube.png, cover-facebook.png
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const guides = process.argv.includes('--guides');
const outDir = path.resolve('out/brand');
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const jobs = [
  ['Brand-Logo', {variant: 'night'}, 'logo-night.png'],
  ['Brand-Logo', {variant: 'dawn'}, 'logo-dawn.png'],
  ['Brand-Banner-YT', {guides}, guides ? 'banner-youtube-guides.png' : 'banner-youtube.png'],
  ['Brand-Cover-FB', {guides}, guides ? 'cover-facebook-guides.png' : 'cover-facebook.png'],
];
for (const [id, inputProps, file] of jobs) {
  const composition = await selectComposition({serveUrl, id, inputProps});
  await renderStill({serveUrl, composition, frame: 0, output: path.join(outDir, file), inputProps, imageFormat: 'png'});
  console.log('✓', file);
}
