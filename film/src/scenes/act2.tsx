// Act 2: hydra, lobster, Greenland shark, giant tortoise, ocean quahog (2:22 – 6:25)
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene3D, SP, C, shots, Motes, Rays, Ball, Box, Cyl, Tube, Glow, sm, kf, Terrain, SceneDef, fbm } from "../lib/core";
import { Card } from "../kit/Overlays";
import { Pop, Stat, Bars } from "../kit/Overlays2";
import { clamp, rnd } from "../kit/util";
import { Jelly, Hydra, Lobster, Shark, Clam, Fish, CellM } from "../models/sea";
import { Clock, Person, DNA, Tortoise, Carrot, Cucumber, Boulder, Flask } from "../models/land";

const T = (p: SP) => { const t0 = p.s - p.u; return { t0, a: (t: number) => t - t0 }; };
const seabed = (x: number, z: number) => 0.4 * (fbm(x * 0.12, z * 0.12) - 0.5) * 2;

// 13 — transition: from murk a hydra rises
const S13: React.FC<SP> = (p) => { const { u, s } = p; const { t0, a } = T(p);
  const cam = shots(u, [[4.1, C(-3, 1.2, 8, 0, 1.2, 0, 34), C(-0.4, 1.3, 5.2, 0, 1.2, 0, 32)]]);
  return (<><Scene3D cam={cam} env="shallow" fogD={0.06}>
    <Terrain c1="#5c6a52" c2="#33422e" size={60} seg={40} y={-0.2} k={0.6} />
    {[[-3, -2], [3, -3], [1.5, -5], [-5, -4]].map(([x, z], i) => <Boulder key={i} p={[x, 0.1, z]} s={0.9 + i * 0.2} c="#4d5648" seed={i} />)}
    <Hydra t={s} p={[0, 0, 0]} s={1.3} grow={sm(0.2, 3.0, u)} />
    <Motes s={s} n={140} box={[12, 6, 8]} center={[0, 2, 0]} size={0.04} seed={21} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(142.8)} dur={2.0} text="СЛЕДУЮЩИЙ ГЕРОЙ СКРОМНЕЕ" size={96} y={84} />
  <Pop s={s} t0={t0 + a(145.3)} dur={1.4} text="ГИДРА" size={210} y={30} /></>); };

// 14 — hydra: 1 cm, tentacles, years pass
const S14: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(149.6) - a(146.3), C(-3.5, 1.8, 6.2, 0, 1.0, 0, 34), C(-1.5, 1.6, 4.8, 0, 1.0, 0, 32)], [d - (a(149.6) - a(146.3)), C(0.8, 1.2, 5.0, 0, 1.1, 0, 32), C(0.2, 1.0, 3.2, 0, 1.2, 0, 28)]]);
  const dafX = kf(u, [[a(150.5), 4], [a(153.0), 0.6]]); const y0 = 1.9 + 0.2 * Math.sin(s * 3);
  return (<><Scene3D cam={cam} env="shallow">
    <Terrain c1="#4a5a48" c2="#2a3a2a" size={50} seg={30} y={-0.1} k={0.6} />
    <Boulder p={[0, -0.15, 0]} s={[1.6, 0.8, 1.2]} c="#59604f" seed={3} />
    <Hydra t={s} p={[0, 0.4, 0]} s={1.1} />
    <Box p={[1.8, 0.2, 0.8]} s={[1.5, 0.08, 0.08]} c="#e8c36a" rot={[0, 0.5, 0]} /><Ball p={[2.5, 0.2, 0.55]} r={0.1} c="#d9382a" />
    <Ball p={[dafX, y0, 0.3]} r={[0.12, 0.09, 0.09]} c="#d8a070" e="#ff9a50" ei={0.3} />
    <Motes s={s} n={120} box={[12, 6, 8]} center={[0, 2, 0]} size={0.04} seed={22} />
  </Scene3D>
  <Card s={s} t0={t0 + 0.6} small="ПРЕСНОВОДНЫЙ ПОЛИП" big="" dur={4.0} />
  <Stat s={s} t0={t0 + a(147.0)} dur={3.0} label="ДЛИНА" value="≈ 1 см" />
  <Pop s={s} t0={t0 + a(151.9)} dur={3.0} text="НА КАМНЕ ПРИЛИП" size={110} y={84} /></>); };

