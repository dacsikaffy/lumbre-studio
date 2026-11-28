/**
 * Miniaturas del vídeo largo "Cada Mujer que Dios Usó en la Biblia, Explicada en 10 Minutos" (study/longform/REPORT.md).
 * 3 conceptos para "Probar y comparar" de YouTube Studio (1280×720):
 *   · Tríptico   = ESTER · RUT · MARÍA en 3 paneles con el nombre arriba (patrón de los outliers #3, #13, #32)
 *   · Rejilla 10 = las 10 mujeres con su nombre (patrón #25, 1.9M)
 *   · Heroína    = Ester grande + "DIOS LAS ELIGIÓ" (título-promesa de los Shorts)
 * Retratos: public/longform/mujeres/<id>.png (16:9, cara centrada). Si falta uno, sale un marcador de posición.
 */
import React from 'react';
import {AbsoluteFill, Img, getStaticFiles, staticFile} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';

const {fontFamily: ANTON} = loadAnton();

export const WOMEN = [
  {id: 'sara', name: 'Sara'},
  {id: 'agar', name: 'Agar'},
  {id: 'rahab', name: 'Rahab'},
  {id: 'debora', name: 'Débora'},
  {id: 'rut', name: 'Rut'},
  {id: 'ana', name: 'Ana'},
  {id: 'abigail', name: 'Abigail'},
  {id: 'ester', name: 'Ester'},
  {id: 'maria', name: 'María'},
  {id: 'magdalena', name: 'Magdalena'},
] as const;
type WomanId = (typeof WOMEN)[number]['id'];
const nameOf = (id: WomanId) => WOMEN.find((w) => w.id === id)!.name;

const GOLD = '#ffd23f';
const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');

/** Encuadre de cada retrato (object-position) por si la cara no queda centrada en la imagen de Flow. */
export type Focus = Partial<Record<WomanId, string>>;

const Portrait: React.FC<{id: WomanId; focus?: Focus; style?: React.CSSProperties}> = ({id, focus, style}) => {
  const path = `longform/mujeres/${id}.png`;
  const has = getStaticFiles().some((f) => f.name === path);
  return has ? (
    <Img src={staticFile(path)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus?.[id] ?? '50% 35%', ...style}} />
  ) : (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, #6b4a2a, #1a1008 70%)', alignItems: 'center', justifyContent: 'center', color: '#ffffff55', fontFamily: ANTON, fontSize: 40}}>
      {id}.png
    </AbsoluteFill>
  );
};

const Name: React.FC<{text: string; size: number; top?: number; bottom?: number}> = ({text, size, top, bottom}) => (
  <div
    style={{
      position: 'absolute', left: 0, right: 0, top, bottom, textAlign: 'center', fontFamily: ANTON, fontSize: size, lineHeight: 1,
      color: GOLD, textTransform: 'uppercase', letterSpacing: '0.02em',
      textShadow: `${outline('#120a04', Math.max(3, size / 16))}, 0 ${size / 14}px ${size / 5}px rgba(0,0,0,0.75)`,
    }}
  >
    {text}
  </div>
);

/** Concepto 1: tríptico ESTER · RUT · MARÍA. */
export const WomenThumbTriptych: React.FC<{ids?: WomanId[]; focus?: Focus; labels?: string[]}> = ({ids = ['ester', 'rut', 'maria'], focus, labels}) => (
  <AbsoluteFill style={{background: '#0b0704'}}>
    {ids.map((id, i) => (
      <div key={id} style={{position: 'absolute', top: 0, bottom: 0, left: i * (1280 / ids.length) + (i ? 3 : 0), width: 1280 / ids.length - (i ? 3 : 0), overflow: 'hidden'}}>
        <Portrait id={id} focus={focus} />
        {/* viñeta + luz superior para que el nombre se lea */}
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.35) 14%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 78%, rgba(0,0,0,0.45) 100%)'}} />
        <Name text={labels?.[i] ?? nameOf(id)} size={labels ? 84 : 92} top={16} />
      </div>
    ))}
  </AbsoluteFill>
);

/** Concepto 2: rejilla de las 10 (2 × 5). */
export const WomenThumbGrid: React.FC<{focus?: Focus}> = ({focus}) => (
  <AbsoluteFill style={{background: '#0b0704'}}>
    {WOMEN.map((w, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const W = 1280 / 5;
      return (
        <div key={w.id} style={{position: 'absolute', left: col * W + (col ? 2 : 0), top: row * 360 + (row ? 2 : 0), width: W - (col ? 2 : 0), height: 360 - (row ? 2 : 0), overflow: 'hidden'}}>
          <Portrait id={w.id} focus={focus} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.7) 100%)'}} />
          <Name text={w.name} size={w.name.length > 7 ? 40 : 48} bottom={12} />
        </div>
      );
    })}
  </AbsoluteFill>
);

/** Concepto 3: una heroína grande + promesa en 3 palabras. */
export const WomenThumbHero: React.FC<{id?: WomanId; line1?: string; line2?: string; focus?: Focus}> = ({id = 'ester', line1 = 'Dios las', line2 = 'eligió', focus}) => (
  <AbsoluteFill style={{background: '#0b0704'}}>
    <AbsoluteFill style={{left: 380, width: 900, overflow: 'hidden'}}>
      <Portrait id={id} focus={focus} style={{transform: 'scale(1.22)', transformOrigin: '50% 30%'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, #0b0704 0%, rgba(11,7,4,0.92) 30%, rgba(11,7,4,0.35) 52%, rgba(11,7,4,0) 66%)'}} />
    <div style={{position: 'absolute', left: 56, top: 110, width: 640, fontFamily: ANTON, textTransform: 'uppercase', lineHeight: 0.95}}>
      <div style={{fontSize: 150, color: '#ffffff', textShadow: `${outline('#120a04', 7)}, 0 10px 30px rgba(0,0,0,0.7)`}}>{line1}</div>
      <div style={{fontSize: 210, marginTop: 50, color: GOLD, textShadow: `${outline('#120a04', 9)}, 0 12px 34px rgba(0,0,0,0.7)`}}>{line2}</div>
    </div>
  </AbsoluteFill>
);
