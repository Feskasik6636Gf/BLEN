// Одно пространство и одна камера, которая плывёт от композиции к композиции (как в референсах 20.11).
// Камера задаётся цепочкой движений: каждое начинается с того места, где камера сейчас, поэтому движения
// складываются без остановок. Резкие каты стоят на пиках скорости: камера разгоняется (медленно → быстро),
// на пике — кат на ближний план, и сразу торможение (быстро → медленно). Плюс глубина резкости (дальние
// объекты размыты), размытие в движении по направлению камеры и лёгкое постоянное покачивание.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";

export type CamS = { x: number; y: number; z: number; rx: number; ry: number; rz: number };
export type Ease = "soft" | "calm" | "in" | "out" | "cut" | "lin" | "expIn" | "expOut";
export type Mv = { at: number; d: number; to: Partial<CamS>; e?: Ease };
const EZ: Record<Ease, (x: number) => number> = {
  soft: Easing.bezier(0.22, 1, 0.36, 1),
  calm: Easing.bezier(0.45, 0, 0.2, 1),
  in: Easing.bezier(0.6, 0, 0.9, 0.5), // медленно → быстро (разгон к кату)
  out: Easing.bezier(0.1, 0.5, 0.3, 1), // быстро → медленно (после ката)
  cut: () => 1,
  lin: (x) => x,
  // замер по референсу (AM6vzxKnbHA 0:33, 1:46, 2:04, 7:22): разгон к кату экспоненциальный — камера трогается
  // еле заметно и разгоняется только в последние 0,3–0,5 с; после ката скорость падает втрое за 0,2 с
  // и дальше долго-долго плывёт (хвост 1–1,5 с и больше)
  expIn: (x) => (Math.exp(3.4 * x) - 1) / (Math.exp(3.4) - 1),
  expOut: (x) => (1 - Math.exp(-4 * x)) / (1 - Math.exp(-4)),
};
export const C0: CamS = { x: 960, y: 540, z: 0, rx: 0, ry: 0, rz: 0 };
const K: (keyof CamS)[] = ["x", "y", "z", "rx", "ry", "rz"];

export const camOf = (start: CamS, mvs: Mv[], f: number): CamS => {
  let c = { ...start };
  for (const m of mvs) {
    if (f < m.at) break;
    const e = m.e ?? "soft";
    const p = e === "cut" || m.d <= 0 ? 1 : Math.min(1, (f - m.at) / m.d);
    const q = EZ[e](p);
    const n = { ...c };
    for (const k of K) if (m.to[k] !== undefined) n[k] = c[k] + ((m.to[k] as number) - c[k]) * q;
    c = n;
  }
  return c;
};

// «кат на пике»: разгон к промежуточной точке, на пике скорости — кат на ближний план, затем торможение.
// from — где камера стоит; mid — докуда она успевает доехать до ката; land0 — куда кат; land — где камера остановится.
export const punch = (at: number, d: number, mid: Partial<CamS>, land0: Partial<CamS>, land: Partial<CamS>): Mv[] => [
  { at, d: Math.round(d * 0.5), to: mid, e: "in" },
  { at: at + Math.round(d * 0.5), d: 0, to: land0, e: "cut" },
  { at: at + Math.round(d * 0.5), d: Math.round(d * 0.5), to: land, e: "out" },
];
// кат на пике по замеру: разгон ta кадров к mid (медленно → быстро), в кадре cut — кат на land0,
// потом торможение td кадров к land (быстро → плавно-плавно). td обычно до начала следующего движения.
export const cutAt = (cut: number, ta: number, mid: Partial<CamS>, land0: Partial<CamS>, land: Partial<CamS>, td: number): Mv[] => [
  { at: cut - ta, d: ta, to: mid, e: "expIn" },
  { at: cut, d: 0, to: land0, e: "cut" },
  { at: cut, d: td, to: land, e: "expOut" },
];
// мягкий переезд одной дугой (быстрый старт, долгое доплывание)
export const glide = (at: number, d: number, to: Partial<CamS>, e: Ease = "calm"): Mv => ({ at, d, to, e });

type Ctx = { cam: CamS; dof: number };
const SpaceCtx = React.createContext<Ctx>({ cam: C0, dof: 1 });

