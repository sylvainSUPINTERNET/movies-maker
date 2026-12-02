import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Backdrop, clamp } from "../Clientelisme/kit";
import { Camera, VerticalBackground, VerticalStage } from "../shared/vertical";
import {
  CRISIS_DUR,
  CrisisScene,
  DEBT_DUR,
  DebtScene,
  INTEREST_DUR,
  InterestScene,
  PAY_DUR,
  PayScene,
  RATES_DUR,
  RatesScene,
  SNOW_DUR,
  SnowballScene,
} from "./scenes";

// Voices generated with scripts/elevenlabs_tts.py from public/dette/scenes.json.
const SCENES: { name: string; dur: number; voice: string; Comp: React.FC; cam: Camera }[] = [
  { name: "119 % de dette", dur: DEBT_DUR, voice: "dette/voix-01-dette.mp3", Comp: DebtScene, cam: { w: 1100, squeeze: 0.8 } },
  { name: "Boule de neige", dur: SNOW_DUR, voice: "dette/voix-02-boule.mp3", Comp: SnowballScene, cam: { w: 1240, cx: 950 } },
  { name: "Taux", dur: RATES_DUR, voice: "dette/voix-03-taux.mp3", Comp: RatesScene, cam: { w: 1100, squeeze: 0.8 } },
  { name: "Intérêts", dur: INTEREST_DUR, voice: "dette/voix-04-interets.mp3", Comp: InterestScene, cam: { w: 1100 } },
  { name: "Crise", dur: CRISIS_DUR, voice: "dette/voix-05-crise.mp3", Comp: CrisisScene, cam: { w: 1100 } },
  { name: "Qui va payer", dur: PAY_DUR, voice: "dette/voix-06-payer.mp3", Comp: PayScene, cam: { w: 1100, squeeze: 0.9 } },
];

export const DETTE_DURATION = SCENES.reduce((acc, s) => acc + s.dur, 0);

const Scenes: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  let from = 0;
  return (
    <>
      {SCENES.map(({ name, dur, voice, Comp, cam }) => {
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
            <Audio src={staticFile(voice)} />
          </Sequence>
        );
      })}
    </>
  );
};

const EndFade: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [DETTE_DURATION - 20, DETTE_DURATION], [0, 1], clamp);
  return <AbsoluteFill style={{ backgroundColor: "#07061f", opacity: o }} />;
};

// 9:16 for TikTok / YouTube Shorts (main format)
export const DetteShort: React.FC = () => (
  <AbsoluteFill>
    <VerticalBackground />
    <Scenes vertical />
    <EndFade />
  </AbsoluteFill>
);

// 16:9
export const Dette: React.FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <Scenes />
    <EndFade />
  </AbsoluteFill>
);
