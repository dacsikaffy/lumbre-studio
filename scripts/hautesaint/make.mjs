/**
 * HauteSaint: MAKE a character video end to end.
 *
 *   npm run hs:make -- <Id|slug> [--draft] [--deliver] [--skip-render]
 *
 *   render HS-<Id> → master (−14 LUFS / −1 dBTP, shared scripts/master.mjs) → QA (scripts/hautesaint/qa.mjs)
 *   Output: out/hautesaint/<slug>.mp4 — one file for every platform (no per-platform overlays on this channel).
 *   --draft        half-resolution preview, no master (fast, for review)
 *   --deliver      also copy the master to deliveries/<date>-hautesaint-<slug>/<slug>.mp4 (commit it with git add -f)
 *   --skip-render  re-master and re-check an existing render
 * In cloud sessions the pre-installed Chromium is used through scripts/cloud-chrome.sh automatically.
 */
import {spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, statSync} from 'node:fs';
import {resolve} from 'node:path';

const args = process.argv.slice(2);
const flag = (f) => args.includes(`--${f}`);
const raw = args.find((a) => !a.startsWith('--'));
if (!raw) {
  console.error('Usage: npm run hs:make -- <Id|slug> [--draft] [--deliver] [--skip-render]');
  process.exit(1);
}
const slug = raw.includes('-') || raw === raw.toLowerCase() ? raw.toLowerCase() : raw.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const Id = slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const comp = `HS-${Id}`;
const CLI = resolve('node_modules/@remotion/cli/remotion-cli.js');
const cloud = process.platform === 'linux' && existsSync('/opt/pw-browsers') && existsSync('scripts/cloud-chrome.sh');
const browser = cloud ? ['--browser-executable=scripts/cloud-chrome.sh'] : [];
const run = (cmd, argv) => {
  const r = spawnSync(cmd, argv, {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`${[cmd, ...argv].join(' ')} → exit ${r.status}`);
};
const t0 = Date.now();
const mins = () => `${((Date.now() - t0) / 60000).toFixed(1)} min`;

mkdirSync('out/hautesaint', {recursive: true});
if (flag('draft')) {
  const out = `out/hautesaint/${slug}.draft.mp4`;
  run(process.execPath, [CLI, 'render', 'src/index.ts', comp, out, '--scale=0.5', '--jpeg-quality=80', ...browser]);
  console.log(`\n✔ draft ${out} (${mins()})`);
  process.exit(0);
}

const render = `out/hautesaint/${slug}.render.mp4`;
const master = `out/hautesaint/${slug}.mp4`;
if (!flag('skip-render') || !existsSync(render)) {
  console.log(`▶ render ${comp}`);
  run(process.execPath, [CLI, 'render', 'src/index.ts', comp, render, '--codec=h264', '--crf=18', '--audio-bitrate=320k', ...browser]);
}
console.log(`▶ master −14 LUFS / −1 dBTP`);
run(process.execPath, ['scripts/master.mjs', render, master]);
console.log(`▶ QA`);
const qa = spawnSync(process.execPath, ['scripts/hautesaint/qa.mjs', slug, master], {stdio: 'inherit'});

if (flag('deliver')) {
  const day = new Date().toISOString().slice(0, 10);
  const dir = `deliveries/${day}-hautesaint-${slug}`;
  mkdirSync(dir, {recursive: true});
  copyFileSync(master, `${dir}/${slug}.mp4`);
  console.log(`▶ delivered ${dir}/${slug}.mp4 (${(statSync(master).size / 1e6).toFixed(1)} MB) — commit with git add -f, never on main`);
}
console.log(`\n${qa.status === 0 ? '✔' : '✖'} ${master} (${mins()})${qa.status === 0 ? '' : ' — QA found problems (see above)'}`);
process.exit(qa.status ?? 1);
