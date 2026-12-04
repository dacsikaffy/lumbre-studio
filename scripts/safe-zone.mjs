// Safe-zone QA (Dec 2026): does any on-screen text sit under the YouTube / TikTok / Reels buttons and text on a phone?
//
//   node scripts/safe-zone.mjs <CompId> [--step 0.5] [--platform all|youtube|tiktok|reels] [--from s] [--to s] [--scale 0.4]
//
// The composition must be wrapped with `withSafeProbe` (src/qa/SafeProbe.tsx): with `safeProbe: true` in its input
// props it logs every visible DOM text box on each rendered frame. This renders one frame every `step` seconds, checks
// each box against the masks in src/data/safe-zones.json and reports, as time ranges:
//   ✗ COVERED   text under an app's buttons, top bar or title row
//   ✗ CUT OFF   text running past the frame edge
//   ✗ CLASH     a caption on top of graphic text
//   · EDGE      text within 32 px of the left/right edge (rounded corners, some crops)
// Writes out/safe/<CompId>/report.txt and sheet.jpg (flagged frames with the masks in red, offending text in yellow).
// Exit code 1 when anything is COVERED, CUT OFF or CLASHes. Text drawn inside the 3D canvas isn't measured.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : d;
};
if (!id) {
  console.error('usage: node scripts/safe-zone.mjs <CompId> [--step 0.5] [--platform all|youtube|tiktok|reels] [--from s] [--to s] [--scale 0.4]');
  process.exit(2);
}
const step = Number(opt('step', '0.5'));
const scale = Number(opt('scale', '0.4'));
const zones = JSON.parse(fs.readFileSync(path.resolve('src/data/safe-zones.json'), 'utf8'));
const which = opt('platform', 'all');
const platforms = which === 'all' ? Object.keys(zones.platforms) : which.split(',');
const outDir = path.resolve('out/safe', id);
const frameDir = path.join(outDir, 'frames');
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(frameDir, {recursive: true});

const browserExecutable = process.env.REMOTION_BROWSER
  ? path.resolve(process.env.REMOTION_BROWSER)
  : process.platform === 'linux' && fs.existsSync('/opt/pw-browsers') && fs.existsSync('scripts/cloud-chrome.sh')
    ? path.resolve('scripts/cloud-chrome.sh')
    : undefined;
const chromiumOptions = {gl: process.platform === 'win32' ? 'angle' : 'swangle'};
const concurrency = Number(process.env.RENDER_CONCURRENCY ?? Math.max(1, Math.min(os.cpus().length, Math.floor(os.totalmem() / 3.5e9))));
const inputProps = {safeProbe: true};

console.log('bundling…');
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable, chromiumOptions});
const {fps, width: W, height: H, durationInFrames} = composition;
const f0 = Math.round(Number(opt('from', '0')) * fps);
const f1 = Math.min(durationInFrames - 1, Math.round(Number(opt('to', String(durationInFrames / fps))) * fps));
const frames = [];
for (let f = f0; f <= f1; f += Math.max(1, Math.round(step * fps))) frames.push(f);

const probes = new Map();
const t0 = Date.now();
await renderFrames({
  serveUrl,
  composition,
  inputProps,
  frames,
  outputDir: null,
  imageFormat: 'jpeg',
  jpegQuality: 80,
  scale,
  concurrency,
  browserExecutable,
  chromiumOptions,
  // 3D sets with scanned textures and the film look take a while on the first frame of each tab
  timeoutInMilliseconds: 120000,
  onStart: () => console.log(`rendering ${frames.length} frames (every ${step} s, ${concurrency} tabs)…`),
  onFrameUpdate: (n) => {
    if (n % 20 === 0) console.log(`  ${n}/${frames.length}`);
  },
  onFrameBuffer: (buf, f) => fs.writeFileSync(path.join(frameDir, `${f}.jpg`), buf),
  onBrowserLog: (log) => {
    if (!log.text.startsWith('SAFEPROBE ')) return;
    const p = JSON.parse(log.text.slice(10));
    probes.set(p.f, p);
  },
});
console.log(`rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (!probes.size) {
  console.error(`✗ no probe output: wrap ${id}'s component with withSafeProbe (src/qa/SafeProbe.tsx).`);
  process.exit(2);
}

/* ───────── checks ───────── */
const area = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
const issues = []; // {f, kind, text, where, b}
for (const f of frames) {
  const p = probes.get(f);
  if (!p) continue;
  for (const it of p.items) {
    const b = it.b;
    const A = area(b) || 1;
    if (b[0] < -2 || b[1] < -2 || b[2] > W + 2 || b[3] > H + 2) issues.push({f, kind: 'CUT OFF', text: it.t, where: 'frame edge', b, cap: it.cap});
    else if (b[0] < zones.edge || b[2] > W - zones.edge) issues.push({f, kind: 'EDGE', text: it.t, where: b[0] < zones.edge ? 'left edge' : 'right edge', b, cap: it.cap});
    const hit = new Map();
    for (const pl of platforms)
      for (const z of zones.platforms[pl]) {
        if (area(inter(b, z.r)) / A >= 0.12) {
          const key = z.k;
          if (!(hit.get(key) ?? []).includes(pl)) hit.set(key, [...(hit.get(key) ?? []), pl]);
        }
      }
    for (const [zone, pls] of hit) issues.push({f, kind: 'COVERED', text: it.t, where: `${zone} (${pls.join(', ')})`, b, cap: it.cap});
  }
  const caps = p.items.filter((i) => i.cap);
  for (const c of caps)
    for (const o of p.items.filter((i) => !i.cap)) {
      const ov = area(inter(c.b, o.b));
      if (ov / Math.max(1, Math.min(area(c.b), area(o.b))) >= 0.15) issues.push({f, kind: 'CLASH', text: c.t, where: `over "${o.t}"`, b: c.b, cap: true, other: o.b});
    }
}