// 15 — 4 years, nothing changes
const S15: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(0, 1.6, 9, 0, 1.3, 0, 34), C(0, 1.5, 7.5, 0, 1.3, 0, 34)]]);
  const yr = Math.min(4, Math.floor(kf(u, [[0.3, 0], [a(161.0), 4.99]])));
  return (<><Scene3D cam={cam} env="shallow">
    <Terrain c1="#4a5a48" c2="#2a3a2a" size={50} seg={30} y={-0.1} k={0.6} />
    <Hydra t={s} p={[-1.7, 0, 0]} s={1.0} color="#8fe07a" /><Hydra t={s + 1.7} p={[1.7, 0, 0]} s={1.0} color="#8fe07a" />
    <Box p={[0, 3.2, -1]} s={[9, 0.05, 0.05]} c="#fff3dc" e="#fff3dc" ei={0.6} />
    {[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[-4 + i * 2, 3.35, -1]} s={[0.05, i === 0 || i === 4 ? 0.4 : 0.22, 0.05]} c="#fff3dc" e="#fff3dc" />)}
    <Ball p={[-4 + yr * 2, 3.55, -1]} r={0.13} c="#ffcf7a" e="#ffb347" ei={2} />
    <Motes s={s} n={100} box={[14, 6, 8]} center={[0, 2, 0]} size={0.04} seed={23} />
  </Scene3D>
  <Pop s={s} t0={t0 + 0.5} dur={3.2} text="СТАРЕНИЯ — НЕТ" size={130} y={16} />
  <Stat s={s} t0={t0 + a(157.3)} dur={6} label="ГОД НАБЛЮДЕНИЙ" value={`${Math.max(1, yr)} / 4`} />
  <Pop s={s} t0={t0 + a(160.78)} dur={3.1} text="ДЕНЬ 1 = ГОД 4" size={120} y={84} /></>); };

// 16 — stem cells: us vs hydra
const S16: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(171.9) - a(164.5), C(-2.5, 0.5, 8.5, -3, 0, 0, 34), C(-3, 0.3, 6.5, -3, 0, 0, 32)], [d - (a(171.9) - a(164.5)), C(3, 0.4, 8.5, 3.2, 0, 0, 34), C(3.2, 0.3, 6.2, 3.2, 0, 0, 32)]]);
  const r = rnd(5);
  const dots = Array.from({ length: 40 }, () => [r(), r(), r(), r()]);
  return (<><Scene3D cam={cam} env="micro">
    {/* left: human, fading stem cells */}
    <Ball p={[-3, 0, -1]} r={[2.6, 2.2, 0.6]} c="#2a3a4a" o={0.35} />
    {dots.map((q, i) => { const alive = q[3] < 0.15 + 0.7 * (1 - sm(a(165.5), a(170), u)); return <Ball key={"h" + i} p={[-3 + (q[0] - 0.5) * 4.2, (q[1] - 0.5) * 3.6, -0.8 + q[2]]} r={0.14} c={alive ? "#ffd27a" : "#4a4a52"} e={alive ? "#ffb347" : undefined} ei={1.2} />; })}
    {/* right: hydra, always bright */}
    <Ball p={[3.2, 0, -1]} r={[2.6, 2.2, 0.6]} c="#2a4a3a" o={0.35} />
    {dots.map((q, i) => <Ball key={"g" + i} p={[3.2 + (q[0] - 0.5) * 4.2, (q[1] - 0.5) * 3.6, -0.8 + q[2]]} r={0.14 + 0.03 * Math.sin(s * 3 + i)} c="#9dff7a" e="#7aff50" ei={1.6} />)}
    <Motes s={s} n={90} box={[16, 7, 6]} size={0.04} color="#bfffe8" seed={24} />
  </Scene3D>
  <Pop s={s} t0={t0 + 0.4} dur={3.2} text="СТВОЛОВЫЕ КЛЕТКИ" size={120} y={14} />
  <Pop s={s} t0={t0 + a(166.6)} dur={4.2} text="У НАС" sub="С ВОЗРАСТОМ — МЕНЬШЕ" x={25} y={80} size={100} color="#ffd27a" />
  <Pop s={s} t0={t0 + a(171.9)} dur={2.4} text="У ГИДРЫ" sub="РАБОТАЮТ ВСЕГДА" x={75} y={80} size={100} color="#9dff7a" /></>); };

// 17 — the ship whose planks are replaced
const S17: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(-6, 3.2, 10, 0, 1.2, 0, 36), C(5, 2.8, 9, 0, 1.2, 0, 34)]]);
  const N = 14;
  return (<><Scene3D cam={cam} env="dusk">
    <Terrain c1="#20406a" c2="#2f5a8a" size={120} seg={30} y={-0.5} k={0.2} />
    <group position={[0, 0.1 + 0.08 * Math.sin(s), 0]} rotation={[0.02 * Math.sin(s * 0.8), 0.15, 0.03 * Math.sin(s)]}>
      <Box p={[0, 0.2, 0]} s={[8, 0.5, 2.0]} c="#4a3a2a" />
      {Array.from({ length: N }, (_, i) => { const t1 = a(174.8) + i * 0.38; const k = sm(t1, t1 + 0.7, u); const old = k < 0.5; return <Box key={i} p={[-3.6 + i * 0.55, 0.9, 0]} s={[0.46, 1.0, 2.1 + (1 - k) * (old ? 0 : 0)]} c={old ? "#6d4a2c" : "#c99a5a"} rot={[0, 0, (old ? 0 : 0)]} />; })}
      {Array.from({ length: N }, (_, i) => { const t1 = a(174.8) + i * 0.38; const k = sm(t1, t1 + 1.1, u); return k > 0.02 && k < 0.98 ? <Box key={"f" + i} p={[-3.6 + i * 0.55, 0.9 + k * 3, 2.3 * k]} s={[0.46, 1.0, 0.1]} c="#6d4a2c" rot={[k * 2.2, 0, k * 1.4]} /> : null; })}
      <Cyl p={[0, 3.3, 0]} r={0.08} h={4.8} c="#5a3a20" />
      <Box p={[0.9, 3.8, 0]} s={[1.8, 2.2, 0.05]} c="#f2ead2" />
    </group>
    <Motes s={s} n={60} box={[18, 6, 12]} center={[0, 3, 0]} size={0.05} color="#ffd9a0" seed={25} opacity={0.5} />
  </Scene3D>
  <Pop s={s} t0={t0 + 0.4} dur={3.5} text="ТЕЛО ОБНОВЛЯЕТСЯ НА ХОДУ" size={90} y={14} />
  <Pop s={s} t0={t0 + a(180.24)} dur={3.4} text="ТОТ ЖЕ КОРАБЛЬ — НИ ОДНОЙ СТАРОЙ ДОСКИ" size={70} y={84} /></>); };

