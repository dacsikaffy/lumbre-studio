/**
 * Vídeo largo 16:9 — "Cada Mujer que Dios Usó en la Biblia, Explicada en 10 Minutos" (study/longform/REPORT.md).
 * No es un pase de diapositivas:
 *   · cada retrato se corta en "planos" (general → cara → detalle → paneo) que cambian en los límites de frase (≥ 4.5 s)
 *   · tarjeta de nombre por mujer (número, nombre, "La que…", libro), barra de progreso con las 10 caras
 *   · citas bíblicas en tarjeta grande con su referencia; cadena familiar Rahab → Booz → … → David
 *   · gancho con cortes por frase, re-gancho "faltan 3", repaso en cortes rápidos, rejilla que pasa de gris a color
 *   · música por capítulos con fundidos, ambiente por escena, whooshes / impactos / brillos
 * Guion: guiones/largo-mujeres-dios-uso.txt (copiado en mujeresScript.ts). Voz: public/largo-mujeres.mp3 (tensada).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {INTRO, buildPrayerTimeline, type PhraseTiming} from '../prayer/PrayerVideo';
import type {NarrationAnalysis} from '../engine/narration';
import analysisJson from '../data/narration/largo-mujeres.json';
import {MUJERES_SCRIPT} from './mujeresScript';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['600'], subsets: ['latin'], ital: ['1']} as never);
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['700', '800', '900'], subsets: ['latin']});
const {fontFamily: ANTON} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});

export const WV_FPS = 30;
const END_HOLD = 3.5;
const GOLD = '#ffd23f';
const ip = (t: number, i: [number, number], o: [number, number] = [0, 1]) => interpolate(t, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9 ]/g, '').trim();

/* ── las 10 mujeres ── */
type P = [number, number];
type Woman = {id: string; name: string; line: string; tag: string; ref: string; face: P; detail: P; detail2?: P; bed: string; music: string};
export const W: Woman[] = [
  {id: 'sara', name: 'Sara', line: 'Sara.', tag: 'La que esperó 25 años', ref: 'Génesis 18', face: [0.47, 0.38], detail: [0.86, 0.32], bed: 'bed-campamento-noche', music: 'esperanza-crece'},
  {id: 'agar', name: 'Agar', line: 'Agar.', tag: 'La que Dios vio', ref: 'Génesis 16', face: [0.5, 0.4], detail: [0.18, 0.74], detail2: [0.3, 0.18], bed: 'bed-desierto-viento', music: 'esperanza-crece'},
  {id: 'rahab', name: 'Rahab', line: 'Rahab.', tag: 'La que fue perdonada', ref: 'Josué 2', face: [0.52, 0.3], detail: [0.34, 0.66], detail2: [0.45, 0.22], bed: 'bed-puerta-ciudad', music: 'viaje-travesia'},
  {id: 'debora', name: 'Débora', line: 'Débora.', tag: 'La que se levantó', ref: 'Jueces 4', face: [0.47, 0.37], detail: [0.7, 0.3], bed: 'bed-montana-viento', music: 'viaje-travesia'},
  {id: 'rut', name: 'Rut', line: 'Rut.', tag: 'La que se quedó', ref: 'Rut 1', face: [0.5, 0.33], detail: [0.68, 0.63], bed: 'bed-amanecer', music: 'amanecer'},
  {id: 'ana', name: 'Ana', line: 'Ana.', tag: 'La que oró en silencio', ref: '1 Samuel 1', face: [0.47, 0.37], detail: [0.42, 0.68], detail2: [0.15, 0.45], bed: 'bed-templo-eco', music: 'amanecer'},
  {id: 'abigail', name: 'Abigail', line: 'Abigail.', tag: 'La que habló con sabiduría', ref: '1 Samuel 25', face: [0.47, 0.37], detail: [0.25, 0.16], detail2: [0.82, 0.86], bed: 'bed-montana-viento', music: 'viaje-travesia'},
  {id: 'ester', name: 'Ester', line: 'Ester.', tag: 'La que se arriesgó', ref: 'Ester 4', face: [0.5, 0.42], detail: [0.5, 0.2], bed: 'bed-sala-piedra', music: 'maravilla-milagro'},
  {id: 'maria', name: 'María', line: 'María.', tag: 'La que dijo que sí', ref: 'Lucas 1', face: [0.5, 0.34], detail: [0.47, 0.76], detail2: [0.1, 0.15], bed: 'bed-casa-humilde', music: 'maravilla-milagro'},
  {id: 'magdalena', name: 'María Magdalena', line: 'María Magdalena.', tag: 'La primera en verlo resucitado', ref: 'Juan 20', face: [0.47, 0.42], detail: [0.17, 0.6], detail2: [0.15, 0.1], bed: 'bed-amanecer', music: 'maravilla-milagro'},
];
const img = (id: string) => staticFile(`longform/mujeres/${id}.png`);

