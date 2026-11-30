// Title cards ("time + place" card over a live scene) and dashed circle markers with a leader line.
import React from "react";
import { loadFont as loadAmatic } from "@remotion/google-fonts/AmaticSC";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { ss, W, H } from "./util";

export const { fontFamily: AMATIC } = loadAmatic("normal", { weights: ["700"], subsets: ["cyrillic", "latin"] });
export const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["300", "500"], subsets: ["cyrillic", "latin"] });
export const CREAM = "#fff3dc";

/** Card: small caps line ("ЧЕРЕЗ 5 МИЛЛИОНОВ ЛЕТ · ДОЛИНА") + big hand-drawn word. Never overlap two cards: check t0..t0+dur+0.7 */
export const Card: React.FC<{ s: number; t0: number; small: string; big: string; dur?: number }> = ({ s, t0, small, big, dur = 3.6 }) => {
  const a = ss(t0, t0 + 0.8, s) * (1 - ss(t0 + dur, t0 + dur + 0.7, s)); if (a <= 0.001) return null;
  return (<div style={{ position: "absolute", left: 110, top: 90, color: CREAM, opacity: Math.min(1, a * 1.6), filter: "drop-shadow(0 0 22px rgba(4,10,30,0.95)) drop-shadow(0 3px 10px rgba(4,10,30,0.9))" }}>
    <div style={{ fontFamily: OSWALD, fontWeight: 300, fontSize: 30, letterSpacing: 9, opacity: 0.92, transform: `translateY(${(1 - a) * 14}px)` }}>{small}</div>
    {big && <div style={{ fontFamily: AMATIC, fontWeight: 700, fontSize: 176, lineHeight: "168px", letterSpacing: 6, clipPath: `inset(0 ${100 - a * 100}% 0 0)`, whiteSpace: "nowrap" }}>{big}</div>}
  </div>);
};

/** Marker: dashed circle around a projected 3D point + label. Keep labels >= 34 px, cream on dark drop shadow. */
export const Marker: React.FC<{ x: number; y: number; r: number; text: string; a: number; align?: "left" | "right" }> = ({ x, y, r, text, a, align = "right" }) => a <= 0.01 ? null : (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: a, filter: "drop-shadow(0 2px 8px rgba(0,0,10,0.85))" }}>
    <circle cx={x} cy={y} r={r * (1.25 - 0.25 * a)} fill="none" stroke={CREAM} strokeWidth={3} strokeDasharray="14 9" />
    <line x1={x + (align === "right" ? r * 0.75 : -r * 0.75)} y1={y - r * 0.75} x2={x + (align === "right" ? r + 60 : -r - 60)} y2={y - r - 60} stroke={CREAM} strokeWidth={2.5} />
    <text x={x + (align === "right" ? r + 70 : -r - 70)} y={y - r - 66} fill={CREAM} fontFamily={OSWALD} fontWeight={300} fontSize={34} letterSpacing={6} textAnchor={align === "right" ? "start" : "end"}>{text}</text>
  </svg>
);
