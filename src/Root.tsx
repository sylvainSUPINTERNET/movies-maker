import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { FlatDemo } from "./FlatDemo/FlatDemo";
import { Clientelisme } from "./Clientelisme/Clientelisme";
import { Decroissance, DECROISSANCE_DURATION } from "./Decroissance/Decroissance";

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
    </>
  );
};
