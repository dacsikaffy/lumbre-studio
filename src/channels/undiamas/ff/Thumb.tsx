/**
 * Cover / thumbnail for «One second» (1080×1920). All type sits inside the centre 3:4 band (y 240–1680),
 * so the TikTok profile grid and the YouTube Shorts shelf crop keep it whole.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, MONO, SANS} from './kit';
import {FRONT, HEAD_Y, LeoStage, leoRig, still} from './Shots';
import {GURU_STAGE, GuruStageSet} from '../sets/GuruStage';
import {heldProp} from '../props/Props';
import {APT_NIGHT, NIGHT_GRADE, aptSet} from '../videos/Day47';

export const ThumbOneSecond: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <LeoStage
      offset={0}
      path={still({pos: [FRONT[0] + 0.3, HEAD_Y + 0.02, FRONT[2] + 1.45], target: [FRONT[0], HEAD_Y - 0.16, FRONT[2]], fov: 36, aperture: 0})}
      cast={() => [{at: FRONT, height: 1.75, facing: [0.35, 0, 2], rig: leoRig({face: {expr: 'doubt', gaze: [0.05, 0]}, lively: 0, headTilt: -4})}]}
    />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1000, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.82) 38%, rgba(10,11,14,0.94))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center'}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 330, lineHeight: 0.86, letterSpacing: -14, color: C.coral, textShadow: '0 14px 60px rgba(0,0,0,0.65)'}}>70%</div>
      <div style={{marginTop: 26, fontFamily: MONO, fontWeight: 700, fontSize: 52, letterSpacing: 7, color: C.text}}>GONE IN</div>
      <div style={{marginTop: 6, fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -5, lineHeight: 1, color: C.text}}>
        ONE <span style={{color: C.lime}}>SECOND.</span>
      </div>
    </div>
    <div style={{position: 'absolute', left: 72, top: 190, display: 'flex', gap: 14, alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: C.text, opacity: 0.85}}>
      <span style={{width: 18, height: 18, borderRadius: 9, background: C.lime, boxShadow: `0 0 16px ${C.lime}`}} />
      FRAME 0001
    </div>
  </AbsoluteFill>
);

/** Cover for «The dirty trick»: Leo leaning in, one eye on you; the open-loop pill is the hook (a question left open). */
export const ThumbDirtyTrick: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <LeoStage
      offset={0}
      path={still({pos: [FRONT[0] - 0.1, HEAD_Y + 0.0, FRONT[2] + 1.45], target: [FRONT[0] + 0.17, HEAD_Y - 0.2, FRONT[2]], fov: 36, aperture: 0})}
      cast={() => [{at: FRONT, height: 1.75, facing: [0.2, 0, 2], rig: leoRig({pose: 'leanIn', face: {expr: 'smug', gaze: [0.05, 0], blink: false}, lively: 0, headTilt: 3})}]}
    />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1000, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.82) 38%, rgba(10,11,14,0.94))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center'}}>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 52, letterSpacing: 7, color: C.text}}>THE</div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 250, lineHeight: 0.88, letterSpacing: -10, color: C.text, textShadow: '0 14px 60px rgba(0,0,0,0.65)'}}>DIRTY</div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 250, lineHeight: 0.88, letterSpacing: -10, color: C.lime, textShadow: '0 14px 60px rgba(0,0,0,0.65)'}}>TRICK.</div>
      <div style={{marginTop: 30, fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 5, color: C.text, opacity: 0.9}}>AMATEURS DON'T KNOW IT</div>
    </div>
    <div style={{position: 'absolute', left: 72, top: 190, display: 'flex', gap: 14, alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: C.text, opacity: 0.85}}>
      <span style={{width: 18, height: 18, borderRadius: 9, background: C.lime, boxShadow: `0 0 16px ${C.lime}`}} />
      FRAME 0001
    </div>
    <div style={{position: 'absolute', right: 64, top: 176, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 24px', borderRadius: 18, background: 'rgba(14,15,18,0.8)', border: `3px solid ${C.lime}`, fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 2, color: C.text}}>
      <span style={{width: 46, height: 46, borderRadius: 23, border: `4px solid ${C.lime}`, color: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30}}>?</span>
      OPEN LOOP
    </div>
  </AbsoluteFill>
);

/** Cover for «Autopilot»: Leo in the aisle, smug; behind him the guru's wall after AUTO fell off, PILOT in lime. */
export const ThumbAutopilot: React.FC = () => {
  const A = GURU_STAGE.aisle as [number, number, number];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LeoStage
        set="udm-guru-stage"
        setNode={<GuruStageSet autoFall={-3} />}
        offset={0}
        grade={{brightness: 1.16, contrast: 1.05}}
        path={still({pos: [A[0] - 0.3, 1.12, A[2] + 2.1], target: [A[0] + 0.28, 1.42, A[2] - 1.0], fov: 44, aperture: 0})}
        cast={() => [
          {at: GURU_STAGE.center as [number, number, number], height: 1.78, facing: [0, 0, 2], rig: {role: 'male', rigStyle: 'udm-guru', pose: 'slump', face: {expr: 'shock', gaze: [-0.5, 0.6], blink: false}}},
          {at: A, height: 1.75, facing: [0.15, 0, 2], rig: leoRig({pose: 'armsCrossed', face: {expr: 'smug', gaze: [0.05, 0], blink: false}, lively: 0, headTilt: 3})},
        ]}
      />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1000, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.82) 38%, rgba(10,11,14,0.94))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center'}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 52, letterSpacing: 7, color: C.text}}>IT'S NOT</div>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: SANS, fontWeight: 900, fontSize: 240, lineHeight: 0.9, letterSpacing: -10, color: C.coral, textShadow: '0 14px 60px rgba(0,0,0,0.65)'}}>
          AUTO
          <div style={{position: 'absolute', left: -20, right: -20, top: '50%', height: 22, borderRadius: 11, background: C.text, transform: 'rotate(-7deg)', boxShadow: '0 6px 20px rgba(0,0,0,0.5)'}} />
        </div>
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 240, lineHeight: 0.9, letterSpacing: -10, color: C.lime, textShadow: '0 14px 60px rgba(0,0,0,0.65)'}}>PILOT.</div>
      </div>
      <div style={{position: 'absolute', left: 72, top: 190, display: 'flex', gap: 14, alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: C.text, opacity: 0.85}}>
        <span style={{width: 18, height: 18, borderRadius: 9, background: C.lime, boxShadow: `0 0 16px ${C.lime}`}} />
        FRAME 0001
      </div>
    </AbsoluteFill>
  );
};

