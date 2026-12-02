import { Composition } from "remotion";
import { Dette, DETTE_DURATION, DetteShort } from "./Dette/Dette";
import { MyComposition } from "./Composition";
import { FlatDemo } from "./FlatDemo/FlatDemo";
import { Clientelisme } from "./Clientelisme/Clientelisme";
import { Decroissance, DECROISSANCE_DURATION, DecroissanceShort } from "./Decroissance/Decroissance";
import { QuatreCadrans, QUATRE_CADRANS_DURATION } from "./QuatreCadrans/QuatreCadrans";
import { Recession, RECESSION_DURATION, RecessionShort } from "./Recession/Recession";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="FlatDemo"
        component={FlatDemo}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Clientelisme"
        component={Clientelisme}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Decroissance"
        component={Decroissance}
        durationInFrames={DECROISSANCE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="QuatreCadrans"
        component={QuatreCadrans}
        durationInFrames={QUATRE_CADRANS_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Recession"
        component={Recession}
        durationInFrames={RECESSION_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DecroissanceShort"
        component={DecroissanceShort}
        durationInFrames={DECROISSANCE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RecessionShort"
        component={RecessionShort}
        durationInFrames={RECESSION_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DetteShort"
        component={DetteShort}
        durationInFrames={DETTE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Dette"
        component={Dette}
        durationInFrames={DETTE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
