// Act 4: Henrietta Lacks / HeLa, the switch against cancer, closing (11:20 – end)
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene3D, SP, C, shots, Motes, Ball, Box, Cyl, Tube, Glow, sm, kf, Terrain, SceneDef, fbm } from "../lib/core";
import { Card } from "../kit/Overlays";
import { Pop, Stat } from "../kit/Overlays2";
import { rnd } from "../kit/util";
import { Jelly, Hydra, Shark, Lobster, Tardigrade, CellM, Clam, Fish } from "../models/sea";
import { Clock, Person, DNA, MoleRat, Aspen, Ship, Boulder, Flask, Microscope } from "../models/land";

export const END = 855.7;
const T = (p: SP) => { const t0 = p.s - p.u; return { t0, a: (t: number) => t - t0 }; };
const Room: React.FC<{ wall?: string }> = ({ wall = "#c9c3b4" }) => (<><Box p={[0, -0.1, 0]} s={[20, 0.2, 12]} c="#7b8696" rough={0.6} /><Box p={[0, 3.5, -4]} s={[20, 8, 0.2]} c={wall} /></>);

// 46 — Baltimore, 1951
const S46: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(685.5) - a(680.02), C(-5, 2.8, 8, 0, 1.0, 0, 36), C(-2.4, 2.4, 6.2, 0, 1.0, 0, 34)], [a(689.8) - a(685.5), C(3, 2.2, 5.4, 0.6, 1.2, 0, 34), C(1.6, 2.0, 4.6, 0.6, 1.2, 0, 32)], [d - (a(689.8) - a(680.02)), C(0, 3.6, 5.0, 0, 0.8, 0, 36), C(0, 3.0, 3.6, 0, 0.9, 0, 32)]]);
  return (<><Scene3D cam={cam} env="lab"><Room wall="#9aa8a4" />
    <Box p={[0, 0.7, 0]} s={[3.4, 0.5, 1.6]} c="#e9eef2" /><Box p={[-1.6, 0.85, 0]} s={[0.1, 0.9, 1.6]} c="#8a9aa8" />
    <Person t={s} p={[-1.3, 1.0, 0.1]} s={0.9} color="#c9d6e8" lie rot={[0, 0, 0]} skin="#a0715a" />
    <Person t={s} p={[1.0, 0, 1.3]} s={1.0} color="#f4f6fa" rot={[0, -0.6, 0]} />
    <Cyl p={[0.6, 1.2, 0.4]} r={0.2} h={0.05} c="#d6efff" o={0.6} />
    <Box p={[3.4, 3, -3.8]} s={[1.6, 1.2, 0.1]} c="#fff" /><Clock p={[3.4, 3, -3.7]} s={0.5} ang={s * 0.3} glow="#888" />
  </Scene3D>
  <Card s={s} t0={t0 + 0.8} small="БАЛТИМОР · БОЛЬНИЦА" big="1951" dur={4.5} />
  <Pop s={s} t0={t0 + a(681.66)} dur={3.8} text="ГЕНРИЕТТА ЛАКС · 31 ГОД" sub="РАК ШЕЙКИ МАТКИ" size={100} y={84} />
  <Pop s={s} t0={t0 + a(687.9)} dur={1.6} text="БЕЗ ЕЁ СОГЛАСИЯ" size={110} y={14} />
  <Pop s={s} t0={t0 + a(689.8)} dur={1.5} text="ТОГДА ТАК ДЕЛАЛИ" size={100} y={84} /></>); };