/** «Day 47» cover: Young Leo at night, phone light on his face, the wall of 45 notes glowing behind; DAY 46 struck, DAY 47. */
export const ThumbDay47: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <LeoStage
      set="udm-apartment"
      setNode={aptSet('night', 45, 0.45)}
      offset={0}
      film={APT_NIGHT}
      grade={NIGHT_GRADE}
      path={still({pos: [0.32, 1.5, 1.45], target: [0.32, 1.38, -1.3], fov: 42, aperture: 0})}
      cast={() => [
        {
          at: [0.04, 0, -0.32],
          height: 1.75,
          facing: [0.2, 0, 2],
          held: heldProp('phone', 0, {lift: 0.4}),
          rig: {role: 'male', rigStyle: 'udm-young', pose: 'idle', face: {expr: 'determined', gaze: [0.05, 0.45], blink: false}},
        },
      ]}
    />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 960, background: 'linear-gradient(180deg, rgba(10,11,14,0), rgba(10,11,14,0.84) 40%, rgba(10,11,14,0.95))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1050, textAlign: 'center'}}>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 50, letterSpacing: 7, color: C.text}}>I ALMOST QUIT ON</div>
      <div style={{position: 'relative', display: 'inline-block', fontFamily: SANS, fontWeight: 900, fontSize: 210, lineHeight: 0.95, letterSpacing: -8, color: C.coral, textShadow: '0 14px 60px rgba(0,0,0,0.65)'}}>
        DAY 46
        <div style={{position: 'absolute', left: -20, right: -20, top: '50%', height: 20, borderRadius: 10, background: C.text, transform: 'rotate(-6deg)', boxShadow: '0 6px 20px rgba(0,0,0,0.5)'}} />
      </div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 210, lineHeight: 0.95, letterSpacing: -8, color: C.lime, textShadow: '0 14px 60px rgba(0,0,0,0.65)'}}>DAY 47.</div>
    </div>
    <div style={{position: 'absolute', left: 60, top: 216, padding: '14px 22px', borderRadius: 16, background: 'rgba(10,11,14,0.58)', display: 'flex', gap: 16, alignItems: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 2, color: C.text}}>
      <span style={{background: C.lime, color: C.bg, padding: '3px 12px', borderRadius: 8}}>DAY 46</span>
      23:10
    </div>
  </AbsoluteFill>
);
