// Общий набор для остального ролика: маршрут камеры по «остановкам» (tour), стили текста, окна, телефон,
// клипы, чат Claude, подсветки. Всё стоит на движке space.tsx.
import React from "react";
import { Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CL, kf, lerp } from "./fx";
import { CamS, Mv } from "./space";
import { C, F, cardShadow, glowCA, inOut, soft } from "./theme";
import { FW, inkStyle } from "./white";

// ---------- маршрут камеры ----------
// остановка: v — секунда голоса, когда камера оказывается на месте; m: "cut" — кат на пике (по умолчанию),
// "glide" — плавный переезд (соседние объекты); d — на сколько доплыть по z, пока стоим; r — длина разгона в кадрах
export type Stop = { v: number; x: number; y: number; z?: number; m?: "cut" | "glide"; d?: number; r?: number; rot?: Partial<CamS> };
export const tour = (A: (v: number) => number, stops: Stop[], end?: { v: number; dx?: number; dy?: number }): Mv[] => {
  const mv: Mv[] = [];
  for (let i = 0; i < stops.length; i++) {
    const s = stops[i], z = s.z ?? 0, at = A(s.v), next = stops[i + 1];
    const nextRamp = next ? A(next.v) - (next.m === "glide" ? 0 : next.r ?? 30) : end ? A(end.v) - 24 : at + 9000;
    const drift = (t0: number) => { if (nextRamp - t0 > 4) mv.push({ at: t0, d: nextRamp - t0, to: { z: z + (s.d ?? 50) }, e: "lin" }); };
    if (i === 0) {
      const d0 = Math.max(10, Math.min(60, nextRamp));
      mv.push({ at: 0, d: d0, to: { x: s.x, y: s.y, z }, e: "expOut" });
      drift(d0);
      continue;
    }
    const p = stops[i - 1];
    if (s.m === "glide") {
      const d = s.r ?? 40;
      mv.push({ at, d, to: { x: s.x, y: s.y, z, ...s.rot }, e: "calm" });
      drift(at + d);
      continue;
    }
    const r = s.r ?? 30;
    const dx = s.x - p.x, dy = s.y - p.y, L = Math.hypot(dx, dy) || 1, k = Math.min(0.2, 240 / L);
    mv.push({ at: at - r, d: r, to: { x: p.x + dx * k, y: p.y + dy * k, z: (p.z ?? 0) + (p.d ?? 50) + 40 }, e: "expIn" });
    mv.push({ at, d: 0, to: { x: s.x - (dx / L) * 170, y: s.y - (dy / L) * 170, z: z + 190, ...s.rot }, e: "cut" });
    const tail = Math.max(12, Math.min(46, nextRamp - at));
    mv.push({ at, d: tail, to: { x: s.x, y: s.y, z }, e: "expOut" });
    drift(at + tail);
  }
  if (end) {
    const l = stops[stops.length - 1];
    mv.push({ at: A(end.v) - 24, d: 24, to: { x: l.x + (end.dx ?? 380), y: l.y + (end.dy ?? 0), z: (l.z ?? 0) + (l.d ?? 50) + 60 }, e: "expIn" });
  }
  return mv;
};
export const startOf = (stops: Stop[], dx = -380, dy = 0): Partial<CamS> => ({ x: stops[0].x + dx, y: stops[0].y + dy, z: (stops[0].z ?? 0) + 190 });

// ---------- стили текста ----------
export const tI = (s: number, c: string = C.white): React.CSSProperties => ({ fontFamily: F.serif, fontStyle: "italic", fontWeight: 400, fontSize: s, color: c, letterSpacing: "-0.01em", textShadow: glowCA(s / 120), whiteSpace: "nowrap", lineHeight: 1.05 });
export const tB = (s: number, c: string = C.white, rgb = "160,195,255"): React.CSSProperties => ({ fontFamily: F.inter, fontWeight: 800, fontSize: s, color: c, letterSpacing: "-0.04em", textShadow: glowCA(s / 120, rgb), whiteSpace: "nowrap", lineHeight: 1.02 });
export const wC = (s: number, red = false): React.CSSProperties => ({ fontFamily: FW.cond, fontWeight: 700, fontSize: s, letterSpacing: "-0.02em", lineHeight: 1, whiteSpace: "nowrap", textTransform: "uppercase", ...inkStyle(red) });
export const wG = (s: number, c = "#55585f"): React.CSSProperties => ({ fontFamily: FW.cond, fontWeight: 600, fontSize: s, color: c, textTransform: "uppercase", letterSpacing: "0.02em", whiteSpace: "nowrap", lineHeight: 1.05 });

