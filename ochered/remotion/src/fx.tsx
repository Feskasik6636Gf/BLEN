// Кирпичики освежённого стиля: всплытия, титры по словам со свечением и аберрацией, световой блик,
// стеклянные карточки, капсулы, счётчики, подчёркивания и обводки, курсор.
import React from "react";
import { Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useAt } from "./ctx";
import { C, F, back, cardShadow, glow, glowCA, inOut, soft } from "./theme";
import { wordsIn } from "./tl";

export const CL = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
export const useF = useCurrentFrame;
export const kf = (f: number, at: number, d = 14, e: (x: number) => number = soft) => interpolate(f, [at, at + d], [0, 1], { ...CL, easing: e });
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; center?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, center, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...(center ? { display: "flex", alignItems: "center", justifyContent: "center" } : {}), ...style }}>{children}</div>
);
// по центру точки (x, y)
export const At: React.FC<{ x: number; y: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", ...style }}>{children}</div>
);

// всплытие из размытия (плавно), out — кадр ухода
export const Pop: React.FC<{ at: number; out?: number; dy?: number; dx?: number; blur?: number; d?: number; sc?: number; e?: (x: number) => number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, out, dy = 30, dx = 0, blur = 14, d = 18, sc = 0.96, e = soft, style, children }) => {
  const f = useF();
  const p = kf(f, at, d, e);
  const q = out === undefined ? 0 : kf(f, out, 12, inOut);
  const o = p * (1 - q);
  if (f < at - 1 || o <= 0.001) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  const b = blur * (1 - p) + 12 * q;
  return <div style={{ ...style, opacity: o, transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p) - 18 * q}px) scale(${lerp(sc, 1, p)})`, filter: b > 0.3 ? `blur(${b}px)` : undefined }}>{children}</div>;
};
// удар: влетает крупнее и встаёт на место
export const Slam: React.FC<{ at: number; out?: number; from?: number; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, out, from = 1.8, rot = 0, style, children }) => {
  const f = useF();
  const p = kf(f, at, 9, back);
  const q = out === undefined ? 0 : kf(f, out, 10, inOut);
  if (f < at) return null;
  return <div style={{ ...style, opacity: Math.min(1, p * 2.5) * (1 - q), transform: `rotate(${rot}deg) scale(${lerp(from, 1, p)})`, filter: p < 0.5 ? `blur(${(1 - p * 2) * 8}px)` : undefined }}>{children}</div>;
};

// ---------- текст ----------
// Титр по словам под голос: слова поднимаются из размытия; «!слово» — голубым, «^слово» — голубым с подчёркиванием-светом.
export const Say: React.FC<{
  text: string; v0: number; v1: number; s?: number; w?: number; c?: string; f?: string; hc?: string; lh?: number; ls?: string; caps?: boolean; align?: "left" | "center" | "right";
  maxW?: number; out?: number; lead?: number; g?: number; style?: React.CSSProperties; even?: boolean;
}> = ({ text, v0, v1, s = 64, w = 500, c = C.white, f = F.sf, hc = C.blue, lh = 1.12, ls = "-0.02em", caps, align = "center", maxW, out, lead = 2, g = 1, style, even }) => {
  const fr = useF();
  const at = useAt();
  const ws = text.split(/\s+/).filter(Boolean);
  const sp = wordsIn(v0, v1);
  const times = ws.map((_, i) => (!even && sp.length === ws.length ? sp[i][0] : v0 + ((v1 - v0) * i) / Math.max(1, ws.length)));
  const q = out === undefined ? 0 : kf(fr, out, 12, inOut);
  return (
    <div style={{ fontFamily: f, fontSize: s, fontWeight: w, color: c, lineHeight: lh, letterSpacing: ls, textAlign: align, textTransform: caps ? "uppercase" : undefined, maxWidth: maxW, opacity: 1 - q, transform: q ? `translateY(${-16 * q}px) scale(${1 - 0.03 * q})` : undefined, filter: q > 0.02 ? `blur(${12 * q}px)` : undefined, ...style }}>
      {ws.map((raw, i) => {
        const mk = raw.startsWith("^"), mark = mk || raw.startsWith("!");
        const word = (mark ? raw.slice(1) : raw).replace(/_/g, " ");
        const a = at(times[i]) - lead;
        const p = kf(fr, a, 16);
        const m = kf(fr, a + 8, 16, inOut);
        const col = mark ? hc : c;
        const rgb = mark ? "125,184,255" : "170,200,255";
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * s * 0.45}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 14}px)` : undefined, color: col, textShadow: glowCA(g * (s / 90), rgb) }}>
            {word}{i < ws.length - 1 ? " " : ""}
            {mk ? <span style={{ position: "absolute", left: 0, right: s * 0.25, bottom: -s * 0.06, height: Math.max(3, s * 0.05), borderRadius: s, background: hc, boxShadow: glow(0.8, "125,184,255"), transformOrigin: "0 50%", transform: `scaleX(${m})` }} /> : null}
          </span>
        );
      })}
    </div>
  );
};

