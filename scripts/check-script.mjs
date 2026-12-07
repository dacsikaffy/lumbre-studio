/**
 * REVISIÓN DE RETENCIÓN DEL GUION: úsalo ANTES de generar la locución en ElevenLabs (cambiar texto es gratis).
 *
 *   npm run check-script -- guiones/mi-video.txt                 → duración estimada (2.9 palabras/s tensado)
 *   npm run check-script -- guiones/mi-video.txt --audio public/mi-video.mp3   → duración real
 *
 * Revisa lo que más pesa en TikTok:
 *   1. Duración: 25–35 s ideal en TikTok (FB / Shorts aguantan hasta ~60 s).
 *   2. Gancho: la primera frase corta (≤ 14 palabras ≈ 5 s) y con algo de curiosidad (número, "jamás", "si…", pregunta).
 *   3. Re-gancho: antes del ÚLTIMO punto, una frase que prometa que es el mejor ("la que más duele…").
 *   4. Párrafos largos (> 12 s sin cambiar de idea = bajón a mitad de video).
 *   5. Cierre: una pregunta que se conteste en una palabra (comentarios) y/o "envíaselo a…" (compartidos).
 *   6. Relevo (0:04): del gancho al primer punto en ≤ 5 s, idealmente con un bucle abierto ("y la última…").
 *   7. Cierre corto: ≤ 11 palabras (≈ 3.5 s) y una declaración ("escribe Confío"), no "1, 2 o 3".
 *      Con palabra clave de la tienda ("comenta FE y te envío la guía…") se permiten 14.
 *      En FB (nov-2026) los reels perdían 15–20 % en 0:04–0:05 y otra caída fuerte al entrar el cierre.
 *   9. ARCO (dic. 2026, docs/STORY_ARC.md): marca con ^ al inicio de una frase cada PICO (giro, revelación, "esa
 *      soy yo") y con ^^ EL GIRO que paga el gancho. Revisa: primer pico ≤ 3.5 s, ningún tramo > 9 s sin pico,
 *      cada punto termina con un puente al siguiente, el giro responde al gancho, y se termina ≤ 8 s tras el
 *      último pico. Sin marcas, adivina los picos (y te pide marcarlos).
 *      `--tts` imprime el texto limpio (sin ^ ni #secciones) para pegarlo en ElevenLabs.
 * No bloquea nada: solo avisa. `npm run new-video` lo ejecuta solo.
 */
import {readFileSync} from 'node:fs';
import {durationSec} from './lib/ffmpeg.mjs';

const argv = process.argv.slice(2);
// --story: guion de historia como las referencias 3D (dic. 2026): gancho = el momento más raro en acción, sin lista.
const STORY = argv.includes('--story');
const file = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1] === '--audio'));
const audioIdx = argv.indexOf('--audio');
const audio = audioIdx >= 0 ? argv[audioIdx + 1] : null;
if (!file) {
  console.error('Uso: npm run check-script -- <guion.txt> [--audio public/<id>.mp3]');
  process.exit(1);
}

