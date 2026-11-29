import {
  AbsoluteFill,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, COL, Critter, GROUND, rise, titleStyle, useSceneFade } from "../Clientelisme/kit";
import { Pie } from "./props";

// Timings synced to voix-01-accroche.mp3 (word timestamps, 30 fps):
// "C'est un peu comme" 2.12s → f64, "partager" 2.94s → f88,
// "gâteau" 3.52s → f106, "qui rétrécit" 3.96s to 5.08s → f119 to f152
const DUR = 180;
const PIE_X = 960;
const PIE_Y = 610;
const SHRINK = [116, 158];
const WORRIED_AT = 128;

const GUESTS = [
  { x: 660, color: COL.orange, d: 4 },
  { x: 1260, color: COL.teal, d: 4 },
  { x: 500, color: COL.green, d: 70 },
  { x: 1420, color: COL.yellow, d: 80 },
  { x: 340, color: COL.purple, d: 90 },
  { x: 1580, color: COL.blue, d: 100 },
  { x: 180, color: COL.pink, d: 108 },
  { x: 1740, color: COL.orange, d: 116 },
];

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  const pieIn = spring({ frame, fps, config: { damping: 12 } });
  const shrink = interpolate(frame, SHRINK, [1, 0.62], clamp);
  const r = 230 * pieIn * shrink;
  const guests = GUESTS.filter((g) => frame >= g.d).length;

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Pie x={PIE_X} y={PIE_Y} r={Math.max(1, r)} slices={Math.max(2, guests)} />

        {GUESTS.map((g, i) => {
          const pop = spring({ frame: frame - g.d, fps, config: { damping: 10 } });
          if (frame < g.d) return null;
          const worried = frame > WORRIED_AT;
          return (
            <Critter
              key={i}
              x={g.x}
              y={GROUND}
              t={frame + i * 9}
              color={g.color}
              s={0.78}
              pop={pop}
              look={g.x < PIE_X ? 5 : -5}
              mouth={worried ? (i % 2 ? "o" : "sad") : "grin"}
            />
          );
        })}
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 70, gap: 6 }}>
        <Interactive.Div name="Titre" style={{ ...titleStyle, fontSize: 120, ...rise(l1) }}>
          <span style={{ color: COL.gold }}>La décroissance</span> ?
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