const Dish: React.FC<{ s: number; n: number; r: number; t0: number }> = ({ s, n, r }) => {
  const rr = rnd(3);
  return (<><Cyl p={[0, 0, 0]} r={r} h={0.12} c="#d6efff" o={0.35} seg={40} /><Cyl p={[0, 0.07, 0]} r={r * 0.94} h={0.04} c="#ff9ab5" o={0.45} seg={40} />
    {Array.from({ length: n }, (_, i) => { const an = rr() * 6.28, q = Math.sqrt(rr()) * r * 0.85; return <CellM key={i} t={s + i} p={[Math.cos(an) * q, 0.28, Math.sin(an) * q]} s={0.22} color="#ffcf7a" nuc="#b3541e" o={0.6} />; })}</>);
};
// 47 — cells do not die: HeLa
const S47: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const n = Math.round(kf(u, [[a(692.9), 3], [a(694.4), 3], [a(696.4), 14], [a(700.8), 60]]));
  const cam = shots(u, [[d, C(0, 6, 5.2, 0, 0, 0, 36), C(0, 4.2, 3.4, 0, 0, 0, 32)]]);
  return (<><Scene3D cam={cam} env="micro"><Box p={[0, -0.2, 0]} s={[12, 0.2, 12]} c="#10303a" /><Dish s={s} n={n} r={3.2} t0={t0} /><Motes s={s} n={60} box={[8, 4, 8]} center={[0, 2, 0]} size={0.03} color="#bfffe8" seed={52} /></Scene3D>
  <Pop s={s} t0={t0 + a(692.98)} dur={1.6} text="СТРАННОЕ" size={130} y={14} />
  <Pop s={s} t0={t0 + a(694.34)} dur={2.2} text="КЛЕТКИ НЕ УМИРАЮТ" size={110} y={14} />
  <Pop s={s} t0={t0 + a(696.6)} dur={3.2} text="ДЕЛЯТСЯ СНОВА И СНОВА" size={90} y={84} />
  <Card s={s} t0={t0 + a(697.3)} small="ПЕРВАЯ БЕССМЕРТНАЯ ЛИНИЯ" big="HeLa" dur={4.6} /></>); };

// 48 — what HeLa did
const S48: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(709.84) - a(705.88), C(-6, 3, 12, 0, 1.0, 0, 38), C(-2, 2.4, 10, 0.5, 1.0, 0, 36)], [a(716.88) - a(709.84), C(-2, 3.0, 12, 4, 1.6, 0, 38), C(4, 3.4, 12, 6, 2.0, 0, 38)], [a(721.2) - a(716.88), C(8, 2.0, 7, 8, 1.4, 0, 34), C(9, 3.0, 8, 9, 2.4, 0, 34)], [d - (a(721.2) - a(705.88)), C(12, 2.0, 9, 14, 1.4, 0, 36), C(15, 2.0, 8, 15, 1.4, 0, 34)]]);
  const years = Math.round(kf(u, [[a(705.9), 0], [a(709.0), 70]]));
  const pile = sm(a(710.5), a(714.0), u);
  const rocket = sm(a(719.8), a(723.0), u);
  return (<><Scene3D cam={cam} env="lab"><Room />
    <Ship t={s} p={[3.5, 0, -2.6]} s={0.55} rot={[0, 0.3, 0]} />
    <Ball p={[3.8, 0.5, 1.4]} r={[2.4 * pile + 0.01, 1.6 * pile + 0.01, 2.0 * pile + 0.01]} c="#ffcf7a" e="#ffb347" ei={0.35} o={0.9} rough={0.6} />
    <Cyl p={[8.0, 1.6, 0]} r={0.5} h={3.2} c="#f4f6fa" /><Cyl p={[8.0, 3.8, 0]} r={0.02} r2={0.5} h={1.2} c="#e44" seg={20} />
    <Ball p={[8.0, 5.5 * rocket + 0.2, 0]} r={0.001} c="#fff" />
    <Cyl p={[11.0, 1.2, 0]} r={0.28} h={2.4} c="#d6efff" o={0.5} /><Cyl p={[11.0, 2.8, 0]} r={0.03} h={1.2} c="#aab" />
    {[0, 1, 2].map((i) => <Ball key={i} p={[13.4 + i * 0.9, 1.0 + 0.3 * Math.sin(s + i), 0.4 * i]} r={0.45} c="#9dff7a" e="#7aff50" ei={0.6} />)}
    <Flask p={[0, 1.0, 1.4]} s={1.4} liquid="#ffcf7a" level={0.7} />
  </Scene3D>
  <Stat s={s} t0={t0 + a(705.9)} dur={3.8} label="ЖИВЫ" value={`${years}+ лет`} />
  <Pop s={s} t0={t0 + a(709.84)} dur={3.0} text="≈ 50 МЛН ТОНН" sub="ЕСЛИ СОБРАТЬ ВСЕ КЛЕТКИ HeLa" size={140} y={14} />
  <Pop s={s} t0={t0 + a(716.88)} dur={2.4} text="ВАКЦИНА ОТ ПОЛИО" size={100} y={84} />
  <Pop s={s} t0={t0 + a(719.76)} dur={1.5} text="В КОСМОС" size={120} y={14} />
  <Pop s={s} t0={t0 + a(721.24)} dur={2.7} text="РАК · ВИРУСЫ · ЛЕКАРСТВА" size={90} y={84} />
  <Pop s={s} t0={t0 + a(724.46)} dur={3.2} text="СЕМЬЯ УЗНАЛА — СПУСТЯ ДЕСЯТИЛЕТИЯ" size={72} y={14} /></>); };

