// Фоны: глубокий чёрно-синий «космос» с мягкими пятнами света, сетка точек, которая медленно переливается и плывёт,
// виньетка. Варианты: navy (основной), gray (обесцвеченный — Секретариат), warm (чёрный с тёплым светом), deep (почти чёрный).
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export type BgKind = "navy" | "gray" | "warm" | "deep";

const PAL: Record<BgKind, { base: string; g1: string; g2: string; g3: string; dot: [number, number, number] }> = {
  navy: { base: "#04060d", g1: "rgba(40,70,190,0.55)", g2: "rgba(90,50,200,0.32)", g3: "rgba(30,120,220,0.25)", dot: [150, 190, 255] },
  gray: { base: "#0b0b0d", g1: "rgba(120,120,130,0.30)", g2: "rgba(80,80,90,0.25)", g3: "rgba(140,140,150,0.15)", dot: [200, 200, 210] },
  warm: { base: "#060403", g1: "rgba(230,120,60,0.34)", g2: "rgba(160,60,40,0.22)", g3: "rgba(255,170,90,0.14)", dot: [255, 200, 160] },
  deep: { base: "#020309", g1: "rgba(40,70,190,0.30)", g2: "rgba(70,40,160,0.18)", g3: "rgba(30,110,200,0.12)", dot: [140, 180, 255] },
};

const Dots: React.FC<{ k: BgKind }> = ({ k }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const W = 1920, H = 1080;
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, W, H);
    const t = f / 30;
    const S = 26;
    const [r, gg, b] = PAL[k].dot;
    const ox = (t * 6) % S, oy = (t * 2.5) % S; // сетка медленно плывёт
    const cx = W * (0.5 + 0.18 * Math.sin(t * 0.07)), cy = H * (0.45 + 0.12 * Math.cos(t * 0.05));
    for (let y = -S + oy; y < H + S; y += S) {
      for (let x = -S + ox; x < W + S; x += S) {
        const d = Math.hypot((x - cx) / W, (y - cy) / H);
        const v = Math.max(0, 1 - d * 1.7);
        if (v < 0.04) continue;
        const wave = 0.5 + 0.5 * Math.sin(t * 1.1 - x * 0.004 - y * 0.003);
        const a = v * (0.06 + 0.16 * wave);
        g.fillStyle = `rgba(${r},${gg},${b},${a})`;
        g.beginPath();
        g.arc(x, y, 1.15 + 0.6 * wave * v, 0, Math.PI * 2);
        g.fill();
      }
    }
  }, [f, k]);
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0 }} />;
};

export const SpaceBg: React.FC<{ k: BgKind }> = ({ k }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const p = PAL[k];
  const b1 = { x: 50 + 16 * Math.sin(t * 0.09), y: 38 + 10 * Math.cos(t * 0.07) };
  const b2 = { x: 18 + 10 * Math.cos(t * 0.06), y: 85 + 8 * Math.sin(t * 0.08) };
  const b3 = { x: 85 + 8 * Math.sin(t * 0.05 + 1), y: 15 + 8 * Math.cos(t * 0.06) };
  return (
    <AbsoluteFill style={{ background: p.base, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(ellipse 55% 50% at ${b1.x}% ${b1.y}%, ${p.g1}, transparent 70%)`,
            `radial-gradient(ellipse 45% 40% at ${b2.x}% ${b2.y}%, ${p.g2}, transparent 70%)`,
            `radial-gradient(ellipse 35% 35% at ${b3.x}% ${b3.y}%, ${p.g3}, transparent 70%)`,
          ].join(", "),
        }}
      />
      <Dots k={k} />
      {/* виньетка */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 48%, transparent 55%, rgba(0,0,0,0.65) 100%)" }} />
    </AbsoluteFill>
  );
};
