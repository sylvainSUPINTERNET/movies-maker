import React from "react";
import { COL, fontFamily, shade } from "../Clientelisme/kit";
import { QuadIcon } from "../QuatreCadrans/board";

/* ------------------------------------------------------------------ */
/* Weather icons: one per economic regime. Origin: center (~150 wide)  */
/* ------------------------------------------------------------------ */

export type Weather = "sun" | "flame" | "snow" | "storm";

const Sun: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g transform={`rotate(${t * 1.2})`}>
      {new Array(10).fill(0).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={Math.cos(a) * 60}
            y1={Math.sin(a) * 60}
            x2={Math.cos(a) * 80}
            y2={Math.sin(a) * 80}
            stroke={COL.yellow}
            strokeWidth={10}
            strokeLinecap="round"
          />
        );
      })}
    </g>
    <circle r={48} fill={COL.yellow} />
    <circle
      r={48}
      fill={COL.goldDark}
      opacity={0.25}
      transform="translate(10 8) scale(0.85)"
    />
    <path
      d="M -28 -18 A 32 32 0 0 1 -10 -34"
      stroke="white"
      strokeWidth={7}
      strokeLinecap="round"
      fill="none"
      opacity={0.7}
    />
  </g>
);

const Flame: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`scale(1 ${1 + Math.sin(t / 3) * 0.06})`}>
    <path
      d="M 0 -78 C 44 -34 56 0 44 34 C 32 66 -32 66 -44 34 C -56 0 -24 -22 0 -78 Z"
      fill={COL.orange}
    />
    <path
      d="M 0 -30 C 22 -6 28 14 20 34 C 14 50 -14 50 -20 34 C -28 14 -12 0 0 -30 Z"
      fill={COL.yellow}
    />
    <path
      d="M -30 -4 C -36 10 -34 24 -26 32"
      stroke="white"
      strokeWidth={6}
      strokeLinecap="round"
      fill="none"
      opacity={0.5}
    />
  </g>
);

const Snow: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`rotate(${Math.sin(t / 20) * 10})`}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <line
          x1={0}
          y1={-70}
          x2={0}
          y2={70}
          stroke={COL.blue}
          strokeWidth={12}
          strokeLinecap="round"
        />
        {[-1, 1].map((d) => (
          <g key={d}>
            <path
              d={`M -18 ${d * -62} L 0 ${d * -44} L 18 ${d * -62}`}
              stroke={COL.blue}
              strokeWidth={9}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        ))}
      </g>
    ))}
    <circle r={14} fill="white" />
  </g>
);

export const Cloud: React.FC<{ fill?: string }> = ({ fill = "#8f8ab8" }) => (
  <g>
    <circle cx={-40} cy={6} r={36} fill={fill} />
    <circle cx={6} cy={-16} r={48} fill={fill} />
    <circle cx={50} cy={8} r={32} fill={fill} />
    <rect x={-76} y={6} width={158} height={36} rx={18} fill={fill} />
    <circle cx={6} cy={-16} r={48} fill="white" opacity={0.08} />
  </g>
);

const Storm: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path
      d="M 4 30 L -18 72 L 2 72 L -10 108 L 28 58 L 8 58 L 22 30 Z"
      fill={COL.gold}
      opacity={t % 40 < 26 ? 1 : 0.35}
    />
    <g transform="translate(0 -14)">
      <Cloud />
    </g>
  </g>
);

export const WeatherIcon: React.FC<{
  k: Weather;
  t: number;
  x?: number;
  y?: number;
  s?: number;
  o?: number;
}> = ({ k, t, x = 0, y = 0, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {k === "sun" && <Sun t={t} />}
    {k === "flame" && <Flame t={t} />}
    {k === "snow" && <Snow t={t} />}
    {k === "storm" && <Storm t={t} />}
  </g>
);

/* ------------------------------------------------------------------ */
/* Cash icon (banknotes + coin)                                        */
/* ------------------------------------------------------------------ */

const Note: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect
      x={-80}
      y={-42}
      width={160}
      height={84}
      rx={10}
      fill={shade(COL.green, -0.15)}
    />
    <rect
      x={-70}
      y={-32}
      width={140}
      height={64}
      rx={6}
      fill="none"
      stroke="white"
      strokeOpacity={0.5}
      strokeWidth={4}
    />
    <circle r={22} fill={COL.green} />
    <text
      y={10}
      textAnchor="middle"
      fontSize={30}
      fontFamily={fontFamily}
      fontWeight={800}
      fill="white"
    >
      €
    </text>
  </g>
);

const CashIcon: React.FC = () => (
  <g>
    <Note x={-8} y={12} r={-8} />
    <Note x={6} y={-6} r={4} />
  </g>
);

/* ------------------------------------------------------------------ */
/* Permanent portfolio pie: four equal slices                          */
/* ------------------------------------------------------------------ */

export type Part = "actions" | "or" | "obligations" | "cash";

