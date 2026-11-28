/**
 * Vídeo largo 16:9 — "¿Qué Pasó Realmente con María Magdalena Después de la Resurrección?" (study/longform/magdalena-package.md)
 * Historia narrada (no lista): escenas ancladas a frases del guion, cada imagen cortada en planos (general → detalle → paneo),
 * tarjetas de capítulo, sellos de año (2009 · 591 · 1969 · 2016), "PROSTITUTA" tachado, insignia "TRADICIÓN",
 * gráfico de las 3 mujeres que se funden en una (591) y se separan (1969), Lucas 7 → Lucas 8, citas bíblicas, sonido por escena.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {INTRO, buildPrayerTimeline, type PhraseTiming} from '../prayer/PrayerVideo';
import type {NarrationAnalysis} from '../engine/narration';
import analysisJson from '../data/narration/largo-magdalena.json';
import {MAGDALENA_SCRIPT} from './magdalenaScript';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['600'], subsets: ['latin'], ital: ['1']} as never);
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['700', '800', '900'], subsets: ['latin']});
const {fontFamily: ANTON} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});

export const MV_FPS = 30;
const END_HOLD = 3.5;
const GOLD = '#ffd23f';
const RED = '#e01b22';
const ip = (t: number, i: [number, number], o: [number, number] = [0, 1]) => interpolate(t, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');

type P = [number, number];
const IMG: Record<string, {src: string; poi: P[]; bed: string}> = {
  retrato: {src: 'longform/mujeres/magdalena.png', poi: [[0.47, 0.42], [0.17, 0.6], [0.47, 0.6]], bed: 'bed-amanecer'},
  magdala: {src: 'longform/magdalena/magdala.png', poi: [[0.6, 0.78], [0.3, 0.62], [0.7, 0.4]], bed: 'bed-lago-galilea'},
  sinagoga: {src: 'longform/magdalena/sinagoga.png', poi: [[0.54, 0.73], [0.3, 0.3], [0.48, 0.62]], bed: 'bed-montana-viento'},
  siguiendo: {src: 'longform/magdalena/siguiendo.png', poi: [[0.46, 0.5], [0.6, 0.55], [0.75, 0.55]], bed: 'bed-huerto-olivos'},
  cruz: {src: 'longform/magdalena/cruz.png', poi: [[0.74, 0.37], [0.3, 0.65], [0.15, 0.65]], bed: 'bed-noche-viento'},
  especias: {src: 'longform/magdalena/especias.png', poi: [[0.33, 0.45], [0.7, 0.42], [0.45, 0.5]], bed: 'bed-noche-viento'},
  jardin: {src: 'longform/magdalena/jardin.png', poi: [[0.3, 0.45], [0.68, 0.25], [0.24, 0.4]], bed: 'bed-huerto-olivos'},
  corre: {src: 'longform/magdalena/corre.png', poi: [[0.53, 0.28], [0.5, 0.55], [0.3, 0.3]], bed: 'bed-mercado-antiguo'},
  aposento: {src: 'longform/magdalena/aposento.png', poi: [[0.4, 0.5], [0.55, 0.45], [0.3, 0.2]], bed: 'bed-templo-eco'},
  efeso: {src: 'longform/magdalena/efeso.png', poi: [[0.35, 0.42], [0.65, 0.4], [0.5, 0.3]], bed: 'bed-puerta-ciudad'},
  tiberio: {src: 'longform/magdalena/tiberio.png', poi: [[0.32, 0.38], [0.66, 0.32], [0.37, 0.42]], bed: 'bed-sala-piedra'},
  barca: {src: 'longform/magdalena/barca.png', poi: [[0.43, 0.6], [0.75, 0.35], [0.3, 0.35]], bed: 'bed-mar-olas'},
  cueva: {src: 'longform/magdalena/cueva.png', poi: [[0.68, 0.45], [0.25, 0.4], [0.55, 0.35]], bed: 'bed-montana-viento'},
  sermon591: {src: 'longform/magdalena/sermon591.png', poi: [[0.32, 0.25], [0.72, 0.3], [0.5, 0.75]], bed: 'bed-templo-eco'},
};

/** Escenas: [inicio de frase del guion, imagen, música opcional (cambia de pista)]. */
const SCENES: [string, string, string?][] = [
  ['Fue la primera persona', 'jardin', 'revelacion'],
  ['Él mismo la envió', 'corre'],
  ['Y después… la Biblia', 'cueva'],
  ['¿Qué pasó con María Magdalena?', 'retrato'],
  ['¿A dónde fue?', 'barca'],
  ['Y quédate hasta el final', 'sermon591'],
  ['Para entender qué pasó', 'magdala', 'amanecer'],
  ['Y escucha esto.', 'sinagoga'],
  ['Y la Biblia nos dice algo muy fuerte', 'retrato'],
  ['Hasta que llegó Jesús.', 'siguiendo'],
  ['Pasaron los meses.', 'magdala'],
  ['Jesús fue arrestado de noche.', 'cruz', 'lamento'],
  ['Es domingo.', 'especias', 'maravilla-milagro'],
  ['Corre a buscar a Pedro', 'corre'],
  ['Pero ella no se va.', 'retrato'],
  ['Se da la vuelta', 'jardin'],
  ['Y no solo eso. Le dio una misión:', 'corre'],
  ['Y esto tiene un detalle', 'especias'],
  ['Por eso, desde los primeros siglos', 'corre'],
  ['Y aquí empieza la pregunta', 'aposento', 'viaje-travesia'],
  ['La primera tradición es la de Oriente.', 'efeso'],
  ['Y de Oriente viene también', 'tiberio'],
  ['La segunda tradición', 'barca'],
  ['Ahí, dice la leyenda', 'cueva'],
  ['Y ahora sí, lo que casi nadie sabe.', 'retrato', 'tension-investigativa'],
  ['Entonces, ¿de dónde salió?', 'sermon591'],
  ['Y por cierto, la Biblia tampoco', 'retrato'],
  ['Entonces, ¿qué pasó realmente', 'jardin', 'reflexion-final'],
  ['María Magdalena empezó con siete demonios.', 'corre'],
  ['Oremos juntos.', 'cueva'],
  ['Si Jesús también te llamó', 'corre'],
];
const CHAPTERS: [string, string][] = [
  ['Para entender qué pasó', 'Quién era'],
  ['Jesús fue arrestado de noche.', 'La cruz'],
  ['Es domingo.', 'El jardín'],
  ['Y aquí empieza la pregunta', 'Después'],
  ['Y ahora sí, lo que casi nadie sabe.', 'El mito'],
];
const YEARS: [string, string, string][] = [
  ['En el año dos mil nueve', '2009', 'Hallazgo en Magdala'],
  ['Un obispo del siglo seis', 'Siglo VI', 'Gregorio de Tours'],
  ['Del año quinientos noventa y uno.', '591', 'Sermón de Gregorio Magno'],
  ['Hasta que en mil novecientos sesenta y nueve', '1969', 'Corrección de la Iglesia'],
  ['Y en el año dos mil dieciséis', '2016', '"Apóstol de los apóstoles"'],
];
const QUOTES: [string, string][] = [
  ['¿Quién nos removerá la piedra', 'Marcos 16:3'],
  ['"Se han llevado al Señor', 'Juan 20:2'],
  ['"Mujer, ¿por qué lloras?"', 'Juan 20:13'],
  ['"Porque se han llevado a mi Señor', 'Juan 20:13'],
  ['"Señor, si tú te lo has llevado', 'Juan 20:15'],
  ['"María."', 'Juan 20:16'],
  ['"¡Raboni!"', 'Juan 20:16'],
  ['"Ve a mis hermanos', 'Juan 20:17'],
  ['"¡He visto al Señor!"', 'Juan 20:18'],
  ['"Cristo ha resucitado."', 'Tradición de Oriente'],
];