const WPS = 2.9; // palabras/s de una locución tensada (video 3: 133 palabras en 45.3 s)
const source = readFileSync(file, 'utf8').replace(/\r/g, '');
if (argv.includes('--tts')) {
  // texto para ElevenLabs: sin marcas de pico ni etiquetas de sección
  console.log(source.replace(/(^|\s)\^{1,2}(?=\S)/g, '$1').replace(/#[A-Za-z0-9_-]+\s*/g, '').replace(/[[\]|]/g, '').replace(/[ \t]+\n/g, '\n').trim());
  process.exit(0);
}
// marcas del arco: "^frase" = pico, "^^frase" = el giro. Se guardan aparte y se quitan del texto.
const marked = source
  .replace(/#[A-Za-z0-9_-]+/g, ' ')
  .replace(/[[\]|]/g, ' ')
  .split(/\n\s*\n/)
  .map((p) => p.replace(/\s+/g, ' ').trim())
  .filter(Boolean);
const raw = source.replace(/(^|\s)\^{1,2}(?=\S)/g, '$1')
  .replace(/#[A-Za-z0-9_-]+/g, ' ')
  .replace(/[[\]|]/g, ' ');
const paragraphs = raw
  .split(/\n\s*\n/)
  .map((p) => p.replace(/\s+/g, ' ').trim())
  .filter(Boolean);
const words = (t) => t.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w));
const sentences = (t) => t.match(/[^.?!…]+[.?!…]*["»”)]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
const nWords = words(paragraphs.join(' ')).length;
const real = audio ? durationSec(audio) : null;
const secs = real ?? nWords / WPS;
const est = (n) => n / WPS;

const out = [];
const ok = (title, msg) => out.push(`  ✔ ${title}: ${msg}`);
const warn = (title, msg, fix) => out.push(`  ⚠ ${title}: ${msg}${fix ? `\n      → ${fix}` : ''}`);

// 1. Duración
const label = real ? `${secs.toFixed(1)} s (real)` : `≈ ${secs.toFixed(0)} s (${nWords} palabras)`;
// --tiktok-long: corte largo para TikTok (nov-2026: allí solo despegaron los videos de más de 1 min).
if (argv.includes('--tiktok-long')) {
  if (secs >= 60 && secs <= 80) ok('Duración', `${label}, corte largo de TikTok (60–80 s)`);
  else warn('Duración', `${label}; el corte largo de TikTok debe durar 60–80 s`, secs < 60 ? `añade ~${Math.ceil((60 - secs) * WPS)} palabras (un punto más o una frase de "por qué" en cada punto)` : 'recorta hasta ~80 s');
} else if (secs <= 35) ok('Duración', `${label}, en el rango de Facebook / Shorts (25–35 s)`);
else {
  const cut = Math.ceil((secs - 35) * WPS);
  warn('Duración', `${label}; para Facebook / Shorts lo ideal es 25–35 s (para el corte largo de TikTok usa --tiktok-long)`, `quita ~${cut} palabras: frases de explicación repetidas, o deja 2 puntos en vez de 3`);
}

// 2. Gancho
const first = sentences(paragraphs[0] ?? '')[0] ?? '';
// El bucle abierto colgado del gancho (", y la última casi nadie la nota") no cuenta como gancho: es el relevo.
const TEASE = /,\s*(y|pero)\s+(la|el)\s+([uú]ltim|tercer|cuart|segund|quint)[ao]\b.*$/i;
const hookCore = first.replace(TEASE, '');
const fw = words(hookCore).length;
const curious = /\d|\b(un[oa]?|dos|tres|cuatro|cinco|seis|siete)\b|jam[aá]s|nunca|nadie|nada|\bsi\b|por qu[eé]|\?|señal|error|secreto|verdad|mentir/i.test(first);
// historia: la curiosidad es una paradoja o un giro ("…y no era verdad", "…pero", "sin…") o una acción rara
const paradox = /\.\.\.|…|\by no\b|\bpero\b|\bsin\b|\bnunca\b|\bjam[aá]s\b|en vez de|aunque/i.test(first);
if (STORY) {
  if (fw <= 12 && paradox) ok('Gancho (historia)', `"${hookCore}" (${fw} palabras ≈ ${est(fw).toFixed(1)} s): el momento más raro, con giro`);
  else warn('Gancho (historia)', `"${first}" (${fw} palabras ≈ ${est(fw).toFixed(1)} s)${fw > 12 ? ', largo' : ''}${paradox ? '' : ', sin giro'}`, 'primera frase ≤ 12 palabras: el momento más extraño de la historia, en acción y con un giro ("Le dijo que lo había perdido todo… y no era verdad")');
} else if (fw <= 14 && curious) ok('Gancho', `"${hookCore}" (${fw} palabras ≈ ${est(fw).toFixed(1)} s)`);
else
  warn(
    'Gancho',
    `"${first}" (${fw} palabras ≈ ${est(fw).toFixed(1)} s)${fw > 14 ? ', largo' : ''}${curious ? '' : ', sin elemento de curiosidad'}`,
    'primera frase ≤ 14 palabras con un número, "jamás/nunca" o una pregunta; en pantalla va como título grande desde el frame 0',
  );

// 3. Re-gancho antes del último punto
const POINT = /^(y\s+)?(primero|segundo|tercero|cuarto|quinto|uno|dos|tres|cuatro|cinco|\d+[.:)])\b/i;
const pointIdx = paragraphs.map((p, i) => (POINT.test(p) ? i : -1)).filter((i) => i >= 0);
const REHOOK_LINE = /(segund|tercer|cuart|quint|[uú]ltim)[ao]/i;
const firstPointIdx = paragraphs.findIndex((p) => POINT.test(p));
const rehookPara = paragraphs.find((p, i) => i > firstPointIdx && firstPointIdx >= 0 && REHOOK_LINE.test(p) && /(la|el|lo) (m[aá]s|que m[aá]s)|peor|presta atenci[oó]n|casi nadie|nadie te (la |lo )?dice|peligros|duele|importante/i.test(p) && !POINT.test(p));
if (STORY) ok('Re-gancho', 'historia (no aplica)');
else if (rehookPara) ok('Re-gancho', `"${rehookPara}"`);
else if (pointIdx.length >= 2) {
  const li = pointIdx[pointIdx.length - 1];
  const prevSentences = sentences(paragraphs[li - 1] ?? '');
  const zone = [prevSentences[prevSentences.length - 1] ?? '', ...sentences(paragraphs[li]).slice(0, 1)].join(' ');
  const REHOOK = /(la|el|lo) (m[aá]s|que m[aá]s)|[uú]ltim[ao]|(la|el) peor|presta atenci[oó]n|no te vayas|qu[eé]date|esta es la|la clave|m[aá]s importante|duele m[aá]s|casi nadie/i;
  if (REHOOK.test(zone)) ok('Re-gancho', `antes del último punto: "${zone.trim()}"`);
  else {
    const n = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta'][pointIdx.length] ?? 'última';
    warn('Re-gancho', `el último punto ("${sentences(paragraphs[li])[0]}") llega sin promesa; aquí se va la gente a mitad de video`, `empieza el punto con algo como "Y la ${n} es la que más duele: …" (en pantalla sale el sello con \`rehook: 'La que más importa'\`)`);
  }
} else ok('Re-gancho', 'no es una lista (no aplica)');

// 4. Párrafos largos
const long = paragraphs.map((p) => ({p, s: est(words(p).length)})).filter((x) => x.s > 12);
if (!long.length) ok('Ritmo', `${paragraphs.length} párrafos, ninguno de más de 12 s`);
else for (const x of long) warn('Ritmo', `párrafo de ≈ ${x.s.toFixed(0)} s: "${x.p.slice(0, 60)}…"`, 'pártelo en dos ideas o recórtalo (cada cambio de idea = cambio de escena)');

// 6. Relevo del gancho (0:04): el primer punto debe llegar rápido y, mejor, con un bucle abierto.
if (STORY) {
  // la historia arranca con la segunda frase: el gancho no debe pasar de ~4 s
  if (est(fw) > 4.2) warn('Arranque (historia)', `el gancho dura ≈ ${est(fw).toFixed(1)} s antes de que empiece la historia`, 'acórtalo: la segunda frase ya debe ser acción o contexto');
  else ok('Arranque (historia)', `la historia empieza a los ≈ ${est(fw).toFixed(1)} s`);
} else if (pointIdx.length) {
  const before = paragraphs.slice(0, pointIdx[0]).join(' ');
  const bw = words(before).length;
  const tease = /(la|el) (m[aá]s|que m[aá]s|[uú]ltim[ao])|[uú]ltim[ao]|tercer[ao]|nadie|casi nadie|no te vayas|qu[eé]date|hasta el final|sorprend/i.test(before);
  // con bucle abierto se aceptan ~6 s (gancho ≤ 14 palabras + ≤ 5 de promesa)
  if (bw / WPS > (tease ? 5.5 : 5)) warn('Relevo (0:04)', `el primer punto llega a los ≈ ${est(bw).toFixed(1)} s (${bw} palabras antes)`, 'del gancho al "Uno:" en ≤ 5 s: quita la frase de explicación entre el gancho y el primer punto');
  else if (!tease) warn('Relevo (0:04)', `el gancho pasa al primer punto sin bucle abierto (≈ ${est(bw).toFixed(1)} s)`, 'cuélgale ≤ 6 palabras al gancho: "…estas 3 cosas, y la última casi nadie la nota." (en pantalla: la fila de monedas)');
  else ok('Relevo (0:04)', `primer punto a los ≈ ${est(bw).toFixed(1)} s, con bucle abierto`);
}

// 5. Cierre
const last = paragraphs[paragraphs.length - 1] ?? '';
const asks = /\?|coment|escrib|dime|cu[eé]ntame|responde/i.test(last);
const shares = /env[ií]a|comparte|m[aá]ndale|etiqueta/i.test(last);
if (asks) ok('Comentarios', `el cierre pide respuesta: "${last.slice(0, 70)}"`);
else
  warn(
    'Comentarios',
    'el cierre no hace ninguna pregunta',
    'una declaración de fe en una palabra: "Si lo recibes, escribe Confío." (y `comment.text` = "Confío")',
  );
if (shares) ok('Compartidos', 'pide enviarlo a alguien');
// 8. TikTok "no apto para Para ti" (nov-2026): dos videos perdieron el FYF en su pico. Causas probables:
//    imágenes cercanas a autolesión ("un vaso roto que te corta", "lloras toda la noche") y abuso descrito
//    con detalle ("juega con tu mente", "te hace rogar"). Mismo mensaje, en positivo.
{
  const all = paragraphs.join(' ');
  const RISK = [
    [/\b(te |me |se )?cort(a|as|an|ar|e|ó)\b|sangr|herida que|cuchill|vidrio roto|vaso roto/i, 'autolesión (cortar, sangre, vidrio roto)'],
    [/no quiero vivir|quitarme la vida|morir|muert[ea] por dentro|suicid/i, 'autolesión / muerte'],
    [/juega con tu mente|manipul|maltrat|abus|golpe(a|ó)|te grita|control(a|ar) tu|te hace rogar/i, 'abuso o control descrito con detalle'],
    [/llor(as|é|o) toda la noche|depresi|ansiedad severa|ataque de pánico/i, 'salud mental en tono crudo'],
  ];
  const hits = RISK.filter(([re]) => re.test(all)).map(([, label]) => label);
  if (hits.length)
    warn('TikTok (Para ti)', `palabras que pueden quitar el video del "Para ti" en su pico: ${hits.join('; ')}`, 'di lo mismo en positivo ("te da paz" en vez de "juega con tu mente"; nada de cortes ni sangre); y marca el video como "Contenido generado por IA" al subirlo');
  else ok('TikTok (Para ti)', 'sin palabras de riesgo (recuerda la etiqueta "Contenido generado por IA")');
}
// 7. Cierre corto y con declaración (no "1, 2 o 3": en FB "Confío" dio ~2.5x más comentarios).
{
  const lw = words(last).length;
  // CTA de palabra clave ("comenta FE y te envío la guía"): dispara el DM automático con la tienda.
  const kw = last.match(/[Cc]oment[ae]\s+[«"“]?([A-ZÁÉÍÓÚÑ]{2,}|[\p{Lu}][\p{L}]+)/u);
  const max = kw ? 14 : 11;
  if (kw) ok('Palabra clave', `"${kw[1]}" → pon \`comment: {text: '${kw[1]}', at: 'comenta'}\` y el mismo disparador en ManyChat (docs/MONETIZATION.md)`);
  if (lw <= max) ok('Cierre corto', `${lw} palabras ≈ ${est(lw).toFixed(1)} s`);
  else warn('Cierre corto', `el cierre dura ≈ ${est(lw).toFixed(1)} s (${lw} palabras); la gente se va en cuanto nota que "ya terminó"`, 'máx. ~11 palabras: "Si lo recibes, escribe Confío, y envíaselo a esa amiga, porque…" (sin repaso de los puntos)');
  if (/\b(uno|1)\b[^.?!]*\b(dos|2)\b/i.test(last)) warn('Declaración', 'el cierre pide "1, 2 o 3"', 'pide una declaración de una palabra ("escribe Confío", "Dios primero", "No me conformo")');
}
// Loop: el final debe ser SOLO el conector ("…a esa amiga, porque…") para que al volver al frame 0 el
// gancho complete la frase. Si el final repite el principio del gancho, al hacer loop se oye dos veces.
{
  const norm = (t) => words(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\d\s]/gu, ' '));
  const hookW = norm(first);
  const m = last.match(/^.*\b(porque|y|pero|pues|ya que)\b([^.?!]*?)(\.\.\.|…)?\s*$/is); // el ÚLTIMO conector
  const tail = m ? norm(m[2]) : [];
  const repeats = tail.length >= 2 && tail.slice(0, 3).join(' ') === hookW.slice(0, Math.min(3, tail.length)).join(' ');
  if (repeats)
    warn('Loop', `el final repite el principio del gancho ("…${m[1]} ${tail.join(' ')}…"): al volver al inicio la frase se oye dos veces`, `termina SOLO en el conector: "…y envíaselo a esa amiga, ${m[1]}…" → el gancho completa la frase`);
  else if (m && !tail.length) ok('Loop', `termina en "${m[1]}…" y el gancho completa la frase`);
  // Gancho en pregunta: "…a quien hoy se está preguntando…" → el loop arranca con la pregunta ("¿Por qué Dios…?").
  else if (/\?/.test(first) && /pregunt\w*\s*(\.\.\.|…)\s*$/i.test(last)) ok('Loop', 'termina en "…preguntando…" y la pregunta del gancho completa la frase');
  else warn('Loop', 'el final no empalma con el gancho', 'termina en un conector abierto: "…y envíaselo a esa amiga, porque…"');
}

// 9. ARCO MODERNO: picos frecuentes, el más alto primero, puentes entre puntos, giro que paga el gancho.
{
  const scale = real ? real / (nWords / WPS) : 1; // con --audio, tiempos reales aproximados
  const sents = [];
  let wc = 0;
  marked.forEach((p, pi) => {
    for (const s0 of sentences(p)) {
      const m = s0.match(/^(\^{1,2})\s*/);
      const text = s0.replace(/^\^{1,2}\s*/, '');
      sents.push({pi, text, at: (wc / WPS) * scale, peak: m ? m[1].length : 0});
      wc += words(text).length;
    }
  });
  const total = secs;
  const explicit = sents.some((x) => x.peak);
  const TURN = /\bpero\b|\bsino\b|\bno es\b|en realidad|\?|…|\.\.\./i;
  if (!explicit) {
    // sin marcas: el gancho, cada "Uno/Dos…", y las frases con giro
    sents.forEach((x, i) => {
      if (i === 0 || (!STORY && POINT.test(x.text)) || (TURN.test(x.text) && words(x.text).length <= 14)) x.peak = 1;
    });
  }
  // golpes que el video ya da solo: el número de cada punto (pop + sonido) y el re-gancho (subida + impacto)
  const REH = /^(y\s+)?(la|el)\s+(segund|tercer|cuart|quint|[uú]ltim)[ao]\b.*(m[aá]s|peor|nadie|duele|importa)/i;
  if (explicit)
    sents.forEach((x) => {
      if (!x.peak && ((!STORY && POINT.test(x.text)) || REH.test(x.text))) x.beat = true;
    });
  const peaks = sents.filter((x) => x.peak || x.beat);
  const fmt = (x) => `${x.at.toFixed(1)} s "${x.text.length > 46 ? x.text.slice(0, 44) + '…' : x.text}"`;
  // mini-gráfica: ▲ pico, ★ giro, · cada segundo
  const W = Math.min(70, Math.max(20, Math.round(total)));
  const bar = Array.from({length: W}, () => '·');
  for (const x of peaks) bar[Math.min(W - 1, Math.round((x.at / total) * (W - 1)))] = x.peak === 2 ? '★' : x.peak ? '▲' : '△';
  const nb = peaks.filter((x) => x.beat).length;
  out.push(`  ${explicit ? '◆' : '◇'} Arco${explicit ? '' : ' (picos adivinados: márcalos con ^ / ^^)'}: ${peaks.length - nb} picos${nb ? ` + ${nb} golpes (△ = número del punto / re-gancho)` : ''}\n      0 s ${bar.join('')} ${total.toFixed(0)} s`);
  // a) el primer pico, arriba de todo y pronto
  if (peaks.length && peaks[0].at <= 3.5 && !peaks[0].beat) ok('Arco · primer pico', fmt(peaks[0]));
  else warn('Arco · primer pico', peaks.length ? `llega a los ${peaks[0].at.toFixed(1)} s` : 'no hay picos', 'el gancho ES el pico más alto: la frase que más pica, en los primeros 3 s (marca el gancho con ^)');
  // b) ningún valle largo
  const gaps = [];
  for (let i = 1; i < peaks.length; i++) if (peaks[i].at - peaks[i - 1].at > 9) gaps.push([peaks[i - 1], peaks[i]]);
  if (peaks.length > 1 && total - peaks[peaks.length - 1].at > 8) gaps.push([peaks[peaks.length - 1], {at: total, text: '(final)'}]);
  if (!gaps.length) ok('Arco · ritmo', `un pico cada ≤ 9 s (${(total / Math.max(1, peaks.length)).toFixed(1)} s de media)`);
  else
    for (const [a, b] of gaps)
      warn('Arco · valle largo', `${(b.at - a.at).toFixed(1)} s sin pico (${a.at.toFixed(1)}–${b.at.toFixed(1)} s, tras "${a.text.slice(0, 40)}")`, b.text === '(final)' ? 'termina ≤ 8 s después del último pico: una frase de esperanza y el cierre, nada más' : 'mete un giro, una revelación o una frase "esa soy yo" en medio (y márcala con ^)');
  // c) puentes: cada punto (menos el último) termina abriendo el siguiente
  const pts = paragraphs.map((p, i) => (POINT.test(p) ? i : -1)).filter((i) => i >= 0);
  const BRIDGE = /\b(y|pero)\s+(la|el|lo)\s+(dos|tres|cuatro|cinco|segund|tercer|cuart|quint|siguiente|que viene|pr[oó]xim)|\bpero\b|\by (la|el|lo) (siguiente|que viene|pr[oó]xim)|\bpeor\b|\bm[aá]s\b|todav[ií]a|\?|…|\.\.\.|\bespera\b|\bfalta\b/i;
  const noBridge = [];
  for (let k = 0; k + 1 < pts.length; k++) {
    const endPara = paragraphs[pts[k + 1] - 1];
    const lastS = sentences(endPara).slice(-1)[0] ?? '';
    const nextOpen = sentences(paragraphs[pts[k + 1]])[0] ?? '';
    if (!BRIDGE.test(lastS) && !/\bpero\b|peor|m[aá]s|todav[ií]a/i.test(nextOpen.split(/[:,]/)[0])) noBridge.push(k + 1);
  }
  if (pts.length < 2) ok('Arco · puentes', 'no es una lista (no aplica)');
  else if (!noBridge.length) ok('Arco · puentes', 'cada punto abre el siguiente');
  else warn('Arco · puentes', `el punto ${noBridge.join(', ')} se cierra sin abrir el siguiente (ahí se va gente)`, 'última frase del punto con un puente corto: "…pero la dos duele más." / "Y todavía falta lo peor:"');
  // d) el giro paga el gancho
  const twist = sents.find((x) => x.peak === 2);
  const stems = (t) => words(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')).map((w) => w.replace(/[^a-zñ]/g, '')).filter((w) => w.length >= 5).map((w) => w.slice(0, 5));
  const hookStems = new Set(stems(sents[0]?.text ?? ''));
  if (!twist) warn('Arco · giro', explicit ? 'no hay giro marcado (^^)' : 'sin marcas', 'marca con ^^ la frase que da la vuelta al gancho (la respuesta inesperada), entre el 60 % y el 85 % del video');
  else {
    const pays = stems(twist.text).some((w) => hookStems.has(w));
    const pos = twist.at / total;
    if (!pays) warn('Arco · giro', `"${twist.text}" no retoma ninguna palabra del gancho`, 'el giro debe RESPONDER al gancho con sus mismas palabras ("volver" → "sí quiere que vuelvas… pero a Él")');
    else if (pos < 0.55 || pos > 0.9) warn('Arco · giro', `llega al ${(pos * 100).toFixed(0)} % del video`, 'ponlo entre el 60 % y el 85 % (después del re-gancho, antes del cierre)');
    else ok('Arco · giro', `${fmt(twist)} (${(pos * 100).toFixed(0)} %), responde al gancho`);
  }
}

console.log(`\nRetención del guion: ${file}`);
console.log(out.join('\n'));
const warns = out.filter((l) => l.includes('⚠')).length;
console.log(warns ? `\n  ${warns} aviso(s). Mejor arreglarlos en el texto antes de generar la locución.\n` : '\n  Todo en orden.\n');
