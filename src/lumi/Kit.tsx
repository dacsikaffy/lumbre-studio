/**
 * Piezas de la serie de Lumi (explicativos verticales 1080×1920): escenario, barra de marca, título-gancho,
 * burbuja de chat, etiquetas SEÑAL ROJA / VERDE, tarjeta de versículo, pegatina "LA CLAVE" y subtítulos.
 * Paleta Lumbre: azul noche, crema, oro de vela; rojo y verde solo para las señales.
 */
import React from 'react';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';

const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['600', '700', '800', '900'], subsets: ['latin', 'latin-ext']});
const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['600', '700'], subsets: ['latin'], ital: ['1']} as never);
export const LF = SANS;

export const LC = {navy: '#0E1A2E', navy2: '#1B2A44', gold: '#F5C451', cream: '#FFF6E2', ink: '#14223A', red: '#E0303F', green: '#23A35A'};

/** Cuarto acogedor de noche: pared azul, ventana con luna desenfocada, lámpara, mesa de madera donde está Lumi (y ≈ 1330). */
export const LumiScene: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="ls-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0A1426" />
        <stop offset="0.4" stopColor="#16284A" />
        <stop offset="0.72" stopColor="#22385E" />
        <stop offset="1" stopColor="#0B1528" />
      </linearGradient>
      <radialGradient id="ls-lamp" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFC86B" stopOpacity={0.55} />
        <stop offset="1" stopColor="#FFC86B" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="ls-night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1A2C55" />
        <stop offset="1" stopColor="#3B4F7E" />
      </linearGradient>
      <linearGradient id="ls-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#B98654" />
        <stop offset="0.35" stopColor="#8E6038" />
        <stop offset="1" stopColor="#5E3C20" />
      </linearGradient>
      <linearGradient id="ls-front" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4A2F19" />
        <stop offset="1" stopColor="#120B05" />
      </linearGradient>
      <radialGradient id="ls-glow" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stopColor="#FFB85C" stopOpacity={0.28} />
        <stop offset="1" stopColor="#FFB85C" stopOpacity={0} />
      </radialGradient>
      <filter id="ls-dof" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
      <filter id="ls-bokeh" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
      <filter id="ls-shadow" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#020814" floodOpacity="0.55" />
      </filter>
    </defs>
    <rect width={1080} height={1920} fill="url(#ls-wall)" />
    {/* fondo desenfocado: ventana con luna, estantería, lámpara */}
    <g filter="url(#ls-dof)">
      <rect x={620} y={520} width={380} height={520} rx={10} fill="url(#ls-night)" />
      <circle cx={850} cy={650} r={52} fill="#F4E9CC" />
      <circle cx={872} cy={638} r={46} fill="#2B3F6C" />
      {[[700, 600], [760, 840], [930, 900], [680, 960]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill="#F4E9CC" opacity={0.8} />
      ))}
      <path d="M810 520 V1040 M620 780 H1000" stroke="#0E1A2E" strokeWidth={18} />
      <rect x={612} y={512} width={396} height={536} rx={12} fill="none" stroke="#0E1A2E" strokeWidth={20} />
      <rect x={40} y={640} width={300} height={22} fill="#3A2614" />
      <rect x={40} y={860} width={300} height={22} fill="#3A2614" />
      {[60, 110, 150, 210, 250].map((x, i) => (
        <rect key={i} x={x} y={560 + (i % 2) * 20} width={36} height={80 - (i % 2) * 20} fill={['#7B3B3B', '#2F4F7A', '#8A6B2E', '#3E6B4F', '#6E4A7A'][i]} />
      ))}
      <path d="M180 760 L240 860 L120 860 Z" fill="#E8D3A8" />
    </g>
    <circle cx={180} cy={820} r={260} fill="url(#ls-lamp)" opacity={0.7 + 0.05 * Math.sin(t * 2)} />
    <ellipse cx={540} cy={1000} rx={640} ry={560} fill="url(#ls-glow)" />
    {/* mesa (enfocada, aquí está Lumi) */}
    <g filter="url(#ls-shadow)">
      <path d="M40 1300 L1040 1300 L1080 1380 L0 1380 Z" fill="url(#ls-wood)" />
      <rect x={0} y={1380} width={1080} height={560} fill="url(#ls-front)" />
      <rect x={0} y={1380} width={1080} height={6} fill="#D9A86A" opacity={0.5} />
    </g>
    <path d="M40 1300 L1040 1300" stroke="#F3D3A0" strokeWidth={3} opacity={0.6} />
    {/* bokeh cálido en primer plano */}
    {[
      [70, 300, 48, '#FFD08A', 0.32],
      [1010, 430, 60, '#FFC56B', 0.28],
      [980, 1200, 38, '#FFD08A', 0.22],
      [90, 1230, 30, '#9CC3FF', 0.22],
    ].map(([x, y, r, c, o], i) => (
      <circle key={i} cx={x as number} cy={(y as number) + Math.sin(t * 0.8 + i) * 6} r={r as number} fill={c as string} opacity={o as number} filter="url(#ls-bokeh)" />
    ))}
  </svg>
);

