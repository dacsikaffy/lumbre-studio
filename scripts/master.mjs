/**
 * Masterización del audio del video final: loudnorm en 2 pasadas (EBU R128).
 * Objetivo por defecto: -14 LUFS integrado, -1 dBTP (TikTok / Reels / Shorts / YouTube).
 * La imagen se copia sin re-encodear.
 *
 * Uso: node scripts/master.mjs [entrada=out/video.mp4] [salida=out/video.master.mp4]
 *      npm run master
 */
import {execFileSync} from 'node:child_process';
import {ffprobePath, loudness, runFfmpeg} from './lib/ffmpeg.mjs';

const input = process.argv[2] ?? 'out/video.mp4';
const output = process.argv[3] ?? input.replace(/\.mp4$/i, '.master.mp4');
const I = Number(process.env.TARGET_LUFS ?? -14);
const TP = Number(process.env.TARGET_TP ?? -1);
const LRA = Number(process.env.TARGET_LRA ?? 11);

// Duración exacta de la IMAGEN: el audio no debe pasarse ni un frame (loop limpio).
const videoDur = execFileSync(ffprobePath(), ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', input], {encoding: 'utf8'}).trim().replace(/,+$/, '');

const before = loudness(input);
console.log(`antes:   ${before.lufs?.toFixed(1)} LUFS, pico ${before.truePeak?.toFixed(1)} dBTP`);

// Pasada 1: medir
const err = runFfmpeg(['-i', input, '-vn', '-af', `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`, '-f', 'null', '-']);
const json = JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1));

// Pasada 2: aplicar (lineal si es posible → no altera la dinámica)
const filter =
  `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:measured_I=${json.input_i}:measured_TP=${json.input_tp}` +
  `:measured_LRA=${json.input_lra}:measured_thresh=${json.input_thresh}:offset=${json.target_offset}:linear=true,aresample=48000`;
runFfmpeg(['-y', '-i', input, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', '-af', filter, '-c:a', 'aac', '-b:a', '320k', '-t', videoDur, '-movflags', '+faststart', output]);

const after = loudness(output);
console.log(`después: ${after.lufs?.toFixed(1)} LUFS, pico ${after.truePeak?.toFixed(1)} dBTP`);
console.log(`✔ ${output}`);