// 49 — telomerase = same enzyme as the lobster: cancer
const S49: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(735.7) - a(727.78), C(0, 0.8, 8, 0, 0, 0, 36), C(0.5, 0.4, 5.5, 0, 0, 0, 34)], [d - (a(735.7) - a(727.78)), C(-4, 1.8, 8, -3, 0.8, 0, 36), C(-1, 1.4, 6.5, 0, 0.9, 0, 34)]]);
  const tumor = sm(a(738.8), a(741.0), u);
  return (<><Scene3D cam={cam} env="micro">
    {u < a(735.7) && <><CellM t={s} p={[0, 0, 0]} s={1.5} color="#ffcf7a" nuc="#b3541e" o={0.5} />
      <Ball p={[0.1, 0.05, 0.5]} r={0.35 + 0.05 * Math.sin(s * 5)} c="#9dff7a" e="#7aff50" ei={sm(a(729.0), a(731.0), u) * 2.2} /></>}
    {u >= a(735.7) && <><Lobster t={s} p={[-3.2, -0.9, 0]} s={0.55} rot={[0, 0.4, 0]} />
      {Array.from({ length: 12 }, (_, i) => { const r = rnd(i + 7); return <CellM key={i} t={s + i} p={[(r() - 0.5) * 4 * (0.3 + tumor), (r() - 0.5) * 3 * (0.3 + tumor) + 0.8, (r() - 0.5) * 2]} s={0.35 + 0.25 * tumor} color="#ff7a7a" nuc="#7a1010" o={0.6} glowNuc />; })}</>}
    <Motes s={s} n={80} box={[14, 7, 6]} size={0.04} color="#bfffe8" seed={53} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(727.9)} dur={2.5} text="И ВОТ ГЛАВНОЕ" size={120} y={14} />
  <Pop s={s} t0={t0 + a(731.0)} dur={4.4} text="ТЕЛОМЕРАЗА РАБОТАЕТ ВСЕГДА" size={90} y={84} />
  <Pop s={s} t0={t0 + a(733.9)} dur={1.9} text="ТОТ ЖЕ ФЕРМЕНТ, ЧТО У ОМАРА" size={72} y={14} />
  <Pop s={s} t0={t0 + a(737.92)} dur={3.4} text="БЕССМЕРТНОЕ ИЗ ЧЕЛОВЕКА — ЭТО РАК" size={72} y={84} /></>); };

