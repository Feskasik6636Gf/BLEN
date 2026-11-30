// Extra overlays: corner stat counter, centered pop-up words, microscope ring, "?" hook badge, vertical bars.
import React from "react";
import { ss, W, H } from "./util";
import { OSWALD, AMATIC, CREAM } from "./Overlays";

const SH = "drop-shadow(0 0 18px rgba(2,6,20,0.95)) drop-shadow(0 3px 8px rgba(2,6,20,0.9))";

/** bottom-right counter: label + big value */
export const Stat: React.FC<{ s: number; t0: number; dur: number; label: string; value: string; color?: string }> = ({ s, t0, dur, label, value, color = CREAM }) => {
  const a = ss(t0, t0 + 0.6, s) * (1 - ss(t0 + dur, t0 + dur + 0.5, s)); if (a < 0.01) return null;
  return (<div style={{ position: "absolute", right: 90, bottom: 80, textAlign: "right", color, opacity: a, transform: `translateY(${(1 - a) * 20}px)`, filter: SH }}>
    <div style={{ fontFamily: OSWALD, fontWeight: 300, fontSize: 30, letterSpacing: 8 }}>{label}</div>
    <div style={{ fontFamily: AMATIC, fontWeight: 700, fontSize: 150, lineHeight: "140px", letterSpacing: 4 }}>{value}</div>
  </div>);
};

/** centered pop word that scales in */
export const Pop: React.FC<{ s: number; t0: number; dur: number; text: string; sub?: string; y?: number; size?: number; color?: string; x?: number }> = ({ s, t0, dur, text, sub, y = 50, size = 190, color = CREAM, x = 50 }) => {
  const a = ss(t0, t0 + 0.35, s) * (1 - ss(t0 + dur, t0 + dur + 0.4, s)); if (a < 0.01) return null;
  const sc = 0.82 + 0.18 * ss(t0, t0 + 0.5, s);
  return (<div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) scale(${sc})`, textAlign: "center", color, opacity: a, filter: SH, whiteSpace: "nowrap" }}>
    <div style={{ fontFamily: AMATIC, fontWeight: 700, fontSize: size, lineHeight: `${size * 0.95}px`, letterSpacing: 6 }}>{text}</div>
    {sub && <div style={{ fontFamily: OSWALD, fontWeight: 300, fontSize: 34, letterSpacing: 8, marginTop: 6 }}>{sub}</div>}
  </div>);
};

/** microscope eyepiece ring */
export const Scope: React.FC<{ a?: number }> = ({ a = 1 }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: a }}>
    <defs><radialGradient id="sc" cx="50%" cy="50%" r="50%"><stop offset="86%" stopColor="#000" stopOpacity="0" /><stop offset="97%" stopColor="#000" stopOpacity="1" /></radialGradient>
      <mask id="m"><rect width={W} height={H} fill="#fff" /><circle cx={W / 2} cy={H / 2} r={470} fill="#000" /></mask></defs>
    <rect width={W} height={H} fill="#000" mask="url(#m)" />
    <circle cx={W / 2} cy={H / 2} r={470} fill="none" stroke="#2a3342" strokeWidth={10} />
    <line x1={W / 2 - 470} y1={H / 2} x2={W / 2 + 470} y2={H / 2} stroke="rgba(255,243,220,0.18)" strokeWidth={1.5} />
    <line x1={W / 2} y1={H / 2 - 470} x2={W / 2} y2={H / 2 + 470} stroke="rgba(255,243,220,0.18)" strokeWidth={1.5} />
    {Array.from({ length: 21 }, (_, i) => <line key={i} x1={W / 2 - 200 + i * 20} y1={H / 2 + 440} x2={W / 2 - 200 + i * 20} y2={H / 2 + (i % 5 === 0 ? 410 : 424)} stroke={CREAM} strokeOpacity={0.5} strokeWidth={2} />)}
  </svg>
);

/** "?" hook badge, top-right, ticking */
export const Hook: React.FC<{ s: number; on: boolean }> = ({ s, on }) => {
  if (!on) return null; const p = 1 + 0.08 * Math.abs(Math.sin(s * 3.1));
  return (<div style={{ position: "absolute", right: 80, top: 56, width: 92, height: 92, borderRadius: 46, border: `3px solid ${CREAM}`, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: AMATIC, fontWeight: 700, fontSize: 86, transform: `scale(${p})`, filter: SH, background: "rgba(255,60,70,0.22)" }}>?</div>);
};

/** horizontal comparison bar (for "30 vs 3 years" etc.) */
export const Bars: React.FC<{ s: number; t0: number; dur: number; rows: { label: string; v: number; max: number; color: string; text: string }[]; x?: number; y?: number }> = ({ s, t0, dur, rows, x = 110, y = 700 }) => {
  const a = ss(t0, t0 + 0.5, s) * (1 - ss(t0 + dur, t0 + dur + 0.5, s)); if (a < 0.01) return null;
  return (<div style={{ position: "absolute", left: x, top: y, width: 900, opacity: a, filter: SH }}>
    {rows.map((r, i) => { const g = ss(t0 + 0.2 + i * 0.35, t0 + 1.4 + i * 0.35, s); return (
      <div key={i} style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: OSWALD, fontWeight: 300, color: CREAM, fontSize: 28, letterSpacing: 6 }}>{r.label}</div>
        <div style={{ height: 34, width: 860 * (r.v / r.max) * g, background: r.color, borderRadius: 6, position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: -2, fontFamily: AMATIC, fontSize: 40, fontWeight: 700, color: "#0b1020" }}>{g > 0.5 ? r.text : ""}</span>
        </div></div>); })}
  </div>);
};
