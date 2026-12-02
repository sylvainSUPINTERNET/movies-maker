import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { arc, clamp, COL, Coin, Critter, fontFamily, GROUND, Jar, useSceneFade } from "../Clientelisme/kit";
import { CoinStack } from "../Decroissance/props";
import { Cloud } from "../Recession/props";
import { Title, useSqueeze } from "../shared/vertical";

/* All timings are frames at 30 fps, synced to the word timestamps of
   public/dette/voix-0N-*.words.json (see comments per scene). */

const hl = (s: string, color: string = COL.gold) => <span style={{ color, whiteSpace: "nowrap" }}>{s}</span>;

const useTitle = (delay = 2) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 14 } });
};

const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");

const Label: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({
  x,
  y,
  size = 40,
  color = "white",
  o = 1,
  children,
}) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontFamily={fontFamily} fontWeight={800} fill={color} opacity={o}>
    {children}
  </text>
);

const Flash: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: "absolute", inset: -3000, backgroundColor: "white", opacity: o }} />
);

const Bolt: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M 4 0 L -18 42 L 2 42 L -10 78 L 28 28 L 8 28 L 22 0 Z"
    fill={COL.gold}
  />
);

/* ------------------------------------------------------------------ */
/* 1. 119 % de dette                                                   */
/* "cent dix-neuf pour cent" 1.44s → f43, "budget" 3.60s → f108,       */
/* "rejeté" 5.28s → f158                                               */
/* ------------------------------------------------------------------ */

export const DEBT_DUR = 207;
const REJECT_AT = 156;