// 18 — cut and sieve
const S18: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(186.9) - a(183.78), C(-3, 1.6, 6.8, 0, 1.0, 0, 34), C(-1.6, 1.4, 5.4, 0, 1.0, 0, 32)], [d - (a(186.9) - a(183.78)), C(0.5, 2.0, 7.8, 0, 1.1, 0, 34), C(0.4, 1.7, 6.0, 0, 1.0, 0, 32)]]);
  const cut = sm(a(185.0), a(185.4), u); const reg = sm(a(185.6), a(186.8), u);
  const sieve = sm(a(189.7), a(190.8), u); const asm = sm(a(190.8), a(192.5), u);
  return (<><Scene3D cam={cam} env="lab">
    <Box p={[0, -0.1, 0]} s={[14, 0.2, 7]} c="#6a7488" rough={0.5} />
    {u < a(189.0) && <><Hydra t={s} p={[-0.8 - 0.8 * cut, 0.0, 0]} s={1.0} grow={1 - 0.45 * cut * (1 - reg)} /><Hydra t={s + 1} p={[0.8 + 1.1 * cut * (1 - reg), 0, 0]} s={0.55 + 0.45 * reg} grow={cut * (0.4 + 0.6 * reg)} /></>}
    {u < a(185.2) && <Box p={[0, 1.0, 1.0]} s={[0.04, 1.2, 1.2]} c="#cfd8e6" metal={0.8} rot={[0.2, 0, 0.0]} />}
    {u >= a(189.0) && <>
      <Cyl p={[0, 2.4, 0]} r={1.4} h={0.12} c="#8a9ab0" rough={0.3} />
      <mesh position={[0, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.4, 0.07, 8, 30]} /><meshStandardMaterial color="#b0b8c8" metalness={0.7} roughness={0.3} /></mesh>
      {Array.from({ length: 24 }, (_, i) => { const q = rnd(i + 2); const fall = sm(a(189.7) + q() * 0.6, a(190.8) + q() * 0.6, u); return <CellM key={i} t={s} p={[(q() - 0.5) * 2 + (q() - 0.5) * 2.6 * asm, 2.3 - fall * 2.1 + asm * 0.0, (q() - 0.5) * 1.4]} s={0.12} color="#9dff7a" nuc="#2f7a30" o={0.7} />; })}
      {asm > 0.01 && <Hydra t={s} p={[0, 0, 0]} s={1.0} grow={asm} />}
    </>}
    <Motes s={s} n={60} box={[10, 5, 6]} center={[0, 2, 0]} size={0.04} seed={26} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(186.96)} dur={2.5} text="РАЗРЕЖЬ — ВЫРАСТЕТ" size={110} y={14} />
  <Pop s={s} t0={t0 + a(189.74)} dur={2.6} text="ЧЕРЕЗ СИТО — СОБЕРЁТСЯ" size={90} y={14} /></>); };

