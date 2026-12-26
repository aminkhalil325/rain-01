import { Composition } from "remotion";
import { Test } from "./Test";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Test"
      component={Test}
      durationInFrames={1449}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