export const Space: React.FC<{ start?: Partial<CamS>; moves: Mv[]; dof?: number; sway?: number; mblur?: number; persp?: number; children: React.ReactNode }> = ({ start, moves, dof = 1, sway = 1, mblur = 1, persp = 1500, children }) => {
  const f = useCurrentFrame();
  const s0 = { ...C0, ...start };
  const c = camOf(s0, moves, f);
  const p = camOf(s0, moves, f - 1);
  // постоянное медленное покачивание
  const t = f / 30;
  const sw = { x: Math.sin(t * 0.42) * 14 * sway, y: Math.cos(t * 0.35) * 9 * sway, ry: Math.sin(t * 0.31) * 1.6 * sway, rx: Math.cos(t * 0.27) * 1.0 * sway, rz: Math.sin(t * 0.23) * 0.5 * sway };
  const cam = { ...c, x: c.x + sw.x, y: c.y + sw.y, rx: c.rx + sw.rx, ry: c.ry + sw.ry, rz: c.rz + sw.rz };
  // размытие в движении: по направлению скорости камеры (на кате не считаем — там скорость скачком)
  // размытие в движении: полшага назад и вперёд по траектории, чтобы быстрые проезды не «строчили»
  const n2 = camOf(s0, moves, f + 1);
  const dv = (a: CamS, b: CamS) => ({ x: Math.abs(a.x - b.x) + Math.abs(a.ry - b.ry) * 18, y: Math.abs(a.y - b.y) + Math.abs(a.rx - b.rx) * 18, z: Math.abs(a.z - b.z) });
  const v1 = dv(c, p), v2 = dv(n2, c);
  const big = (v: { x: number; y: number; z: number }) => v.x + v.y + v.z > 230; // скачок — это кат, его не размываем
  const v = big(v1) ? (big(v2) ? { x: 0, y: 0, z: 0 } : v2) : big(v2) ? v1 : { x: (v1.x + v2.x) / 2, y: (v1.y + v2.y) / 2, z: (v1.z + v2.z) / 2 };
  const bx = Math.min(70, (v.x * 0.3 + v.z * 0.1) * mblur), by = Math.min(70, (v.y * 0.3 + v.z * 0.1) * mblur);
  const id = `mb${f}`;
  const tf = `translate3d(960px,540px,0) translateZ(${cam.z}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg) translate3d(${-cam.x}px,${-cam.y}px,0)`;
  return (
    <AbsoluteFill style={{ perspective: persp, perspectiveOrigin: "50% 50%", filter: bx + by > 0.6 ? `url(#${id})` : undefined }}>
      {bx + by > 0.6 ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter>
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transformStyle: "preserve-3d", transform: tf }}>
        <SpaceCtx.Provider value={{ cam: c, dof }}>{children}</SpaceCtx.Provider>
      </div>
    </AbsoluteFill>
  );
};

// объект в пространстве: центр (x, y), глубина z, повороты. Дальние от точки внимания камеры размываются.
export const It: React.FC<{ x: number; y: number; z?: number; rx?: number; ry?: number; rz?: number; w: number; h: number; sharp?: boolean; dofR?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, z = 0, rx = 0, ry = 0, rz = 0, w, h, sharp, dofR = 1, style, children }) => {
  const { cam, dof } = React.useContext(SpaceCtx);
  let blur = 0;
  if (!sharp && dof > 0) {
    const d = Math.hypot((x - cam.x) / (1100 * dofR), (y - cam.y) / (720 * dofR)) + Math.abs(z + cam.z * 0.6) / 1400;
    blur = Math.max(0, Math.min(16, (d - 0.62) * 15 * dof));
  }
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined, ...style }}>
      {children}
    </div>
  );
};

// плоскость с наклонной глубиной резкости (tilt-shift): резкая полоса по центру, к краям размытие
export const Tilt: React.FC<{ w: number; h: number; band?: [number, number]; blur?: number; children: React.ReactNode }> = ({ w, h, band = [35, 65], blur = 9, children }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={{ position: "absolute", inset: 0, filter: `blur(${blur}px)` }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `linear-gradient(180deg, transparent ${band[0] - 22}%, #000 ${band[0]}%, #000 ${band[1]}%, transparent ${band[1] + 22}%)` }}>{children}</div>
  </div>
);
