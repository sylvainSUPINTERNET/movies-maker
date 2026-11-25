import {
  AbsoluteFill,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  arc,
  clamp,
  COL,
  Coin,
  Critter,
  GROUND,
  Jar,
  rise,
  titleStyle,
  useSceneFade,
} from "./kit";

const DUR = 180;
const JAR_X = 960;

const TAXPAYERS = [
  { x: 300, color: COL.orange },
  { x: 560, color: COL.teal },
  { x: 1360, color: COL.green },
  { x: 1620, color: COL.purple },
];

const throwsOf = (i: number) => [30 + i * 10, 85 + i * 10];

export const TaxScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  const jarIn = spring({ frame, fps, config: { damping: 12 } });
  const fill = interpolate(frame, [40, 165], [0.08, 0.7], clamp);

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const l2 = spring({ frame: frame - 70, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Jar x={JAR_X} y={GROUND} s={jarIn} fill={fill} />

        {TAXPAYERS.map((p, i) => {
          const throwArm = Math.max(
            ...throwsOf(i).map((d) => interpolate(frame, [d - 6, d, d + 10], [0, 1, 0], clamp)),
          );
          return (
            <Critter
              key={i}
              x={p.x}
              y={GROUND}
              t={frame}
              color={p.color}
              pop={spring({ frame: frame - (4 + i * 5), fps, config: { damping: 10 } })}
              look={p.x < JAR_X ? 5 : -5}
              throwArm={throwArm}
            />
          );
        })}

        {TAXPAYERS.flatMap((p, i) =>
          throwsOf(i).map((d, k) => {
            const t = interpolate(frame, [d, d + 24], [0, 1], clamp);
            if (t <= 0 || t >= 1) return null;
            const dir = p.x < JAR_X ? 1 : -1;
            const pos = arc(t, p.x + dir * 50, GROUND - 160, JAR_X + dir * -30, GROUND - 330, 220);
            return <Coin key={`${i}-${k}`} x={pos.x} y={pos.y} r={t * 540 * dir} s={1.2} />;
          }),
        )}
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 80, gap: 10 }}>
        <Interactive.Div name="Impôts ligne 1" style={{ ...titleStyle, fontSize: 72, ...rise(l1) }}>
          Chaque année, l'État collecte <span style={{ color: COL.gold }}>nos impôts</span>…
        </Interactive.Div>
        <Interactive.Div
          name="Impôts ligne 2"
          style={{ ...titleStyle, fontSize: 56, color: "rgba(255,255,255,0.88)", ...rise(l2) }}
        >
          …et décide comment les dépenser.
        </Interactive.Div>
      </AbsoluteFill>

      <AbsoluteFill style={{ alignItems: "center", top: GROUND + 46 }}>
        <Interactive.Div
          name="Label budget"
          style={{ ...titleStyle, fontSize: 34, letterSpacing: 4, color: COL.gold, opacity: jarIn }}
        >
          BUDGET PUBLIC
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