// 19 — FOXO: same switches, we press them weaker
const S19: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(197.2) - a(192.8), C(0, 0.8, 8, 0, 0, 0, 34), C(1.2, 0.4, 6, 0, 0, 0, 32)], [d - (a(197.2) - a(192.8)), C(-2, 1, 8, -1, 0.3, 0, 34), C(2.4, 1.1, 8, 1.2, 0.3, 0, 34)]]);
  return (<><Scene3D cam={cam} env="micro">
    <DNA t={s} p={[-2.3, 0, 0]} len={5} />
    <DNA t={s} p={[2.3, 0, 0]} len={5} c1="#ffd27a" c2="#ff9a6f" />
    {[0, 1, 2, 3, 4].map((i) => <group key={i}>
      <Ball p={[-3.2, -1.6 + i * 0.8, 0.8]} r={0.17} c="#9dff7a" e="#7aff50" ei={1.8} /><Ball p={[3.2, -1.6 + i * 0.8, 0.8]} r={0.17} c="#ffd27a" e="#ffb347" ei={i % 2 ? 0.4 : 1.1} />
    </group>)}
    <Motes s={s} n={90} box={[14, 7, 6]} size={0.04} color="#bfffe8" seed={27} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(194.2)} dur={2.8} text="ГЕН FOXO" size={190} y={14} />
  <Pop s={s} t0={t0 + a(197.2)} dur={1.5} text="ОН ЕСТЬ И У НАС" size={100} y={84} />
  <Pop s={s} t0={t0 + a(198.8)} dur={3.4} text="ОСОБЫЕ ВАРИАНТЫ — У СТОЛЕТНИХ" size={72} y={84} />
  <Pop s={s} t0={t0 + a(203.3)} dur={3.1} text="ТЕ ЖЕ КНОПКИ — НАЖИМАЮТСЯ СЛАБЕЕ" size={72} y={84} /></>); };

// 20 — the lobster legend: telomerase
const S20: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(219.7) ? 0 : 1;
  const cam = m === 0 ? shots(u, [[a(219.7), C(-5, 1.8, 7, 0, 0.5, 0, 36), C(-1.5, 1.5, 5.5, 0.5, 0.4, 0, 34)]]) : shots(u - a(219.7), [[d - a(219.7), C(0, 1.6, 8, 0, 0.4, 0, 34), C(1, 1.2, 5.5, 0, 0.3, 0, 30)]]);
  const tel = sm(a(224.6), a(225.5), u);
  return (<><Scene3D cam={cam} env="shallow">
    <Terrain c1="#7a6a4a" c2="#4a3d2a" size={60} seg={40} y={-0.3} k={0.5} h={seabed} />
    {m === 0 && <><Lobster t={s} p={[0, 0, 0]} s={0.9} rot={[0, 0.5, 0]} walk={kf(u, [[0, 1], [d, 1]])} />
      {[[-3, -2], [3, -1.5], [1, -4]].map(([x, z], i) => <Boulder key={i} p={[x, 0.2, z]} s={0.8 + i * 0.2} c="#59604f" seed={i + 7} />)}</>}
    {m === 1 && <group position={[0, 1.0, 0]}>
      {/* chromosome with end caps */}
      <Cyl p={[0, 0, 0]} r={0.28} h={2.6} c="#d2d9ea" rot={[0, 0, 0.5]} /><Cyl p={[0.2, 0, 0]} r={0.28} h={2.6} c="#bcc6e0" rot={[0, 0, -0.5]} />
      {[[-1.2, 1.2], [1.4, 1.2], [-1.4, -1.2], [1.2, -1.2]].map(([x, y], i) => <Ball key={i} p={[x * 0.62, y * 0.9, 0]} r={0.17 * (1 - 0.0 * tel)} c="#ffcf7a" e="#ffb347" ei={1.6} />)}
      <Ball p={[2.2 - 1.3 * tel, 1.4, 0.4]} r={0.32} c="#9dff7a" e="#7aff50" ei={1.4} />
    </group>}
    <Motes s={s} n={100} box={[14, 6, 8]} center={[0, 2, 0]} size={0.04} seed={28} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(209.6)} dur={2.6} text="«ОМАРЫ НЕ СТАРЕЮТ»" size={110} y={14} />
  <Pop s={s} t0={t0 + a(214.7)} dur={2.4} text="КРАСИВАЯ ЛЕГЕНДА" size={110} y={84} />
  <Pop s={s} t0={t0 + a(220.9)} dur={3.2} text="ТЕЛОМЕРАЗА" sub="ЧИНИТ КОНЧИКИ ХРОМОСОМ" size={150} y={14} /></>); };

// 21 — moulting trap
const S21: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(-3.5, 1.8, 6.5, 0, 0.6, 0, 36), C(2.5, 2.2, 6.5, 0, 0.5, 0, 34)]]);
  const size = kf(u, [[0, 0.55], [a(236.0), 1.3]]); const stuck = sm(a(241.2), a(242.2), u);
  const effort = kf(u, [[a(236.9), 0.1], [a(241.0), 1]]);
  return (<><Scene3D cam={cam} env="shallow">
    <Terrain c1="#7a6a4a" c2="#4a3d2a" size={60} seg={40} y={-0.3} k={0.5} h={seabed} />
    <Lobster t={s * (1 - stuck * 0.9)} p={[0, 0, 0]} s={size} rot={[0, 0.5 - stuck * 0.2, stuck * 0.08]} walk={1 - stuck} molt={stuck} />
    <Motes s={s} n={100} box={[14, 6, 8]} center={[0, 2, 0]} size={0.04} seed={29} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(234.2)} dur={2.8} text="РАСТЁТ — СБРАСЫВАЕТ ПАНЦИРЬ" size={80} y={14} />
  <Bars s={s} t0={t0 + a(236.9)} dur={7.0} x={110} y={760} rows={[{ label: "РАЗМЕР", v: size, max: 1.3, color: "#ffcf7a", text: "" }, { label: "ТЯЖЕСТЬ ЛИНЬКИ", v: effort, max: 1, color: "#ff5a5f", text: "" }]} />
  <Pop s={s} t0={t0 + a(247.64)} dur={1.0} text="" size={10} y={50} /></>); };