type Ph = PhraseTiming & {text: string};
type Shot = {start: number; from: P; to: P; z0: number; z1: number};
type Scene = {img: string; start: number; end: number; shots: Shot[]};
const analysis = analysisJson as unknown as NarrationAnalysis;
const build = () => {
  const raw = buildPrayerTimeline({id: 'largo-magdalena', title: '', mood: 'dawn', text: MAGDALENA_SCRIPT, narration: 'largo-magdalena.mp3', analysis} as never);
  const lines = MAGDALENA_SCRIPT.trim().split(/\n/).map((l) => l.trim()).filter(Boolean);
  const phrases: Ph[] = raw.phrases.map((p, i) => ({text: lines[i] ?? '', start: p.start - INTRO, end: p.end - INTRO, words: p.words.map((w) => ({...w, at: w.at - INTRO, end: w.end - INTRO}))}));
  const at = (prefix: string) => {
    const i = phrases.findIndex((p) => p.text.startsWith(prefix));
    if (i < 0) throw new Error(`no encuentro la frase: ${prefix}`);
    return i;
  };
  const duration = analysis.durationSec + END_HOLD;
  const sIdx = SCENES.map(([a]) => at(a));
  const scenes: Scene[] = SCENES.map(([, im], k) => {
    const i0 = sIdx[k];
    const i1 = sIdx[k + 1] ?? phrases.length;
    const start = k === 0 ? 0 : phrases[i0].start - 0.15;
    const end = k + 1 < SCENES.length ? phrases[i1].start - 0.15 : duration;
    const cuts = [start];
    for (let i = i0 + 1; i < i1; i++) if (phrases[i].start - cuts[cuts.length - 1] >= 4.5) cuts.push(phrases[i].start - 0.1);
    const poi = IMG[im].poi;
    const plan: Omit<Shot, 'start'>[] = [
      {from: [0.5, 0.5], to: [0.5, 0.46], z0: 1.04, z1: 1.14},
      {from: [poi[0][0], poi[0][1] + 0.04], to: poi[0], z0: 1.45, z1: 1.6},
      {from: poi[1], to: [poi[1][0] + 0.03, poi[1][1] - 0.02], z0: 1.6, z1: 1.75},
      {from: [poi[0][0] - 0.12, poi[0][1]], to: [poi[0][0] + 0.08, poi[0][1]], z0: 1.28, z1: 1.32},
      {from: poi[2], to: poi[2], z0: 1.5, z1: 1.7},
    ];
    return {img: im, start, end, shots: cuts.map((c, j) => ({start: c, ...plan[j % plan.length]}))};
  });
  const music: [number, number, string][] = [];
  SCENES.forEach(([, , m], k) => {
    if (m) {
      if (music.length) music[music.length - 1][1] = scenes[k].start;
      music.push([scenes[k].start, duration, m]);
    }
  });
  const range = (a: string, b: string): [number, number] => [phrases[at(a)].start, phrases[at(b)].end + 0.6];
  const out = {
    phrases,
    duration,
    scenes,
    music,
    chapters: CHAPTERS.map(([a, title], i) => ({t: phrases[at(a)].start, title, n: i + 1})),
    years: YEARS.map(([a, year, label]) => ({t: phrases[at(a)].start, year, label})),
    quotes: phrases
      .map((p) => {
        const q = QUOTES.find(([frag]) => p.text.includes(frag));
        return q ? {start: p.start - 0.1, end: p.end + 0.5, text: p.text, ref: q[1]} : null;
      })
      .filter(Boolean) as {start: number; end: number; text: string; ref: string}[],
    strike: [
      {t0: phrases[at('durante más de mil cuatrocientos')].start, t1: phrases[at('y la Biblia nunca lo dijo.')].start, t2: phrases[at('y la Biblia nunca lo dijo.')].end + 1.2},
      {t0: phrases[at('Pero escucha bien:')].start, t1: phrases[at('En ninguno.')].start, t2: phrases[at('En ninguno.')].end + 1.2},
    ],
    tradition: range('Y lo que sabemos, viene de la tradición.', 'María Magdalena pasó el resto de su vida'),
    merge: {chips: ['La mujer pecadora', 'María de Betania', 'Y María Magdalena.'].map((s) => phrases[at(s)].start), join: phrases[at('Dijo que las tres eran')].start, end: phrases[at('Dijo que las tres eran')].end + 1.5},
    split: {t0: phrases[at('Hasta que en mil novecientos')].start, t1: phrases[at('Hasta que en mil novecientos')].start + 1.6, end: phrases[at('apóstol de los apóstoles.')].start},
    luke: range('Y hay un detalle que casi nadie nota.', 'Una al lado de la otra.'),
    cta: phrases[at('Si Jesús también te llamó')].start,
  };
  return out;
};
let cache: ReturnType<typeof build> | null = null;
export const magTimeline = () => (cache ??= build());

