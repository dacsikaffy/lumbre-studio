/**
 * HauteSaint: PREPARE a character video from the user's narration (no ElevenLabs step for this channel).
 *
 *   npm run hs:prep -- <slug> <narration.mp3|wav> [--script guion.txt] [--speed 1] [--paragraph 0.5] [--force] [--no-scaffold]
 *
 *   1. The original is kept untouched in narration/raw/hs-<slug>.<ext>.
 *   2. Tighten (mandatory, shared rule): public/hautesaint/<slug>.mp3 (no leading silence, pauses > 0.35 s cut,
 *      speed 1.0 by default for the composed British read; --paragraph 0.5 gives paragraph breaks a little air).
 *   3. Whisper word timings (English) → src/data/narration/hs-<slug>.json.
 *      If Whisper or its model is missing and a script is given, the script's words are spread over the
 *      measured speech segments instead (approximate; QA flags it).
 *   4. Script (with *emphasis*) → guiones/hautesaint/<slug>.txt.
 *   5. Scaffold src/channels/hautesaint/videos/<slug>.tsx with a first shot plan (cuts on sentence ends,
 *      ~6 s shots) and register it: the composition is HS-<Id>. Edit the shot list, then `npm run hs:make`.
 */
import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {extname, resolve} from 'node:path';

const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : def;
};
const flag = (name) => argv.includes(`--${name}`);
const VALUED = ['--script', '--speed', '--paragraph', '--gap'];
const pos = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && VALUED.includes(argv[i - 1])));
const [slugIn, narrationIn] = pos;
if (!slugIn || !narrationIn) {
  console.error('Usage: npm run hs:prep -- <slug> <narration file> [--script file] [--speed 1] [--paragraph 0.5] [--force]');
  process.exit(1);
}
const slug = slugIn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const Id = slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const FPS = 60;
const node = (script, ...a) => {
  const r = spawnSync(process.execPath, [script, ...a], {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`${script} ${a.join(' ')} → exit ${r.status}`);
};

// 1. raw original, untouched
mkdirSync('narration/raw', {recursive: true});
const raw = `narration/raw/hs-${slug}${extname(narrationIn).toLowerCase() || '.mp3'}`;
if (resolve(narrationIn) !== resolve(raw)) copyFileSync(narrationIn, raw);
console.log(`▶ original kept: ${raw}`);

// 2. tighten
mkdirSync('public/hautesaint', {recursive: true});
const tight = `public/hautesaint/${slug}.mp3`;
node('scripts/tighten-audio.mjs', raw, tight, '--speed', String(opt('speed', '1')), '--paragraph', String(opt('paragraph', '0.5')), '--gap', String(opt('gap', '0.35')));

// 3. word timings
node('scripts/analyze-narration.mjs', tight, `hs-${slug}`, 'en');
const jsonPath = `src/data/narration/hs-${slug}.json`;
const data = JSON.parse(readFileSync(jsonPath, 'utf8'));

// 4. script
const scriptPath = opt('script');
let script = '';
if (scriptPath) {
  script = readFileSync(scriptPath, 'utf8').trim();
  mkdirSync('guiones/hautesaint', {recursive: true});
  writeFileSync(`guiones/hautesaint/${slug}.txt`, script + '\n');
} else if (existsSync(`guiones/hautesaint/${slug}.txt`)) {
  script = readFileSync(`guiones/hautesaint/${slug}.txt`, 'utf8').trim();
}

/**
 * Captions show the SCRIPT's words (brand names, British spelling, the writer's punctuation), timed by
 * Whisper: align script tokens to Whisper tokens (global alignment, fuzzy match), take matched times,
 * interpolate the rest between their matched neighbours by length. Emphasis comes from the script's *marks*.
 */
const alignScript = (scriptText, heard) => {
  const toks = scriptText.split(/\s+/).filter(Boolean).map((raw) => ({text: raw.replace(/\*/g, ''), emph: /^\*.*\*[^*]*$/.test(raw) || /^\*/.test(raw)}));
  const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/is(e|ed|es|ing)$/, 'iz$1').replace(/our$/, 'or');
  const lev = (a, b) => {
    const d = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  const sim = (a, b) => {
    const x = norm(a), y = norm(b);
    if (!x || !y) return 0;
    if (x === y) return 1;
    const r = 1 - lev(x, y) / Math.max(x.length, y.length);
    return r >= 0.6 ? r : 0;
  };
  const n = toks.length, m = heard.length, GAP = -0.45;
  const S = Array.from({length: n + 1}, () => new Float64Array(m + 1));
  const B = Array.from({length: n + 1}, () => new Int8Array(m + 1));
  for (let i = 1; i <= n; i++) (S[i][0] = i * GAP), (B[i][0] = 1);
  for (let j = 1; j <= m; j++) (S[0][j] = j * GAP), (B[0][j] = 2);
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const s = sim(toks[i - 1].text, heard[j - 1].text);
      const diag = S[i - 1][j - 1] + (s > 0 ? s : -0.6);
      const up = S[i - 1][j] + GAP, left = S[i][j - 1] + GAP;
      if (diag >= up && diag >= left) (S[i][j] = diag), (B[i][j] = s > 0 ? 0 : 3);
      else if (up >= left) (S[i][j] = up), (B[i][j] = 1);
      else (S[i][j] = left), (B[i][j] = 2);
    }
  const match = new Array(n).fill(-1);
  for (let i = n, j = m; i > 0 || j > 0; ) {
    const b = B[i][j];
    if (b === 0) (match[i - 1] = j - 1), i--, j--;
    else if (b === 3) i--, j--;
    else if (b === 1) i--;
    else j--;
  }
  const out = toks.map((t, i) => (match[i] >= 0 ? {text: t.text, start: heard[match[i]].start, end: heard[match[i]].end, emph: t.emph || undefined} : {text: t.text, start: NaN, end: NaN, emph: t.emph || undefined}));
  // unmatched runs: share the time between the neighbours, weighted by length
  for (let i = 0; i < n; ) {
    if (!Number.isNaN(out[i].start)) {
      i++;
      continue;
    }
    let k = i;
    while (k < n && Number.isNaN(out[k].start)) k++;
    const t0 = i > 0 ? out[i - 1].end : heard[0]?.start ?? 0;
    const t1 = k < n ? out[k].start : heard[m - 1]?.end ?? t0 + 0.4 * (k - i);
    const w = out.slice(i, k).map((x) => 0.6 + x.text.length);
    const W = w.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let q = i; q < k; q++) {
      const a = t0 + ((t1 - t0) * acc) / W;
      acc += w[q - i];
      const b = t0 + ((t1 - t0) * acc) / W;
      out[q].start = +a.toFixed(3);
      out[q].end = +Math.max(a + 0.06, b - 0.01).toFixed(3);
    }
    i = k;
  }
  const matched = match.filter((x) => x >= 0).length;
  return {words: out.map((w) => (w.emph ? w : {text: w.text, start: w.start, end: w.end})), matched, total: n};
};