// 22 — George, 2009
const S22: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(254.8) ? 0 : 1;
  const cam = m === 0 ? shots(u, [[a(254.8), C(-3, 2.6, 7.5, 0, 1.4, 0, 36), C(0.5, 2.3, 5.8, 0.6, 1.3, 0, 32)]]) : shots(u - a(254.8), [[d - a(254.8), C(-3, 1.6, 6.5, 0, 0.5, 0, 34), C(2, 1.2, 6, 1, 0.4, 0, 32)]]);
  const free = sm(a(255.6), a(258.0), u);
  return (<><Scene3D cam={m === 0 ? cam : cam} env={m === 0 ? "lab" : "shallow"}>
    {m === 0 && <>
      <Box p={[0, -0.1, 0]} s={[14, 0.2, 8]} c="#7a5a3a" rough={0.5} />
      <Box p={[0, 3, -3.2]} s={[14, 6, 0.2]} c="#c9b89a" />
      <group position={[0, 0.2, 0]}><mesh position={[0, 1.0, 0]}><boxGeometry args={[3.6, 2.0, 2.2]} /><meshStandardMaterial color="#9fe2ff" transparent opacity={0.22} depthWrite={false} /></mesh>
        <Lobster t={s} p={[0, 0.15, 0]} s={0.7} rot={[0, 0.5, 0]} walk={0.6} /></group>
      <Person t={s} p={[kf(u, [[0, -4.5], [a(254.5), -1.4]]), 0, 2.0]} color="#f4f6fa" rot={[0, 1.0, 0]} walk={u < a(254.5) ? 0.6 : 0} />
    </>}
    {m === 1 && <>
      <Terrain c1="#7a6a4a" c2="#4a3d2a" size={60} seg={40} y={-0.3} k={0.5} h={seabed} />
      <Lobster t={s} p={[-1.8 + free * 4.0, 0, 0]} s={0.9} rot={[0, 0.5 + free * 0.4, 0]} walk={0.9} />
      <Jelly t={s} p={[-3, 2.5, -3]} s={0.7} /><Fish t={s} p={[3 - ((s * 0.4) % 6), 2.4, -3]} s={0.8} />
      <Motes s={s} n={100} box={[14, 6, 8]} center={[0, 2, 0]} size={0.04} seed={30} />
    </>}
  </Scene3D>
  <Card s={s} t0={t0 + 0.5} small="НЬЮ-ЙОРК · РЕСТОРАН" big="" dur={4.0} />
  <Pop s={s} t0={t0 + a(249.84)} dur={2.6} text="ДЖОРДЖ · ≈140 ЛЕТ" size={110} y={14} />
  <Pop s={s} t0={t0 + a(255.0)} dur={2.4} text="2009 · В ОКЕАН" size={130} y={14} />
  <Pop s={s} t0={t0 + a(258.64)} dur={0.9} text="ПОВЕЗЛО" size={130} y={84} /></>); };

// 23 — Greenland shark and radiocarbon
const S23: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(268.4) ? 0 : 1;
  const sx = kf(u, [[0, 9], [a(268.4), -5]]);
  const cam = m === 0 ? shots(u, [[a(268.4), C(0, 1.6, 9, 2, 0.4, 0, 34), C(0, 1.4, 8, -1, 0.3, 0, 34)]]) : shots(u - a(268.4), [[d - a(268.4), C(0, 0.6, 3.6, 0, 0, 0, 30), C(0, 0.2, 2.6, 0, 0, 0, 26)]]);
  return (<><Scene3D cam={cam} env="arctic">
    {m === 0 && <>
      <Terrain c1="#2c4a66" c2="#16304a" size={80} seg={40} y={-3} k={0.4} />
      <Shark t={s} p={[sx, 0.3, 0]} s={0.9} rot={[0, Math.PI, 0]} speed={0.9} />
      {Array.from({ length: 5 }, (_, i) => <Box key={i} p={[-9 + i * 5, 5, -6 - (i % 2) * 3]} s={[3 + (i % 3), 0.8, 2]} c="#cfe9ff" o={0.7} rough={0.2} />)}
      <Motes s={s} n={120} box={[16, 6, 8]} center={[0, 1, 0]} size={0.04} seed={31} />
    </>}
    {m === 1 && <group rotation={[0, s * 0.2, 0]}>
      <Ball p={[0, 0, 0]} r={1.0} c="#cfe9ff" e="#9dd2ff" ei={0.5} o={0.5} />
      {[0.8, 0.62, 0.46, 0.32, 0.2].map((r, i) => <Ball key={i} p={[0, 0, 0]} r={r} c={["#ffcf7a", "#ffb347", "#ff9a5a", "#ff7a5a", "#ff5a5f"][i]} e={["#ffcf7a", "#ffb347", "#ff9a5a", "#ff7a5a", "#ff5a5f"][i]} ei={0.25 + 0.15 * sm(a(268.4) + i * 0.7, a(268.4) + i * 0.7 + 1, u)} o={0.28} />)}
    </group>}
  </Scene3D>
  <Card s={s} t0={t0 + 0.4} small="ГРЕНЛАНДСКАЯ АКУЛА" big="" dur={3.4} />
  <Pop s={s} t0={t0 + a(265.5)} dur={2.6} text="2016 · РАДИОУГЛЕРОД" size={96} y={84} />
  <Stat s={s} t0={t0 + a(271.6)} dur={4.0} label="ВОЗРАСТ" value="≈ 400 ± 120" /></>); };