export const DebtScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DEBT_DUR);
  const sq = useSqueeze();

  const grow = interpolate(frame, [12, 80], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const n = Math.round(grow * 22);
  const towerTop = GROUND - n * 18;
  const docIn = spring({ frame: frame - 104, fps, config: { damping: 11 } });
  const stamp = spring({ frame: frame - REJECT_AT, fps, config: { damping: 9, mass: 0.6 } });
  const shake = frame > REJECT_AT && frame < REJECT_AT + 12 ? Math.sin(frame * 3) * 10 : 0;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <CoinStack x={1120} y={GROUND} n={n} />
        <Label x={1120} y={towerTop - 40} size={66} color={COL.gold} o={Math.min(1, grow * 4)}>
          {fmt(grow * 3595)} Md€
        </Label>

        {/* Budget 2027 document, stamped "REJETÉ" */}
        {frame >= 104 && (
          <g transform={`translate(${760 + shake} ${600}) rotate(-5) scale(${docIn})`}>
            <rect x={-115} y={-150} width={230} height={300} rx={14} fill="#f4f1ff" />
            <path d="M 80 -150 L 115 -115 L 80 -115 Z" fill="#c9c3e8" />
            <text y={-90} textAnchor="middle" fontSize={40} fontFamily={fontFamily} fontWeight={800} fill={COL.ink}>
              BUDGET
            </text>
            <text y={-40} textAnchor="middle" fontSize={50} fontFamily={fontFamily} fontWeight={800} fill={COL.box}>
              2027
            </text>
            {[10, 40, 70, 100].map((y, i) => (
              <rect key={y} x={-80} y={y} width={i === 3 ? 90 : 160} height={10} rx={5} fill="#c9c3e8" />
            ))}
            {frame >= REJECT_AT && (
              <g transform={`rotate(-16) scale(${2.2 - 1.2 * stamp})`} opacity={Math.min(1, stamp * 2)}>
                <rect x={-122} y={-40} width={244} height={80} rx={12} fill="none" stroke={COL.pink} strokeWidth={9} />
                <text y={18} textAnchor="middle" fontSize={50} fontFamily={fontFamily} fontWeight={800} fill={COL.pink}>
                  REJETÉ
                </text>
              </g>
            )}
          </g>
        )}

        <Critter x={sq(470)} y={GROUND} t={frame} color={COL.orange} s={0.9} look={6}
          pop={spring({ frame: frame - 4, fps, config: { damping: 10 } })}
          mouth={frame > REJECT_AT ? "sad" : frame > 43 ? "o" : "smile"} />
        <Critter x={sq(1450)} y={GROUND} t={frame + 7} color={COL.teal} s={0.9} look={-6}
          pop={spring({ frame: frame - 10, fps, config: { damping: 10 } })}
          mouth={frame > REJECT_AT ? "sad" : frame > 43 ? "o" : "smile"} />
      </svg>
      <Title p={useTitle()}>{hl("119 %", COL.pink)} de dette</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. L'effet boule de neige                                           */
/* "boule de neige" 2.32s → f70, "intérêts" 3.84s → f115,              */
/* "grossit toute seule" 6.48s → f194                                  */
/* ------------------------------------------------------------------ */

export const SNOW_DUR = 243;
const HILL = { x0: 360, y0: 360, x1: 1320, y1: GROUND };
const SLOPE = (HILL.y1 - HILL.y0) / (HILL.x1 - HILL.x0);
const DIR = (() => {
  const l = Math.hypot(HILL.x1 - HILL.x0, HILL.y1 - HILL.y0);
  return { x: (HILL.x1 - HILL.x0) / l, y: (HILL.y1 - HILL.y0) / l };
})();
const NORMAL = { x: DIR.y, y: -DIR.x };
const ROLL = [60, 200];
const POPS = [115, 140, 165];

export const SnowballScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(SNOW_DUR);

  const t = interpolate(frame, ROLL, [0, 1], clamp);
  const p = t * t; // accelerates
  const r = 28 + 108 * p;
  const sx = 430 + p * (1180 - 430);
  const sy = HILL.y0 + (sx - HILL.x0) * SLOPE;
  const cx = sx + NORMAL.x * r;
  const cy = sy + NORMAL.y * r;
  const dist = (p * (1180 - 430)) / DIR.x;
  const rot = (dist / Math.max(28, r)) * 57.3;
  const coins = 3 + Math.floor(p * 9);
  const hillIn = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <g opacity={hillIn}>
          <path d={`M ${HILL.x0 - 40} ${HILL.y0} L ${HILL.x1} ${HILL.y1} L ${HILL.x0 - 40} ${HILL.y1} Z`} fill={COL.box} />
          <path d={`M ${HILL.x0 - 40} ${HILL.y0} L ${HILL.x1} ${HILL.y1}`} stroke={COL.boxLight} strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${HILL.x0 - 40} ${HILL.y0 + 30} L ${HILL.x0 + 300} ${HILL.y0 + 186}`} stroke="white" strokeOpacity={0.12} strokeWidth={10} strokeLinecap="round" />
        </g>

        {/* The snowball made of debt */}
        <g transform={`translate(${cx} ${cy})`}>
          <ellipse cx={0} cy={r * 0.98} rx={r * 0.8} ry={r * 0.12} fill="#000" opacity={0.2} />
          <g transform={`rotate(${rot})`}>
            <circle r={r} fill="#eef0ff" />
            <circle r={r} fill="none" stroke="#c9c3e8" strokeWidth={Math.max(3, r * 0.05)} />
            {new Array(coins).fill(0).map((_, i) => {
              const a = (i * 137.5 * Math.PI) / 180;
              const d = r * (0.3 + 0.55 * ((i * 0.37) % 1));
              return (
                <g key={i} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d}) scale(${r / 110})`}>
                  <circle r={22} fill={COL.goldDark} />
                  <circle cx={-2} cy={-2} r={18} fill={COL.gold} />
                  <text x={-2} y={6} textAnchor="middle" fontSize={20} fontFamily={fontFamily} fontWeight={800} fill={COL.goldDark}>
                    €
                  </text>
                </g>
              );
            })}
          </g>
          <path d={`M ${-r * 0.6} ${-r * 0.45} A ${r * 0.75} ${r * 0.75} 0 0 1 ${-r * 0.2} ${-r * 0.72}`}
            stroke="white" strokeWidth={Math.max(4, r * 0.08)} strokeLinecap="round" fill="none" opacity={0.8} />
        </g>

        {POPS.map((f, i) => {
          const k = frame - f;
          if (k < 0 || k > 40) return null;
          const s = spring({ frame: k, fps, config: { damping: 9 } });
          return (
            <Label key={i} x={cx + 40 + i * 20} y={cy - r - 30 - k * 2.2} size={52 * s} color={COL.pink}
              o={interpolate(k, [28, 40], [1, 0], clamp)}>
              + intérêts
            </Label>
          );
        })}

        <Critter x={1480} y={GROUND} t={frame} color={COL.yellow} s={0.9} look={-6}
          pop={spring({ frame: frame - 6, fps, config: { damping: 10 } })}
          mouth={frame > 190 ? "sad" : frame > 115 ? "o" : "smile"}
          hop={frame > 190 && frame < 215 ? Math.abs(Math.sin(frame / 3)) * 24 : 0} />
      </svg>
      <Title p={useTitle()}>L'effet {hl("boule de neige")}</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Les taux s'envolent                                              */
