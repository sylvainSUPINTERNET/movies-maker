import { useCurrentFrame } from "remotion";
import { blobPath, palette } from "./shapes";

const R = 260;
const STRIP = R * 4;

// Continents laid out on a horizontal strip that scrolls (fake rotation).
const CONTINENTS = [
  { cx: 120, cy: -120, rx: 120, ry: 80, seed: "a" },
  { cx: 180, cy: 60, rx: 70, ry: 120, seed: "b" },
  { cx: 430, cy: -40, rx: 150, ry: 110, seed: "c" },
  { cx: 520, cy: 150, rx: 80, ry: 60, seed: "d" },
  { cx: 760, cy: -150, rx: 110, ry: 60, seed: "e" },
  { cx: 820, cy: 80, rx: 130, ry: 90, seed: "f" },
  { cx: 980, cy: -30, rx: 50, ry: 40, seed: "g" },
].map((c) => ({
  ...c,
  d: blobPath(c.cx, c.cy, c.rx, c.ry, c.seed),
  inner: blobPath(c.cx + 10, c.cy + 6, c.rx * 0.45, c.ry * 0.4, c.seed + "i"),
}));

const CLOUDS = [
  { x: 60, y: -200, w: 220 },
  { x: 340, y: -90, w: 160 },
  { x: 260, y: 110, w: 260 },
  { x: 620, y: -10, w: 200 },
  { x: 700, y: 200, w: 180 },
  { x: 900, y: -170, w: 240 },
];

const Strip: React.FC<{ offset: number }> = ({ offset }) => (
  <g transform={`translate(${offset} 0)`}>
    {CONTINENTS.map((c) => (
      <g key={c.seed}>
        <path d={c.d} fill={palette.land} />
        <path d={c.inner} fill={palette.landDark} />
      </g>
    ))}
  </g>
);

const CloudStrip: React.FC<{ offset: number }> = ({ offset }) => (
  <g transform={`translate(${offset} 0)`}>
    {CLOUDS.map((c, i) => (
      <g key={i}>
        <rect x={c.x} y={c.y} width={c.w} height={30} rx={15} fill={palette.cloud} />
        <rect
          x={c.x + c.w * 0.2}
          y={c.y - 18}
          width={c.w * 0.45}
          height={30}
          rx={15}
          fill={palette.cloud}
        />
      </g>
    ))}
  </g>
);

export const Planet: React.FC = () => {
  const frame = useCurrentFrame();
  const landX = -((frame * 1.4) % STRIP) - R;
  const cloudX = -((frame * 2.4) % STRIP) - R;

  return (
    <svg
      width={R * 3}
      height={R * 3}
      viewBox={`${-R * 1.5} ${-R * 1.5} ${R * 3} ${R * 3}`}
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id="atmo">
          <stop offset="0.68" stopColor={palette.atmosphere} stopOpacity={0.55} />
          <stop offset="0.8" stopColor={palette.atmosphere} stopOpacity={0.18} />
          <stop offset="1" stopColor={palette.atmosphere} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="ocean" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={palette.ocean} />
          <stop offset="1" stopColor={palette.oceanDeep} />
        </radialGradient>
        <clipPath id="planetClip">
          <circle r={R} />
        </clipPath>
        <mask id="shadowMask">
          <rect x={-R * 2} y={-R * 2} width={R * 4} height={R * 4} fill="white" />
          <circle cx={-R * 0.22} cy={-R * 0.22} r={R * 1.05} fill="black" />
        </mask>
      </defs>

      {/* Atmosphere glow */}
      <circle r={R * 1.38} fill="url(#atmo)" />

      <g clipPath="url(#planetClip)">
        <circle r={R} fill="url(#ocean)" />
        <Strip offset={landX} />
        <Strip offset={landX + STRIP} />
        <g opacity={0.92}>
          <CloudStrip offset={cloudX} />
          <CloudStrip offset={cloudX + STRIP} />
        </g>
        {/* Flat crescent shadow */}
        <rect
          x={-R}
          y={-R}
          width={R * 2}
          height={R * 2}
          fill="#140c4a"
          opacity={0.42}
          mask="url(#shadowMask)"
        />
      </g>

      {/* Rim highlight */}
      <path
        d={`M ${-R * 0.92} ${-R * 0.2} A ${R * 0.94} ${R * 0.94} 0 0 1 ${-R * 0.2} ${-R * 0.92}`}
        stroke="white"
        strokeOpacity={0.6}
        strokeWidth={8}
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

export const PLANET_RADIUS = R;
