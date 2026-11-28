/**
 * LUMI: la mascota de Lumbre, una velita con cara. Guía y reacciona; nunca representa a Dios.
 * La llama es su emoción: `flame` < 1 = preocupada / triste (pequeña, tiembla), > 1 = esperanza / alegría (grande, brilla).
 * Origen local = entre los pies; el cuerpo de cera va de y −470 a −120 (la llama sube hasta ~−640).
 * Mismo oficio que la mascota del vídeo de visas (ojos brillantes, luz de borde, sombra de contacto), paleta Lumbre.
 */
import React from 'react';

export type LumiPose = 'nervous' | 'shrug' | 'proud' | 'pray' | 'point' | 'sad';

const C = {
  waxHi: '#FFF8E8',
  wax: '#F3E3C2',
  waxLo: '#CDB284',
  limb: '#1B2A44',
  limbHi: '#34507E',
  brass: '#E2B65A',
  brassLo: '#9A7128',
  ink: '#3A2412',
  cream: '#FFF6E2',
};

export const LumiDefs: React.FC = () => (
  <defs>
    <linearGradient id="lu-wax" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={C.waxLo} />
      <stop offset="0.18" stopColor={C.wax} />
      <stop offset="0.42" stopColor={C.waxHi} />
      <stop offset="0.75" stopColor={C.wax} />
      <stop offset="1" stopColor="#B89866" />
    </linearGradient>
    <linearGradient id="lu-top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFDF6" />
      <stop offset="1" stopColor={C.wax} />
    </linearGradient>
    <linearGradient id="lu-rim" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stopColor="#FFC56B" stopOpacity={0.55} />
      <stop offset="0.14" stopColor="#FFC56B" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="lu-brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE3A0" />
      <stop offset="0.45" stopColor={C.brass} />
      <stop offset="1" stopColor={C.brassLo} />
    </linearGradient>
    <radialGradient id="lu-hand" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.7" stopColor="#FFF1D6" />
      <stop offset="1" stopColor="#D9C29A" />
    </radialGradient>
    <linearGradient id="lu-shoe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F5C451" />
      <stop offset="1" stopColor="#A8741E" />
    </linearGradient>
    <radialGradient id="lu-eye" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.8" stopColor="#F6F1E8" />
      <stop offset="1" stopColor="#D6C8AE" />
    </radialGradient>
    <radialGradient id="lu-iris" cx="0.45" cy="0.4" r="0.6">
      <stop offset="0" stopColor="#D99A3A" />
      <stop offset="0.55" stopColor="#7A4A18" />
      <stop offset="1" stopColor="#2A1606" />
    </radialGradient>
    <radialGradient id="lu-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFE6A8" stopOpacity={0.75} />
      <stop offset="0.4" stopColor="#FFB84D" stopOpacity={0.25} />
      <stop offset="1" stopColor="#FFB84D" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="lu-flame" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#FF7A1A" />
      <stop offset="1" stopColor="#FFB13B" />
    </linearGradient>
    <linearGradient id="lu-flame2" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#FFC03D" />
      <stop offset="1" stopColor="#FFE07A" />
    </linearGradient>
    <linearGradient id="lu-drop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#E6F6FF" />
      <stop offset="1" stopColor="#7CC4F2" />
    </linearGradient>
    <filter id="lu-soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
  </defs>
);

const Hand: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 25}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.92} fill="url(#lu-hand)" stroke="#BFA57A" strokeWidth={2} />
    <ellipse cx={-r * 0.32} cy={-r * 0.38} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.9} />
  </g>
);

const Arm: React.FC<{d: string}> = ({d}) => (
  <>
    <path d={d} stroke={C.limb} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={C.limbHi} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} transform="translate(-3 -3)" />
  </>
);

