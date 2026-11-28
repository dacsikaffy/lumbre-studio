/**
 * PDF "La persona que Dios eligió para ti" (producto de la tienda Lumbre).
 *   npm run pdf   → products/persona-elegida/out/La-persona-que-Dios-eligio-para-ti.pdf
 *
 * Contenido: products/persona-elegida/content.mjs (edita ahí y vuelve a ejecutar).
 * Diseño: HTML + CSS de impresión (A5, cómodo en el móvil y también imprimible) → Chrome sin cabeza.
 * Dos pasadas: la primera mide en qué página cae cada sección (texto del PDF) y la segunda rellena el índice.
 */
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const DIR = resolve('products/persona-elegida');
const OUT = join(DIR, 'out');
mkdirSync(OUT, {recursive: true});
const C = await import(pathToFileURL(join(DIR, 'content.mjs')).href + `?t=${Date.now()}`);

const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error('No encuentro Chrome ni Edge (define CHROME=ruta)');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const verse = (v, cls = '') => `<blockquote class="verse ${cls}"><p>“${esc(v.text)}”</p><cite>${esc(v.ref)}</cite></blockquote>`;
const lines = (n) => `<div class="lines">${'<div></div>'.repeat(n)}</div>`;

/** Vela de Lumbre (SVG). */
const candle = (size = 120) => `
<svg class="candle" width="${size}" height="${size * 1.5}" viewBox="0 0 80 120">
  <defs>
    <radialGradient id="halo" cx="50%" cy="30%" r="50%"><stop offset="0" stop-color="#FDE68A" stop-opacity=".55"/><stop offset="1" stop-color="#FDE68A" stop-opacity="0"/></radialGradient>
    <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F59E0B"/><stop offset=".6" stop-color="#FCD34D"/><stop offset="1" stop-color="#FFFBEB"/></linearGradient>
    <linearGradient id="wax" x1="0" x2="1"><stop offset="0" stop-color="#E7DCC8"/><stop offset=".5" stop-color="#FBF5E9"/><stop offset="1" stop-color="#D8CBB3"/></linearGradient>
  </defs>
  <circle cx="40" cy="34" r="34" fill="url(#halo)"/>
  <path d="M40 10 C47 22 49 30 40 42 C31 30 33 22 40 10 Z" fill="url(#flame)"/>
  <path d="M40 24 C43 30 43 34 40 39 C37 34 37 30 40 24 Z" fill="#FFFBEB" opacity=".85"/>
  <rect x="39" y="41" width="2" height="7" fill="#3F3A33"/>
  <rect x="27" y="48" width="26" height="62" rx="3" fill="url(#wax)"/>
  <path d="M27 52 q6 6 12 0 q7 8 14 0" fill="none" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.5"/>
  <rect x="20" y="108" width="40" height="6" rx="3" fill="#B7791F"/>
</svg>`;

