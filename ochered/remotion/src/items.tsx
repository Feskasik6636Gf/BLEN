// Детальные предметы в стиле схем. Контур белый 3 px, внутренние линии 1.5–2 px, заливка почти чёрная (предмет перекрывает сетку),
// двойные рамки, мелкие насечки, микротекст. Всё рисуется линией через <P> внутри <Draw>.
import React from "react";
import { random } from "remotion";
import { FONT, GLOW, GLOW_S, P, W, kf, lerp, useF } from "./la";

export const INK = "#0b0b0b";
const t = (x: number, y: number, s: string, sz = 12, w = 700, anchor: "start" | "middle" | "end" = "middle", op = 1) => (
  <text x={x} y={y} textAnchor={anchor} fill={W} fontFamily={FONT} fontWeight={w} fontSize={sz} opacity={op} letterSpacing="0.04em">{s}</text>
);

// ---------- человечки ----------
// крупный человечек как в оригинале: голова, плечи-купол, рука (point/wave/down); заливка белая со свечением
export const Guy: React.FC<{ s?: number; pose?: "point" | "wave" | "down" | "up"; gray?: number; flip?: boolean; at?: number; style?: React.CSSProperties }> = ({ s = 120, pose = "point", gray = 0, flip, at = -99, style }) => {
  const f = useF();
  const p = kf(f, at, 12, (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2));
  const col = gray ? `rgb(${Math.round(255 - gray * 110)},${Math.round(255 - gray * 110)},${Math.round(255 - gray * 110)})` : W;
  const wob = Math.sin(f / 10) * 2;
  const arm = pose === "point" ? `M70 66 L104 ${54 + wob}` : pose === "wave" ? `M70 62 L94 ${30 + wob}` : pose === "up" ? `M68 60 L80 ${18 + wob}` : "M72 70 L80 100";
  return (
    <div style={{ width: s, height: s * 1.1, transform: `scale(${Math.max(0, p)}) ${flip ? "scaleX(-1)" : ""}`, transformOrigin: "50% 100%", ...style }}>
      <svg width={s} height={s * 1.1} viewBox="0 0 110 121" style={{ overflow: "visible", filter: gray ? undefined : GLOW_S }}>
        <circle cx={48} cy={20} r={15} fill={col} />
        <path d="M20 121 V80 Q20 44 48 44 Q76 44 76 80 V121 Z" fill={col} />
        <path d={arm} stroke={col} strokeWidth={14} strokeLinecap="round" />
      </svg>
    </div>
  );
};
// сидящий ученик за партой (вид сбоку): стул со спинкой, человечек, парта с ножками и книгой
export const Pupil: React.FC<{ gray?: number; cheat?: boolean; at: number; d?: number }> = ({ gray = 0.42, cheat, at, d = 0 }) => {
  const f = useF();
  const col = gray ? `rgb(${Math.round(255 - gray * 110)},${Math.round(255 - gray * 110)},${Math.round(255 - gray * 110)})` : W;
  const p = kf(f, at + d, 12);
  return (
    <svg width={190} height={170} viewBox="0 0 190 170" style={{ overflow: "visible", opacity: Math.min(1, p * 1.5), filter: gray ? undefined : GLOW_S }}>
      {/* стул */}
      <path d="M14 60 V120 M14 120 H66 M22 120 V168 M60 120 V168" stroke={W} strokeWidth={2.5} fill="none" opacity={0.85} />
      {/* человечек сидя */}
      <circle cx={46} cy={34} r={15} fill={col} />
      <path d="M22 122 V86 Q22 54 46 54 Q70 54 70 86 V104 H96 V122 Z" fill={col} />
      <path d={cheat ? "M64 84 L104 108" : "M64 82 L112 92"} stroke={col} strokeWidth={12} strokeLinecap="round" />
      {/* парта */}
      <path d="M90 92 H184 M96 92 V168 M178 92 V168 M90 98 H184" stroke={W} strokeWidth={2.5} fill="none" />
      <path d="M118 92 V84 H160 V92 M122 86 H156" stroke={W} strokeWidth={1.6} fill="none" opacity={0.8} />
      {cheat ? <g transform="translate(98 112) rotate(-14)"><rect width={34} height={22} rx={2} fill={INK} stroke={W} strokeWidth={1.8} /><path d="M5 7 H28 M5 12 H24 M5 17 H20" stroke={W} strokeWidth={1.2} /></g> : null}
    </svg>
  );
};
// толпа: перекрывающиеся ряды человечков (как в оригинале)
export const Crowd: React.FC<{ cols: number; rows: number; at: number; lit?: number[]; s?: number; gray?: number }> = ({ cols, rows, at, lit = [], s = 56, gray = 0.5 }) => {
  const f = useF();
  return (
    <div style={{ position: "relative", width: cols * s * 0.78 + s * 0.5, height: rows * s * 0.62 + s }}>
      {Array.from({ length: cols * rows }, (_, k) => {
        const r = Math.floor(k / cols), c = k % cols, on = lit.includes(k);
        const p = kf(f, at + (r * cols + c) * 0.8, 10);
        const col = on ? W : `rgb(${Math.round(255 - gray * 110 + r * 10)},${Math.round(255 - gray * 110 + r * 10)},${Math.round(255 - gray * 110 + r * 10)})`;
        return (
          <svg key={k} width={s} height={s} viewBox="0 0 60 60" style={{ position: "absolute", left: c * s * 0.78 + (r % 2) * s * 0.39, top: r * s * 0.62, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, filter: on ? GLOW : undefined, zIndex: r }}>
            <circle cx={30} cy={13} r={10} fill={col} stroke={INK} strokeWidth={2} />
            <path d="M10 60 V40 Q10 24 30 24 Q50 24 50 40 V60 Z" fill={col} stroke={INK} strokeWidth={2} />
          </svg>
        );
      })}
    </div>
  );
};

