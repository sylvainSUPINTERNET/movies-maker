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
import { Bulb, CROSS_T, foodF, GrowthChart, toXY } from "./props";

// Synced to voix-03-innovation.mp3: "l'innovation" 1.08s → f32, "Engrais" 2.02s → f60,
// "la famine annoncée n'est jamais arrivée" 5.5s to 7.3s → f165 to f219
const DUR = 230;
const STRIKE_AT = 172;

export const InnovationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  const bulbIn = spring({ frame: frame - 28, fps, config: { damping: 9 } });
  const boost = spring({
    frame: frame - 60,
    fps,
    config: { damping: 18, mass: 1.6 },
  });

  const cross = toXY(CROSS_T, foodF(CROSS_T, 0));
  const strike = interpolate(frame, [STRIKE_AT, STRIKE_AT + 8], [0, 1], clamp);
  const famine = interpolate(
    frame,
    [STRIKE_AT + 25, STRIKE_AT + 40],
    [1, 0],
    clamp,
  );

  const bulbPos = toXY(0.55, foodF(0.55, 0));

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <GrowthChart reveal={1} boost={boost} axesIn={1} />

        <g transform={`translate(${cross.x} ${cross.y})`} opacity={famine}>
          <circle r={46} fill="none" stroke={COL.orange} strokeWidth={8} />
          <text
            x={0}
            y={-80}
            textAnchor="middle"
            fontSize={58}
            fontFamily={fontFamily}
            fontWeight={800}
            fill={COL.orange}
          >
            FAMINE ?
          </text>
          <line
            x1={-120}
            y1={-98}
            x2={120}
            y2={-98}
            stroke="white"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={strike}
          />
        </g>

        <Bulb
          x={bulbPos.x}
          y={bulbPos.y - 120}
          s={0.9 * bulbIn}
          glow={0.6 + 0.4 * Math.sin(frame / 5)}
        />

        {!vertical && (
          <Critter
            x={1770}
            y={GROUND}
            t={frame}
            color={COL.boxLight}
            s={0.85}
            tie
            look={-6}
            mouth={frame > 130 ? "grin" : "o"}
            wave={spring({
              frame: frame - STRIKE_AT,
              fps,
              config: { damping: 12 },
            })}
          />
        )}
      </svg>

      <Title p={l1} size={104}>
        Il a oublié <span style={{ color: COL.yellow }}>l'innovation</span>
      </Title>
    </AbsoluteFill>
  );
};
