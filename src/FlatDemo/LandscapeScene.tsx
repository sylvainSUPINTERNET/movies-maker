import {
  AbsoluteFill,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Character } from "./Character";
import { fontFamily } from "./font";
import { blobPath, palette } from "./shapes";

const W = 1920;
const H = 1080;

const ridge = (baseY: number, amp: number, peaks: number, phase: number) => {
  let d = `M -100 ${H + 50} L -100 ${baseY}`;
  const step = (W + 200) / (peaks * 2);
  for (let i = 0; i < peaks * 2; i++) {
    const x = -100 + step * (i + 1);
    const isPeak = i % 2 === 0;
    const y = baseY - (isPeak ? amp * (0.7 + 0.3 * Math.sin(i + phase)) : 0);
    d += ` L ${x.toFixed(0)} ${y.toFixed(0)}`;
  }
  return d + ` L ${W + 100} ${H + 50} Z`;
};

// Peaks of a ridge, used for shaded facets and snow caps.
const ridgePeaks = (baseY: number, amp: number, peaks: number, phase: number) => {
  const step = (W + 200) / (peaks * 2);
  const out: { px: number; py: number; vx: number; vy: number }[] = [];
  for (let i = 0; i < peaks * 2; i += 2) {
    const px = -100 + step * (i + 1);
    const py = baseY - amp * (0.7 + 0.3 * Math.sin(i + phase));
    out.push({ px, py, vx: px + step, vy: baseY });
  }
  return out;
};

const facets = (baseY: number, amp: number, peaks: number, phase: number) =>
  ridgePeaks(baseY, amp, peaks, phase)
    .map((p) => `M ${p.px} ${p.py} L ${p.vx} ${p.vy} L ${p.px - 20} ${H} Z`)
    .join(" ");

const snow = (baseY: number, amp: number, peaks: number, phase: number) =>
  ridgePeaks(baseY, amp, peaks, phase)
    .map((p) => {
      const h = 60;
      const k = h / (p.vy - p.py);
      const dx = (p.vx - p.px) * k;
      return `M ${p.px} ${p.py} L ${p.px + dx} ${p.py + h} L ${p.px + dx * 0.4} ${p.py + h * 0.7} L ${p.px} ${p.py + h} L ${p.px - dx * 0.5} ${p.py + h * 0.75} L ${p.px - dx} ${p.py + h} Z`;
    })
    .join(" ");

const MOUNTAINS = [
  {
    d: ridge(640, 300, 4, 0),
    shade: facets(640, 300, 4, 0),
    snow: snow(640, 300, 4, 0),
    color: "#8f7bdc",
    delay: 0,
    depth: 0.2,
  },
  {
    d: ridge(760, 220, 5, 2),
    shade: facets(760, 220, 5, 2),
    snow: null,
    color: "#5f58c9",
    delay: 6,
    depth: 0.45,
  },
];

const HILL_FAR = `M -100 ${H} L -100 820 Q 400 700 900 800 T 2020 780 L 2020 ${H} Z`;
const HILL_NEAR = `M -100 ${H} L -100 920 Q 600 800 1200 900 T 2020 880 L 2020 ${H} Z`;

const TREES = [
  { x: 260, y: 860, s: 1 },
  { x: 340, y: 880, s: 0.8 },
  { x: 1380, y: 860, s: 1.1 },
  { x: 1470, y: 875, s: 0.85 },
  { x: 1560, y: 870, s: 1 },
  { x: 720, y: 820, s: 0.7 },
];

const Tree: React.FC<{ x: number; y: number; s: number; delay: number }> = ({
  x,
  y,
  s,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 9 } });
  const sway = Math.sin(frame / 14 + x) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * p}) rotate(${sway})`}>
      <rect x={-8} y={-10} width={16} height={50} rx={4} fill="#7a4b2a" />
      <path d="M 0 -150 L 60 -10 L -60 -10 Z" fill={palette.landDark} />
      <path d="M 0 -150 L 60 -10 L 0 -10 Z" fill="#178a59" />
    </g>
  );
};

export const LandscapeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flashOut = interpolate(frame, [0, 22], [1, 0], {
    extrapolateRight: "clamp",
  });
  const drift = frame * 0.6;

  const sunIn = spring({ frame: frame - 4, fps, config: { damping: 14 } });
  const textIn = spring({ frame: frame - 45, fps, config: { damping: 13 } });

  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(180deg, #4fa3f7 0%, #9fd8ff 60%, #ffe1b8 100%)" }}
    >
      <svg width={W} height={H}>
        {/* Sun */}
        <g transform={`translate(1450 260) scale(${sunIn}) rotate(${frame * 0.4})`}>
          {new Array(12).fill(0).map((_, i) => (
            <rect
              key={i}
              x={-8}
              y={-170}
              width={16}
              height={40}
              rx={8}
              fill="#ffe08a"
              transform={`rotate(${i * 30})`}
            />
          ))}
          <circle r={110} fill="#ffe08a" opacity={0.5} />
          <circle r={90} fill={palette.sand} />
        </g>

        {/* Drifting clouds */}
        {[
          { x: 200, y: 420, s: 1 },
          { x: 900, y: 330, s: 0.7 },
          { x: 1700, y: 320, s: 0.9 },
        ].map((c, i) => (
          <g
            key={i}
            transform={`translate(${((c.x + drift * (1 + i * 0.3)) % (W + 400)) - 200} ${c.y}) scale(${c.s})`}
            opacity={0.95}
          >
            <path d={blobPath(0, 0, 130, 45, `cl${i}`, 8, 0.15)} fill="white" />
            <path d={blobPath(-30, -30, 70, 45, `cm${i}`, 8, 0.12)} fill="white" />
          </g>
        ))}

        {/* Mountains rising */}
        {MOUNTAINS.map((m, i) => {
          const p = spring({ frame: frame - m.delay, fps, config: { damping: 16 } });
          return (
            <g
              key={i}
              transform={`translate(${-drift * m.depth} ${(1 - p) * 500})`}
            >
              <path d={m.d} fill={m.color} />
              <clipPath id={`mclip${i}`}>
                <path d={m.d} />
              </clipPath>
              <path d={m.shade} fill="#2b1f73" opacity={0.22} clipPath={`url(#mclip${i})`} />
              {m.snow ? <path d={m.snow} fill="white" opacity={0.95} /> : null}
            </g>
          );
        })}

        {(() => {
          const p1 = spring({ frame: frame - 12, fps, config: { damping: 16 } });
          const p2 = spring({ frame: frame - 18, fps, config: { damping: 16 } });
          return (
            <>
              <path d={HILL_FAR} fill={palette.land} transform={`translate(0 ${(1 - p1) * 400})`} />
              <path d={HILL_NEAR} fill={palette.landDark} transform={`translate(0 ${(1 - p2) * 400})`} />
            </>
          );
        })()}

        {TREES.map((t, i) => (
          <Tree key={i} x={t.x} y={t.y} s={t.s} delay={24 + i * 4} />
        ))}

        <Character x={980} y={905} enterAt={20} />
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 110 }}>
        <Interactive.Div
          name="Titre paysage"
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: 84,
            color: "white",
            textShadow: "0 6px 0 rgba(31,86,196,0.45)",
            opacity: textIn,
            transform: `translateY(${(1 - textIn) * 40}px)`,
          }}
        >
          Bienvenue à la surface.
        </Interactive.Div>
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: "#bfe9ff", opacity: flashOut }} />
    </AbsoluteFill>
  );
};
