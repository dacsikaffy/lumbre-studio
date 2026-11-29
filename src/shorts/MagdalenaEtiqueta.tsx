/**
 * Short vertical (1080×1920, 60 fps) que adelanta el largo "La Gran Mentira Sobre María Magdalena".
 * Guion: guiones/short-magdalena-etiqueta.txt · Locución tensada: public/magdalena-etiqueta.mp3
 *
 * Reutiliza las pinturas del largo (public/longform/magdalena, mujeres/magdalena.png) y sus piezas, en vertical:
 *   gancho cinético + "PROSTITUTA" tachado → sello 591 → 3 tarjetas que se funden en una → re-gancho
 *   → Lucas 7 → Lucas 8 → la etiqueta se cae / "María." → CTA "Él me llamó" (sigue la escena hasta el loop).
 * Todo se ancla a palabras de la locución: si se vuelve a analizar (Whisper en el PC), se re-sincroniza solo.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {INTRO, buildPrayerTimeline} from '../prayer/PrayerVideo';
import type {NarrationAnalysis} from '../engine/narration';
import analysisJson from '../data/narration/magdalena-etiqueta.json';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['600'], subsets: ['latin'], ital: ['1']} as never);
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['700', '800', '900'], subsets: ['latin']});
const {fontFamily: ANTON} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});

export const ME_FPS = 60;
const W = 1080;
const H = 1920;
const GOLD = '#ffd23f';
const RED = '#e01b22';
const CAP_Y = 1240; // centro del bloque de subtítulos (layout 'center')

/** Una línea = un bloque de subtítulo. Debe decir lo mismo que guiones/short-magdalena-etiqueta.txt. */
const LINES = `La Biblia nunca dijo
que María Magdalena fuera prostituta.
Y casi nadie sabe de dónde salió.
En el año quinientos noventa y uno,
un sermón en Roma
unió a tres mujeres distintas en UNA sola.
La pecadora sin nombre de Lucas siete.
María, la hermana de Marta.
Y María Magdalena.
Y el detalle que casi nadie nota...
En Lucas, esa historia
termina en el capítulo siete,
y Magdalena aparece justo después.
Una al LADO de la otra.
Pero Jesús nunca la llamó
por esa etiqueta.
La llamó por su NOMBRE.
Escribe Él me llamó
y envíaselo a quien lo necesita,
porque...`;

type P = [number, number];
type Word = {text: string; at: number; end: number};
type Line = {text: string; start: number; end: number; words: Word[]};

