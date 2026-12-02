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
import {
  DANGER_DUR,
  DangerScene,
  HOOK_DUR,
  HookScene,
  OUTRO_DUR,
  OutroScene,
  PIE_DUR,
  PortfolioScene,
  SHIELD_DUR,
  ShieldScene,
  UNKNOWN_DUR,
  UnknownScene,
} from "./scenes";

// Durations in frames (30 fps). Voices generated with scripts/elevenlabs_tts.py.
const SCENES: {
  name: string;
  dur: number;
  voice: string | null;
  node: React.ReactNode;
  cam: Camera;
}[] = [
  {
    name: "Accroche",
    dur: HOOK_DUR,
    voice: "recession/voix-01-accroche.mp3",
    node: <HookScene />,
    cam: { w: 1200, squeeze: 0.62 },
  },
  {
    name: "Épargne en danger",
    dur: DANGER_DUR,
    voice: "recession/voix-02-danger.mp3",
    node: <DangerScene />,
    cam: { w: 1100, squeeze: 0.75 },
  },
  {
    name: "Personne ne sait",
    dur: UNKNOWN_DUR,
    voice: "recession/voix-03-personne.mp3",
    node: <UnknownScene />,
    cam: { w: 1100, squeeze: 0.62 },
  },
  {
    name: "Portefeuille permanent",
    dur: PIE_DUR,
    voice: "recession/voix-04-portefeuille.mp3",
    node: <PortfolioScene />,
    cam: { w: 1300, squeeze: 0.75 },
  },
  {
    name: "Une part qui tient",
    dur: SHIELD_DUR,
    voice: "recession/voix-05-une-part.mp3",
    node: <ShieldScene />,
    cam: { w: 1300, cx: 840 },
  },
  {
    name: "Conclusion",
    dur: OUTRO_DUR,
    voice: "recession/voix-06-conclusion.mp3",
    node: <OutroScene />,
    cam: { w: 1200, squeeze: 0.7 },
  },
];

export const RECESSION_DURATION = SCENES.reduce((acc, s) => acc + s.dur, 0);

const Scenes: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  let from = 0;
  return (
    <>
      {SCENES.map(({ name, dur, voice, node, cam }) => {
        const start = from;
        from += dur;
        return (
          <Sequence key={name} name={name} from={start} durationInFrames={dur}>
            {vertical ? (
              <VerticalStage camera={cam}>{node}</VerticalStage>
            ) : (
              node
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
    [RECESSION_DURATION - 20, RECESSION_DURATION],
    [0, 1],
    clamp,
  );
  return <AbsoluteFill style={{ backgroundColor: "#07061f", opacity: o }} />;
};

// 16:9
export const Recession: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <Scenes />
    <EndFade />
  </AbsoluteFill>
);

// 9:16 for YouTube Shorts
export const RecessionShort: React.FC = () => (
  <AbsoluteFill>
    <VerticalBackground />
    <Scenes vertical />
    <EndFade />
  </AbsoluteFill>
);