/* "frôlent cinq pour cent" 0.88 to 1.76s → f26 to f53,                */
/* "deux mille deux" 3.28s → f98, "croissance" 4.40s → f132,           */
/* "à l'arrêt" 5.80s → f174                                            */
/* ------------------------------------------------------------------ */

export const RATES_DUR = 207;
const BAR_H = 440;
const BAR_W = 160;
const BAR_BOTTOM = GROUND - 30;

const Bar: React.FC<{ x: number; value: number; color: string; o?: number }> = ({ x, value, color, o = 1 }) => {
  const h = Math.max(0, BAR_H * value);
  return (
    <g opacity={o}>
      <rect x={x - BAR_W / 2} y={BAR_BOTTOM - BAR_H} width={BAR_W} height={BAR_H} rx={26} fill="white" opacity={0.08} />
      <rect x={x - BAR_W / 2} y={BAR_BOTTOM - h} width={BAR_W} height={h} rx={26} fill={color} />
      <rect x={x + 12} y={BAR_BOTTOM - h} width={BAR_W / 2 - 12} height={h} fill="#000" opacity={0.12} />
    </g>
  );
};

export const RatesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(RATES_DUR);
  const sq = useSqueeze();

  const rate = 0.12 + 0.8 * spring({ frame: frame - 22, fps, config: { damping: 10, mass: 1.2 } });
  const badge = spring({ frame: frame - 96, fps, config: { damping: 8 } });
  const growthIn = spring({ frame: frame - 128, fps, config: { damping: 12 } });
  const stuck = frame > 172 ? Math.abs(Math.sin(frame / 2.5)) * 0.015 : 0;
  const growth = 0.03 * growthIn + stuck;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Bar x={790} value={rate} color={COL.pink} />
        <Label x={790} y={BAR_BOTTOM - BAR_H * rate - 30} size={72} color={COL.pink}>
          ≈ 5 %
        </Label>
        <Label x={790} y={GROUND + 56}>Taux 10 ans</Label>

        <g transform={`translate(790 ${BAR_BOTTOM - BAR_H - 150}) rotate(-6) scale(${badge})`}>
          <rect x={-200} y={-42} width={400} height={84} rx={42} fill={COL.gold} />
          <text y={15} textAnchor="middle" fontSize={40} fontFamily={fontFamily} fontWeight={800} fill={COL.ink}>
            Record depuis 2002
          </text>
        </g>

        <Bar x={1140} value={growth} color={COL.green} o={growthIn} />
        <Label x={1140} y={BAR_BOTTOM - BAR_H * growth - 30} size={72} color={COL.green} o={growthIn}>
          ≈ 0 %
        </Label>
        <Label x={1140} y={GROUND + 56} o={growthIn}>Croissance</Label>

        <Critter x={sq(450)} y={GROUND} t={frame} color={COL.orange} s={0.85} look={6}
          pop={spring({ frame: frame - 4, fps, config: { damping: 10 } })} mouth={frame > 40 ? "o" : "smile"} />
        <Critter x={sq(1470)} y={GROUND} t={frame + 7} color={COL.purple} s={0.85} look={-6}
          pop={spring({ frame: frame - 10, fps, config: { damping: 10 } })} mouth={frame > 174 ? "sad" : "smile"} />
      </svg>
      <Title p={useTitle()}>Les taux {hl("s'envolent", COL.pink)}</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. 60 milliards d'intérêts                                          */
