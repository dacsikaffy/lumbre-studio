/**
 * ESTUDIO DE MINIATURAS (capa de empaque): qué tienen las miniaturas que ganan en el nicho.
 *
 *   node scripts/thumbs.mjs fetch     → descarga la miniatura pública (i.ytimg.com, hqdefault) de cada vídeo analizado,
 *                                       mide brillo / saturación / calidez / contraste y arma hojas numeradas por grupo
 *   node scripts/thumbs.mjs analyze   → cruza las medidas + las etiquetas a ojo (thumbs/codes.json) con ALTO/BAJO
 *
 * Grupos: los de packaging.mjs (rendimiento descontando tamaño de canal, Shorts con Shorts y largos con largos):
 * ALTO = 25 % mejor, BAJO = 50 % peor de cada formato.
 */
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {ffmpegPath} from './lib/ffmpeg.mjs';

const [mode = 'analyze'] = process.argv.slice(2);
const root = resolve('study/packaging');
const day = readdirSync(root).filter((d) => existsSync(join(root, d, 'scored.json'))).sort().pop();
const DIR = join(root, day);
const T = join(DIR, 'thumbs');
mkdirSync(T, {recursive: true});
const FF = ffmpegPath();
const scored = JSON.parse(readFileSync(join(DIR, 'scored.json'), 'utf8'));

// grupos por formato
const groups = {};
for (const isShort of [true, false]) {
  const G = scored.filter((r) => r.short === isShort).sort((a, b) => b.perf - a.perf);
  G.forEach((r, i) => (groups[r.id] = i < Math.round(G.length * 0.25) ? 'ALTO' : i >= Math.round(G.length * 0.5) ? 'BAJO' : 'MEDIO'));
}

const stats = (jpg, isShort) => {
  // en Shorts la miniatura hqdefault trae bandas negras: se mide solo la franja central
  const vf = isShort ? 'crop=iw*0.42:ih*0.92,signalstats,metadata=print' : 'crop=iw:ih*0.76,signalstats,metadata=print';
  const r = spawnSync(FF, ['-hide_banner', '-i', jpg, '-vf', vf, '-f', 'null', '-'], {encoding: 'utf8'});
  const g = (k) => +(r.stderr.match(new RegExp(`lavfi\\.signalstats\\.${k}=([\\d.]+)`))?.[1] ?? NaN);
  return {bright: g('YAVG'), sat: g('SATAVG'), warm: +(g('VAVG') - g('UAVG')).toFixed(1), contrast: g('YHIGH') - g('YLOW')};
};

if (mode === 'fetch') {
  let n = 0;
  for (const r of scored) {
    const f = join(T, `${r.id}.jpg`);
    if (!existsSync(f)) {
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(r.id)) continue;
      const res = await fetch(`https://i.ytimg.com/vi/${r.id}/hqdefault.jpg`);
      if (!res.ok || !(res.headers.get('content-type') ?? '').startsWith('image/')) continue;
      writeFileSync(f, Buffer.from(await res.arrayBuffer()));
      n++;
      await new Promise((ok) => setTimeout(ok, 60));
    }
  }
  const meta = scored.filter((r) => existsSync(join(T, `${r.id}.jpg`))).map((r) => ({...r, group: groups[r.id], ...stats(join(T, `${r.id}.jpg`), r.short)}));
  writeFileSync(join(T, 'meta.json'), JSON.stringify(meta, null, 1));
  // hojas numeradas: ALTO/BAJO × Short/largo, 20 por hoja (5×4), número en la esquina
  const font = 'C\\:/Windows/Fonts/arialbd.ttf';
  const sheets = [];
  for (const g of ['ALTO', 'BAJO']) {
    for (const isShort of [true, false]) {
      const L = meta.filter((m) => m.group === g && m.short === isShort);
      for (let s = 0; s < L.length; s += 20) {
        const page = L.slice(s, s + 20);
        const inputs = page.flatMap((m) => ['-i', join(T, `${m.id}.jpg`)]);
        const cw = isShort ? 200 : 320;
        const chh = isShort ? 356 : 180;
        const filt = page.map((m, i) => {
          const crop = isShort ? 'crop=ih*9/16:ih,' : 'crop=iw:ih*0.75,';
          return `[${i}:v]${crop}scale=${cw}:${chh},drawbox=x=0:y=0:w=52:h=34:color=black@0.75:t=fill,drawtext=fontfile='${font}':text='${meta.indexOf(m)}':x=6:y=6:fontsize=24:fontcolor=white[t${i}]`;
        });
        const cols = 5;
        const layout = page.map((_, i) => `${(i % cols) * cw}_${Math.floor(i / cols) * chh}`).join('|');
        const name = `sheet-${g}-${isShort ? 'short' : 'largo'}-${s / 20 + 1}.jpg`;
        const tiles = page.map((_, i) => `[t${i}]`).join('');
        const args = ['-v', 'error', '-y', ...inputs, '-filter_complex', `${filt.join(';')};${tiles}xstack=inputs=${page.length}:layout=${layout}:fill=black`, '-frames:v', '1', join(T, name)];
        if (page.length === 1) args.splice(args.indexOf('-filter_complex'), 2, '-vf', filt[0].replace('[0:v]', '').replace('[t0]', ''));
        spawnSync(FF, args, {encoding: 'utf8'});
        sheets.push(name);
      }
    }
  }
  console.log(`✔ ${n} miniaturas nuevas · ${meta.length} medidas · hojas: ${sheets.join(', ')}`);
  process.exit(0);
}

