import React from "react";
import { COL, fontFamily } from "../Clientelisme/kit";

/* ------------------------------------------------------------------ */
/* Pie (top view). Origin: center.                                     */
/* ------------------------------------------------------------------ */

export const Pie: React.FC<{
  x: number;
  y: number;
  r: number;
  slices: number;
}> = ({ x, y, r, slices }) => {
  const n = Math.max(1, Math.round(slices));
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx={0}
        cy={r * 0.12}
        rx={r * 1.18}
        ry={r * 1.12}
        fill="#000"
        opacity={0.18}
      />
      <circle r={r * 1.15} fill={COL.boxLight} />
      <circle
        r={r * 1.15}
        fill="none"
        stroke={COL.box}
        strokeWidth={r * 0.05}
      />
      <circle r={r} fill={COL.goldDark} />
      <circle r={r * 0.86} fill={COL.gold} />
      {new Array(n).fill(0).map((_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const m = a + Math.PI / n;
        return (
          <g key={i}>
            <line
              x1={0}
              y1={0}
              x2={Math.cos(a) * r}
              y2={Math.sin(a) * r}
              stroke={COL.goldDark}
              strokeWidth={Math.max(3, r * 0.03)}
              strokeLinecap="round"
            />
            <circle
              cx={Math.cos(m) * r * 0.6}
              cy={Math.sin(m) * r * 0.6}
              r={r * 0.09}
              fill={COL.pink}
            />
            <circle
              cx={Math.cos(m) * r * 0.6 - r * 0.03}
              cy={Math.sin(m) * r * 0.6 - r * 0.03}
              r={r * 0.025}
              fill="white"
              opacity={0.8}
            />
          </g>
        );
      })}
      <path
        d={`M ${-r * 0.7} ${-r * 0.35} A ${r * 0.8} ${r * 0.8} 0 0 1 ${-r * 0.3} ${-r * 0.72}`}
        stroke="white"
        strokeOpacity={0.5}
        strokeWidth={r * 0.05}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Lightbulb. Origin: center of the glass.                             */
/* ------------------------------------------------------------------ */

export const Bulb: React.FC<{
  x: number;
  y: number;
  s?: number;
  glow?: number;
}> = ({ x, y, s = 1, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={70} fill={COL.yellow} opacity={0.18 * glow} />
    {new Array(8).fill(0).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <line
          key={i}
          x1={Math.cos(a) * 52}
          y1={Math.sin(a) * 52}
          x2={Math.cos(a) * (62 + 10 * glow)}
          y2={Math.sin(a) * (62 + 10 * glow)}
          stroke={COL.yellow}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={glow}
        />
      );
    })}
    <circle r={38} fill={COL.yellow} />
    <path d="M -14 30 L 14 30 L 12 46 L -12 46 Z" fill={COL.yellow} />
    <rect x={-15} y={44} width={30} height={10} rx={4} fill={COL.boxLight} />
    <rect x={-13} y={56} width={26} height={9} rx={4} fill={COL.box} />
    <path
      d="M -10 8 L -4 -6 L 4 8 L 10 -6"
      stroke={COL.goldDark}
      strokeWidth={4}
      fill="none"
      strokeLinecap="round"
    />
    <path
      d="M -24 -14 A 26 26 0 0 1 -8 -30"
      stroke="white"
      strokeWidth={6}
      strokeLinecap="round"
      fill="none"
      opacity={0.7}
    />
  </g>
);

/* ------------------------------------------------------------------ */
/* Coin stack (side view). Origin: bottom center.                      */
/* ------------------------------------------------------------------ */

export const COIN_H = 18;

export const FlatCoin: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-COIN_H} width={100} height={COIN_H} fill={COL.goldDark} />
    <ellipse cy={0} rx={50} ry={12} fill={COL.goldDark} />
    <ellipse cy={-COIN_H} rx={50} ry={12} fill={COL.gold} />
    <ellipse
      cy={-COIN_H}
      rx={32}
      ry={7}
      fill="none"
      stroke={COL.goldDark}
      strokeWidth={3}
    />
  </g>
);