// 50 — the switch is a defence against cancer
const S50: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(747.9) - a(741.28), C(0, 2.0, 10, 0, 1.6, 0, 36), C(0, 1.8, 7.6, 0, 1.6, 0, 34)], [d - (a(747.9) - a(741.28)), C(-3, 2.4, 8, 1, 1.6, 0, 36), C(3, 2.0, 7, 1, 1.6, 0, 34)]]);
  const lever = kf(u, [[0, -0.6], [a(745.6), -0.6], [a(746.4), 0.6]]);
  return (<><Scene3D cam={cam} env="night"><Terrain c1="#0a0f22" c2="#1a2144" size={60} seg={20} />
    <Box p={[0, 2.2, -1]} s={[5, 5, 0.4]} c="#26335e" rough={0.4} /><Cyl p={[0, 2.2, -0.7]} r={1.1} h={0.2} c="#14203a" rot={[Math.PI / 2, 0, 0]} />
    <group position={[0, 2.2, -0.5]} rotation={[0, 0, lever]}><Cyl p={[0, 0.8, 0]} r={0.12} h={1.6} c="#ffcf7a" e="#ffb347" ei={0.6} /><Ball p={[0, 1.7, 0]} r={0.28} c="#ff5a5f" e="#ff2a35" ei={1.0} /></group>
    <Cyl p={[3.6, 2.2, -0.7]} r={1.1} h={0.2} c="#2f7a8a" rot={[Math.PI / 2, 0, 0]} seg={6} />
    <Glow pos={[3.6, 2.2, -0.4]} r={2.4} color="#7fe8c6" a={0.1} />
    <Motes s={s} n={60} box={[14, 7, 6]} center={[0, 3, 0]} color="#7f93d8" size={0.04} opacity={0.5} seed={54} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(741.4)} dur={3.5} text="ПОЧЕМУ МЫ НЕ ЖИВЁМ ВЕЧНО?" size={96} y={12} />
  <Pop s={s} t0={t0 + a(745.4)} dur={3.4} text="ВЫКЛЮЧАТЕЛЬ СТАРЕНИЯ" sub="СТОИТ НЕ ПО ОШИБКЕ" size={110} y={84} x={30} />
  <Pop s={s} t0={t0 + a(750.8)} dur={1.6} text="ОН — ЗАЩИТА ОТ РАКА" size={100} y={12} x={72} color="#7fe8c6" /></>); };

// 51 — jellyfish, hydra, mole rat dealt with both dangers; we did not
const S51: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(0, 1.6, 12, 0, 1.2, 0, 36), C(0, 1.6, 10, 0, 1.2, 0, 36)]]);
  const sh = sm(a(757.2), a(758.2), u);
  return (<><Scene3D cam={cam} env="void"><Terrain c1="#10152e" c2="#1d2850" size={80} seg={20} />
    <Jelly t={s} p={[-4.0, 1.8, 0]} s={0.8} /><Hydra t={s} p={[-0.6, 0, 0]} s={1.1} /><MoleRat t={s} p={[2.4, 0, 0]} s={0.8} walk={0.3} />
    {[-4, -0.6, 2.8].map((x, i) => <Cyl key={i} p={[x, 0.05, 0]} r={1.4} h={0.1} c="#2f7a8a" seg={30} e="#7fe8c6" ei={0.3} />)}
    <Person t={s} p={[6.2, 0, 0]} s={1.0} color="#8a8a96" age={1} />
    <Cyl p={[6.2, 2.4, 0.2]} r={0.7} h={0.06} c="#ff5a5f" e="#ff2a35" ei={0.5 * (1 - sh)} o={0.5} rot={[Math.PI / 2, 0, 0]} /></Scene3D>
  <Pop s={s} t0={t0 + a(752.8)} dur={4.2} text="ОБЕ ОПАСНОСТИ — РЕШЕНЫ" sub="СТАРЕНИЕ + РАК" size={96} y={12} />
  <Pop s={s} t0={t0 + a(757.2)} dur={1.5} text="МЫ — НЕТ" size={160} y={50} />
  <Pop s={s} t0={t0 + a(759.0)} dur={1.0} text="ПОКА." size={200} y={50} color="#ffcf7a" /></>); };

// 52 — back to the start
const S52: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(765.8) - a(760.0), C(0, 1.0, 7, 0, 0.5, 0, 34), C(0, 1.0, 4.8, 0, 0.5, 0, 30)], [d - (a(765.8) - a(760.0)), C(2.5, 0.8, 6.5, 0, 0.5, 0, 32), C(-1.5, 0.8, 5.0, 0, 0.5, 0, 32)]]);
  return (<><Scene3D cam={cam} env="deep" fogD={0.05}><Jelly t={s} p={[0, 0.2, 0]} s={1.0} /><Motes s={s} n={140} box={[12, 7, 8]} size={0.04} seed={55} />
    {u > a(767.5) && <Ball p={[2.6, 0.6, 0]} r={0.55 * sm(a(767.5), a(769.0), u)} c="#ff3a4a" e="#ff1a2a" ei={1.2} o={0.9} />}</Scene3D>
  <Pop s={s} t0={t0 + a(760.0)} dur={2.5} text="ВЕРНЁМСЯ К НАЧАЛУ" size={120} y={14} />
  <Pop s={s} t0={t0 + a(761.46)} dur={2.4} text="МЕДУЗА, КОТОРАЯ СТАНОВИТСЯ МЛАДЕНЦЕМ" size={70} y={84} />
  <Pop s={s} t0={t0 + a(766.08)} dur={1.2} text="И ВЫ ЗНАЕТЕ ЦЕНУ" size={100} y={14} />
  <Pop s={s} t0={t0 + a(767.48)} dur={3.4} text="ЕЙ — ВЕЧНОСТЬ. НАМ — ОПУХОЛЬ" size={80} y={84} /></>); };

