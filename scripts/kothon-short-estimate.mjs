// Estimated word timings for a Kothon Short before its narration exists, in the same shape as `npm run narration`
// (src/data/narration/<id>.json), so the edit can be built and previewed now and re-timed later by overwriting the
// file with the real Whisper timings.
//   node scripts/kothon-short-estimate.mjs <script.txt|md (the "## Script" section)> <id> [wpm=165, pauses included]
// Duration per word follows its length; commas, full stops and "..." add the pauses a tightened read keeps (≤ 0.35 s).
import fs from 'node:fs';

const [src, id, wpmS] = process.argv.slice(2);
const wpm = Number(wpmS ?? 165);
let text = fs.readFileSync(src, 'utf8');
const m = text.match(/## Script[^\n]*\n([\s\S]*?)\n## /);
if (m) text = m[1];
const words = text.split(/\s+/).filter(Boolean);
const weight = (w) => 0.55 + w.replace(/[^\p{L}\p{N}]/gu, '').length * 0.11 + (/\d{4}/.test(w) ? 0.9 : 0);
const avg = words.reduce((a, w) => a + weight(w), 0) / words.length;
const per = 60 / wpm / avg;
let t = 0;
const out = words.map((w) => {
  const d = weight(w) * per;
  const o = {text: w, start: +t.toFixed(3), end: +(t + d * 0.92).toFixed(3), p: 1, estimate: true};
  t += d;
  if (/\.\.\.$|…$/.test(w)) t += 0.35;
  else if (/[.!?]["”]?$/.test(w)) t += 0.3;
  else if (/[,;:—]$/.test(w)) t += 0.12;
  return o;
});
// the measured rate (FILE 004: ~165 wpm after tightening) already includes the pauses: scale to it
const k = (words.length / wpm) * 60 / out[out.length - 1].end;
for (const o of out) {
  o.start = +(o.start * k).toFixed(3);
  o.end = +(o.end * k).toFixed(3);
}
const file = `src/data/narration/${id}.json`;
fs.writeFileSync(file, JSON.stringify({file: null, estimate: true, durationSec: +out[out.length - 1].end.toFixed(3), fps: 60, language: 'en', words: out}));
console.log(`${file}: ${out.length} words, ${out[out.length - 1].end.toFixed(1)} s (estimate at ${wpm} wpm)`);