export const CoinStack: React.FC<{ x: number; y: number; n: number }> = ({
  x,
  y,
  n,
}) => (
  <g>
    <ellipse cx={x} cy={y} rx={66} ry={12} fill="#000" opacity={0.22} />
    {new Array(Math.max(0, n)).fill(0).map((_, i) => (
      <FlatCoin key={i} x={x + (i % 2 ? 3 : -3)} y={y - i * COIN_H} />
    ))}
  </g>
);

/* ------------------------------------------------------------------ */
/* Growth chart: exponential population vs linear food (Malthus)       */
/* ------------------------------------------------------------------ */

export const CH = { x0: 360, y0: 800, w: 1100, h: 470 };

export const popF = (t: number) => 0.06 * Math.pow(2, 4 * t);
export const foodF = (t: number, boost: number) =>
  0.2 + 0.45 * t + boost * 2.2 * Math.max(0, t - 0.55) ** 2;

export const toXY = (t: number, v: number) => ({
  x: CH.x0 + t * CH.w,
  y: CH.y0 - Math.min(v, 1.08) * CH.h,
});

// Crossing point of the two curves without innovation
export const CROSS_T = (() => {
  let t = 0;
  while (t < 1 && popF(t) < foodF(t, 0)) t += 0.001;
  return t;
})();

const pathOf = (f: (t: number) => number, reveal: number) => {
  const N = 80;
  let d = "";
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * reveal;
    const p = toXY(t, f(t));
    d += `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
  }
  return d;
};

export const GrowthChart: React.FC<{
  reveal: number;
  boost: number;
  axesIn: number;
}> = ({ reveal, boost, axesIn }) => {
  const { x0, y0, w, h } = CH;
  const r = Math.max(0.001, reveal);
  const popEnd = toXY(r, popF(r));
  const foodEnd = toXY(r, foodF(r, boost));
  const label = (txt: string, x: number, y: number, color: string) => (
    <text
      x={x}
      y={y}
      fontSize={36}
      fontFamily={fontFamily}
      fontWeight={800}
      fill={color}
    >
      {txt}
    </text>
  );
  return (
    <g opacity={axesIn}>
      <rect
        x={x0 - 40}
        y={y0 - h - 50}
        width={w + 280}
        height={h + 90}
        rx={36}
        fill="white"
        opacity={0.05}
      />
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <line
          key={k}
          x1={x0}
          x2={x0 + w * axesIn}
          y1={y0 - k * h}
          y2={y0 - k * h}
          stroke="white"
          strokeOpacity={0.08}
          strokeWidth={3}
        />
      ))}
      <line
        x1={x0}
        y1={y0}
        x2={x0 + w * axesIn + 30}
        y2={y0}
        stroke={COL.boxLight}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <line
        x1={x0}
        y1={y0}
        x2={x0}
        y2={y0 - (h + 30) * axesIn}
        stroke={COL.boxLight}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <text
        x={x0 + w + 20}
        y={y0 + 52}
        textAnchor="end"
        fontSize={30}
        fontFamily={fontFamily}
        fontWeight={800}
        fill="white"
        opacity={0.7}
      >
        Temps
      </text>

      {reveal > 0 && (
        <>
          <path
            d={pathOf((t) => foodF(t, boost), r)}
            stroke={COL.green}
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d={pathOf(popF, r)}
            stroke={COL.pink}
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx={foodEnd.x} cy={foodEnd.y} r={14} fill={COL.green} />
          <circle cx={popEnd.x} cy={popEnd.y} r={14} fill={COL.pink} />
          {label(
            "Population",
            popEnd.x + 26,
            popEnd.y + (popEnd.y < foodEnd.y ? -6 : 34),
            COL.pink,
          )}
          {label(
            "Nourriture",
            foodEnd.x + 26,
            foodEnd.y + (foodEnd.y <= popEnd.y ? -6 : 34),
            COL.green,
          )}
        </>
      )}
    </g>
  );
};