/* "soixante milliards" 1.40s → f42, "intérêts" 3.60s → f108,          */
/* "écoles" 5.84s → f175, "hôpitaux" 6.68s → f200                      */
/* ------------------------------------------------------------------ */

export const INTEREST_DUR = 234;
const JAR_X = 890;
const MONSTER_X = 1300;
const FEED = new Array(17).fill(0).map((_, i) => 30 + i * 10);
const FEED_FLIGHT = 18;

const Building: React.FC<{ x: number; kind: "school" | "hospital"; o: number; s: number }> = ({ x, kind, o, s }) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`} opacity={o}>
    <ellipse rx={70} ry={10} fill="#000" opacity={0.2} />
    <rect x={-55} y={-110} width={110} height={110} rx={6} fill={kind === "school" ? COL.yellow : "#f4f1ff"} />
    <rect x={15} y={-110} width={40} height={110} fill="#000" opacity={0.1} />
    <path d="M -70 -106 L 0 -160 L 70 -106 Z" fill={kind === "school" ? COL.orange : COL.blue} />
    <rect x={-14} y={-46} width={28} height={46} rx={4} fill={COL.ink} />
    {kind === "school" ? (
      <g>
        <line x1={0} y1={-160} x2={0} y2={-215} stroke={COL.ink} strokeWidth={5} />
        <path d="M 0 -215 L 36 -203 L 0 -191 Z" fill={COL.pink} />
      </g>
    ) : (
      <g transform="translate(0 -80)">
        <rect x={-8} y={-22} width={16} height={44} fill={COL.pink} />
        <rect x={-22} y={-8} width={44} height={16} fill={COL.pink} />
      </g>
    )}
  </g>
);

export const InterestScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(INTEREST_DUR);

  const fill = interpolate(frame, [30, 200], [0.78, 0.22], clamp);
  const ms = 1.05 + 0.5 * interpolate(frame, [30, 200], [0, 1], clamp);
  const amount = interpolate(frame, [30, 108], [0, 60], clamp);
  const gulp = Math.max(0, ...FEED.map((d) => {
    const k = frame - (d + FEED_FLIGHT);
    return k >= 0 && k < 8 ? Math.sin((Math.PI * k) / 8) * 10 : 0;
  }));
  const schoolO = interpolate(frame, [173, 183], [1, 0.25], clamp);
  const hospO = interpolate(frame, [198, 208], [1, 0.25], clamp);
  const mouthY = GROUND - 80 * ms;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Building x={545} kind="school" o={schoolO} s={spring({ frame: frame - 4, fps, config: { damping: 10 } }) * 0.9} />
        <Building x={680} kind="hospital" o={hospO} s={spring({ frame: frame - 10, fps, config: { damping: 10 } }) * 0.9} />
        <Jar x={JAR_X} y={GROUND} s={0.62} fill={fill} />
        <Label x={JAR_X} y={GROUND + 56}>Budget</Label>

        <Critter x={MONSTER_X} y={GROUND} t={frame} color={COL.pink} s={ms} look={-6}
          pop={spring({ frame: frame - 6, fps, config: { damping: 10 } })} mouth="grin" hop={gulp} />
        <Label x={MONSTER_X} y={GROUND + 56}>Intérêts</Label>
        <Label x={MONSTER_X} y={GROUND - 245 * ms - 20} size={76} color={COL.pink} o={interpolate(frame, [28, 36], [0, 1], clamp)}>
          {Math.round(amount)} Md€
        </Label>

        {FEED.map((d, i) => {
          const t = interpolate(frame, [d, d + FEED_FLIGHT], [0, 1], clamp);
          if (t <= 0 || t >= 1) return null;
          const p = arc(t, JAR_X, GROUND - 0.62 * 372, MONSTER_X - 20, mouthY, 160);
          return <Coin key={i} x={p.x} y={p.y} s={1} r={t * 540} />;
        })}
      </svg>
      <Title p={useTitle()}>{hl("60 milliards", COL.pink)} d'intérêts</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5. La prochaine crise ?                                             */
/* "marchés perdent confiance" 2.60 to 3.40s → f78 to f102,            */
/* "crise financière" 4.72s → f142, "France" 6.40s → f192              */
/* ------------------------------------------------------------------ */

export const CRISIS_DUR = 224;
const HEX_X = 960;
const HEX_Y = 610;
const HEX_R = 190;
const STRIKES = [142, 190];

const hexPts = (r: number) =>
  new Array(6)
    .fill(0)
    .map((_, i) => {
      const a = ((60 * i - 90) * Math.PI) / 180;
      return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
    })
    .join(" ");

const CRACKS = [
  "M -20 -170 L 10 -100 L -30 -40 L 20 20 L -10 80",
  "M 150 -60 L 90 -20 L 110 40 L 40 90 L 60 160",
];

export const CrisisScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(CRISIS_DUR);

  const hexIn = spring({ frame: frame - 4, fps, config: { damping: 11 } });
  const cloudIn = spring({ frame: frame - 70, fps, config: { damping: 12 } });
  const flash = Math.max(...STRIKES.map((f) => interpolate(frame, [f, f + 2, f + 10], [0, 0.6, 0], clamp)));
  const shake = Math.max(...STRIKES.map((f) => (frame > f && frame < f + 14 ? Math.sin(frame * 3) * 12 : 0)));
  const leave = spring({ frame: frame - 84, fps, config: { damping: 16 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <defs>
          <clipPath id="hexclip">
            <polygon points={hexPts(HEX_R)} />
          </clipPath>
        </defs>
        <g transform={`translate(${HEX_X + shake} ${HEX_Y}) scale(${hexIn})`}>
          <ellipse cy={HEX_R + 40} rx={HEX_R * 0.9} ry={18} fill="#000" opacity={0.2} />
          <g clipPath="url(#hexclip)">
            <rect x={-HEX_R} y={-HEX_R} width={HEX_R * 0.67} height={HEX_R * 2} fill="#3f6fd8" />
            <rect x={-HEX_R * 0.34} y={-HEX_R} width={HEX_R * 0.68} height={HEX_R * 2} fill="#f4f1ff" />
            <rect x={HEX_R * 0.34} y={-HEX_R} width={HEX_R * 0.67} height={HEX_R * 2} fill="#ff5d6c" />
            {CRACKS.map((d, i) =>
              frame >= STRIKES[i] ? (
                <path key={i} d={d} stroke={COL.ink} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" fill="none" />
              ) : null,
            )}
          </g>
          <polygon points={hexPts(HEX_R)} fill="none" stroke={COL.ink} strokeWidth={10} strokeLinejoin="round" />
        </g>

        <g transform={`translate(${HEX_X} ${-200 + 480 * cloudIn}) scale(2.3)`}>
          <Cloud fill="#6f6a9e" />
        </g>
        {STRIKES.map((f) => (frame >= f && frame < f + 12 ? <Bolt key={f} x={HEX_X + 20} y={330} s={1.5} /> : null))}

        {/* Markets: investors who walk away */}
        <Critter x={620 - 115 * leave} y={GROUND} t={frame} color={COL.green} s={0.85} tie
          look={frame > 84 ? -6 : 6} pop={spring({ frame: frame - 8, fps, config: { damping: 10 } })}
          mouth={frame > 84 ? "o" : "smile"} hop={leave > 0.05 && leave < 0.95 ? Math.abs(Math.sin(frame / 3)) * 16 : 0} />
        <Critter x={1300 + 115 * leave} y={GROUND} t={frame + 9} color={COL.teal} s={0.85} tie
          look={frame > 84 ? 6 : -6} pop={spring({ frame: frame - 14, fps, config: { damping: 10 } })}
          mouth={frame > 84 ? "o" : "smile"} hop={leave > 0.05 && leave < 0.95 ? Math.abs(Math.sin(frame / 3 + 1)) * 16 : 0} />
      </svg>
      <Flash o={flash} />
      <Title p={useTitle()}>La prochaine {hl("crise", COL.orange)} ?</Title>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Qui va payer ?                                                   */
/* "dépenses" 0.56s → f17, "impôts" 2.56s → f77, "Et toi" 3.47s → f104 */
/* ------------------------------------------------------------------ */

export const PAY_DUR = 195;

const Scissors: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => {
  const open = 14 + Math.sin(t / 3) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((d) => (
        <g key={d} transform={`rotate(${d * open})`}>
          <path d={`M 0 0 L ${d * 14} -120 L ${d * -6} -120 Z`} fill="#dfe3f5" />
          <circle cx={d * -26} cy={44} r={24} fill="none" stroke={COL.pink} strokeWidth={12} />
          <line x1={0} y1={0} x2={d * -18} y2={24} stroke={COL.pink} strokeWidth={12} strokeLinecap="round" />
        </g>
      ))}
      <circle r={8} fill={COL.ink} />
    </g>
  );
};

const TaxNote: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) rotate(6) scale(${s})`}>
    <rect x={-80} y={-100} width={160} height={200} rx={12} fill="#f4f1ff" />
    <text y={20} textAnchor="middle" fontSize={110} fontFamily={fontFamily} fontWeight={800} fill={COL.pink}>
      %
    </text>
    <rect x={-50} y={50} width={100} height={10} rx={5} fill="#c9c3e8" />
    <rect x={-50} y={70} width={60} height={10} rx={5} fill="#c9c3e8" />
  </g>
);