// 53 — scientists study them
const S53: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const xs = [-9, -3, 3, 9]; const cx = kf(u, [[0, 0], [a(775.7), -9], [a(778.1), -3], [a(780.7), 3], [a(782.9), 9], [a(786.0), 0], [d, 0]]);
  const wide = sm(a(785.8), a(787.0), u) * (1 - sm(a(790.0), a(791.0), u)) * 0;
  const cam = C(cx, 2.0, 8.5 + 3 * wide, cx, 1.2, 0, 36);
  return (<><Scene3D cam={cam} env="lab"><Room />
    {xs.map((x, i) => <Cyl key={i} p={[x, 0.1, 0]} r={1.6} h={0.2} c="#3a4a6a" rough={0.4} />)}
    <DNA t={s} p={[xs[0], 1.8, 0]} s={0.5} /><Hydra t={s} p={[xs[1], 0.2, 0]} s={0.9} /><Shark t={s} p={[xs[2], 1.6, 0]} s={0.38} rot={[0, 0.5, 0]} /><Tardigrade t={s} p={[xs[3], 0.6, 0]} s={0.55} />
    <Person t={s} p={[-7, 0, 3]} s={1.0} color="#f4f6fa" rot={[0, 0.6, 0]} /><Person t={s} p={[1, 0, 3.2]} s={0.98} color="#f4f6fa" rot={[0, -0.4, 0]} age={1} /><Microscope p={[5.5, 0, 2.6]} s={1.0} />
    <Jelly t={s} p={[xs[0] + 0.0, 3.2, 0]} s={0.5} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(772.7)} dur={3.2} text="КАЖДЫЙ НАШЁЛ СВОЙ СПОСОБ" size={90} y={12} />
  <Pop s={s} t0={t0 + a(775.7)} dur={2.4} text="ПЕРЕПИСАТЬ КЛЕТКИ" size={90} y={84} /><Pop s={s} t0={t0 + a(778.1)} dur={2.4} text="ОБНОВЛЯТЬ ТЕЛО" size={90} y={84} />
  <Pop s={s} t0={t0 + a(780.7)} dur={2.2} text="РАСТИ МЕДЛЕННО" size={90} y={84} /><Pop s={s} t0={t0 + a(782.9)} dur={2.5} text="НЫРНУТЬ В ПАУЗУ" size={90} y={84} />
  <Pop s={s} t0={t0 + a(783.48)} dur={3.4} text="НИ ОДИН — НЕ ПОДХОДИТ НАМ ЦЕЛИКОМ" size={64} y={12} />
  <Pop s={s} t0={t0 + a(786.8)} dur={4.4} text="УЧЁНЫЕ ИЗУЧАЮТ ЕГО УЖЕ СЕГОДНЯ" size={72} y={12} /></>); };

