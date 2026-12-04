/**
 * FIRST FRAME explainer beats for «One second». Each beat is drawn from the global time `t` (seconds)
 * and shows ONE idea with ONE hero motion (aesthetic rule P4). Numbers are the user's real metrics.
 */
import React from "react";
import { Img, staticFile } from "remotion";
import {
  C,
  MONO,
  SANS,
  Plate,
  Roll,
  Phone,
  clamp01,
  eBack,
  eInOut,
  eOut,
  eOutExpo,
  k,
  life,
  mulberry,
} from "./kit";

const W = 1080;

/* ───────────── D · 70 % gone in one second (retention cliff) ───────────── */
export const RetentionDrop: React.FC<{ t: number; a: number; b: number }> = ({
  t,
  a,
  b,
}) => {
  const o = life(t, a, b, 0.12, 0.01);
  const X0 = 130;
  const X1 = 950;
  const Y0 = 600; // 100 %
  const Y1 = 1180; // 0 %
  const xs = (s: number) => X0 + ((X1 - X0) * s) / 5;
  const ys = (p: number) => Y1 - ((Y1 - Y0) * p) / 100;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 200; i++) {
    const s = (5 * i) / 200;
    // stays near 100 % for a blink, falls off a cliff around 0.4–1.0 s, settles at 30 %
    const p =
      s < 0.25
        ? 100 - 8 * (s / 0.25)
        : s < 1
          ? 92 - 62 * eInOut((s - 0.25) / 0.75)
          : 30 - 3 * ((s - 1) / 4);
    pts.push([xs(s), ys(p)]);
  }
  const reveal = eInOut(k(t, a + 0.06, a + 1.5));
  const n = Math.max(2, Math.round(reveal * pts.length));
  const d = pts
    .slice(0, n)
    .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(" ");
  const area = `${d} L ${pts[n - 1][0].toFixed(1)} ${Y1} L ${X0} ${Y1} Z`;
  const head = pts[n - 1];
  const slam = k(t, a + 1.44, a + 1.62);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Plate t={t} />
      <div
        style={{
          position: "absolute",
          left: X0,
          top: 450,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: 4,
          color: C.dim,
        }}
      >
        VIEWERS STILL WATCHING
      </div>
      <div
        style={{
          position: "absolute",
          right: 130,
          top: 405,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 110,
          color: head[1] > ys(60) ? C.coral : C.text,
          letterSpacing: -3,
        }}
      >
        <Roll t={t} a={a + 0.55} dur={0.85} from={100} to={30} suffix="%" />
      </div>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="rd-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.coral} stopOpacity={0.35} />
            <stop offset="100%" stopColor={C.coral} stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((s) => (
          <g key={s}>
            <line
              x1={xs(s)}
              y1={Y0}
              x2={xs(s)}
              y2={Y1}
              stroke="#fff"
              strokeOpacity={s === 1 ? 0.35 : 0.08}
              strokeDasharray={s === 1 ? "10 10" : undefined}
              strokeWidth={2}
            />
            <text
              x={xs(s)}
              y={Y1 + 52}
              fill={s === 1 ? C.text : C.dim}
              fontFamily={MONO}
              fontWeight={700}
              fontSize={30}
              textAnchor="middle"
            >
              {s}s
            </text>
          </g>
        ))}
        <line
          x1={X0}
          y1={Y1}
          x2={X1}
          y2={Y1}
          stroke="#fff"
          strokeOpacity={0.3}
          strokeWidth={3}
        />
        <path d={area} fill="url(#rd-fill)" />
        <path
          d={d}
          fill="none"
          stroke={C.coral}
          strokeWidth={10}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx={head[0]} cy={head[1]} r={14} fill={C.coral} />
        <circle
          cx={head[0]}
          cy={head[1]}
          r={30}
          fill={C.coral}
          opacity={0.25}
        />
      </svg>
      {slam > 0 && (
        <div
          style={{
            position: "absolute",
            left: xs(1) + 30,
            top: ys(30) - 230,
            transform: `scale(${1.6 - 0.6 * eOutExpo(slam)})`,
            transformOrigin: "left bottom",
            opacity: eOut(slam),
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 150,
            color: C.coral,
            letterSpacing: -4,
            textShadow: "0 10px 40px rgba(0,0,0,0.6)",
          }}
        >
          −70%
        </div>
      )}
    </div>
  );
};

