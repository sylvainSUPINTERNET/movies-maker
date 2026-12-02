import React from "react";
import { COL, fontFamily, shade } from "../Clientelisme/kit";

/* ------------------------------------------------------------------ */
/* Geometry: 2x2 grid centered on the axes crossing                    */
/* x axis = croissance (right) / ralentissement (left)                 */
/* y axis = inflation (up) / déflation (down)                          */
/* ------------------------------------------------------------------ */

export const GX = 960;
export const GY = 538;
const TW = 400;
const TH = 250;
const GAP = 18;
const RIGHT = GX + GAP / 2 + TW / 2;
const LEFT = GX - GAP / 2 - TW / 2;
const TOP = GY - GAP / 2 - TH / 2;
const BOTTOM = GY + GAP / 2 + TH / 2;

export type QuadKey = "actions" | "reel" | "or" | "obligations";

export const QUADS: { key: QuadKey; col: string; cx: number; cy: number; label: string }[] = [
  { key: "actions", col: COL.green, cx: RIGHT, cy: BOTTOM, label: "Actions" },
  { key: "reel", col: COL.orange, cx: RIGHT, cy: TOP, label: "Actifs réels" },
  { key: "or", col: COL.pink, cx: LEFT, cy: TOP, label: "Or" },
  { key: "obligations", col: COL.blue, cx: LEFT, cy: BOTTOM, label: "Obligations" },
];

/* ------------------------------------------------------------------ */
/* Icons (origin: center, roughly 200 x 150)                           */
/* ------------------------------------------------------------------ */

const StocksIcon: React.FC<{ on: number }> = ({ on }) => (
  <g>
    {[40, 65, 90, 120].map((h, i) => (
      <g key={i}>
        <rect x={-80 + i * 42} y={60 - h * on} width={30} height={h * on} rx={6} fill={shade(COL.green, -0.1 * i)} />
        <rect x={-80 + i * 42 + 18} y={60 - h * on} width={12} height={h * on} fill="#000" opacity={0.12} />
      </g>
    ))}
    <path
      d="M -90 20 L -45 -10 L -5 8 L 70 -62"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - on}
      stroke={COL.gold}
      strokeWidth={11}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M 46 -66 L 78 -72 L 72 -40 Z"
      fill={COL.gold}
      opacity={on > 0.9 ? 1 : 0}
    />
  </g>
);

const RealIcon: React.FC = () => (
  <g>
    <g transform="translate(-48 12)">
      <rect x={-44} y={-30} width={88} height={74} rx={6} fill={COL.boxLight} />
      <rect x={14} y={-30} width={30} height={74} fill="#000" opacity={0.12} />
      <path d="M -58 -26 L 0 -78 L 58 -26 Z" fill={COL.orange} />
      <path d="M 0 -78 L 58 -26 L 30 -26 Z" fill="#000" opacity={0.12} />
      <rect x={-12} y={8} width={24} height={36} rx={4} fill={COL.ink} />
      <rect x={14} y={-14} width={20} height={18} rx={3} fill={COL.yellow} />
      <rect x={-34} y={-14} width={20} height={18} rx={3} fill={COL.yellow} />
    </g>
    <g transform="translate(62 18)">
      <ellipse cy={38} rx={34} ry={9} fill="#2a2266" />
      <rect x={-34} y={-46} width={68} height={84} rx={12} fill="#3d3577" />
      <rect x={10} y={-46} width={24} height={84} fill="#000" opacity={0.15} />
      <rect x={-34} y={-22} width={68} height={7} fill={COL.goldDark} />
      <rect x={-34} y={14} width={68} height={7} fill={COL.goldDark} />
      <ellipse cy={-46} rx={34} ry={9} fill="#5a4fa3" />
      <path d="M 0 -10 Q 10 2 0 8 Q -10 2 0 -10 Z" fill={COL.gold} />
    </g>
  </g>
);

