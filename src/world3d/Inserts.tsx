/**
 * PLANOS DE DETALLE (insertos, fase B): primeros planos de objetos y manos que cuentan la historia sin palabras.
 * Van a pantalla completa sobre el set desenfocado (la misma luz y el mismo lugar), con empuje lento y su sonido
 * (sound3d los conoce). Tipos:
 *   phoneChat   pantalla del móvil: mensajes que llegan, "escribiendo…", "Visto ✓✓"
 *   missedCall  llamada perdida que vibra en la mesa
 *   clock       despertador digital (las 2:00 de la madrugada)
 *   ring        anillo sobre la mesa, con brillo
 *   bible       Biblia abierta: el versículo se subraya en dorado
 *   letGo       dos manos que se sueltan
 */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_FAMILY} from '../utils/fonts';
import {TOON_OUTLINE} from '../characters/ToonPerson';

export type InsertSpec =
  | {kind: 'phoneChat'; name: string; messages: {from: 'me' | 'them'; text: string; at: number}[]; typing?: [number, number]; seenAt?: number}
  | {kind: 'missedCall'; name: string; at?: number}
  | {kind: 'clock'; time: string}
  | {kind: 'ring'}
  | {kind: 'bible'; ref: string; text: string; underlineAt?: number}
  | {kind: 'letGo'; at?: number};

const O = TOON_OUTLINE;
const GLASS = '#FBE0EE';
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pop = (t: number, at: number, d = 0.22) => {
  const p = clamp01((t - at) / d);
  return p <= 0 ? 0 : 1 + Math.sin(p * Math.PI) * 0.08 * (1 - p) - (1 - p) * (1 - p) * 0;
};

/** Mano de manopla (cristal) para sostener objetos en primer plano. */
const Mitten: React.FC<{x: number; y: number; r?: number; rot?: number; fill?: string}> = ({x, y, r = 70, rot = 0, fill = GLASS}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={0} rx={r} ry={r * 1.15} fill={fill} stroke={O} strokeWidth={10} />
    <ellipse cx={r * 0.35} cy={-r * 0.85} rx={r * 0.38} ry={r * 0.55} fill={fill} stroke={O} strokeWidth={9} />
    <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.18} ry={r * 0.3} fill="#FFFFFF" opacity={0.55} />
  </g>
);

const PhoneChat: React.FC<{s: Extract<InsertSpec, {kind: 'phoneChat'}>; t: number}> = ({s, t}) => {
  const shown = s.messages.filter((m) => t >= m.at);
  const typing = s.typing && t >= s.typing[0] && t < s.typing[1];
  const dots = [0, 1, 2].map((i) => 0.4 + 0.6 * Math.max(0, Math.sin(t * 7 - i * 0.9)));
  let y = 420;
  return (
    <g>
      {/* móvil */}
      <rect x={250} y={230} width={580} height={1180} rx={70} fill="#1D1530" stroke={O} strokeWidth={10} />
      <rect x={278} y={262} width={524} height={1116} rx={48} fill="#F4F1EA" />
      {/* cabecera */}
      <rect x={278} y={262} width={524} height={130} rx={48} fill="#E9E3F2" />
      <rect x={278} y={340} width={524} height={52} fill="#E9E3F2" />
      <circle cx={350} cy={326} r={36} fill="#7A4E36" stroke={O} strokeWidth={5} />
      <text x={404} y={318} fontFamily={FONT_FAMILY} fontWeight={800} fontSize={34} fill={O}>
        {s.name}
      </text>
      <text x={404} y={356} fontFamily={FONT_FAMILY} fontWeight={600} fontSize={24} fill="#6A6480">
        {typing ? 'escribiendo…' : 'en línea'}
      </text>
      {/* mensajes */}
      {shown.map((m, i) => {
        const k = pop(t, m.at);
        const lines = m.text.match(/.{1,22}(\s|$)/g) ?? [m.text];
        const h = 34 + lines.length * 40;
        const w = Math.min(420, 40 + Math.max(...lines.map((l) => l.length)) * 17);
        const x = m.from === 'me' ? 780 - w : 300;
        const top = y;
        y += h + 22;
        return (
          <g key={i} transform={`translate(${x + w / 2} ${top + h / 2}) scale(${k}) translate(${-(x + w / 2)} ${-(top + h / 2)})`} opacity={clamp01(k * 2)}>
            <rect x={x} y={top} width={w} height={h} rx={26} fill={m.from === 'me' ? '#BFE3C8' : '#FFFFFF'} stroke={O} strokeWidth={4} />
            {lines.map((l, j) => (
              <text key={j} x={x + 22} y={top + 52 + j * 40} fontFamily={FONT_FAMILY} fontWeight={600} fontSize={30} fill={O}>
                {l.trim()}
              </text>
            ))}
          </g>
        );
      })}
      {s.seenAt !== undefined && t >= s.seenAt && (
        <text x={780} y={y + 10} textAnchor="end" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={26} fill="#3B82F6" opacity={clamp01((t - s.seenAt) / 0.2)}>
          Visto ✓✓
        </text>
      )}
      {typing && (
        <g>
          <rect x={300} y={y} width={130} height={64} rx={30} fill="#FFFFFF" stroke={O} strokeWidth={4} />
          {dots.map((d, i) => (
            <circle key={i} cx={334 + i * 32} cy={y + 32} r={9} fill="#6A6480" opacity={d} />
          ))}
        </g>
      )}
      {/* manos que lo sostienen */}
      <Mitten x={235} y={1180} rot={-12} />
      <Mitten x={845} y={1180} rot={12} />
    </g>
  );
};

