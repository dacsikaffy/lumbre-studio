/**
 * EFECTOS de un solo disparo para los momentos clave (dentro de un <svg>).
 * Todos son funciones puras de `age` (segundos desde que se dispara) → deterministas.
 *
 *   <Effect kind="shatter" x={540} y={900} age={(frame - hitFrame) / fps} color="#E0F2FE" />
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useSvgId} from '../utils/svg';
import {loopPhase, rand, randRange} from '../utils/animation';

export type EffectKind = 'shockwave' | 'shatter' | 'sparks' | 'burst' | 'smoke';

export interface EffectProps {
  kind: EffectKind;
  x: number;
  y: number;
  /** Segundos desde el disparo (negativo = aún no). */
  age: number;
  color?: string;
  /** Escala general. */
  size?: number;
  seed?: string | number;
}

/** Cuánto dura cada efecto (s). */
export const EFFECT_DURATION: Record<EffectKind, number> = {shockwave: 0.9, shatter: 1.6, sparks: 0.8, burst: 1.4, smoke: 2.5};

const Shockwave: React.FC<EffectProps> = ({x, y, age, color = '#FFFFFF', size = 1}) => {
  const d = EFFECT_DURATION.shockwave;
  const p = age / d;
  return (
    <g>
      {[0, 0.14, 0.28].map((lag, i) => {
        const q = Math.max(0, Math.min(1, (age - lag * d) / d));
        if (q <= 0 || q >= 1) return null;
        const e = 1 - Math.pow(1 - q, 3);
        return <circle key={i} cx={x} cy={y} r={(30 + 420 * e) * size} fill="none" stroke={color} strokeWidth={(12 - i * 3) * (1 - q)} opacity={(1 - q) * (0.9 - i * 0.2)} />;
      })}
      {p < 0.25 && <circle cx={x} cy={y} r={80 * size * (1 + p * 2)} fill={color} opacity={0.5 * (1 - p / 0.25)} />}
    </g>
  );
};

const Shatter: React.FC<EffectProps> = ({x, y, age, color = '#E0F2FE', size = 1, seed = 0}) => {
  const d = EFFECT_DURATION.shatter;
  const n = 18;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + randRange(`sh-a-${seed}-${i}`, -0.2, 0.2);
        const v = randRange(`sh-v-${seed}-${i}`, 260, 620) * size;
        const px = x + Math.cos(a) * v * age;
        const py = y + Math.sin(a) * v * age + 900 * age * age;
        const r = randRange(`sh-r-${seed}-${i}`, 12, 30) * size;
        const rot = age * randRange(`sh-w-${seed}-${i}`, -540, 540);
        const o = Math.max(0, 1 - age / d);
        const k = randRange(`sh-k-${seed}-${i}`, 0.5, 1);
        return (
          <polygon
            key={i}
            points={`${r},0 ${-r * 0.6},${-r * k} ${-r * 0.4},${r * 0.8}`}
            transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${rot.toFixed(1)})`}
            fill={color}
            fillOpacity={0.55}
            stroke="#FFFFFF"
            strokeWidth={2}
            opacity={o}
          />
        );
      })}
    </g>
  );
};

const Sparks: React.FC<EffectProps> = ({x, y, age, color = '#FFE08A', size = 1, seed = 0}) => {
  const d = EFFECT_DURATION.sparks;
  const o = Math.max(0, 1 - age / d);
  return (
    <g opacity={o}>
      {Array.from({length: 16}).map((_, i) => {
        const a = randRange(`sp-a-${seed}-${i}`, 0, Math.PI * 2);
        const v = randRange(`sp-v-${seed}-${i}`, 300, 700) * size;
        const r0 = v * age * 0.6;
        const r1 = v * age;
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * r0}
            y1={y + Math.sin(a) * r0 + 300 * age * age}
            x2={x + Math.cos(a) * r1}
            y2={y + Math.sin(a) * r1 + 300 * age * age}
            stroke={rand(`sp-c-${seed}-${i}`) > 0.5 ? '#FFFFFF' : color}
            strokeWidth={4 * size}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

const Burst: React.FC<EffectProps> = ({x, y, age, color = '#FFF0C8', size = 1}) => {
  const id = useSvgId('burst');
  const d = EFFECT_DURATION.burst;
  const p = Math.min(1, age / d);
  const grow = 1 - Math.pow(1 - Math.min(1, age / 0.35), 3);
  const fade = 1 - p;
  return (
    <g opacity={fade}>
      <defs>
        <radialGradient id={id} cx={x} cy={y} r={900 * size} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={color} stopOpacity={0.95} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`rotate(${age * 20} ${x} ${y})`}>
        {Array.from({length: 18}).map((_, i) => {
          const a = (i / 18) * Math.PI * 2;
          const L = 900 * size * grow;
          const w = 0.05;
          return <polygon key={i} points={`${x},${y} ${x + L * Math.cos(a - w)},${y + L * Math.sin(a - w)} ${x + L * Math.cos(a + w)},${y + L * Math.sin(a + w)}`} fill={`url(#${id})`} />;
        })}
      </g>
      <circle cx={x} cy={y} r={160 * size * grow} fill={color} opacity={0.55} />
    </g>
  );
};