/* ───────────── E · the feed: nobody owes you patience → you get ONE frame ───────────── */
const TILE_W = 300;
const TILE_H = 533;
const tilePalette = [
  ["#3A2E6E", "#E86A5A"],
  ["#1E4A5A", "#C6E07A"],
  ["#5A2A3A", "#F2B44E"],
  ["#22283A", "#8FB8FF"],
  ["#3A3A2A", "#FF8FA8"],
  ["#2A4A3A", "#F2EFE8"],
  ["#4A2A5A", "#6AD8C8"],
];
const Tile: React.FC<{ seed: number; hero?: boolean }> = ({ seed, hero }) => {
  const r = mulberry(seed * 977 + 13);
  const [bg, ac] = tilePalette[Math.floor(r() * tilePalette.length)];
  const kind = Math.floor(r() * 3);
  return (
    <div
      style={{
        width: TILE_W,
        height: TILE_H,
        borderRadius: 26,
        overflow: "hidden",
        position: "relative",
        background: `linear-gradient(160deg, ${bg}, #0B0C10)`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
      }}
    >
      {hero ? (
        <Img
          src={staticFile("undiamas/hero-frame.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : kind === 0 ? (
        <div
          style={{
            position: "absolute",
            left: 70,
            top: 150,
            width: 160,
            height: 160,
            borderRadius: 80,
            background: ac,
            opacity: 0.85,
          }}
        />
      ) : kind === 1 ? (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 40,
                top: 120 + i * 46,
                width: 220 - i * 40,
                height: 26,
                borderRadius: 13,
                background: "#fff",
                opacity: 0.75,
              }}
            />
          ))}
        </>
      ) : (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 260,
            background: `linear-gradient(0deg, ${ac}AA, transparent)`,
          }}
        />
      )}
      {!hero && (
        <>
          <div
            style={{
              position: "absolute",
              left: 24,
              bottom: 70,
              width: 150,
              height: 16,
              borderRadius: 8,
              background: "#fff",
              opacity: 0.5,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 24,
              bottom: 40,
              width: 100,
              height: 14,
              borderRadius: 7,
              background: "#fff",
              opacity: 0.3,
            }}
          />
        </>
      )}
    </div>
  );
};

export const FeedWall: React.FC<{
  t: number;
  a: number;
  stop: number;
  isolate: number;
  stamp: number;
  b: number;
}> = ({ t, a, stop, isolate, stamp, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  // scroll distance: accelerates (t^2.4) until `stop`, then a hard spring stop
  const run = stop - a;
  const u = clamp01((t - a) / run);
  const dist =
    5200 * Math.pow(u, 2.4) +
    (t > stop
      ? 60 *
        Math.sin(Math.min(1, (t - stop) / 0.35) * Math.PI) *
        Math.exp(-(t - stop) * 6)
      : 0);
  const iso = eInOut(k(t, isolate, isolate + 0.55));
  const stampK = eBack(k(t, stamp, stamp + 0.3));
  const cols = [-1, 0, 1];
  const heroRow = 12; // the tile that lands in the centre of the middle column
  const colOffset = (c: number) => (c === 0 ? 0 : c === -1 ? 180 : 360);
  const blur =
    t < stop
      ? Math.min(
          14,
          0.0045 * 5200 * 2.4 * Math.pow(u, 1.4) * (1 / Math.max(0.2, run)),
        )
      : 0;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: o,
        overflow: "hidden",
        background: C.bg,
      }}
    >
      <Plate t={t} dim={0.75} />
      {cols.map((c) => (
        <div
          key={c}
          style={{
            position: "absolute",
            left: 540 + c * (TILE_W + 30) - TILE_W / 2,
            top: 0,
            filter: `blur(${blur * (c === 0 ? 0.7 : 1)}px)`,
          }}
        >
          {Array.from({ length: 18 }, (_, i) => {
            const y =
              960 -
              TILE_H / 2 +
              (i - heroRow) * (TILE_H + 30) -
              colOffset(c) +
              5200 -
              dist;
            if (y < -TILE_H - 50 || y > 1970) return null;
            const isHero = c === 0 && i === heroRow;
            const fade = isHero ? 1 : 1 - 0.85 * iso;
            const sc = isHero ? 1 + 0.65 * iso : 1 - 0.08 * iso;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: y,
                  left: 0,
                  opacity: fade,
                  transform: `scale(${sc})`,
                  zIndex: isHero ? 2 : 1,
                }}
              >
                <Tile seed={c * 100 + i} hero={isHero} />
                {isHero && iso > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      inset: -6,
                      borderRadius: 30,
                      border: `6px solid ${C.lime}`,
                      opacity: iso,
                      boxShadow: `0 0 60px ${C.lime}66`,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      ))}
      {stampK > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 330,
            textAlign: "center",
            transform: `scale(${0.85 + 0.15 * stampK})`,
            opacity: clamp01(stampK),
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: 8,
              color: C.lime,
            }}
          >
            FRAME 0001
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 150,
              letterSpacing: -5,
              color: C.text,
              lineHeight: 1,
            }}
          >
            ONE FRAME.
          </div>
        </div>
      )}
    </div>
  );
};

