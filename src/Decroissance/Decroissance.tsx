import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Backdrop, clamp } from "../Clientelisme/kit";
import { Camera, VerticalBackground, VerticalStage } from "../shared/vertical";
import { AmbitionScene } from "./AmbitionScene";
import { HookScene } from "./HookScene";
import { InnovationScene } from "./InnovationScene";
import { MalthusScene } from "./MalthusScene";
import { OutroScene } from "./OutroScene";

// Durations in frames (30 fps). `voice` is the ElevenLabs clip in public/, if recorded.
const SCENES: {
  name: string;
  dur: number;
  Comp: React.FC;
  voice: string;
  cam: Camera;
}[] = [
  {
    name: "Accroche",
    dur: 180,
    Comp: HookScene,
    voice: "decroissance/voix-01-accroche.mp3",
    cam: { w: 1240, squeeze: 0.64 },
  },
  {
    name: "Malthus",
    dur: 285,
    Comp: MalthusScene,
    voice: "decroissance/voix-02-maltus.mp3",
    cam: { w: 1440, cx: 1010 },
  },
  {
    name: "Innovation",
    dur: 230,
    Comp: InnovationScene,
    voice: "decroissance/voix-03-innovation.mp3",
    cam: { w: 1440, cx: 1010 },
  },
  {
    name: "Ambition",
    dur: 210,
    Comp: AmbitionScene,
    voice: "decroissance/voix-04-ambitions.mp3",
    cam: { w: 1240 },
  },
  {
    name: "Conclusion",
    dur: 160,
    Comp: OutroScene,
    voice: "decroissance/voix-05-end.mp3",
    cam: { w: 1200, squeeze: 0.7 },
  },
];

export const DECROISSANCE_DURATION = SCENES.reduce((acc, s) => acc + s.dur, 0);

const Scenes: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  let from = 0;
  return (
    <>
      {SCENES.map(({ name, dur, Comp, voice, cam }) => {
        const start = from;
        from += dur;
        return (
          <Sequence key={name} name={name} from={start} durationInFrames={dur}>
            {vertical ? (
              <VerticalStage camera={cam}>
                <Comp />
              </VerticalStage>
            ) : (
              <Comp />
            )}
            {voice ? <Audio src={staticFile(voice)} /> : null}
          </Sequence>
        );
      })}
    </>
  );
};

const EndFade: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(
    frame,
    [DECROISSANCE_DURATION - 20, DECROISSANCE_DURATION],
    [0, 1],
    clamp,
  );
  return <AbsoluteFill style={{ backgroundColor: "#07061f", opacity: o }} />;
};

// 16:9
export const Decroissance: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <Scenes />
    <EndFade />
  </AbsoluteFill>
);

// 9:16 for YouTube Shorts
export const DecroissanceShort: React.FC = () => (
  <AbsoluteFill>
    <VerticalBackground />
    <Scenes vertical />
    <EndFade />
  </AbsoluteFill>
);