/* ── citas: fragmento del guion → referencia ── */
const QUOTES: [string, string][] = [
  ['alguna cosa difícil', 'Génesis 18:14'],
  ['el Dios que me ve', 'Génesis 16:13'],
  ['no vas conmigo', 'Jueces 4:8'],
  ['dondequiera que tú fueres', 'Rut 1:16'],
  ['He derramado mi alma', '1 Samuel 1:15'],
  ['Por este niño oraba', '1 Samuel 1:27'],
  ['te envió hoy a mi encuentro', '1 Samuel 25:32'],
  ['para esta hora', 'Ester 4:14'],
  ['si perezco, que perezca', 'Ester 4:16'],
  ['la sierva del Señor', 'Lucas 1:38'],
  ['¡Raboni!', 'Juan 20:16'],
];
const RECAP_VERB: Record<string, string> = {sara: 'esperó', agar: 'fue vista', rahab: 'fue perdonada', debora: 'se levantó', rut: 'se quedó', ana: 'oró', abigail: 'habló con sabiduría', ester: 'se arriesgó', maria: 'dijo que sí', magdalena: 'vio la victoria'};

/* ── línea de tiempo ── */
type Ph = PhraseTiming & {text: string};
type Shot = {start: number; from: P; to: P; z0: number; z1: number};
type Section = {w: number; start: number; end: number; shots: Shot[]};
type TL = {
  phrases: Ph[];
  duration: number;
  hookEnd: number;
  sections: Section[];
  rehook: [number, number];
  recap: [number, number];
  recapCuts: {t: number; w: number}[];
  ninguna: number;
  todas: number;
  prayer: [number, number];
  cta: number;
  quotes: {start: number; end: number; text: string; ref: string}[];
  hook: number[];
};

