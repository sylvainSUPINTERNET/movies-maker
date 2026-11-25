import {
  AbsoluteFill,
  Interactive,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  Ballot,
  COL,
  Coin,
  Critter,
  GROUND,
  rise,
  titleStyle,
  useSceneFade,
} from "./kit";

const DUR = 180;
const CX = 960;
const PIVOT_Y = 560;
const ARM = 270;

const Pan: React.FC<{ ex: number; ey: number; children: React.ReactNode }> = ({
  ex,
  ey,
  children,
}) => {
  const py = ey + 130;
  return (
    <g>
      <line x1={ex} y1={ey} x2={ex - 80} y2={py} stroke={COL.boxLight} strokeWidth={4} />
      <line x1={ex} y1={ey} x2={ex + 80} y2={py} stroke={COL.boxLight} strokeWidth={4} />
      {children}
      <path d={`M ${ex - 100} ${py} Q ${ex} ${py + 60} ${ex + 100} ${py} Z`} fill={COL.boxLight} />
      <path d={`M ${ex + 20} ${py} Q ${ex + 70} ${py + 30} ${ex + 100} ${py} Z`} fill={COL.box} />
    </g>
  );
};

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR, 18);

  const scaleIn = spring({ frame, fps, config: { damping: 12 } });
  const t = Math.max(0, frame - 12);
  // Damped wobble that settles tilted toward the coins
  const angle = -7 + 20 * Math.cos(t / 7) * Math.exp(-t / 40);
  const a = (angle * Math.PI) / 180;
  const lx = CX - Math.cos(a) * ARM;
  const ly = PIVOT_Y - Math.sin(a) * ARM;
  const rx = CX + Math.cos(a) * ARM;
  const ry = PIVOT_Y + Math.sin(a) * ARM;

  const l1 = spring({ frame: frame - 10, fps, config: { damping: 13 } });
  const l2 = spring({ frame: frame - 45, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <g
          transform={`translate(0 ${(1 - scaleIn) * 500})`}
          opacity={Math.min(1, scaleIn * 2)}
        >
          <path d={`M ${CX - 90} ${GROUND} L ${CX - 50} ${GROUND - 40} L ${CX + 50} ${GROUND - 40} L ${CX + 90} ${GROUND} Z`} fill={COL.boxLight} />
          <rect x={CX - 10} y={PIVOT_Y} width={20} height={GROUND - PIVOT_Y - 30} fill={COL.boxLight} />
          <rect x={CX} y={PIVOT_Y} width={10} height={GROUND - PIVOT_Y - 30} fill={COL.box} />

          <Pan ex={lx} ey={ly}>
            <Coin x={lx - 30} y={ly + 108} s={1.2} />
            <Coin x={lx + 30} y={ly + 108} s={1.2} />
            <Coin x={lx} y={ly + 70} s={1.2} />
          </Pan>
          <Pan ex={rx} ey={ry}>
            <Ballot x={rx} y={ry + 100} s={1.5} />
          </Pan>

          <g transform={`translate(${CX} ${PIVOT_Y}) rotate(${angle})`}>
            <rect x={-ARM - 10} y={-9} width={ARM * 2 + 20} height={18} rx={9} fill={COL.boxLight} />
            <rect x={-ARM - 10} y={0} width={ARM * 2 + 20} height={9} rx={4} fill={COL.box} />
          </g>
          <circle cx={CX} cy={PIVOT_Y} r={20} fill={COL.gold} />
          <circle cx={CX - 5} cy={PIVOT_Y - 5} r={6} fill="white" opacity={0.6} />
        </g>

        <Critter
          x={1560}
          y={GROUND}
          t={frame}
          color={COL.orange}
          pop={spring({ frame: frame - 30, fps, config: { damping: 10 } })}
          look={-6}
          mouth={frame < 100 ? "o" : "smile"}
          wave={spring({ frame: frame - 110, fps, config: { damping: 12 } })}
        />
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 70, gap: 6 }}>
        <Interactive.Div
          name="Titre final"
          style={{ ...titleStyle, fontSize: 104, color: COL.gold, ...rise(l1) }}
        >
          Le social-clientélisme
        </Interactive.Div>
        <Interactive.Div
          name="Sous-titre final"
          style={{ ...titleStyle, fontSize: 46, color: "rgba(255,255,255,0.9)", ...rise(l2) }}
        >
          Une thèse de Charles Gave — à vous de juger.
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