// ---------- доска ----------
export const Board: React.FC<{ w: number; h: number; children?: React.ReactNode }> = ({ w, h, children }) => (
  <g>
    <P d={`M4 4 H${w - 4} V${h - 4} H4 Z`} w={3} fill={INK} />
    <P d={`M18 18 H${w - 18} V${h - 18} H18 Z`} w={1.8} delay={0.3} />
    <P d={`M30 ${h + 14} H${w - 30}`} w={3} delay={0.5} />
    <P d={`M${w - 120} ${h + 6} h26 M${w - 84} ${h + 6} h14`} w={4} delay={0.7} />
    {children}
  </g>
);

// ---------- ведро ----------
export const Bucket: React.FC<{ fill: number; at: number }> = ({ fill, at }) => {
  const f = useF();
  const H = 330, top = 60, lvl = top + 18 + (H - 30) * (1 - fill);
  const lines = ["E=MC²   H₂O", "a²+b²=c²   1812", "2+2=4   SIN 30°=½", "V=S/T   E=MC²", "π=3,14   a²+b²=c²", "H₂O   2+2=4", "1812   V=S/T", "SIN 30°=½   π=3,14", "E=MC²   H₂O", "a²+b²=c²   1812", "F=ma   √16=4"];
  return (
    <svg width={360} height={420} viewBox="0 0 360 420" style={{ overflow: "visible", filter: GLOW }}>
      <defs><clipPath id="bk"><path d={`M44 ${top + 6} L74 ${top + H} H286 L316 ${top + 6} Z`} /></clipPath></defs>
      <P d={`M30 ${top} L70 ${top + H + 6} H290 L330 ${top} Z`} w={3} fill={INK} />
      <P d={`M30 ${top} Q180 ${top - 140} 330 ${top}`} w={2.5} delay={0.4} />
      <P d={`M22 ${top} a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M322 ${top} a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0`} w={2} delay={0.5} />
      <P d={`M30 ${top} Q180 ${top + 26} 330 ${top}`} w={2} delay={0.3} />
      <P d={`M48 ${top + 120} H312 M58 ${top + 250} H302`} w={1.6} delay={0.55} op={0.8} />
      {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={54 + k * 50 + (k > 2 ? 4 : 0)} cy={top + 120} r={3} fill={W} opacity={kf(f, at + 12, 8)} />)}
      <g clipPath="url(#bk)">
        <rect x={0} y={lvl} width={360} height={420} fill="rgba(255,255,255,0.07)" />
        <path d={`M30 ${lvl} Q100 ${lvl - 6} 180 ${lvl} T330 ${lvl}`} fill="none" stroke={W} strokeWidth={2} opacity={kf(f, at + 6, 10)} />
        {lines.map((s, k) => { const y = top + 44 + k * 26; return y > lvl + 8 ? <text key={k} x={180} y={y} textAnchor="middle" fill={W} fontFamily={FONT} fontWeight={600} fontSize={14} opacity={kf(f, at + 8 + k * 2.5, 6)}>{s}</text> : null; })}
      </g>
      <P d={`M296 ${top + H - 20} a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0`} w={2} delay={0.7} />
    </svg>
  );
};

