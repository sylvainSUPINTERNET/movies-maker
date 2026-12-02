import React, { createContext, useContext } from "react";
import { AbsoluteFill, Interactive, random, useCurrentFrame } from "remotion";
import { COL, GROUND, rise, titleStyle } from "../Clientelisme/kit";

/* ------------------------------------------------------------------ */
/* Vertical (9:16) layout for YouTube Shorts.                          */
/* Each 1920x1080 scene is a "world" framed by a per-scene camera      */
/* (cx, w). The world's ground line always lands on SCREEN_GROUND, so  */
/* the island stays put between scenes. Titles go in a big block above.*/
/* ------------------------------------------------------------------ */

export const SHORT_W = 1080;
export const SHORT_H = 1920;

const SCREEN_GROUND = 1330;
const TITLE_TOP = 230;
const TITLE_H = 430;
const TITLE_SIZE = 100;

export type Camera = {
  w: number; // world width kept on screen
  cx?: number; // world x at the screen center
  squeeze?: number; // pulls side characters toward the center (1 = unchanged)
};

type Geo = {
  S: number;
  CROP_X: number;
  W: number;
  WORLD_Y: number;
  squeeze: number;
};

const makeGeo = ({ w, cx = 960, squeeze = 1 }: Camera): Geo => {
  const S = SHORT_W / w;
  return {
    S,
    W: w,
    CROP_X: cx - w / 2,
    WORLD_Y: SCREEN_GROUND - GROUND * S,
    squeeze,
  };
};

const VerticalCtx = createContext<Geo | null>(null);

export const useVertical = () => useContext(VerticalCtx) !== null;

/** x => x in 16:9, x pulled toward the center by the camera's squeeze in 9:16. */
export const useSqueeze = () => {
  const geo = useContext(VerticalCtx);
  const k = geo ? geo.squeeze : 1;
  return (x: number) => 960 + (x - 960) * k;
};

/** Title that adapts: top banner in 16:9, big wrapped block above the world in 9:16. */
export const Title: React.FC<{
  p: number;
  size?: number;
  children: React.ReactNode;
}> = ({ p, size = 108, children }) => {
  const geo = useContext(VerticalCtx);
  if (!geo) {
    return (
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 56 }}>
        <Interactive.Div
          name="Titre"
          style={{ ...titleStyle, fontSize: size, ...rise(p) }}
        >
          {children}
        </Interactive.Div>
      </AbsoluteFill>
    );
  }
  // Positioned in world coordinates so it lands at TITLE_TOP on screen
  const { S, CROP_X, W, WORLD_Y } = geo;
  return (
    <div
      style={{
        position: "absolute",
        left: CROP_X,
        width: W,
        top: (TITLE_TOP - WORLD_Y) / S,
        height: TITLE_H / S,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${70 / S}px`,
      }}
    >
      <Interactive.Div
        name="Titre"
        style={{ ...titleStyle, fontSize: TITLE_SIZE / S, ...rise(p) }}
      >
        {children}
      </Interactive.Div>
    </div>
  );
};

const DOTS = new Array(70).fill(0).map((_, i) => ({
  x: random(`vx${i}`) * SHORT_W,
  y: random(`vy${i}`) * SHORT_H,
  r: 1.5 + random(`vr${i}`) * 3,
  sp: 0.2 + random(`vs${i}`) * 0.6,
  ph: random(`vp${i}`) * 6.28,
}));

/** Full-frame background + the floating island, in screen coordinates. */
export const VerticalBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCREEN_GROUND;
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 45%, #2d1760 0%, #120c3d 55%, #0b0a2e 100%)",
      }}
    >
      <svg width={SHORT_W} height={SHORT_H}>
        {DOTS.map((d, i) => (
          <circle
            key={i}
            cx={d.x + Math.sin(frame / 40 + d.ph) * 12}
            cy={(d.y - frame * d.sp + SHORT_H) % SHORT_H}
            r={d.r}
            fill={i % 3 === 0 ? COL.gold : COL.blue}
            opacity={0.18 + 0.15 * Math.sin(frame / 20 + d.ph)}
          />
        ))}
        <path
          d={`M -60 ${g} L 1140 ${g} Q 1080 ${g + 150} 540 ${g + 165} Q 0 ${g + 150} -60 ${g} Z`}
          fill={COL.islandSide}
        />
        <ellipse cx={540} cy={g} rx={600} ry={44} fill={COL.island} />
        <ellipse
          cx={420}
          cy={g - 10}
          rx={380}
          ry={16}
          fill="white"
          opacity={0.05}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** Frames one 16:9 scene inside the 9:16 screen. */
export const VerticalStage: React.FC<{
  camera: Camera;
  children: React.ReactNode;
}> = ({ camera, children }) => {
  const geo = makeGeo(camera);
  const { S, CROP_X, WORLD_Y } = geo;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        transformOrigin: "0 0",
        transform: `translate(${-CROP_X * S}px, ${WORLD_Y}px) scale(${S})`,
      }}
    >
      <VerticalCtx.Provider value={geo}>{children}</VerticalCtx.Provider>
    </div>
  );
};
