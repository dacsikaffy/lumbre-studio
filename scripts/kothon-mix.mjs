#!/usr/bin/env node
/**
 * Kothon Files: builds an episode's sound from its timeline (same clock as the picture) and masters it.
 *   node scripts/kothon-mix.mjs [ep01] [--out out/kothon/ep01.mix.wav]
 * - narration pieces with the reveal pauses put back,
 * - music beds levelled to -27 LUFS (vol 0.4), crossfaded, ducked under the voice by sidechain compression,
 * - room tone levelled to -36 LUFS (vol 0.1), SFX levelled by peak (vol 0.5 -> -8 dBFS peak),
 * - two-pass loudnorm to -14 LUFS / -1 dBTP (shared rule), 48 kHz stereo WAV.
 * Levels of each source file are measured once and cached in public/kothon/audio/levels.json.
 */
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const args = process.argv.slice(2);
const ep = args.find((a) => !a.startsWith('--')) ?? 'ep01';
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : `out/kothon/${ep}.mix.wav`;
const ROOT = process.cwd();

// bundle the TS timeline so picture and sound share one clock
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kth-mix-'));
const tlJs = path.join(tmp, 'tl.mjs');
execFileSync('npx', ['esbuild', `src/channels/kothon/${ep}/timeline.ts`, '--bundle', '--platform=node', '--format=esm', `--outfile=${tlJs}`, '--log-level=warning'], {stdio: 'inherit'});
const tl = await import(tlJs);

const resolveFile = (f, kind) => {
  if (f.includes('/')) return path.join(ROOT, 'public', f);
  return path.join(ROOT, 'public/kothon/audio', kind, `${f}.mp3`);
};