// ---------- лабиринт (настоящий, сгенерирован) ----------
const mazeCache: Record<string, { walls: string; sol: [number, number][] }> = {};
const genMaze = (n: number, seed: string) => {
  if (mazeCache[seed]) return mazeCache[seed];
  const vis = Array.from({ length: n * n }, () => false);
  const wallsH = Array.from({ length: n + 1 }, () => Array(n).fill(true)), wallsV = Array.from({ length: n }, () => Array(n + 1).fill(true));
  const st: number[] = [0]; vis[0] = true; let rk = 0;
  while (st.length) {
    const c = st[st.length - 1], x = c % n, y = Math.floor(c / n);
    const nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !vis[b * n + a]);
    if (!nb.length) { st.pop(); continue; }
    const [a, b] = nb[Math.floor(random(seed + rk++) * nb.length)];
    if (a !== x) wallsV[y][Math.max(a, x)] = false; else wallsH[Math.max(b, y)][x] = false;
    vis[b * n + a] = true; st.push(b * n + a);
  }
  wallsV[0][0] = false; wallsV[n - 1][n] = false;
  const prev: Record<number, number> = { 0: -1 }; const q = [0];
  while (q.length) { const c = q.shift()!, x = c % n, y = Math.floor(c / n); const go = (a: number, b: number, open: boolean) => { const k = b * n + a; if (open && !(k in prev)) { prev[k] = c; q.push(k); } };
    if (x < n - 1) go(x + 1, y, !wallsV[y][x + 1]); if (x > 0) go(x - 1, y, !wallsV[y][x]); if (y < n - 1) go(x, y + 1, !wallsH[y + 1][x]); if (y > 0) go(x, y - 1, !wallsH[y][x]); }
  const sol: [number, number][] = []; for (let c = n * n - 1; c !== -1; c = prev[c]) sol.unshift([c % n, Math.floor(c / n)]);
  let d = "";
  for (let y = 0; y <= n; y++) for (let x = 0; x < n; x++) if (wallsH[y][x]) d += `M${x} ${y}H${x + 1}`;
  for (let y = 0; y < n; y++) for (let x = 0; x <= n; x++) if (wallsV[y][x]) d += `M${x} ${y}V${y + 1}`;
  return (mazeCache[seed] = { walls: d, sol });
};
export const Maze: React.FC<{ n?: number; size: number; at: number; solveAt: number }> = ({ n = 10, size, at, solveAt }) => {
  const f = useF();
  const { walls, sol } = genMaze(n, "maze1");
  const c = size / n;
  const pts = [[-1, 0], ...sol, [n, n - 1]].map(([x, y]) => `${(x + 0.5) * c},${(y + 0.5) * c}`).join(" ");
  const p = kf(f, solveAt, 26, (x) => x);
  const L = sol.length + 1, k = Math.min(L, p * L), i = Math.floor(k), fr = k - i;
  const all = [[-1, 0], ...sol, [n, n - 1]];
  const a = all[Math.min(i, all.length - 1)], b = all[Math.min(i + 1, all.length - 1)];
  const dot = [(lerp(a[0], b[0], fr) + 0.5) * c, (lerp(a[1], b[1], fr) + 0.5) * c];
  return (
    <svg width={size} height={size} style={{ overflow: "visible", filter: GLOW }}>
      <rect x={0} y={0} width={size} height={size} fill={INK} opacity={kf(f, at, 10)} />
      <g transform={`scale(${c})`}><path d={walls} fill="none" stroke={W} strokeWidth={3 / c} strokeLinecap="square" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - kf(f, at, 30)} /></g>
      <polyline points={pts} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2} strokeDasharray="6 7" opacity={kf(f, at + 20, 12) * (1 - p * 0.3)} />
      <polyline points={pts} fill="none" stroke={W} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {p > 0 && p < 1 ? <circle cx={dot[0]} cy={dot[1]} r={9} fill={W} /> : null}
    </svg>
  );
};