const MissedCall: React.FC<{s: Extract<InsertSpec, {kind: 'missedCall'}>; t: number}> = ({s, t}) => {
  const buzz = t >= (s.at ?? 0.3) && t < (s.at ?? 0.3) + 1.6;
  const jx = buzz ? Math.sin(t * 90) * 6 : 0;
  return (
    <g transform={`translate(540 980) rotate(-14) translate(${jx} 0)`}>
      <rect x={-260} y={-480} width={520} height={960} rx={60} fill="#1D1530" stroke={O} strokeWidth={10} />
      <rect x={-236} y={-454} width={472} height={908} rx={42} fill="#2B2A5A" />
      <text x={0} y={-220} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={44} fill="#F4F1EA">
        {s.name}
      </text>
      <text x={0} y={-160} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={600} fontSize={30} fill="#F87171">
        Llamada perdida
      </text>
      <circle cx={0} cy={40} r={86} fill="#F87171" stroke={O} strokeWidth={6} opacity={buzz ? 0.6 + 0.4 * Math.sin(t * 12) : 0.5} />
      <path d="M -36 30 q 36 -40 72 0" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" />
      {buzz && [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 290} -60 q ${sd * 24} 60 0 120`} stroke="#F4F1EA" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />)}
    </g>
  );
};

const Clock: React.FC<{s: Extract<InsertSpec, {kind: 'clock'}>; t: number}> = ({s, t}) => {
  const blink = Math.floor(t * 2) % 2 === 0;
  const [hh, mm] = s.time.split(':');
  return (
    <g transform="translate(540 1000)">
      <rect x={-380} y={-200} width={760} height={400} rx={60} fill="#2E2A3A" stroke={O} strokeWidth={10} />
      <rect x={-340} y={-160} width={680} height={320} rx={30} fill="#120A1E" />
      <text x={0} y={70} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={210} fill="#FF5A6A" style={{filter: 'drop-shadow(0 0 18px #FF5A6A)'}}>
        {hh}
        <tspan opacity={blink ? 1 : 0.15}>:</tspan>
        {mm}
      </text>
      <text x={300} y={140} textAnchor="end" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={34} fill="#FF5A6A" opacity={0.8}>
        AM
      </text>
    </g>
  );
};

const Ring: React.FC<{t: number}> = ({t}) => {
  const glint = (t * 0.6) % 1;
  return (
    <g transform="translate(540 1060)">
      <ellipse cx={0} cy={140} rx={360} ry={70} fill="#120A1E" opacity={0.35} />
      <ellipse cx={0} cy={0} rx={190} ry={120} fill="none" stroke="#F2C14E" strokeWidth={46} />
      <ellipse cx={0} cy={0} rx={190} ry={120} fill="none" stroke={O} strokeWidth={6} />
      <ellipse cx={0} cy={0} rx={142} ry={80} fill="none" stroke={O} strokeWidth={6} />
      <path d="M -40 -150 L 0 -210 L 40 -150 L 0 -120 Z" fill="#E6F6FF" stroke={O} strokeWidth={6} />
      <path d={`M ${-220 + glint * 440} -130 l 12 30 l 30 12 l -30 12 l -12 30 l -12 -30 l -30 -12 l 30 -12 Z`} fill="#FFFFFF" opacity={Math.sin(glint * Math.PI)} />
    </g>
  );
};

const Bible: React.FC<{s: Extract<InsertSpec, {kind: 'bible'}>; t: number}> = ({s, t}) => {
  const u = clamp01((t - (s.underlineAt ?? 1.2)) / 1.4);
  const words = s.text.match(/.{1,17}(\s|$)/g) ?? [s.text];
  return (
    <g transform="translate(540 1000) rotate(-4)">
      <path d="M -470 -330 Q -240 -380 0 -320 Q 240 -380 470 -330 L 470 330 Q 240 280 0 340 Q -240 280 -470 330 Z" fill="#F4EBD5" stroke={O} strokeWidth={10} />
      <path d="M 0 -320 L 0 340" stroke={O} strokeWidth={6} />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M -420 ${-250 + i * 62} L -60 ${-250 + i * 62}`} stroke="#B8A88A" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
      ))}
      <text x={60} y={-230} fontFamily={FONT_FAMILY} fontWeight={800} fontSize={38} fill="#8A5A2A">
        {s.ref}
      </text>
      {words.map((l, i) => (
        <g key={i}>
          <text x={60} y={-160 + i * 62} fontFamily={FONT_FAMILY} fontWeight={600} fontSize={34} fill={O}>
            {l.trim()}
          </text>
          <path d={`M 56 ${-146 + i * 62} L ${56 + 340 * clamp01(u * words.length - i)} ${-146 + i * 62}`} stroke="#F2C14E" strokeWidth={12} strokeLinecap="round" opacity={0.75} />
        </g>
      ))}
    </g>
  );
};

