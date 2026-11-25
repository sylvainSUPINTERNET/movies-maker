import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Ballot,
  BallotBox,
  BOX_SLOT,
  clamp,
  COL,
  Coin,
  GROUND,
  rise,
  titleStyle,
  useSceneFade,
} from "./kit";

const DUR = 120;
const S = 1.3;
const BX = 960;
const SLOT_X = BX + BOX_SLOT.x * S;
const SLOT_Y = GROUND + BOX_SLOT.y * S;
const COIN_DELAYS = [28, 48, 68];

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  const boxIn = spring({ frame, fps, config: { damping: 11 } });

  let squash = 0;
  for (const d of COIN_DELAYS) {
    const hit = frame - (d + 16);
    if (hit >= 0) squash += Math.exp(-hit / 4);
  }

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const l2 = spring({ frame: frame - 16, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        {/* Ballots popping out (drawn behind the box) */}
        {COIN_DELAYS.map((d, i) => {
          if (frame < d + 16) return null;
          const pp = spring({ frame: frame - (d + 16), fps, config: { damping: 18 } });
          return (
            <Ballot
              key={`b${i}`}
              x={SLOT_X + (i - 1) * 260 * pp}
              y={SLOT_Y - pp * (250 + i * 40)}
              r={(i - 1) * 25 * pp}
              s={1.4}
              o={interpolate(frame, [d + 16, d + 20], [0, 1], clamp)}
            />
          );
        })}

        <g transform={`translate(0 ${-(1 - boxIn) * 700})`}>
          <BallotBox x={BX} y={GROUND} s={S} squash={Math.min(1, squash)} />
        </g>

        {/* Coins falling into the slot */}
        {COIN_DELAYS.map((d, i) => {
          const t = interpolate(frame, [d, d + 16], [0, 1], {
            ...clamp,
            easing: Easing.in(Easing.quad),
          });
          if (t <= 0 || t >= 1) return null;
          return (
            <Coin
              key={`c${i}`}
              x={SLOT_X}
              y={interpolate(t, [0, 1], [-60, SLOT_Y])}
              r={frame * 10}
              s={1.5}
            />
          );
        })}
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 80, gap: 4 }}>
        <Interactive.Div name="Accroche ligne 1" style={{ ...titleStyle, fontSize: 84, ...rise(l1) }}>
          Peut-on <span style={{ color: COL.gold }}>acheter des voix</span>
        </Interactive.Div>
        <Interactive.Div name="Accroche ligne 2" style={{ ...titleStyle, fontSize: 84, ...rise(l2) }}>
          avec l'argent des <span style={{ color: COL.blue }}>contribuables</span> ?
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