const Smoke: React.FC<EffectProps> = ({x, y, age, color = '#8A8A99', size = 1, seed = 0}) => {
  const id = useSvgId('smoke');
  const d = EFFECT_DURATION.smoke;
  return (
    <g filter={`url(#${id})`}>
      <defs>
        <filter id={id} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={14 * size} />
        </filter>
      </defs>
      {Array.from({length: 10}).map((_, i) => {
        const delay = i * 0.12;
        const a = Math.max(0, age - delay);
        if (a <= 0 || a > d) return null;
        const q = a / d;
        return (
          <circle
            key={i}
            cx={x + randRange(`sm-x-${seed}-${i}`, -60, 60) * size + Math.sin(a * 3 + i) * 20}
            cy={y - a * 260 * size}
            r={(40 + 120 * q) * size}
            fill={color}
            opacity={0.45 * Math.sin(q * Math.PI)}
          />
        );
      })}
    </g>
  );
};

const MAP: Record<EffectKind, React.FC<EffectProps>> = {shockwave: Shockwave, shatter: Shatter, sparks: Sparks, burst: Burst, smoke: Smoke};

/** Dibuja un efecto si está activo (age entre 0 y su duración). */
export const Effect: React.FC<EffectProps> = (p) => {
  if (p.age < 0 || p.age > EFFECT_DURATION[p.kind]) return null;
  const C = MAP[p.kind];
  return <C {...p} />;
};

/* ───────────── Partículas ambientales extra (nieve, pétalos, luciérnagas) ───────────── */

export const AmbientParticles: React.FC<{kind: 'snow' | 'petals' | 'fireflies'; count?: number}> = ({kind, count}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const n = count ?? (kind === 'snow' ? 90 : kind === 'petals' ? 26 : 30);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const fall = loopPhase(frame, durationInFrames, randRange(`ap-p-${kind}-${i}`, kind === 'fireflies' ? 600 : 300, kind === 'fireflies' ? 1200 : 700), rand(`ap-o-${kind}-${i}`));
        const sway = Math.sin(loopPhase(frame, durationInFrames, randRange(`ap-s-${kind}-${i}`, 120, 260), rand(`ap-so-${kind}-${i}`)) * Math.PI * 2);
        const bx = randRange(`ap-x-${kind}-${i}`, -40, 1120);
        if (kind === 'fireflies') {
          const x = bx + sway * 50;
          const y = 900 + Math.sin(fall * Math.PI * 2 + i) * 300 + randRange(`ap-y-${i}`, 0, 600);
          const tw = 0.5 + 0.5 * Math.sin(loopPhase(frame, durationInFrames, randRange(`ap-t-${i}`, 40, 90), rand(`ap-to-${i}`)) * Math.PI * 2);
          return (
            <g key={i} opacity={tw}>
              <circle cx={x} cy={y} r={14} fill="#FDE68A" opacity={0.25} />
              <circle cx={x} cy={y} r={3.5} fill="#FFFBEB" />
            </g>
          );
        }
        const y = -60 + fall * 2040;
        const x = bx + sway * (kind === 'petals' ? 70 : 24);
        if (kind === 'snow') return <circle key={i} cx={x} cy={y} r={randRange(`ap-r-${i}`, 2, 5.5)} fill="#FFFFFF" opacity={randRange(`ap-a-${i}`, 0.4, 0.9)} />;
        const rot = sway * 70 + i * 30;
        return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} transform={`rotate(${rot} ${x} ${y})`} fill={i % 3 === 0 ? '#FBCFE8' : '#F9A8D4'} opacity={0.85} />;
      })}
    </g>
  );
};
