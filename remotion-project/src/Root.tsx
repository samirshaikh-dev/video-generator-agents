import React from "react";
import { Composition } from "remotion";
import { TouchBeforeYouBuy } from "./TouchBeforeYouBuy";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TouchBeforeYouBuy"
      component={TouchBeforeYouBuy}
      durationInFrames={1200}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
