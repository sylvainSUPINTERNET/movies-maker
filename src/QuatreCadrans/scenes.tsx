import React from "react";
import {
  AbsoluteFill,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, COL, Coin, Critter, fontFamily, GROUND, rise, titleStyle, useSceneFade } from "../Clientelisme/kit";
import { ArrowMark, Axes, Board, GX, GY, QuadKey, QUADS } from "./board";

const Title: React.FC<{ p: number; size?: number; children: React.ReactNode }> = ({ p, size = 110, children }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 56 }}>
    <Interactive.Div name="Titre" style={{ ...titleStyle, fontSize: size, ...rise(p) }}>
      {children}
    </Interactive.Div>
  </AbsoluteFill>
);

const gold = (s: string) => <span style={{ color: COL.gold }}>{s}</span>;

/* ------------------------------------------------------------------ */
/* 1. Accroche: the four tiles pop in, a highlight scans them          */
/* ------------------------------------------------------------------ */

export const HOOK_DUR = 180;

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(HOOK_DUR);

  const tilesIn = QUADS.map((_, i) => spring({ frame: frame - (8 + i * 8), fps, config: { damping: 11 } }));
  const iconsIn = QUADS.map((_, i) => spring({ frame: frame - (22 + i * 8), fps, config: { damping: 10 } }));
  const scan = frame >= 70 && frame < 160 ? Math.floor((frame - 70) / 15) % 4 : -1;
  const lit = QUADS.map((_, i) => (i === scan ? 1 : 0));

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Board t={frame} tilesIn={tilesIn} iconsIn={iconsIn} lit={lit} />
        <Critter x={250} y={GROUND} t={frame} color={COL.orange} s={0.85} look={6}
          pop={spring({ frame: frame - 30, fps, config: { damping: 10 } })} mouth={frame > 70 ? "o" : "smile"} />
        <Critter x={1670} y={GROUND} t={frame + 9} color={COL.teal} s={0.85} look={-6}
          pop={spring({ frame: frame - 36, fps, config: { damping: 10 } })} mouth={frame > 70 ? "grin" : "smile"} />
      </svg>
      <Title p={spring({ frame: frame - 4, fps, config: { damping: 14 } })} size={120}>
        Les {gold("4")} cadrans
      </Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Deux questions: axes draw, a small critter runs along them       */
/* ------------------------------------------------------------------ */

export const AXES_DUR = 210;

export const AxesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(AXES_DUR);

  const p = interpolate(frame, [8, 50], [0, 1], clamp);
  const hLab = spring({ frame: frame - 60, fps, config: { damping: 14 } });
  const vLab = spring({ frame: frame - 115, fps, config: { damping: 14 } });

  // Runner: left/right on the growth question, up/down on the inflation question
  const dx = frame < 115 ? Math.sin(Math.max(0, frame - 60) / 9) * 300 * hLab : 0;
  const dy = frame >= 115 ? Math.sin((frame - 115) / 9) * 200 * vLab : 0;
  const runnerOut = interpolate(frame, [165, 180], [1, 0], clamp);

  const tilesIn = QUADS.map((_, i) => spring({ frame: frame - (170 + i * 5), fps, config: { damping: 12 } }));

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Board t={frame} tilesIn={tilesIn} iconsIn={[0, 0, 0, 0]} />
        <Axes p={p} hLab={hLab} vLab={vLab} />
        {runnerOut > 0 && (
          <Critter x={GX + dx} y={GY + 44 + dy} t={frame} color={COL.yellow} s={0.42 * runnerOut}
            pop={spring({ frame: frame - 40, fps, config: { damping: 10 } })}
            look={frame < 115 ? (Math.cos(Math.max(0, frame - 60) / 9) > 0 ? 6 : -6) : 0}
            mouth="grin" hop={Math.abs(Math.sin(frame / 4)) * 14} />
        )}
      </svg>
      <Title p={spring({ frame: frame - 4, fps, config: { damping: 14 } })}>
        Deux {gold("questions")}
      </Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 to 6. One quadrant highlighted                                    */
/* ------------------------------------------------------------------ */

export const QUAD_DUR = 225;