// появление: из размытия снизу
export const In: React.FC<{ at: number; d?: number; dy?: number; sc?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, d = 16, dy = 34, sc = 0.96, style, children }) => {
  const f = useCurrentFrame();
  const p = kf(f, at, d, soft);
  if (f < at - 1) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  return <div style={{ ...style, opacity: Math.min(1, p * 1.5), transform: `translateY(${dy * (1 - p)}px) scale(${lerp(sc, 1, p)})`, filter: p < 0.95 ? `blur(${(1 - p) * 12}px)` : undefined }}>{children}</div>;
};
// ряд: слова/блоки в строку по центру
export const Row: React.FC<{ gap?: number; align?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ gap = 20, align = "baseline", style, children }) => <div style={{ display: "flex", gap, alignItems: align, justifyContent: "center", ...style }}>{children}</div>;
export const Col: React.FC<{ gap?: number; align?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ gap = 12, align = "center", style, children }) => <div style={{ display: "flex", flexDirection: "column", gap, alignItems: align, ...style }}>{children}</div>;

// ---------- картинки и клипы ----------
export const Me: React.FC<{ k: "wave" | "tired" | "shock" | "sofa" | "wink"; w: number; style?: React.CSSProperties }> = ({ k, w, style }) => <Img src={staticFile(`img/me/${k}.png`)} style={{ width: w, height: w, objectFit: "contain", display: "block", ...style }} />;
export const Logo: React.FC<{ n: string; s: number; style?: React.CSSProperties }> = ({ n, s, style }) => <Img src={staticFile("logo/" + n)} style={{ width: s, height: s, objectFit: "contain", ...style }} />;
// клип, который стартует в кадре at (кадр пространства)
export const Clip: React.FC<{ at: number; src: string; w: number; h: number; r?: number; from?: number; rate?: number; style?: React.CSSProperties }> = ({ at, src, w, h, r = 18, from = 0, rate = 1, style }) => {
  const f = useCurrentFrame();
  if (f < at) return <div style={{ width: w, height: h, borderRadius: r, background: "#0b0d16", ...style }} />;
  return (
    <Sequence from={at} layout="none">
      <OffthreadVideo src={staticFile(src)} muted startFrom={from} playbackRate={rate} style={{ width: w, height: h, objectFit: "cover", borderRadius: r, display: "block", ...style }} />
    </Sequence>
  );
};
// белая «бумажная» карточка
export const Paper: React.FC<{ w: number; h?: number; pad?: number; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ w, h, pad = 36, rot = 0, style, children }) => (
  <div style={{ width: w, height: h, padding: pad, boxSizing: "border-box", borderRadius: 16, background: "#fbfbfa", boxShadow: "0 40px 80px rgba(30,30,40,0.22), 0 8px 20px rgba(30,30,40,0.12)", transform: rot ? `rotate(${rot}deg)` : undefined, ...style }}>{children}</div>
);
// окно браузера (тёмное)
export const Browser: React.FC<{ w: number; h: number; url: string; children: React.ReactNode; light?: boolean }> = ({ w, h, url, children, light }) => (
  <div style={{ width: w, height: h, borderRadius: 20, overflow: "hidden", background: light ? "#f3f4f6" : "#111318", boxShadow: `${cardShadow}, 0 0 0 1px rgba(255,255,255,0.1), 0 0 90px rgba(90,140,255,0.16)` }}>
    <div style={{ height: 50, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", background: light ? "#e6e8ec" : "#1d2028" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />)}
      <div style={{ marginLeft: 16, flex: 1, maxWidth: 620, height: 30, borderRadius: 99, background: light ? "#fff" : "#2a2e38", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: F.inter, fontSize: 17, color: light ? "#444" : "#b9c0cf" }}>{url}</div>
    </div>
    <div style={{ position: "relative", width: w, height: h - 50, overflow: "hidden" }}>{children}</div>
  </div>
);
// снимок страницы внутри окна: ширина w, сдвиг по вертикали sy (в пикселях снимка, масштабируется)
export const Shot: React.FC<{ src: string; w: number; sy?: number }> = ({ src, w, sy = 0 }) => <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: -sy, width: w, display: "block" }} />;
// светящаяся рамка-подсветка, рисуется по контуру
export const Box: React.FC<{ at: number; x: number; y: number; w: number; h: number; c?: string; r?: number; out?: number }> = ({ at, x, y, w, h, c = "#7db8ff", r = 14, out }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 14], [0, 1], { ...CL, easing: inOut });
  const q = out === undefined ? 0 : kf(f, out, 8);
  if (f < at || q >= 1) return null;
  const L = 2 * (w + h);
  return (
    <svg width={w + 40} height={h + 40} style={{ position: "absolute", left: x - 20, top: y - 20, overflow: "visible", opacity: 1 - q, filter: `drop-shadow(0 0 8px ${c}) drop-shadow(0 0 26px ${c})` }}>
      <rect x={20} y={20} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={4} strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </svg>
  );
};
// телефон с вертикальным содержимым
export const Phone: React.FC<{ w: number; children: React.ReactNode; glow?: string }> = ({ w, children, glow = "90,140,255" }) => (
  <div style={{ width: w, padding: w * 0.028, borderRadius: w * 0.11, background: "linear-gradient(160deg,#2a3150,#0b0e1a)", boxShadow: `0 60px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.14), 0 0 70px rgba(${glow},0.3)`, boxSizing: "border-box" }}>{children}</div>
);