// 54 — a better old age; three homes
const S54: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(795.0) ? 0 : 1;
  const cam = m === 0 ? shots(u, [[a(795.0) - a(791.3), C(-3, 2.0, 7, 0, 1.4, 0, 36), C(0, 1.8, 5.6, 1, 1.4, 0, 34)]]) : shots(u - a(795.0), [[d - a(795.0), C(-9, 2.6, 10, -9, 1.2, 0, 38), C(9, 2.6, 10, 9, 1.2, 0, 38)]]);
  const wx = [-9, 0, 9];
  return (<><Scene3D cam={cam} env={m === 0 ? "day" : "void"}>
    {m === 0 && <><Terrain c1="#5f9a3a" c2="#8ab84a" size={120} seg={50} h={(x, z) => 0.5 * (fbm(x * 0.06, z * 0.06) - 0.5)} k={0.3} />
      {Array.from({ length: 12 }, (_, i) => <Aspen key={i} t={s} p={[-9 + i * 1.8, 0, -4 - (i % 3)]} h={4 + (i % 4) * 0.5} leaf="#6fba3a" />)}
      <Person t={s} p={[kf(u, [[0, -3], [a(795.0), 2.5]]), 0, 0]} s={1.0} color="#c9853a" walk={1} age={1} rot={[0, 1.57, 0]} /></>}
    {m === 1 && <><Terrain c1="#10152e" c2="#1d2850" size={80} seg={20} />
      {wx.map((x, i) => <Box key={i} p={[x, 2.2, -1]} s={[7.5, 4.6, 0.2]} c={["#2f7a5a", "#1a4a7a", "#6a4526"][i]} o={0.3} />)}
      <Terrain c1="#2f7a5a" c2="#4aa070" size={7} seg={6} y={0.05} /><Hydra t={s} p={[-9, 0.1, 0]} s={1.2} /><Jelly t={s} p={[0, 2.4, 0]} s={0.9} /><Shark t={s} p={[0.2, 0.9, -0.3]} s={0.3} /><MoleRat t={s} p={[9, 0.1, 0]} s={0.9} walk={0.3} /></>}
    <Motes s={s} n={80} box={[26, 8, 10]} center={[0, 3, 0]} size={0.05} color="#ffe7b0" seed={56} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(791.5)} dur={3.4} text="НЕ РАДИ ВЕЧНОСТИ — РАДИ ПРОСТОГО" size={76} y={12} />
  <Stat s={s} t0={t0 + a(792.6)} dur={2.4} label="ПОСЛЕДНИЕ" value="40 лет" />
  <Pop s={s} t0={t0 + a(793.2)} dur={1.8} text="НЕ В БОЛЬНИЦЕ" size={110} y={84} />
  <Pop s={s} t0={t0 + a(795.0)} dur={2.6} text="В ПРУДУ" size={120} y={14} x={20} /><Pop s={s} t0={t0 + a(797.4)} dur={2.4} text="НА ДНЕ ОКЕАНА" size={100} y={14} x={50} /><Pop s={s} t0={t0 + a(799.4)} dur={2.4} text="В АФРИКАНСКОЙ НОРЕ" size={90} y={14} x={78} />
  <Pop s={s} t0={t0 + a(801.3)} dur={2.3} text="НАМ ОСТАЁТСЯ ВНИМАТЕЛЬНО СМОТРЕТЬ" size={70} y={84} /></>); };