export const PayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(PAY_DUR, 16);
  const sq = useSqueeze();

  const cut = spring({ frame: frame - 14, fps, config: { damping: 9 } });
  const tax = spring({ frame: frame - 74, fps, config: { damping: 9 } });
  const q = spring({ frame: frame - 102, fps, config: { damping: 8 } });
  const look = frame < 74 ? -6 : frame < 102 ? 6 : 0;

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Scissors x={650} y={470} s={1.15 * cut} t={frame} />
        <Label x={650} y={610} o={cut}>Dépenses</Label>
        <TaxNote x={1270} y={450} s={tax} />
        <Label x={1270} y={610} o={tax}>Impôts</Label>

        <Critter x={960} y={GROUND} t={frame} color={COL.purple} s={1.1} tie look={look}
          pop={spring({ frame, fps, config: { damping: 10 } })} mouth={frame > 102 ? "o" : "smile"} />

        <g transform={`translate(960 470) scale(${q})`}>
          <circle r={78} fill={COL.ink} />
          <circle r={70} fill={COL.gold} />
          <text y={34} textAnchor="middle" fontSize={100} fontFamily={fontFamily} fontWeight={800} fill={COL.ink}>
            ?
          </text>
        </g>

        <Critter x={sq(450)} y={GROUND} t={frame + 5} color={COL.orange} s={0.85} look={6}
          pop={spring({ frame: frame - 8, fps, config: { damping: 10 } })} mouth={frame > 102 ? "grin" : "smile"}
          wave={spring({ frame: frame - 108, fps, config: { damping: 12 } })} />
        <Critter x={sq(1470)} y={GROUND} t={frame + 9} color={COL.green} s={0.85} look={-6}
          pop={spring({ frame: frame - 12, fps, config: { damping: 10 } })} mouth={frame > 102 ? "grin" : "smile"}
          wave={spring({ frame: frame - 114, fps, config: { damping: 12 } })} />
      </svg>
      <Title p={useTitle()}>Qui va {hl("payer")} ?</Title>
    </AbsoluteFill>
  );
};
