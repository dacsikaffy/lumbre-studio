/**
 * Render en paralelo con VARIOS Chrome (uno por tramo de frames), para contenedores sin GPU (sesiones en la nube).
 * Por qué: con --concurrency>1 todas las pestañas comparten UN proceso de GPU de Chrome (render por software), que
 * se convierte en el cuello de botella; más pestañas no aceleran nada. Varios Chrome = varios procesos de GPU.
 *
 *   1. Empaqueta el proyecto UNA vez (remotion bundle).
 *   2. N tramos de imagen sin audio a la vez (un Chrome cada uno); a la vez, la mezcla de audio sola (a 1/10 de escala).
 *   3. Une con ffmpeg por copia de flujo (sin re-encodear la imagen) y pone el audio.
 *
 * Uso:  node scripts/render-parallel.mjs <composición> <salida.mp4> [--jobs 4]
 *       npm run render:parallel -- MagdalenaEtiqueta out/magdalena-etiqueta.mp4
 * En Linux usa el Chromium completo de /opt/pw-browsers (el headless shell no confía en el certificado del proxy
 * de la nube y las Google Fonts no cargan). Otro navegador: REMOTION_BROWSER=/ruta/chrome.
 */
import {spawn, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {cpus} from 'node:os';
import {join, resolve} from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
const [COMP, outArg] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!COMP || !outArg) {
  console.error('Uso: node scripts/render-parallel.mjs <composición> <salida.mp4> [--jobs N]');
  process.exit(1);
}
const OUT = resolve(outArg);
const JOBS = Math.max(1, Number(flag('jobs') ?? Math.max(1, Math.min(3, cpus().length - 1))));
const WORK = resolve('out/_parallel', COMP);
const CLI = resolve('node_modules/@remotion/cli/remotion-cli.js');
const LINUX_CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const BROWSER = process.env.REMOTION_BROWSER ?? (process.platform === 'linux' && existsSync(LINUX_CHROME) ? LINUX_CHROME : undefined);
const browserArgs = BROWSER ? [`--browser-executable=${BROWSER}`] : [];
const t0 = Date.now();
const secs = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;

const run = (argv, label) =>
  new Promise((res, rej) => {
    const p = spawn(process.execPath, [CLI, ...argv], {stdio: ['ignore', 'ignore', 'pipe']});
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (code) => (code === 0 ? (console.log(`  ✓ ${label} (${secs()})`), res()) : rej(new Error(`${label} → exit ${code}\n${err.split('\n').filter((l) => !l.startsWith('[https')).slice(-15).join('\n')}`))));
  });

rmSync(WORK, {recursive: true, force: true});
mkdirSync(WORK, {recursive: true});

// 1) Bundle una vez
const bundle = join(WORK, 'bundle');
console.log('▶ bundle');
const b = spawnSync(process.execPath, [CLI, 'bundle', 'src/index.ts', `--out-dir=${bundle}`, '--log=error'], {stdio: 'inherit'});
if (b.status !== 0) throw new Error('remotion bundle falló');

// Número de frames de la composición
const c = spawnSync(process.execPath, [CLI, 'compositions', bundle, ...browserArgs], {encoding: 'utf8'});
const line = c.stdout.split('\n').find((l) => l.trim().split(/\s+/)[0] === COMP);
if (!line) throw new Error(`No existe la composición ${COMP}\n${c.stderr.slice(-800)}`);
const TOTAL = Number(line.match(/(\d+) \(/)?.[1]);
console.log(`▶ ${COMP}: ${TOTAL} frames en ${JOBS} Chrome + audio (${secs()})`);

// 2) Tramos de imagen + audio, todo a la vez
const size = Math.ceil(TOTAL / JOBS);
const parts = [];
const jobs = [];
for (let i = 0; i < JOBS; i++) {
  const start = i * size;
  const end = Math.min(TOTAL - 1, start + size - 1);
  if (start > end) break;
  const file = join(WORK, `part-${i}.mp4`);
  parts.push(file);
  jobs.push(run(['render', bundle, COMP, file, `--frames=${start}-${end}`, '--concurrency=1', '--muted', '--log=error', ...browserArgs], `tramo ${i + 1}: ${start}-${end}`));
}
// Audio a la vez, a 1/10 de escala: mismo audio (comprobado, diferencia nula), mucho menos trabajo de dibujo.
const audio = join(WORK, 'audio.wav');
jobs.push(run(['render', bundle, COMP, audio, '--codec=wav', '--scale=0.1', '--concurrency=1', '--log=error', ...browserArgs], 'audio'));
await Promise.all(jobs);

// 3) Unir sin re-encodear la imagen
const list = join(WORK, 'list.txt');
writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
const silent = join(WORK, 'silent.mp4');
const ff = (a) => {
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a], {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`ffmpeg ${a.join(' ')} → exit ${r.status}`);
};
ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
ff(['-i', silent, '-i', audio, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', OUT]);
if (process.env.KEEP_CHUNKS !== '1') rmSync(WORK, {recursive: true, force: true});
console.log(`✔ ${OUT} en ${secs()}`);
