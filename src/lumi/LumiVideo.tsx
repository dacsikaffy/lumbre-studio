/**
 * Vídeo explicativo de Lumi (vertical 1080×1920, 30 fps). Cada línea del guion es un "golpe" visual:
 *   hook    título cinético palabra por palabra (frame 0)          loop   bucle abierto ("el último casi nadie lo nota")
 *   msg     burbuja de chat con el mensaje + número                 why    explicación (+ etiqueta SEÑAL VERDE)
 *   save    pegatina GUÁRDALO                                       rehook pantalla se oscurece, Lumi nerviosa
 *   last    el último mensaje (+ versículo en su "why")             lesson pegatina LA CLAVE
 *   cta     caja "Escribe: Confío"
 * Los mensajes ya vistos quedan como lista arriba (se guarda). La llama de Lumi crece con cada mensaje.
 * Tiempos: Whisper (npm run narration) alineado con el texto de las líneas (mismo alineador que las oraciones).
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {NarrationAnalysis} from '../engine/narration';
import {INTRO, buildPrayerTimeline, type PhraseTiming} from '../prayer/PrayerVideo';
import {Lumi, LumiDefs, type LumiPose} from './Lumi';
import {BrandBar, ChatBubble, FlagLabel, LC, LF, LumiScene, Sticker, VerseCard} from './Kit';

export const LUMI_FPS = 30;

export type LumiLine = {
  k: 'hook' | 'loop' | 'msg' | 'why' | 'why2' | 'save' | 'rehook' | 'last' | 'lesson' | 'cta';
  t: string;
  n?: number;
  quote?: string;
};

export type LumiDef = {
  id: string;
  lines: LumiLine[];
  narration: string;
  analysis: NarrationAnalysis;
  music?: string;
  musicVolume?: number;
  /** Texto pequeño fijo arriba tras el gancho (la serie). */
  series: string;
  /** Hook en 3 líneas; las partes [entre corchetes] van en caja dorada. */
  hookLines: string[];
  verse?: {text: string; ref: string};
  cta: {big: string; small?: string};
};

