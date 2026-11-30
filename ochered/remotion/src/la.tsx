// Линейная графика в стиле «мотивационных схем»: чёрный фон, тонкие белые контуры со свечением, белый человечек-пиктограмма,
// мелкие подписи капсом в разрядку, белые плашки-пилюли, пунктирная земля. Всё рисуется (обводка проявляется по длине пути).
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { useAt } from "./ctx";

export const CL = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
export const ease = (x: number) => 1 - Math.pow(1 - x, 3);
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const back = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const kf = (f: number, at: number, d = 14, e: (x: number) => number = ease) => e(interpolate(f, [at, at + d], [0, 1], CL));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const useF = useCurrentFrame;
export const FONT = '"Montserrat", "Inter", sans-serif';
export const W = "#f4f4f4";
export const GLOW = "drop-shadow(0 0 2px rgba(255,255,255,0.95)) drop-shadow(0 0 9px rgba(255,255,255,0.6)) drop-shadow(0 0 26px rgba(190,215,255,0.38))";
export const GLOW_S = "drop-shadow(0 0 2px rgba(255,255,255,0.85)) drop-shadow(0 0 10px rgba(255,255,255,0.42)) drop-shadow(0 0 22px rgba(190,215,255,0.22))";

// --- контекст «когда рисовать»: все линии внутри проявляются от at за d кадров ---
const DrawCtx = React.createContext<{ at: number; d: number }>({ at: 0, d: 20 });
export const Draw: React.FC<{ at: number; d?: number; children: React.ReactNode }> = ({ at, d = 22, children }) => <DrawCtx.Provider value={{ at, d }}>{children}</DrawCtx.Provider>;
// путь, который «рисуется»; delay — сдвиг в долях от d
export const P: React.FC<{ d: string; w?: number; fill?: string; delay?: number; dash?: string; op?: number; c?: string }> = ({ d, w = 3, fill = "none", delay = 0, dash, op = 1, c = W }) => {
  const f = useF();
  const { at, d: dur } = React.useContext(DrawCtx);
  const p = kf(f, at + delay * dur, dur, eio);
  if (p <= 0.001) return null;
  return (
    <>
      {fill !== "none" ? <path d={d} fill={fill} opacity={kf(f, at + delay * dur, dur * 0.6) * op} /> : null}
      <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={dash ? undefined : "1 1"} strokeDashoffset={dash ? undefined : 1 - p} opacity={op} style={dash ? { strokeDasharray: dash, opacity: op * p } : undefined} />
    </>
  );
};
// svg-холст со свечением
export const Svg: React.FC<{ w: number; h: number; vb?: string; glow?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ w, h, vb, glow = true, style, children }) => (
  <svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{ overflow: "visible", display: "block", filter: glow ? GLOW : undefined, ...style }}>{children}</svg>
);

// --- человечек-пиктограмма (белый, заливка): поза stand | point | sit | think ---
export const Man: React.FC<{ s?: number; pose?: "stand" | "point" | "sit" | "wave"; gray?: number; at?: number; flip?: boolean; style?: React.CSSProperties }> = ({ s = 90, pose = "stand", gray = 0, at = -99, flip, style }) => {
  const f = useF();
  const p = kf(f, at, 12, back);
  const breathe = 1 + 0.012 * Math.sin(f / 9);
  const col = gray ? `rgb(${255 - gray * 120},${255 - gray * 120},${255 - gray * 120})` : W;
  const arm = pose === "point" ? (
    <path d="M66 70 L94 52" stroke={col} strokeWidth={13} strokeLinecap="round" />
  ) : pose === "wave" ? <path d="M66 70 L88 40" stroke={col} strokeWidth={13} strokeLinecap="round" /> : null;
  return (
    <div style={{ width: s, height: s * 1.25, transform: `scale(${Math.max(0, p)}) ${flip ? "scaleX(-1)" : ""}`, transformOrigin: "50% 100%", ...style }}>
      <svg width={s} height={s * 1.25} viewBox="0 0 100 125" style={{ overflow: "visible", filter: gray ? undefined : GLOW_S }}>
        <g transform={`translate(0 ${125 * (1 - breathe)}) scale(1 ${breathe})`}>
          <circle cx={50} cy={22} r={15} fill={col} />
          {pose === "sit" ? <path d="M26 125 L26 72 Q26 48 50 48 Q74 48 74 72 L74 100 L96 100 L96 125 Z" fill={col} /> : <path d="M24 125 L24 74 Q24 46 50 46 Q76 46 76 74 L76 125 Z" fill={col} />}
          {arm}
        </g>
      </svg>
    </div>
  );
};