const analysis = analysisJson as unknown as NarrationAnalysis;
let cache: TL | null = null;
export const womenTimeline = (): TL => {
  if (cache) return cache;
  const raw = buildPrayerTimeline({id: 'largo-mujeres', title: '', mood: 'dawn', text: MUJERES_SCRIPT, narration: 'largo-mujeres.mp3', analysis} as never);
  const lines = MUJERES_SCRIPT.trim().split(/\n/).map((l) => l.trim()).filter(Boolean);
  const phrases: Ph[] = raw.phrases.map((p, i) => ({
    text: lines[i] ?? '',
    start: p.start - INTRO,
    end: p.end - INTRO,
    words: p.words.map((w) => ({...w, at: w.at - INTRO, end: w.end - INTRO})),
  }));
  const idx = (pred: (t: string) => boolean, from = 0) => phrases.findIndex((p, i) => i >= from && pred(p.text));
  const narrEnd = analysis.durationSec;
  const duration = narrEnd + END_HOLD;
  const rehookI = idx((t) => t.startsWith('Y antes de conocer'));
  const recapI = idx((t) => t.startsWith('Sara esperó'));
  const prayerI = idx((t) => t.startsWith('Oremos juntos'));
  const ctaI = idx((t) => t.startsWith('Si crees que Dios'));
  const starts = W.map((w) => idx((t) => t === w.line));
  const sections: Section[] = W.map((w, k) => {
    const s = phrases[starts[k]].start;
    const nextI = k === 6 ? rehookI : k === 9 ? recapI : starts[k + 1];
    const e = phrases[nextI].start;
    // planos: cambian en el inicio de frase cuando el plano actual lleva ≥ 4.5 s
    const cuts = [s];
    for (let i = starts[k] + 1; i < nextI; i++) if (phrases[i].start - cuts[cuts.length - 1] >= 4.5) cuts.push(phrases[i].start);
    const f = w.face;
    const plan: Omit<Shot, 'start'>[] = [
      {from: [0.5, 0.5], to: [0.5, 0.46], z0: 1.04, z1: 1.14},
      {from: [f[0], f[1] + 0.04], to: f, z0: 1.4, z1: 1.55},
      {from: w.detail, to: [w.detail[0] + 0.03, w.detail[1] - 0.02], z0: 1.7, z1: 1.85},
      {from: [f[0] - 0.12, f[1]], to: [f[0] + 0.08, f[1]], z0: 1.28, z1: 1.32},
      {from: f, to: f, z0: 1.75, z1: 1.95},
      {from: w.detail2 ?? [0.5, 0.3], to: w.detail2 ?? [0.5, 0.36], z0: 1.5, z1: 1.62},
      {from: [0.5, 0.5], to: f, z0: 1.12, z1: 1.3},
    ];
    const shots = cuts.map((c, j) => ({start: c, ...plan[j % plan.length]}));
    return {w: k, start: s, end: e, shots};
  });
  // repaso: un corte por cada nombre dicho
  const recapEnd = phrases[recapI + 4]?.start ?? phrases[prayerI].start;
  const recapCuts: {t: number; w: number}[] = [];
  for (let i = recapI; i < recapI + 4; i++) {
    const ws = phrases[i].words;
    for (let x = 0; x < ws.length; x++) {
      const a = fold(ws[x].text);
      const b = fold(ws[x + 1]?.text ?? '');
      let k = -1;
      if (a === 'maria' && b === 'magdalena') k = 9;
      else if (a === 'maria') k = 8;
      else if (a !== 'magdalena') k = W.findIndex((w) => fold(w.name) === a);
      if (k >= 0 && !recapCuts.some((c) => c.w === k)) recapCuts.push({t: ws[x].at - 0.05, w: k});
    }
  }
  const quotes = phrases
    .map((p) => {
      const q = QUOTES.find(([frag]) => p.text.includes(frag));
      return q ? {start: p.start - 0.1, end: p.end + 0.5, text: p.text, ref: q[1]} : null;
    })
    .filter(Boolean) as TL['quotes'];
  const ningunaI = idx((t) => t.startsWith('Ninguna era perfecta'), recapI);
  const todasW = phrases[ningunaI].words.find((w) => fold(w.text) === 'todas');
  cache = {
    phrases,
    duration,
    hookEnd: sections[0].start,
    sections,
    rehook: [phrases[rehookI].start, sections[7].start],
    recap: [phrases[recapI].start, recapEnd],
    recapCuts,
    ninguna: phrases[ningunaI].start,
    todas: todasW?.at ?? phrases[ningunaI].start + 1.5,
    prayer: [phrases[prayerI].start, phrases[ctaI].start],
    cta: phrases[ctaI].start,
    quotes,
    hook: phrases.slice(0, starts[0]).map((p) => p.start),
  };
  return cache;
};

/* ── piezas visuales ── */
const clampC = (c: number, z: number) => Math.min(1 - 0.5 / z, Math.max(0.5 / z, c));
const Cam: React.FC<{id: string; c: P; z: number; filter?: string}> = ({id, c, z, filter}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img
      src={img(id)}
      style={{
        width: '100%', height: '100%', objectFit: 'cover', filter,
        transform: `scale(${z}) translate(${((0.5 - clampC(c[0], z)) * 100).toFixed(3)}%, ${((0.5 - clampC(c[1], z)) * 100).toFixed(3)}%)`,
      }}
    />
  </AbsoluteFill>
);

const shotAt = (sh: Shot, t: number, end: number): {c: P; z: number} => {
  const k = ease((t - sh.start) / Math.max(1, end - sh.start)) * 0.85 + ((t - sh.start) / Math.max(1, end - sh.start)) * 0.15;
  return {c: [sh.from[0] + (sh.to[0] - sh.from[0]) * k, sh.from[1] + (sh.to[1] - sh.from[1]) * k], z: sh.z0 + (sh.z1 - sh.z0) * k};
};

const SectionView: React.FC<{s: Section; t: number}> = ({s, t}) => {
  const w = W[s.w];
  let i = s.shots.findIndex((sh, j) => t >= sh.start && t < (s.shots[j + 1]?.start ?? Infinity));
  if (i < 0) i = 0;
  const cur = s.shots[i];
  const curEnd = s.shots[i + 1]?.start ?? s.end;
  const prev = i > 0 ? s.shots[i - 1] : null;
  const fade = prev ? ip(t, [cur.start, cur.start + 0.45]) : 1;
  const a = shotAt(cur, t, curEnd);
  const b = prev ? shotAt(prev, t, cur.start + 0.45) : null;
  return (
    <AbsoluteFill>
      {b && fade < 1 ? <Cam id={w.id} c={b.c} z={b.z} /> : null}
      <AbsoluteFill style={{opacity: fade}}>
        <Cam id={w.id} c={a.c} z={a.z} />
      </AbsoluteFill>
      {/* destello suave en cada corte */}
      {prev ? <AbsoluteFill style={{background: '#fff4dc', opacity: 0.18 * (1 - ip(t, [cur.start, cur.start + 0.35])) * (t >= cur.start ? 1 : 0), mixBlendMode: 'screen'}} /> : null}
    </AbsoluteFill>
  );
};