// ---------- учебник ----------
export const Book: React.FC<{ at: number }> = ({ at }) => {
  const f = useF();
  const spin = (f - at) * 1.5;
  return (
    <svg width={320} height={430} viewBox="0 0 320 430" style={{ overflow: "visible", filter: GLOW }}>
      <P d="M28 10 H300 Q308 10 308 18 V372 Q308 380 300 380 H28 Z" w={3} fill={INK} />
      {[0, 1, 2, 3].map((k) => <P key={k} d={`M300 ${24 + k * 4} V${368 - k * 4}`} w={1} delay={0.3} op={0.5} />)}
      <P d="M28 10 V380 M44 10 V380" w={2} delay={0.2} />
      <P d="M60 26 H288 V362 H60 Z" w={1.4} delay={0.35} op={0.6} />
      <P d="M96 52 H254 V108 H96 Z" w={2.5} delay={0.4} />
      <P d="M114 72 H236 M126 88 H224" w={2} delay={0.5} />
      <g transform="translate(176 230)" opacity={kf(f, at + 14, 10)}>
        {[0, 60, 120].map((r) => <ellipse key={r} rx={70} ry={22} fill="none" stroke={W} strokeWidth={2} transform={`rotate(${r + spin * 0.2})`} />)}
        <circle r={8} fill={W} />
        <circle cx={Math.cos(spin / 20) * 70} cy={Math.sin(spin / 20) * 22} r={4} fill={W} />
      </g>
      <P d="M60 330 H288 M60 344 H200" w={1.4} delay={0.6} op={0.6} />
      <P d="M250 380 V424 L262 412 L274 424 V380" w={2.5} delay={0.7} />
      {/* ремешок-замок: ни разу не открывал */}
      <g opacity={kf(f, at + 30, 10)}><rect x={296} y={182} width={26} height={60} rx={6} fill={INK} stroke={W} strokeWidth={2.5} /><circle cx={309} cy={212} r={5} fill={W} /></g>
    </svg>
  );
};

// ---------- стол учителя с лампой ----------
export const TeacherDesk: React.FC<{ at: number }> = ({ at }) => {
  const f = useF();
  const on = kf(f, at + 26, 12);
  return (
    <svg width={620} height={330} viewBox="0 0 620 330" style={{ overflow: "visible", filter: GLOW }}>
      <path d={`M470 110 L380 300 H620 L540 110 Z`} fill={`rgba(255,255,255,${0.06 * on})`} />
      <P d="M10 120 H610 V136 H10 Z" w={3} fill={INK} />
      <P d="M34 136 V326 M586 136 V326" w={3} delay={0.2} />
      <P d="M34 136 H200 V326 H34" w={2.5} delay={0.3} fill={INK} />
      {[0, 1, 2].map((k) => <g key={k}><P d={`M34 ${136 + k * 63} H200`} w={2} delay={0.4} /><P d={`M96 ${166 + k * 63} H138`} w={3} delay={0.5 + k * 0.05} /></g>)}
      <P d="M6 326 H614" w={2} dash="8 8" delay={0.2} />
      {/* стопка бумаг */}
      <P d="M250 118 L262 92 H380 L368 118" w={2} delay={0.5} />
      <P d="M256 104 H374 M262 96 H378" w={1.4} delay={0.55} op={0.7} />
      {/* лампа */}
      <P d="M500 118 H560 M530 118 V112 L490 62 L540 20" w={3} delay={0.55} />
      <P d="M478 62 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0" w={2} delay={0.6} />
      <P d="M520 2 L580 34 L560 56 L512 26 Z" w={3} delay={0.65} fill={INK} />
      {/* кружка */}
      <P d="M140 118 V90 H180 V118 M180 96 Q196 100 180 112" w={2.5} delay={0.6} />
    </svg>
  );
};
// лист ответов в видоискателе
export const Answers: React.FC<{ at: number; rowsAt: number }> = ({ at, rowsAt }) => {
  const f = useF();
  return (
    <div style={{ position: "relative", width: 260, height: 330, opacity: kf(f, at, 12) }}>
      <svg width={300} height={370} style={{ position: "absolute", left: -20, top: -20, overflow: "visible", filter: GLOW }}>
        {[[0, 0, 1, 1], [300, 0, -1, 1], [0, 370, 1, -1], [300, 370, -1, -1]].map(([x, y, sx, sy], k) => <path key={k} d={`M${x} ${y + sy * 34} V${y} H${x + sx * 34}`} fill="none" stroke={W} strokeWidth={3} />)}
      </svg>
      <div style={{ position: "absolute", inset: 0, border: `3px solid ${W}`, borderRadius: 12, background: INK, filter: GLOW, padding: "22px 30px", boxSizing: "border-box", fontFamily: FONT, color: W }}>
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: "0.34em", textAlign: "center" }}>ОТВЕТЫ</div>
        <div style={{ height: 2, background: "rgba(255,255,255,0.4)", margin: "10px 0 6px" }} />
        {["1   B", "2   D", "3   A", "4   C", "5   B", "6   A"].map((s, k) => <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800, marginTop: 11, opacity: kf(f, rowsAt + k * 3, 6) }}><span style={{ whiteSpace: "pre" }}>{s}</span><span>✓</span></div>)}
      </div>
    </div>
  );
};