const Ingot: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -46 0 L 46 0 L 34 -32 L -34 -32 Z" fill={COL.goldDark} />
    <path d="M -40 -6 L 40 -6 L 30 -32 L -30 -32 Z" fill={COL.gold} />
    <rect x={-18} y={-24} width={36} height={8} rx={4} fill="white" opacity={0.45} />
  </g>
);

const Sparkle: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M 0 -16 Q 3 -3 16 0 Q 3 3 0 16 Q -3 3 -16 0 Q -3 -3 0 -16 Z"
    fill="white"
  />
);

const GoldIcon: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Ingot x={-48} y={52} />
    <Ingot x={48} y={52} />
    <Ingot x={0} y={20} />
    <Sparkle x={-60} y={-30} s={0.6 + 0.4 * Math.sin(t / 6)} />
    <Sparkle x={62} y={-10} s={0.6 + 0.4 * Math.sin(t / 6 + 2)} />
    <Sparkle x={20} y={-50} s={0.5 + 0.4 * Math.sin(t / 6 + 4)} />
  </g>
);

const BondIcon: React.FC<{ seal: number }> = ({ seal }) => (
  <g>
    <g transform="rotate(-6)">
      <rect x={-70} y={-72} width={140} height={150} rx={10} fill="#f4f1ff" />
      <path d="M 42 -72 L 70 -44 L 42 -44 Z" fill="#c9c3e8" />
      <text x={-4} y={-36} textAnchor="middle" fontSize={28} fontFamily={fontFamily} fontWeight={800} fill={COL.ink}>
        ÉTAT
      </text>
      {[-14, 4, 22].map((y, i) => (
        <rect key={y} x={-50} y={y} width={i === 2 ? 56 : 96} height={8} rx={4} fill="#c9c3e8" />
      ))}
    </g>
    <g transform={`translate(42 50) scale(${seal})`}>
      <path d="M -14 10 L -22 44 L -8 36 L 0 48 L 6 14 Z" fill={COL.blue} />
      <path d="M 14 10 L 22 44 L 8 36 L 0 48 L -6 14 Z" fill={shade(COL.blue, -0.25)} />
      <circle r={28} fill={COL.blue} />
      <circle r={19} fill="none" stroke="white" strokeWidth={4} opacity={0.8} />
      <path d="M -8 0 L -2 7 L 10 -7" stroke="white" strokeWidth={5} strokeLinecap="round" fill="none" />
    </g>
  </g>
);

export const QuadIcon: React.FC<{ k: QuadKey; t: number; on: number }> = ({ k, t, on }) => {
  if (k === "actions") return <StocksIcon on={on} />;
  if (k === "reel") return <RealIcon />;
  if (k === "or") return <GoldIcon t={t} />;
  return <BondIcon seal={Math.min(1, on)} />;
};

/* ------------------------------------------------------------------ */
/* Arrow marker (inflation up / déflation down)                        */
/* ------------------------------------------------------------------ */

export const ArrowMark: React.FC<{ x: number; y: number; s?: number; color: string; down?: boolean; o?: number }> = ({
  x,
  y,
  s = 1,
  color,
  down = false,
  o = 1,
}) => (
  <path
    transform={`translate(${x} ${y}) rotate(${down ? 180 : 0}) scale(${s})`}
    d="M 0 -32 L 24 -2 L 9 -2 L 9 30 L -9 30 L -9 -2 L -24 -2 Z"
    fill={color}
    opacity={o}
  />
);

/* ------------------------------------------------------------------ */
/* Axes                                                                */
/* ------------------------------------------------------------------ */

const AXW = 470;
const AXH = 292;

const axisLabel = (txt: string, x: number, y: number, anchor: "start" | "middle" | "end", o: number) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={38} fontFamily={fontFamily} fontWeight={800} fill="white" opacity={o}>
    {txt}
  </text>
);