/* ───────────── F · the fix: face ✓ close ✓ moving ✓ + "before 0.5 s" ruler ───────────── */
export const Checks: React.FC<{
  t: number;
  items: { label: string; at: number }[];
  b: number;
}> = ({ t, items, b }) => {
  const out = 1 - eOut(k(t, b - 0.2, b));
  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        top: 360,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        opacity: out,
      }}
    >
      {items.map((it, i) => {
        const p = eBack(k(t, it.at, it.at + 0.3));
        if (t < it.at) return null;
        return (
          <div
            key={i}
            style={{
              transform: `translateX(${-60 * (1 - p)}px) scale(${0.8 + 0.2 * p})`,
              transformOrigin: "left center",
              opacity: clamp01(p * 1.4),
              alignSelf: "flex-start",
              background: C.lime,
              color: C.bg,
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 44,
              letterSpacing: 3,
              padding: "12px 26px",
              borderRadius: 14,
              boxShadow: "0 14px 40px rgba(0,0,0,0.5)",
            }}
          >
            ✓ {it.label}
          </div>
        );
      })}
    </div>
  );
};

export const HalfSecondRuler: React.FC<{
  t: number;
  a: number;
  land: number;
  b: number;
}> = ({ t, a, land, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  if (o <= 0) return null;
  const X0 = 150;
  const X1 = 930;
  const ph = X0 + (X1 - X0) * 0.55 * eOutExpo(k(t, a + 0.15, land));
  const flash = k(t, land, land + 0.5);
  const mark = X0 + (X1 - X0) * 0.5;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: o,
        transform: "translateY(330px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 1060,
          height: 230,
          borderRadius: 26,
          background: "rgba(14,15,18,0.78)",
          border: `2px solid ${C.line}`,
        }}
      />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={X0}
          y1={1190}
          x2={X1}
          y2={1190}
          stroke="#fff"
          strokeOpacity={0.35}
          strokeWidth={4}
        />
        {Array.from({ length: 11 }, (_, i) => (
          <line
            key={i}
            x1={X0 + ((X1 - X0) * i) / 10}
            y1={i % 5 === 0 ? 1160 : 1175}
            x2={X0 + ((X1 - X0) * i) / 10}
            y2={1190}
            stroke="#fff"
            strokeOpacity={0.45}
            strokeWidth={3}
          />
        ))}
        <rect
          x={X0}
          y={1150}
          width={mark - X0}
          height={40}
          fill={C.lime}
          opacity={0.18}
        />
        <line
          x1={mark}
          y1={1120}
          x2={mark}
          y2={1210}
          stroke={C.lime}
          strokeWidth={6}
        />
        <circle
          cx={mark}
          cy={1190}
          r={10 + 50 * flash}
          fill="none"
          stroke={C.lime}
          strokeWidth={6 * (1 - flash)}
          opacity={1 - flash}
        />
        <line
          x1={Math.min(ph, mark)}
          y1={1110}
          x2={Math.min(ph, mark)}
          y2={1220}
          stroke={C.text}
          strokeWidth={4}
        />
        <text
          x={X0}
          y={1250}
          fill={C.dim}
          fontFamily={MONO}
          fontWeight={700}
          fontSize={32}
        >
          0.0s
        </text>
        <text
          x={mark}
          y={1250}
          fill={C.lime}
          fontFamily={MONO}
          fontWeight={700}
          fontSize={32}
          textAnchor="middle"
        >
          0.5s
        </text>
        <text
          x={X1}
          y={1250}
          fill={C.dim}
          fontFamily={MONO}
          fontWeight={700}
          fontSize={32}
          textAnchor="end"
        >
          1.0s
        </text>
        <text
          x={X0}
          y={1115}
          fill={C.text}
          fontFamily={MONO}
          fontWeight={700}
          fontSize={30}
          letterSpacing={3}
        >
          SOMETHING HAPPENS
        </text>
      </svg>
    </div>
  );
};