// ---------- ключи ----------
export const Keys: React.FC<{ at: number; n?: number }> = ({ at, n = 4 }) => {
  const f = useF();
  const sw = Math.sin((f - at) / 18) * 3;
  const angs = [-52, -18, 18, 52].slice(0, n);
  return (
    <svg width={520} height={470} viewBox="0 0 520 470" style={{ overflow: "visible", filter: GLOW }}>
      <P d="M260 70 m-52 0 a52 52 0 1 0 104 0 a52 52 0 1 0 -104 0" w={4} />
      <P d="M260 70 m-44 0 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0" w={1.5} delay={0.2} op={0.6} />
      {angs.map((a, k) => (
        <g key={k} transform={`rotate(${a + sw} 260 118)`} opacity={kf(f, at + 6 + k * 4, 8)}>
          <circle cx={260} cy={140} r={24} fill={INK} stroke={W} strokeWidth={3} />
          <circle cx={260} cy={140} r={9} fill="none" stroke={W} strokeWidth={2} />
          <path d="M260 164 V360" stroke={W} strokeWidth={5} strokeLinecap="round" />
          <path d="M252 180 H268 M252 188 H268" stroke={W} strokeWidth={2} />
          <path d={`M260 ${300 + k * 6} H${292 - k * 3} V${318 + k * 4} H278 V334 H292 V350 H260`} fill="none" stroke={W} strokeWidth={3} strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
};

// ---------- карандаш ----------
export const Pencil: React.FC<{ at: number; textAt: number }> = ({ at, textAt }) => {
  const f = useF();
  const micro = "a²+b²=c² · E=mc² · 1812 · sin²+cos²=1 · π=3,14 · V=S/T · H₂O · F=ma · √16=4 · 1945 · M·a · P=F/S";
  return (
    <svg width={860} height={130} viewBox="0 0 860 130" style={{ overflow: "visible", filter: GLOW }}>
      <P d="M10 65 L96 24 H740 V106 H96 Z" w={3} fill={INK} />
      <P d="M96 24 V106" w={2} delay={0.3} />
      <P d="M10 65 L44 49 V81 Z" w={2} fill={W} delay={0.4} />
      {[0, 1, 2, 3, 4].map((k) => <P key={k} d={`M${52 + k * 9} ${46 - k * 1} L${60 + k * 9} ${84 + k}`} w={1} delay={0.45} op={0.5} />)}
      <P d="M96 51 H740 M96 79 H740" w={1.6} delay={0.35} op={0.8} />
      <P d="M740 18 H800 V112 H740 Z" w={3} delay={0.5} fill={INK} />
      {[0, 1, 2, 3, 4].map((k) => <P key={k} d={`M${750 + k * 11} 18 V112`} w={1.6} delay={0.55} />)}
      <P d="M800 22 H836 Q852 22 852 40 V90 Q852 108 836 108 H800" w={3} delay={0.6} fill={INK} />
      <g opacity={kf(f, textAt, 14)}>{[37, 65, 93].map((y, k) => <text key={k} x={110} y={y + 4} fill={W} fontFamily={FONT} fontWeight={600} fontSize={7.5} letterSpacing="0.06em">{micro.slice(k * 6) + " · " + micro}</text>)}</g>
    </svg>
  );
};
export const Magnifier: React.FC<{ lines: string[] }> = ({ lines }) => (
  <svg width={300} height={300} viewBox="0 0 300 300" style={{ overflow: "visible", filter: GLOW }}>
    <circle cx={120} cy={120} r={98} fill="rgba(5,5,5,0.92)" stroke={W} strokeWidth={6} />
    <circle cx={120} cy={120} r={86} fill="none" stroke={W} strokeWidth={1.5} opacity={0.6} />
    <path d="M190 190 L262 262" stroke={W} strokeWidth={22} strokeLinecap="round" />
    <path d="M190 190 L262 262" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    {[0, 1, 2].map((k) => <path key={k} d={`M${214 + k * 14} ${214 + k * 14} l10 -10`} stroke={W} strokeWidth={2} />)}
    {lines.map((s, k) => <text key={k} x={120} y={88 + k * 32} textAnchor="middle" fill={W} fontFamily={FONT} fontWeight={800} fontSize={24}>{s}</text>)}
    <path d="M56 70 Q70 44 98 36" fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
  </svg>
);
export const Stopwatch: React.FC<{ s?: number; spin?: number }> = ({ s = 130, spin = 0 }) => (
  <svg width={s} height={s * 1.15} viewBox="0 0 130 150" style={{ overflow: "visible", filter: GLOW }}>
    <circle cx={65} cy={85} r={58} fill={INK} stroke={W} strokeWidth={4} />
    <circle cx={65} cy={85} r={48} fill="none" stroke={W} strokeWidth={1.4} opacity={0.6} />
    {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <path key={k} d={`M${65 + Math.sin(a) * 42} ${85 - Math.cos(a) * 42} L${65 + Math.sin(a) * (k % 3 ? 47 : 50)} ${85 - Math.cos(a) * (k % 3 ? 47 : 50)}`} stroke={W} strokeWidth={k % 3 ? 1.5 : 3} />; })}
    <path d="M52 12 H78 M65 12 V27 M104 34 l10 -10" stroke={W} strokeWidth={5} strokeLinecap="round" />
    <path d={`M65 85 L${65 + Math.sin(spin) * 38} ${85 - Math.cos(spin) * 38}`} stroke={W} strokeWidth={4} strokeLinecap="round" />
    <path d={`M65 85 L${65 + Math.sin(spin / 12) * 24} ${85 - Math.cos(spin / 12) * 24}`} stroke={W} strokeWidth={5} strokeLinecap="round" />
    <circle cx={65} cy={85} r={6} fill={W} />
  </svg>
);

// ---------- весы ----------
export const Scales: React.FC<{ tilt: number; at: number; right: boolean }> = ({ tilt, at, right }) => {
  const f = useF();
  const clk = (cx: number, cy: number, r: number) => <g key={`${cx}${cy}`}><circle cx={cx} cy={cy} r={r} fill={INK} stroke={W} strokeWidth={2.5} /><path d={`M${cx} ${cy} V${cy - r * 0.6} M${cx} ${cy} L${cx + r * 0.45} ${cy + r * 0.2}`} stroke={W} strokeWidth={2} strokeLinecap="round" /></g>;
  const pan = (x: number, y: number, inner: React.ReactNode) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 L-70 150 M0 0 L70 150" stroke={W} strokeWidth={1.6} strokeDasharray="4 5" />
      <circle cx={0} cy={0} r={7} fill={W} />
      {inner}
      <path d="M-92 150 H92 Q80 206 0 206 Q-80 206 -92 150 Z" fill={INK} stroke={W} strokeWidth={3} />
      <path d="M-80 164 Q0 180 80 164" fill="none" stroke={W} strokeWidth={1.4} opacity={0.6} />
    </g>
  );
  const a = (tilt * Math.PI) / 180;
  const L = 270;
  return (
    <svg width={760} height={620} viewBox="0 0 760 620" style={{ overflow: "visible", filter: GLOW }}>
      <path d="M380 110 V560 M300 560 H460 V590 H300 Z M360 140 H400 M360 160 H400" fill={INK} stroke={W} strokeWidth={3} />
      <path d="M380 90 L360 130 H400 Z" fill={W} />
      <g transform={`rotate(${tilt} 380 100)`}>
        <path d={`M${380 - L} 100 H${380 + L}`} stroke={W} strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${380 - L + 40 + k * 55} 94 V106`} stroke={INK} strokeWidth={2} />)}
      </g>
      <circle cx={380} cy={100} r={13} fill={INK} stroke={W} strokeWidth={3} />
      {pan(380 - Math.cos(a) * L, 100 - Math.sin(a) * L, <g opacity={kf(f, at + 4, 10)}>{[[-34, 126], [0, 126], [34, 126], [-17, 98], [17, 98]].map(([x, y]) => clk(x, y, 18))}</g>)}
      {pan(380 + Math.cos(a) * L, 100 + Math.sin(a) * L, right ? clk(0, 128, 18) : null)}
    </svg>
  );
};

// ---------- блокнот и яблоко ----------
export const Notebook: React.FC = () => (
  <svg width={210} height={270} viewBox="0 0 210 270" style={{ overflow: "visible", filter: GLOW }}>
    <P d="M24 6 H200 Q206 6 206 12 V258 Q206 264 200 264 H24 Z" w={3} fill={INK} />
    {Array.from({ length: 8 }, (_, k) => <P key={k} d={`M14 ${30 + k * 30} a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0`} w={2} delay={0.2 + k * 0.03} />)}
    <P d="M70 26 H170 V58 H70 Z" w={2.5} delay={0.4} />
    <P d="M86 42 H154" w={2} delay={0.5} />
    {Array.from({ length: 6 }, (_, k) => <P key={k} d={`M52 ${92 + k * 28} H${184 - (k % 3) * 14}`} w={1.8} delay={0.5 + k * 0.05} />)}
    <P d="M52 92 V250" w={1} delay={0.4} op={0.4} />
  </svg>
);
export const Apple: React.FC = () => (
  <svg width={210} height={240} viewBox="0 0 210 240" style={{ overflow: "visible", filter: GLOW }}>
    <P d="M105 70 C 70 46, 18 56, 14 120 C 10 184, 54 232, 82 226 C 96 222, 100 216, 105 216 C 110 216, 114 222, 128 226 C 156 232, 200 184, 196 120 C 192 56, 140 46, 105 70 Z" w={3} fill={INK} />
    <P d="M105 70 C 104 50, 110 30, 122 16" w={3.5} delay={0.5} />
    <P d="M120 30 L164 10 L182 26 L140 42 Z" w={2.5} delay={0.6} />
    <P d="M138 34 L170 20" w={1.4} delay={0.7} />
    <P d="M40 110 Q46 84 70 76" w={3} delay={0.7} op={0.55} />
  </svg>
);

// ---------- шестерёнка ----------
export const Gear: React.FC<{ r: number; teeth?: number; rot: number }> = ({ r, teeth = 10, rot }) => {
  const pts: string[] = [];
  for (let k = 0; k < teeth * 4; k++) { const a = (k / (teeth * 4)) * Math.PI * 2, rr = k % 4 < 2 ? r : r * 0.82; pts.push(`${Math.cos(a) * rr},${Math.sin(a) * rr}`); }
  return (
    <g transform={`rotate(${rot})`}>
      <polygon points={pts.join(" ")} fill={INK} stroke={W} strokeWidth={3} strokeLinejoin="round" />
      <circle r={r * 0.55} fill="none" stroke={W} strokeWidth={1.6} opacity={0.6} />
      <circle r={r * 0.22} fill={INK} stroke={W} strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * Math.PI * 2; return <circle key={k} cx={Math.cos(a) * r * 0.4} cy={Math.sin(a) * r * 0.4} r={r * 0.07} fill={W} />; })}
    </g>
  );
};

// ---------- кирпичная стена ----------
export const Bricks: React.FC<{ w: number; h: number; rows: number; crack?: number }> = ({ w, h, rows, crack = 0 }) => {
  const rh = h / rows, bw = w / 4;
  let d = `M0 0 H${w} V${h} H0 Z`;
  for (let r = 1; r < rows; r++) d += `M0 ${r * rh} H${w}`;
  for (let r = 0; r < rows; r++) for (let c = 1; c < 5; c++) { const x = c * bw - (r % 2 ? bw / 2 : 0); if (x > 0 && x < w) d += `M${x} ${r * rh} V${(r + 1) * rh}`; }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible", filter: GLOW }}>
      <rect width={w} height={h} fill={INK} />
      <P d={d} w={2.4} />
      {crack > 0 ? <path d={`M${w * 0.52} 0 L${w * 0.46} ${h * 0.22} L${w * 0.58} ${h * 0.42} L${w * 0.47} ${h * 0.64} L${w * 0.56} ${h * 0.82} L${w * 0.5} ${h}`} fill="none" stroke={W} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} strokeLinejoin="round" /> : null}
    </svg>
  );
};

// ---------- лампочка ----------
export const Bulb: React.FC<{ on: number }> = ({ on }) => (
  <svg width={240} height={380} viewBox="0 0 240 380" style={{ overflow: "visible", filter: GLOW }}>
    <P d="M120 20 C 50 20, 18 74, 30 130 C 40 176, 78 196, 82 246 H158 C 162 196, 200 176, 210 130 C 222 74, 190 20, 120 20 Z" w={3.5} fill={on > 0.3 ? `rgba(255,255,255,${0.12 * on})` : INK} />
    <P d="M100 246 V176 M140 246 V176" w={2} delay={0.4} />
    <path d="M100 176 L106 160 L112 176 L118 160 L124 176 L130 160 L136 176 L140 176" fill="none" stroke={W} strokeWidth={on > 0.3 ? 4 : 2.5} strokeLinejoin="round" style={{ filter: on > 0.3 ? "drop-shadow(0 0 10px #fff) drop-shadow(0 0 24px #fff)" : undefined }} />
    {[0, 1, 2, 3].map((k) => <P key={k} d={`M80 ${256 + k * 18} H160`} w={3} delay={0.5 + k * 0.05} />)}
    <P d="M92 328 Q120 348 148 328" w={3} delay={0.7} />
    <P d="M56 70 Q66 46 92 36" w={3} delay={0.7} op={0.5} />
  </svg>
);

// ---------- школа ----------
export const School: React.FC<{ lit: number; at: number }> = ({ lit, at }) => {
  const f = useF();
  const win = [[110, 200], [170, 200], [370, 200], [430, 200], [110, 290], [170, 290], [370, 290], [430, 290]];
  return (
    <svg width={560} height={520} viewBox="0 0 560 520" style={{ overflow: "visible", filter: GLOW }}>
      <P d="M40 170 L280 50 L520 170 Z" w={3.5} fill={INK} />
      <P d="M76 162 L280 66 L484 162" w={1.5} delay={0.25} op={0.6} />
      <P d="M60 170 H500 V470 H60 Z" w={3.5} delay={0.15} fill={INK} />
      <P d="M50 170 H510 M50 182 H510" w={2} delay={0.3} />
      {[90, 150, 210, 350, 410, 470].map((x, k) => <g key={k}><P d={`M${x} 182 V470`} w={1.4} delay={0.35} op={0.45} /></g>)}
      <P d="M230 470 V370 Q280 340 330 370 V470 M280 352 V470" w={3} delay={0.55} />
      <P d="M40 470 H520 M24 486 H536 M8 502 H552" w={2.5} delay={0.6} />
      <P d="M280 112 m-28 0 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0" w={3} delay={0.5} />
      <path d={`M280 112 L${280 + Math.sin((f - at) / 8) * 18} ${112 - Math.cos((f - at) / 8) * 18} M280 112 L292 118`} stroke={W} strokeWidth={2.5} strokeLinecap="round" opacity={kf(f, at + 16, 8)} />
      <P d="M280 50 V6 L322 18 L280 30" w={2.5} delay={0.65} />
      {win.map(([x, y], k) => (
        <g key={k}>
          <rect x={x - 22} y={y} width={44} height={60} rx={3} fill={INK} stroke={W} strokeWidth={2.5} opacity={kf(f, at + 12 + k, 8)} />
          <rect x={x - 22} y={y} width={44} height={60} rx={3} fill={W} opacity={Math.min(1, Math.max(0, lit * 9 - k)) * 0.95} />
          <path d={`M${x} ${y} V${y + 60} M${x - 22} ${y + 28} H${x + 22}`} stroke={INK} strokeWidth={2} opacity={Math.min(1, Math.max(0, lit * 9 - k))} />
        </g>
      ))}
    </svg>
  );
};
export const IconBadge: React.FC<{ s?: number; children: React.ReactNode }> = ({ s = 70, children }) => (
  <div style={{ width: s, height: s, borderRadius: s, border: `3px solid ${W}`, background: INK, filter: GLOW, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: s * 0.36, color: W }}>{children}</div>
);
export { t };