/* ── piezas ── */
const clampC = (c: number, z: number) => Math.min(1 - 0.5 / z, Math.max(0.5 / z, c));
const Cam: React.FC<{src: string; c: P; z: number; filter?: string}> = ({src, c, z, filter}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter, transform: `scale(${z}) translate(${((0.5 - clampC(c[0], z)) * 100).toFixed(3)}%, ${((0.5 - clampC(c[1], z)) * 100).toFixed(3)}%)`}} />
  </AbsoluteFill>
);
const shotAt = (sh: Shot, t: number, end: number) => {
  const r = (t - sh.start) / Math.max(1, end - sh.start);
  const k = ease(r) * 0.85 + r * 0.15;
  return {c: [sh.from[0] + (sh.to[0] - sh.from[0]) * k, sh.from[1] + (sh.to[1] - sh.from[1]) * k] as P, z: sh.z0 + (sh.z1 - sh.z0) * k};
};
const SceneView: React.FC<{s: Scene; prev: Scene | null; t: number}> = ({s, prev, t}) => {
  let i = s.shots.findIndex((sh, j) => t >= sh.start && t < (s.shots[j + 1]?.start ?? Infinity));
  if (i < 0) i = 0;
  const cur = s.shots[i];
  const a = shotAt(cur, t, s.shots[i + 1]?.start ?? s.end);
  const fade = ip(t, [cur.start, cur.start + 0.45]);
  // plano anterior: el de esta escena o el último de la escena anterior
  const pShot = i > 0 ? s.shots[i - 1] : prev ? prev.shots[prev.shots.length - 1] : null;
  const pImg = i > 0 ? s.img : prev?.img;
  const b = pShot && pImg ? shotAt(pShot, t, cur.start + 0.45) : null;
  return (
    <AbsoluteFill>
      {b && pImg && fade < 1 ? <Cam src={IMG[pImg].src} c={b.c} z={b.z} /> : null}
      <AbsoluteFill style={{opacity: fade}}>
        <Cam src={IMG[s.img].src} c={a.c} z={a.z} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff4dc', opacity: 0.16 * (1 - ip(t, [cur.start, cur.start + 0.35])), mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{p: Ph | null; t: number}> = ({p, t}) => {
  if (!p) return null;
  const a = ip(t, [p.start - 0.1, p.start + 0.12]) * ip(t, [p.end + 0.25, p.end + 0.45], [1, 0]);
  return (
    <div style={{position: 'absolute', left: 160, right: 160, bottom: 74, textAlign: 'center', opacity: a}}>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 54, lineHeight: 1.25, color: '#fff', textShadow: `${outline('#0a0603', 4)}, 0 6px 18px rgba(0,0,0,0.8)`}}>
        {p.words.map((w, i) => (
          <span key={i} style={{color: t >= w.at && t < (p.words[i + 1]?.at ?? p.end + 0.3) ? GOLD : '#fff'}}>
            {w.text}
            {i < p.words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </div>
  );
};

const QuoteCard: React.FC<{q: {start: number; end: number; text: string; ref: string}; t: number}> = ({q, t}) => {
  const a = ip(t, [q.start, q.start + 0.35]) * ip(t, [q.end - 0.1, q.end + 0.3], [1, 0]);
  const m = q.text.match(/["“«¿¡].*$/);
  const body = (m ? m[0] : q.text).replace(/^["“«]|["”»]$/g, '').replace(/",.*$/, '').replace(/"$/, '');
  const size = body.length > 70 ? 66 : body.length > 40 ? 80 : 110;
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(6,4,2,0.8) 0%, rgba(6,4,2,0.5) 55%, rgba(6,4,2,0.2) 100%)'}} />
      <div style={{position: 'absolute', left: 220, right: 220, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `scale(${0.96 + 0.04 * a})`}}>
        <div style={{fontFamily: SERIF, fontSize: 200, lineHeight: 0.6, color: GOLD, opacity: 0.85}}>“</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: size, lineHeight: 1.15, color: '#fff7e6', textShadow: '0 6px 30px rgba(0,0,0,0.9)', textWrap: 'balance'}}>{body}</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: '0.2em', color: GOLD, marginTop: 30, textTransform: 'uppercase'}}>{q.ref}</div>
      </div>
    </AbsoluteFill>
  );
};