const ip = (t: number, i: [number, number], o: [number, number] = [0, 1]) => interpolate(t, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const easeIO = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');

/** Números dichos en letra → cifra en pantalla ("quinientos noventa y uno" → 591, "siete" tras Lucas/capítulo → 7). */
const displayWords = (ws: Word[]): Word[] => {
  const out: Word[] = [];
  for (let i = 0; i < ws.length; i++) {
    const f = ws.slice(i, i + 4).map((w) => fold(w.text)).join(' ');
    if (f === 'quinientos noventa y uno') {
      out.push({text: '591' + (ws[i + 3].text.match(/[,.]$/)?.[0] ?? ''), at: ws[i].at, end: ws[i + 3].end});
      i += 3;
    } else if (fold(ws[i].text) === 'siete' && i > 0 && /^(lucas|capitulo)$/.test(fold(ws[i - 1].text))) {
      out.push({...ws[i], text: ws[i].text.replace(/siete/i, '7')});
    } else out.push(ws[i]);
  }
  return out;
};

/* ── imágenes del largo ── */
const IMG = {
  retrato: 'longform/mujeres/magdalena.png',
  sermon: 'longform/magdalena/sermon591.png',
  magdala: 'longform/magdalena/magdala.png',
  jardin: 'longform/magdalena/jardin.png',
} as const;
type ImgKey = keyof typeof IMG;
const BED: Record<ImgKey, string> = {retrato: 'bed-amanecer', sermon: 'bed-templo-eco', magdala: 'bed-lago-galilea', jardin: 'bed-huerto-olivos'};

/**
 * Plano por bloque de subtítulo: [línea donde empieza, imagen, foco x, foco y, zoom].
 * El foco es la fracción de la imagen (16:9) que queda en el centro del encuadre vertical; zoom 1 = imagen a 1920 de alto.
 */
const SHOTS: [number, ImgKey, number, number, number][] = [
  [0, 'retrato', 0.47, 0.4, 1.28], //  La Biblia nunca dijo (cara)
  [1, 'retrato', 0.45, 0.36, 1.45], // …prostituta (ojos)
  [2, 'retrato', 0.2, 0.45, 1.08], //  de dónde salió (sepulcro)
  [3, 'sermon', 0.34, 0.3, 1.3], //    591 (el predicador)
  [4, 'sermon', 0.33, 0.45, 1.05], //  un sermón en Roma
  [5, 'sermon', 0.72, 0.62, 1.12], //  tres mujeres (la gente)
  [6, 'retrato', 0.47, 0.45, 1.08], // fusión: la cara se ve detrás
  [7, 'retrato', 0.47, 0.42, 1.16],
  [8, 'retrato', 0.47, 0.4, 1.24],
  [9, 'retrato', 0.48, 0.37, 1.6], //  re-gancho: ojos muy cerca
  [10, 'magdala', 0.6, 0.6, 1.05], // Lucas
  [11, 'magdala', 0.35, 0.55, 1.12],
  [12, 'magdala', 0.7, 0.45, 1.18],
  [13, 'magdala', 0.55, 0.55, 1.28],
  [14, 'jardin', 0.45, 0.5, 1.0], //  Pero Jesús…
  [15, 'jardin', 0.24, 0.58, 1.2], // ella
  [16, 'jardin', 0.68, 0.3, 1.4], //  "María."
  [17, 'jardin', 0.5, 0.5, 1.06], //  CTA: el mismo jardín sigue hasta el loop
  [18, 'jardin', 0.4, 0.52, 1.12],
  [19, 'jardin', 0.3, 0.55, 1.18],
];

const analysis = analysisJson as unknown as NarrationAnalysis;
const build = () => {
  const raw = buildPrayerTimeline({id: 'magdalena-etiqueta', title: '', mood: 'dawn', text: LINES, narration: 'magdalena-etiqueta.mp3', analysis} as never);
  const texts = LINES.split('\n');
  if (raw.phrases.length !== texts.length) throw new Error(`frases ${raw.phrases.length} ≠ líneas ${texts.length}`);
  const lines: Line[] = raw.phrases.map((p, i) => ({
    text: texts[i],
    start: p.start - INTRO,
    end: p.end - INTRO,
    words: displayWords(p.words.map((w) => ({text: w.text, at: w.at - INTRO, end: w.end - INTRO}))),
  }));
  const duration = analysis.durationSec;
  const word = (needle: string, after = 0) => {
    for (const l of lines) for (const w of l.words) if (w.at >= after - 1e-6 && fold(w.text) === fold(needle)) return w.at;
    throw new Error(`no encuentro "${needle}"`);
  };
  const shots = SHOTS.map(([li, img, x, y, z]) => ({start: li === 0 ? 0 : lines[li].start - 0.12, img, c: [x, y] as P, z}));
  const L = (i: number) => lines[i];
  return {
    lines,
    duration,
    shots,
    hookEnd: L(1).end + 0.25,
    strikeAt: word('prostituta') + 0.35,
    year: L(3).start,
    merge: {chips: [L(6).start, L(7).start, L(8).start], join: L(8).end + 0.1, end: L(9).start + 0.9},
    rehook: L(9).start,
    luke: {t0: L(10).start - 0.1, two: word('magdalena', L(12).start), side: word('lado'), end: L(13).end + 0.45},
    tag: {t0: word('etiqueta'), fall: L(16).start + 0.05},
    name: word('nombre', L(16).start),
    cta: L(17).start,
    musicSwitch: L(14).start - 0.12,
  };
};
let cache: ReturnType<typeof build> | null = null;
export const meTimeline = () => (cache ??= build());
export const meDurationFrames = () => Math.round(meTimeline().duration * ME_FPS);

/* ── cámara ── */
const IW = 16 / 9;
const Cam: React.FC<{img: ImgKey; c: P; z: number}> = ({img, c, z}) => {
  const h = H * z;
  const w = h * IW;
  const left = Math.min(0, Math.max(W - w, W / 2 - c[0] * w));
  const top = Math.min(0, Math.max(H - h, H / 2 - c[1] * h));
  return <Img src={staticFile(IMG[img])} style={{position: 'absolute', width: w, height: h, left, top, maxWidth: 'none'}} />;
};
/** Encuadre en el instante t: deriva lenta continua + reencuadre suave (0.55 s) al empezar cada plano. */
const frameAt = (shots: ReturnType<typeof meTimeline>['shots'], i: number, t: number) => {
  const s = shots[i];
  const prev = shots[i - 1];
  const drift = (t - s.start) * 0.018;
  const k = prev && prev.img === s.img ? easeIO((t - s.start) / 0.55) : 1;
  const from = prev && prev.img === s.img ? prev : s;
  const pd = prev && prev.img === s.img ? (s.start - prev.start) * 0.018 : 0;
  return {c: [from.c[0] + (s.c[0] - from.c[0]) * k, from.c[1] + (s.c[1] - from.c[1]) * k] as P, z: from.z + pd * (1 - k) + (s.z - from.z) * k + drift};
};
const Scene: React.FC<{t: number}> = ({t}) => {
  const {shots} = meTimeline();
  let i = shots.findIndex((s, j) => t >= s.start && t < (shots[j + 1]?.start ?? Infinity));
  if (i < 0) i = 0;
  const s = shots[i];
  const cur = frameAt(shots, i, t);
  const prev = shots[i - 1];
  const cut = prev && prev.img !== s.img;
  const fade = cut ? ip(t, [s.start, s.start + 0.3]) : 1;
  const p = cut ? frameAt(shots, i - 1, t) : null;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {p && fade < 1 ? <Cam img={prev.img} c={p.c} z={p.z} /> : null}
      <AbsoluteFill style={{opacity: fade}}>
        <Cam img={s.img} c={cur.c} z={cur.z} />
      </AbsoluteFill>
      {cut ? <AbsoluteFill style={{background: '#fff4dc', opacity: 0.22 * (1 - ip(t, [s.start, s.start + 0.3])), mixBlendMode: 'screen'}} /> : null}
    </AbsoluteFill>
  );
};