const Effects: React.FC<{ k: QuadKey; frame: number; cx: number; cy: number }> = ({ k, frame, cx, cy }) => {
  const { fps } = useVideoConfig();
  if (k === "actions") {
    // Coins rising out of the tile
    return (
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          if (frame < 40 + i * 14) return null;
          const q = ((frame - 40 - i * 14) % 84) / 84;
          return (
            <g key={i} opacity={Math.sin(Math.PI * q)}>
              <Coin x={cx - 150 + i * 60 + Math.sin(frame / 8 + i) * 10} y={cy - 40 - q * 150}
                s={0.9} r={frame * 4 + i * 40} />
            </g>
          );
        })}
      </g>
    );
  }
  if (k === "reel" || k === "or") {
    // Prices going up (inflation)
    return (
      <g>
        {[0, 1, 2, 3].map((i) => {
          if (frame < 50 + i * 12) return null;
          const q = ((frame - 50 - i * 12) % 60) / 60;
          const s = spring({ frame: frame - 50, fps, config: { damping: 12 } });
          const side = cx > GX ? 1 : -1;
          return (
            <ArrowMark key={i} x={cx + side * 250} y={cy + 90 - i * 70 - q * 30} s={0.7 * s} color={COL.pink}
              o={Math.sin(Math.PI * q)} />
          );
        })}
      </g>
    );
  }
  // Obligations: prices going down (déflation) under the tile
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        if (frame < 50 + i * 12) return null;
        const q = ((frame - 50 - i * 12) % 60) / 60;
        const s = spring({ frame: frame - 50, fps, config: { damping: 12 } });
        return (
          <ArrowMark key={i} x={cx - 300} y={cy - 110 + i * 70 + q * 30} s={0.7 * s} color={COL.blue} down
            o={Math.sin(Math.PI * q)} />
        );
      })}
    </g>
  );
};

type QuadSceneProps = { k: QuadKey; title: React.ReactNode; mood: "grin" | "o" | "smile" };

export const QuadScene: React.FC<QuadSceneProps> = ({ k, title, mood }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(QUAD_DUR);

  const idx = QUADS.findIndex((q) => q.key === k);
  const q = QUADS[idx];
  const hl = spring({ frame: frame - 10, fps, config: { damping: 12 } });
  const lit = QUADS.map((_, i) => (i === idx ? hl : 0));
  const dim = QUADS.map((_, i) => (i === idx ? 0 : hl));
  const pop = QUADS.map((_, i) => (i === idx ? spring({ frame: frame - 18, fps, config: { damping: 7 } }) : 0));

  // Icon-specific build: stocks chart redraws, bond seal stamps
  const build = spring({ frame: frame - 20, fps, config: { damping: 14 } });
  const iconsIn = QUADS.map((qq, i) =>
    i === idx && (qq.key === "actions" || qq.key === "obligations") ? Math.max(0.02, build) : 1,
  );

  const right = q.cx > GX;
  const sideX = right ? 1720 : 200;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Axes p={1} hLab={1} vLab={1} o={0.55} />
        <Board t={frame} lit={lit} dim={dim} pop={pop} iconsIn={iconsIn} />
        <Effects k={k} frame={frame} cx={q.cx} cy={q.cy} />
        <Critter x={sideX} y={GROUND} t={frame} color={q.col} s={0.85} look={right ? -6 : 6}
          pop={spring({ frame: frame - 6, fps, config: { damping: 10 } })}
          mouth={frame > 40 ? mood : "smile"}
          wave={mood === "grin" ? spring({ frame: frame - 90, fps, config: { damping: 12 } }) : 0}
          hop={mood === "grin" && frame > 60 && frame < 140 ? Math.abs(Math.sin(frame / 6)) * 26 : 0} />
      </svg>
      <Title p={spring({ frame: frame - 4, fps, config: { damping: 14 } })} size={104}>
        {title}
      </Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7. Conclusion: fast scan, then a big "?" on the crossing            */
/* ------------------------------------------------------------------ */

export const OUTRO_DUR = 210;

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(OUTRO_DUR, 18);

  const scan = frame >= 10 && frame < 110 ? Math.floor((frame - 10) / 10) % 4 : -1;
  const allOn = spring({ frame: frame - 110, fps, config: { damping: 14 } });
  const lit = QUADS.map((_, i) => Math.max(i === scan ? 1 : 0, allOn));
  const q = spring({ frame: frame - 120, fps, config: { damping: 8 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Axes p={1} hLab={1} vLab={1} o={0.55} />
        <Board t={frame} lit={lit} />
        <g transform={`translate(${GX} ${GY}) scale(${q})`}>
          <circle r={78} fill={COL.ink} />
          <circle r={70} fill={COL.gold} />
          <text y={34} textAnchor="middle" fontSize={100} fontFamily={fontFamily} fontWeight={800} fill={COL.ink}>
            ?
          </text>
        </g>
        <Critter x={220} y={GROUND} t={frame} color={COL.orange} s={0.85} look={6}
          mouth={frame > 120 ? "grin" : "o"} wave={spring({ frame: frame - 125, fps, config: { damping: 12 } })} />
        <Critter x={1700} y={GROUND} t={frame + 9} color={COL.teal} s={0.85} look={-6}
          mouth={frame > 120 ? "grin" : "o"} wave={spring({ frame: frame - 135, fps, config: { damping: 12 } })} />
      </svg>
      <Title p={spring({ frame: frame - 6, fps, config: { damping: 14 } })} size={112}>
        Et toi, quel {gold("cadran")} ?
      </Title>
    </AbsoluteFill>
  );
};