const build = (toc) => {
  const P = (k) => (toc[k] ? `<span class="pg">${toc[k]}</span>` : '<span class="pg"></span>');
  let dayNo = 0;
  const body = [];

  // Portada
  body.push(`<section class="page cover dark">
    <div class="cover-in">
      ${candle(130)}
      <h1>${esc(C.meta.title)}</h1>
      <div class="rule"></div>
      <p class="sub">${esc(C.meta.subtitle)}</p>
    </div>
    <div class="brand">${esc(C.meta.brand)}</div>
  </section>`);

  // Créditos
  body.push(`<section class="page credits">
    <div class="credits-in">
      <p class="small">${esc(C.meta.rights)}</p>
      <p class="small">${esc(C.meta.copyright)}</p>
    </div>
  </section>`);

  // Índice
  const tocRow = (label, key, cls = '') => `<li class="${cls}"><span>${esc(label)}</span><i></i>${P(key)}</li>`;
  body.push(`<section class="page toc">
    <h2 class="title">Contenido</h2>
    <ul>
      ${tocRow(C.welcome.title, 'welcome')}
      ${tocRow(`${C.signsIntro.title}: ${C.signsIntro.heading}`, 'signs', 'major')}
      ${C.signs.map((s, i) => tocRow(`${i + 1}. ${s.title}`, `sign${i}`, 'minor')).join('')}
      ${tocRow(`${C.prayerIntro.title}: ${C.prayerIntro.heading}`, 'prayer', 'major')}
      ${C.weeks.map((w, i) => tocRow(`${w.title}: ${w.theme}`, `week${i}`, 'minor')).join('')}
      ${tocRow(C.closing.title, 'closing', 'major')}
    </ul>
  </section>`);

  // Bienvenida
  body.push(`<section class="page prose" data-mark="welcome">
    <p class="kicker">Bienvenida</p>
    <h2 class="title">${esc(C.welcome.title)}</h2>
    ${C.welcome.paragraphs.map((p, i) => `<p class="${i === 0 ? 'dropcap' : ''}">${esc(p)}</p>`).join('')}
    <div class="box soft"><h4>Cómo usar esta guía</h4><ol>${C.welcome.howTo.map((h) => `<li>${esc(h)}</li>`).join('')}</ol></div>
    <p class="sign">${esc(C.welcome.signature)}</p>
  </section>`);

  // Parte 1
  body.push(`<section class="page opener dark" data-mark="signs">
    <p class="kicker light">${esc(C.signsIntro.title)}</p>
    <h2>${esc(C.signsIntro.heading)}</h2>
    <div class="rule"></div>
    <p class="open-text">${esc(C.signsIntro.text)}</p>
  </section>`);
  C.signs.forEach((s, i) => {
    body.push(`<section class="page sign-page" data-mark="sign${i}">
      <div class="sign-head"><span class="num">${i + 1}</span><div><p class="kicker">Señal ${i + 1}</p><h3>${esc(s.title)}</h3></div></div>
      <p class="lead">${esc(s.lead)}</p>
      ${s.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      <div class="box looks"><h4>Cómo se ve</h4><ul>${s.looks.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>
      <div class="box alert"><h4>Señal de alerta</h4><p>${esc(s.alert)}</p></div>
      <div class="sign-p2"><p class="p2-head">Señal ${i + 1} · ${esc(s.title)}</p>${verse(s.verse)}
      <div class="mirror"><h4>Para ti</h4><p>${esc(s.mirror)}</p></div>
      <div class="ask"><p class="q">${esc(s.question)}</p>${lines(9)}</div></div>
    </section>`);
  });
  body.push(`<section class="page prose closing-signs">
    <h2 class="title">${esc(C.signsClose.title)}</h2>
    ${C.signsClose.text.map((p) => `<p>${esc(p)}</p>`).join('')}
    <div class="center">${candle(70)}</div>
  </section>`);

  // Parte 2
  body.push(`<section class="page opener dark" data-mark="prayer">
    <p class="kicker light">${esc(C.prayerIntro.title)}</p>
    <h2>${esc(C.prayerIntro.heading)}</h2>
    <div class="rule"></div>
    <p class="open-text">${esc(C.prayerIntro.text)}</p>
  </section>`);
  C.weeks.forEach((w, wi) => {
    body.push(`<section class="page week-open" data-mark="week${wi}">
      <p class="kicker">${esc(w.title)}</p>
      <h2>${esc(w.theme)}</h2>
      <div class="rule gold"></div>
      <ul class="days-list">${w.days.map((d, k) => `<li><b>Día ${dayNo + k + 1}</b> ${esc(d.title)}</li>`).join('')}</ul>
    </section>`);
    w.days.forEach((d) => {
      dayNo++;
      body.push(`<section class="page day">
        <div class="day-head"><span class="day-num">Día ${dayNo}</span><span class="day-week">${esc(w.title)} · ${esc(w.theme)}</span></div>
        <h3>${esc(d.title)}</h3>
        ${verse(d.verse, 'big')}
        <div class="prayer"><h4>Oración</h4><p>${esc(d.prayer)}</p></div>
        <div class="box step"><h4>Paso de hoy</h4><p>${esc(d.step)}</p></div>
        <div class="notes"><h4>Mis notas</h4>${lines(7)}</div>
        <div class="check">☐ Hoy oré por mi futura pareja</div>
      </section>`);
    });
    const qs = C.journalPrompts[wi] ?? C.journalPrompts[0];
    body.push(`<section class="page journal">
      <p class="kicker">${esc(w.title)}</p>
      <h2 class="title">Para escribir</h2>
      ${qs.map((q) => `<div class="jq"><p class="q">${esc(q)}</p>${lines(4)}</div>`).join('')}
    </section>`);
  });

  // Cierre
  body.push(`<section class="page prose" data-mark="closing">
    <p class="kicker">Para terminar</p>
    <h2 class="title">${esc(C.closing.title)}</h2>
    ${C.closing.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
    ${C.closing.whatsappUrl ? `<a class="community" href="${esc(C.closing.whatsappUrl)}">` : `<div class="community">`}<div class="dot"></div><div><b>${esc(C.closing.community)}</b><span>${esc(C.closing.whatsappUrl ? "Toca aquí para unirte" : C.closing.communityNote)}</span></div>${C.closing.whatsappUrl ? "</a>" : "</div>"}
  </section>`);
  body.push(`<section class="page cover dark back">
    <div class="cover-in">${candle(90)}${verse(C.closing.blessing, 'light')}</div>
    <div class="brand">${esc(C.meta.brand)}</div>
  </section>`);

  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(C.meta.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Lora:ital,wght@0,400;0,600;1,400&family=Montserrat:wght@500;700&display=block" rel="stylesheet">
<style>${readFileSync(join(DIR, 'style.css'), 'utf8')}</style></head><body>${body.join('\n')}</body></html>`;
};

const render = (html, pdf) => {
  const file = join(OUT, 'guia.html');
  writeFileSync(file, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--run-all-compositor-stages-before-draw', '--virtual-time-budget=20000', `--print-to-pdf=${pdf}`, pathToFileURL(file).href], {stdio: 'ignore'});
};

/** Página de cada marca: busca en el texto del PDF (pypdf) el primer texto de cada sección. */
const findPages = (pdf, marks) => {
  const py = `
import sys, json, unicodedata
from pypdf import PdfReader
def n(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
r = PdfReader(sys.argv[1]); texts = [n(p.extract_text() or '') for p in r.pages]
marks = json.loads(sys.argv[2]); out = {}
for k, needle in marks.items():
    nd = n(needle)
    for i, t in enumerate(texts):
        if i > 2 and nd in t: out[k] = i + 1; break
print(json.dumps(out))`;
  return JSON.parse(execFileSync('python', ['-c', py, pdf, JSON.stringify(marks)], {encoding: 'utf8'}));
};

const marks = {
  welcome: C.welcome.paragraphs[1].slice(0, 40),
  signs: C.signsIntro.text.slice(0, 40),
  prayer: C.prayerIntro.text.slice(0, 40),
  closing: C.closing.paragraphs[0].slice(0, 40),
  ...Object.fromEntries(C.signs.map((s, i) => [`sign${i}`, s.lead.slice(0, 40)])),
  ...Object.fromEntries(C.weeks.map((w, i) => [`week${i}`, `Día ${C.weeks.slice(0, i).reduce((n, x) => n + x.days.length, 0) + 1} ${w.days[0].title}`])),
};

const final = join(OUT, 'La-persona-que-Dios-eligio-para-ti.pdf');
const pass1 = join(OUT, '_pass1.pdf');
render(build({}), pass1);
const toc = findPages(pass1, marks);
const missing = Object.keys(marks).filter((k) => !toc[k]);
if (missing.length) console.log(`• índice: no encontré ${missing.join(', ')}`);
render(build(toc), final);
const pages = execFileSync('python', ['-c', 'import sys; from pypdf import PdfReader; print(len(PdfReader(sys.argv[1]).pages))', final], {encoding: 'utf8'}).trim();
console.log(`✔ ${final} (${pages} páginas)`);