const ChapterCard: React.FC<{c: {t: number; title: string; n: number}; t: number}> = ({c, t}) => {
  const d = t - c.t;
  if (d < -0.1 || d > 3.6) return null;
  const inA = ease(d / 0.5);
  return (
    <AbsoluteFill style={{opacity: ip(d, [3.0, 3.6], [1, 0])}}>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(8,5,2,${0.85 * inA}) 0%, rgba(8,5,2,${0.55 * inA}) 40%, rgba(8,5,2,0) 72%)`}} />
      <div style={{position: 'absolute', left: 110, top: 340, opacity: inA, transform: `translateX(${(1 - inA) * -80}px)`}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: '0.3em', color: '#ffffffcc'}}>CAPÍTULO <span style={{color: GOLD}}>{c.n}</span></div>
        <div style={{fontFamily: ANTON, fontSize: 210, lineHeight: 1, color: GOLD, textTransform: 'uppercase', textShadow: `${outline('#120a04', 8)}, 0 14px 40px rgba(0,0,0,0.7)`, marginTop: 24}}>{c.title}</div>
        <div style={{width: 520 * ease((d - 0.25) / 0.6), height: 4, background: GOLD, marginTop: 20}} />
      </div>
    </AbsoluteFill>
  );
};

const YearStamp: React.FC<{y: {t: number; year: string; label: string}; t: number}> = ({y, t}) => {
  const d = t - y.t;
  if (d < 0 || d > 4.2) return null;
  const s = d < 0.18 ? 1.6 - 0.6 * (d / 0.18) : 1;
  return (
    <div style={{position: 'absolute', right: 90, top: 110, textAlign: 'center', opacity: ip(d, [0, 0.1]) * ip(d, [3.6, 4.2], [1, 0]), transform: `rotate(-6deg) scale(${s})`}}>
      <div style={{fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: GOLD, padding: '6px 34px', border: `6px solid ${GOLD}`, borderRadius: 14, background: 'rgba(10,6,2,0.65)', textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>{y.year}</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#fff', marginTop: 12, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{y.label}</div>
    </div>
  );
};

const Strike: React.FC<{s: {t0: number; t1: number; t2: number}; t: number}> = ({s, t}) => {
  if (t < s.t0 || t > s.t2 + 0.5) return null;
  const a = ip(t, [s.t0, s.t0 + 0.4]) * ip(t, [s.t2, s.t2 + 0.5], [1, 0]);
  const line = ease((t - s.t1) / 0.45);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: a, background: 'rgba(6,4,2,0.45)'}}>
      <div style={{position: 'relative', fontFamily: ANTON, fontSize: 230, color: '#fff', textTransform: 'uppercase', textShadow: outline('#120a04', 8)}}>
        Prostituta
        <div style={{position: 'absolute', left: -30, top: '52%', height: 26, width: `calc((100% + 60px) * ${line.toFixed(3)})`, opacity: line > 0.01 ? 1 : 0, background: RED, transform: 'rotate(-6deg)', transformOrigin: 'left center', boxShadow: '0 6px 16px rgba(0,0,0,0.6)'}} />
      </div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 64, color: GOLD, marginTop: 10, opacity: line, letterSpacing: '0.06em'}}>LA BIBLIA NUNCA LO DIJO</div>
    </AbsoluteFill>
  );
};

/** Las 3 mujeres: aparecen, se funden en una (591) y se separan (1969). */
const Merge: React.FC<{m: ReturnType<typeof magTimeline>['merge']; sp: ReturnType<typeof magTimeline>['split']; t: number}> = ({m, sp, t}) => {
  const inMerge = t >= m.chips[0] - 0.2 && t < m.end + 0.5;
  const inSplit = t >= sp.t0 && t < sp.end + 0.5;
  if (!inMerge && !inSplit) return null;
  const labels = ['Mujer pecadora (Lucas 7)', 'María de Betania', 'María Magdalena'];
  const join = inMerge ? ease((t - m.join) / 0.8) : 1 - ease((t - sp.t0 - 0.4) / 0.9);
  const a = inMerge ? ip(t, [m.chips[0] - 0.2, m.chips[0] + 0.2]) * ip(t, [m.end, m.end + 0.5], [1, 0]) : ip(t, [sp.t0, sp.t0 + 0.3]) * ip(t, [sp.end, sp.end + 0.5], [1, 0]);
  return (
    <AbsoluteFill style={{opacity: a, background: 'rgba(6,4,2,0.6)'}}>
      {labels.map((l, i) => {
        const on = inMerge ? ip(t, [m.chips[i], m.chips[i] + 0.3]) : 1;
        const x = (i - 1) * 520 * (1 - join);
        return (
          <div key={l} style={{position: 'absolute', left: 960 - 230 + x, top: 500 + (i - 1) * 26 * join, width: 460, textAlign: 'center', fontFamily: ANTON, fontSize: 52, color: i === 2 ? GOLD : '#fff', padding: '22px 10px', borderRadius: 18, background: 'rgba(12,8,4,0.85)', border: `3px solid ${i === 2 ? GOLD : '#ffffff66'}`, opacity: on * (join > 0.9 && i !== 2 ? 1 - (join - 0.9) * 10 : 1), transform: `translateY(${(1 - on) * 30}px)`, textTransform: 'uppercase'}}>
            {l}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: ANTON, fontSize: 90, color: inMerge ? RED : GOLD, opacity: inMerge ? join : ip(t, [sp.t0 + 0.6, sp.t0 + 1.2]), textShadow: outline('#120a04', 5)}}>
        {inMerge ? '591: "LAS TRES SON LA MISMA"' : '1969: TRES MUJERES DISTINTAS'}
      </div>
    </AbsoluteFill>
  );
};

const Luke: React.FC<{r: [number, number]; t: number}> = ({r, t}) => {
  if (t < r[0] - 0.2 || t > r[1] + 0.5) return null;
  const a = ip(t, [r[0], r[0] + 0.4]) * ip(t, [r[1], r[1] + 0.5], [1, 0]);
  const two = ip(t, [r[0] + 4, r[0] + 4.5]);
  const Card: React.FC<{ref_: string; body: string; gold?: boolean; o: number}> = ({ref_, body, gold, o}) => (
    <div style={{width: 640, padding: '36px 40px', borderRadius: 20, background: 'rgba(250,240,220,0.95)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', opacity: o, transform: `translateY(${(1 - o) * 30}px)`}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, color: gold ? '#a3740b' : '#5a3a1a', letterSpacing: '0.1em'}}>{ref_}</div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 54, lineHeight: 1.15, color: '#2a1a0a', marginTop: 10}}>{body}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: a, background: 'rgba(6,4,2,0.65)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 40}}>
      <Card ref_="LUCAS 7:36-50" body="Una mujer pecadora unge los pies de Jesús. No dice su nombre." o={1} />
      <div style={{fontFamily: ANTON, fontSize: 110, color: GOLD, opacity: two}}>→</div>
      <Card ref_="LUCAS 8:2" body="María Magdalena aparece por primera vez." gold o={two} />
    </AbsoluteFill>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{backgroundImage: `url(${staticFile('longform/grain.png')})`, backgroundPosition: `${(frame * 37) % 256}px ${(frame * 91) % 256}px`, opacity: 0.07, mixBlendMode: 'overlay'}} />
);
const Motes: React.FC<{t: number}> = ({t}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
    {Array.from({length: 30}, (_, i) => {
      const rx = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
      const ry = Math.abs((Math.sin(i * 78.233) * 12345.678) % 1);
      const y = ((ry * 1080 - t * (10 + 18 * rx)) % 1080 + 1080) % 1080;
      const x = rx * 1920 + 24 * Math.sin(t * 0.4 + i);
      return <circle key={i} cx={x} cy={y} r={1.5 + 2.5 * ry} fill="#ffe6b0" opacity={0.18 + 0.3 * Math.abs(Math.sin(t * 0.7 + i))} />;
    })}
  </svg>
);

export const MagdalenaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const tl = magTimeline();
  const si = Math.max(0, tl.scenes.findIndex((s) => t >= s.start && t < s.end));
  const scene = tl.scenes[si];
  const phrase = tl.phrases.find((p) => t >= p.start - 0.1 && t < p.end + 0.45) ?? null;
  const quote = tl.quotes.find((q) => t >= q.start && t < q.end + 0.3) ?? null;
  const strike = tl.strike.find((s) => t >= s.t0 && t < s.t2 + 0.5);
  const overlayBusy = !!quote || !!strike || (t >= tl.luke[0] && t < tl.luke[1]) || (t >= tl.merge.chips[0] && t < tl.merge.end) || (t >= tl.split.t0 && t < tl.split.end);
  const inCta = t >= tl.cta;
  const tradA = ip(t, [tl.tradition[0], tl.tradition[0] + 0.5]) * ip(t, [tl.tradition[1], tl.tradition[1] + 0.5], [1, 0]);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <SceneView s={scene} prev={si > 0 ? tl.scenes[si - 1] : null} t={t} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(${110 + 20 * Math.sin(t * 0.05)}deg, rgba(255,170,80,0) 30%, rgba(255,170,80,${0.07 + 0.04 * Math.sin(t * 0.3)}) 50%, rgba(255,170,80,0) 70%)`, mixBlendMode: 'screen'}} />
      <Motes t={t} />
      {tl.chapters.map((c) => <ChapterCard key={c.n} c={c} t={t} />)}
      {tl.years.map((y) => <YearStamp key={y.year} y={y} t={t} />)}
      {tradA > 0 ? (
        <div style={{position: 'absolute', left: 50, top: 46, opacity: tradA, fontFamily: SANS, fontWeight: 900, fontSize: 32, letterSpacing: '0.12em', color: '#1a1008', background: GOLD, padding: '10px 22px', borderRadius: 10}}>TRADICIÓN · NO ESTÁ EN LA BIBLIA</div>
      ) : null}
      <Luke r={tl.luke} t={t} />
      <Merge m={tl.merge} sp={tl.split} t={t} />
      {strike ? <Strike s={strike} t={t} /> : null}
      {quote ? <QuoteCard q={quote} t={t} /> : null}
      {!overlayBusy && !inCta ? <Caption p={phrase} t={t} /> : null}
      {inCta ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: `rgba(8,5,2,${0.5 * ip(t, [tl.cta, tl.cta + 0.5])})`, opacity: ip(t, [tl.cta, tl.cta + 0.5])}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 50, color: '#fff', letterSpacing: '0.08em'}}>SI JESÚS TAMBIÉN TE LLAMÓ POR TU NOMBRE, ESCRIBE:</div>
          <div style={{fontFamily: ANTON, fontSize: 170, lineHeight: 1.05, color: GOLD, textTransform: 'uppercase', textShadow: `${outline('#120a04', 9)}, 0 0 60px rgba(255,200,80,0.5)`, transform: `scale(${0.92 + 0.08 * ease((t - tl.cta) / 0.6)})`}}>Él me llamó<br />por mi nombre</div>
        </AbsoluteFill>
      ) : null}
      <Grain frame={frame} />
      <AbsoluteFill style={{background: '#000', opacity: ip(t, [tl.duration - 1.2, tl.duration])}} />
      <MagAudio />
    </AbsoluteFill>
  );
};