const LetGo: React.FC<{s: Extract<InsertSpec, {kind: 'letGo'}>; t: number}> = ({s, t}) => {
  const p = clamp01((t - (s.at ?? 0.8)) / 1.6);
  const e = p * p * (3 - 2 * p);
  return (
    <g>
      <Mitten x={430 - 260 * e} y={980 + 60 * e} r={110} rot={60 + 20 * e} fill="#CDEFF4" />
      <Mitten x={650 + 260 * e} y={980 + 40 * e} r={100} rot={-60 - 20 * e} />
    </g>
  );
};

/** Inserto a pantalla completa: fondo (set desenfocado) + objeto con empuje lento. */
export const InsertView: React.FC<{spec: InsertSpec; background: React.ReactNode}> = ({spec, background}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(t, [0, 6], [1, 1.08]);
  const drift = Math.sin(t * 1.3) * 6;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(14px) brightness(0.7)', transform: 'scale(1.1)'}}>{background}</AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 52%, rgba(0,0,0,0) 40%, rgba(10,4,20,0.5) 100%)'}} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, transform: `translate(${drift}px, 0) scale(${push})`, transformOrigin: '50% 52%'}}>
        {spec.kind === 'phoneChat' && <PhoneChat s={spec} t={t} />}
        {spec.kind === 'missedCall' && <MissedCall s={spec} t={t} />}
        {spec.kind === 'clock' && <Clock s={spec} t={t} />}
        {spec.kind === 'ring' && <Ring t={t} />}
        {spec.kind === 'bible' && <Bible s={spec} t={t} />}
        {spec.kind === 'letGo' && <LetGo s={spec} t={t} />}
      </svg>
    </AbsoluteFill>
  );
};

/** Momentos con sonido de cada inserto (segundos locales) — sound3d los usa. */
export const insertSounds = (spec: InsertSpec): {at: number; kind: 'msgIn' | 'msgOut' | 'typing' | 'buzz' | 'tick' | 'page' | 'shine' | 'cloth'}[] => {
  switch (spec.kind) {
    case 'phoneChat':
      return [
        ...spec.messages.map((m) => ({at: m.at, kind: m.from === 'me' ? ('msgOut' as const) : ('msgIn' as const)})),
        ...(spec.typing ? [{at: spec.typing[0], kind: 'typing' as const}] : []),
      ];
    case 'missedCall':
      return [{at: spec.at ?? 0.3, kind: 'buzz'}];
    case 'clock':
      return [{at: 0.2, kind: 'tick'}];
    case 'ring':
      return [{at: 0.6, kind: 'shine'}];
    case 'bible':
      return [{at: 0.1, kind: 'page'}];
    case 'letGo':
      return [{at: spec.at ?? 0.8, kind: 'cloth'}];
  }
};
