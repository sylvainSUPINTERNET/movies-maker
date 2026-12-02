import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  clamp,
  COL,
  Critter,
  fontFamily,
  GROUND,
  Jar,
  useSceneFade,
} from "../Clientelisme/kit";
import { Title, useSqueeze, useVertical } from "../shared/vertical";
import { ArrowMark } from "../QuatreCadrans/board";
import { Cloud, PARTS, PortfolioPie, Umbrella, WeatherIcon } from "./props";

const hl = (s: string, color: string = COL.gold) => (
  <span style={{ color }}>{s}</span>
);

const useTitle = (delay = 4) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 14 } });
};

/* Rain: drops between x0 and x1, falling from yTop to yBottom. */
const Rain: React.FC<{
  frame: number;
  x0: number;
  x1: number;
  yTop: number;
  yBottom: (x: number) => number;
  n: number;
  o?: number;
}> = ({ frame, x0, x1, yTop, yBottom, n, o = 1 }) => (
  <g opacity={o}>
    {new Array(n).fill(0).map((_, i) => {
      const x = x0 + random(`rx${i}`) * (x1 - x0);
      const bottom = yBottom(x);
      const span = bottom - yTop;
      if (span <= 0) return null;
      const sp = 14 + random(`rs${i}`) * 8;
      const y = yTop + ((frame * sp + random(`ry${i}`) * span) % span);
      return (
        <line
          key={i}
          x1={x}
          y1={y}
          x2={x - 4}
          y2={y + 26}
          stroke={COL.blue}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.7}
        />
      );
    })}
  </g>
);

/* ------------------------------------------------------------------ */
/* 1. Accroche: GDP bars falling below zero                            */
/* ------------------------------------------------------------------ */

// Synced to voix-01-accroche: "Deux trimestres" 3.28s → f98, "de recul" 4.12s → f124
export const HOOK_DUR = 186;
const ZERO_Y = 420;

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sq = useSqueeze();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(HOOK_DUR);

  const line = interpolate(frame, [6, 30], [0, 1], clamp);
  const b2 = spring({ frame: frame - 98, fps, config: { damping: 9 } });
  const b3 = spring({ frame: frame - 120, fps, config: { damping: 9 } });
  const shake = frame > 120 && frame < 138 ? Math.sin(frame * 2.5) * 6 : 0;

  const bar = (x: number, depth: number, label: string, p: number) => (
    <g>
      <rect
        x={x - 80}
        y={ZERO_Y}
        width={160}
        height={Math.max(0, depth * p)}
        rx={14}
        fill={COL.pink}
      />
      <rect
        x={x + 20}
        y={ZERO_Y}
        width={60}
        height={Math.max(0, depth * p)}
        fill="#000"
        opacity={0.15}
      />
      <text
        x={x}
        y={ZERO_Y - 24}
        textAnchor="middle"
        fontSize={40}
        fontFamily={fontFamily}
        fontWeight={800}
        fill="white"
        opacity={p}
      >
        {label}
      </text>
    </g>
  );

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <g transform={`translate(${shake} 0)`}>
          <line
            x1={960 - 380 * line}
            y1={ZERO_Y}
            x2={960 + 380 * line}
            y2={ZERO_Y}
            stroke={COL.boxLight}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <text
            x={540}
            y={ZERO_Y + 14}
            textAnchor="end"
            fontSize={44}
            fontFamily={fontFamily}
            fontWeight={800}
            fill={COL.boxLight}
            opacity={line}
          >
            PIB
          </text>
          {bar(820, 70, "T2", b2)}
          {bar(1100, 190, "T3", b3)}
          <ArrowMark
            x={1290}
            y={530 + Math.sin(frame / 6) * 10}
            s={1.4 * b3}
            color={COL.pink}
            down
          />
        </g>
        <Critter
          x={sq(300)}
          y={GROUND}
          t={frame}
          color={COL.orange}
          s={0.9}
          look={6}
          pop={spring({ frame: frame - 10, fps, config: { damping: 10 } })}
          mouth={frame > 70 ? "sad" : "smile"}
        />
        <Critter
          x={sq(960)}
          y={GROUND}
          t={frame}
          color={COL.purple}
          s={0.95}
          tie
          look={0}
          pop={spring({ frame: frame - 16, fps, config: { damping: 10 } })}
          mouth={frame > 70 ? "o" : "smile"}
        />
        <Critter
          x={sq(1620)}
          y={GROUND}
          t={frame + 7}
          color={COL.teal}
          s={0.9}
          look={-6}
          pop={spring({ frame: frame - 22, fps, config: { damping: 10 } })}
          mouth={frame > 70 ? "sad" : "smile"}
        />
      </svg>
      <Title p={useTitle()}>La France en {hl("récession", COL.pink)}</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Ton épargne en danger: storm over the savings jar                */
