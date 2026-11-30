// Кирпичики для новых титров: маркерная плашка с рваными краями, буквы из глубины, смешение шрифтов
// (курсив с засечками + жирный гротеск + слово на маркере), карточка ролика YouTube.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { useAt } from "./ctx";
import { CL, Pic, kf, lerp } from "./fx";
import { C, F, back, glowCA, inOut, soft } from "./theme";
import { interpolate } from "remotion";

// маркерная плашка: прямоугольник с неровными краями, проявляется слева направо
export const Hl: React.FC<{ at: number; w: number; h: number; c?: string; seed?: string; d?: number; style?: React.CSSProperties }> = ({ at, w, h, c = C.blue2, seed = "hl", d = 12, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + d], [0, 1], { ...CL, easing: inOut });
  const N = 18;
  const top = Array.from({ length: N + 1 }, (_, i) => [(i / N) * w, (random(seed + "t" + i) - 0.5) * h * 0.12 + h * 0.02]);
  const bot = Array.from({ length: N + 1 }, (_, i) => [w - (i / N) * w, h - (random(seed + "b" + i) - 0.5) * h * 0.14 - h * 0.02]);
  const lx = (random(seed + "l") - 0.5) * 8, rx = (random(seed + "r") - 0.5) * 10;
  const pts = [...top.map(([x, y]) => [x + (x === 0 ? lx : 0), y]), [w + rx, h * 0.5], ...bot.map(([x, y]) => [x + (x === 0 ? lx : 0), y])];
  return (
    <svg width={w} height={h} style={{ overflow: "visible", ...style }}>
      <defs><clipPath id={`c${seed}`}><rect x={-20} y={-20} width={(w + 40) * p} height={h + 40} /></clipPath></defs>
      <polygon points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill={c} clipPath={`url(#c${seed})`} />
    </svg>
  );
};

// слово на маркерной плашке
export const HlWord: React.FC<{ at: number; text: string; s: number; c?: string; tc?: string; f?: string; w?: number; seed?: string; ls?: string }> = ({ at, text, s, c = C.blue2, tc = "#fff", f = F.inter, w = 800, seed, ls = "-0.04em" }) => {
  const fr = useCurrentFrame();
  const ref = React.useRef<HTMLSpanElement>(null);
  const width = text.length * s * 0.6 + s * 0.4;
  const p = kf(fr, at + 6, 12);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: `0 ${s * 0.18}px` }}>
      <span style={{ position: "absolute", left: 0, top: s * 0.1, zIndex: 0 }}><Hl at={at} w={width} h={s * 0.98} c={c} seed={seed ?? text} /></span>
      <span ref={ref} style={{ position: "relative", zIndex: 1, fontFamily: f, fontWeight: w, fontSize: s, letterSpacing: ls, color: tc, opacity: lerp(0.4, 1, p), whiteSpace: "nowrap" }}>{text}</span>
    </span>
  );
};

// буквы вылетают из глубины по очереди и встают на место (с размытием и свечением)
export const Letters: React.FC<{ text: string; at: number; s: number; f?: string; w?: number; c?: string; rgb?: string; step?: number; ls?: string; italic?: boolean; glowK?: number; depth?: number; sweepAt?: number; style?: React.CSSProperties }> = ({ text, at, s, f = F.inter, w = 800, c = C.white, rgb = "160,195,255", step = 1.6, ls = "-0.04em", italic, glowK = 1, depth = 520, sweepAt, style }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ fontFamily: f, fontWeight: w, fontSize: s, letterSpacing: ls, color: c, whiteSpace: "nowrap", fontStyle: italic ? "italic" : undefined, lineHeight: 1.02, transformStyle: "preserve-3d", ...style }}>
      {[...text].map((ch, i) => {
        const a = at + i * step;
        const p = kf(fr, a, 18, soft);
        const r = random(text + i);
        const hl = sweepAt === undefined ? 0 : Math.exp(-Math.pow((fr - sweepAt - i * 1.1) / 3.2, 2));
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: Math.min(1, p * 1.6), transform: `translate3d(0, ${(1 - p) * s * 0.25}px, ${-(1 - p) * depth}px) rotateX(${(1 - p) * (40 + r * 30)}deg)`, filter: p < 0.95 ? `blur(${(1 - p) * 12}px)` : hl > 0.05 ? `brightness(${1 + 0.6 * hl})` : undefined, textShadow: glowCA(glowK * (s / 120) * (1 + 1.2 * hl), rgb) }}>{ch}</span>
        );
      })}
    </div>
  );
};

// карточка ролика как на главной YouTube: превью, аватар и серые полоски вместо текста
export const YTCard: React.FC<{ id: string; w?: number; title?: string; dark?: boolean }> = ({ id, w = 520, title, dark }) => {
  const h = (w * 9) / 16;
  return (
    <div style={{ width: w, padding: w * 0.025, borderRadius: w * 0.04, background: dark ? "#111216" : "#fff", boxShadow: "0 30px 70px rgba(20,25,40,0.28), 0 6px 18px rgba(20,25,40,0.14)" }}>
      <Pic src={`img/thumbs/${id}.jpg`} w={w * 0.95} h={h * 0.95} r={w * 0.025} />
      <div style={{ display: "flex", gap: w * 0.03, marginTop: w * 0.035 }}>
        <div style={{ width: w * 0.075, height: w * 0.075, borderRadius: 99, background: dark ? "#2a2c33" : "#e3e4e8", flex: "none" }} />
        <div style={{ flex: 1 }}>
          {title ? <div style={{ fontFamily: F.inter, fontWeight: 600, fontSize: w * 0.042, lineHeight: 1.25, color: dark ? "#eee" : "#111", height: w * 0.105, overflow: "hidden" }}>{title}</div> : <>
            <div style={{ height: w * 0.03, width: "88%", borderRadius: 99, background: dark ? "#2a2c33" : "#e3e4e8" }} />
            <div style={{ height: w * 0.03, width: "60%", borderRadius: 99, background: dark ? "#2a2c33" : "#e3e4e8", marginTop: w * 0.02 }} />
          </>}
          <div style={{ height: w * 0.024, width: "40%", borderRadius: 99, background: dark ? "#22242a" : "#eeeff2", marginTop: w * 0.025 }} />
        </div>
      </div>
    </div>
  );
};

// свечение-ореол за объектом (deep glow)
export const Halo: React.FC<{ w: number; h: number; rgb?: string; k?: number; style?: React.CSSProperties }> = ({ w, h, rgb = "90,140,255", k = 1, style }) => (
  <div style={{ position: "absolute", left: "50%", top: "50%", width: w, height: h, transform: "translate(-50%,-50%)", borderRadius: "50%", background: `radial-gradient(ellipse at center, rgba(${rgb},${0.5 * k}), rgba(${rgb},0) 70%)`, filter: "blur(30px)", pointerEvents: "none", ...style }} />
);
export { back };