/** Barra de marca arriba: velita + LUMBRE. */
export const BrandBar: React.FC = () => (
  <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12}}>
    <svg width={30} height={40} viewBox="-20 -36 40 54">
      <path d="M0 -34 C8 -24 13 -16 12 -9 C11 -2 6 1 0 1 C-6 1 -11 -2 -12 -9 C-13 -16 -8 -24 0 -34 Z" fill="#FFB13B" />
      <path d="M0 -20 C4 -14 6 -10 5 -6 C5 -3 3 -1 0 -1 C-3 -1 -5 -3 -5 -6 C-6 -10 -3 -14 0 -20 Z" fill="#FFF3C4" />
      <rect x={-9} y={3} width={18} height={14} rx={3} fill="#F3E3C2" />
    </svg>
    <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: '0.32em', color: LC.cream}}>LUMBRE</div>
  </div>
);

/** Título-gancho: líneas blancas; las partes entre [corchetes] van en caja de color. */
export const HookTitle: React.FC<{lines: string[]; top?: number; p?: number; color?: string}> = ({lines, top = 210, p = 1, color = LC.gold}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 26}px) scale(${0.96 + 0.04 * p})`}}>
    {lines.map((l, i) => (
      <div key={i} style={{fontFamily: SANS, fontWeight: 900, fontSize: 74, lineHeight: 1.12, color: '#fff', textShadow: '0 6px 18px rgba(0,0,0,0.5)'}}>
        {l.split(/(\[[^\]]+\])/).map((part, k) =>
          part.startsWith('[') ? (
            <span key={k} style={{display: 'inline-block', background: color, color: LC.ink, padding: '0 18px 4px', borderRadius: 14, transform: 'rotate(-1.5deg)', margin: '4px 0', textShadow: 'none', boxShadow: '0 10px 24px rgba(0,0,0,0.35)'}}>
              {part.slice(1, -1)}
            </span>
          ) : (
            <span key={k}>{part}</span>
          ),
        )}
      </div>
    ))}
  </div>
);

/** Burbuja de chat (lo que "él/ella" escribe). */
export const ChatBubble: React.FC<{who: string; text: string; x: number; y: number; w?: number; p?: number; tone?: 'neutral' | 'red' | 'green'}> = ({who, text, x, y, w = 600, p = 1, tone = 'neutral'}) => {
  const ring = tone === 'red' ? LC.red : tone === 'green' ? LC.green : 'rgba(0,0,0,0)';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, p * 1.4), transform: `scale(${0.6 + 0.4 * easeBack(p)})`, transformOrigin: '10% 100%'}}>
      <div style={{background: '#fff', borderRadius: 34, padding: '22px 30px 26px', boxShadow: '0 22px 40px rgba(2,8,20,0.45)', border: `5px solid ${ring}`}}>
        <div style={{display: 'inline-block', fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: '0.12em', color: '#fff', background: LC.ink, borderRadius: 10, padding: '5px 12px', marginBottom: 10}}>{who}</div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, lineHeight: 1.18, color: LC.ink}}>{text}</div>
      </div>
      <svg width={60} height={40} style={{position: 'absolute', left: 60, bottom: -32}}>
        <path d="M0 0 L60 0 L8 38 Z" fill="#fff" />
      </svg>
    </div>
  );
};

const easeBack = (p: number) => {
  const c = 1.7;
  const x = Math.max(0, Math.min(1, p));
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

/** Etiqueta 🚩 SEÑAL ROJA / ✅ SEÑAL VERDE (o cualquier texto) que entra con rebote. */
export const FlagLabel: React.FC<{kind: 'red' | 'green'; text?: string; x: number; y: number; p?: number; rot?: number}> = ({kind, text, x, y, p = 1, rot = -4}) => {
  const bg = kind === 'red' ? LC.red : LC.green;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 1.5), transform: `rotate(${rot}deg) scale(${0.4 + 0.6 * easeBack(p)})`, transformOrigin: '0% 50%'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, background: bg, color: '#fff', borderRadius: 18, padding: '12px 26px 12px 16px', fontFamily: SANS, fontWeight: 900, fontSize: 42, letterSpacing: '0.06em', boxShadow: '0 14px 28px rgba(0,0,0,0.4)', border: '4px solid rgba(255,255,255,0.9)'}}>
        <span style={{display: 'inline-flex', width: 46, height: 46, borderRadius: 23, background: '#fff', color: bg, alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900}}>{kind === 'red' ? '✕' : '✓'}</span>
        {text ?? (kind === 'red' ? 'SEÑAL ROJA' : 'SEÑAL VERDE')}
      </div>
    </div>
  );
};

/** Tarjeta de versículo: crema, barra de oro, chip con la cita. */
export const VerseCard: React.FC<{text: string; ref_: string; x: number; y: number; w?: number; p?: number}> = ({text, ref_, x, y, w = 820, p = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 40}px) scale(${0.92 + 0.08 * p})`}}>
    <div style={{display: 'flex', background: '#FFF8EA', borderRadius: 26, overflow: 'hidden', boxShadow: '0 24px 44px rgba(2,8,20,0.5)'}}>
      <div style={{width: 18, background: `linear-gradient(${LC.gold}, #C98A1C)`}} />
      <div style={{padding: '26px 34px 30px'}}>
        <div style={{display: 'inline-block', fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: '0.14em', color: '#8A5A12', background: '#F7E3B0', borderRadius: 10, padding: '6px 14px'}}>{ref_}</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 58, lineHeight: 1.12, color: '#2A1A0C', marginTop: 12}}>{text}</div>
      </div>
    </div>
  </div>
);