/** Tarjeta de nombre al empezar cada mujer. */
const NameCard: React.FC<{k: number; t0: number; t: number}> = ({k, t0, t}) => {
  const w = W[k];
  const d = t - t0;
  if (d < 0 || d > 3.6) return null;
  const inA = ease(d / 0.5);
  const out = ip(d, [3.0, 3.6], [1, 0]);
  return (
    <AbsoluteFill style={{opacity: out}}>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(8,5,2,${0.85 * inA}) 0%, rgba(8,5,2,${0.6 * inA}) 38%, rgba(8,5,2,0) 70%)`}} />
      <div style={{position: 'absolute', left: 110, top: 300, transform: `translateX(${(1 - inA) * -80}px)`, opacity: inA}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: '0.3em', color: '#ffffffcc'}}>
          {String(k + 1).padStart(2, '0')} <span style={{color: GOLD}}>/ 10</span>
        </div>
        <div style={{fontFamily: ANTON, fontSize: w.name.length > 8 ? 170 : 230, lineHeight: 1, color: GOLD, textTransform: 'uppercase', textShadow: `${outline('#120a04', 8)}, 0 14px 40px rgba(0,0,0,0.7)`, marginTop: 8}}>{w.name}</div>
        <div style={{width: 560 * ease((d - 0.25) / 0.6), height: 4, background: GOLD, margin: '22px 0 20px'}} />
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 58, color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,0.8)', opacity: ip(d, [0.4, 0.9])}}>{w.tag}</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 44, color: '#ffe7a8', marginTop: 10, opacity: ip(d, [0.7, 1.2])}}>{w.ref}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Barra de progreso: las 10 caras arriba a la derecha. */
const Tracker: React.FC<{cur: number; t: number; show: number}> = ({cur, show}) => (
  <div style={{position: 'absolute', right: 48, top: 40, display: 'flex', gap: 10, opacity: show}}>
    {W.map((w, k) => {
      const done = k < cur;
      const now = k === cur;
      const size = now ? 76 : 54;
      return (
        <div key={w.id} style={{width: size, height: size, borderRadius: '50%', overflow: 'hidden', border: `${now ? 4 : 2}px solid ${now ? GOLD : done ? '#ffffffaa' : '#ffffff40'}`, boxShadow: now ? `0 0 22px ${GOLD}99` : '0 4px 12px rgba(0,0,0,0.5)', alignSelf: 'center'}}>
          <Img src={img(w.id)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${w.face[0] * 100}% ${w.face[1] * 100}%`, transform: 'scale(2.2)', filter: k > cur ? 'grayscale(1) brightness(0.55)' : undefined}} />
        </div>
      );
    })}
  </div>
);

/** Subtítulo de la frase actual, palabra en oro. */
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

/** Cita bíblica grande. */
const QuoteCard: React.FC<{q: TL['quotes'][number]; t: number}> = ({q, t}) => {
  const a = ip(t, [q.start, q.start + 0.35]) * ip(t, [q.end - 0.1, q.end + 0.3], [1, 0]);
  const m = q.text.match(/[«"“¿¡].*$/);
  const body = (m ? m[0] : q.text).replace(/^["“«]|["”»]$/g, '');
  const size = body.length > 70 ? 66 : body.length > 40 ? 80 : 104;
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 58%, rgba(6,4,2,0.82) 0%, rgba(6,4,2,0.55) 55%, rgba(6,4,2,0.25) 100%)'}} />
      <div style={{position: 'absolute', left: 220, right: 220, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `scale(${0.96 + 0.04 * a})`}}>
        <div style={{fontFamily: SERIF, fontSize: 200, lineHeight: 0.6, color: GOLD, opacity: 0.85}}>“</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: size, lineHeight: 1.15, color: '#fff7e6', textShadow: '0 6px 30px rgba(0,0,0,0.9)', textWrap: 'balance'}}>{body}</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: '0.2em', color: GOLD, marginTop: 30, textTransform: 'uppercase'}}>{q.ref}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Cadena familiar de Rut. */
