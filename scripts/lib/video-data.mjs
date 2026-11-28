/** Lee el guion calculado (ScriptData) de un video del registro src/data/videos/index.ts, sin Remotion. */
import {mkdirSync, rmSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';

export const loadVideoScript = async (id) => {
  const tmp = resolve('out/_data', `${id}-${Date.now()}`);
  mkdirSync(tmp, {recursive: true});
  try {
    const out = join(tmp, 'data.mjs');
    await build({entryPoints: ['src/data/videos/index.ts'], bundle: true, platform: 'node', format: 'esm', outfile: out, loader: {'.json': 'json'}, external: ['remotion', 'react', '@remotion/*'], logLevel: 'silent'});
    const mod = await import(pathToFileURL(out).href);
    const v = (mod.VIDEOS ?? []).find((x) => x.id === id);
    if (!v) throw new Error(`No existe ${id} en src/data/videos/index.ts`);
    return v.script;
  } finally {
    rmSync(tmp, {recursive: true, force: true});
  }
};