/* ───────────── G · text: full sentence (28 %) vs a few words (43–51 %) ───────────── */
const WallScreen: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "linear-gradient(180deg,#2A2440,#0E0F12)",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 300,
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 92,
        lineHeight: 1.12,
        color: "#fff",
        filter: "blur(1.5px)",
        opacity: 0.92,
      }}
    >
      Here is everything you need to know before you decide whether this video
      is worth your time today
    </div>
  </div>
);
const FewScreen: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "linear-gradient(180deg,#203A44,#0E0F12)",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 640,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 190,
        lineHeight: 1,
        color: "#fff",
        letterSpacing: -6,
      }}
    >
      Watch
      <br />
      this.
    </div>
  </div>
);
export const TextCompare: React.FC<{
  t: number;
  a: number;
  n1: number;
  right: number;
  n2: number;
  n2b: number;
  b: number;
}> = ({ t, a, n1, right, n2, n2b, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  const inL = eOutExpo(k(t, a, a + 0.6));
  const inR = eOutExpo(k(t, right, right + 0.6));
  const dimL = 1 - 0.45 * eOut(k(t, right, right + 0.5));
  const stat = (
    x: number,
    at: number,
    node: React.ReactNode,
    col: string,
    sub: string,
    op = 1,
  ) => {
    const p = eBack(k(t, at, at + 0.35));
    if (t < at) return null;
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: 1255,
          transform: `translateX(-50%) scale(${0.7 + 0.3 * p})`,
          opacity: clamp01(p * 1.5) * op,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 108,
            color: col,
            letterSpacing: -3,
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          {node}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 3,
            color: C.dim,
            marginTop: 8,
          }}
        >
          {sub}
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Plate t={t} />
      <div style={{ opacity: dimL }}>
        <Phone
          x={290}
          y={800}
          scale={0.4 * (0.9 + 0.1 * inL)}
          rot={-4 * inL}
          opacity={inL}
        >
          <WallScreen />
        </Phone>
        <div
          style={{
            position: "absolute",
            left: 290,
            top: 370,
            transform: "translateX(-50%)",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 3,
            color: C.coral,
            opacity: inL,
          }}
        >
          FULL SENTENCE
        </div>
      </div>
      {t >= right && (
        <>
          <Phone
            x={790}
            y={800}
            scale={0.4 * (0.9 + 0.1 * inR)}
            rot={4 * inR}
            opacity={inR}
            glow={`${C.lime}33`}
          >
            <FewScreen />
          </Phone>
          <div
            style={{
              position: "absolute",
              left: 790,
              top: 370,
              transform: "translateX(-50%)",
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: 3,
              color: C.lime,
              opacity: inR,
            }}
          >
            A FEW WORDS
          </div>
        </>
      )}
      {stat(
        290,
        n1,
        <Roll t={t} a={n1} dur={0.6} to={28} suffix="%" />,
        C.coral,
        "STAYED",
        dimL,
      )}
      {stat(
        790,
        n2,
        <>
          <Roll t={t} a={n2} dur={0.6} to={43} />
          {t >= n2b && (
            <span
              style={{
                display: "inline-block",
                opacity: eOut(k(t, n2b, n2b + 0.2)),
                transform: `scale(${0.8 + 0.2 * eBack(k(t, n2b, n2b + 0.25))})`,
              }}
            >
              –51
            </span>
          )}
          %
        </>,
        C.lime,
        "STAYED",
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1470,
          textAlign: "center",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: 2,
          color: C.text,
          opacity: 0.75 * eOut(k(t, n1 + 0.3, n1 + 0.7)),
        }}
      >
        "stayed to watch" · my YouTube Shorts
      </div>
    </div>
  );
};