if (data.words?.length && script) {
  const heard = data.words;
  const r = alignScript(script, heard);
  data.whisperWords = heard;
  data.words = r.words;
  writeFileSync(jsonPath, JSON.stringify(data));
  console.log(`▶ captions use the script: ${r.matched}/${r.total} words matched to Whisper, the rest timed between neighbours`);
}

if (!data.words?.length) {
  if (!script) throw new Error('No Whisper word timings and no --script to fall back on. Allow huggingface.co for the model, or pass --script.');
  // spread the script's words over the measured speech segments, weighted by length
  const toks = script.replace(/\*/g, '').split(/\s+/).filter(Boolean);
  const segs = data.speech?.length ? data.speech : [{start: 0, end: data.durationSec}];
  const total = segs.reduce((n, s) => n + (s.end - s.start), 0);
  const weight = toks.map((t) => 0.6 + t.length);
  const W = weight.reduce((a, b) => a + b, 0);
  const at = (u) => {
    // map a fraction of speaking time to a clock time across the segments
    let left = u * total;
    for (const s of segs) {
      const d = s.end - s.start;
      if (left <= d) return s.start + left;
      left -= d;
    }
    return segs[segs.length - 1].end;
  };
  let acc = 0;
  data.words = toks.map((text, i) => {
    const a = at(acc / W);
    acc += weight[i];
    const b = at(acc / W);
    return {text, start: +a.toFixed(3), end: +Math.max(a + 0.08, b - 0.02).toFixed(3)};
  });
  data.approxWords = true;
  writeFileSync(jsonPath, JSON.stringify(data));
  console.log(`⚠ Whisper unavailable: ${data.words.length} script words spread over ${segs.length} speech segments (approximate timings).`);
}

