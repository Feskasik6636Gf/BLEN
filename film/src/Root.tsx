import { Composition } from "remotion";
import { Film, DURATION } from "./Film";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={Math.ceil(DURATION * 60)} fps={60} width={1920} height={1080} />
  </>
);
