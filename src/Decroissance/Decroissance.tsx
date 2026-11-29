import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Backdrop, clamp } from "../Clientelisme/kit";
import { AmbitionScene } from "./AmbitionScene";
import { HookScene } from "./HookScene";
import { InnovationScene } from "./InnovationScene";
import { MalthusScene } from "./MalthusScene";
import { OutroScene } from "./OutroScene";

// Durations in frames (30 fps). `voice` is the ElevenLabs clip in public/, if recorded.
const SCENES = [
  { name: "Accroche", dur: 180, Comp: HookScene, voice: "decroissance/voix-01-accroche.mp3" },
  { name: "Malthus", dur: 285, Comp: MalthusScene, voice: "decroissance/voix-02-maltus.mp3" },
  { name: "Innovation", dur: 230, Comp: InnovationScene, voice: "decroissance/voix-03-innovation.mp3" },
  { name: "Ambition", dur: 210, Comp: AmbitionScene, voice: "decroissance/voix-04-ambitions.mp3" },
  { name: "Conclusion", dur: 160, Comp: OutroScene, voice: "decroissance/voix-05-end.mp3" },
] as const;

export const DECROISSANCE_DURATION = SCENES.reduce((acc, s) => acc + s.dur, 0);

export const Decroissance: React.FC = () => {
  const frame = useCurrentFrame();
  const endFade = interpolate(
    frame,
    [DECROISSANCE_DURATION - 20, DECROISSANCE_DURATION],
    [0, 1],
    clamp,
  );
  let from = 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      {SCENES.map(({ name, dur, Comp, voice }) => {
        const start = from;
        from += dur;
        return (
          <Sequence key={name} name={name} from={start} durationInFrames={dur}>
            <Comp />
            {voice ? <Audio src={staticFile(voice)} /> : null}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ backgroundColor: "#07061f", opacity: endFade }} />
    </AbsoluteFill>
  );
};
