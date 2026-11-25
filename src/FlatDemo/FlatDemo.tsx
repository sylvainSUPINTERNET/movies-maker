import { AbsoluteFill, Sequence } from "remotion";
import { LandscapeScene } from "./LandscapeScene";
import { SpaceScene } from "./SpaceScene";

export const FlatDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0a2e" }}>
      <Sequence name="Espace" durationInFrames={300}>
        <SpaceScene />
      </Sequence>
      <Sequence name="Surface" from={300} durationInFrames={150}>
        <LandscapeScene />
      </Sequence>
    </AbsoluteFill>
  );
};