export const Axes: React.FC<{ p: number; hLab: number; vLab: number; o?: number }> = ({ p, hLab, vLab, o = 1 }) => {
  const head = p > 0.97 ? 1 : 0;
  return (
    <g opacity={o}>
      <line x1={GX - AXW * p} y1={GY} x2={GX + AXW * p} y2={GY} stroke={COL.boxLight} strokeWidth={8} strokeLinecap="round" />
      <line x1={GX} y1={GY - AXH * p} x2={GX} y2={GY + AXH * p} stroke={COL.boxLight} strokeWidth={8} strokeLinecap="round" />
      <g opacity={head} fill={COL.boxLight}>
        <path d={`M ${GX + AXW + 22} ${GY} L ${GX + AXW - 4} ${GY - 18} L ${GX + AXW - 4} ${GY + 18} Z`} />
        <path d={`M ${GX - AXW - 22} ${GY} L ${GX - AXW + 4} ${GY - 18} L ${GX - AXW + 4} ${GY + 18} Z`} />
        <path d={`M ${GX} ${GY - AXH - 22} L ${GX - 18} ${GY - AXH + 4} L ${GX + 18} ${GY - AXH + 4} Z`} />
        <path d={`M ${GX} ${GY + AXH + 22} L ${GX - 18} ${GY + AXH - 4} L ${GX + 18} ${GY + AXH - 4} Z`} />
      </g>
      {axisLabel("Croissance", GX + AXW + 36, GY + 13, "start", hLab)}
      {axisLabel("Ralentissement", GX - AXW - 36, GY + 13, "end", hLab)}
      {axisLabel("Inflation", GX + 34, GY - AXH + 10, "start", vLab)}
      {axisLabel("Déflation", GX + 34, GY + AXH + 4, "start", vLab)}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Board                                                               */
/* ------------------------------------------------------------------ */

type BoardProps = {
  t: number;
  tilesIn?: number[];
  iconsIn?: number[];
  lit?: number[]; // per tile highlight 0..1
  dim?: number[]; // per tile dimming 0..1
  pop?: number[]; // per tile extra icon scale
};

const ones = [1, 1, 1, 1];
const zeros = [0, 0, 0, 0];

export const Board: React.FC<BoardProps> = ({
  t,
  tilesIn = ones,
  iconsIn = ones,
  lit = zeros,
  dim = zeros,
  pop = zeros,
}) => {
  // Draw the most highlighted tile last so its scale-up sits on top.
  const order = [0, 1, 2, 3].sort((a, b) => lit[a] - lit[b]);
  return (
    <g>
      {order.map((i) => {
        const q = QUADS[i];
        const s = tilesIn[i] * (1 + 0.07 * lit[i]);
        if (tilesIn[i] <= 0.001) return null;
        return (
          <g key={q.key} transform={`translate(${q.cx} ${q.cy}) scale(${s})`} opacity={1 - 0.7 * dim[i]}>
            <rect x={-TW / 2 - 14} y={-TH / 2 - 14} width={TW + 28} height={TH + 28} rx={44} fill={q.col} opacity={0.18 * lit[i]} />
            <rect x={-TW / 2} y={-TH / 2} width={TW} height={TH} rx={34} fill={q.col} opacity={0.14 + 0.2 * lit[i]} />
            <rect x={-TW / 2} y={-TH / 2} width={TW} height={TH} rx={34} fill="none" stroke={q.col} strokeWidth={6} opacity={0.55 + 0.45 * lit[i]} />
            <g transform={`translate(0 -24) scale(${iconsIn[i] * (0.85 + 0.2 * pop[i])})`}>
              <QuadIcon k={q.key} t={t} on={iconsIn[i]} />
            </g>
            <text
              x={0}
              y={TH / 2 - 22}
              textAnchor="middle"
              fontSize={36}
              fontFamily={fontFamily}
              fontWeight={800}
              fill="white"
              opacity={iconsIn[i]}
            >
              {q.label}
            </text>
          </g>
        );
      })}
    </g>
  );
};