// Clockwise from top: slice i covers angles [-90 + 90i, 90i]
export const PARTS: {
  key: Part;
  col: string;
  label: string;
  weather: Weather;
  regime: string;
}[] = [
  {
    key: "actions",
    col: COL.green,
    label: "Actions",
    weather: "sun",
    regime: "Croissance",
  },
  {
    key: "or",
    col: COL.pink,
    label: "Or",
    weather: "flame",
    regime: "Inflation",
  },
  {
    key: "obligations",
    col: COL.blue,
    label: "Obligations",
    weather: "snow",
    regime: "Déflation",
  },
  {
    key: "cash",
    col: COL.purple,
    label: "Cash",
    weather: "storm",
    regime: "Récession",
  },
];

const rad = (d: number) => (d * Math.PI) / 180;

type PieProps = {
  x: number;
  y: number;
  r: number;
  t: number;
  slicesIn?: number[];
  explode?: number[];
  dim?: number[];
  labels?: number;
};

const ones = [1, 1, 1, 1];
const zeros = [0, 0, 0, 0];

export const PortfolioPie: React.FC<PieProps> = ({
  x,
  y,
  r,
  t,
  slicesIn = ones,
  explode = zeros,
  dim = zeros,
  labels = 1,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse
      cx={0}
      cy={r + 30}
      rx={r * 0.9}
      ry={18}
      fill="#000"
      opacity={0.2}
    />
    {PARTS.map((p, i) => {
      const a0 = rad(-90 + i * 90);
      const a1 = rad(i * 90);
      const am = rad(-45 + i * 90);
      const inP = slicesIn[i];
      if (inP <= 0.001) return null;
      const off = explode[i] * 34 + (1 - inP) * 700;
      const ox = Math.cos(am) * off;
      const oy = Math.sin(am) * off;
      const d = `M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`;
      const inner = r * 0.88;
      const dIn = `M 0 0 L ${Math.cos(a0) * inner} ${Math.sin(a0) * inner} A ${inner} ${inner} 0 0 1 ${Math.cos(a1) * inner} ${Math.sin(a1) * inner} Z`;
      const ix = Math.cos(am) * r * 0.55;
      const iy = Math.sin(am) * r * 0.55;
      const lx = Math.cos(am) * (r + 46);
      const ly = Math.sin(am) * (r + 46);
      const right = Math.cos(am) > 0;
      return (
        <g
          key={p.key}
          transform={`translate(${ox} ${oy})`}
          opacity={Math.min(1, inP * 1.5) * (1 - 0.65 * dim[i])}
        >
          <path d={d} fill={shade(p.col, -0.25)} />
          <path d={dIn} fill={p.col} />
          <path
            d={d}
            fill="none"
            stroke="#120c3d"
            strokeWidth={8}
            strokeLinejoin="round"
          />
          <g
            transform={`translate(${ix} ${iy}) scale(${(r / 250) * 0.72 * (1 + 0.2 * explode[i])})`}
          >
            {p.key === "cash" ? (
              <CashIcon />
            ) : (
              <QuadIcon k={p.key} t={t} on={1} />
            )}
          </g>
          <text
            x={lx}
            y={ly + 12}
            textAnchor={right ? "start" : "end"}
            fontSize={42}
            fontFamily={fontFamily}
            fontWeight={800}
            fill="white"
            opacity={labels}
          >
            {p.label}
          </text>
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------------------------ */
/* Umbrella canopy. Origin: canopy bottom center.                      */
/* ------------------------------------------------------------------ */

export const Umbrella: React.FC<{ x: number; y: number; w: number }> = ({
  x,
  y,
  w,
}) => {
  const h = w * 0.62;
  const n = 6;
  const seg = (w * 2) / n;
  let scallops = "";
  for (let i = n - 1; i >= 0; i--) {
    const x0 = -w + seg * (i + 1);
    const x1 = -w + seg * i;
    scallops += ` Q ${(x0 + x1) / 2} ${-h * 0.18} ${x1} 0`;
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M ${-w} 0 Q ${-w} ${-h} 0 ${-h} Q ${w} ${-h} ${w} 0 ${scallops} Z`}
        fill={COL.pink}
      />
      {[-2, 0, 2].map((k) => (
        <path
          key={k}
          d={`M 0 ${-h} Q ${k * seg * 0.35} ${-h * 0.5} ${(k * seg) / 2} ${-h * 0.09}`}
          stroke="#000"
          strokeOpacity={0.15}
          strokeWidth={6}
          fill="none"
        />
      ))}
      <path
        d={`M ${-w * 0.7} ${-h * 0.62} Q ${-w * 0.5} ${-h * 0.92} ${-w * 0.2} ${-h * 0.98}`}
        stroke="white"
        strokeOpacity={0.45}
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
      />
      <rect
        x={-6}
        y={-h - 28}
        width={12}
        height={30}
        rx={6}
        fill={COL.boxLight}
      />
    </g>
  );
};
