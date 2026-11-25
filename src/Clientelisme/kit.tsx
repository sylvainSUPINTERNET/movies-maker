import React, { useId } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { fontFamily } from "../FlatDemo/font";

export { fontFamily };

export const COL = {
  ink: "#1b1446",
  gold: "#ffd166",
  goldDark: "#e9a23b",
  blue: "#7fd4ff",
  pink: "#ff5d8f",
  green: "#3ccf8e",
  orange: "#ff7a59",
  purple: "#9b7bff",
  teal: "#2ec4b6",
  yellow: "#ffc94d",
  island: "#3b2c8f",
  islandSide: "#271b66",
  box: "#5f58c9",
  boxLight: "#8f7bdc",
  boxDark: "#3f3896",
};

export const GROUND = 860;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// amt < 0 darkens, amt > 0 lightens
export const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt),
  );
  return `rgb(${ch.join(",")})`;
};

const useSvgId = (prefix: string) =>
  prefix + useId().replace(/[^a-zA-Z0-9]/g, "");

// Point on a parabolic throw from (x0,y0) to (x1,y1), t in 0..1
export const arc = (
  t: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  h: number,
) => ({
  x: x0 + (x1 - x0) * t,
  y: y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * h,
});

// Fades a scene's content in and out.
export const useSceneFade = (dur: number, fade = 12) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, fade, dur - fade, dur], [0, 1, 1, 0], clamp);
};

export const titleStyle: React.CSSProperties = {
  fontFamily,
  fontWeight: 800,
  color: "white",
  textAlign: "center",
  textShadow: "0 6px 0 rgba(10,6,40,0.55)",
  lineHeight: 1.15,
};

export const rise = (p: number): React.CSSProperties => ({
  opacity: p,
  transform: `translateY(${(1 - p) * 36}px)`,
});

/* ------------------------------------------------------------------ */
/* Backdrop: dark gradient, floating particles, floating island        */
/* ------------------------------------------------------------------ */

const DOTS = new Array(50).fill(0).map((_, i) => ({
  x: random(`dx${i}`) * 1920,
  y: random(`dy${i}`) * 1080,
  r: 1.5 + random(`dr${i}`) * 3,
  sp: 0.2 + random(`ds${i}`) * 0.6,
  ph: random(`dp${i}`) * 6.28,
}));

export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 35%, #2d1760 0%, #120c3d 55%, #0b0a2e 100%)",
      }}
    >
      <svg width={1920} height={1080}>
        {DOTS.map((d, i) => (
          <circle
            key={i}
            cx={d.x + Math.sin(frame / 40 + d.ph) * 12}
            cy={(d.y - frame * d.sp + 1080) % 1080}
            r={d.r}
            fill={i % 3 === 0 ? COL.gold : COL.blue}
            opacity={0.18 + 0.15 * Math.sin(frame / 20 + d.ph)}
          />
        ))}
        {/* Floating island */}
        <path
          d={`M 110 ${GROUND} L 1810 ${GROUND} Q 1720 1010 960 1020 Q 200 1010 110 ${GROUND} Z`}
          fill={COL.islandSide}
        />
        <ellipse cx={960} cy={GROUND} rx={850} ry={58} fill={COL.island} />
        <ellipse cx={760} cy={GROUND - 14} rx={520} ry={22} fill="white" opacity={0.05} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Critter: the round explorer, parametric                             */
/* ------------------------------------------------------------------ */

type Mouth = "smile" | "sad" | "o" | "grin";

type CritterProps = {
  x: number;
  y: number;
  t: number; // local frame, drives idle animation
  color: string;
  s?: number;
  wave?: number; // 0..1
  throwArm?: number; // 0..1
  blink?: number; // 1 = open
  look?: number; // -6..6
  mouth?: Mouth;
  tie?: boolean;
  hop?: number; // px above ground
  pop?: number; // entrance scale 0..1
};