// --- подписи ---
export const Cap: React.FC<{ at: number; s?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties; ls?: string }> = ({ at, s = 20, c = "rgba(235,235,235,0.75)", children, style, ls = "0.32em" }) => {
  const f = useF();
  const txt = String(children);
  const n = Math.floor(kf(f, at, Math.max(8, txt.length * 1.2), (x) => x) * txt.length);
  return <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: s, letterSpacing: ls, color: c, textTransform: "uppercase", whiteSpace: "nowrap", textShadow: "0 0 8px rgba(255,255,255,0.5), 0 0 22px rgba(190,215,255,0.25)", ...style }}>{txt.slice(0, n)}<span style={{ opacity: 0 }}>{txt.slice(n)}</span></div>;
};
// белая пилюля с тёмным текстом
export const Pill: React.FC<{ at: number; s?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, s = 20, children, style }) => {
  const f = useF();
  const p = kf(f, at, 12, back);
  return <div style={{ display: "inline-block", padding: `${s * 0.42}px ${s * 1.1}px`, borderRadius: s * 2, background: W, color: "#111", fontFamily: FONT, fontWeight: 800, fontSize: s, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 0 14px rgba(255,255,255,0.75), 0 0 40px rgba(190,215,255,0.35)", transform: `scale(${Math.max(0, p)})`, opacity: Math.min(1, p * 2), ...style }}>{children}</div>;
};
// крупная цифра / значение с подписью сверху
export const Val: React.FC<{ at: number; label?: string; value: string; s?: number; style?: React.CSSProperties }> = ({ at, label, value, s = 56, style }) => {
  const f = useF();
  const p = kf(f, at, 14);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 12}px)`, filter: p < 0.95 ? `blur(${(1 - p) * 6}px)` : undefined, ...style }}>
      {label ? <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: s * 0.3, letterSpacing: "0.3em", color: "rgba(235,235,235,0.7)", textTransform: "uppercase" }}>{label}</div> : null}
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: s, color: W, letterSpacing: "0.02em", textShadow: "0 0 12px rgba(255,255,255,0.75), 0 0 34px rgba(190,215,255,0.4), -1.5px 0 0 rgba(255,40,80,0.35), 1.5px 0 0 rgba(40,190,255,0.35)" }}>{value}</div>
    </div>
  );
};
// пунктирная земля
export const Ground: React.FC<{ w: number; at: number; style?: React.CSSProperties }> = ({ w, at, style }) => {
  const f = useF();
  const p = kf(f, at, 18);
  return <div style={{ width: w * p, height: 0, borderTop: "2px dashed rgba(230,230,230,0.55)", ...style }} />;
};
// абсолютное позиционирование внутри станции
export const Ab: React.FC<{ x: number; y: number; c?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: c ? "translate(-50%,-50%)" : undefined, ...style }}>{children}</div>
);
// появление с размытием (для групп)
export const Fade: React.FC<{ at: number; out?: number; d?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, out, d = 14, dy = 16, style, children }) => {
  const f = useF();
  const p = kf(f, at, d), q = out === undefined ? 0 : kf(f, out, 10);
  return <div style={{ opacity: p * (1 - q), transform: `translateY(${(1 - p) * dy}px)`, filter: p < 0.95 || q > 0.05 ? `blur(${(1 - p) * 8 + q * 8}px)` : undefined, ...style }}>{children}</div>;
};
// мягкое световое пятно (как в примерах — белая «дымка» за объектом)
export const Haze: React.FC<{ w: number; h: number; k?: number; style?: React.CSSProperties }> = ({ w, h, k = 1, style }) => (
  <div style={{ position: "absolute", width: w, height: h, borderRadius: "50%", background: `radial-gradient(ellipse at center, rgba(255,255,255,${0.12 * k}), rgba(255,255,255,0) 68%)`, pointerEvents: "none", ...style }} />
);
export { useAt };
