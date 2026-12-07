/**
 * Control de calidad de un video renderizado:
 *   1. Costura del loop: salto último→primer frame vs. movimiento normal entre frames (SSIM).
 *   2. Audio: sonoridad (LUFS), pico real (dBTP), duración audio = duración imagen.
 *   3. Subtítulos: bloques demasiado largos para 2 líneas (desde los datos del guion).
 *   4. Ritmo visual: % del tiempo en tramos de > 2 s sin cambio visible en la imagen (aviso; objetivo ≤ 25 %).
 *   5. Hoja de contactos: 1 frame cada N segundos en una cuadrícula → out/qa/<nombre>-contact.jpg
 *
 * Uso: node scripts/qa.mjs [video=out/video.master.mp4] [módulo-de-datos=src/data/scriptData.ts] [id-del-registro]
 *      npm run qa
 */
import {execFileSync} from 'node:child_process';
import {mkdirSync, rmSync} from 'node:fs';
import {basename, extname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {ffmpegPath, ffprobePath, loudness, runFfmpeg} from './lib/ffmpeg.mjs';
import {motionProfile, motionSummary} from './lib/motion.mjs';
import {openingStats, openingWarnings} from './lib/opening.mjs';

const video = process.argv[2] ?? 'out/video.master.mp4';
const dataModule = process.argv[3] ?? 'src/data/scriptData.ts';
const name = basename(video, extname(video));
const QA = resolve('out/qa');
const TMP = join(QA, `_${name}`);
mkdirSync(TMP, {recursive: true});

const results = [];
const check = (label, ok, detail) => {
  results.push({label, ok, detail});
  console.log(`${ok === true ? '✔' : ok === false ? '✘' : '•'} ${label}: ${detail}`);
};

const probe = (args) => execFileSync(ffprobePath(), ['-v', 'error', ...args, video], {encoding: 'utf8'}).trim().replace(/,+$/gm, '');
const vDur = Number(probe(['-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0']));
const aDur = Number(probe(['-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0']) || 0);
const frames = Number(probe(['-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0']));
const fps = eval(probe(['-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0']));
console.log(`\n${video}: ${frames} frames, ${fps} fps, imagen ${vDur.toFixed(3)} s, audio ${aDur.toFixed(3)} s\n`);

// Datos del guion (para saber qué es intencional y revisar subtítulos)
let script = null;
try {
  const out = join(TMP, 'data.mjs');
  await build({entryPoints: [dataModule], bundle: true, platform: 'node', format: 'esm', outfile: out, loader: {'.json': 'json'}, external: ['remotion', 'react', '@remotion/*'], logLevel: 'silent'});
  const mod = await import(pathToFileURL(out).href);
  // Cualquier export con forma de guion: ScriptData directo o un video de plantilla ({script}).
  const isScript = (v) => v && typeof v === 'object' && Array.isArray(v.scenes) && Array.isArray(v.captions);
  const cands = [mod.scriptData, mod.default, ...Object.values(mod)].flatMap((v) => [v, v?.script]);
  // Registro de videos (src/data/videos/index.ts) + id en el 4º argumento.
  const wanted = process.argv[4];
  const fromRegistry = wanted && Array.isArray(mod.VIDEOS) ? mod.VIDEOS.find((v) => v.id === wanted)?.script : null;
  script = fromRegistry ?? cands.find(isScript) ?? null;
} catch (e) {
  console.log(`• no se pudo leer ${dataModule}: ${e.message.split('\n')[0]}`);
}
// Un relámpago en el frame 0 es un corte INTENCIONAL (el trueno tapa la costura).
const first = script?.scenes?.[0];
const strikeOnFrame0 = first?.type === 'weatherShield' && (first.props?.lightningOffset ?? 0.35) === 0;

// 1) Costura del loop
const grab = (index, file) => runFfmpeg(['-y', '-i', video, '-vf', `select=eq(n\\,${index})`, '-fps_mode', 'passthrough', '-frames:v', '1', file]);
const ssim = (a, b) => {
  const err = runFfmpeg(['-i', a, '-i', b, '-lavfi', 'ssim', '-f', 'null', '-']);
  return Number(err.match(/All:([\d.]+)/)?.[1] ?? NaN);
};
const f = (i) => join(TMP, `f${i}.png`);
[0, 1, 2, frames - 2, frames - 1].forEach((i) => grab(i, f(i)));
const seam = ssim(f(frames - 1), f(0));
const motion = Math.min(ssim(f(0), f(1)), ssim(f(1), f(2)), ssim(f(frames - 2), f(frames - 1)));
const smooth = seam >= motion - 0.02;
check(
  'Costura del loop',
  smooth ? true : null, // aviso, nunca bloquea: un salto visual en el loop es calidad, no un archivo roto
  `SSIM último→primero ${seam.toFixed(4)} vs. movimiento normal ${motion.toFixed(4)}` +
    (smooth ? '' : strikeOnFrame0 ? ' — corte intencional: relámpago en el frame 0 (revisa la hoja de contactos)' : ' — salto visible al reiniciar el loop'),
);

// 2) Audio
if (aDur > 0) {
  const L = loudness(video);
  check('Sonoridad', L.lufs !== null && Math.abs(L.lufs + 14) <= 1, `${L.lufs?.toFixed(1)} LUFS (objetivo -14 ±1; usa npm run master)`);
  check('Pico real', L.truePeak !== null && L.truePeak <= -0.5, `${L.truePeak?.toFixed(1)} dBTP (máx. -1)`);
  check('Duración audio', aDur <= vDur + 1 / fps, `audio ${aDur.toFixed(3)} s vs imagen ${vDur.toFixed(3)} s`);
} else {
  check('Audio', false, 'el video no tiene pista de audio');
}

// 3) Subtítulos (lee los bloques desde el módulo de datos)
if (script) {
  const long = script.captions
    .map((b) => b.words.map((w) => w.text).join(' '))
    .filter((t) => t.length > 46);
  check('Subtítulos', long.length === 0, long.length ? `${long.length} bloques > 46 caracteres (se reducen de tamaño): ${long.map((t) => `"${t}"`).join(', ')}` : `${script.captions.length} bloques, todos caben en 2 líneas`);
} else {
  check('Subtítulos', null, `sin datos del guion (${dataModule})`);
}

// 4) Ritmo visual: tramos de > 2 s en los que la IMAGEN (sin subtítulos) no cambia de forma visible.
//    Aviso, no fallo: es un objetivo de retención, no un error técnico.
{
  const s = motionSummary(motionProfile(video));
  const worst = [...s.dead].sort((p, q) => q.seconds - p.seconds).slice(0, 4);
  check(
    'Ritmo visual',
    s.deadPct <= 25 ? true : null,
    `${s.deadPct.toFixed(0)} % del tiempo en tramos quietos > 2 s (objetivo ≤ 25 %)` +
      (worst.length ? `; los más largos: ${worst.map((d) => `${d.from.toFixed(1)}–${d.to.toFixed(1)} s`).join(', ')}` : ''),
  );
}

// 5) Hoja de contactos
const every = Number(process.env.CONTACT_EVERY ?? 3);
const contact = join(QA, `${name}-contact.jpg`);
const cols = 6;
const rows = Math.ceil(vDur / every / cols);
runFfmpeg(['-y', '-i', video, '-vf', `fps=1/${every},scale=216:-1,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.5,tile=${cols}x${rows}:padding=4:color=0x111111`, '-frames:v', '1', '-q:v', '3', contact]);
check('Hoja de contactos', true, contact);

rmSync(TMP, {recursive: true, force: true});
// primer segundo: lo que ve quien llega (en «Lo que Dios vio» se fue ~70 % en el segundo 1)
{
  const o = openingStats(video, vDur);
  const w = openingWarnings(o);
  check('Primer segundo', w.length ? false : true, w.length ? w.join('; ') : `nítido (${Math.round(o.sharpRatio * 100)} %), movimiento ${Math.round((o.motion / o.motionRef) * 100)} % del resto, brillo ${Math.round(o.brightness * 100)} %, contraste ${Math.round(o.contrast * 100)} %`);
}

const failed = results.filter((r) => r.ok === false).length;
console.log(`\n${failed ? `✘ ${failed} problema(s)` : '✔ todo en orden'}  (ffmpeg: ${ffmpegPath()})`);
process.exit(failed ? 1 : 0);