/* ───────────── H · 20 flat seconds → half of those still watching gone by second 6 ───────────── */
export const FlatStretch: React.FC<{
  t: number;
  a: number;
  small: number;
  run: number;
  nothing: number;
  b: number;
}> = ({ t, a, small, run, nothing, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  const X0 = 130;
  const X1 = 950;
  const p = eInOut(k(t, run, run + 2.3));
  const ph = X0 + (X1 - X0) * p;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Plate t={t} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: "translateY(240px)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: X0,
            top: 640,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: 4,
            color: C.dim,
          }}
        >
          MY VIDEO · FIRST 20 SECONDS
        </div>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* the "energy" of the edit: one small bump, then nothing */}
          <path
            d={`M ${X0} 900 Q ${X0 + 25} 860 ${X0 + 50} 900 L ${X1} 900`}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.18}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d={`M ${X0} 900 Q ${X0 + 25} 860 ${X0 + 50} 900 L ${ph} 900`}
            fill="none"
            stroke={C.coral}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <circle cx={ph} cy={900} r={14} fill={C.coral} />
          {[0, 5, 10, 15, 20].map((s) => (
            <text
              key={s}
              x={X0 + ((X1 - X0) * s) / 20}
              y={980}
              fill={C.dim}
              fontFamily={MONO}
              fontWeight={700}
              fontSize={30}
              textAnchor="middle"
            >
              {s}s
            </text>
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            left: X0 - 10,
            top: 790,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 40,
            color: C.text,
            opacity: eOut(k(t, small, small + 0.3)),
          }}
        >
          SOMETHING SMALL
        </div>
        <div
          style={{
            position: "absolute",
            right: 130,
            top: 1030,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 44,
            letterSpacing: 3,
            color: C.coral,
            opacity: eOut(k(t, nothing, nothing + 0.3)),
          }}
        >
          NOTHING LANDS
        </div>
      </div>
    </div>
  );
};

export const HalfGone: React.FC<{
  t: number;
  a: number;
  go: number;
  done: number;
  b: number;
}> = ({ t, a, go, done, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  const cols = 10;
  const rows = 8;
  const r = mulberry(4242);
  const order = Array.from({ length: cols * rows }, (_, i) => ({
    i,
    v: r(),
  })).sort((x, y) => x.v - y.v);
  const leaveAt = new Map<number, number>();
  // half the dots leave, faster and faster (rule R2: accelerating, not linear)
  order
    .slice(0, (cols * rows) / 2)
    .forEach((d, j) =>
      leaveAt.set(
        d.i,
        go + (done - go) * Math.pow(j / ((cols * rows) / 2), 0.6),
      ),
    );
  const sec = 1 + Math.floor(5 * clamp01((t - go) / (done - go)));
  const minus = eBack(k(t, done, done + 0.35));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Plate t={t} />
      <div
        style={{
          position: "absolute",
          left: 130,
          top: 520,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: 4,
          color: C.dim,
        }}
      >
        STILL WATCHING AT SECOND {Math.min(6, Math.max(1, t < go ? 1 : sec))}
      </div>
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = 130 + (i % cols) * 91 + 45;
        const y = 640 + Math.floor(i / cols) * 70 + 30;
        const la = leaveAt.get(i);
        const gone = la === undefined ? 0 : eOut(k(t, la, la + 0.25));
        const appear = eOut(
          k(
            t,
            a + (i % cols) * 0.02 + Math.floor(i / cols) * 0.03,
            a + 0.3 + (i % cols) * 0.02 + Math.floor(i / cols) * 0.03,
          ),
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 22,
              top: y - 22,
              width: 44,
              height: 44,
              borderRadius: 22,
              background: gone > 0.01 ? C.coral : C.text,
              opacity: appear * (1 - gone) * (la === undefined ? 1 : 1),
              transform: `scale(${appear * (1 - 0.5 * gone)}) translateY(${40 * gone}px)`,
            }}
          />
        );
      })}
      {minus > 0 && (
        <div
          style={{
            position: "absolute",
            right: 120,
            top: 1220,
            transform: `scale(${0.6 + 0.4 * minus})`,
            transformOrigin: "right center",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 130,
            color: C.coral,
            letterSpacing: -4,
          }}
        >
          HALF GONE
        </div>
      )}
    </div>
  );
};