/* ------------------------------------------------------------------ */

// Synced to voix-02-danger: "bourse qui chute" 1.24s → f37, "prix qui bougent" 2.44s → f73
export const DANGER_DUR = 180;
const FLASHES = [40, 76];

export const DangerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sq = useSqueeze();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DANGER_DUR);

  const cloudIn = spring({ frame: frame - 10, fps, config: { damping: 12 } });
  const flash = Math.max(
    ...FLASHES.map((f) =>
      interpolate(frame, [f, f + 2, f + 10], [0, 0.55, 0], clamp),
    ),
  );
  const fill = interpolate(
    frame,
    [FLASHES[0], FLASHES[0] + 20, FLASHES[1], FLASHES[1] + 20],
    [0.75, 0.55, 0.55, 0.34],
    clamp,
  );
  const jarShake = Math.max(
    ...FLASHES.map((f) =>
      frame > f && frame < f + 14 ? Math.sin(frame * 3) * 8 : 0,
    ),
  );

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Rain
          frame={frame}
          x0={760}
          x1={1160}
          yTop={360}
          yBottom={() => 560}
          n={18}
          o={cloudIn}
        />
        <g transform={`translate(${jarShake} 0)`}>
          <Jar x={960} y={GROUND} s={0.85} fill={fill} />
        </g>
        <g transform={`translate(960 ${-200 + 500 * cloudIn}) scale(2.4)`}>
          <Cloud fill="#6f6a9e" />
        </g>
        {FLASHES.map((f) =>
          frame >= f && frame < f + 12 ? (
            <path
              key={f}
              transform="translate(1010 340) scale(1.6)"
              d="M 4 0 L -18 42 L 2 42 L -10 78 L 28 28 L 8 28 L 22 0 Z"
              fill={COL.gold}
            />
          ) : null,
        )}
        <Critter
          x={sq(430)}
          y={GROUND}
          t={frame}
          color={COL.orange}
          s={0.95}
          look={6}
          pop={spring({ frame, fps, config: { damping: 10 } })}
          mouth={frame > FLASHES[0] ? "o" : "smile"}
        />
        <Critter
          x={sq(1490)}
          y={GROUND}
          t={frame + 5}
          color={COL.green}
          s={0.95}
          look={-6}
          pop={spring({ frame: frame - 6, fps, config: { damping: 10 } })}
          mouth={frame > FLASHES[1] ? "sad" : "smile"}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: -3000,
          backgroundColor: "white",
          opacity: flash,
        }}
      />
      <Title p={useTitle()}>Ton {hl("épargne")} en danger ?</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Personne ne sait: a compass needle spinning between 4 regimes    */
/* ------------------------------------------------------------------ */

// Synced to voix-03-personne: "Inflation" 3.04s → f91, "déflation" 3.92s → f118,
// "reprise" 4.80s → f144, "Même les experts se trompent" 5.7s → f172
export const UNKNOWN_DUR = 235;
const DIAL_X = 960;
const DIAL_Y = 560;
const ORBIT = 250;
// Position of each regime around the dial (top, right, bottom, left)
const SPOTS = [-90, 0, 90, 180];

