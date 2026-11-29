import {
  AbsoluteFill,
  Interactive,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COL, Critter, GROUND, rise, titleStyle, useSceneFade } from "../Clientelisme/kit";
import { Pie } from "./props";

// Synced to voix-05-end.mp3: "partager le gâteau" 1.14s → f34, "l'agrandir" 2.88s → f86
const DUR = 160;
const GROW_AT = 80;
const PIE_X = 960;
const PIE_Y = 620;

const FRIENDS = [
  { x: 300, color: COL.orange },
  { x: 500, color: COL.green },
  { x: 1420, color: COL.teal },
  { x: 1620, color: COL.purple },
];

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR, 18);

  const grow = spring({ frame: frame - GROW_AT, fps, config: { damping: 9, mass: 1.4 } });
  const r = 110 + 110 * grow;

  const l1 = spring({ frame: frame - 10, fps, config: { damping: 13 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Pie x={PIE_X} y={PIE_Y} r={r} slices={6} />

        {FRIENDS.map((f, i) => {
          const k = (frame - GROW_AT - 10 - i * 4) / 14;
          const hop = frame > GROW_AT + 10 && frame < 150 ? Math.abs(Math.sin(Math.PI * k)) * 40 : 0;
          return (
            <Critter
              key={i}
              x={f.x}
              y={GROUND}
              t={frame + i * 7}
              color={f.color}
              s={0.85}
              pop={spring({ frame: frame - i * 5, fps, config: { damping: 10 } })}
              look={f.x < PIE_X ? 5 : -5}
              mouth={frame > GROW_AT ? "grin" : "smile"}
              hop={hop}
              wave={i % 2 ? spring({ frame: frame - GROW_AT - 20, fps, config: { damping: 12 } }) : 0}
            />
          );
        })}
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 60, gap: 6 }}>
        <Interactive.Div name="Titre" style={{ ...titleStyle, fontSize: 120, ...rise(l1) }}>
          Partager ou <span style={{ color: COL.gold }}>agrandir</span> ?
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
