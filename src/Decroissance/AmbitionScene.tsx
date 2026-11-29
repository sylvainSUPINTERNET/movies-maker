import {
  AbsoluteFill,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { arc, clamp, COL, Critter, fontFamily, GROUND, rise, titleStyle, useSceneFade } from "../Clientelisme/kit";
import { COIN_H, CoinStack, FlatCoin } from "./props";

const DUR = 210;
const WORKER_X = 470;
const WORKER_STACK = 700;
const LAZY_X = 1450;
const LAZY_STACK = 1220;

// Synced to voix-04-ambitions.mp3: "Si tout le monde finit avec la même chose" 2.78s to 4.68s
// → f83 to f140, "à quoi bon faire des efforts" 5.02s → f150
// Phase 1: the worker earns coins
const EARN = new Array(8).fill(0).map((_, i) => 6 + i * 9);
const EARN_FLIGHT = 16;
const WORK_END = 80;
// Phase 2: coins are levelled toward the one who did nothing
const LEVEL = [86, 96, 106, 116];
const LEVEL_FLIGHT = 22;
const WAKE_AT = 138;
const EQUAL_AT = 140;
const SAD_AT = 145;

export const AmbitionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useSceneFade(DUR);

  const earned = EARN.filter((d) => frame >= d + EARN_FLIGHT).length;
  const taken = LEVEL.filter((d) => frame >= d).length;
  const given = LEVEL.filter((d) => frame >= d + LEVEL_FLIGHT).length;
  const workerN = earned - taken;
  const lazyN = given;

  const throwArm = Math.max(
    ...EARN.map((d) => interpolate(frame, [d - 5, d, d + 8], [0, 1, 0], clamp)),
  );
  const discouraged = frame > SAD_AT;

  const l1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080}>
        <CoinStack x={WORKER_STACK} y={GROUND} n={workerN} />
        <CoinStack x={LAZY_STACK} y={GROUND} n={lazyN} />

        {/* Worker: works hard, then gives up */}
        <Critter
          x={WORKER_X}
          y={GROUND}
          t={frame}
          color={COL.orange}
          s={0.95}
          pop={spring({ frame, fps, config: { damping: 10 } })}
          look={5}
          throwArm={throwArm}
          hop={frame < WORK_END ? Math.abs(Math.sin(frame / 5.5)) * 18 : 0}
          mouth={discouraged ? "sad" : frame > LEVEL[0] ? "o" : "grin"}
        />
        {/* Sweat drops while working */}
        {frame < WORK_END &&
          [0, 1].map((k) => {
            const p = ((frame + k * 12) % 24) / 24;
            return (
              <path
                key={k}
                transform={`translate(${WORKER_X - 70 - k * 20 - p * 30} ${GROUND - 200 + p * 50})`}
                d="M 0 -12 Q 8 0 0 6 Q -8 0 0 -12 Z"
                fill={COL.blue}
                opacity={1 - p}
              />
            );
          })}

        {/* Lazy one: sleeps */}
        <Critter
          x={LAZY_X}
          y={GROUND}
          t={frame}
          color={COL.teal}
          s={0.95}
          pop={spring({ frame: frame - 6, fps, config: { damping: 10 } })}
          look={-3}
          blink={frame > WAKE_AT ? 1 : 0.1}
          mouth={frame > WAKE_AT ? "grin" : "smile"}
        />
        {frame < WAKE_AT &&
          [0, 1, 2].map((k) => {
            const p = ((frame + k * 15) % 45) / 45;
            return (
              <text
                key={k}
                x={LAZY_X + 60 + p * 60}
                y={GROUND - 210 - p * 90}
                fontSize={30 + p * 24}
                fontFamily={fontFamily}
                fontWeight={800}
                fill="white"
                opacity={Math.sin(Math.PI * p) * 0.8}
              >
                z
              </text>
            );
          })}

        {/* Coins flying from the worker's hand to their stack */}
        {EARN.map((d, i) => {
          const t = interpolate(frame, [d, d + EARN_FLIGHT], [0, 1], clamp);
          if (t <= 0 || t >= 1) return null;
          const p = arc(t, WORKER_X + 60, GROUND - 170, WORKER_STACK, GROUND - i * COIN_H, 120);
          return <FlatCoin key={`e${i}`} x={p.x} y={p.y} s={0.9} />;
        })}

        {/* Levelling: coins fly from one stack to the other */}
        {LEVEL.map((d, i) => {
          const t = interpolate(frame, [d, d + LEVEL_FLIGHT], [0, 1], clamp);
          if (t <= 0 || t >= 1) return null;
          const p = arc(
            t,
            WORKER_STACK,
            GROUND - (8 - i) * COIN_H,
            LAZY_STACK,
            GROUND - i * COIN_H,
            260,
          );
          return <FlatCoin key={`l${i}`} x={p.x} y={p.y} s={0.9} />;
        })}

        {/* Equal sign once levelled */}
        <text
          x={(WORKER_STACK + LAZY_STACK) / 2}
          y={GROUND - 30}
          textAnchor="middle"
          fontSize={120}
          fontFamily={fontFamily}
          fontWeight={800}
          fill={COL.gold}
          opacity={spring({ frame: frame - EQUAL_AT, fps, config: { damping: 10 } })}
        >
          =
        </text>
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 70, gap: 8 }}>
        <Interactive.Div name="Titre" style={{ ...titleStyle, fontSize: 110, ...rise(l1) }}>
          À quoi bon <span style={{ color: COL.gold }}>bosser</span> ?
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