// 55 — two strategies; they pretend clocks do not exist
const S55: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(815.1) ? 0 : 1;
  const cam = m === 0 ? shots(u, [[a(815.1), C(0, 2.6, 12, 0, 1.4, 0, 38), C(0, 2.4, 10, 0, 1.4, 0, 36)]]) : shots(u - a(815.1), [[d - a(815.1), C(-2, 1.6, 8, 0, 0.6, 0, 36), C(2, 1.2, 6.5, 0, 0.6, 0, 34)]]);
  const sink = sm(a(818.0), a(821.0), u);
  return (<><Scene3D cam={cam} env={m === 0 ? "void" : "deep"}>
    {m === 0 && <><Terrain c1="#10152e" c2="#1d2850" size={80} seg={20} />
      <Fish t={s} p={[-5 + ((s * 4) % 3), 1.4, 0]} s={0.7} color="#e8604a" belly="#ffd0a0" /><Clock p={[-5, 3.4, -1]} s={0.9} ang={s * 8} glow="#ff5a5f" />
      <Jelly t={s} p={[5, 1.8, 0]} s={0.9} /><Clock p={[5, 4.2, -1]} s={0.9} ang={s * 0.2} glow="#7fe8c6" /></>}
    {m === 1 && <><Terrain c1="#4a5a48" c2="#2a3a2a" size={50} seg={30} y={-0.6} k={0.5} />
      <Clock p={[0, 1.6 - 1.7 * sink, 0]} s={0.9} ang={s} glow="#ffcf7a" rot={[0, 0.3, 0.2 * sink]} />
      <Tardigrade t={s} p={[-2.6, -0.1, 0.5]} s={0.45} rot={[0, 0.5, 0]} /><Jelly t={s} p={[2.8, 1.6, -0.5]} s={0.7} /><Hydra t={s} p={[-4.2, -0.5, -1]} s={0.9} /><Clam t={s} p={[3.8, -0.4, 0.8]} s={0.7} />
      <Motes s={s} n={100} box={[12, 6, 8]} size={0.04} seed={57} /></>}
  </Scene3D>
  <Pop s={s} t0={t0 + a(804.18)} dur={3.4} text="БЕЗ СМЕРТИ — НЕ НАГРАДА ЗА СИЛУ" size={72} y={12} />
  <Pop s={s} t0={t0 + a(807.9)} dur={1.6} text="ПРОСТО ДРУГАЯ СТРАТЕГИЯ" size={90} y={12} />
  <Pop s={s} t0={t0 + a(810.14)} dur={2.6} text="ЖИТЬ БЫСТРО И УМЕРЕТЬ" size={84} y={84} x={27} color="#ff9a8a" />
  <Pop s={s} t0={t0 + a(813.16)} dur={2.0} text="НЕ УХОДИТЬ" size={100} y={84} x={74} color="#7fe8c6" />
  <Pop s={s} t0={t0 + a(817.9)} dur={3.8} text="ДЕЛАЮТ ВИД, ЧТО ЧАСОВ НЕ СУЩЕСТВУЕТ" size={72} y={14} /></>); };

// 56 — the oldest organism does not care what year it is
const S56: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(830.5) - a(822.28), C(-12, 5, 16, 0, 3, 0, 40), C(-4, 4, 11, 0, 3, 0, 38)], [a(836.8) - a(830.5), C(0, 3, 9, 0, 3, 0, 36), C(4, 3, 8, 0, 3, 0, 34)], [d - (a(836.8) - a(822.28)), C(-3, 2.0, 7, 4, 1.4, 0, 36), C(2, 1.8, 6, 5, 1.4, 0, 34)]]);
  const yr = Math.round(kf(u, [[a(823.0), 1850], [a(828.0), 3200], [a(832.0), 1999], [a(834.0), 2026]]));
  const trees = React.useMemo(() => Array.from({ length: 70 }, (_, i) => { const r = rnd(i + 300); const an = r() * 6.28, rr = Math.sqrt(r()) * 12; return { x: Math.cos(an) * rr, z: Math.sin(an) * rr * 0.8, h: 3.6 + r() * 2.4 }; }), []);
  return (<><Scene3D cam={cam} env="dusk"><Terrain c1="#7a8a3a" c2="#4a6a2a" size={160} seg={60} k={0.2} />
    {trees.map((q, i) => <Aspen key={i} t={s} p={[q.x, 0, q.z]} h={q.h} leaf={i % 3 ? "#e0a82a" : "#d9622a"} rot={[0, i, 0]} />)}
    <Person t={s} p={[4.6, 0, 1.5]} s={1.0} color="#3b6fb5" walk={u > a(836.8) ? 1.6 : 0} rot={[0, -1.2, 0]} /><Clock p={[4.6, 2.9, 1.5]} s={0.35} ang={s * 14} glow="#ff5a5f" />
  </Scene3D>
  <Stat s={s} t0={t0 + a(823.0)} dur={12.0} label="ГОД" value={`${yr}`} />
  <Pop s={s} t0={t0 + a(822.4)} dur={3.4} text="САМОМУ СТАРОМУ ОРГАНИЗМУ" size={84} y={12} />
  <Pop s={s} t0={t0 + a(825.18)} dur={2.6} text="ВСЁ РАВНО, КАКОЙ СЕГОДНЯ ГОД" size={84} y={12} />
  <Pop s={s} t0={t0 + a(827.48)} dur={3.0} text="НИ ДЕНЕГ · НИ ВРАЧЕЙ · НИ СМЫСЛА" size={72} y={84} />
  <Pop s={s} t0={t0 + a(830.86)} dur={3.0} text="РАСТЁТ · ДЕЛИТСЯ · ПРОДОЛЖАЕТ БЫТЬ" size={72} y={12} />
  <Pop s={s} t0={t0 + a(834.46)} dur={2.4} text="А МЫ ТРАТИМ ЖИЗНЬ, ЧТОБЫ УСПЕТЬ" size={72} y={84} /></>); };