const ip = (t: number, i: [number, number], o: [number, number] = [0, 1]) => interpolate(t, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const lumiTimeline = (d: LumiDef) => {
  const {phrases} = buildPrayerTimeline({id: d.id, title: '', mood: 'night', text: d.lines.map((l) => l.t).join('\n'), analysis: d.analysis});
  const lines = phrases.map((p, i) => ({...d.lines[i], start: p.start - INTRO, end: p.end - INTRO, words: p.words.map((w) => ({...w, at: w.at - INTRO, end: w.end - INTRO}))}));
  const total = d.analysis.words[d.analysis.words.length - 1].end + 0.5;
  return {lines, total};
};

type TL = ReturnType<typeof lumiTimeline>['lines'];

/** Título-gancho cinético: cada palabra aparece cuando se dice. */
const KineticHook: React.FC<{hookLines: string[]; words: PhraseTiming['words']; t: number; out: number}> = ({hookLines, words, t, out}) => {
  let wi = 0;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 220, textAlign: 'center', opacity: 1 - out, transform: `translateY(${-out * 80}px) scale(${1 - out * 0.3})`}}>
      {hookLines.map((line, li) => (
        <div key={li} style={{fontFamily: LF, fontWeight: 900, fontSize: 80, lineHeight: 1.14, color: '#fff', textShadow: '0 6px 18px rgba(0,0,0,0.5)'}}>
          {line.split(/(\[[^\]]+\])/).filter(Boolean).map((part, k) => {
            const boxed = part.startsWith('[');
            const toks = (boxed ? part.slice(1, -1) : part).split(/\s+/).filter(Boolean);
            const w0 = words[Math.min(wi, words.length - 1)];
            const boxA = ip(t, [w0.at - 0.06, w0.at + 0.1]);
            const spans = toks.map((tok, x) => {
              const w = words[Math.min(wi, words.length - 1)];
              wi++;
              const a = ip(t, [w.at - 0.06, w.at + 0.1]);
              return (
                <span key={x} style={{opacity: a, display: 'inline-block', transform: `translateY(${(1 - a) * 18}px)`}}>
                  {tok}
                  {x < toks.length - 1 ? ' ' : ''}
                </span>
              );
            });
            return boxed ? (
              <span key={k} style={{display: 'inline-block', background: LC.gold, color: LC.ink, padding: '0 18px 4px', borderRadius: 14, transform: `rotate(-1.5deg) scale(${0.85 + 0.15 * boxA})`, opacity: boxA, margin: '4px 0', textShadow: 'none', boxShadow: '0 10px 24px rgba(0,0,0,0.35)'}}>
                {spans}
              </span>
            ) : (
              <span key={k}>
                {spans}{' '}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Subtítulo karaoke de la línea actual. */
const Karaoke: React.FC<{line: TL[number]; t: number; y?: number; size?: number}> = ({line, t, y = 1490, size = 60}) => {
  const a = ip(t, [line.start - 0.12, line.start + 0.08]);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', opacity: a, fontFamily: LF, fontWeight: 900, fontSize: size, lineHeight: 1.14, color: '#fff', WebkitTextStroke: '9px rgba(8,12,22,0.9)', paintOrder: 'stroke fill', textShadow: '0 8px 20px rgba(0,0,0,0.5)'}}>
      {line.words.map((w, i) => {
        const now = t >= w.at - 0.04 && t < w.end + 0.1;
        const said = t >= w.at - 0.04;
        return (
          <span key={i} style={{color: now ? LC.gold : said ? '#fff' : 'rgba(255,255,255,0.45)'}}>
            {w.text}
            {i < line.words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </div>
  );
};

/** Lista de mensajes ya vistos (arriba). */
const Checklist: React.FC<{items: {quote: string; at: number}[]; t: number}> = ({items, t}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 268, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start'}}>
    {items.map((it, i) => {
      const p = ip(t, [it.at, it.at + 0.35]);
      return (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(255,248,234,0.95)', borderRadius: 16, padding: '8px 22px 8px 10px', opacity: p, transform: `translateX(${(1 - p) * -40}px)`, boxShadow: '0 8px 18px rgba(0,0,0,0.35)'}}>
          <span style={{display: 'inline-flex', width: 40, height: 40, borderRadius: 20, background: LC.green, color: '#fff', alignItems: 'center', justifyContent: 'center', fontFamily: LF, fontWeight: 900, fontSize: 26}}>✓</span>
          <span style={{fontFamily: LF, fontWeight: 800, fontSize: 32, color: LC.ink}}>«{it.quote}»</span>
        </div>
      );
    })}
  </div>
);

export const LumiVideo: React.FC<{def: LumiDef}> = ({def: d}) => {
  const frame = useCurrentFrame();
  const t = frame / LUMI_FPS;
  const {lines, total} = lumiTimeline(d);
  const idx = Math.max(0, lines.findIndex((l, i) => t >= l.start - 0.1 && t < (lines[i + 1]?.start ?? total + 1) - 0.1));
  const cur = lines[idx];
  const msgs = lines.map((l, i) => ({...l, i})).filter((l) => l.k === 'msg' || l.k === 'last');
  const curMsg = [...msgs].reverse().find((m) => t >= m.start - 0.1);
  const lastLine = lines.find((l) => l.k === 'last');
  const rehook = lines.find((l) => l.k === 'rehook');
  const hookEnd = lines.find((l) => l.k === 'loop')?.end ?? 5;
  const inRehook = cur.k === 'rehook';
  const shownMsgs = msgs.filter((m) => t >= m.start).length;
  // bocadillo actual: desde su mensaje hasta el siguiente mensaje (se oculta en el re-gancho y en el CTA)
  const bubbleLine = curMsg && !inRehook && cur.k !== 'cta' && cur.k !== 'lesson' ? curMsg : undefined;
  const bubbleP = bubbleLine ? ip(t, [bubbleLine.start - 0.05, bubbleLine.start + 0.45]) : 0;
  const nextOf = (m: (typeof msgs)[number]) => lines.slice(m.i + 1).find((l) => l.k === 'why');
  const flagAt = bubbleLine && bubbleLine.k === 'msg' ? nextOf(bubbleLine)?.start : undefined;
  const verseAt = lastLine ? lines.slice(lines.indexOf(lastLine) + 1).find((l) => l.k === 'why')?.start : undefined;
  // lista: mensajes anteriores al actual
  const listItems = msgs.filter((m) => m.k === 'msg' && bubbleLine && m.start < bubbleLine.start).map((m) => ({quote: m.quote ?? '', at: m.start}));
  const listAll = cur.k === 'cta' || cur.k === 'lesson' || inRehook ? msgs.filter((m) => m.k === 'msg').map((m) => ({quote: m.quote ?? '', at: rehook?.start ?? m.start})) : listItems;

  // Lumi
  const pose: LumiPose =
    cur.k === 'hook' ? 'shrug' : cur.k === 'loop' ? 'point' : cur.k === 'msg' || cur.k === 'last' ? (t - cur.start < 1.1 ? 'point' : 'proud') : inRehook ? 'nervous' : cur.k === 'cta' ? 'point' : cur.k === 'save' ? 'point' : 'proud';
  const flameBase = 0.72 + 0.16 * shownMsgs;
  const flame = inRehook ? 0.7 : cur.k === 'last' || (lastLine && t >= lastLine.start) ? 1.55 : Math.min(1.4, flameBase);
  const env = d.analysis.envelopeDb;
  const ei = Math.min(env.length - 1, Math.max(0, Math.round(t * (d.analysis.fps ?? 60))));
  const level = Math.max(0, Math.min(1, (env[ei] + 46) / 34));
  const blinkPh = (t % 3.3) / 3.3;
  const blink = blinkPh > 0.95 ? Math.sin(((blinkPh - 0.95) / 0.05) * Math.PI) : 0;
  const hop = interpolate(t - cur.start, [0, 0.12, 0.3], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // cámara: pequeño empuje en cada línea
  const z = 1.0 + 0.025 * ip(t - cur.start, [0, 0.5]) + (inRehook ? 0.06 * ip(t - cur.start, [0, 1.2]) : 0);
  const origin = idx % 2 ? '38% 62%' : '55% 58%';
  const hookOut = ip(t, [hookEnd + 0.05, hookEnd + 0.45]);
  const ctaP = cur.k === 'cta' ? ip(t, [cur.start - 0.05, cur.start + 0.4]) : 0;

  return (
    <AbsoluteFill style={{background: '#0A1426', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: origin}}>
        <LumiScene t={t} />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
          <LumiDefs />
          <Lumi pose={pose} x={300} y={1340} s={1.02} t={t} open={level > 0.18 ? level : 0} blink={blink} squash={hop * 0.6} flame={flame} />
        </svg>
      </AbsoluteFill>
      {/* re-gancho: la sala se oscurece */}
      <AbsoluteFill style={{background: '#02050c', opacity: inRehook ? 0.45 * ip(t - cur.start, [0, 0.4]) : 0}} />
      <BrandBar />
      {/* gancho y, después, la serie como rótulo fijo */}
      <KineticHook hookLines={d.hookLines} words={lines[0].words} t={t} out={hookOut} />
      <div style={{position: 'absolute', top: 196, left: 0, right: 0, textAlign: 'center', opacity: hookOut, fontFamily: LF, fontWeight: 800, fontSize: 30, letterSpacing: '0.16em', color: LC.gold}}>{d.series}</div>
      <Checklist items={listAll} t={t} />
      {bubbleLine ? (
        <ChatBubble who={bubbleLine.k === 'last' ? 'EL ÚLTIMO MENSAJE' : `MENSAJE ${bubbleLine.n}`} text={`«${bubbleLine.quote}»`} x={450} y={bubbleLine.k === 'last' ? 560 : 300 + Math.max(listItems.length, 0) * 74 + 40} w={590} p={bubbleP} tone="green" />
      ) : null}
      {flagAt != null && t >= flagAt - 0.05 ? <FlagLabel kind="green" x={480} y={bubbleLine && bubbleLine.k === 'msg' ? 300 + listItems.length * 74 + 40 + 330 : 1040} p={ip(t, [flagAt - 0.05, flagAt + 0.35])} rot={-3} /> : null}
      {d.verse && verseAt != null && bubbleLine?.k === 'last' ? <VerseCard text={d.verse.text} ref_={d.verse.ref} x={440} y={930} w={600} p={ip(t, [verseAt, verseAt + 0.45])} /> : null}
      {cur.k === 'save' ? <Sticker text="GUÁRDALO" x={600} y={1130} p={ip(t, [cur.start, cur.start + 0.35])} rot={-6} /> : null}
      {cur.k === 'lesson' ? <Sticker text="LA CLAVE" x={620} y={1120} p={ip(t, [cur.start, cur.start + 0.35])} /> : null}
      {cur.k === 'cta' ? (
        <div style={{position: 'absolute', left: 470, top: 860, width: 560, textAlign: 'center', opacity: ctaP, transform: `scale(${0.7 + 0.3 * ctaP}) rotate(-2deg)`}}>
          <div style={{fontFamily: LF, fontWeight: 800, fontSize: 34, color: LC.cream, marginBottom: 10}}>Escribe:</div>
          <div style={{display: 'inline-block', fontFamily: LF, fontWeight: 900, fontSize: 96, color: LC.ink, background: `linear-gradient(${LC.gold}, #E3A92E)`, borderRadius: 24, padding: '6px 40px 12px', boxShadow: '0 18px 36px rgba(0,0,0,0.5)', border: '5px solid #FFF1C4'}}>{d.cta.big}</div>
          {d.cta.small ? <div style={{fontFamily: LF, fontWeight: 800, fontSize: 34, color: LC.cream, marginTop: 16}}>{d.cta.small}</div> : null}
        </div>
      ) : null}
      {/* subtítulos (no en el gancho ni en los mensajes: ahí el texto ya está en pantalla) */}
      {cur.k !== 'hook' && cur.k !== 'msg' && cur.k !== 'last' ? <Karaoke line={cur} t={t} size={inRehook ? 74 : 60} y={inRehook ? 640 : 1490} /> : null}

      <Audio src={staticFile(d.narration)} />
      {d.music ? <Audio src={staticFile(d.music)} volume={(f) => (d.musicVolume ?? 0.08) * ip(f / LUMI_FPS, [0, 0.8]) * ip(f / LUMI_FPS, [total - 1, total], [1, 0])} loop /> : null}
      {msgs.map((m, i) => (
        <Sequence key={`p${i}`} from={Math.max(0, Math.round((m.start - 0.02) * LUMI_FPS))} durationInFrames={30} layout="none">
          <Audio src={staticFile(`audio/sfx/gen/el-pop-${3 + (i % 4)}.mp3`)} volume={0.45} />
        </Sequence>
      ))}
      {lines
        .filter((l, i) => l.k === 'why' && lines[i - 1]?.k === 'msg')
        .map((l, i) => (
          <Sequence key={`d${i}`} from={Math.round(l.start * LUMI_FPS)} durationInFrames={30} layout="none">
            <Audio src={staticFile(`audio/sfx/gen/el-coin-ding-${1 + (i % 3)}.mp3`)} volume={0.25} />
          </Sequence>
        ))}
      {rehook ? (
        <Sequence from={Math.max(0, Math.round((rehook.start - 0.6) * LUMI_FPS))} durationInFrames={60} layout="none">
          <Audio src={staticFile('audio/sfx/gen/reverse-swell-1.mp3')} volume={0.3} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