/* ── texto ── */
const Caption: React.FC<{l: Line | null; t: number}> = ({l, t}) => {
  if (!l) return null;
  const a = ip(t, [l.start - 0.1, l.start + 0.08]) * ip(t, [l.end + 0.2, l.end + 0.35], [1, 0]);
  const pop = 0.92 + 0.08 * ease((t - l.start + 0.1) / 0.18);
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: CAP_Y, transform: `translateY(-50%) scale(${pop})`, textAlign: 'center', opacity: a}}>
      <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 74, lineHeight: 1.18, color: '#fff', textShadow: `${outline('#0a0603', 5)}, 0 8px 22px rgba(0,0,0,0.85)`, textWrap: 'balance'}}>
        {l.words.map((w, i) => {
          const on = t >= w.at && t < (l.words[i + 1]?.at ?? l.end + 0.3);
          const caps = w.text.length > 2 && w.text === w.text.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(w.text);
          return (
            <React.Fragment key={i}>
              <span style={{color: on || caps ? GOLD : '#fff', display: 'inline-block', transform: on ? 'scale(1.06)' : undefined}}>{w.text}</span>
              {i < l.words.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </span>
    </div>
  );
};

/** Frame 0: título corto palabra a palabra con la voz; "PROSTITUTA" grande y tachada. */
const Hook: React.FC<{t: number}> = ({t}) => {
  const tl = meTimeline();
  if (t > tl.hookEnd + 0.5) return null;
  const out = ip(t, [tl.hookEnd, tl.hookEnd + 0.4], [1, 0]);
  const top = tl.lines[0].words;
  const big = tl.lines[1].words.find((w) => fold(w.text) === 'prostituta')!;
  const rest = tl.lines[1].words.filter((w) => w !== big);
  const bigOn = ease((t - big.at + 0.05) / 0.22);
  const line = ease((t - tl.strikeAt) / 0.3);
  const W_ = (w: Word, size: number, color = '#fff', i = 0) => {
    const k = i === 0 && w === top[0] ? 1 : ease((t - w.at + 0.06) / 0.16);
    return (
      <span key={w.text + w.at} style={{display: 'inline-block', margin: '0 12px', opacity: k, transform: `translateY(${(1 - k) * 26}px) scale(${0.85 + 0.15 * k})`, fontFamily: ANTON, fontSize: size, color, textTransform: 'uppercase', textShadow: `${outline('#120a04', 7)}, 0 10px 30px rgba(0,0,0,0.75)`}}>
        {w.text.replace(/[.,]$/, '')}
      </span>
    );
  };
  return (
    <AbsoluteFill style={{opacity: out}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,4,2,0.55) 0%, rgba(6,4,2,0.15) 45%, rgba(6,4,2,0.5) 100%)'}} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', lineHeight: 1.02}}>
        <div>{top.map((w, i) => W_(w, 118, '#fff', i))}</div>
        <div style={{marginTop: 18}}>{rest.map((w) => W_(w, 84, '#fff', 1))}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: bigOn, transform: `scale(${1.25 - 0.25 * bigOn})`}}>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: ANTON, fontSize: 176, color: '#fff', textShadow: `${outline('#120a04', 8)}, 0 14px 40px rgba(0,0,0,0.8)`}}>
          PROSTITUTA
          <div style={{position: 'absolute', left: -24, top: '50%', height: 24, width: `calc((100% + 48px) * ${line.toFixed(3)})`, opacity: line > 0.01 ? 1 : 0, background: RED, transform: 'rotate(-7deg)', transformOrigin: 'left center', boxShadow: '0 6px 16px rgba(0,0,0,0.6)'}} />
        </div>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 52, color: GOLD, letterSpacing: '0.06em', marginTop: 6, opacity: line, textShadow: outline('#120a04', 4)}}>LA BIBLIA NUNCA LO DIJO</div>
      </div>
    </AbsoluteFill>
  );
};