/** Pegatina inclinada "LA CLAVE". */
export const Sticker: React.FC<{text: string; x: number; y: number; p?: number; rot?: number}> = ({text, x, y, p = 1, rot = 8}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 1.6), transform: `rotate(${rot}deg) scale(${0.3 + 0.7 * easeBack(p)})`}}>
    <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 46, letterSpacing: '0.1em', color: LC.ink, background: `linear-gradient(${LC.gold}, #E3A92E)`, padding: '10px 28px', borderRadius: 8, boxShadow: '0 12px 24px rgba(0,0,0,0.45)', border: '4px solid #FFF1C4'}}>{text}</div>
  </div>
);

/** Subtítulo cinético: frase actual, palabras clave en oro (las que van entre *asteriscos*). */
export const Caption: React.FC<{text: string; y?: number; p?: number}> = ({text, y = 1500, p = 1}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', opacity: p, fontFamily: SANS, fontWeight: 900, fontSize: 62, lineHeight: 1.14, color: '#fff', WebkitTextStroke: '9px rgba(8,12,22,0.9)', paintOrder: 'stroke fill', textShadow: '0 8px 20px rgba(0,0,0,0.5)'}}>
    {text.split(/(\*[^*]+\*)/).map((s, i) => (s.startsWith('*') ? <span key={i} style={{color: LC.gold}}>{s.slice(1, -1)}</span> : <span key={i}>{s}</span>))}
  </div>
);
