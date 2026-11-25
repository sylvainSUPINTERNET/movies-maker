import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { palette } from "./shapes";

const STARS = new Array(140).fill(0).map((_, i) => ({
  x: random(`sx${i}`) * 1920,
  y: random(`sy${i}`) * 1080,
  r: 1 + random(`sr${i}`) * 2.6,
  phase: random(`sp${i}`) * Math.PI * 2,
  depth: 0.3 + random(`sd${i}`) * 0.7,
  sparkle: random(`sk${i}`) > 0.93,
}));

export const Starfield: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 40], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <svg width={1920} height={1080}>
        {STARS.map((s, i) => {
          const twinkle = 0.55 + 0.45 * Math.sin(frame * 0.08 + s.phase);
          const x = (s.x - frame * 0.6 * s.depth + 1920) % 1920;
          if (s.sparkle) {
            const size = s.r * 4 * (0.7 + 0.3 * twinkle);
            return (
              <path
                key={i}
                d={`M ${x} ${s.y - size} Q ${x} ${s.y} ${x + size} ${s.y} Q ${x} ${s.y} ${x} ${s.y + size} Q ${x} ${s.y} ${x - size} ${s.y} Q ${x} ${s.y} ${x} ${s.y - size} Z`}
                fill={palette.star}
                opacity={twinkle}
              />
            );
          }
          return (
            <circle
              key={i}
              cx={x}
              cy={s.y}
              r={s.r}
              fill={palette.star}
              opacity={twinkle * s.depth}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
