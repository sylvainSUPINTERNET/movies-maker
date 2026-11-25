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
  Ballot,
  BallotBox,
  BOX_SLOT,
  clamp,
  COL,
  Critter,
  fontFamily,
  Gift,
  GROUND,
  rise,
  titleStyle,
  useSceneFade,
} from "./kit";

const DUR = 210;
const BX = 700;
const S = 1.1;
const SLOT_X = BX + BOX_SLOT.x * S;
const SLOT_Y = GROUND + BOX_SLOT.y * S;
const FLIGHT = 22;

const VOTERS = [
  { x: 200, color: COL.orange, gift: COL.pink },
  { x: 410, color: COL.yellow, gift: COL.purple },
  { x: 1000, color: COL.green, gift: COL.teal },
];

const throwsOf = (i: number) => [20, 65, 110].map((d) => d + i * 14);

const BAR_H = 420;
const BAR_W = 130;
const BAR_BOTTOM = GROUND - 30;

const Gauge: React.FC<{
  x: number;
  value: number;
  color: string;
  grow: number;
}> = ({ x, value, color, grow }) => {
  const h = BAR_H * value * grow;
  return (
    <g>
      <rect x={x - BAR_W / 2} y={BAR_BOTTOM - BAR_H} width={BAR_W} height={BAR_H} rx={24} fill="white" opacity={0.08} />
      <rect x={x - BAR_W / 2} y={BAR_BOTTOM - h} width={BAR_W} height={h} rx={24} fill={color} />
      <rect x={x + 10} y={BAR_BOTTOM - h} width={BAR_W / 2 - 10} height={h} rx={0} fill="#000" opacity={0.12} />
      <rect x={x - BAR_W / 2 + 16} y={BAR_BOTTOM - h + 16} width={12} height={Math.max(0, h - 32)} rx={6} fill="white" opacity={0.3} />
    </g>
  );
};

export const VoteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  let squash = 0;
  VOTERS.forEach((_, i) =>
    throwsOf(i).forEach((d) => {
      const hit = frame - (d + FLIGHT);
      if (hit >= 0) squash += Math.exp(-hit / 4);
    }),
  );

  const grow = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  const votes = interpolate(frame, [20, 175], [0.1, 0.92], clamp);
  const efficiency =
    0.32 - 0.1 * interpolate(frame, [40, 180], [0, 1], clamp) + Math.sin(frame / 6) * 0.01;

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const l2 = spring({ frame: frame - 60, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <BallotBox x={BX} y={GROUND} s={S} squash={Math.min(1, squash)} />

        {VOTERS.map((v, i) => {
          const dir = v.x < BX ? 1 : -1;
          const throwArm = Math.max(
            ...throwsOf(i).map((d) => interpolate(frame, [d - 6, d, d + 10], [0, 1, 0], clamp)),
          );
          return (
            <g key={i}>
              <Critter
                x={v.x}
                y={GROUND}
                t={frame + i * 11}
                color={v.color}
                s={0.85}
                pop={spring({ frame: frame - i * 5, fps, config: { damping: 10 } })}
                mouth="grin"
                look={dir * 5}
                throwArm={throwArm}
              />
              <Gift x={v.x - dir * 80} y={GROUND - 22} s={0.7} color={v.gift} />
            </g>
          );
        })}

        {VOTERS.flatMap((v, i) =>
          throwsOf(i).map((d, k) => {
            const t = interpolate(frame, [d, d + FLIGHT], [0, 1], clamp);
            if (t <= 0 || t >= 1) return null;
            const dir = v.x < BX ? 1 : -1;
            const p = arc(t, v.x + dir * 50, GROUND - 150, SLOT_X, SLOT_Y - 10, 230);
            return <Ballot key={`${i}-${k}`} x={p.x} y={p.y} r={t * 360 * dir} s={1.1} />;
          }),
        )}

        <Gauge x={1420} value={votes} color={COL.green} grow={grow} />
        <Gauge x={1680} value={Math.max(0.05, efficiency)} color={COL.pink} grow={grow} />

        <Ballot x={1420} y={BAR_BOTTOM - BAR_H - 50} s={1.3 * grow} />
        <text
          x={1680}
          y={BAR_BOTTOM - BAR_H - 22 + Math.sin(frame / 8) * 8}
          textAnchor="middle"
          fontSize={86}
          fontFamily={fontFamily}
          fontWeight={800}
          fill={COL.pink}
          opacity={grow}
        >
          ?
        </text>

        <text x={1420} y={GROUND + 52} textAnchor="middle" fontSize={34} fontFamily={fontFamily} fontWeight={800} fill="white" opacity={grow}>
          Voix
        </text>
        <text x={1680} y={GROUND + 52} textAnchor="middle" fontSize={34} fontFamily={fontFamily} fontWeight={800} fill="white" opacity={grow}>
          Efficacité
        </text>
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 70, gap: 10 }}>
        <Interactive.Div name="Voix ligne 1" style={{ ...titleStyle, fontSize: 60, ...rise(l1) }}>
          Selon Charles Gave, des dépenses qui <span style={{ color: COL.gold }}>fidélisent</span>…
        </Interactive.Div>
        <Interactive.Div name="Voix ligne 2" style={{ ...titleStyle, fontSize: 60, ...rise(l2) }}>
          …indépendamment de leur <span style={{ color: COL.pink }}>efficacité économique</span>.
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