export const Critter: React.FC<CritterProps> = ({
  x,
  y,
  t,
  color,
  s = 1,
  wave = 0,
  throwArm = 0,
  blink = 1,
  look = 0,
  mouth = "smile",
  tie = false,
  hop = 0,
  pop = 1,
}) => {
  const id = useSvgId("cr");
  const dark = shade(color, -0.2);
  const belly = shade(color, 0.5);
  const breathe = Math.sin(t / 9 + x) * 0.02;
  const armAngle =
    -35 - wave * 95 + wave * Math.sin(t / 3.2) * 22 - throwArm * 140;
  const sway = Math.sin(t / 7 + x) * 8;
  const autoBlink = (t + Math.round(x)) % 90 < 4 ? 0.1 : 1;
  const eye = Math.min(blink, autoBlink);
  const sc = s * pop;

  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <ellipse rx={52 * Math.max(0.5, 1 - hop / 200)} ry={10} fill="#000" opacity={0.22} />
      <g transform={`translate(0 ${-hop}) scale(1 ${1 + breathe})`}>
        <rect x={-30} y={-34} width={20} height={36} rx={10} fill={dark} />
        <rect x={10} y={-34} width={20} height={36} rx={10} fill={dark} />

        <g transform={`translate(0 -140) rotate(${sway})`}>
          <path d="M 0 0 Q 6 -24 -2 -46" stroke={COL.ink} strokeWidth={5} strokeLinecap="round" fill="none" />
          <circle cx={-2} cy={-50} r={20} fill={COL.gold} opacity={0.2} />
          <circle cx={-2} cy={-50} r={11} fill={COL.gold} />
          <circle cx={-6} cy={-54} r={3.5} fill="white" />
        </g>

        <rect x={-78} y={-92} width={20} height={46} rx={10} fill={dark} transform="rotate(18 -68 -88)" />

        <defs>
          <clipPath id={`${id}c`}>
            <circle cx={0} cy={-84} r={64} />
          </clipPath>
          <mask id={`${id}m`}>
            <rect x={-80} y={-160} width={160} height={160} fill="white" />
            <circle cx={-14} cy={-98} r={66} fill="black" />
          </mask>
        </defs>
        <g clipPath={`url(#${id}c)`}>
          <circle cx={0} cy={-84} r={64} fill={color} />
          <ellipse cx={-4} cy={-52} rx={38} ry={30} fill={belly} />
          <rect x={-80} y={-160} width={160} height={160} fill="#3a0f40" opacity={0.22} mask={`url(#${id}m)`} />
        </g>
        <path
          d="M -54 -110 A 60 60 0 0 1 -22 -140"
          stroke="white"
          strokeOpacity={0.55}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />

        {tie ? (
          <g>
            <path d="M -11 -66 L 3 -66 L 0 -58 L -8 -58 Z" fill="#c81d4e" />
            <path d="M -8 -58 L 0 -58 L 6 -32 L -4 -22 L -14 -32 Z" fill="#e63962" />
          </g>
        ) : null}

        <g transform={`translate(${look} 0)`}>
          {[-22, 18].map((ex) => (
            <g key={ex} transform={`translate(${ex} -100) scale(1 ${eye})`}>
              <circle r={16} fill="white" />
              <circle cx={look * 0.6} cy={2} r={9} fill={COL.ink} />
              <circle cx={look * 0.6 - 3} cy={-2} r={3} fill="white" />
            </g>
          ))}
          <ellipse cx={-34} cy={-76} rx={9} ry={5} fill={COL.pink} opacity={0.45} />
          <ellipse cx={32} cy={-76} rx={9} ry={5} fill={COL.pink} opacity={0.45} />
          {mouth === "smile" && (
            <path d="M -10 -78 Q -2 -68 8 -78" stroke={COL.ink} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          )}
          {mouth === "sad" && (
            <path d="M -10 -70 Q -2 -79 8 -70" stroke={COL.ink} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          )}
          {mouth === "o" && <ellipse cx={-1} cy={-74} rx={6} ry={7} fill={COL.ink} />}
          {mouth === "grin" && <path d="M -14 -80 Q -2 -60 12 -80 Z" fill={COL.ink} />}
        </g>

        <g transform={`translate(58 -84) rotate(${armAngle})`}>
          <rect x={-10} y={0} width={20} height={48} rx={10} fill={dark} />
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */

export const Coin: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({
  x,
  y,
  s = 1,
  r = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle r={26} fill={COL.goldDark} />
    <circle cx={-2} cy={-3} r={23} fill={COL.gold} />
    <circle cx={-2} cy={-3} r={16} fill="none" stroke={COL.goldDark} strokeWidth={3} />
    <text
      x={-2}
      y={6}
      textAnchor="middle"
      fontSize={22}
      fontFamily={fontFamily}
      fontWeight={800}
      fill={COL.goldDark}
    >
      €
    </text>
  </g>
);

export const Ballot: React.FC<{ x: number; y: number; s?: number; r?: number; o?: number }> = ({
  x,
  y,
  s = 1,
  r = 0,
  o = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-30} y={-22} width={60} height={44} rx={5} fill="white" />
    <rect x={-22} y={-10} width={16} height={16} rx={3} fill="none" stroke={COL.ink} strokeWidth={3} />
    <path d="M -20 -2 L -14 4 L -4 -10" stroke={COL.pink} strokeWidth={4} strokeLinecap="round" fill="none" />
    <rect x={2} y={-9} width={20} height={5} rx={2.5} fill="#c9c3e8" />
    <rect x={2} y={2} width={14} height={5} rx={2.5} fill="#c9c3e8" />
  </g>
);

// Origin: bottom center. Slot is at (6, -205) in local coords.
export const BallotBox: React.FC<{ x: number; y: number; s?: number; squash?: number }> = ({
  x,
  y,
  s = 1,
  squash = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + squash * 0.06)} ${s * (1 - squash * 0.08)})`}>
    <ellipse cx={15} rx={160} ry={14} fill="#000" opacity={0.2} />
    <path d="M 120 0 L 150 -25 L 150 -215 L 120 -190 Z" fill={COL.boxDark} />
    <rect x={-120} y={-190} width={240} height={190} rx={6} fill={COL.box} />
    <path d="M -120 -190 L -90 -215 L 150 -215 L 120 -190 Z" fill={COL.boxLight} />
    <path d="M -36 -199 L -28 -206 L 48 -206 L 40 -199 Z" fill={COL.ink} />
    <rect x={-100} y={-170} width={12} height={130} rx={6} fill="white" opacity={0.18} />
    <text
      x={0}
      y={-78}
      textAnchor="middle"
      fontSize={50}
      fontFamily={fontFamily}
      fontWeight={800}
      fill="white"
    >
      VOTE
    </text>
    <path d="M -24 -48 L -8 -32 L 24 -62" stroke={COL.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);

export const BOX_SLOT = { x: 6, y: -205 };

// Origin: bottom center. Top opening at y = -340.
export const Jar: React.FC<{ x: number; y: number; s?: number; fill: number }> = ({
  x,
  y,
  s = 1,
  fill,
}) => {
  const id = useSvgId("jar");
  const h = 320 * fill;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx={170} ry={14} fill="#000" opacity={0.22} />
      <defs>
        <clipPath id={id}>
          <rect x={-150} y={-340} width={300} height={340} rx={40} />
        </clipPath>
      </defs>
      <rect x={-150} y={-340} width={300} height={340} rx={40} fill={COL.blue} opacity={0.14} />
      <g clipPath={`url(#${id})`}>
        <rect x={-150} y={-h} width={300} height={h} fill={COL.gold} />
        <rect x={40} y={-h} width={110} height={h} fill={COL.goldDark} opacity={0.5} />
        {[-120, -70, -20, 30, 80, 130].map((cx, i) => (
          <circle key={cx} cx={cx} cy={-h + (i % 2 ? 4 : -2)} r={24} fill={i % 2 ? COL.goldDark : COL.gold} />
        ))}
      </g>
      <rect x={-150} y={-340} width={300} height={340} rx={40} fill="none" stroke={COL.blue} strokeOpacity={0.7} strokeWidth={6} />
      <rect x={-120} y={-300} width={16} height={200} rx={8} fill="white" opacity={0.35} />
      <rect x={-168} y={-372} width={336} height={40} rx={14} fill={COL.boxLight} />
      <rect x={-168} y={-352} width={336} height={20} rx={8} fill={COL.box} />
    </g>
  );
};

export const Gift: React.FC<{ x: number; y: number; s?: number; r?: number; color?: string }> = ({
  x,
  y,
  s = 1,
  r = 0,
  color = COL.pink,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-30} y={-30} width={60} height={60} rx={6} fill={color} />
    <rect x={8} y={-30} width={22} height={60} fill="#000" opacity={0.12} />
    <rect x={-6} y={-30} width={12} height={60} fill={COL.gold} />
    <rect x={-30} y={-6} width={60} height={12} fill={COL.gold} />
    <ellipse cx={-12} cy={-36} rx={14} ry={8} fill={COL.gold} transform="rotate(-20 -12 -36)" />
    <ellipse cx={12} cy={-36} rx={14} ry={8} fill={COL.gold} transform="rotate(20 12 -36)" />
  </g>
);

export const Heart: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({
  x,
  y,
  s = 1,
  o = 1,
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M 0 12 C -28 -8 -18 -32 0 -18 C 18 -32 28 -8 0 12 Z"
    fill={COL.pink}
    opacity={o}
  />
);
