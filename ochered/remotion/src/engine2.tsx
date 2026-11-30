// Раскладка ролика на «пространства»: внутри каждого одна камера плывёт по композициям, между
// пространствами — жёсткий кат на пике скорости камеры (опционально через инверсию цвета на 2 кадра).
// Фон пространства стоит на месте, двигается только мир.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BgKind, SpaceBg } from "./bg";
import { TOTAL, fr, os } from "./tl";
import { WhiteBg } from "./white";

export type CanvasBg = BgKind | "white";
export type Canvas = { a: number; C: React.FC; bg: CanvasBg; cut?: "cut" | "invert"; o?: number };
import { Ctx } from "./ctx";
export { useAt, useCanvas } from "./ctx";

const Invert: React.FC<{ n: number }> = ({ n }) => {
  const f = useCurrentFrame();
  return f < n ? <AbsoluteFill style={{ backdropFilter: "invert(1) contrast(1.15)", WebkitBackdropFilter: "invert(1) contrast(1.15)" }} /> : null;
};

export const Canvases: React.FC<{ list: Canvas[] }> = ({ list }) => {
  const items = list.map((c, i) => {
    const from = fr(c.o ?? os(c.a));
    const to = i + 1 < list.length ? fr(list[i + 1].o ?? os(list[i + 1].a)) : TOTAL;
    return { ...c, from, dur: Math.max(1, to - from), i };
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {items.map((it) => (
        <Sequence key={it.i} from={it.from} durationInFrames={it.dur} premountFor={20}>
          <Ctx.Provider value={{ from: it.from, dur: it.dur }}>
            <AbsoluteFill>
              {it.bg === "white" ? <WhiteBg /> : <SpaceBg k={it.bg} />}
              <it.C />
              {it.cut === "invert" && it.i > 0 ? <Invert n={3} /> : null}
            </AbsoluteFill>
          </Ctx.Provider>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