/* ── analyze ── */
const meta = JSON.parse(readFileSync(join(T, 'meta.json'), 'utf8'));
const codes = existsSync(join(T, 'codes.json')) ? JSON.parse(readFileSync(join(T, 'codes.json'), 'utf8')) : {};
// etiqueta "exclude" = fuera del mercado (p. ej. vídeos en portugués): no cuentan en ninguna comparación
const excluded = (m) => (codes[String(meta.indexOf(m))] ?? []).includes('exclude');
const H = meta.filter((m) => m.group === 'ALTO' && !excluded(m));
const L = meta.filter((m) => m.group === 'BAJO' && !excluded(m));
const avg = (G, k) => {
  const v = G.map((m) => m[k]).filter((x) => Number.isFinite(x));
  return v.reduce((a, b) => a + b, 0) / v.length;
};
let md = `# Miniaturas: ALTO vs BAJO (${day})\n\n${meta.length} miniaturas (ALTO ${H.length}, BAJO ${L.length}; Shorts y largos comparados dentro de su formato).\n\n`;
md += `## Medidas de imagen (media)\n\n| medida | ALTO | BAJO |\n|---|---|---|\n`;
for (const [k, n] of [['bright', 'brillo (0–255)'], ['sat', 'saturación'], ['warm', 'calidez (+cálido)'], ['contrast', 'contraste (rango de luz)']]) md += `| ${n} | ${avg(H, k).toFixed(1)} | ${avg(L, k).toFixed(1)} |\n`;
// etiquetas a ojo: codes.json = { "<índice>": ["persona", "jesus", ...] }
const tags = new Set(Object.values(codes).flat().filter((t) => t !== 'exclude'));
if (tags.size) {
  const has = (m, t) => (codes[String(meta.indexOf(m))] ?? []).includes(t);
  const coded = (G) => G.filter((m) => codes[String(meta.indexOf(m))]);
  const HC = coded(H);
  const LC = coded(L);
  md += `\n## Elementos (etiquetados a ojo: ${HC.length} ALTO, ${LC.length} BAJO)\n\n| elemento | ALTO | BAJO | lift |\n|---|---|---|---|\n`;
  const rowsT = [...tags].map((t) => {
    const h = HC.filter((m) => has(m, t)).length / (HC.length || 1);
    const l = LC.filter((m) => has(m, t)).length / (LC.length || 1);
    return {t, h, l, lift: l > 0 ? h / l : h > 0 ? 9.9 : 1};
  });
  rowsT.sort((a, b) => b.lift - a.lift);
  for (const r of rowsT) md += `| ${r.t} | ${Math.round(r.h * 100)}% | ${Math.round(r.l * 100)}% | **${r.lift.toFixed(2)}** |\n`;
}
writeFileSync(join(T, 'thumbs.md'), md);
console.log(`✔ ${join(T, 'thumbs.md')}`);
