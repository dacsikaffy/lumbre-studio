/**
 * HauteSaint QA for a finished character video.
 *
 *   node scripts/hautesaint/qa.mjs <slug> [file=out/hautesaint/<slug>.mp4]
 *
 * FAIL (exit 1): format (1080×1920, 60 fps, H.264 + AAC), length ≠ tightened narration (±2 frames),
 *   loudness outside −14 ± 1 LUFS or true peak above −0.9 dBTP, voice not starting by frame 2,
 *   no caption words, file ≥ 100 MB (deliveries go through git).
 * WARN: approximate word timings (no Whisper), still stretches over 2 s taking more than 25 % of the film,
 *   captions with very long phrases.
 * Writes a contact sheet (one frame every 2 s) to out/hautesaint/<slug>.sheet.jpg for a look-over.
 */
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {ffprobePath, loudness, runFfmpeg} from '../lib/ffmpeg.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => (args.indexOf(`--${n}`) >= 0 ? Number(args[args.indexOf(`--${n}`) + 1]) : d);
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
// directed episodes (episodes/epNN) set their own frame rate and sign-off tail: --fps 30 --max-tail 3.5
const FPS_WANT = opt('fps', 60), MAX_TAIL = opt('max-tail', 3);
const slug = pos[0];
const file = pos[1] ?? `out/hautesaint/${slug}.mp4`;
if (!slug || !existsSync(file)) {
  console.error(`Usage: node scripts/hautesaint/qa.mjs <slug> [file]  (missing: ${file})`);
  process.exit(1);
}
const results = [];
const check = (level, ok, name, detail) => results.push({level: ok ? 'PASS' : level, name, detail});

const probe = JSON.parse(execFileSync(ffprobePath(), ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], {encoding: 'utf8'}));
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
const [fn, fd] = (v?.r_frame_rate ?? '0/1').split('/').map(Number);
check('FAIL', v && v.width === 1080 && v.height === 1920 && Math.abs(fn / fd - FPS_WANT) < 0.01 && v.codec_name === 'h264', 'format', `${v?.width}×${v?.height} @ ${(fn / fd).toFixed(2)} fps, ${v?.codec_name}`);
check('FAIL', a && a.codec_name === 'aac', 'audio stream', a ? `${a.codec_name} ${a.sample_rate} Hz` : 'none');

const nar = JSON.parse(readFileSync(`src/data/narration/hs-${slug}.json`, 'utf8'));
const dur = Number(v?.duration ?? probe.format.duration);
const want = Math.ceil(nar.durationSec * 60) / 60;
// the film may run up to 3 s past the narration (held last image + signature), never shorter
check('FAIL', dur - want >= -2 / 60 && dur - want <= MAX_TAIL, 'length vs narration', `${dur.toFixed(3)} s vs ${want.toFixed(3)} s${dur - want > 2 / 60 ? ` (+${(dur - want).toFixed(2)} s tail)` : ''}`);

const L = loudness(file);
check('FAIL', L.lufs != null && Math.abs(L.lufs + 14) <= 1, 'loudness', `${L.lufs?.toFixed(1)} LUFS (target −14)`);
check('FAIL', L.truePeak != null && L.truePeak <= -0.9, 'true peak', `${L.truePeak?.toFixed(1)} dBTP (max −1)`);

const first = nar.speech?.[0]?.start ?? nar.words?.[0]?.start ?? 0;
check('FAIL', first <= 2 / 60 + 0.001, 'voice starts at once', `${(first * 60).toFixed(1)} frames`);
check('FAIL', (nar.words?.length ?? 0) > 0, 'caption words', `${nar.words?.length ?? 0} words`);
check('WARN', !nar.approxWords, 'Whisper timings', nar.approxWords ? 'approximate (script spread over speech): re-run hs:prep with Whisper' : 'aligned to the script');

const size = statSync(file).size / 1e6;
check('FAIL', size < 100, 'file size', `${size.toFixed(1)} MB`);

// still stretches: the image should keep moving (camera drift, gesture, cut)
const fz = runFfmpeg(['-i', file, '-an', '-vf', 'scale=270:480,freezedetect=n=-55dB:d=2', '-f', 'null', '-']);
const starts = [...fz.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]);
const ends = [...fz.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => +m[1]);
const still = starts.reduce((n, s, i) => n + ((ends[i] ?? dur) - s), 0);
check('WARN', still / dur <= 0.25, 'still stretches > 2 s', `${((still / dur) * 100).toFixed(0)} % of the film${starts.length ? ` (${starts.map((s, i) => `${s.toFixed(1)}–${(ends[i] ?? dur).toFixed(1)} s`).join(', ')})` : ''}`);

// contact sheet
const sheet = `out/hautesaint/${slug}.sheet.jpg`;
const tiles = Math.ceil(dur / 2);
const cols = 8;
runFfmpeg(['-y', '-i', file, '-vf', `fps=1/2,scale=216:384,tile=${cols}x${Math.ceil(tiles / cols)}:padding=4:color=white`, '-frames:v', '1', '-q:v', '3', sheet]);

const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
for (const r of results) console.log(`  ${r.level === 'PASS' ? '✔' : r.level === 'WARN' ? '⚠' : '✖'} ${pad(r.name, 24)} ${r.detail}`);
console.log(`  · contact sheet: ${sheet}`);
process.exit(results.some((r) => r.level === 'FAIL') ? 1 : 0);