// 5. scaffold the video file and register it (skipped with --no-scaffold: directed episodes have their own composition)
if (flag('no-scaffold')) {
  console.log(`▶ --no-scaffold: narration ready at public/hautesaint/${slug}.mp3 and ${jsonPath}`);
  process.exit(0);
}
const file = `src/channels/hautesaint/videos/${slug}.tsx`;
const frames = Math.ceil(data.durationSec * FPS);
if (!existsSync(file) || flag('force')) {
  const words = data.words;
  // cut points: sentence ends, aiming at ~6 s shots (3.5–9 s), cut on the next word's start
  const ends = words.map((w, i) => ({i, t: words[i + 1]?.start, strong: /[.?!…]["”’]?$/.test(w.text)})).filter((e) => e.t != null);
  const cuts = [];
  let t = 0;
  while (data.durationSec - t > 9) {
    const c = ends.filter((e) => e.t >= t + 3.5 && e.t <= t + 9);
    const pick = (c.filter((e) => e.strong).length ? c.filter((e) => e.strong) : c).sort((a, b) => Math.abs(a.t - (t + 6)) - Math.abs(b.t - (t + 6)))[0];
    const next = pick ? pick.t : t + 6;
    // cut on (just before) the word that opens the next sentence
    cuts.push(Math.floor(next * FPS));
    t = next;
  }
  const bounds = [0, ...cuts, frames];
  const ORDER = ['corridor', 'lounge', 'boutique', 'quai'];
  const used = {};
  const shots = bounds.slice(0, -1).map((f0, k) => {
    const name = ORDER[k % ORDER.length];
    const from = (used[name] ?? 0);
    used[name] = from + 200;
    const dur = bounds[k + 1] - f0;
    const tr = k > 0 && k % 3 === 0 ? `, in: {kind: 'blinds'}` : '';
    return `    shot('${name}', {dur: ${dur}${from ? `, from: ${from}` : ''}${tr}}),`;
  });
  const esc = script.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  writeFileSync(
    file,
    `/**
 * HS-${Id}: scaffolded by \`npm run hs:prep\` (${new Date().toISOString().slice(0, 10)}).
 * Narration: public/hautesaint/${slug}.mp3 (${data.durationSec.toFixed(2)} s, ${frames} frames)${data.approxWords ? '\n * ⚠ Word timings are APPROXIMATE (no Whisper): re-run hs:prep once the model is available.' : ''}
 * First shot plan: cuts land on sentence ends. Rework the shots with the user, then \`npm run hs:make -- ${Id}\`.
 */
import narration from '../../../data/narration/hs-${slug}.json';
import {shot} from '../scenes/library';
import type {HSVideoData} from '../video';

export const VIDEO: HSVideoData = {
  id: '${Id}',
  slug: '${slug}',
  audio: 'hautesaint/${slug}.mp3',
  narration,
  script: \`${esc}\`,
  shots: [
${shots.join('\n')}
  ],
};
`,
  );
  console.log(`▶ scaffolded ${file} (${shots.length} shots)`);
} else {
  console.log(`▶ kept existing ${file} (pass --force to re-scaffold the shot plan)`);
}

const idx = 'src/channels/hautesaint/videos/index.ts';
let reg = readFileSync(idx, 'utf8');
const imp = `import {VIDEO as ${Id}} from './${slug}';`;
if (!reg.includes(imp)) {
  reg = reg.replace('// @hs-imports', `${imp}\n// @hs-imports`).replace('  // @hs-list', `  ${Id},\n  // @hs-list`);
  writeFileSync(idx, reg);
  console.log(`▶ registered HS-${Id}`);
}

console.log(`\n✔ HS-${Id}: ${data.durationSec.toFixed(2)} s · ${frames} frames · ${data.words.length} words${data.approxWords ? ' (approximate)' : ''}`);
console.log(`  next: edit ${file}, preview with \`npx remotion studio\`, then \`npm run hs:make -- ${Id}\``);