// 24 — born at the start of the Thirty Years' War
const S24: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(280.9), C(0, 2.4, 11, 0, 0.8, 0, 36), C(0, 2.2, 9, 0, 0.8, 0, 36)], [a(291.8) - a(280.9), C(-3, 1.4, 7, 2, 0.4, 0, 34), C(4, 1.4, 6, 5, 0.4, 0, 34)], [d - (a(291.8)), C(0, 1.8, 9.5, 2, 0.6, 0, 36), C(0, 1.8, 8, 2, 0.6, 0, 36)]]);
  const sx = kf(u, [[0, -6], [d, 7]]);
  return (<><Scene3D cam={cam} env="arctic">
    <Terrain c1="#2c4a66" c2="#16304a" size={80} seg={40} y={-3} k={0.4} />
    <Shark t={s} p={[sx, 0.2, 0]} s={0.9} rot={[0, 0, 0]} speed={0.6} />
    <group position={[0, 5.0, -4]}><Box p={[0, 0, 0]} s={[14, 0.06, 0.06]} c="#fff3dc" e="#fff3dc" ei={0.7} />
      {[1618, 1700, 1800, 1900, 2000].map((y, i) => <group key={y}><Box p={[-6 + i * 3, 0.2, 0]} s={[0.06, 0.4, 0.06]} c="#fff3dc" e="#fff3dc" /></group>)}
      <Ball p={[-6 + kf(u, [[a(278.0), 0], [a(280.9), 0.0], [d, 12]]), 0.12, 0]} r={0.16} c="#ffcf7a" e="#ffb347" ei={2} /></group>
    <Person t={s} p={[4.2, -2.4, 0]} s={0.001} />
    <Motes s={s} n={100} box={[16, 6, 8]} center={[0, 1, 0]} size={0.04} seed={32} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(276.4)} dur={4.0} text="РОДИЛАСЬ В 1618" sub="НАЧАЛАСЬ ТРИДЦАТИЛЕТНЯЯ ВОЙНА" size={110} y={14} />
  <Stat s={s} t0={t0 + a(287.3)} dur={3.7} label="РОСТ" value="1 см / год" />
  <Stat s={s} t0={t0 + a(293.0)} dur={4.4} label="ВЗРОСЛАЯ В" value="≈ 150 лет" /></>); };

// 25 — poisonous meat
const S25: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(-2, 1.4, 6, 1.5, 0.3, 0, 34), C(1.5, 1.2, 4.8, 1.5, 0.3, 0, 30)]]);
  return (<><Scene3D cam={cam} env="arctic">
    <Terrain c1="#2c4a66" c2="#16304a" size={60} seg={30} y={-2.5} k={0.4} />
    <Shark t={s} p={[2.6, 0, 0]} s={0.55} speed={0.8} />
    <Fish t={s} p={[-1.2 - ((s * 0.3) % 1) * 1.0, 0.6, 1.0]} s={0.9} rot={[0, Math.PI, 0]} color="#c07a3a" mouth={1} />
    <Motes s={s} n={90} box={[12, 5, 6]} size={0.04} seed={33} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(298.1)} dur={3.0} text="МЯСО ЯДОВИТО" sub="МНОГО МОЧЕВИНЫ" size={130} y={14} />
  <Pop s={s} t0={t0 + a(301.7)} dur={1.8} text="ХИЩНИКИ ОТВОРАЧИВАЮТСЯ" size={78} y={84} /></>); };