// group consecutive samples of the same issue into time ranges
const stepF = Math.max(1, Math.round(step * fps));
const groups = new Map();
for (const i of issues) {
  const key = `${i.kind}|${i.cap ? 'caption' : 'graphic'}|${i.where}|${i.cap ? '' : i.text}`;
  const g = groups.get(key) ?? {kind: i.kind, cap: i.cap, where: i.where, texts: new Set(), ranges: [], frames: []};
  g.texts.add(i.text);
  g.frames.push(i.f);
  const last = g.ranges[g.ranges.length - 1];
  if (last && i.f - last[1] <= stepF) last[1] = i.f;
  else g.ranges.push([i.f, i.f]);
  groups.set(key, g);
}
const order = {'CUT OFF': 0, COVERED: 1, CLASH: 2, EDGE: 3};
const sorted = [...groups.values()].sort((a, b) => order[a.kind] - order[b.kind] || a.ranges[0][0] - b.ranges[0][0]);
const fmt = (f) => (f / fps).toFixed(1);
const lines = [`Safe-zone check: ${id} (${platforms.join(' + ')}), ${frames.length} frames every ${step} s`, ''];
for (const g of sorted) {
  const mark = g.kind === 'EDGE' ? '·' : '✗';
  const what = g.cap ? `caption "${[...g.texts].slice(0, 3).join('" / "')}"${g.texts.size > 3 ? ` +${g.texts.size - 3}` : ''}` : `"${[...g.texts][0]}"`;
  lines.push(`${mark} ${g.kind.padEnd(7)} ${g.ranges.map(([a, b]) => (a === b ? `${fmt(a)}s` : `${fmt(a)}–${fmt(b)}s`)).join(', ')}  ${what} → ${g.where}`);
}
const bad = sorted.filter((g) => g.kind !== 'EDGE');
const badFrames = new Set(issues.filter((i) => i.kind !== 'EDGE').map((i) => i.f));
lines.push('', bad.length ? `✗ ${bad.length} problems on ${badFrames.size} of ${frames.length} sampled frames (${((100 * badFrames.size) / frames.length).toFixed(0)} %)` : '✓ no text under the platform UI');
const report = lines.join('\n');
console.log('\n' + report);
fs.writeFileSync(path.join(outDir, 'report.txt'), report + '\n');
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify({id, step, platforms, issues}, null, 1));

/* ───────── sheet: flagged frames with the masks drawn on ───────── */
const flagged = [...badFrames].sort((a, b) => a - b);
const pick = [];
const want = Math.min(12, flagged.length);
for (let i = 0; i < want; i++) pick.push(flagged[Math.floor((i * flagged.length) / want)]);
if (pick.length) {
  const s = scale;
  const box = (b, color, t) => `drawbox=x=${Math.round(b[0] * s)}:y=${Math.round(b[1] * s)}:w=${Math.max(2, Math.round((b[2] - b[0]) * s))}:h=${Math.max(2, Math.round((b[3] - b[1]) * s))}:color=${color}:t=${t}`;
  const masks = platforms.flatMap((pl) => zones.platforms[pl].map((z) => box(z.r, 'red@0.09', 'fill')));
  const files = [];
  for (const f of pick) {
    const src = path.join(frameDir, `${f}.jpg`);
    const dst = path.join(outDir, `flag-${f}.jpg`);
    const hits = issues.filter((i) => i.f === f && i.kind !== 'EDGE').flatMap((i) => [box(i.b, 'yellow', 4), ...(i.other ? [box(i.other, 'orange', 3)] : [])]);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', [...masks, ...hits].join(','), dst]);
    files.push(dst);
  }
  const cols = Math.min(4, files.length);
  const w = Math.round(W * s * 0.5);
  const h = Math.round(H * s * 0.5);
  const sheet = path.join(outDir, 'sheet.jpg');
  const inputs = files.flatMap((f) => ['-i', f]);
  const filt = files.map((_, i) => `[${i}:v]scale=${w}:${h}[v${i}]`).join(';');
  const layout = files.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|');
  if (files.length > 1) execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${filt};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black`, sheet]);
  else fs.copyFileSync(files[0], sheet);
  console.log(`sheet: ${sheet} (${pick.map(fmt).join(', ')} s)`);
}
process.exit(bad.length ? 1 : 0);
