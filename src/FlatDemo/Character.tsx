import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { palette } from "./shapes";

const C = {
  body: "#ff7a59",
  bodyDark: "#e0563a",
  belly: "#ffc2a8",
  ink: "#1b1446",
  blush: "#ff4f7b",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Props = {
  // Ground point where the character lands.
  x: number;
  y: number;
  enterAt: number;
};

// Round explorer creature, drawn with its origin at its feet.
export const Character: React.FC<Props> = ({ x, y, enterAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - enterAt;

  // --- Hopping entrance -------------------------------------------------
  const HOP_DUR = 56;
  const HOPS = 4;
  const travel = interpolate(f, [0, HOP_DUR], [0, 1], clamp);
  const cx = interpolate(travel, [0, 1], [-200, x], {
    easing: Easing.out(Easing.quad),
  });
  const hopPhase = travel * HOPS;
  const hopArc = f < HOP_DUR ? Math.abs(Math.sin(hopPhase * Math.PI)) : 0;
  const hopY = -hopArc * 90;

  // Squash & stretch: stretch in the air, squash when touching the ground
  const landing = spring({
    frame: f - HOP_DUR,
    fps,
    config: { damping: 7, stiffness: 180 },
  });
  const airStretch = f < HOP_DUR ? 1 + hopArc * 0.12 - (1 - hopArc) * 0.1 : 1;
  const landSquash = f >= HOP_DUR ? 1 - (1 - landing) * 0.35 : 1;
  const sy = airStretch * landSquash;
  const sx = 1 / Math.sqrt(sy);
  const tilt = f < HOP_DUR ? Math.sin(hopPhase * Math.PI * 2) * 6 : 0;

  // --- Idle breathing ----------------------------------------------------
  const breathe = f > HOP_DUR + 10 ? Math.sin(f / 9) * 0.02 : 0;

  // --- Eyes: look forward while walking, then at the camera + blinks ------
  const lookX = interpolate(f, [HOP_DUR + 4, HOP_DUR + 16], [5, 0], clamp);
  const blink = (at: number) =>
    interpolate(f, [at, at + 3, at + 6], [1, 0.1, 1], clamp);
  const eyeScale = Math.min(blink(HOP_DUR + 26), blink(HOP_DUR + 64));

  // --- Wave ---------------------------------------------------------------
  const waveIn = spring({ frame: f - (HOP_DUR + 14), fps, config: { damping: 12 } });
  const waveAngle = -35 - waveIn * 95 + waveIn * Math.sin(f / 3.2) * 22;

  // --- Antenna bulb glow --------------------------------------------------
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  const antennaSway = Math.sin(f / 7) * 8 + (f < HOP_DUR ? -hopArc * 12 : 0);

  const shadowScale = 1 - hopArc * 0.45;

  if (f < 0) return null;

  return (
    <g transform={`translate(${cx} ${y}) scale(1.5)`}>
      {/* Ground shadow */}
      <ellipse rx={52 * shadowScale} ry={10 * shadowScale} fill="#0c3b2a" opacity={0.25} />

      <g transform={`translate(0 ${hopY}) rotate(${tilt}) scale(${sx} ${sy + breathe})`}>
        {/* Legs */}
        <rect x={-30} y={-34} width={20} height={36} rx={10} fill={C.bodyDark} />
        <rect x={10} y={-34} width={20} height={36} rx={10} fill={C.bodyDark} />

        {/* Antenna */}
        <g transform={`translate(0 -140) rotate(${antennaSway})`}>
          <path d="M 0 0 Q 6 -24 -2 -46" stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none" />
          <circle cx={-2} cy={-50} r={22} fill={palette.sand} opacity={0.25 * glow} />
          <circle cx={-2} cy={-50} r={11} fill={palette.sand} />
          <circle cx={-6} cy={-54} r={3.5} fill="white" />
        </g>

        {/* Left arm (static) */}
        <rect
          x={-78}
          y={-92}
          width={20}
          height={46}
          rx={10}
          fill={C.bodyDark}
          transform="rotate(18 -68 -88)"
        />

        {/* Body */}
        <defs>
          <clipPath id="charBody">
            <circle cx={0} cy={-84} r={64} />
          </clipPath>
          <mask id="charShade">
            <rect x={-80} y={-160} width={160} height={160} fill="white" />
            <circle cx={-14} cy={-98} r={66} fill="black" />
          </mask>
        </defs>
        <g clipPath="url(#charBody)">
          <circle cx={0} cy={-84} r={64} fill={C.body} />
          <ellipse cx={-4} cy={-56} rx={38} ry={30} fill={C.belly} />
          <rect
            x={-80}
            y={-160}
            width={160}
            height={160}
            fill="#5a1530"
            opacity={0.22}
            mask="url(#charShade)"
          />
        </g>
        {/* Rim highlight */}
        <path
          d="M -54 -110 A 60 60 0 0 1 -22 -140"
          stroke="white"
          strokeOpacity={0.55}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />

        {/* Face */}
        <g transform={`translate(${lookX} 0)`}>
          {[-22, 18].map((ex) => (
            <g key={ex} transform={`translate(${ex} -98) scale(1 ${eyeScale})`}>
              <circle r={16} fill="white" />
              <circle cx={lookX * 0.6} cy={2} r={9} fill={C.ink} />
              <circle cx={lookX * 0.6 - 3} cy={-2} r={3} fill="white" />
            </g>
          ))}
          <ellipse cx={-34} cy={-74} rx={9} ry={5} fill={C.blush} opacity={0.45} />
          <ellipse cx={32} cy={-74} rx={9} ry={5} fill={C.blush} opacity={0.45} />
          <path
            d="M -10 -76 Q -2 -66 8 -76"
            stroke={C.ink}
            strokeWidth={4.5}
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Right arm (waving), pivot at the shoulder */}
        <g transform={`translate(58 -84) rotate(${waveAngle})`}>
          <rect x={-10} y={0} width={20} height={48} rx={10} fill={C.bodyDark} />
        </g>
      </g>
    </g>
  );
};
