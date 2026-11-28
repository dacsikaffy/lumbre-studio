/** Localiza y usa el FFmpeg COMPLETO (con ebur128/loudnorm), no el mínimo que trae Remotion. */
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

const candidates = () => {
  const list = [];
  if (process.env.FFMPEG) list.push(process.env.FFMPEG);
  const local = process.env.LOCALAPPDATA;
  if (local) {
    list.push(join(local, 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe'));
    const pkgs = join(local, 'Microsoft', 'WinGet', 'Packages');
    if (existsSync(pkgs)) {
      for (const d of readdirSync(pkgs).filter((n) => n.startsWith('Gyan.FFmpeg'))) {
        const root = join(pkgs, d);
        for (const sub of readdirSync(root)) list.push(join(root, sub, 'bin', 'ffmpeg.exe'));
      }
    }
  }
  list.push('ffmpeg');
  return list;
};

const hasLoudnessFilters = (bin) => {
  const r = spawnSync(bin, ['-hide_banner', '-filters'], {encoding: 'utf8'});
  return r.status === 0 && r.stdout.includes('ebur128') && r.stdout.includes('loudnorm');
};

let cached;
export const ffmpegPath = () => {
  if (cached) return cached;
  for (const c of candidates()) {
    if ((c === 'ffmpeg' || existsSync(c)) && hasLoudnessFilters(c)) return (cached = c);
  }
  throw new Error('No se encontró un FFmpeg completo (con ebur128/loudnorm). Instálalo con: winget install Gyan.FFmpeg');
};

export const ffprobePath = () => {
  const ff = ffmpegPath();
  return ff === 'ffmpeg' ? 'ffprobe' : ff.replace(/ffmpeg(\.exe)?$/i, (_m, ext) => `ffprobe${ext ?? ''}`);
};

/** Ejecuta ffmpeg y devuelve su stderr (donde imprime los análisis). Lanza si falla. */
export const runFfmpeg = (args) => {
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-nostats', ...args], {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(' ')} → ${r.status}\n${(r.stderr ?? '').slice(-2000)}`);
  return r.stderr ?? '';
};

export const durationSec = (file) =>
  Number(execFileSync(ffprobePath(), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'}).trim());

/** Sonoridad integrada (LUFS), rango (LU) y pico real (dBTP) según EBU R128. */
export const loudness = (file) => {
  const err = runFfmpeg(['-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const summary = err.slice(err.lastIndexOf('Summary:'));
  const num = (re) => {
    const m = summary.match(re);
    return m ? Number(m[1]) : null;
  };
  const lufs = num(/I:\s+(-?[\d.]+)\s+LUFS/);
  const peak = num(/Peak:\s+(-?[\d.]+)\s+dBFS/);
  return {
    lufs: lufs !== null && Number.isFinite(lufs) && lufs > -69 ? lufs : null,
    truePeak: peak !== null && Number.isFinite(peak) ? peak : null,
    lra: num(/LRA:\s+(-?[\d.]+)\s+LU/),
  };
};
