/**
 * 16:9 thumbnails for «YouTube Automation Doesn't Work (What Actually Does)». Two variants for YouTube's
 * thumbnail test: A = the real number (70 % gone in 1 second, 100 % AI), B = the thesis (AI isn't the skill).
 * Text complements the title, never repeats it; ≤ 5 big words; Leo's face on the right third.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, MONO, SANS} from '../ff/kit';
import {LeoStage, leoRig, still} from '../ff/Shots';
import {FRONT, leoCam} from './framing16';

const Leo: React.FC<{expr: 'shock' | 'worried' | 'smug' | 'doubt'; pose?: 'idle' | 'leanIn' | 'shrug'; fx?: number}> = ({expr, pose = 'leanIn', fx = 0.24}) => (
  <LeoStage
    offset={0}
    grade={{brightness: 1.3, contrast: 1.12, vignette: 0.35, saturation: 1.08}}
    path={still(leoCam({dist: 1.48, side: 0.35, fov: 27, frameX: fx, y: 1.4}))}
    cast={() => [{at: FRONT, height: 1.75, facing: [0.45, 0, 2], rig: leoRig({pose, face: {expr, gaze: [0.04, 0], blink: false}, lively: 0, headTilt: 4})}]}
  />
);

const Badge: React.FC = () => (
  <div style={{position: 'absolute', left: 64, top: 52, display: 'flex', gap: 12, alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.text, opacity: 0.85}}>
    <span style={{width: 16, height: 16, borderRadius: 8, background: C.lime, boxShadow: `0 0 14px ${C.lime}`}} />
    FRAME 0001
  </div>
);

const Shade: React.FC = () => <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,11,14,0.92) 0%, rgba(10,11,14,0.78) 42%, rgba(10,11,14,0) 66%)'}} />;

export const ThumbAutomationA: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <Leo expr="shock" pose="idle" />
    <Shade />
    <Badge />
    <div style={{position: 'absolute', left: 80, top: 170}}>
      <div style={{display: 'inline-block', fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 5, color: C.bg, background: C.lime, padding: '6px 20px', borderRadius: 10}}>100% AI VIDEO</div>
      <div style={{marginTop: 10, fontFamily: SANS, fontWeight: 900, fontSize: 330, lineHeight: 0.84, letterSpacing: -16, color: C.coral, textShadow: '0 18px 60px rgba(0,0,0,0.6)'}}>70%</div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 132, lineHeight: 0.95, letterSpacing: -5, color: C.text, textShadow: '0 12px 40px rgba(0,0,0,0.6)'}}>
        GONE IN
        <br />
        <span style={{color: C.lime}}>1 SECOND</span>
      </div>
    </div>
  </AbsoluteFill>
);

export const ThumbAutomationB: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <Leo expr="smug" pose="idle" fx={0.21} />
    <Shade />
    <Badge />
    <div style={{position: 'absolute', left: 80, top: 210}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 200, lineHeight: 0.88, letterSpacing: -9, color: C.text, textShadow: '0 16px 50px rgba(0,0,0,0.6)'}}>
        AI ISN'T
        <br />
        THE <span style={{color: C.lime}}>SKILL.</span>
      </div>
      <div style={{marginTop: 34, display: 'inline-flex', alignItems: 'center', gap: 18, border: `6px solid ${C.coral}`, borderRadius: 14, padding: '6px 24px', transform: 'rotate(-3deg)', fontFamily: MONO, fontWeight: 700, fontSize: 56, letterSpacing: 4, color: C.coral, background: 'rgba(14,15,18,0.7)'}}>
        AUTOMATION ✕
      </div>
    </div>
  </AbsoluteFill>
);
