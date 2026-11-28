/**
 * Nuevas miniaturas para rescatar "El Arca del Pacto" (CTR 2.6 % con miniaturas oscuras y texto pequeño).
 * Nuevo título: "¿Dónde Está el Arca del Pacto? El Misterio que Nadie Ha Resuelto".
 *   · A Procesión = escena luminosa y épica, sin texto (patrón del outlier de 867K del mismo tema)
 *   · B Brillo    = Arca brillante a la derecha + "¿DÓNDE ESTÁ?" enorme a la izquierda
 *   · C Cueva     = Arca escondida en una cueva + "?" gigante en oro y "586 a.C."
 * Imágenes: public/longform/arca/{procesion,brillo,cueva}.png (prompts: study/longform/prompts-arca.md).
 */
import React from 'react';
import {AbsoluteFill, Img, getStaticFiles, staticFile} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';

const {fontFamily: ANTON} = loadAnton();
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['800'], subsets: ['latin']});
const GOLD = '#ffd23f';
const outline = (c: string, w: number) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(', ');

const Plate: React.FC<{id: string; pos?: string; filter?: string}> = ({id, pos = '50% 50%', filter}) => {
  const path = `longform/arca/${id}.png`;
  return getStaticFiles().some((f) => f.name === path) ? (
    <Img src={staticFile(path)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter}} />
  ) : (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 65% 50%, #b8892a, #1a1008 70%)', alignItems: 'center', justifyContent: 'center', color: '#ffffff66', fontFamily: ANTON, fontSize: 50}}>
      {id}.png
    </AbsoluteFill>
  );
};

/** A: escena luminosa, sin texto; solo un leve realce de contraste y color. */
export const ArcaThumbProcesion: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Plate id="procesion" filter="contrast(1.08) saturate(1.15)" />
  </AbsoluteFill>
);

/** B: Arca brillante + "¿DÓNDE ESTÁ?" enorme. */
export const ArcaThumbBrillo: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Plate id="brillo" pos="70% 50%" filter="contrast(1.06) saturate(1.12) brightness(1.05)" />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,5,2,0.85) 0%, rgba(8,5,2,0.55) 34%, rgba(8,5,2,0) 55%)'}} />
    <div style={{position: 'absolute', left: 54, top: 70, fontFamily: ANTON, textTransform: 'uppercase', lineHeight: 0.92}}>
      <div style={{fontSize: 200, color: '#fff', textShadow: `${outline('#120a04', 8)}, 0 12px 34px rgba(0,0,0,0.7)`}}>¿Dónde</div>
      <div style={{fontSize: 240, color: GOLD, marginTop: 44, textShadow: `${outline('#120a04', 9)}, 0 0 40px rgba(255,200,80,0.45)`}}>está?</div>
    </div>
  </AbsoluteFill>
);

/** C: Arca en la cueva + "?" gigante. */
export const ArcaThumbCueva: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: 'scale(1.28)', transformOrigin: '82% 78%'}}>
      <Plate id="cueva" pos="70% 50%" filter="contrast(1.1) brightness(1.1)" />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(5,3,1,0.7) 0%, rgba(5,3,1,0.2) 40%, rgba(5,3,1,0) 55%)'}} />
    <div style={{position: 'absolute', left: 90, top: 40, fontFamily: ANTON, fontSize: 560, lineHeight: 1, color: GOLD, textShadow: `${outline('#120a04', 12)}, 0 0 80px rgba(255,190,60,0.6)`}}>?</div>
    <div style={{position: 'absolute', left: 70, bottom: 60, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#fff', padding: '8px 22px', background: '#c0161b', borderRadius: 8, letterSpacing: '0.04em'}}>DESAPARECIÓ · 586 a.C.</div>
  </AbsoluteFill>
);
