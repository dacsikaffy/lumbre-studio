#!/usr/bin/env node
/**
 * Sound-repetition audit for videos that use src/channels/undiamas/long/sound.ts.
 *   node scripts/sfx-audit.mjs src/channels/undiamas/long/automationCues.ts
 * The module must export `CUES` (resolved cues) and may export `ALLOW` (per-file exceptions).
 * Prints every file with its tier, number of uses, smallest gap and times; exits 1 on a violation
 * (a signature sound used twice, an accent > 3× or < 20 s apart, a glue file > 9× or < 4 s apart).
 */
import {build} from 'esbuild';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/sfx-audit.mjs <cues.ts>');
  process.exit(2);
}
const dir = mkdtempSync(join(tmpdir(), 'sfx-audit-'));
const out = join(dir, 'cues.mjs');
await build({entryPoints: [resolve(file)], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error'});
const mod = await import(pathToFileURL(out).href);
rmSync(dir, {recursive: true, force: true});
const {auditCues} = mod;
if (!mod.CUES || !auditCues) {
  console.error('module must export CUES and re-export auditCues');
  process.exit(2);
}
const {rows, problems} = auditCues(mod.CUES, mod.ALLOW ?? {});
const fmt = (n) => (Number.isFinite(n) ? n.toFixed(1).padStart(6) : '     –');
console.log(`${mod.CUES.length} cues · ${rows.length} different files\n`);
console.log('tier       uses  min gap  file / times');
for (const r of rows) {
  console.log(`${(r.ok ? '' : '✕ ') + r.tier}`.padEnd(10), String(r.uses).padStart(4), fmt(r.minGap), ` ${r.src.replace(/^.*\//, '')}  [${r.times.map((t) => t.toFixed(1)).join(', ')}]${r.why ? `  ← ${r.why}` : ''}`);
}
const tiers = ['signature', 'accent', 'glue'].map((t) => `${t}: ${rows.filter((r) => r.tier === t).length} files / ${rows.filter((r) => r.tier === t).reduce((s, r) => s + r.uses, 0)} hits`);
console.log(`\n${tiers.join(' · ')}`);
// density: hits per 10 s window (so no stretch turns into a sound-effect carpet)
const end = Math.max(...mod.CUES.map((c) => c.at)) + 1;
const dens = [];
for (let a = 0; a < end; a += 10) dens.push(mod.CUES.filter((c) => c.at >= a && c.at < a + 10).length);
console.log(`hits per 10 s: ${dens.join(' ')}  (max ${Math.max(...dens)})`);
if (problems.length) {
  console.log(`\n✕ ${problems.length} problem(s)`);
  process.exit(1);
}
console.log('\n✓ no repeated signature sounds, accents spaced, glue rotated');
