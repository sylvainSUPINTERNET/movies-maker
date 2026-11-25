import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Moon } from "./Moon";
import { Planet } from "./Planet";
import { palette } from "./shapes";
import { Starfield } from "./Starfield";
import { fontFamily } from "./font";

const CX = 960;
const CY = 500;

const Word: React.FC<{ text: string; delay: number; color?: string }> = ({
  text,
  delay,
  color = "white",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 14 } });
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: 22,
        color,
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
      }}
    >
      {text}
    </span>
  );
};

export const SpaceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const planetIn = spring({ frame: frame - 15, fps, config: { damping: 12, mass: 1.2 } });
  const float = Math.sin(frame / 30) * 8;

  // Camera dive into the planet
  const zoom = interpolate(frame, [200, 300], [1, 16], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const starZoom = Math.pow(zoom, 0.25);

  // Moon orbit (tilted ellipse, goes behind the planet)
  const angle = frame * 0.025 + 0.6;
  const mx = Math.cos(angle) * 470;
  const my = Math.sin(angle) * 110 - 40;
  const moonInFront = Math.sin(angle) > 0;
  const moonScale = (0.8 + 0.2 * Math.sin(angle)) * planetIn;
  const moonEl = (
    <div
      style={{
        position: "absolute",
        left: CX + mx - 52,
        top: CY + my - 52,
        transform: `scale(${moonScale})`,
      }}
    >
      <Moon />
    </div>
  );

  const titleOut = interpolate(frame, [185, 210], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const flash = interpolate(frame, [270, 300], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 40%, ${palette.spaceBottom} 0%, ${palette.spaceTop} 70%)`,
      }}
    >
      <AbsoluteFill
        style={{ transform: `scale(${starZoom})`, transformOrigin: `${CX}px ${CY}px` }}
      >
        <Starfield />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: `${CX - 60}px ${CY - 70}px`,
        }}
      >
        {!moonInFront && moonEl}
        <div
          style={{
            position: "absolute",
            left: CX - 390,
            top: CY - 390 + float,
            transform: `scale(${planetIn})`,
          }}
        >
          <Planet />
        </div>
        {moonInFront && moonEl}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 70,
          opacity: titleOut,
        }}
      >
        <Interactive.Div
          name="Titre"
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: 76,
            textAlign: "center",
            textShadow: "0 6px 0 rgba(10,6,40,0.5)",
          }}
        >
          <Word text="Et" delay={70} />
          <Word text="si" delay={76} />
          <Word text="on" delay={82} />
          <Word text="plongeait" delay={88} color={palette.sand} />
          <Word text="vers" delay={94} />
          <Word text="la" delay={100} />
          <Word text="Terre ?" delay={106} color={palette.atmosphere} />
        </Interactive.Div>
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: "#bfe9ff", opacity: flash }} />
    </AbsoluteFill>
  );
};