// 26 — Jonathan, St Helena, 1832
const grass = (x: number, z: number) => 0.5 * (fbm(x * 0.05, z * 0.05) - 0.5);
const Island: React.FC<{ s: number }> = ({ s }) => (<>
  <Terrain c1="#4f8a3a" c2="#8aa84a" size={200} seg={90} h={grass} k={0.25} />
  {Array.from({ length: 30 }, (_, i) => { const r = rnd(i + 40); const x = (r() - 0.5) * 60, z = -6 - r() * 30; return <Ball key={i} p={[x, 0.5, z]} r={[1.2 + r(), 1.0 + r() * 0.5, 1.2 + r()]} c="#3a6a2f" rough={0.9} />; })}
  <Box p={[-6, 1.4, -8]} s={[4, 2.8, 3]} c="#efe6cc" /><Box p={[-6, 3.2, -8]} s={[4.6, 0.6, 3.6]} c="#8a4a3a" rot={[0, 0, 0]} />
  <Cyl p={[8, 3, -9]} r={0.05} h={6} c="#ddd" /><Box p={[8.5, 5.4, -9]} s={[1.2, 0.7, 0.04]} c="#c9253a" />
  <Motes s={s} n={40} box={[30, 4, 20]} center={[0, 2, -4]} size={0.05} color="#ffe7b0" seed={35} />
</>);
const S26: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(309.8) - a(303.66), C(-1, 1.4, 6.5, 2, 0.9, 0, 36), C(2.4, 1.2, 5.5, 3.2, 0.9, 0, 34)], [d - (a(309.8) - a(303.66)), C(3, 0.8, 4.2, 4.5, 0.7, 0, 32), C(6.5, 1.0, 5.5, 5.5, 0.7, 0, 30)]]);
  const x = kf(u, [[0, 1.0], [d, 5.6]]);
  return (<><Scene3D cam={cam} env="dusk"><Island s={s} /><Tortoise t={s} p={[x, 0, 0]} s={1.0} walk={0.9} /></Scene3D>
  <Card s={s} t0={t0 + 0.4} small="ОСТРОВ СВЯТОЙ ЕЛЕНЫ" big="ДЖОНАТАН" dur={4.5} />
  <Pop s={s} t0={t0 + a(309.86)} dur={3.6} text="ВЫЛУПИЛАСЬ ≈ 1832" sub="ЕЩЁ ДО ИЗОБРЕТЕНИЯ ФОТОГРАФИИ" size={110} y={14} /></>); };

// 27 — governors, wars, smartphones, carrots
const S27: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(328.9) ? 0 : 1;
  const cam = m === 0 ? shots(u, [[a(328.9), C(-4, 1.4, 7, 1.5, 0.9, 0, 36), C(1, 1.3, 6, 2.5, 0.9, 0, 34)]]) : shots(u - a(328.9), [[d - a(328.9), C(3.6, 0.9, 3.6, 3.0, 0.5, 0, 32), C(3.6, 0.7, 2.6, 3.2, 0.5, 0, 28)]]);
  return (<><Scene3D cam={cam} env="dusk"><Island s={s} />
    <Tortoise t={s} p={[2.2, 0, 0]} s={1.0} walk={m === 0 ? 0.3 : 0} eat={m === 1 ? 0.8 : 0} />
    {m === 0 && Array.from({ length: 8 }, (_, i) => <Person key={i} t={s} p={[-5 + ((s * 0.9 + i * 2.6) % 20), 0, 2.4 + (i % 2) * 0.6]} color={["#6a2a2a", "#2a4a6a", "#4a4a2a", "#5a3a6a"][i % 4]} walk={0.5} s={0.95} rot={[0, 1.5, 0]} />)}
    {m === 1 && <><Carrot t={s} p={[4.8, 0.2, 0.3]} s={1.4} rot={[0, 0.4, 0]} /><Cucumber t={s} p={[4.8, 0.2, -0.4]} s={1.4} /></>}
  </Scene3D>
  <Pop s={s} t0={t0 + a(322.6)} dur={3.4} text="ДЕСЯТКИ ГУБЕРНАТОРОВ" size={100} y={14} />
  <Pop s={s} t0={t0 + a(325.0)} dur={3.7} text="2 МИРОВЫЕ ВОЙНЫ" sub="ПАРОВОЗЫ → СМАРТФОНЫ" size={100} y={84} />
  <Pop s={s} t0={t0 + a(329.0)} dur={3.4} text="ПОЧТИ СЛЕПАЯ" sub="КОРМЯТ С РУК" size={110} y={14} />
  <Pop s={s} t0={t0 + a(336.9)} dur={3.4} text="НИКУДА НЕ ТОРОПЯСЬ" size={110} y={84} /></>); };