const Shoe: React.FC<{x: number; flip?: boolean}> = ({x, flip}) => (
  <g transform={`translate(${x} -20) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-26 4 C-26 -20 -4 -26 10 -22 C24 -18 40 -8 44 6 L44 13 L-26 13 Z" fill="url(#lu-shoe)" />
    <rect x={-28} y={8} width={74} height={11} rx={5.5} fill="#FFF6E2" />
    <ellipse cx={-10} cy={-12} rx={9} ry={4.5} fill="#fff" opacity={0.4} />
  </g>
);

const Eye: React.FC<{x: number; gx: number; gy: number; lid: number}> = ({x, gx, gy, lid}) => (
  <g transform={`translate(${x} -318)`}>
    <ellipse cx={0} cy={4} rx={36} ry={44} fill="#5A3A1A" opacity={0.25} />
    <ellipse cx={0} cy={0} rx={34} ry={42} fill="url(#lu-eye)" />
    <circle cx={gx} cy={gy} r={21} fill="url(#lu-iris)" />
    <circle cx={gx} cy={gy} r={9.5} fill="#1A0D03" />
    <circle cx={gx - 8} cy={gy - 9} r={7} fill="#fff" />
    <circle cx={gx + 7} cy={gy + 8} r={3} fill="#fff" opacity={0.8} />
    {lid > 0 && (
      <>
        <clipPath id={`lu-lid${x}`}>
          <ellipse cx={0} cy={0} rx={35} ry={43} />
        </clipPath>
        <path clipPath={`url(#lu-lid${x})`} d={`M-40 -46 H40 V${-44 + lid} Q0 ${-36 + lid + 10} -40 ${-44 + lid} Z`} fill={C.wax} />
        {lid < 84 && <path clipPath={`url(#lu-lid${x})`} d={`M-40 ${-44 + lid} Q0 ${-36 + lid + 10} 40 ${-44 + lid}`} stroke={C.ink} strokeWidth={4} fill="none" />}
        {lid >= 84 && <path d="M-28 4 Q0 18 28 4" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />}
      </>
    )}
  </g>
);

/** Llama en 3 capas que tiembla; `k` = tamaño/emoción. */
const Flame: React.FC<{k: number; t: number}> = ({k, t}) => {
  const fl = 1 + 0.06 * Math.sin(t * 13) * Math.sin(t * 7.1) + (k < 0.8 ? 0.06 * Math.sin(t * 29) : 0);
  const sway = Math.sin(t * 3.1) * 4 + (k < 0.8 ? Math.sin(t * 17) * 5 : 0);
  return (
    <g transform={`translate(0 -500) rotate(${sway}) scale(${k * fl} ${k * (2 - fl)})`}>
      <circle cx={0} cy={-70} r={170} fill="url(#lu-glow)" />
      <path d="M0 -150 C34 -104 62 -66 58 -30 C54 4 30 18 0 18 C-30 18 -54 4 -58 -30 C-62 -66 -34 -104 0 -150 Z" fill="url(#lu-flame)" />
      <path d="M2 -110 C24 -80 40 -56 38 -32 C36 -10 20 2 0 2 C-20 2 -36 -10 -38 -32 C-40 -56 -16 -80 2 -110 Z" fill="url(#lu-flame2)" />
      <path d="M1 -64 C12 -48 20 -36 19 -24 C18 -12 10 -6 0 -6 C-10 -6 -18 -12 -19 -24 C-20 -36 -9 -48 1 -64 Z" fill="#FFF8D8" />
    </g>
  );
};