const sfx = (n: string) => staticFile(`audio/sfx/gen/${n}.mp3`);
const At: React.FC<{t: number; src: string; vol: number; dur?: number}> = ({t, src, vol, dur = 4}) => (
  <Sequence from={Math.max(0, Math.round(t * MV_FPS))} durationInFrames={Math.round(dur * MV_FPS)} layout="none">
    <Audio src={src} volume={vol} />
  </Sequence>
);
const MagAudio: React.FC = () => {
  const tl = magTimeline();
  const X = 1.5;
  return (
    <>
      <Audio src={staticFile('largo-magdalena.mp3')} />
      {tl.music.map(([a, b, track], i) => {
        const from = Math.max(0, a - X / 2);
        const len = b - from + X / 2;
        const base = track === 'lamento' || track === 'tension-investigativa' ? 0.12 : 0.14;
        return (
          <Sequence key={i} from={Math.round(from * MV_FPS)} durationInFrames={Math.round(len * MV_FPS)} layout="none">
            <Audio src={staticFile(`audio/music/gen/${track}.mp3`)} loop volume={(f) => base * ip(f / MV_FPS, [0, X]) * ip(f / MV_FPS, [len - X, len], [1, 0])} />
          </Sequence>
        );
      })}
      {tl.scenes.map((s, i) => {
        const len = s.end - s.start;
        return (
          <Sequence key={`b${i}`} from={Math.round(s.start * MV_FPS)} durationInFrames={Math.max(1, Math.round(len * MV_FPS))} layout="none">
            <Audio src={sfx(IMG[s.img].bed)} loop volume={(f) => 0.06 * ip(f / MV_FPS, [0, 1]) * ip(f / MV_FPS, [len - 1, len], [1, 0])} />
          </Sequence>
        );
      })}
      {tl.scenes.slice(1).map((s, i) => <At key={`w${i}`} t={s.start - 0.3} src={sfx(`swoosh-${(i % 3) + 1}`)} vol={0.22} dur={2} />)}
      {tl.chapters.map((c, i) => <At key={`c${i}`} t={c.t} src={sfx(`el-impact-cine-${(i % 3) + 1}`)} vol={0.28} />)}
      {tl.years.map((y, i) => <At key={`y${i}`} t={y.t} src={sfx(`sello-${(i % 3) + 1}`)} vol={0.4} dur={2} />)}
      {tl.strike.map((s, i) => <At key={`s${i}`} t={s.t1} src={sfx('sd-marcador-trazo')} vol={0.45} dur={2} />)}
      {tl.quotes.map((q, i) => <At key={`q${i}`} t={q.start} src={sfx(`el-shine-${(i % 3) + 1}`)} vol={0.2} />)}
      <At t={tl.tradition[0]} src={sfx('pergamino')} vol={0.3} dur={3} />
      <At t={tl.merge.join} src={sfx('el-reveal-1')} vol={0.35} />
      <At t={tl.split.t0 + 0.4} src={sfx('el-reveal-3')} vol={0.35} />
      <At t={tl.luke[0]} src={sfx('papel-2')} vol={0.35} dur={2} />
      <At t={tl.cta} src={sfx('el-reveal-2')} vol={0.3} />
    </>
  );
};

export const magDurationFrames = () => Math.ceil(magTimeline().duration * MV_FPS);