const FamilyChain: React.FC<{t: number; t0: number; t1: number; t2: number}> = ({t, t0, t1, t2}) => {
  if (t < t0 - 0.2 || t > t1 + 0.6) return null;
  const a = ip(t, [t0, t0 + 0.3]) * ip(t, [t1, t1 + 0.5], [1, 0]);
  const chain = ['Rahab', 'Booz + Rut', 'Obed', 'Isaí', 'Rey David'];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', gap: 18, opacity: a}}>
      {chain.map((c, i) => {
        const at = i < 2 ? t0 + i * 0.35 : t2 + (i - 2) * 0.35;
        const on = ip(t, [at, at + 0.3]);
        return (
          <React.Fragment key={c}>
            {i ? <div style={{fontFamily: ANTON, fontSize: 54, color: GOLD, opacity: on, alignSelf: 'center'}}>→</div> : null}
            <div style={{fontFamily: ANTON, fontSize: 54, color: i === 4 ? GOLD : '#fff', padding: '10px 26px', borderRadius: 14, background: 'rgba(10,6,2,0.75)', border: `2px solid ${i === 4 ? GOLD : '#ffffff55'}`, opacity: on, transform: `translateY(${(1 - on) * 20}px)`, textTransform: 'uppercase'}}>{c}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Rejilla de las 10 (gancho, repaso, oración). */
const Grid: React.FC<{t: number; gray: number; zoom?: number; blur?: number; lit?: number}> = ({gray, zoom = 1, blur = 0, lit = 0}) => (
  <AbsoluteFill style={{transform: `scale(${zoom})`, filter: `grayscale(${gray}) brightness(${1 - 0.35 * gray}) blur(${blur}px)`}}>
    {W.map((w, k) => (
      <div key={w.id} style={{position: 'absolute', left: (k % 5) * 384, top: Math.floor(k / 5) * 540, width: 382, height: 538, overflow: 'hidden'}}>
        <Img src={img(w.id)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(w.face[0] - 0.5) * 2.2 * 100 + 50}% 50%`}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: ANTON, fontSize: w.name.length > 8 ? 40 : 52, color: GOLD, textTransform: 'uppercase', textShadow: outline('#120a04', 4)}}>{w.id === 'magdalena' ? 'Magdalena' : w.name}</div>
      </div>
    ))}
    {lit ? <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,220,150,${0.35 * lit}), rgba(255,220,150,0) 60%)`, mixBlendMode: 'screen'}} /> : null}
  </AbsoluteFill>
);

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

/* ── gancho ── */
const HOOK_SHOTS: {id: string | 'grid' | 'mystery'; c?: P; z?: [number, number]}[] = [
  {id: 'grid'},
  {id: 'sara', c: [0.47, 0.38], z: [1.25, 1.4]},
  {id: 'agar', c: [0.5, 0.4], z: [1.3, 1.45]},
  {id: 'rahab', c: [0.45, 0.4], z: [1.15, 1.3]},
  {id: 'ester', c: [0.5, 0.42], z: [1.1, 1.3]},
  {id: 'grid'},
  {id: 'mystery'},
];

const Hook: React.FC<{tl: TL; t: number}> = ({tl, t}) => {
  let i = tl.hook.findIndex((s, j) => t >= s && t < (tl.hook[j + 1] ?? Infinity));
  if (i < 0) i = 0;
  const shot = HOOK_SHOTS[Math.min(i, HOOK_SHOTS.length - 1)];
  const s0 = tl.hook[i] ?? 0;
  const s1 = tl.hook[i + 1] ?? tl.hookEnd;
  const k = ip(t, [s0, s1]);
  const flash = 1 - ip(t, [s0, s0 + 0.3]);
  let body: React.ReactNode;
  if (shot.id === 'grid') {
    const title = i === 5;
    body = (
      <>
        <Grid t={t} gray={title ? 0 : 0.85} zoom={1.08 - 0.06 * k} blur={title ? 3 : 0} />
        {title ? (
          <AbsoluteFill style={{background: 'rgba(8,5,2,0.6)', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
            <div style={{fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: '#fff', textTransform: 'uppercase', textShadow: outline('#120a04', 7), transform: `scale(${0.9 + 0.1 * ease(k * 4)})`}}>Cada mujer que</div>
            <div style={{fontFamily: ANTON, fontSize: 190, lineHeight: 1, color: GOLD, textTransform: 'uppercase', textShadow: outline('#120a04', 8), transform: `scale(${0.9 + 0.1 * ease(k * 4 - 0.3)})`}}>Dios usó</div>
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#fff', marginTop: 20, letterSpacing: '0.12em'}}>EN LA BIBLIA · EXPLICADA EN 10 MINUTOS</div>
          </AbsoluteFill>
        ) : null}
      </>
    );
  } else if (shot.id === 'mystery') {
    body = (
      <>
        <Cam id="magdalena" c={[0.47, 0.42]} z={1.2 + 0.15 * k} filter={`brightness(${0.25 + 0.25 * k}) blur(${10 - 6 * k}px)`} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: ANTON, fontSize: 320, color: GOLD, opacity: 0.85, textShadow: '0 0 60px rgba(255,200,80,0.6)'}}>?</div>
        </AbsoluteFill>
      </>
    );
  } else {
    const [z0, z1] = shot.z!;
    body = <Cam id={shot.id} c={shot.c!} z={z0 + (z1 - z0) * k} />;
  }
  return (
    <AbsoluteFill>
      {body}
      <AbsoluteFill style={{background: '#fff4dc', opacity: 0.25 * flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/* ── vídeo ── */
export const WomenVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const tl = womenTimeline();
  const phrase = tl.phrases.find((p) => t >= p.start - 0.1 && t < p.end + 0.45) ?? null;
  const secI = tl.sections.findIndex((s) => t >= s.start && t < s.end);
  const sec = secI >= 0 ? tl.sections[secI] : null;
  const quote = tl.quotes.find((q) => t >= q.start && t < q.end + 0.3) ?? null;
  const isName = phrase ? W.some((w) => w.line === phrase.text) : false;
  const inRehook = t >= tl.rehook[0] && t < tl.rehook[1];
  const inRecap = t >= tl.recap[0] && t < tl.prayer[0];
  const inPrayer = t >= tl.prayer[0] && t < tl.cta;
  const inCta = t >= tl.cta;
  const trackerCur = sec ? sec.w : inRehook ? 7 : -1;
  // cadena familiar: frase con "bisabuela"
  const bis = tl.phrases.find((p) => p.text.includes('bisabuela'));
  const booz = tl.phrases.find((p) => p.text.includes('Te acuerdas de Booz'));

  let scene: React.ReactNode = null;
  if (t < tl.hookEnd) scene = <Hook tl={tl} t={t} />;
  else if (sec) scene = <SectionView s={sec} t={t} />;
  else if (inRehook) {
    const k = ip(t, tl.rehook);
    scene = (
      <AbsoluteFill style={{background: '#070503'}}>
        <AbsoluteFill style={{filter: 'brightness(0.35) blur(2px)'}}>
          <Cam id="abigail" c={[0.47, 0.37]} z={1.3 + 0.1 * k} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', gap: 60}}>
          {[7, 8, 9].map((w, i) => {
            const on = ip(t, [tl.rehook[0] + 0.6 + i * 0.5, tl.rehook[0] + 1.1 + i * 0.5]);
            return (
              <div key={w} style={{width: 330, height: 440, borderRadius: 24, overflow: 'hidden', border: `3px solid ${GOLD}88`, opacity: on, transform: `translateY(${(1 - on) * 40}px)`, boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
                <Img src={img(W[w].id)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(W[w].face[0] - 0.5) * 2.4 * 100 + 50}% 50%`, filter: 'grayscale(0.9) brightness(0.6)'}} />
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontFamily: ANTON, fontSize: 110, color: GOLD, textTransform: 'uppercase', textShadow: outline('#120a04', 6), opacity: ip(t, [tl.rehook[0] + 2, tl.rehook[0] + 2.5])}}>Faltan 3</div>
      </AbsoluteFill>
    );
  } else if (inRecap) {
    if (t < tl.ninguna) {
      const ci = tl.recapCuts.findIndex((c, j) => t >= c.t && t < (tl.recapCuts[j + 1]?.t ?? tl.ninguna));
      const c = tl.recapCuts[Math.max(0, ci)];
      const w = W[c?.w ?? 0];
      const d = t - (c?.t ?? t);
      scene = (
        <AbsoluteFill>
          <Cam id={w.id} c={w.face} z={1.35 + 0.08 * d} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(8,5,2,0.85) 100%)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 210, textAlign: 'center', transform: `scale(${1.08 - 0.08 * ease(d / 0.3)})`}}>
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: '0.25em', color: '#fff', textTransform: 'uppercase'}}>{w.name}</div>
            <div style={{fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: GOLD, textTransform: 'uppercase', textShadow: outline('#120a04', 7)}}>{RECAP_VERB[w.id]}</div>
          </div>
          <AbsoluteFill style={{background: '#fff4dc', opacity: 0.3 * (1 - ip(d, [0, 0.25])), mixBlendMode: 'screen'}} />
        </AbsoluteFill>
      );
    } else {
      const color = ip(t, [tl.todas, tl.todas + 0.6]);
      scene = (
        <AbsoluteFill>
          <Grid t={t} gray={1 - color} zoom={1 + 0.05 * ip(t, [tl.ninguna, tl.prayer[0]])} lit={color} />
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: `rgba(8,5,2,${0.45 - 0.2 * color})`}}>
            <div style={{fontFamily: ANTON, fontSize: 120, color: '#fff', textTransform: 'uppercase', textShadow: outline('#120a04', 6), opacity: ip(t, [tl.ninguna, tl.ninguna + 0.4])}}>Ninguna era perfecta.</div>
            <div style={{fontFamily: ANTON, fontSize: 170, color: GOLD, textTransform: 'uppercase', textShadow: `${outline('#120a04', 8)}, 0 0 50px rgba(255,200,80,${0.5 * color})`, opacity: color, transform: `scale(${1.15 - 0.15 * color})`}}>Todas fueron elegidas.</div>
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
  } else if (inPrayer || inCta) {
    const k = ip(t, [tl.prayer[0], tl.duration]);
    scene = (
      <AbsoluteFill style={{background: '#0a0603'}}>
        <AbsoluteFill style={{opacity: 0.8}}>
          <Grid t={t} gray={0.15} zoom={1.12 + 0.08 * k} blur={7} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, rgba(255,200,120,${0.25 + 0.05 * Math.sin(t * 2.1)}) 0%, rgba(10,6,3,0.55) 65%)`}} />
      </AbsoluteFill>
    );
  }

  // velo para que el subtítulo se lea
  const showCaption = !quote && !isName && !(inRecap && t < tl.prayer[0]) && !inCta;
  const ctaA = ip(t, [tl.cta, tl.cta + 0.5]);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {scene}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(${110 + 20 * Math.sin(t * 0.05)}deg, rgba(255,170,80,0) 30%, rgba(255,170,80,${0.07 + 0.04 * Math.sin(t * 0.3)}) 50%, rgba(255,170,80,0) 70%)`, mixBlendMode: 'screen'}} />
      <Motes t={t} />
      {sec ? <NameCard k={sec.w} t0={sec.start} t={t} /> : null}
      {booz ? <FamilyChain t={t} t0={booz.start} t1={(bis?.end ?? booz.end + 8) + 0.5} t2={bis?.start ?? booz.end + 6} /> : null}
      {quote ? <QuoteCard q={quote} t={t} /> : null}
      {trackerCur >= 0 ? <Tracker cur={trackerCur} t={t} show={sec ? ip(t, [sec.start + 3.2, sec.start + 3.8]) : 1} /> : null}
      {showCaption ? <Caption p={phrase} t={t} /> : null}
      {inCta ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: ctaA}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#fff', letterSpacing: '0.08em'}}>SI CREES QUE DIOS TAMBIÉN TE ELIGIÓ, ESCRIBE:</div>
          <div style={{fontFamily: ANTON, fontSize: 220, color: GOLD, textTransform: 'uppercase', textShadow: `${outline('#120a04', 9)}, 0 0 60px rgba(255,200,80,0.5)`, transform: `scale(${0.92 + 0.08 * ease((t - tl.cta) / 0.6)})`}}>Dios me eligió</div>
        </AbsoluteFill>
      ) : null}
      <Grain frame={frame} />
      <AbsoluteFill style={{background: '#000', opacity: ip(t, [tl.duration - 1.2, tl.duration])}} />
      <WomenAudio tl={tl} />
    </AbsoluteFill>
  );
};

/* ── sonido ── */
const sfx = (n: string) => staticFile(`audio/sfx/gen/${n}.mp3`);
const At: React.FC<{t: number; src: string; vol: number; dur?: number}> = ({t, src, vol, dur = 4}) => (
  <Sequence from={Math.max(0, Math.round(t * WV_FPS))} durationInFrames={Math.round(dur * WV_FPS)} layout="none">
    <Audio src={src} volume={vol} />
  </Sequence>
);
const WomenAudio: React.FC<{tl: TL}> = ({tl}) => {
  // música por capítulos: [inicio, fin, pista]
  const chapters: [number, number, string][] = [[0, tl.hookEnd, 'revelacion']];
  for (const s of tl.sections) chapters.push([s.start, s.end, W[s.w].music]);
  chapters.push([tl.rehook[0], tl.rehook[1], 'misterio']);
  chapters.sort((a, b) => a[0] - b[0]);
  chapters.push([tl.recap[0], tl.prayer[0], 'triunfo']);
  chapters.push([tl.prayer[0], tl.duration, 'reflexion-final']);
  // fusiona capítulos seguidos con la misma pista
  const merged: [number, number, string][] = [];
  for (const c of chapters) {
    const last = merged[merged.length - 1];
    if (last && last[2] === c[2] && Math.abs(last[1] - c[0]) < 0.5) last[1] = c[1];
    else merged.push([...c]);
  }
  const X = 1.2; // fundido
  return (
    <>
      <Audio src={staticFile('largo-mujeres.mp3')} />
      {merged.map(([a, b, track], i) => {
        const from = Math.max(0, a - X / 2);
        const len = b - from + X / 2;
        const base = track === 'triunfo' ? 0.16 : track === 'revelacion' ? 0.17 : 0.13;
        return (
          <Sequence key={i} from={Math.round(from * WV_FPS)} durationInFrames={Math.round(len * WV_FPS)} layout="none">
            <Audio src={staticFile(`audio/music/gen/${track}.mp3`)} loop volume={(f) => base * ip(f / WV_FPS, [0, X]) * ip(f / WV_FPS, [len - X, len], [1, 0])} />
          </Sequence>
        );
      })}
      {/* ambiente de cada escena */}
      {tl.sections.map((s) => (
        <Sequence key={`bed${s.w}`} from={Math.round(s.start * WV_FPS)} durationInFrames={Math.round((s.end - s.start) * WV_FPS)} layout="none">
          <Audio src={sfx(W[s.w].bed)} loop volume={(f) => 0.07 * ip(f / WV_FPS, [0, 1]) * ip(f / WV_FPS, [s.end - s.start - 1, s.end - s.start], [1, 0])} />
        </Sequence>
      ))}
      {/* gancho: un golpe por corte, brillo en el título */}
      {tl.hook.slice(1).map((h, i) => (
        <At key={`h${i}`} t={h - 0.05} src={sfx(i === 4 ? 'luz-revelacion' : `swoosh-${(i % 3) + 1}`)} vol={i === 4 ? 0.35 : 0.3} />
      ))}
      <At t={tl.hook[5] ?? 0} src={sfx('el-impact-cine-1')} vol={0.3} />
      {/* tarjetas de nombre */}
      {tl.sections.map((s, i) => (
        <React.Fragment key={`c${i}`}>
          <At t={s.start - 0.35} src={sfx(`swoosh-${(i % 3) + 1}`)} vol={0.32} />
          <At t={s.start} src={sfx(`el-impact-cine-${(i % 3) + 1}`)} vol={0.22} />
        </React.Fragment>
      ))}
      {/* cortes de plano: roce suave */}
      {tl.sections.flatMap((s) => s.shots.slice(1).map((sh, j) => <At key={`s${s.w}-${j}`} t={sh.start - 0.1} src={sfx('sv-roce-tela')} vol={0.08} dur={1.5} />))}
      {/* citas: brillo */}
      {tl.quotes.map((q, i) => (
        <At key={`q${i}`} t={q.start} src={sfx(`el-shine-${(i % 3) + 1}`)} vol={0.22} />
      ))}
      {/* re-gancho, repaso, "todas fueron elegidas" */}
      <At t={tl.rehook[0] - 0.2} src={sfx('sub-drop')} vol={0.3} />
      <At t={tl.rehook[1] - 3} src={sfx('riser-3s')} vol={0.22} />
      {tl.recapCuts.map((c, i) => (
        <At key={`r${i}`} t={c.t} src={sfx(`swoosh-${(i % 3) + 1}`)} vol={0.26} dur={1.5} />
      ))}
      <At t={tl.todas - 0.1} src={sfx('el-subdrop-1')} vol={0.35} />
      <At t={tl.todas} src={sfx('campana-cielo')} vol={0.25} dur={6} />
      <At t={tl.cta} src={sfx('el-reveal-2')} vol={0.3} />
    </>
  );
};

export const womenDurationFrames = () => Math.ceil(womenTimeline().duration * WV_FPS);