// ---- levels cache ----
const levelsPath = path.join(ROOT, 'public/kothon/audio/levels.json');
const levels = fs.existsSync(levelsPath) ? JSON.parse(fs.readFileSync(levelsPath, 'utf8')) : {};
const measure = (file) => {
  const key = path.relative(ROOT, file);
  if (levels[key]) return levels[key];
  const r = spawnSync('ffmpeg', ['-nostats', '-i', file, '-af', 'ebur128=peak=sample', '-f', 'null', '-'], {encoding: 'utf8'});
  const txt = r.stderr;
  const I = Number((txt.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? -24);
  const peak = Number((txt.match(/Peak:\s+(-?[\d.]+) dBFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? -6);
  levels[key] = {I: Number.isFinite(I) ? I : -24, peak: Number.isFinite(peak) ? peak : -6};
  return levels[key];
};
const db = (x) => 20 * Math.log10(Math.max(1e-4, x));

// ---- build the graph ----
const inputs = [];
const filters = [];
const addInput = (a) => inputs.push(...a) && inputs.filter((x) => x === '-i').length - 1;
const ms = (s) => Math.max(0, Math.round(s * 1000));

// narration
const narrIdx = addInput(['-i', path.join(ROOT, `public/kothon/${ep}.mp3`)]);
const segs = tl.NARR_SEGMENTS;
filters.push(`[${narrIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=${segs.length}${segs.map((_, i) => `[n${i}]`).join('')}`);
segs.forEach((s, i) => {
  filters.push(`[n${i}]atrim=${s.from.toFixed(3)}:${s.to.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=${Math.max(0, s.to - s.from - 0.02).toFixed(3)}:d=0.02,adelay=${ms(s.at)}:all=1[v${i}]`);
});
filters.push(`${segs.map((_, i) => `[v${i}]`).join('')}amix=inputs=${segs.length}:normalize=0:dropout_transition=0,apad=whole_dur=${tl.TOTAL_SEC.toFixed(3)}[voice]`);
filters.push(`[voice]asplit=2[voiceMix][voiceKey]`);

// beds
const bedChains = (list, kind, target, refVol, label) => {
  const names = [];
  list.forEach((b, i) => {
    if (!b.file) return;
    const file = resolveFile(b.file, kind);
    const lv = measure(file);
    const first = i === 0 || !list[i - 1].file;
    const xf = 1.2;
    const len = b.end - b.at + xf;
    const gain = target - lv.I + db(b.vol / refVol);
    const idx = addInput(['-stream_loop', '-1', '-ss', String(b.from), '-t', len.toFixed(3), '-i', file]);
    const fin = first ? 0.6 : xf;
    const name = `${label}${i}`;
    filters.push(
      `[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${gain.toFixed(2)}dB,afade=t=in:d=${fin},afade=t=out:st=${(len - xf - 0.2).toFixed(3)}:d=${(xf + 0.2).toFixed(2)},adelay=${ms(b.at - (first ? 0 : 0))}:all=1[${name}]`,
    );
    names.push(name);
  });
  return names;
};
const mus = bedChains(tl.MUSIC_SEGMENTS, 'music', -27, 0.4, 'm');
const amb = bedChains(tl.AMB_SEGMENTS, 'sfx', -36, 0.1, 'a');
filters.push(`${mus.map((n) => `[${n}]`).join('')}amix=inputs=${mus.length}:normalize=0:dropout_transition=0,apad=whole_dur=${tl.TOTAL_SEC.toFixed(3)}[musicRaw]`);
filters.push(`[musicRaw][voiceKey]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=600:makeup=1[music]`);

// sfx
const fx = [];
tl.SFX_EVENTS.forEach((e, i) => {
  const file = resolveFile(e.file, 'sfx');
  const lv = measure(file);
  const gain = -8 - lv.peak + db(e.vol / 0.5);
  const idx = addInput([...(e.dur ? ['-t', String(e.dur + 0.3)] : []), '-i', file]);
  const tail = e.dur ? `,afade=t=out:st=${Math.max(0, e.dur - 0.25).toFixed(2)}:d=0.5` : '';
  filters.push(`[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${gain.toFixed(2)}dB${tail},adelay=${ms(e.at)}:all=1[f${i}]`);
  fx.push(`f${i}`);
});

const all = ['voiceMix', 'music', ...amb, ...fx];
filters.push(`${all.map((n) => `[${n}]`).join('')}amix=inputs=${all.length}:normalize=0:dropout_transition=0[pre]`);
fs.writeFileSync(levelsPath, JSON.stringify(levels, null, 1));

fs.mkdirSync(path.dirname(out), {recursive: true});
const pre = out.replace(/\.wav$/, '.pre.wav');
const graph = path.join(tmp, 'graph.txt');
fs.writeFileSync(graph, filters.join(';\n'));
console.log(`kothon-mix: ${segs.length} voice pieces, ${mus.length} music beds, ${amb.length} room tones, ${fx.length} sfx, ${tl.TOTAL_SEC.toFixed(1)} s`);
let r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', process.env.KTH_LOG ?? 'error', ...inputs, '-filter_complex_script', process.env.KTH_GRAPH ?? graph, '-map', `[${process.env.KTH_MAP ?? 'pre'}]`, '-t', tl.TOTAL_SEC.toFixed(3), '-ar', '48000', '-c:a', 'pcm_s16le', pre], {stdio: 'inherit'});
if (r.status !== 0) process.exit(r.status ?? 1);

// master: two-pass loudnorm
const m1 = spawnSync('ffmpeg', ['-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], {encoding: 'utf8'});
const js = JSON.parse(m1.stderr.slice(m1.stderr.lastIndexOf('{'), m1.stderr.lastIndexOf('}') + 1));
const ln = `loudnorm=I=-14:TP=-1:LRA=11:measured_I=${js.input_i}:measured_TP=${js.input_tp}:measured_LRA=${js.input_lra}:measured_thresh=${js.input_thresh}:offset=${js.target_offset}:linear=true`;
r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', pre, '-af', `${ln},aresample=48000`, '-c:a', 'pcm_s16le', out], {stdio: 'inherit'});
if (r.status !== 0) process.exit(r.status ?? 1);
const chk = spawnSync('ffmpeg', ['-nostats', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
const I = chk.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop();
const TP = chk.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop();
console.log(`kothon-mix: ${out}  (${I}, true ${TP})`);
if (!process.env.KTH_KEEP) fs.rmSync(tmp, {recursive: true, force: true}); else console.log('kept', tmp);
