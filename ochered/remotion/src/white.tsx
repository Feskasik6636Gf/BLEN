// Белый стиль (чередуется с тёмным): светлый серо-белый фон с бумажным зерном, чёрный узкий гротеск
// с текстурой печати, предметы-вырезки на белом (через multiply), контурные слова-дубли по углам.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useAt } from "./ctx";
import { CL, kf } from "./fx";
import { inOut, soft } from "./theme";
import { wordsIn } from "./tl";

export const FW = { cond: '"Roboto Condensed", "Inter", sans-serif' };
export const INK = "#141416";

export const WhiteBg: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const lx = 50 + 10 * Math.sin(t * 0.08), ly = 42 + 6 * Math.cos(t * 0.06);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 65% at ${lx}% ${ly}%, #f7f7f5 0%, #ececea 45%, #d4d5d8 100%)` }}>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("tex/paper.png")})`, backgroundSize: "1920px 1080px", mixBlendMode: "overlay", opacity: 0.55 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 60%, rgba(60,62,70,0.22) 100%)" }} />
    </AbsoluteFill>
  );
};

// текст с текстурой печати: буквы залиты картинкой чернил (обрезка по буквам)
export const inkStyle = (red = false): React.CSSProperties => ({
  color: "transparent",
  backgroundImage: `url(${staticFile(red ? "tex/ink_red.png" : "tex/ink.png")})`,
  backgroundSize: "800px 300px",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  textShadow: "none",
  filter: "drop-shadow(-1.2px 0 0 rgba(255,40,80,0.28)) drop-shadow(1.2px 0 0 rgba(40,170,255,0.28))",
});

// Титр по словам в белом стиле. mode "rise" — слово выезжает снизу из маски; "gray" — все слова уже стоят
// серыми и темнеют, когда звучат (как в референсе). "!слово" — красным.
export const Ink: React.FC<{ text: string; v0: number; v1: number; s?: number; w?: number; mode?: "rise" | "gray"; align?: "left" | "center" | "right"; lh?: number; ls?: string; caps?: boolean; maxW?: number; out?: number; lead?: number; style?: React.CSSProperties; even?: boolean }> = ({ text, v0, v1, s = 90, w = 600, mode = "rise", align = "center", lh = 0.98, ls = "-0.01em", caps = true, maxW, out, lead = 2, style, even }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const ws = text.split(/\s+/).filter(Boolean);
  const sp = wordsIn(v0, v1);
  const times = ws.map((_, i) => (!even && sp.length === ws.length ? sp[i][0] : v0 + ((v1 - v0) * i) / Math.max(1, ws.length)));
  const q = out === undefined ? 0 : kf(f, out, 12, inOut);
  return (
    <div style={{ fontFamily: FW.cond, fontSize: s, fontWeight: w, lineHeight: lh, letterSpacing: ls, textAlign: align, textTransform: caps ? "uppercase" : undefined, maxWidth: maxW, opacity: 1 - q, filter: q > 0.02 ? `blur(${10 * q}px)` : undefined, ...style }}>
      {ws.map((raw, i) => {
        const red = raw.startsWith("!");
        const word = (red ? raw.slice(1) : raw).replace(/_/g, " ");
        const a = at(times[i]) - lead;
        const p = kf(f, a, mode === "rise" ? 14 : 10, soft);
        if (mode === "gray") {
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", whiteSpace: "pre" }}>
              <span style={{ color: "rgba(20,20,22,0.18)" }}>{word}{i < ws.length - 1 ? " " : ""}</span>
              <span style={{ position: "absolute", left: 0, top: 0, opacity: p, ...inkStyle(red) }}>{word}</span>
            </span>
          );
        }
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: s * 0.06, marginBottom: -s * 0.06 }}>
            <span style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 4}deg)`, opacity: Math.min(1, p * 4), ...inkStyle(red) }}>{word}{i < ws.length - 1 ? " " : ""}</span>
          </span>
        );
      })}
    </div>
  );
};

// контурное слово-дубль (без заливки, тонкая обводка), медленно плывёт
export const Ghost: React.FC<{ text: string; s?: number; dark?: boolean; at: number; dx?: number; style?: React.CSSProperties }> = ({ text, s = 160, dark = false, at, dx = 40, style }) => {
  const f = useCurrentFrame();
  const p = kf(f, at, 24, soft);
  const drift = ((f - at) / 30) * dx * 0.25;
  return (
    <div style={{ fontFamily: FW.cond, fontWeight: 700, fontSize: s, lineHeight: 1, letterSpacing: "-0.02em", whiteSpace: "nowrap", color: "transparent", WebkitTextStroke: `1.4px ${dark ? "rgba(170,200,255,0.45)" : "rgba(20,20,24,0.32)"}`, opacity: p, transform: `translateX(${dx * (1 - p) + drift}px)`, ...style }}>{text}</div>
  );
};

// предмет-вырезка на белом фоне (белое исчезает через multiply)
export const Cut: React.FC<{ src: string; w: number; h?: number; style?: React.CSSProperties }> = ({ src, w, h, style }) => (
  <Img src={staticFile(src.replace(/\.png$/, "_a.png"))} style={{ width: w, height: h ?? w, objectFit: "contain", display: "block", ...style }} />
);

// маркерная линия (рисуется слева направо), как от руки
export const Marker: React.FC<{ at: number; w: number; c?: string; h?: number; d?: number; style?: React.CSSProperties }> = ({ at, w, c = "#2f6bff", h = 14, d = 14, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + d], [0, 1], { ...CL, easing: inOut });
  if (p <= 0.01) return <div style={{ width: w, height: h * 2, ...style }} />;
  return (
    <svg width={w} height={h * 2} style={{ overflow: "visible", ...style }}>
      <path d={`M 4 ${h} C ${w * 0.3} ${h * 0.6}, ${w * 0.7} ${h * 1.35}, ${w - 4} ${h * 0.9}`} fill="none" stroke={c} strokeWidth={h} strokeLinecap="round" strokeDasharray={w * 1.1} strokeDashoffset={w * 1.1 * (1 - p)} opacity={0.85} />
    </svg>
  );
};
// обводка маркером от руки
export const HandRing: React.FC<{ at: number; w: number; h: number; c?: string; sw?: number; d?: number; style?: React.CSSProperties }> = ({ at, w, h, c = "#e5252f", sw = 7, d = 18, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + d], [0, 1], { ...CL, easing: inOut });
  const rx = w / 2 - sw, ry = h / 2 - sw;
  const L = Math.PI * (rx + ry) * 2.3;
  if (p <= 0.01) return null;
  return (
    <svg width={w} height={h} style={{ overflow: "visible", ...style }}>
      <path d={`M ${w * 0.62} ${sw + 4} C ${w * 1.02} ${h * 0.02}, ${w * 1.03} ${h * 0.95}, ${w * 0.5} ${h - sw} C ${-w * 0.02} ${h * 1.02}, ${-w * 0.03} ${h * 0.06}, ${w * 0.55} ${sw * 1.6} C ${w * 0.75} ${sw}, ${w * 0.85} ${h * 0.14}, ${w * 0.9} ${h * 0.2}`} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </svg>
  );
};