/* ───────────── I · a hit every ≤ 8 s: reveal / cut / a line that turns ───────────── */
export const Heartbeat: React.FC<{
  t: number;
  a: number;
  bracket: number;
  hits: { label: string; at: number }[];
  b: number;
}> = ({ t, a, bracket, hits, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  const Y = 940;
  const spikes = [210, 500, 800];
  const draw = eInOut(k(t, a + 0.05, a + 1.2));
  const xEnd = 60 + 960 * draw;
  let d = `M 60 ${Y}`;
  for (const sx of spikes)
    d += ` L ${sx - 40} ${Y} L ${sx - 18} ${Y + 40} L ${sx} ${Y - 190} L ${sx + 22} ${Y + 60} L ${sx + 44} ${Y}`;
  d += ` L 1020 ${Y}`;
  const br = eOut(k(t, bracket, bracket + 0.4));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Plate t={t} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="hb-clip">
            <rect x={0} y={0} width={xEnd} height={1920} />
          </clipPath>
        </defs>
        <path
          d={d}
          fill="none"
          stroke={C.lime}
          strokeWidth={9}
          strokeLinejoin="round"
          strokeLinecap="round"
          clipPath="url(#hb-clip)"
          style={{ filter: `drop-shadow(0 0 14px ${C.lime}88)` }}
        />
        {br > 0 && (
          <g opacity={br}>
            <path
              d={`M ${spikes[0]} ${Y + 120} L ${spikes[0]} ${Y + 140} L ${spikes[0] + (spikes[1] - spikes[0]) * br} ${Y + 140} L ${spikes[0] + (spikes[1] - spikes[0]) * br} ${Y + 120}`}
              fill="none"
              stroke={C.text}
              strokeWidth={4}
            />
            <text
              x={(spikes[0] + spikes[1]) / 2}
              y={Y + 195}
              fill={C.text}
              fontFamily={MONO}
              fontWeight={700}
              fontSize={46}
              textAnchor="middle"
            >
              ≤ 8s
            </text>
          </g>
        )}
      </svg>
      {hits.map((h, i) => {
        const p = eBack(k(t, h.at, h.at + 0.3));
        const flash = 1 - k(t, h.at, h.at + 0.4);
        if (t < h.at) return null;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: spikes[i] - 60,
                top: Y - 250,
                width: 120,
                height: 120,
                borderRadius: 60,
                background: C.lime,
                opacity: 0.45 * flash,
                filter: "blur(20px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: spikes[i],
                top: Y - 300,
                transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * p})`,
                background: C.lime,
                color: C.bg,
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 36,
                letterSpacing: 2,
                padding: "10px 18px",
                borderRadius: 12,
                whiteSpace: "nowrap",
              }}
            >
              {h.label}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ───────────── J · the twist: they left at 1 s… the video started at 5 s ───────────── */
export const TwistTimeline: React.FC<{
  t: number;
  a: number;
  gone: number;
  bad: number;
  start: number;
  b: number;
}> = ({ t, a, gone, bad, start, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  const X0 = 130;
  const X1 = 950;
  const xs = (s: number) => X0 + ((X1 - X0) * s) / 6;
  const g = eBack(k(t, gone, gone + 0.35));
  const st = eBack(k(t, start, start + 0.4));
  const gap = eInOut(k(t, start - 0.3, start + 0.4));
  const push = 1 + 0.03 * k(t, a, b);
  return (
    <div
      style={{ position: "absolute", inset: 0, opacity: o, background: C.bg }}
    >
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: 250,
          height: 1000 * 0.75,
          borderRadius: 40,
          overflow: "hidden",
          transform: `scale(${push})`,
          border: `2px solid ${C.line}`,
        }}
      >
        <Img
          src={staticFile("undiamas/bad-frame.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "grayscale(0.85) brightness(0.8)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 24,
            top: 20,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 3,
            color: C.dim,
          }}
        >
          MY FRAME 0001
        </div>
        {t >= bad && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: `translate(-50%,-50%) rotate(-6deg) scale(${1.25 - 0.25 * eOutExpo(k(t, bad, bad + 0.25))})`,
              opacity: eOut(k(t, bad, bad + 0.15)),
            }}
          >
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 170,
                letterSpacing: -4,
                color: C.coral,
                border: `10px solid ${C.coral}`,
                borderRadius: 18,
                padding: "0 34px",
                lineHeight: 1.1,
              }}
            >
              BAD?
            </div>
            <div
              style={{
                position: "absolute",
                left: -20,
                top: "50%",
                height: 14,
                borderRadius: 7,
                background: C.text,
                width: `${(100 + 8) * eOut(k(t, bad + 0.45, bad + 0.7))}%`,
              }}
            />
          </div>
        )}
      </div>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={X0}
          y1={1140}
          x2={X1}
          y2={1140}
          stroke="#fff"
          strokeOpacity={0.35}
          strokeWidth={4}
        />
        {[0, 1, 2, 3, 4, 5, 6].map((s) => (
          <text
            key={s}
            x={xs(s)}
            y={1200}
            fill={C.dim}
            fontFamily={MONO}
            fontWeight={700}
            fontSize={28}
            textAnchor="middle"
          >
            {s}s
          </text>
        ))}
        <rect
          x={xs(1)}
          y={1118}
          width={(xs(5) - xs(1)) * gap}
          height={44}
          fill={C.coral}
          opacity={0.22}
        />
        {g > 0 && (
          <line
            x1={xs(1)}
            y1={1080}
            x2={xs(1)}
            y2={1170}
            stroke={C.coral}
            strokeWidth={7}
            opacity={clamp01(g)}
          />
        )}
        {st > 0 && (
          <line
            x1={xs(5)}
            y1={1080}
            x2={xs(5)}
            y2={1170}
            stroke={C.lime}
            strokeWidth={7}
            opacity={clamp01(st)}
          />
        )}
      </svg>
      {g > 0 && (
        <div
          style={{
            position: "absolute",
            left: xs(1),
            top: 1030,
            transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * g})`,
            background: C.coral,
            color: C.bg,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 40,
            padding: "8px 18px",
            borderRadius: 10,
            whiteSpace: "nowrap",
          }}
        >
          70% LEFT
        </div>
      )}
      {st > 0 && (
        <div
          style={{
            position: "absolute",
            left: xs(5),
            top: 1030,
            transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * st})`,
            background: C.lime,
            color: C.bg,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 40,
            padding: "8px 18px",
            borderRadius: 10,
            whiteSpace: "nowrap",
          }}
        >
          MY VIDEO STARTS
        </div>
      )}
    </div>
  );
};

/* ───────────── K · generic AI chat (no real product UI, no logo) + cut everything before that line ───────────── */
export const ChatPrompt: React.FC<{
  t: number;
  a: number;
  paste: number;
  type0: number;
  type1: number;
  b: number;
  prompt: string;
}> = ({ t, a, paste, type0, type1, b, prompt }) => {
  const o = life(t, a, b, 0.12, 0.01);
  const n = Math.round(prompt.length * clamp01((t - type0) / (type1 - type0)));
  const chip = eBack(k(t, paste, paste + 0.35));
  const caret = Math.floor(t * 2.2) % 2 === 0;
  const sent = eOut(k(t, type1 + 0.15, type1 + 0.45));
  const zoom = 1 + 0.035 * eInOut(k(t, a, b));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: o,
        background: "#121318",
        transform: `scale(${zoom})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 150,
          borderBottom: `2px solid ${C.line}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 72,
          top: 260,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 3,
          color: C.dim,
        }}
      >
        NEW CHAT
      </div>
      {chip > 0 && (
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 520,
            transform: `scale(${0.8 + 0.2 * chip})`,
            transformOrigin: "left center",
            opacity: clamp01(chip),
            display: "flex",
            alignItems: "center",
            gap: 22,
            background: C.panel2,
            border: `2px solid ${C.line}`,
            borderRadius: 22,
            padding: "22px 30px",
          }}
        >
          <div
            style={{
              width: 64,
              height: 80,
              borderRadius: 10,
              background: C.text,
              position: "relative",
            }}
          >
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 10,
                  top: 14 + i * 14,
                  width: 44 - (i % 2) * 14,
                  height: 6,
                  borderRadius: 3,
                  background: "#8A8E99",
                }}
              />
            ))}
          </div>
          <div>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 44,
                color: C.text,
              }}
            >
              my-script.txt
            </div>
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 500,
                fontSize: 28,
                color: C.dim,
              }}
            >
              pasted script
            </div>
          </div>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 760 - 40 * sent,
          minHeight: 300,
          borderRadius: 36,
          background: C.panel2,
          border: `2px solid ${sent > 0.5 ? C.lime : "rgba(255,255,255,0.16)"}`,
          padding: "44px 48px",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 70,
          lineHeight: 1.18,
          color: C.text,
          letterSpacing: -1,
        }}
      >
        {prompt.slice(0, n)}
        {t >= type0 && sent < 0.5 && (
          <span data-safe-ignore="" style={{ opacity: caret ? 1 : 0, color: C.lime }}>|</span>
        )}
        {t < type0 && (
          <span style={{ color: C.dim, fontWeight: 600 }}>Type a message…</span>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          right: 96,
          top: 1110 - 40 * sent,
          width: 96,
          height: 96,
          borderRadius: 48,
          background: n > 0 ? C.lime : C.panel2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${1 + 0.15 * Math.sin(Math.PI * k(t, type1 + 0.1, type1 + 0.4))})`,
        }}
      >
        <svg width={44} height={44} viewBox="0 0 24 24">
          <path
            d="M12 19V5M5 12l7-7 7 7"
            stroke={C.bg}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

