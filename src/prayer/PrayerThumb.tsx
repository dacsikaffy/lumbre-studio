/**
 * MINIATURA de oración (1280×720): el mismo paisaje, 2–3 palabras grandes (lo que se lee en el móvil) y un
 * rótulo pequeño. Sin fechas ni recortes de imágenes: el contraste con los canales de oración de siempre.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {Landscape} from './Landscape';
import type {PrayerDef} from './PrayerVideo';

const {fontFamily: SERIF} = loadCormorant('normal', {weights: ['600', '700'], subsets: ['latin']});
const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['700'], subsets: ['latin']});

export const PrayerThumb: React.FC<{def: PrayerDef}> = ({def}) => {
  const big = def.thumb?.big ?? def.title;
  const kicker = def.thumb?.kicker ?? 'ORACIÓN';
  return (
    <AbsoluteFill style={{backgroundColor: '#0d0b1c'}}>
      <div style={{position: 'absolute', width: 1920, height: 1080, transform: 'scale(0.6667)', transformOrigin: '0 0'}}>
        <Landscape mood={def.mood} t={6} duration={200} />
      </div>
      <div style={{position: 'absolute', left: 610, right: 40, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.28em', color: '#f2c98a', marginBottom: 14}}>{kicker}</div>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 132, lineHeight: 0.98, whiteSpace: 'pre-line', color: '#fff6e6', textShadow: '0 6px 40px rgba(0,0,0,0.6)'}}>{big}</div>
      </div>
      <div style={{position: 'absolute', top: 30, left: 38, fontFamily: SERIF, fontWeight: 700, fontSize: 26, letterSpacing: '0.3em', color: '#efdcbc'}}>LUMBRE</div>
    </AbsoluteFill>
  );
};
