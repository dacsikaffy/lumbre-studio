/**
 * NUEVO VIDEO en un paso: locución + guion → borrador registrado y listo para Studio.
 *
 *   npm run new-video -- <Id> <locución.mp3> <guion.txt> [plantilla=listicle] [idioma=es] [--gap 0.35] [--paragraph 0.5] [--speed 1.05 (por defecto; 1 = natural)]
 *   npm run new-video -- WhyWait public/narration3.mp3 guiones/why-wait.txt listicle
 *
 * Hace:
 *   1. Guarda la locución original en narration/raw/<id>, la TENSA (silencios muertos → 0.35 s, ver CLAUDE.md)
 *      a public/<id>.mp3 y analiza ESA versión con Whisper (tiempos de palabra reales). --no-tighten la deja igual.
 *   2. Divide el guion en secciones (párrafos y frases), marca "Primero/Segundo…" como puntos de la
 *      lista (monedas), elige una palabra clave por sección e inserta cortes de subtítulo en las comas.
 *   3. Escribe src/data/videos/<id>.ts con defineVideo() y escenas de borrador.
 *   4. Lo registra en src/data/videos/index.ts → aparece en Studio (carpeta Videos) con su miniatura.
 * Después: cambiar palabras clave, mundos y escenas en el archivo generado (ver docs/NEW_VIDEO.md).
 */
import {execFileSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, extname, relative, resolve} from 'node:path';

const argv = process.argv.slice(2);
const flagVal = (n) => (argv.includes(`--${n}`) ? argv[argv.indexOf(`--${n}`) + 1] : undefined);
const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && !['--no-tighten'].includes(argv[i - 1])));
const [id, narrationArg, scriptArg, template = 'listicle', lang = 'es'] = positional;
const noTighten = argv.includes('--no-tighten');
if (!id || !narrationArg || !scriptArg || !/^[A-Z][A-Za-z0-9]*$/.test(id)) {
  console.error('Uso: npm run new-video -- <Id en PascalCase> <locución.mp3> <guion.txt> [listicle|story|contrast|verse] [idioma]');
  process.exit(1);
}
if (!['listicle', 'story', 'contrast', 'verse'].includes(template)) throw new Error(`Plantilla desconocida: ${template}`);

const kebab = id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const camel = id[0].toLowerCase() + id.slice(1);
const outFile = resolve('src/data/videos', `${camel}.ts`);
if (existsSync(outFile)) throw new Error(`Ya existe ${relative('.', outFile)} (bórralo o usa otro Id)`);

// 1) Locución: original intacto en narration/raw/ → tensada en public/ → análisis
const rawAudio = resolve('narration/raw', `${kebab}${extname(narrationArg)}`);
mkdirSync(dirname(rawAudio), {recursive: true});
if (resolve(narrationArg) !== rawAudio) copyFileSync(resolve(narrationArg), rawAudio);
const narr = resolve('public', `${kebab}.mp3`);
if (noTighten) {
  copyFileSync(rawAudio, narr);
  console.log('• Sin tensar (--no-tighten)');
} else {
  // Velocidad por defecto 1.05 en videos nuevos (ritmo de retención, nov-2026); `--speed 1` la deja natural.
  const pass = ['gap', 'paragraph', 'speed'].flatMap((n) => (flagVal(n) ? [`--${n}`, flagVal(n)] : n === 'speed' ? ['--speed', '1.05'] : []));
  execFileSync('node', ['scripts/tighten-audio.mjs', rawAudio, narr, ...pass], {stdio: 'inherit'});
}
const pub = resolve('public');
const narrationRel = `${kebab}.mp3`; // public/<id>.mp3
const analysisFile = resolve('src/data/narration', `${kebab}.json`);
// Siempre se analiza la versión final (si se vuelve a tensar, los tiempos cambian).
console.log('• Analizando la locución (Whisper)…');
execFileSync('node', ['scripts/analyze-narration.mjs', narr, kebab, lang], {stdio: 'inherit'});
const analysis = JSON.parse(readFileSync(analysisFile, 'utf8'));
// Retención del guion (duración, gancho, re-gancho, cierre): solo avisa.
execFileSync('node', ['scripts/check-script.mjs', scriptArg, '--audio', narr], {stdio: 'inherit'});

