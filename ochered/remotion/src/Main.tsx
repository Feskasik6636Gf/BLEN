import React from "react";
import { AbsoluteFill } from "remotion";
import { Ctx } from "./ctx";
import { BgKind, SpaceBg } from "./bg";
import { SpaceMain } from "./scenes/S";
import { TOTAL } from "./tl";

// фирменный чёрный фон из лонгов (bg.tsx): почти чёрный «deep» с мягкими синими пятнами света,
// сетка точек переливается волной и плывёт, виньетка. Вариант navy — чуть синее (для финала/девиза).
export const BG: BgKind = "deep";
export const Main: React.FC = () => (
  <AbsoluteFill>
    <SpaceBg k={BG} />
    <Ctx.Provider value={{ from: 0, dur: TOTAL }}><SpaceMain /></Ctx.Provider>
  </AbsoluteFill>
);