// 57 — finale: who would you take the superpower from?
const S57: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const act = u < a(845.9) ? -1 : u < a(848.1) ? 0 : u < a(850.4) ? 1 : 2;
  const cam = shots(u, [[a(845.9) - a(837.34), C(0, 2.4, 12, 0, 1.2, 0, 36), C(0, 2.2, 10.5, 0, 1.2, 0, 34)], [d - (a(845.9) - a(837.34)), C(0, 2.0, 12, 0, 1.4, 0, 36), C(0, 2.0, 10.4, 0, 1.4, 0, 34)]]);
  const xs = [-6, 0, 6];
  return (<><Scene3D cam={cam} env="void"><Terrain c1="#10152e" c2="#1d2850" size={80} seg={20} />
    {xs.map((x, i) => <group key={i}><Cyl p={[x, 0.08, 0]} r={2.2} h={0.16} c="#2f3a6a" rough={0.4} /><Glow pos={[x, 2, 0]} r={3} color={["#bfe8ff", "#7fb0d8", "#ffb0a0"][i]} a={act === i ? 0.2 : 0.04} /></group>)}
    <Jelly t={s} p={[xs[0], 1.8, 0]} s={0.95} /><Shark t={s} p={[xs[1], 1.3, 0]} s={0.5} rot={[0, 0.4, 0]} /><MoleRat t={s} p={[xs[2] - 0.6, 0.1, 0]} s={0.9} walk={0.3} />
    <Motes s={s} n={100} box={[30, 8, 10]} center={[0, 3, 0]} color="#b6c6ff" size={0.05} seed={58} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(837.5)} dur={4.2} text="В ЭТОМ И РАЗНИЦА МЕЖДУ НАМИ И ИМИ?" size={72} y={12} />
  <Pop s={s} t0={t0 + a(841.9)} dur={3.8} text="КТО ИЗ НИХ — ТВОЯ СУПЕРСИЛА?" sub="НАПИШИ В КОММЕНТАРИЯХ" size={110} y={12} />
  <Pop s={s} t0={t0 + a(845.9)} dur={2.4} text="МЕДУЗА" sub="НАЧИНАЕТ ЗАНОВО" size={100} y={84} x={22} /><Pop s={s} t0={t0 + a(848.1)} dur={2.4} text="АКУЛА" sub="ЖИВЁТ 400 ЛЕТ" size={100} y={84} x={50} />
  <Pop s={s} t0={t0 + a(850.3)} dur={5.0} text="ЗЕМЛЕКОП" sub="НЕ СТАРЕЕТ" size={100} y={84} x={78} /></>); };

export const ACT4: SceneDef[] = [
  { id: 46, t0: 680.02, t1: 692.98, C: S46 }, { id: 47, t0: 692.98, t1: 705.88, C: S47 }, { id: 48, t0: 705.88, t1: 727.78, C: S48 }, { id: 49, t0: 727.78, t1: 741.28, C: S49 },
  { id: 50, t0: 741.28, t1: 752.66, C: S50 }, { id: 51, t0: 752.66, t1: 760.0, C: S51 }, { id: 52, t0: 760.0, t1: 770.9, C: S52 }, { id: 53, t0: 770.9, t1: 791.3, C: S53 },
  { id: 54, t0: 791.3, t1: 804.18, C: S54 }, { id: 55, t0: 804.18, t1: 822.28, C: S55 }, { id: 56, t0: 822.28, t1: 837.34, C: S56 }, { id: 57, t0: 837.34, t1: END, C: S57 },
];
void AbsoluteFill; void Tube; void Boulder; void Flask; void Lobster;
