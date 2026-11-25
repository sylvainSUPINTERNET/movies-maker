import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { AidScene } from "./AidScene";
import { HookScene } from "./HookScene";
import { Backdrop, clamp } from "./kit";
import { OutroScene } from "./OutroScene";
import { TaxScene } from "./TaxScene";
import { VoteScene } from "./VoteScene";

export const Clientelisme: React.FC = () => {
  const frame = useCurrentFrame();
  const endFade = interpolate(frame, [880, 900], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Backdrop />
      <Sequence name="Accroche" durationInFrames={120}>
        <HookScene />
      </Sequence>
      <Sequence name="Impôts" from={120} durationInFrames={180}>
        <TaxScene />
      </Sequence>
      <Sequence name="Aides ciblées" from={300} durationInFrames={210}>
        <AidScene />
      </Sequence>
      <Sequence name="Voix vs efficacité" from={510} durationInFrames={210}>
        <VoteScene />
      </Sequence>
      <Sequence name="Conclusion" from={720} durationInFrames={180}>
        <OutroScene />
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: "#07061f", opacity: endFade }} />
    </AbsoluteFill>
  );
};