// 2) Guion → secciones
const raw = readFileSync(scriptArg, 'utf8').replace(/\r/g, '').trim();
// el título (y todo lo que no sea el corte en secciones) va sin las marcas ^ del arco
const unmark = (t) => t.replace(/(^|\s)\^{1,2}(?=\S)/g, '$1');
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const STOP = new Set('aunque porque cuando mientras despues antes entonces tambien siempre nunca ahora solo todo toda todos todas nada algo alguien ellos ellas nosotros vosotros usted ustedes tienes tiene tenemos tenia estas estan estamos puedes puede pueden quiere quieres sobre entre hasta desde hacia contra donde quien quienes cual cuales esto esta este estos esas esos aquel otra otro otros otras mismo misma cada tanto tanta muchos mucho menos demasiado realmente esa ese aqui alli eso sino pero tus mis sus nuestra nuestro'.split(' '));
const POINT = /^(primero|segundo|tercero|cuarto|quinto|sexto|septimo|octavo|noveno|decimo|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|numero|\d+)$/;
const CTA = /^(envia|enviaselo|enviaselo|comparte|compartelo|siguenos|sigueme|guarda|guardalo|comenta|etiqueta|mandaselo)/;

// Palabra clave: primero las palabras "de peso" del canal (raíces), luego la más larga con contenido.
const STRONG = 'romp rescat traici promes perd dolor duel llor herid mied temor amor ama corazon fe gracia esperanz sana sanar cura salv libr cadena puerta cerr abr luz oscur tormenta fuerz forz paz alegr gozo bendic orac ora clam grit silenci solo sola soled rechaz espacio vaci llen mejor nuevo nueva prepar promet confi fiel verdad mentir menti engan mascar trai alej solt suelt aferr roto rota quebr escuch ve vio mira proteg cuid guard sost levant cae cay caid perdon culpa vergu pecad muert vida resucit milagr tiempo espera esper prueba pacien orgull humild sabid propos destin camin rumbo'.split(' ');
const weight = (f) => (STRONG.some((r) => f.startsWith(r)) ? 100 : 0) + f.length;
const paragraphs = raw.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
const sentences = (p) => p.match(/[^.!?…:]+(?:\.\.\.|[.!?…:]+)?["»”]?\s*/g)?.map((x) => x.trim()).filter(Boolean) ?? [p];

const chunks = []; // {text, point?:label, kind}
let pointNo = 0;
paragraphs.forEach((p, pi) => {
  const lead = p.split(/\s+/).map(fold).filter(Boolean);
  const firstWord = lead[0] ?? '';
  // "Y tercero:", "Ahora, cuarto:" → se salta la conjunción.
  const pointWord = ['y', 'e', 'ahora', 'pero', 'el', 'la', 'por', 'ultimo', 'y_'].includes(firstWord) ? lead.slice(1, 3).find((w) => POINT.test(w)) : POINT.test(firstWord) ? firstWord : null;
  const isPoint = Boolean(pointWord) || /^\d+[.)]/.test(p);
  const isCta = pi === paragraphs.length - 1 && CTA.test(firstWord);
  // Frases agrupadas en trozos de ≥ 9 palabras (≈ 4–7 s de escena).
  // Marcas del arco (docs/STORY_ARC.md): "^frase" = pico, "^^frase" = el giro. El golpe cae en su palabra más fuerte.
  const groups = [];
  const marks = []; // por grupo: {level, word}
  for (const s0 of sentences(p)) {
    const m = s0.match(/^\^{1,2}/);
    const s = s0.replace(/^\^{1,2}\s*/, '');
    const pk = m ? {level: m[0].length, word: s.split(/\s+/).map(fold).filter((f) => f.length >= 4 && !STOP.has(f) && !POINT.test(f)).sort((a, b) => weight(b) - weight(a))[0]} : null;
    const last = groups[groups.length - 1];
    if (last && last.split(/\s+/).length < 7) {
      groups[groups.length - 1] = `${last} ${s}`;
      if (pk && (!marks[groups.length - 1] || pk.level > marks[groups.length - 1].level)) marks[groups.length - 1] = pk;
    } else {
      groups.push(s);
      marks.push(pk);
    }
  }
  if (groups.length > 1 && groups[groups.length - 1].split(/\s+/).length < 6) {
    const pk = marks.pop();
    groups[groups.length - 2] += ` ${groups.pop()}`;
    if (pk && (!marks[groups.length - 1] || pk.level > marks[groups.length - 1].level)) marks[groups.length - 1] = pk;
  }
  if (isPoint) pointNo++;
  groups.forEach((g, gi) => {
    const kind = pi === 0 && gi === 0 ? 'hook' : isCta ? 'cta' : isPoint ? 'point' : 'body';
    chunks.push({text: g, kind, pointNo: isPoint ? pointNo : 0, first: gi === 0, peak: kind === 'hook' ? null : marks[gi]});
  });
});

const markKeywords = (text) => {
  const words = text.split(/\s+/);
  const scored = words
    .map((w, i) => ({i, f: fold(w)}))
    .filter(({f}) => f.length >= 4 && !STOP.has(f) && !POINT.test(f))
    .sort((a, b) => weight(b.f) - weight(a.f) || b.i - a.i);
  const n = words.length > 18 ? 2 : 1;
  const pick = new Set(scored.slice(0, n).map((s) => s.i));
  return words
    .map((w, i) => {
      if (!pick.has(i)) return w;
      const m = w.match(/^([¿¡"«“]*)(.*?)([.,;:!?…"»”]*)$/);
      return `${m[1]}[${m[2]}]${m[3]}`;
    })
    .join(' ');
};
// Cortes de subtítulo: tras comas, dos puntos, punto y coma y finales de frase.
// Sin cortes tras cláusulas de 1–2 palabras ("Primero:" va con lo que sigue).
const addBreaks = (text) => {
  let out = '';
  let clause = 0;
  for (const w of text.split(/\s+/)) {
    out += (out ? ' ' : '') + w;
    clause++;
    if (/[,;:.!?…]["»”]?$/.test(w) && clause >= 3) {
      out += ' |';
      clause = 0;
    }
  }
  return out.replace(/\s*\|$/, '');
};

const ids = [];
const sections = chunks.map((c) => {
  const base = c.kind === 'hook' ? 'hook' : c.kind === 'cta' ? 'cta' : c.kind === 'point' ? `p${c.pointNo}` : 's';
  let sid = base === 's' ? 's1' : base;
  let k = 1;
  while (ids.includes(sid)) sid = base === 's' ? `s${++k}` : `${base}${'bcdefgh'[k++ - 1]}`;
  ids.push(sid);
  const label = c.kind === 'point' && c.first ? 'TODO etiqueta del punto' : undefined;
  return {sid, label, text: addBreaks(markKeywords(c.text)), kw: (c.text.match(/\[([^\]]+)\]/) ?? [])[1], peak: c.peak};
});
sections.forEach((s) => (s.kw = (s.text.match(/\[([^\]]+)\]/) ?? [])[1]));

