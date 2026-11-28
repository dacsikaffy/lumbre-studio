/**
 * Miniaturas del vídeo largo de María Magdalena (study/longform/PACKAGING.md §5).
 * Título recomendado: "¿Qué Pasó Realmente con María Magdalena Después de la Resurrección? La Historia que Casi Nadie Cuenta"
 *   · A Después  = su cara + el sepulcro vacío + "¿Y DESPUÉS?" (patrón "DESAPARECIÓ" 71× / "LA HUIDA URGENTE" 189×)
 *   · B Mito     = "PROSTITUTA" tachado en rojo + "NUNCA LO FUE" (patrón "NO ERA UNA MANZANA" 107×)
 *   · C Nombre   = "MAGDALENA" enorme + cara (patrón ANA 124× / ESTER 113×)
 * Imagen: public/longform/mujeres/magdalena.png (o public/longform/magdalena/<id>.png si existe una específica).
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

const src = (id: string) => {
  const own = `longform/magdalena/${id}.png`;
  return staticFile(getStaticFiles().some((f) => f.name === own) ? own : 'longform/mujeres/magdalena.png');
};

/** A: cara + sepulcro vacío + "¿Y DESPUÉS?" a la derecha. */
export const MagThumbDespues: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: 'scale(1.15) translateX(-17%)', transformOrigin: '47% 42%'}}>
      <Img src={src('despues')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08) brightness(1.06)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(6,4,2,0.9) 0%, rgba(6,4,2,0.65) 34%, rgba(6,4,2,0) 52%)'}} />
    <div style={{position: 'absolute', right: 46, top: 150, textAlign: 'right', fontFamily: ANTON, textTransform: 'uppercase', lineHeight: 0.95}}>
      <div style={{fontSize: 150, color: '#fff', textShadow: `${outline('#120a04', 7)}, 0 10px 30px rgba(0,0,0,0.7)`}}>¿Y</div>
      <div style={{fontSize: 190, marginTop: 20, color: GOLD, textShadow: `${outline('#120a04', 9)}, 0 0 40px rgba(255,200,80,0.4)`}}>después?</div>
    </div>
  </AbsoluteFill>
);

/** B: el mito tachado. */
export const MagThumbMito: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: 'scale(1.3) translateX(-14%)', transformOrigin: '47% 40%'}}>
      <Img src={src('mito')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08) brightness(1.04)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(6,4,2,0.9) 0%, rgba(6,4,2,0.7) 36%, rgba(6,4,2,0) 56%)'}} />
    <div style={{position: 'absolute', right: 40, top: 150, width: 640, textAlign: 'center', fontFamily: ANTON, textTransform: 'uppercase'}}>
      <div style={{position: 'relative', display: 'inline-block', fontSize: 120, lineHeight: 1, color: '#fff', textShadow: outline('#120a04', 6)}}>
        Prostituta
        <div style={{position: 'absolute', left: -14, right: -14, top: '50%', height: 18, background: '#e01b22', transform: 'rotate(-7deg)', boxShadow: '0 4px 12px rgba(0,0,0,0.6)'}} />
      </div>
      <div style={{fontSize: 160, lineHeight: 1.02, color: GOLD, marginTop: 40, textShadow: `${outline('#120a04', 8)}, 0 0 40px rgba(255,200,80,0.4)`}}>Nunca<br />lo fue</div>
    </div>
  </AbsoluteFill>
);

/** C: nombre enorme. */
export const MagThumbNombre: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: 'scale(1.15)', transformOrigin: '47% 35%'}}>
      <Img src={src('nombre')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.06) brightness(1.04)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(6,4,2,0.92) 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center'}}>
      <div style={{fontFamily: ANTON, fontSize: 190, lineHeight: 0.95, color: GOLD, textTransform: 'uppercase', textShadow: `${outline('#120a04', 9)}, 0 0 40px rgba(255,200,80,0.35)`}}>Magdalena</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 42, color: '#fff', letterSpacing: '0.12em', marginTop: 6, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>LO QUE PASÓ DESPUÉS</div>
    </div>
  </AbsoluteFill>
);
