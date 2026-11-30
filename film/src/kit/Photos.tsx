// Real free-licence photos ("СЕГОДНЯ · ФОТО") laid over the 3D film. Files live in public/photos/.
// Rules (approved by review): 3–4.5 s per photo, on the exact phrase it proves; fade 0.35 s over the
// MAIN shot (never let a 0.1–0.4 s sliver of another 3D shot flash between photo and cut);
// a photo that starts near a cut must be fully opaque before the cut (t0 <= cut - 0.4);
// label appears 0.45 s after the photo; author + licence always on screen.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ss, clamp, lerp } from "./util";
import { OSWALD, CREAM } from "./Overlays";

export type Photo = {
  src: string; t0: number; t1: number;            // fade-in starts at t0, fade-out starts at t1 (each 0.35 s)
  label: string; credit: string;                   // credit: "Фото: <Автор> · <Лицензия>"
  pos?: string; z0?: number; z1?: number; dx?: number; // object-position focus, Ken Burns zoom from/to, horizontal drift px
  tag?: string;                                    // default "СЕГОДНЯ · ФОТО"
};

export const PhotoLayer: React.FC<{ s: number; photos: Photo[] }> = ({ s, photos }) => {
  const F = 0.35;
  return <>{photos.map((p) => {
    if (s < p.t0 || s > p.t1 + F) return null;
    const a = ss(p.t0, p.t0 + F, s) * (1 - ss(p.t1, p.t1 + F, s));
    const u = clamp((s - p.t0) / (p.t1 + F - p.t0));
    const z = lerp(p.z0 ?? 1.04, p.z1 ?? 1.12, u), dx = (p.dx ?? 0) * (u - 0.5);
    const lab = ss(p.t0 + 0.45, p.t0 + 0.9, s);
    return (
      <AbsoluteFill key={p.src + p.t0} style={{ opacity: a, overflow: "hidden", backgroundColor: "#000" }}>
        <Img src={staticFile(`photos/${p.src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos ?? "50% 50%", transform: `translateX(${dx}px) scale(${z})`, filter: "contrast(1.04) saturate(1.02)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(4,8,20,0.8) 0%, rgba(4,8,20,0.35) 18%, rgba(4,8,20,0) 34%), radial-gradient(ellipse 85% 85% at 50% 45%, rgba(0,0,0,0) 60%, rgba(4,6,18,0.45) 100%)" }} />
        <div style={{ position: "absolute", left: 110, bottom: 84, color: CREAM, opacity: lab, transform: `translateY(${(1 - lab) * 10}px)`, filter: "drop-shadow(0 2px 10px rgba(0,0,10,0.9))" }}>
          <div style={{ display: "inline-block", fontFamily: OSWALD, fontWeight: 500, fontSize: 24, letterSpacing: 7, padding: "5px 14px 6px", border: `2px solid ${CREAM}`, marginBottom: 14 }}>{p.tag ?? "СЕГОДНЯ · ФОТО"}</div>
          <div style={{ fontFamily: OSWALD, fontWeight: 300, fontSize: 40, letterSpacing: 5 }}>{p.label}</div>
        </div>
        <div style={{ position: "absolute", right: 40, bottom: 28, fontFamily: OSWALD, fontWeight: 300, fontSize: 23, letterSpacing: 1, color: "rgba(255,243,220,0.9)", opacity: lab, filter: "drop-shadow(0 1px 4px rgba(0,0,10,0.95))" }}>{p.credit} · Wikimedia Commons</div>
      </AbsoluteFill>);
  })}</>;
};