export const Lumi: React.FC<{
  pose: LumiPose;
  x: number;
  y: number;
  s?: number;
  rot?: number;
  t?: number;
  /** 0..1 boca abierta (hablando). */
  open?: number;
  blink?: number;
  squash?: number;
  look?: [number, number];
  sweat?: boolean;
  /** tamaño/emoción de la llama (1 = normal). */
  flame?: number;
}> = ({pose, x, y, s = 1, rot = -3, t = 0, open = 0, blink = 0, squash = 0, look, sweat, flame}) => {
  const breathe = 1 + Math.sin(t * 4) * 0.012 - squash * 0.12;
  const widen = 1 + squash * 0.08;
  const lidFor = (base: number) => Math.max(base, blink * 90);
  const nervous = pose === 'nervous';
  const sad = pose === 'sad';
  const shrug = pose === 'shrug';
  const proud = pose === 'proud';
  const pray = pose === 'pray';
  const point = pose === 'point';
  const showSweat = sweat ?? nervous;
  const k = flame ?? (nervous ? 0.75 : sad ? 0.55 : proud ? 1.25 : pray ? 1.1 : 1);
  const gaze: [number, number] = look ?? (nervous ? [10, -6] : sad ? [0, 10] : shrug ? [-6, 2] : point ? [12, -8] : pray ? [0, -10] : [4, 2]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* sombra de contacto */}
      <ellipse cx={0} cy={2} rx={170} ry={24} fill="#020814" opacity={0.45} filter="url(#lu-soft)" />
      <ellipse cx={0} cy={0} rx={115} ry={10} fill="#020814" opacity={0.35} />

      {/* piernas + zapatos */}
      <path d="M-52 -118 Q-56 -76 -62 -36" stroke={C.limb} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d="M52 -118 Q58 -76 64 -36" stroke={C.limb} strokeWidth={18} fill="none" strokeLinecap="round" />
      <Shoe x={-72} flip />
      <Shoe x={74} />

      <g transform={`translate(0 -120) rotate(${rot}) scale(${widen} ${breathe}) translate(0 120)`}>
        {/* brazos detrás */}
        {(nervous || sad) && (
          <>
            <Arm d="M-120 -260 Q-170 -210 -166 -160" />
            <Hand x={-164} y={-152} />
          </>
        )}
        {shrug && (
          <>
            <Arm d="M-120 -280 Q-190 -290 -226 -360" />
            <Hand x={-232} y={-374} r={27} />
            <Arm d="M120 -280 Q190 -290 226 -360" />
            <Hand x={232} y={-374} r={27} />
          </>
        )}
        {proud && (
          <>
            <Arm d="M-120 -260 Q-166 -222 -126 -190" />
            <Hand x={-118} y={-186} />
            <Arm d="M120 -280 Q186 -320 198 -400" />
            <Hand x={200} y={-416} r={27} />
          </>
        )}
        {point && (
          <>
            <Arm d="M-120 -260 Q-166 -222 -126 -190" />
            <Hand x={-118} y={-186} />
          </>
        )}

        {/* soporte de latón */}
        <ellipse cx={0} cy={-118} rx={160} ry={30} fill="url(#lu-brass)" />
        <ellipse cx={0} cy={-126} rx={140} ry={20} fill={C.brassLo} opacity={0.55} />
        <path d="M-160 -118 Q0 -80 160 -118" stroke="#FFE3A0" strokeWidth={3} fill="none" opacity={0.7} />

        {/* cuerpo de cera */}
        <rect x={-125} y={-470} width={250} height={350} rx={46} fill="url(#lu-wax)" />
        <rect x={-125} y={-470} width={250} height={350} rx={46} fill="url(#lu-rim)" />
        {/* chorreones */}
        {[
          [-82, 78],
          [24, 50],
          [92, 104],
        ].map(([dx, len], i) => (
          <path key={i} d={`M${dx - 14} -462 L${dx - 14} ${-462 + len} a14 14 0 0 0 28 0 L${dx + 14} -462 Z`} fill="#FFF9EC" opacity={0.95} />
        ))}
        <ellipse cx={0} cy={-466} rx={124} ry={24} fill="url(#lu-top)" />
        <ellipse cx={0} cy={-464} rx={84} ry={13} fill="#E9D3A6" opacity={0.7} />
        <rect x={-120} y={-440} width={26} height={300} rx={13} fill="#fff" opacity={0.22} />
        {/* mecha */}
        <path d="M0 -470 Q4 -486 0 -502" stroke="#2A1A0C" strokeWidth={6} fill="none" strokeLinecap="round" />

        {/* cara */}
        <ellipse cx={-74} cy={-258} rx={22} ry={11} fill="#FF8FA3" opacity={0.45} />
        <ellipse cx={74} cy={-258} rx={22} ry={11} fill="#FF8FA3" opacity={0.45} />
        <Eye x={-46} gx={gaze[0]} gy={gaze[1]} lid={lidFor(pray ? 90 : shrug ? 14 : sad ? 18 : 0)} />
        <Eye x={46} gx={gaze[0]} gy={gaze[1]} lid={lidFor(pray ? 90 : shrug ? 6 : sad ? 18 : 0)} />
        {/* cejas */}
        {(nervous || sad) && (
          <>
            <path d="M-80 -382 Q-54 -386 -24 -400" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M24 -400 Q54 -386 80 -382" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
          </>
        )}
        {shrug && (
          <>
            <path d="M-80 -376 Q-54 -382 -24 -378" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M22 -394 Q50 -410 80 -398" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
          </>
        )}
        {(proud || point || pray) && (
          <>
            <path d="M-78 -386 Q-52 -398 -24 -388" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M24 -388 Q52 -398 78 -386" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
          </>
        )}
        {/* boca */}
        {open > 0.12 ? (
          <g transform="translate(0 -244)">
            <ellipse cx={0} cy={0} rx={nervous ? 26 : 30} ry={5 + 22 * open} fill="#5A1A10" stroke={C.ink} strokeWidth={5} />
            {open > 0.35 && <ellipse cx={0} cy={2 + 13 * open} rx={13} ry={4 + 6 * open} fill="#FF7F7F" />}
          </g>
        ) : nervous ? (
          <g transform="translate(0 -244)">
            <rect x={-36} y={-13} width={72} height={26} rx={12} fill="#fff" stroke={C.ink} strokeWidth={5} />
            <path d="M-36 0 H36 M-18 -13 V13 M0 -13 V13 M18 -13 V13" stroke={C.ink} strokeWidth={3} />
          </g>
        ) : sad ? (
          <path d="M-24 -236 Q0 -254 24 -236" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        ) : shrug ? (
          <path d="M-26 -244 q13 -9 26 0 q13 9 26 0" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        ) : pray ? (
          <path d="M-16 -246 Q0 -234 16 -246" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        ) : (
          <g transform="translate(0 -250)">
            <path d="M-32 -8 Q0 32 32 -8 Z" fill="#5A1A10" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-13 11 Q0 4 13 11 Q8 18 0 18 Q-8 18 -13 11Z" fill="#FF7F7F" />
          </g>
        )}

        {/* brazos delante */}
        {nervous && (
          <>
            <Arm d="M120 -260 Q170 -250 166 -290 Q160 -318 130 -326" />
            <Hand x={124} y={-326} />
          </>
        )}
        {sad && (
          <>
            <Arm d="M120 -260 Q166 -222 162 -170" />
            <Hand x={160} y={-160} />
          </>
        )}
        {pray && (
          <>
            <Arm d="M-120 -250 Q-90 -190 -14 -206" />
            <Arm d="M120 -250 Q90 -190 14 -206" />
            <ellipse cx={0} cy={-214} rx={26} ry={34} fill="url(#lu-hand)" stroke="#BFA57A" strokeWidth={2} />
            <path d="M0 -246 V-184" stroke="#BFA57A" strokeWidth={2.5} />
          </>
        )}
        {point && (
          <>
            <Arm d="M120 -280 Q200 -300 236 -380" />
            <Hand x={242} y={-394} r={26} />
            <path d="M250 -414 L272 -452" stroke={C.limb} strokeWidth={12} strokeLinecap="round" />
          </>
        )}

        {/* gota de sudor */}
        {showSweat && (
          <g transform="translate(-100 -440) rotate(-12)">
            <path d="M0 -32 C10 -15 19 -4 19 9 a19 19 0 0 1 -38 0 C-19 -4 -10 -15 0 -32Z" fill="url(#lu-drop)" stroke="#4FA3DB" strokeWidth={2} />
            <ellipse cx={-6} cy={6} rx={5} ry={8} fill="#fff" opacity={0.85} />
          </g>
        )}

        {/* llama (encima de todo) */}
        <Flame k={k} t={t} />
      </g>
    </g>
  );
};
