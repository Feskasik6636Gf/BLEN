// Контекст текущего пространства: кадр его начала. useAt(v) — кадр пространства для секунды голоса v.
import React from "react";
import { fr, os } from "./tl";
export const Ctx = React.createContext<{ from: number; dur: number }>({ from: 0, dur: 1 });
export const useAt = () => {
  const { from } = React.useContext(Ctx);
  return (v: number) => fr(os(v)) - from;
};
export const useCanvas = () => React.useContext(Ctx);