// 28 — the quahog Ming
const S28: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(347.9) ? 0 : u < a(358.2) ? 1 : 2;
  const cam = m === 0 ? shots(u, [[a(347.9), C(-5, 3, 10, 0, 1.0, 0, 36), C(-1, 2.2, 7, 0, 0.8, 0, 34)]])
    : m === 1 ? shots(u - a(347.9), [[a(358.2) - a(347.9), C(-1.6, 1.6, 3.4, 0, 0.4, 0, 32), C(1.8, 1.4, 3.0, 0, 0.4, 0, 30)]])
    : shots(u - a(358.2), [[d - a(358.2), C(0, 1.6, 6.6, 0, 1.2, 0, 34), C(0, 1.5, 5.4, 0, 1.2, 0, 32)]]);
  const cx = kf(u, [[0, 0], [d, 0]]);
  return (<><Scene3D cam={cam} env={m === 0 ? "arctic" : "deep"}>
    <Terrain c1="#6a6a6a" c2="#3a3a40" size={60} seg={40} y={m === 0 ? -1 : -0.4} k={0.5} />
    {m === 0 && <><Box p={[0, 3.6, -1]} s={[7, 0.5, 2.6]} c="#d6d9de" rot={[0, 0.2, 0.03 * Math.sin(s)]} /><Cyl p={[1.0, 2.4, -1]} r={0.05} h={2.4} c="#444" /><Box p={[0.8, 1.4, -1]} s={[1.2, 0.5, 1.0]} c="#6b7480" rot={[0, 0, 0.0]} /></>}
    <Clam t={s} p={[cx, 0.0, 0]} s={1.5} open={m === 2 ? 0 : 0} rot={[0, 0.2 + u * 0.05, 0]} />
    <Motes s={s} n={100} box={[12, 6, 8]} size={0.04} seed={36} />
  </Scene3D>
  <Card s={s} t0={t0 + a(342.8)} small="ИСЛАНДИЯ · 2006" big="МОЛЛЮСК" dur={4.4} />
  <Pop s={s} t0={t0 + a(352.7)} dur={3.4} text="КОЛЬЦА, КАК НА СРЕЗЕ ДЕРЕВА" size={78} y={84} />
  <Stat s={s} t0={t0 + a(355.6)} dur={3.4} label="ВОЗРАСТ" value="507 лет" />
  <Pop s={s} t0={t0 + a(358.3)} dur={3.2} text="РОДИЛСЯ ≈ 1499" sub="КОЛУМБ ТОЛЬКО ВЕРНУЛСЯ ИЗ ПЛАВАНИЙ" size={100} y={14} />
  <Pop s={s} t0={t0 + a(364.8)} dur={3.4} text="НАЗВАЛИ «МИН»" sub="В ЧЕСТЬ КИТАЙСКОЙ ДИНАСТИИ" size={100} y={14} /></>); };

// 29 — Ming died for the research
const S29: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(0, 1.8, 6.4, 0, 0.3, 0, 34), C(0, 1.2, 4.2, 0, 0.1, 0, 30)]]);
  const open = sm(a(371.8), a(373.0), u) * (1 - sm(a(374.6), a(376.0), u));
  return (<><Scene3D cam={cam} env="lab">
    <Box p={[0, -0.1, 0]} s={[12, 0.2, 6]} c="#6a7488" rough={0.5} />
    <Clam t={s} p={[0, 0.2, 0]} s={1.4} open={open} rot={[0, 0.3, 0]} />
    <Motes s={s} n={50} box={[8, 4, 5]} center={[0, 2, 0]} size={0.04} color="#fff" seed={37} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(371.76)} dur={2.2} text="РАКОВИНУ ВСКРЫЛИ" size={120} y={14} />
  <Pop s={s} t0={t0 + a(373.44)} dur={1.6} text="МИН ПОГИБ" size={180} y={50} />
  <Pop s={s} t0={t0 + a(377.7)} dur={3.4} text="ПЕРЕЖИЛ 5 ВЕКОВ — НЕ ПЕРЕЖИЛ ЛЮБОПЫТСТВА" size={64} y={14} />
  <Pop s={s} t0={t0 + a(381.1)} dur={3.9} text="ПОБЕДИЛ ВРЕМЯ — ПРОИГРАЛ ИССЛЕДОВАНИЕ" size={66} y={84} />
  <AbsoluteFill style={{ background: "#000", opacity: 0.35 * sm(a(374.0), a(376.0), u) }} /></>); };

export const ACT2: SceneDef[] = [
  { id: 13, t0: 142.26, t1: 146.32, C: S13 }, { id: 14, t0: 146.32, t1: 157.22, C: S14 }, { id: 15, t0: 157.22, t1: 164.52, C: S15 }, { id: 16, t0: 164.52, t1: 174.4, C: S16 },
  { id: 17, t0: 174.4, t1: 183.78, C: S17 }, { id: 18, t0: 183.78, t1: 192.8, C: S18 }, { id: 19, t0: 192.8, t1: 206.56, C: S19 }, { id: 20, t0: 206.56, t1: 229.6, C: S20 },
  { id: 21, t0: 229.6, t1: 245.48, C: S21 }, { id: 22, t0: 245.48, t1: 259.62, C: S22 }, { id: 23, t0: 259.62, t1: 276.16, C: S23 }, { id: 24, t0: 276.16, t1: 297.98, C: S24 },
  { id: 25, t0: 297.98, t1: 303.66, C: S25 }, { id: 26, t0: 303.66, t1: 322.4, C: S26 }, { id: 27, t0: 322.4, t1: 340.54, C: S27 }, { id: 28, t0: 340.54, t1: 371.76, C: S28 },
  { id: 29, t0: 371.76, t1: 385.42, C: S29 },
];
void Rays; void Glow; void Tube; void clamp; void Clock; void Flask;
