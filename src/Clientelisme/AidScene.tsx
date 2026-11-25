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
  Critter,
  Gift,
  GROUND,
  Heart,
  Jar,
  rise,
  titleStyle,
  useSceneFade,
} from "./kit";

const DUR = 210;
const POL_X = 720;
const FLIGHT = 26;

const GROUPS = [
  { x: 1060, colors: [COL.orange, COL.yellow] },
  { x: 1400, colors: [COL.teal, COL.blue] },
  { x: 1740, colors: [COL.green, COL.pink] },
];

// Gifts thrown by the politician: only groups 0 and 2 are targeted.
const GIFTS = [
  { d: 40, g: 0, stack: 0, color: COL.pink },
  { d: 68, g: 2, stack: 0, color: COL.teal },
  { d: 96, g: 0, stack: 1, color: COL.purple },
  { d: 124, g: 2, stack: 1, color: COL.orange },
];

export const AidScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  const fill = interpolate(frame, [40, 150], [0.7, 0.32], clamp);
  const polIn = spring({ frame: frame - 4, fps, config: { damping: 10 } });
  const polArm = Math.max(
    ...GIFTS.map((g) => interpolate(frame, [g.d - 6, g.d, g.d + 10], [0, 1, 0], clamp)),
  );

  const landings = (g: number) => GIFTS.filter((x) => x.g === g).map((x) => x.d + FLIGHT);

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const l2 = spring({ frame: frame - 70, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <Jar x={330} y={GROUND} s={0.8} fill={fill} />

        <Critter
          x={POL_X}
          y={GROUND}
          t={frame}
          color={COL.purple}
          s={1.15}
          tie
          pop={polIn}
          look={5}
          mouth={frame > 40 ? "grin" : "smile"}
          throwArm={polArm}
        />

        {GROUPS.map((grp, gi) => {
          const lands = landings(gi);
          const gotGift = lands.some((l) => frame >= l);
          const ignored = lands.length === 0;
          const hop = lands.reduce((acc, l) => {
            const k = (frame - l) / 12;
            return k > 0 && k < 1 ? Math.max(acc, Math.sin(Math.PI * k) * 34) : acc;
          }, 0);
          return grp.colors.map((c, ci) => (
            <Critter
              key={`${gi}-${ci}`}
              x={grp.x + (ci === 0 ? -78 : 78)}
              y={GROUND}
              t={frame + ci * 7}
              color={c}
              s={0.72}
              pop={spring({ frame: frame - (10 + gi * 6 + ci * 3), fps, config: { damping: 10 } })}
              mouth={gotGift ? "grin" : ignored && frame > 90 ? "sad" : "smile"}
              look={ignored && frame > 90 ? (ci === 0 ? -6 : 6) : -4}
              hop={hop}
            />
          ));
        })}

        {GIFTS.map((g, i) => {
          const gx = GROUPS[g.g].x;
          const gy = GROUND - 26 - g.stack * 54;
          const t = interpolate(frame, [g.d, g.d + FLIGHT], [0, 1], clamp);
          if (t <= 0) return null;
          if (t < 1) {
            const p = arc(t, POL_X + 70, GROUND - 200, gx, gy, 300);
            return <Gift key={i} x={p.x} y={p.y} r={t * 360} s={0.9} color={g.color} />;
          }
          const settle = spring({ frame: frame - (g.d + FLIGHT), fps, config: { damping: 8 } });
          return (
            <Gift
              key={i}
              x={gx}
              y={gy}
              s={0.9 * (0.8 + 0.2 * settle)}
              color={g.color}
            />
          );
        })}

        {GIFTS.map((g, i) => {
          const k = frame - (g.d + FLIGHT);
          if (k < 0 || k > 45) return null;
          return (
            <Heart
              key={`h${i}`}
              x={GROUPS[g.g].x + Math.sin(k / 5) * 14}
              y={GROUND - 210 - k * 2.4}
              s={1.1 * spring({ frame: k, fps, config: { damping: 9 } })}
              o={interpolate(k, [30, 45], [1, 0], clamp)}
            />
          );
        })}
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 80, gap: 10 }}>
        <Interactive.Div name="Aides ligne 1" style={{ ...titleStyle, fontSize: 64, ...rise(l1) }}>
          Les gouvernements peuvent multiplier <span style={{ color: COL.gold }}>les aides</span>
        </Interactive.Div>
        <Interactive.Div name="Aides ligne 2" style={{ ...titleStyle, fontSize: 64, ...rise(l2) }}>
          pour séduire <span style={{ color: COL.blue }}>certaines catégories</span> d'électeurs.
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
