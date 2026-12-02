import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Backdrop, clamp, COL } from "../Clientelisme/kit";
import {
  AXES_DUR,
  AxesScene,
  HOOK_DUR,
  HookScene,
  OUTRO_DUR,
  OutroScene,
  QUAD_DUR,
  QuadScene,
} from "./scenes";

const gold = (s: string) => <span style={{ color: COL.gold }}>{s}</span>;

// Durations in frames (30 fps). `voice`: ElevenLabs clip in public/, null until recorded.
// Once a clip exists, set dur ≈ ceil(audio seconds × 30) + 15 and resync the scene cues.
const SCENES: { name: string; dur: number; voice: string | null; node: React.ReactNode }[] = [
  { name: "Accroche", dur: HOOK_DUR, voice: null, node: <HookScene /> },
  { name: "Deux questions", dur: AXES_DUR, voice: null, node: <AxesScene /> },
  {
    name: "Actions",
    dur: QUAD_DUR,
    voice: null,
    node: <QuadScene k="actions" mood="grin" title={<>Le paradis des {gold("actions")}</>} />,
  },
  {
    name: "Actifs réels",
    dur: QUAD_DUR,
    voice: null,
    node: <QuadScene k="reel" mood="smile" title={<>Place au {gold("concret")}</>} />,
  },
  {
    name: "Or",
    dur: QUAD_DUR,
    voice: null,
    node: <QuadScene k="or" mood="o" title={<>Le refuge : {gold("l'or")}</>} />,
  },
  {
    name: "Obligations",
    dur: QUAD_DUR,
    voice: null,
    node: <QuadScene k="obligations" mood="smile" title={<>La valeur {gold("sûre")}</>} />,
  },
  { name: "Conclusion", dur: OUTRO_DUR, voice: null, node: <OutroScene /> },
];

export const QUATRE_CADRANS_DURATION = SCENES.reduce((acc, s) => acc + s.dur, 0);

export const QuatreCadrans: React.FC = () => {
  const frame = useCurrentFrame();
  const endFade = interpolate(
    frame,
    [QUATRE_CADRANS_DURATION - 20, QUATRE_CADRANS_DURATION],
    [0, 1],
    clamp,
  );
  let from = 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      {SCENES.map(({ name, dur, voice, node }) => {
        const start = from;
        from += dur;
        return (
          <Sequence key={name} name={name} from={start} durationInFrames={dur}>
            {node}
            {voice ? <Audio src={staticFile(voice)} /> : null}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ backgroundColor: "#07061f", opacity: endFade }} />
    </AbsoluteFill>
  );
};
