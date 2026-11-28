/**
 * Render de bajo consumo de RAM (equipos de ~8 GB):
 *  1. Imagen sin audio, por tramos de CHUNK frames (cada tramo abre un Chrome nuevo).
 *  2. Mezcla de audio sola (layers = 'audio', sin dibujar escenas).
 *  3. Une los tramos y el audio con ffmpeg usando copia de flujo (sin re-encodear la imagen).
 *
 * Uso:  node scripts/render-lowmem.mjs [composición] [salida]
 *       npm run render:lowmem
 */
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const COMP = process.argv[2] ?? 'RelationshipRulesVideo';
const OUT = resolve(process.argv[3] ?? 'out/video.mp4');
const CHUNK = Number(process.env.CHUNK ?? 600);
const TOTAL = Number(process.env.TOTAL_FRAMES ?? 4218);
const WORK = resolve('out/_chunks', COMP); // por composición: reanudar nunca mezcla videos
const BIN = resolve('node_modules/@remotion/compositor-win32-x64-msvc');
const FFMPEG = existsSync(join(BIN, 'ffmpeg.exe')) ? join(BIN, 'ffmpeg.exe') : 'ffmpeg';

const CLI = resolve('node_modules/@remotion/cli/remotion-cli.js');
const remotion = (args) => {
  // Se llama al CLI con el mismo Node, sin shell → sin problemas de comillas en Windows.
  const r = spawnSync(process.execPath, [CLI, ...args], {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`remotion ${args.join(' ')} → exit ${r.status}`);
};

mkdirSync(WORK, {recursive: true});
// Props como archivo JSON (Remotion acepta una ruta en --props).
const props = (layers) => {
  const file = join(WORK, `props-${layers}.json`);
  writeFileSync(file, JSON.stringify({layers}));
  return file;
};

// 1) Imagen por tramos (se saltan los tramos ya renderizados → se puede reanudar)
const parts = [];
for (let start = 0, i = 0; start < TOTAL; start += CHUNK, i++) {
  const end = Math.min(TOTAL - 1, start + CHUNK - 1);
  const file = join(WORK, `part-${String(i).padStart(2, '0')}.mp4`);
  parts.push(file);
  if (existsSync(file)) {
    console.log(`✓ tramo ${i} ya existe (${start}-${end})`);
    continue;
  }
  console.log(`▶ tramo ${i}: frames ${start}-${end}`);
  remotion(['render', 'src/index.ts', COMP, `${file}.tmp.mp4`, `--frames=${start}-${end}`, '--concurrency=1', '--muted', `--props=${props('video')}`, '--log=error']);
  renameSync(`${file}.tmp.mp4`, file);
}

// 2) Audio
const audio = join(WORK, 'audio.wav');
if (!existsSync(audio)) {
  console.log('▶ mezcla de audio');
  remotion(['render', 'src/index.ts', COMP, audio, '--codec=wav', '--concurrency=1', `--props=${props('audio')}`, '--log=error']);
}

// 3) Unir
const list = join(WORK, 'list.txt');
writeFileSync(list, parts.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
const silent = join(WORK, 'video-silent.mp4');
execFileSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent], {stdio: 'inherit'});
execFileSync(
  FFMPEG,
  ['-y', '-hide_banner', '-loglevel', 'error', '-i', silent, '-i', audio, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', OUT],
  {stdio: 'inherit'},
);
console.log(`✔ listo: ${OUT}`);
if (process.env.KEEP_CHUNKS !== '1') rmSync(WORK, {recursive: true, force: true});