const YearStamp: React.FC<{t: number}> = ({t}) => {
  const tl = meTimeline();
  const d = t - tl.year;
  if (d < 0 || d > 5.2) return null;
  const s = d < 0.18 ? 1.6 - 0.6 * (d / 0.18) : 1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: ip(d, [0, 0.1]) * ip(d, [4.7, 5.2], [1, 0])}}>
      <div style={{display: 'inline-block', transform: `rotate(-5deg) scale(${s})`}}>
        <div style={{fontFamily: ANTON, fontSize: 190, lineHeight: 1, color: GOLD, padding: '6px 40px', border: `7px solid ${GOLD}`, borderRadius: 16, background: 'rgba(10,6,2,0.7)', textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>591</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#fff', marginTop: 14, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>Sermón en Roma</div>
      </div>
    </div>
  );
};

/** Las 3 mujeres: una tarjeta por nombre, luego se funden en una sola (591). */
const Merge: React.FC<{t: number}> = ({t}) => {
  const {merge: m} = meTimeline();
  if (t < m.chips[0] - 0.2 || t > m.end + 0.4) return null;
  const labels: [string, string][] = [
    ['La pecadora', 'Lucas 7 · sin nombre'],
    ['María de Betania', 'hermana de Marta'],
    ['María Magdalena', 'Lucas 8'],
  ];
  const join = ease((t - m.join) / 0.7);
  const a = ip(t, [m.chips[0] - 0.2, m.chips[0] + 0.15]) * ip(t, [m.end, m.end + 0.4], [1, 0]);
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: `rgba(6,4,2,${0.62 - 0.22 * join})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: ANTON, fontSize: 74, lineHeight: 1.05, color: RED, opacity: join, transform: `scale(${1.2 - 0.2 * join})`, textShadow: outline('#120a04', 5)}}>
        591: «LAS TRES
        <br />
        SON LA MISMA»
      </div>
      {labels.map(([title, sub], i) => {
        const on = ease((t - m.chips[i]) / 0.3);
        const y = 560 + i * 190;
        const yy = y + (750 - y) * join;
        const gone = i === 2 ? 0 : join;
        return (
          <div key={title} style={{position: 'absolute', left: 120, right: 120, top: yy, textAlign: 'center', padding: '22px 20px', borderRadius: 22, background: 'rgba(14,9,4,0.88)', border: `4px solid ${i === 2 ? GOLD : '#ffffff70'}`, boxShadow: i === 2 && join > 0 ? `0 0 ${60 * join}px rgba(255,210,63,0.55)` : '0 12px 30px rgba(0,0,0,0.5)', opacity: on * (1 - gone), transform: `translateY(${(1 - on) * 40}px) scale(${i === 2 ? 1 + 0.08 * join : 1 - 0.1 * gone})`}}>
            <div style={{fontFamily: ANTON, fontSize: 70, lineHeight: 1, color: i === 2 ? GOLD : '#fff', textTransform: 'uppercase'}}>{title}</div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#ffffffb0', marginTop: 8}}>{sub}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Lucas 7 → Lucas 8, una encima de la otra; en "LADO" se juntan. */
const Luke: React.FC<{t: number}> = ({t}) => {
  const {luke: r} = meTimeline();
  if (t < r.t0 - 0.1 || t > r.end + 0.45) return null;
  const a = ip(t, [r.t0, r.t0 + 0.35]) * ip(t, [r.end, r.end + 0.45], [1, 0]);
  const one = ease((t - r.t0) / 0.4);
  const two = ease((t - r.two) / 0.4);
  const side = easeIO((t - r.side) / 0.5);
  const Card: React.FC<{ref_: string; body: string; gold?: boolean; o: number; y: number}> = ({ref_, body, gold, o, y}) => (
    <div style={{position: 'absolute', left: 90, right: 90, top: y, padding: '30px 38px', borderRadius: 22, background: 'rgba(250,240,220,0.96)', border: gold ? `5px solid ${GOLD}` : '5px solid transparent', boxShadow: gold && side > 0 ? `0 0 ${70 * side}px rgba(255,210,63,0.7)` : '0 20px 60px rgba(0,0,0,0.6)', opacity: o, transform: `translateY(${(1 - o) * 40}px)`}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, color: gold ? '#a3740b' : '#5a3a1a', letterSpacing: '0.1em'}}>{ref_}</div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 56, lineHeight: 1.12, color: '#2a1a0a', marginTop: 8}}>{body}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: 'rgba(6,4,2,0.55)'}} />
      <Card ref_="LUCAS 7:36-50" body="Una mujer pecadora unge los pies de Jesús. No dice su nombre." o={one} y={300 + 50 * side} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 690 + 30 * side, textAlign: 'center', fontFamily: ANTON, fontSize: 100, lineHeight: 1, color: GOLD, opacity: two * (1 - side), textShadow: outline('#120a04', 5)}}>↓</div>
      <Card ref_="LUCAS 8:2" body="María Magdalena aparece por primera vez." gold o={two} y={810 - 130 * side} />
    </AbsoluteFill>
  );
};

/** La etiqueta aparece en "etiqueta", se cae en "La llamó…"; en "NOMBRE" sale «María.» (Juan 20:16). */
const Label: React.FC<{t: number}> = ({t}) => {
  const tl = meTimeline();
  const {tag} = tl;
  const els: React.ReactNode[] = [];
  if (t >= tag.t0 - 0.05 && t < tag.fall + 1.4) {
    const on = ease((t - tag.t0) / 0.2);
    const f = Math.max(0, t - tag.fall);
    const y = 560 + 1400 * f * f;
    els.push(
      <div key="tag" style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: on}}>
        <div style={{display: 'inline-block', padding: '16px 44px', borderRadius: 14, background: '#efe2c4', border: '4px dashed #7a5a32', fontFamily: ANTON, fontSize: 96, color: '#3a2410', transform: `rotate(${-6 + 70 * f}deg) scale(${1.3 - 0.3 * on})`, boxShadow: '0 16px 40px rgba(0,0,0,0.6)'}}>
          <span style={{position: 'relative'}}>
            PROSTITUTA
            <span style={{position: 'absolute', left: -14, right: -14, top: '50%', height: 14, background: RED, transform: 'rotate(-6deg)'}} />
          </span>
        </div>
      </div>,
    );
  }
  const d = t - tl.name;
  if (d >= -0.05) {
    const on = ease(d / 0.45);
    els.push(
      <div key="name" style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', opacity: on * (tl.cta > tl.name ? ip(t, [tl.cta + 0.2, tl.cta + 0.6], [1, 0]) : 1)}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 210, lineHeight: 1, color: '#fff7e6', textShadow: `0 0 ${50 * on}px rgba(255,210,120,0.8), 0 8px 30px rgba(0,0,0,0.9)`, transform: `scale(${0.9 + 0.1 * on})`}}>«María.»</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: '0.2em', color: GOLD, marginTop: 10}}>JUAN 20:16</div>
      </div>,
    );
  }
  return <>{els}</>;
};

/** Sello del comentario: sale con la palabra "Escribe" y se queda hasta el loop. */
const Comment: React.FC<{t: number}> = ({t}) => {
  const tl = meTimeline();
  const d = t - tl.cta;
  if (d < 0) return null;
  const on = ease(d / 0.35);
  const pulse = 1 + 0.025 * Math.sin(d * 6);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: on, transform: `translateY(${(1 - on) * 40}px) scale(${pulse})`}}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 22, padding: '26px 46px', borderRadius: 999, background: 'rgba(12,8,4,0.86)', border: `5px solid ${GOLD}`, boxShadow: '0 0 50px rgba(255,210,63,0.45), 0 18px 40px rgba(0,0,0,0.6)'}}>
        <svg width={70} height={70} viewBox="0 0 24 24">
          <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill={GOLD} />
        </svg>
        <div style={{textAlign: 'left'}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#ffffffc0', letterSpacing: '0.12em'}}>ESCRIBE</div>
          <div style={{fontFamily: ANTON, fontSize: 92, lineHeight: 1, color: GOLD, textTransform: 'uppercase'}}>Él me llamó</div>
        </div>
      </div>
    </div>
  );
};

const VersePill: React.FC<{t: number}> = ({t}) => {
  const tl = meTimeline();
  const pills: [number, number, string][] = [
    [tl.lines[6].start, tl.merge.end, 'Lucas 7 – 8'],
    [tl.luke.t0, tl.luke.end, 'Lucas 8:2'],
    [tl.lines[14].start, tl.duration + 1, 'Juan 20:16'],
  ];
  const p = pills.find(([a, b]) => t >= a && t < b);
  if (!p) return null;
  const a = ip(t, [p[0], p[0] + 0.3]) * ip(t, [p[1] - 0.3, p[1]], [1, 0]);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', opacity: a}}>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: '0.14em', color: '#1a1008', background: GOLD, padding: '12px 30px', borderRadius: 999, textTransform: 'uppercase'}}>{p[2]}</span>
    </div>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{backgroundImage: `url(${staticFile('longform/grain.png')})`, backgroundPosition: `${(frame * 37) % 256}px ${(frame * 91) % 256}px`, opacity: 0.08, mixBlendMode: 'overlay'}} />
);
const Motes: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
    {Array.from({length: 26}, (_, i) => {
      const rx = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
      const ry = Math.abs((Math.sin(i * 78.233) * 12345.678) % 1);
      const y = ((ry * H - t * (14 + 22 * rx)) % H + H) % H;
      const x = rx * W + 22 * Math.sin(t * 0.4 + i);
      return <circle key={i} cx={x} cy={y} r={2 + 3 * ry} fill="#ffe6b0" opacity={0.16 + 0.28 * Math.abs(Math.sin(t * 0.7 + i))} />;
    })}
  </svg>
);

export const MagdalenaEtiqueta: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / ME_FPS;
  const tl = meTimeline();
  const li = tl.lines.findIndex((l, i) => t >= l.start - 0.1 && t < (tl.lines[i + 1]?.start ?? Infinity) - 0.1);
  const line = li >= 0 && t < tl.lines[li].end + 0.35 ? tl.lines[li] : null;
  const inHook = t < tl.hookEnd;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Scene t={t} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 78%, rgba(0,0,0,0.3) 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(${110 + 20 * Math.sin(t * 0.05)}deg, rgba(255,170,80,0) 30%, rgba(255,170,80,${0.07 + 0.04 * Math.sin(t * 0.3)}) 50%, rgba(255,170,80,0) 70%)`, mixBlendMode: 'screen'}} />
      <Motes t={t} />
      <Hook t={t} />
      <YearStamp t={t} />
      <Merge t={t} />
      <Luke t={t} />
      <Label t={t} />
      <Comment t={t} />
      <VersePill t={t} />
      {!inHook ? <Caption l={line} t={t} /> : null}
      <Grain frame={frame} />
      <MeAudio />
    </AbsoluteFill>
  );
};

