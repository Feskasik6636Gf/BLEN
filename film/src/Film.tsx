// The whole film: scenes are cut by narration time (seconds measured from the supplied voice-over).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, ss } from "./kit/util";
import { PhotoLayer } from "./kit/Photos";
import { Hook } from "./kit/Overlays2";
import { SceneDef, sm } from "./lib/core";
import { PHOTOS } from "./photos";
import { ACT1 } from "./scenes/act1";
import { ACT2 } from "./scenes/act2";
import { ACT3 } from "./scenes/act3";
import { ACT4 } from "./scenes/act4";
export const SCENES: SceneDef[] = [...ACT1, ...ACT2, ...ACT3, ...ACT4].sort((a, b) => a.t0 - b.t0);

export const DURATION = 855.7;

export const Film: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const vis = SCENES.filter((sc) => s >= sc.t0 - 0.4 && s < sc.t1 + 0.15);
  const fadeEnd = ss(DURATION - 0.6, DURATION - 0.02, s);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {vis.map((sc) => {
        const op = sc.t0 < 0.1 ? 1 : sm(sc.t0 - 0.4, sc.t0 + 0.1, s);
        return (
          <AbsoluteFill key={sc.id} style={{ opacity: op, filter: "contrast(1.07) saturate(1.12) brightness(1.02)" }}>
            <sc.C u={Math.max(0, s - sc.t0)} d={sc.t1 - sc.t0} s={s} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 78% at 50% 48%, rgba(0,0,0,0) 55%, rgba(4,6,18,0.5) 100%)", pointerEvents: "none" }} />
      <PhotoLayer s={s} photos={PHOTOS} />
      <Hook s={s} on={s > 35.3 && s < 727.5} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeEnd }} />
    </AbsoluteFill>
  );
};