export const ScriptCut: React.FC<{
  t: number;
  a: number;
  cut0: number;
  cut1: number;
  glow: number;
  b: number;
}> = ({ t, a, cut0, cut1, glow, b }) => {
  const o = life(t, a, b, 0.12, 0.01);
  const lines = 9;
  const keep = 6; // the line Claude marked: everything before it goes
  const g = eOut(k(t, glow, glow + 0.35));
  const rise = eInOut(k(t, cut1, glow + 0.3));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Plate t={t} dim={0.7} />
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 300,
          height: 1120,
          borderRadius: 26,
          background: "#F2F1EC",
          boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 50,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 3,
            color: "#8A8E99",
          }}
        >
          MY-SCRIPT.TXT
        </div>
        {Array.from({ length: lines }, (_, i) => {
          const isKeep = i === keep;
          // lines before `keep` are struck through, then fall away, faster and faster (R2)
          const at = cut0 + (cut1 - cut0) * Math.pow(i / keep, 0.7);
          const strike = i < keep ? eOut(k(t, at, at + 0.14)) : 0;
          const fall = i < keep ? eInOut(k(t, at + 0.12, at + 0.55)) : 0;
          const y = 150 + i * 104 - (i >= keep ? (keep * 104 - 0) * rise : 0);
          const w = [680, 600, 720, 540, 660, 700, 640, 580, 520][i];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 60,
                top: y + 900 * fall * fall,
                transform: `rotate(${(i % 2 ? 1 : -1) * 8 * fall}deg)`,
                opacity: 1 - fall,
              }}
            >
              <div
                style={{
                  width: w,
                  height: 30,
                  borderRadius: 15,
                  background: isKeep ? C.bg : "#B8BBC4",
                  boxShadow:
                    isKeep && g > 0 ? `0 0 0 ${18 * g}px ${C.lime}` : undefined,
                }}
              />
              {strike > 0 && (
                <div
                  style={{
                    position: "absolute",
                    left: -10,
                    top: 12,
                    width: (w + 20) * strike,
                    height: 7,
                    borderRadius: 4,
                    background: C.coral,
                  }}
                />
              )}
            </div>
          );
        })}
        {g > 0 && (
          <div
            style={{
              position: "absolute",
              left: 60,
              top: 150 + 130,
              opacity: g,
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 46,
              letterSpacing: 3,
              color: "#2A6A00",
            }}
          >
            ← YOUR FIRST FRAME
          </div>
        )}
      </div>
    </div>
  );
};