// крупный светящийся текст целиком (цифры, вопросы)
export const Big: React.FC<{ s?: number; w?: number; c?: string; f?: string; g?: number; rgb?: string; ls?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ s = 160, w = 700, c = C.white, f = F.inter, g = 1, rgb = "160,195,255", ls = "-0.04em", style, children }) => (
  <div style={{ fontFamily: f, fontSize: s, fontWeight: w, color: c, letterSpacing: ls, lineHeight: 1, textShadow: glowCA(g * (s / 110), rgb), whiteSpace: "nowrap", ...style }}>{children}</div>
);

// световой блик, пробегающий по содержимому (light sweep): at — кадр старта, d — длительность прохода
export const Sweep: React.FC<{ at: number; d?: number; angle?: number; width?: number; strength?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, d = 26, angle = 20, width = 22, strength = 0.85, children, style }) => {
  const f = useF();
  const p = interpolate(f, [at, at + d], [-30, 130], { ...CL, easing: inOut });
  const on = f >= at && f <= at + d;
  return (
    <div style={{ position: "relative", ...style }}>
      {children}
      {on ? (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "overlay", WebkitMaskImage: "linear-gradient(#000,#000)", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: "-20%", background: `linear-gradient(${90 + angle}deg, transparent ${p - width}%, rgba(255,255,255,${strength}) ${p}%, transparent ${p + width}%)` }} />
        </div>
      ) : null}
    </div>
  );
};
// блик по тексту: копия текста с градиентной заливкой поверх (обрезка по буквам)
export const SweepText: React.FC<{ at: number; d?: number; style: React.CSSProperties; children: string }> = ({ at, d = 30, style, children }) => {
  const f = useF();
  const p = interpolate(f, [at, at + d], [-40, 140], { ...CL, easing: inOut });
  const on = f >= at - 1 && f <= at + d + 1;
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={style}>{children}</span>
      {on ? (
        <span style={{ ...style, position: "absolute", left: 0, top: 0, textShadow: "none", color: "transparent", backgroundImage: `linear-gradient(105deg, transparent ${p - 18}%, rgba(255,255,255,0.95) ${p}%, transparent ${p + 18}%)`, WebkitBackgroundClip: "text", backgroundClip: "text" }}>{children}</span>
      ) : null}
    </span>
  );
};

// стеклянная карточка с подсветкой снизу
export const Glass: React.FC<{ w: number; h: number; r?: number; under?: string; style?: React.CSSProperties; children?: React.ReactNode; pad?: number }> = ({ w, h, r = 28, under = "90,140,255", style, children, pad = 0 }) => (
  <div style={{ position: "relative", width: w, height: h, ...style }}>
    <div style={{ position: "absolute", left: "12%", right: "12%", bottom: -26, height: 60, borderRadius: 60, background: `rgba(${under},0.55)`, filter: "blur(34px)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: r, background: "linear-gradient(160deg, rgba(36,46,76,0.9), rgba(12,16,30,0.92))", border: `1px solid ${C.glassLine}`, boxShadow: `${cardShadow}, inset 0 1px 0 rgba(255,255,255,0.12)`, overflow: "hidden", padding: pad, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 30% 0%, rgba(255,255,255,0.08), transparent 60%)", pointerEvents: "none" }} />
      {children}
    </div>
  </div>
);

// капсула-плашка с подсвеченной рамкой
export const Pill: React.FC<{ s?: number; c?: string; rgb?: string; dot?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ s = 44, c = C.white, rgb = "125,184,255", dot, style, children }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.4, padding: `${s * 0.42}px ${s * 0.85}px`, borderRadius: 999, background: "linear-gradient(180deg, rgba(40,50,80,0.75), rgba(14,18,34,0.85))", border: `1.5px solid rgba(${rgb},0.55)`, boxShadow: `0 0 24px rgba(${rgb},0.35), inset 0 0 18px rgba(${rgb},0.12), ${cardShadow}`, fontFamily: F.sf, fontSize: s, color: c, letterSpacing: "-0.01em", whiteSpace: "nowrap", textShadow: glowCA(s / 120, rgb), ...style }}>
    {dot ? <span style={{ width: s * 0.36, height: s * 0.36, borderRadius: 99, background: dot, boxShadow: `0 0 14px ${dot}` }} /> : null}
    {children}
  </div>
);