export const UnknownScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sq = useSqueeze();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(UNKNOWN_DUR);

  const dialIn = spring({ frame: frame - 6, fps, config: { damping: 11 } });
  // Needle spins, points to flame, snow, sun as each word is said, then goes wild again
  const angle =
    interpolate(
      frame,
      [0, 82, 92, 112, 122, 138, 148, 168, 235],
      [0, 760, 810, 810, 900, 900, 1080, 1080, 2400],
      { ...clamp, easing: (x) => 1 - (1 - x) * (1 - x) },
    ) + (frame > 168 ? Math.sin(frame / 4) * 40 : Math.sin(frame / 5) * 4);
  const pointing =
    ((Math.round((((angle % 360) + 360) % 360) / 90) % 4) + 4) % 4;
  // angle 0 = up in the needle's frame; SPOTS start at top and go clockwise
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        {PARTS.map((p, i) => {
          const a = (SPOTS[i] * Math.PI) / 180;
          const on = i === pointing ? 1 : 0;
          return (
            <g key={p.key}>
              <circle
                cx={DIAL_X + Math.cos(a) * ORBIT}
                cy={DIAL_Y + Math.sin(a) * ORBIT}
                r={74 * dialIn}
                fill={p.col}
                opacity={0.12 + 0.25 * on}
              />
              <WeatherIcon
                k={p.weather}
                t={frame}
                x={DIAL_X + Math.cos(a) * ORBIT}
                y={DIAL_Y + Math.sin(a) * ORBIT}
                s={
                  0.62 *
                  spring({
                    frame: frame - (14 + i * 6),
                    fps,
                    config: { damping: 10 },
                  }) *
                  (1 + 0.15 * on)
                }
              />
            </g>
          );
        })}
        <g transform={`translate(${DIAL_X} ${DIAL_Y}) scale(${dialIn})`}>
          <circle r={150} fill={COL.boxDark} />
          <circle r={136} fill={COL.box} />
          {new Array(12).fill(0).map((_, i) => (
            <rect
              key={i}
              x={-4}
              y={-128}
              width={8}
              height={18}
              rx={4}
              fill={COL.boxLight}
              transform={`rotate(${i * 30})`}
            />
          ))}
          <g transform={`rotate(${angle})`}>
            <path d="M 0 -118 L 18 0 L -18 0 Z" fill={COL.pink} />
            <path d="M 0 118 L 18 0 L -18 0 Z" fill="white" opacity={0.85} />
          </g>
          <circle r={20} fill={COL.gold} />
          <circle cx={-5} cy={-5} r={6} fill="white" opacity={0.6} />
        </g>
        <Critter
          x={sq(300)}
          y={GROUND}
          t={frame}
          color={COL.yellow}
          s={0.9}
          look={5}
          pop={spring({ frame: frame - 20, fps, config: { damping: 10 } })}
          mouth="o"
        />
        <Critter
          x={sq(1620)}
          y={GROUND}
          t={frame + 9}
          color={COL.purple}
          s={0.9}
          tie
          look={-5}
          pop={spring({ frame: frame - 26, fps, config: { damping: 10 } })}
          mouth={frame > 172 ? "sad" : "o"}
        />
      </svg>
      <Title p={useTitle()}>Personne ne {hl("sait")}</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Le portefeuille permanent: savings cut into four equal slices    */
/* ------------------------------------------------------------------ */

// Synced to voix-04-portefeuille: "couper son épargne" 5.39s → f162, "quatre parts égales" 6.6s → f198
export const PIE_DUR = 255;
const PIE_X = 960;
const PIE_Y = 590;
const PIE_R = 230;