// 3) Archivo del video
const TEXT = sections.map((s) => `#${s.sid} ${s.text} |`).join('\n');
const cast = template === 'story' ? 'robe' : 'modern';
const secLines = sections
  .map((s) => {
    const parts = [`id: '${s.sid}'`];
    if (s.label) parts.push(`point: '${s.label}'`);
    if (s.peak?.word) parts.push(`peak: '${s.peak.word}'`, ...(s.peak.level === 2 ? ['twist: true'] : []));
    // El cierre NO cambia de escena ni quita el HUD: sigue el mundo del último punto (`continue`).
    // Un repaso o un corte a otro mundo en el cierre = la gente se va (FB, nov-2026).
    // El HUD se queda hasta el loop (sin `outro`).
    if (/^cta/.test(s.sid)) parts.push('continue: true');
    return `    {${parts.join(', ')}}, // ${s.kw ? `clave: "${s.kw}" → ctx.kw('${fold(s.kw)}')` : 'sin palabra clave'}`;
  })
  .join('\n');
const title = unmark(paragraphs[0]).split(/(?<=[?.!])\s/)[0].replace(/"/g, '');
// Título del gancho / miniatura: la palabra clave del gancho va en la caja azul.
const hookKw = sections[0]?.kw;
const hookTitle = hookKw && title.includes(hookKw) ? title.replace(hookKw, `[${hookKw}]`) : title;

const file = `/**
 * ${id} — "${title}"
 * Locución: public/${narrationRel} (${analysis.durationSec.toFixed(2)} s). Generado por npm run new-video (plantilla '${template}').
 *
 * BORRADOR. Para terminarlo (docs/NEW_VIDEO.md):
 *   · Revisa las [palabras clave] y los cortes | del guion.
 *   · Pon la etiqueta de cada punto (moneda del HUD).
 *   · Da a cada sección un mundo (env), un versículo y una escena:
 *       metaphor: {name: 'doorOpens', at: 'rescate'}     (29 metáforas: src/metaphors/presets*.ts)
 *       narrative: {name: 'miracle', at: 'sanó'}         (journey, confrontation, miracle, revelation)
 *       scene: ({kw}) => ({actors: [...], items: [...], effects: [...]})   (escena propia; kw = tiempo local)
 *   · Ajusta thumbnailAt / thumbnailTitle: ese título también sale GRANDE desde el frame 0 (gancho) hasta
 *     el final de la primera frase. \`hook: false\` lo quita.
 *   · \`rehook\`: sello en el último punto (+ subida, impacto y punch). Cambia el texto o pon \`true\` (sin sello).
 */
import analysis from '../narration/${kebab}.json';
import type {NarrationAnalysis} from '../../engine/narration';
import {defineVideo} from '../../templates/defineVideo';

export const ${camel} = defineVideo({
  id: '${id}',
  title: ${JSON.stringify(title)},
  template: '${template}',
  analysis: analysis as unknown as NarrationAnalysis,
  narration: '${narrationRel}',
  cast: '${cast}',
  thumbnailTitle: ${JSON.stringify(hookTitle)},
${pointNo >= 2 ? "  rehook: 'La que más importa',\n" : ''}  text: \`
${TEXT}
\`,
  sections: [
${secLines}
  ],
});
`;
writeFileSync(outFile, file);
console.log(`✔ ${relative('.', outFile)} (${sections.length} secciones, ${pointNo} puntos)`);

// 4) Registro
const idx = resolve('src/data/videos/index.ts');
let reg = readFileSync(idx, 'utf8');
if (!reg.includes(`'${id}'`)) {
  reg = reg
    .replace('// @new-video:import', `import {${camel}} from './${camel}';\n// @new-video:import`)
    .replace(
      '  // @new-video:entry',
      `  {id: ${camel}.id, script: ${camel}.script, durationInFrames: ${camel}.durationInFrames, thumbnailAt: ${camel}.thumbnailAt, thumbnailTitle: ${camel}.thumbnailTitle},\n  // @new-video:entry`,
    );
  writeFileSync(idx, reg);
  console.log(`✔ Registrado en ${relative('.', idx)}`);
}
console.log(`\nSiguiente:\n  npm run dev                       (Studio → Videos → ${id})\n  npm run make -- ${id}             (render + master + QA + miniatura)\n`);
