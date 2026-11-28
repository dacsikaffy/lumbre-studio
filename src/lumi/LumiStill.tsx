/** Fotogramas de aprobación del look de Lumi (dos momentos del piloto). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Lumi, LumiDefs} from './Lumi';
import {BrandBar, Caption, ChatBubble, FlagLabel, HookTitle, LumiScene, Sticker, VerseCard} from './Kit';

/** A: el gancho + la frase roja (Lumi nerviosa, llama pequeña). */
export const LumiStillA: React.FC = () => (
  <AbsoluteFill style={{background: '#0A1426'}}>
    <LumiScene t={1.2} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <LumiDefs />
      <Lumi pose="nervous" x={350} y={1340} s={1.05} t={1.2} />
    </svg>
    <BrandBar />
    <HookTitle lines={['Esta frase te dice', 'si es [la persona que Dios]', '[eligió para ti]']} />
    <ChatBubble who="ÉL TE ESCRIBE" text="«Si me amaras, no tendrías que pensarlo tanto.»" x={470} y={720} w={560} tone="red" />
    <FlagLabel kind="red" x={500} y={1110} />
    <Caption text="Suena romántico… *pero es presión.*" />
  </AbsoluteFill>
);

/** B: la respuesta buena + versículo + LA CLAVE (Lumi orgullosa, llama grande). */
export const LumiStillB: React.FC = () => (
  <AbsoluteFill style={{background: '#0A1426'}}>
    <LumiScene t={4.0} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <LumiDefs />
      <Lumi pose="proud" x={290} y={1340} s={1.05} t={4.0} />
    </svg>
    <BrandBar />
    <ChatBubble who="QUIEN DIOS ELIGIÓ" text="«Tómate tu tiempo. Aquí voy a estar.»" x={470} y={300} w={560} tone="green" />
    <FlagLabel kind="green" x={500} y={600} rot={3} />
    <VerseCard text="El amor es paciente, es bondadoso." ref_="1 CORINTIOS 13:4" x={500} y={730} w={540} />
    <Sticker text="LA CLAVE" x={600} y={1140} />
    <Caption text="El amor de Dios *nunca te presiona:* te da paz." />
  </AbsoluteFill>
);