// число, которое раскручивается от a до b за кадры [f0, f1]
export const useCount = (a: number, b: number, f0: number, f1: number, e: (x: number) => number = inOut) => {
  const f = useF();
  return lerp(a, b, interpolate(f, [f0, f1], [0, 1], { ...CL, easing: e }));
};
export const fmt = (n: number, sep = " ") => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep);

// подчёркивание, которое рисуется слева направо
export const Under: React.FC<{ at: number; w: number; c?: string; h?: number; style?: React.CSSProperties }> = ({ at, w, c = C.blue, h = 5, style }) => {
  const f = useF();
  const p = kf(f, at, 16, inOut);
  return <div style={{ width: w, height: h, borderRadius: h, background: c, boxShadow: `0 0 16px ${c}, 0 0 40px ${c}`, transformOrigin: "0 50%", transform: `scaleX(${p})`, ...style }} />;
};
// обводка от руки (эллипс рисуется по ходу)
export const Ring: React.FC<{ at: number; w: number; h: number; c?: string; sw?: number; style?: React.CSSProperties }> = ({ at, w, h, c = C.blue, sw = 5, style }) => {
  const f = useF();
  const p = kf(f, at, 20, inOut);
  const rx = w / 2 - sw, ry = h / 2 - sw;
  const L = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))) * 1.08;
  return (
    <svg width={w} height={h} style={{ overflow: "visible", filter: `drop-shadow(0 0 8px ${c}) drop-shadow(0 0 22px ${c})`, ...style }}>
      <path d={`M ${w / 2 + rx * 0.95} ${h / 2 - ry * 0.35} A ${rx} ${ry} 0 1 0 ${w / 2 + rx * 0.7} ${h / 2 - ry * 0.75}`} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </svg>
  );
};
// зачёркивание (линия по диагонали)
export const Strike: React.FC<{ at: number; w: number; h: number; c?: string; sw?: number }> = ({ at, w, h, c = C.red, sw = 10 }) => {
  const f = useF();
  const p = kf(f, at, 10, inOut);
  const L = Math.hypot(w, h);
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 10px ${c}) drop-shadow(0 0 26px ${c})` }}>
      <line x1={0} y1={h * 0.8} x2={w} y2={h * 0.2} stroke={c} strokeWidth={sw} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </svg>
  );
};

// курсор: путь [кадр, x, y, нажатие?]
export type CP = [number, number, number, boolean?];
export const Cursor: React.FC<{ path: CP[]; s?: number }> = ({ path, s = 1.2 }) => {
  const f = useF();
  let x = path[0][1], y = path[0][2], press = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const [fa, xa, ya] = path[i], [fb, xb, yb] = path[i + 1];
    if (f >= fa && f <= fb) { const p = soft((f - fa) / Math.max(1, fb - fa)); x = lerp(xa, xb, p); y = lerp(ya, yb, p); }
    if (f > fb) { x = xb; y = yb; }
  }
  for (const [fc, , , cl] of path) if (cl && f >= fc && f < fc + 8) press = 1 - (f - fc) / 8;
  if (f < path[0][0] - 2) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s * (1 - 0.12 * press)})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.5))", zIndex: 50 }}>
      <svg width="34" height="40" viewBox="0 0 34 40"><path d="M3 2 L3 31 L10.5 24.5 L15.5 36 L21 33.5 L16 22.5 L26 22.5 Z" fill="#fff" stroke="#111" strokeWidth="2.2" strokeLinejoin="round" /></svg>
      {press > 0 ? <div style={{ position: "absolute", left: -18, top: -18, width: 40, height: 40, borderRadius: 99, border: `2px solid rgba(125,184,255,${press})`, transform: `scale(${2 - press})` }} /> : null}
    </div>
  );
};

export const Pic: React.FC<{ src: string; w: number; h: number; r?: number; style?: React.CSSProperties; fit?: "cover" | "contain" }> = ({ src, w, h, r = 18, style, fit = "cover" }) => (
  <Img src={staticFile(src)} style={{ width: w, height: h, objectFit: fit, borderRadius: r, display: "block", ...style }} />
);
export const Vid: React.FC<{ src: string; w: number; h: number; r?: number; from?: number; rate?: number; style?: React.CSSProperties }> = ({ src, w, h, r = 18, from = 0, rate = 1, style }) => (
  <OffthreadVideo src={staticFile(src)} muted startFrom={from} playbackRate={rate} style={{ width: w, height: h, objectFit: "cover", borderRadius: r, display: "block", ...style }} />
);