/* ── sonido ── */
const sfx = (n: string) => staticFile(`audio/sfx/gen/${n}.mp3`);
const At: React.FC<{t: number; src: string; vol: number; dur?: number}> = ({t, src, vol, dur = 3}) => (
  <Sequence from={Math.max(0, Math.round(t * ME_FPS))} durationInFrames={Math.round(dur * ME_FPS)} layout="none">
    <Audio src={src} volume={vol} />
  </Sequence>
);
const MeAudio: React.FC = () => {
  const tl = meTimeline();
  const D = tl.duration;
  const X = 1.2;
  const sw = tl.musicSwitch;
  const env = tl.lines; // música más baja bajo la voz, sube un poco en las pausas
  const duck = (t: number) => (env.some((l) => t >= l.start - 0.05 && t < l.end + 0.1) ? 1 : 1.5);
  const imgChanges = tl.shots.filter((s, i) => i > 0 && s.img !== tl.shots[i - 1].img);
  const beds: {img: ImgKey; a: number; b: number}[] = [];
  tl.shots.forEach((s, i) => {
    if (i === 0 || s.img !== tl.shots[i - 1].img) {
      if (beds.length) beds[beds.length - 1].b = s.start;
      beds.push({img: s.img, a: s.start, b: D});
    }
  });
  return (
    <>
      <Audio src={staticFile('magdalena-etiqueta.mp3')} />
      <Sequence from={0} durationInFrames={Math.round((sw + X / 2) * ME_FPS)} layout="none">
        <Audio src={staticFile('audio/music/gen/tension-investigativa.mp3')} loop volume={(f) => 0.11 * duck(f / ME_FPS) * ip(f / ME_FPS, [sw - X / 2, sw + X / 2], [1, 0])} />
      </Sequence>
      <Sequence from={Math.round((sw - X / 2) * ME_FPS)} durationInFrames={Math.round((D - sw + X / 2) * ME_FPS)} layout="none">
        <Audio src={staticFile('audio/music/gen/revelacion.mp3')} loop volume={(f) => 0.12 * duck(sw - X / 2 + f / ME_FPS) * ip(f / ME_FPS, [0, X])} />
      </Sequence>
      {beds.map((b, i) => {
        const len = b.b - b.a;
        return (
          <Sequence key={`b${i}`} from={Math.round(b.a * ME_FPS)} durationInFrames={Math.max(1, Math.round(len * ME_FPS))} layout="none">
            <Audio src={sfx(BED[b.img])} loop volume={(f) => 0.05 * ip(f / ME_FPS, [0, 0.6]) * ip(f / ME_FPS, [len - 0.6, len], [1, 0])} />
          </Sequence>
        );
      })}
      <At t={0} src={sfx('el-impact-cine-1')} vol={0.3} />
      <At t={tl.strikeAt} src={sfx('sd-marcador-trazo')} vol={0.45} dur={2} />
      {imgChanges.map((s, i) => <At key={`w${i}`} t={s.start - 0.25} src={sfx(`swoosh-${(i % 3) + 1}`)} vol={0.22} dur={2} />)}
      <At t={tl.year} src={sfx('sello-1')} vol={0.4} dur={2} />
      {tl.merge.chips.map((c, i) => <At key={`m${i}`} t={c} src={sfx(`papel-${i + 1}`)} vol={0.22} dur={2} />)}
      <At t={tl.merge.join} src={sfx('el-reveal-1')} vol={0.35} />
      <At t={tl.rehook} src={sfx('impacto-bajo-1')} vol={0.3} />
      <At t={tl.luke.t0} src={sfx('papel-2')} vol={0.3} dur={2} />
      <At t={tl.luke.two} src={sfx('papel-3')} vol={0.3} dur={2} />
      <At t={tl.luke.side} src={sfx('el-shine-2')} vol={0.22} />
      <At t={tl.tag.t0} src={sfx('sello-goma')} vol={0.3} dur={2} />
      <At t={tl.tag.fall} src={sfx('sd-papel-rasgado')} vol={0.35} dur={2} />
      <At t={tl.name} src={sfx('el-shine-1')} vol={0.3} />
      <At t={tl.cta} src={sfx('el-reveal-2')} vol={0.28} />
    </>
  );
};