// ---------- чат Claude ----------
export type Msg = { who: "me" | "ai"; t: React.ReactNode; at: number };
export const Chat: React.FC<{ w: number; h: number; title?: string; msgs: Msg[]; light?: boolean; fs?: number }> = ({ w, h, title = "Claude", msgs, light, fs = 30 }) => {
  const f = useCurrentFrame();
  const bg = light ? "#f7f5f0" : "#1f1e1c", fg = light ? "#1d1c1a" : "#ece9e2", bub = light ? "#e9e5db" : "#2d2c29";
  return (
    <div style={{ width: w, height: h, borderRadius: 24, background: bg, boxShadow: light ? "0 40px 80px rgba(30,30,40,0.22), 0 0 0 1px rgba(0,0,0,0.06)" : `${cardShadow}, 0 0 0 1px rgba(255,255,255,0.08)`, overflow: "hidden", fontFamily: F.inter, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 28px", borderBottom: `1px solid ${light ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.07)"}` }}>
        <Logo n="claude_o.svg" s={34} /><div style={{ fontSize: 26, fontWeight: 600, color: fg }}>{title}</div>
      </div>
      <div style={{ flex: 1, padding: "22px 28px", display: "flex", flexDirection: "column", gap: 16, justifyContent: "flex-end" }}>
        {msgs.map((m, i) => {
          const p = kf(f, m.at, 12, soft);
          if (f < m.at) return null;
          return (
            <div key={i} style={{ alignSelf: m.who === "me" ? "flex-end" : "flex-start", maxWidth: "86%", opacity: p, transform: `translateY(${20 * (1 - p)}px)`, background: m.who === "me" ? bub : "transparent", color: fg, borderRadius: 18, padding: m.who === "me" ? "14px 20px" : "4px 0", fontSize: fs, lineHeight: 1.36 }}>{m.t}</div>
          );
        })}
      </div>
    </div>
  );
};
// выделение маркером внутри текста чата
export const Mk: React.FC<{ at: number; c?: string; children: React.ReactNode }> = ({ at, c = "rgba(224,122,85,0.55)", children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 14], [0, 100], { ...CL, easing: inOut });
  return <span style={{ backgroundImage: `linear-gradient(90deg, ${c} ${p}%, transparent ${p}%)`, borderRadius: 4, padding: "0 2px" }}>{children}</span>;
};
// печатающийся текст
export const typed = (s: string, f: number, at: number, cps = 1.4) => s.slice(0, Math.max(0, Math.floor((f - at) * cps)));
