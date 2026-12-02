import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  clamp,
  COL,
  Critter,
  fontFamily,
  GROUND,
  useSceneFade,
} from "../Clientelisme/kit";
import { Title, useVertical } from "../shared/vertical";
import { CROSS_T, foodF, GrowthChart, toXY } from "./props";

// Synced to voix-02-maltus.mp3: "La population" 3.42s → f103, "nourriture" 7.34s → f220
const DUR = 285;
const R0 = 100;
const R1 = 260;
const CROSS_FRAME = R0 + (R1 - R0) * CROSS_T;

export const MalthusScene: React.FC = () => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  const axesIn = spring({ frame, fps, config: { damping: 14 } });
  const reveal = interpolate(frame, [R0, R1], [0, 1], clamp);

  const cross = toXY(CROSS_T, foodF(CROSS_T, 0));
  const alarm = spring({
    frame: frame - CROSS_FRAME,
    fps,
    config: { damping: 8 },
  });
  const pulse = 1 + Math.sin(frame / 4) * 0.06;

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <GrowthChart reveal={reveal} boost={0} axesIn={axesIn} />

        {frame >= CROSS_FRAME && (
          <g transform={`translate(${cross.x} ${cross.y})`}>
            <circle
              r={46 * alarm * pulse}
              fill="none"
              stroke={COL.orange}
              strokeWidth={8}
            />
            <circle r={78 * alarm} fill={COL.orange} opacity={0.15} />
            <text
              x={0}
              y={-80}
              textAnchor="middle"
              fontSize={58 * alarm}
              fontFamily={fontFamily}
              fontWeight={800}
              fill={COL.orange}
            >
              FAMINE ?
            </text>
          </g>
        )}

        {!vertical && (
          <Critter
            x={1770}
            y={GROUND}
            t={frame}
            color={COL.boxLight}
            s={0.85}
            tie
            pop={spring({ frame: frame - 10, fps, config: { damping: 10 } })}
            look={-6}
            mouth={frame > CROSS_FRAME ? "o" : "smile"}
          />
        )}
      </svg>

      <Title p={l1} size={104}>
        1798 : la <span style={{ color: COL.orange }}>famine</span> annoncée
      </Title>
    </AbsoluteFill>
  );
};