export const PortfolioScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sq = useSqueeze();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(PIE_DUR);

  const slicesIn = PARTS.map((_, i) =>
    spring({ frame: frame - (168 + i * 11), fps, config: { damping: 13 } }),
  );
  const coinIn = spring({ frame: frame - 10, fps, config: { damping: 10 } });
  const cut = interpolate(frame, [150, 170], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        {/* The whole savings first, as one big gold disc, then it splits */}
        {cut > 0 && (
          <g
            transform={`translate(${PIE_X} ${PIE_Y}) scale(${coinIn * (0.6 + 0.4 * cut)})`}
            opacity={cut}
          >
            <circle r={PIE_R} fill={COL.goldDark} />
            <circle r={PIE_R * 0.88} fill={COL.gold} />
            <text
              y={56}
              textAnchor="middle"
              fontSize={170}
              fontFamily={fontFamily}
              fontWeight={800}
              fill={COL.goldDark}
            >
              €
            </text>
          </g>
        )}
        <PortfolioPie
          x={PIE_X}
          y={PIE_Y}
          r={PIE_R}
          t={frame}
          slicesIn={slicesIn}
          labels={spring({ frame: frame - 205, fps, config: { damping: 14 } })}
        />
        <Critter
          x={sq(250)}
          y={GROUND}
          t={frame}
          color={COL.orange}
          s={0.9}
          look={6}
          pop={spring({ frame: frame - 6, fps, config: { damping: 10 } })}
          mouth={frame > 200 ? "grin" : "smile"}
        />
        <Critter
          x={sq(1670)}
          y={GROUND}
          t={frame + 5}
          color={COL.teal}
          s={0.9}
          look={-6}
          pop={spring({ frame: frame - 12, fps, config: { damping: 10 } })}
          mouth={frame > 200 ? "grin" : "smile"}
          wave={spring({ frame: frame - 215, fps, config: { damping: 12 } })}
        />
      </svg>
      <Title p={useTitle()} size={100}>
        Le portefeuille {hl("permanent")}
      </Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Toujours une part qui tient: each regime lights its slice        */
/* ------------------------------------------------------------------ */

// Synced to voix-05-une-part: "Croissance" 0s, "Inflation" 2.24s, "Déflation" 4.56s,
// "Récession" 6.72s, "Il y a toujours" 8.52s
export const SHIELD_DUR = 325;
const STARTS = [2, 66, 136, 200];
const ALL_AT = 252;

export const ShieldScene: React.FC = () => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(SHIELD_DUR);

  const phase = STARTS.filter((st) => frame >= st).length - 1;
  const active = phase >= 0 && frame < ALL_AT ? phase : -1;
  const local = frame - STARTS[Math.max(0, phase)];
  const allOn = spring({ frame: frame - ALL_AT, fps, config: { damping: 14 } });

  const explode = PARTS.map((_, i) =>
    i === active
      ? spring({ frame: local, fps, config: { damping: 9 } })
      : allOn * 0.4,
  );
  const dim = PARTS.map((_, i) => (active >= 0 && i !== active ? 1 : 0));
  const wIn =
    active >= 0 ? spring({ frame: local, fps, config: { damping: 10 } }) : 0;
  const w = active >= 0 ? PARTS[active] : null;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <PortfolioPie
          x={1060}
          y={PIE_Y}
          r={PIE_R}
          t={frame}
          explode={explode}
          dim={dim}
        />
        {w && (
          <g>
            <circle
              cx={380}
              cy={480}
              r={130 * wIn}
              fill={w.col}
              opacity={0.18}
            />
            <WeatherIcon
              k={w.weather}
              t={frame}
              x={380}
              y={480}
              s={1.25 * wIn}
            />
            <text
              x={380}
              y={690}
              textAnchor="middle"
              fontSize={54}
              fontFamily={fontFamily}
              fontWeight={800}
              fill={w.col}
              opacity={wIn}
            >
              {w.regime}
            </text>
          </g>
        )}
        <Critter
          x={vertical ? 1440 : 1700}
          y={GROUND}
          t={frame}
          color={COL.yellow}
          s={0.85}
          look={-6}
          pop={spring({ frame: frame - 4, fps, config: { damping: 10 } })}
          mouth={allOn > 0.5 ? "grin" : "smile"}
          wave={allOn}
          hop={
            allOn > 0.2 && allOn < 0.99 ? Math.abs(Math.sin(frame / 5)) * 30 : 0
          }
        />
      </svg>
      <Title p={useTitle()} size={100}>
        Toujours une part qui {hl("tient")}
      </Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Conclusion: umbrella over the portfolio while it rains           */
/* ------------------------------------------------------------------ */

// Synced to voix-06-conclusion: "ne jamais tout perdre" 2.48s → f74, "Et toi" 5.72s → f172
export const OUTRO_DUR = 245;
const U_W = 320;
const U_Y = 430;

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sq = useSqueeze();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(OUTRO_DUR, 18);

  const pieIn = spring({ frame, fps, config: { damping: 12 } });
  const umb = spring({ frame: frame - 70, fps, config: { damping: 10 } });
  const uy = U_Y - (1 - umb) * 500;
  // Drops stop on the canopy once it is open
  const canopyTop = (x: number) => {
    const dx = Math.abs(x - 960);
    if (umb < 0.9 || dx > U_W) return GROUND - 10;
    return uy - U_W * 0.62 * Math.sqrt(Math.max(0, 1 - (dx / U_W) ** 2));
  };

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Rain
          frame={frame}
          x0={140}
          x1={1780}
          yTop={200}
          yBottom={canopyTop}
          n={60}
        />
        <PortfolioPie x={960} y={660} r={170 * pieIn} t={frame} labels={0} />
        <Umbrella x={960} y={uy} w={U_W} />
        <Critter
          x={sq(300)}
          y={GROUND}
          t={frame}
          color={COL.orange}
          s={0.9}
          look={6}
          pop={spring({ frame: frame - 8, fps, config: { damping: 10 } })}
          mouth={frame > 80 ? "grin" : "o"}
          wave={spring({ frame: frame - 172, fps, config: { damping: 12 } })}
        />
        <Critter
          x={sq(1620)}
          y={GROUND}
          t={frame + 9}
          color={COL.teal}
          s={0.9}
          look={-6}
          pop={spring({ frame: frame - 14, fps, config: { damping: 10 } })}
          mouth={frame > 80 ? "grin" : "o"}
        />
      </svg>
      <Title p={useTitle(8)} size={100}>
        Ne prédis pas, {hl("prépare-toi")}
      </Title>
    </AbsoluteFill>
  );
};
