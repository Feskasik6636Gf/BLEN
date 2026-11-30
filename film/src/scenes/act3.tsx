// Act 3: planarian, tardigrade, naked mole-rat, bristlecone pine, Pando, recap (6:25 – 11:20)
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Scene3D, SP, C, shots, Motes, Ball, Box, Cyl, Tube, Glow, sm, kf, Terrain, SceneDef, fbm } from "../lib/core";
import { Card } from "../kit/Overlays";
import { Pop, Stat, Bars } from "../kit/Overlays2";
import { rnd, W, H } from "../kit/util";
import { Jelly, Hydra, Shark, Clam, Planarian, Tardigrade, CellM } from "../models/sea";
import { Clock, Person, DNA, MoleRat, Pine, Aspen, Boulder, Deer, Microscope } from "../models/land";
import { Globe } from "../models/globe";

const T = (p: SP) => { const t0 = p.s - p.u; return { t0, a: (t: number) => t - t0 }; };

const Bench: React.FC = () => (<><Box p={[0, -0.1, 0]} s={[16, 0.2, 8]} c="#6a7488" rough={0.5} /><Box p={[0, 3.5, -3.8]} s={[16, 8, 0.2]} c="#aeb9cb" /></>);

// 30 — planarian intro
const S30: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(389.0) - a(385.42), C(-5, 2.4, 7.5, 0, 0.5, 0, 36), C(-2.5, 2.0, 6.0, 0.4, 0.5, 0, 34)], [d - (a(389.0) - a(385.42)), C(1, 1.6, 4.4, 0, 0.4, 0, 32), C(0.3, 1.1, 3.4, 0, 0.4, 0, 30)]]);
  return (<><Scene3D cam={cam} env="lab"><Bench /><Planarian t={s} p={[0, 0.3, 0]} s={1.0} rot={[0, 0.25, 0]} /><Microscope p={[-4.8, 0, -1.5]} s={1.2} />
    <Box p={[2.6, 0.5, 0.2]} s={[0.04, 1.0, 1.4]} c="#cfd8e6" metal={0.8} /></Scene3D>
  <Pop s={s} t0={t0 + a(385.5)} dur={2.2} text="ИДЁМ ДАЛЬШЕ" size={130} y={14} />
  <Pop s={s} t0={t0 + a(388.9)} dur={2.5} text="НЕ УМИРАЕТ, ДАЖЕ КОГДА ЕГО РЕЖУТ" size={70} y={84} />
  <Pop s={s} t0={t0 + a(392.8)} dur={3.4} text="ПЛАНАРИЯ" sub="ПЛОСКИЙ ЧЕРВЬ · ПАРА САНТИМЕТРОВ" size={190} y={16} /></>); };

// 31 — cutting: two worms, ten worms, 1/270
const S31: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(399.5) - a(396.52), C(-1.4, 2.6, 5.6, 0, 0.3, 0, 36), C(0.5, 2.3, 5.0, 0, 0.3, 0, 34)], [a(402.6) - a(399.5), C(0, 3.0, 7, 0, 0.2, 0, 36), C(0, 2.8, 5.8, 0, 0.2, 0, 34)], [d - (a(402.6) - a(396.52)), C(0, 2.0, 6.5, 0, 0.5, 0, 34), C(1.2, 1.5, 4.6, 1.2, 0.5, 0, 30)]]);
  const c1 = sm(a(397.3), a(398.0), u), c10 = sm(a(400.2), a(401.3), u), tiny = sm(a(406.8), a(407.6), u), head = sm(a(411.0), a(413.0), u);
  return (<><Scene3D cam={cam} env="lab"><Bench />
    {u < a(399.5) && <><Planarian t={s} p={[-1.3 * c1, 0.3, -0.4 * c1]} s={1.3} a={0} b={0.5} grow={0} /><Planarian t={s + 1} p={[1.3 * c1, 0.3, 0.4 * c1]} s={1.3} a={0.5} b={1} grow={0} /></>}
    {u >= a(399.5) && u < a(402.6) && Array.from({ length: 10 }, (_, i) => <Planarian key={i} t={s + i} p={[(i % 5 - 2) * 2.2 * c10, 0.2, (Math.floor(i / 5) - 0.5) * 2.2 * c10]} s={0.42} a={0} b={1} />)}
    {u >= a(402.6) && <>
      <Planarian t={s} p={[-1.6, 0.3, 0.5]} s={0.6 + 0.4 * tiny} a={0.5} b={0.55} grow={tiny} />
      <Box p={[0.6, 0.05, 0.4]} s={[0.1, 0.02, 0.1]} c="#c99b62" />
      <Planarian t={s + 2} p={[2.0, 0.3, -0.6]} s={0.8} a={0} b={0.07} grow={head} />
    </>}
  </Scene3D>
  <Pop s={s} t0={t0 + a(396.6)} dur={2.5} text="ПОПОЛАМ — ДВА ЧЕРВЯ" size={100} y={14} />
  <Pop s={s} t0={t0 + a(399.6)} dur={2.5} text="НА 10 ЧАСТЕЙ — 10 ЧЕРВЕЙ" size={100} y={14} />
  <Card s={s} t0={t0 + a(402.7)} small="ТОМАС МОРГАН · 1890-е" big="ИЗ 1/270" dur={4.0} />
  <Pop s={s} t0={t0 + a(411.4)} dur={3.2} text="ДАЖЕ ГОЛОВА ОТРАЩИВАЕТ ТЕЛО" size={76} y={84} /></>); };

// 32 — neoblasts
const S32: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(420.9) - a(415.08), C(0, 1.0, 8, 0, 0, 0, 36), C(0.6, 0.6, 5.5, 0, 0, 0, 34)], [d - (a(420.9) - a(415.08)), C(0, 0.4, 7.5, 0, 0, 0, 36), C(0.5, 0.3, 6.2, 0, 0, 0, 34)]]);
  const rr = rnd(9); const cells = Array.from({ length: 26 }, () => [rr(), rr(), rr(), rr()]);
  const kinds = ["#ffd27a", "#ff7a7a", "#7bbcff", "#c8a0ff"];
  return (<><Scene3D cam={cam} env="micro">
    <Box p={[0, 0, -1.2]} s={[12, 3.2, 0.2]} c="#3a2a1a" o={0.35} />
    {cells.map((q, i) => { const sw = sm(a(421.2) + q[3] * 2, a(423.0) + q[3] * 2.2, u); const neo = q[3] < 0.3; const col = neo ? "#9dff7a" : kinds[Math.floor(q[2] * 4)]; return <CellM key={i} t={s} p={[(q[0] - 0.5) * 10, (q[1] - 0.5) * 3.2, -0.6 + q[2] * 1.0]} s={neo ? 0.38 : 0.3} color={neo && sw < 0.5 ? "#9dff7a" : sw > 0.5 ? kinds[i % 4] : "#8fa8a0"} nuc={neo ? "#2f7a30" : "#3a4a4a"} o={0.55} glowNuc={neo && sw < 0.5} />; })}
    <Motes s={s} n={90} box={[14, 6, 6]} size={0.04} color="#bfffe8" seed={41} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(415.4)} dur={2.6} text="НЕОБЛАСТЫ" size={170} y={14} />
  <Stat s={s} t0={t0 + a(418.3)} dur={3.4} label="ДОЛЯ ТЕЛА" value="≈ 25 %" />
  <Pop s={s} t0={t0 + a(421.2)} dur={4.2} text="КОЖА · КИШКА · МОЗГ" sub="МОГУТ СТАТЬ ЧЕМ УГОДНО" size={100} y={84} />
  <Pop s={s} t0={t0 + a(427.9)} dur={3.4} text="ЧЕЛОВЕК БЕЗ РУКИ — НЕ ОТРАСТИТ" size={70} y={14} />
  <Pop s={s} t0={t0 + a(434.8)} dur={2.3} text="А НАМ — ХОТЬ КУСОЧЕК?" size={90} y={84} /></>); };

// 33 — copying itself, telomeres 2018
const S33: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(0, 2.8, 7.5, 0, 0.3, 0, 36), C(0, 2.2, 6, 0, 0.3, 0, 34)]]);
  const n = Math.min(6, 1 + Math.floor(kf(u, [[a(441.8), 0], [a(446.0), 5.9]])));
  return (<><Scene3D cam={cam} env="lab"><Bench />
    {Array.from({ length: n }, (_, i) => { const k = i === n - 1 ? sm(0, 0.7, u - a(441.8) - i * 0.7) : 1; return <Planarian key={i} t={s + i} p={[-4.2 + i * 1.6, 0.3, (i % 2) * 0.5 - 0.2]} s={0.45 * Math.max(0.2, k)} rot={[0, 0.6, 0]} />; })}
    <Motes s={s} n={50} box={[10, 4, 5]} center={[0, 2, 0]} size={0.04} color="#fff" seed={42} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(437.2)} dur={2.2} text="ЕЩЁ ОДНА СТРАННОСТЬ" size={100} y={14} />
  <Pop s={s} t0={t0 + a(441.8)} dur={3.4} text="КОПИРУЕТ СЕБЯ" sub="ИЗ ПОКОЛЕНИЯ В ПОКОЛЕНИЕ" size={110} y={14} />
  <Card s={s} t0={t0 + a(446.2)} small="ИССЛЕДОВАНИЯ 2018" big="ТЕЛОМЕРЫ" dur={4.0} />
  <Pop s={s} t0={t0 + a(453.94)} dur={3.0} text="БЕССМЕРТИЕ ЧЕРЕЗ КОПИРОВАНИЕ" size={70} y={84} /></>); };

const Moss: React.FC<{ s: number }> = ({ s }) => (<>
  <Terrain c1="#2f5a2a" c2="#6a8a3a" size={40} seg={40} y={-0.2} k={0.9} h={(x, z) => 0.4 * (fbm(x * 0.8, z * 0.8) - 0.5)} />
  {Array.from({ length: 45 }, (_, i) => { const r = rnd(i + 60); return <Ball key={i} p={[(r() - 0.5) * 14, 0.15, (r() - 0.5) * 8 - 2]} r={[0.5 + r() * 0.5, 0.35 + r() * 0.4, 0.5 + r() * 0.4]} c={["#3f7a30", "#5a9a3a", "#2f5a28"][i % 3]} rough={1} />; })}
  <Motes s={s} n={60} box={[12, 4, 8]} center={[0, 1.5, 0]} size={0.04} color="#e8ffc8" seed={43} />
</>);

// 34 — tardigrade tun
const S34: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(467.9) - a(457.22), C(-2.5, 1.6, 6.5, 0, 0.5, 0, 36), C(0.5, 1.2, 4.6, 0.8, 0.4, 0, 32)], [a(474.0) - a(467.9), C(0, 1.2, 4.2, 0.4, 0.4, 0, 30), C(-0.6, 0.9, 3.3, 0.2, 0.4, 0, 28)], [d - (a(474.0) - a(457.22)), C(0, 1.0, 3.6, 0.2, 0.4, 0, 28), C(0.3, 0.8, 3.0, 0.2, 0.4, 0, 26)]]);
  const tun = sm(a(471.9), a(476.8), u);
  return (<><Scene3D cam={cam} env="micro"><Moss s={s} />
    <Tardigrade t={s * (1 - 0.85 * tun)} p={[0.2, 0.55, 0]} s={0.9} tun={tun} rot={[0, 0.35, 0]} />
    <Ball p={[2.6, 0.2, 0.8]} r={0.2} c="#e8d9b0" /></Scene3D>
  <Pop s={s} t0={t0 + a(457.4)} dur={2.7} text="НЕ ЖИТЬ ВЕЧНО — А ПАУЗА" size={90} y={14} />
  <Card s={s} t0={t0 + a(463.7)} small="ВОДЯНОЙ МЕДВЕДЬ · < 1 мм" big="ТИХОХОДКА" dur={4.0} />
  <Pop s={s} t0={t0 + a(472.1)} dur={3.0} text="СУХО → БОЧКА" size={120} y={84} />
  <Stat s={s} t0={t0 + a(477.6)} dur={2.6} label="ОБМЕН ВЕЩЕСТВ" value="≈ 0" /></>); };

// 35 — 30 years in ice
const S35: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(484.4) - a(480.3), C(-3, 1.6, 6.5, 0, 0.8, 0, 36), C(0, 1.4, 4.6, 0, 0.8, 0, 32)], [d - (a(484.4) - a(480.3)), C(0.5, 1.2, 4.6, 0, 0.6, 0, 32), C(2.4, 1.0, 4.0, 1.2, 0.5, 0, 30)]]);
  const melt = sm(a(486.2), a(487.8), u); const yrs = Math.round(kf(u, [[a(481.0), 0], [a(485.2), 30]]));
  return (<><Scene3D cam={cam} env="arctic">
    <Terrain c1="#cfe6f5" c2="#9fc4dc" size={40} seg={30} y={-0.2} k={0.4} />
    <Box p={[0, 0.9, 0]} s={[2.4, 1.8, 2]} c="#bfe6ff" o={0.45 * (1 - melt)} rough={0.1} />
    <Tardigrade t={s * (0.2 + 0.8 * melt)} p={[0 + melt * 1.8, 0.55, 0]} s={0.5} tun={1 - melt} rot={[0, 0.5, 0]} />
    {melt > 0.7 && <><Ball p={[2.7, 0.15, 0.6]} r={[0.12, 0.09, 0.09]} c="#fff3cc" e="#ffe9a0" ei={0.4} /><Ball p={[2.95, 0.15, 0.45]} r={[0.12, 0.09, 0.09]} c="#fff3cc" e="#ffe9a0" ei={0.4} /></>}
    <Motes s={s} n={100} box={[12, 5, 6]} size={0.05} color="#ffffff" seed={44} />
  </Scene3D>
  <Pop s={s} t0={t0 + 0.3} dur={3.0} text="ЯПОНИЯ · 2016" size={110} y={14} />
  <Stat s={s} t0={t0 + a(481.0)} dur={6.0} label="ВО ЛЬДУ" value={`${yrs} лет`} />
  <Pop s={s} t0={t0 + a(487.3)} dur={3.4} text="ПОПОЛЗЛА И ОТЛОЖИЛА ЯЙЦА" size={76} y={84} />
  <Pop s={s} t0={t0 + a(491.2)} dur={3.7} text="ВЫКЛЮЧИЛИ СВЕТ И ВКЛЮЧИЛИ" size={80} y={14} /></>); };

// 36 — space, vacuum, pressure; honest: not immortal
const S36: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const m = u < a(501.0) ? 0 : u < a(503.6) ? 1 : 2;
  const cam = m === 0 ? shots(u, [[a(501.0), C(0, 1, 7, 0, 0.3, 0, 36), C(1.5, 0.8, 5.5, 0, 0.3, 0, 32)]]) : m === 1 ? shots(u - a(501.0), [[a(503.6) - a(501.0), C(0, -1.5, 6, 0, -2.5, 0, 36), C(0, -2.5, 5, 0, -3.2, 0, 32)]]) : shots(u - a(503.6), [[d - a(503.6), C(0, 1.4, 6, 0, 0.5, 0, 34), C(0.5, 1.2, 5, 0.3, 0.5, 0, 32)]]);
  return (<><Scene3D cam={cam} env={m === 0 ? "void" : m === 1 ? "arctic" : "micro"}>
    {m === 0 && <><Globe p={[-4, -3, -6]} s={3.2} rot={[0.2, s * 0.1, 0]} /><Ball p={[0, 0.2, 0]} r={0.9} c="#bfe6ff" o={0.22} rough={0.1} /><Tardigrade t={s} p={[0, 0.2, 0]} s={0.28} tun={0.5} /></>}
    {m === 1 && <><Ball p={[0, -2.4, 0]} r={0.9} c="#bfe6ff" o={0.22} rough={0.1} /><Tardigrade t={s} p={[0, -2.4, 0]} s={0.28} tun={1} /><Terrain c1="#1d3347" c2="#0d1c2b" size={40} seg={20} y={-6} k={0.4} /></>}
    {m === 2 && <><Terrain c1="#2f4a38" c2="#1f3a30" size={40} seg={20} y={-0.2} /><Tardigrade t={s} p={[0, 0.55, 0]} s={0.9} rot={[0, 0.3, 0]} /></>}
    <Motes s={s} n={90} box={[14, 7, 8]} size={0.04} seed={45} />
  </Scene3D>
  <Pop s={s} t0={t0 + 0.2} dur={2.8} text="ОТКРЫТЫЙ КОСМОС" size={110} y={14} />
  <Pop s={s} t0={t0 + a(501.0)} dur={2.3} text="ДАВЛЕНИЕ ВЫШЕ, ЧЕМ НА ДНЕ ОКЕАНА" size={64} y={14} />
  <Pop s={s} t0={t0 + a(503.7)} dur={3.7} text="НО НУЖНА ЧЕСТНОСТЬ" sub="НЕ БЕССМЕРТНА · В АКТИВНОЙ ЖИЗНИ — МЕСЯЦЫ" size={110} y={14} />
  <Pop s={s} t0={t0 + a(512.4)} dur={3.2} text="УМЕЕТ НЕ ПРИСУТСТВОВАТЬ" size={90} y={84} /></>); };

// 37 — naked mole-rat intro, 30 vs 3 years
const Tunnel: React.FC = () => (<>
  <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[2.0, 2.0, 40, 28, 1, true]} /><meshStandardMaterial color="#7a5232" side={THREE.BackSide} roughness={1} /></mesh>
  <Box p={[0, -1.0, 0]} s={[40, 0.1, 2.2]} c="#6a4426" rough={1} />
  {Array.from({ length: 16 }, (_, i) => <Boulder key={i} p={[-18 + i * 2.4, 0.2 + (i % 3) * 0.6 - 1.2, (i % 2 ? 1.7 : -1.7)]} s={0.3 + (i % 3) * 0.2} c="#8a6a48" seed={i} />)}
  <pointLight position={[0, 0.8, 1.5]} intensity={2.2} color="#ffcf90" distance={9} />
</>);
const S37: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(527.8) - a(515.7), C(-6, 0.3, 4.5, -2, -0.4, 0, 36), C(-2.2, 0.0, 3.6, 0, -0.5, 0, 34)], [a(535.0) - a(527.8), C(0.8, -0.4, 3.0, 0, -0.5, 0, 30), C(0.5, -0.5, 2.4, 0, -0.5, 0, 26)], [d - (a(535.0) - a(515.7)), C(-1, -0.3, 4.5, 0, -0.5, 0, 34), C(1.5, -0.2, 3.6, 0, -0.5, 0, 34)]]);
  return (<><Scene3D cam={cam} env="dirt"><Tunnel /><MoleRat t={s} p={[kf(u, [[0, -4.5], [a(524.0), -0.2], [d, 0.6]]), -1.0, 0]} s={0.9} walk={u < a(524) ? 1 : 0.15} />
    <Motes s={s} n={60} box={[10, 3, 3]} center={[0, 0, 0]} size={0.04} color="#e2b88a" seed={46} /></Scene3D>
  <Pop s={s} t0={t0 + a(516.0)} dur={3.0} text="МЫ — МЛЕКОПИТАЮЩИЕ" size={100} y={14} />
  <Card s={s} t0={t0 + a(524.9)} small="АФРИКА · ПОД ЗЕМЛЁЙ" big="ЗЕМЛЕКОП" dur={4.0} />
  <Pop s={s} t0={t0 + a(531.5)} dur={3.0} text="СОСИСКА С ЗУБАМИ" size={110} y={84} />
  <Bars s={s} t0={t0 + a(535.5)} dur={5.6} x={110} y={760} rows={[{ label: "МЫШЬ ТОГО ЖЕ РАЗМЕРА", v: 3, max: 30, color: "#7bbcff", text: "3 года" }, { label: "ГОЛЫЙ ЗЕМЛЕКОП", v: 30, max: 30, color: "#ff9ab5", text: "30+ лет" }]} />
  <Pop s={s} t0={t0 + a(539.7)} dur={1.8} text="В 10 РАЗ" size={170} y={20} x={75} /></>); };

const Graph: React.FC<{ s: number; t0: number; dur: number }> = ({ s, t0, dur }) => {
  const k = sm(t0, t0 + 3.0, s) * (1 - sm(t0 + dur, t0 + dur + 0.5, s)); if (k < 0.01) return null; const draw = sm(t0 + 0.6, t0 + 3.0, s);
  const gx = 1000, gy = 190, gw = 800, gh = 520;
  return (<svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
    <rect x={gx - 40} y={gy - 40} width={gw + 80} height={gh + 110} rx={18} fill="rgba(8,14,30,0.72)" />
    <line x1={gx} y1={gy + gh} x2={gx + gw} y2={gy + gh} stroke="#fff3dc" strokeWidth={3} /><line x1={gx} y1={gy} x2={gx} y2={gy + gh} stroke="#fff3dc" strokeWidth={3} />
    <text x={gx} y={gy - 8} fill="#fff3dc" fontSize={30} fontFamily="Oswald, sans-serif" letterSpacing={4}>РИСК СМЕРТИ</text>
    <text x={gx + gw - 140} y={gy + gh + 44} fill="#fff3dc" fontSize={30} fontFamily="Oswald, sans-serif" letterSpacing={4}>ВОЗРАСТ</text>
    <path d={`M ${gx} ${gy + gh - 40} C ${gx + 300} ${gy + gh - 60}, ${gx + 560} ${gy + gh - 160}, ${gx + gw} ${gy + 20}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} fill="none" stroke="#7bbcff" strokeWidth={8} />
    <path d={`M ${gx} ${gy + gh - 90} L ${gx + gw} ${gy + gh - 90}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sm(t0 + 1.6, t0 + 3.4, s)} fill="none" stroke="#ff9ab5" strokeWidth={8} />
    <text x={gx + gw - 330} y={gy + 70} fill="#7bbcff" fontSize={32} fontFamily="Oswald, sans-serif">БОЛЬШИНСТВО</text>
    <text x={gx + gw - 350} y={gy + gh - 110} fill="#ff9ab5" fontSize={32} fontFamily="Oswald, sans-serif">ЗЕМЛЕКОП</text>
  </svg>);
};

// 38 — Gompertz law, cancer, 18 min, fructose, no acid pain
const S38: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(555.7) - a(541.56), C(-3.4, -0.2, 4.6, -1.0, -0.5, 0, 36), C(-3.0, -0.2, 3.8, -1.0, -0.5, 0, 34)], [d - (a(555.7) - a(541.56)), C(0.5, -0.2, 3.8, 0, -0.5, 0, 32), C(0.4, -0.3, 3.0, 0, -0.5, 0, 30)]]);
  return (<><Scene3D cam={cam} env="dirt"><Tunnel /><MoleRat t={s} p={[-1.8, -1.0, 0]} s={0.8} walk={0.5} rot={[0, 0.2, 0]} />
    {u > a(563.1) && <Ball p={[0.8, -0.6, 0.4]} r={[0.35, 0.35, 0.35]} c="#ff9a3a" e="#ff7a1a" ei={0.4} />}</Scene3D>
  <Graph s={s} t0={t0 + a(543.4)} dur={15.0} />
  <Pop s={s} t0={t0 + a(549.2)} dur={2.4} text="ЗАКОН ГОМПЕРЦА" size={130} y={14} x={30} />
  <Pop s={s} t0={t0 + a(555.8)} dur={3.4} text="30 ЛЕТ = 2 ГОДА" sub="РИСК НЕ РАСТЁТ · ДАННЫЕ 2018" size={110} y={84} x={30} />
  <Pop s={s} t0={t0 + a(560.1)} dur={2.7} text="РАК — КРАЙНЕ РЕДКО" size={100} y={84} x={30} />
  <Stat s={s} t0={t0 + a(563.1)} dur={3.6} label="БЕЗ КИСЛОРОДА" value="18 минут" />
  <Pop s={s} t0={t0 + a(566.3)} dur={2.7} text="ФРУКТОЗА — КАК У РАСТЕНИЙ" size={80} y={84} x={30} />
  <Pop s={s} t0={t0 + a(572.9)} dur={2.4} text="НЕ ЧУВСТВУЕТ БОЛИ ОТ КИСЛОТЫ" size={72} y={14} x={30} /></>); };

// 39 — nature collected everything we lack
const S39: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(-2, 0.1, 4.8, 0, -0.5, 0, 34), C(2, 0.0, 4.2, 0, -0.5, 0, 34)]]);
  return (<><Scene3D cam={cam} env="dirt"><Tunnel /><MoleRat t={s} p={[0, -1.0, 0]} s={0.9} walk={0.1} />
    {["#ffd27a", "#9dff7a", "#7bbcff", "#ff9ab5", "#c8a0ff"].map((c, i) => <Box key={i} p={[Math.cos(s * 0.8 + i * 1.25) * 1.9, -0.1 + Math.sin(s + i) * 0.2, Math.sin(s * 0.8 + i * 1.25) * 1.1]} s={[0.4, 0.4, 0.1]} c={c} e={c} ei={0.8} rot={[s * 0.5, s * 0.7 + i, 0]} />)}</Scene3D>
  <Pop s={s} t0={t0 + a(575.5)} dur={3.4} text="ВСЁ, ЧЕГО НАМ НЕ ХВАТАЕТ" size={100} y={14} />
  <Pop s={s} t0={t0 + a(578.4)} dur={3.4} text="В ОДНОМ ЗВЕРЬКЕ" size={110} y={84} /></>); };

// 40 — Methuselah
const peak = (x: number, z: number) => 6 * Math.max(0, 1 - Math.hypot(x * 0.02, (z + 10) * 0.03)) + 2.2 * (fbm(x * 0.06, z * 0.06) - 0.5);
const S40: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(589.2) - a(583.4), C(-10, 5.0, 14, 0, 3.2, 0, 38), C(-4, 3.8, 9.5, 0, 3.2, 0, 34)], [a(596.0) - a(589.2), C(3, 3.2, 8, 0, 3.0, 0, 34), C(1.2, 3.8, 6.0, 0, 3.4, 0, 30)], [d - (a(596.0) - a(583.4)), C(-3, 3.6, 8, 0, 3.4, 0, 34), C(-1, 3.0, 7.2, 0, 3.4, 0, 32)]]);
  return (<><Scene3D cam={cam} env="dusk">
    <Terrain c1="#d4cfc2" c2="#a89f8a" size={200} seg={100} h={peak} k={0.3} />
    {Array.from({ length: 14 }, (_, i) => { const r = rnd(i + 80); return <Boulder key={i} p={[(r() - 0.5) * 40, 0.1, -r() * 20]} s={0.4 + r() * 0.8} c="#b8b0a0" seed={i + 4} />; })}
    <Pine t={s} p={[0, 0, 0]} s={1.0} h={4.2} />
    {u > a(591.7) && <Cyl p={[7.5, 2.5 * sm(a(591.7), a(593.2), u), -6]} r={0} r2={4.2} h={5 * sm(a(591.7), a(593.2), u) + 0.01} c="#e2cf9a" seg={4} />}
    <Motes s={s} n={50} box={[30, 8, 20]} center={[0, 4, -4]} size={0.05} color="#ffe7b0" seed={47} opacity={0.5} />
  </Scene3D>
  <Pop s={s} t0={t0 + a(583.4)} dur={2.4} text="ДОЛГИЕ ЖИЗНИ — У РАСТЕНИЙ" size={86} y={14} />
  <Card s={s} t0={t0 + a(585.0)} small="КАЛИФОРНИЯ · ГОРЫ" big="МАФУСАИЛ" dur={4.0} />
  <Stat s={s} t0={t0 + a(588.6)} dur={3.4} label="ВОЗРАСТ" value="≈ 4800 лет" />
  <Pop s={s} t0={t0 + a(591.86)} dur={2.4} text="СТАРШЕ ВЕЛИКОЙ ПИРАМИДЫ" size={80} y={84} />
  <Pop s={s} t0={t0 + a(596.1)} dur={3.0} text="МЕСТО — В СЕКРЕТЕ" size={96} y={14} /></>); };

// 41 — Pando
const S41: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const dive = sm(a(608.9), a(611.0), u) * (1 - sm(a(617.0), a(619.0), u));
  const cam = shots(u, [[a(607.0) - a(604.0), C(-14, 10, 20, 0, 3, 0, 40), C(-6, 7, 14, 0, 3, 0, 40)], [a(611.0) - a(607.0), C(-2, 4.0, 11, 0, 3, 0, 36), C(0, -1.8, 8, 0, 0.2, 0, 36)], [a(616.1) - a(611.0), C(0, -1.8, 8, 0, 0.2, 0, 36), C(0, -2.2, 6, 0, 0.2, 0, 36)], [d - (a(616.1) - a(604.0)), C(0, 8, 18, 0, 3, 0, 40), C(10, 5, 15, 0, 3.5, 0, 40)]]);
  const trees = React.useMemo(() => Array.from({ length: 90 }, (_, i) => { const r = rnd(i + 100); const an = r() * 6.28, rr = Math.sqrt(r()) * 13; return { x: Math.cos(an) * rr, z: Math.sin(an) * rr * 0.8, h: 3.6 + r() * 2.4 }; }), []);
  const under = u > a(609.5) && u < a(618);
  return (<><Scene3D cam={cam} env="day">
    <Terrain c1="#7a8a3a" c2="#4a6a2a" size={160} seg={60} k={0.2} y={under ? -0.05 : 0} />
    {trees.map((q, i) => { const fell = i % 9 === 0 ? sm(a(616.4) + (i % 5) * 0.2, a(618.0) + (i % 5) * 0.2, u) * (1 - sm(a(618.6), a(619.4), u)) : 0; return <Aspen key={i} t={s} p={[q.x, 0, q.z]} h={q.h} leaf={i % 3 ? "#d9b933" : "#e8a82a"} fall={fell} rot={[0, i, 0]} />; })}
    {under && trees.filter((_, i) => i % 3 === 0).map((q, i, arr) => { const n2 = arr[(i + 1) % arr.length]; return <Tube key={i} from={[q.x, -0.3, q.z]} dir={[n2.x - q.x, -0.4, n2.z - q.z]} len={Math.hypot(n2.x - q.x, n2.z - q.z)} seg={4} r={0.07} color="#ffb347" emissive="#ff9a2a" t={s} amp={0.1} />; })}
    <Motes s={s} n={90} box={[40, 8, 30]} center={[0, 4, 0]} size={0.07} color="#ffe28a" seed={48} />
  </Scene3D>
  <Card s={s} t0={t0 + 0.6} small="ЮТА · США" big="ПАНДО" dur={4.0} />
  <Pop s={s} t0={t0 + a(608.9)} dur={2.4} text="ОДИН ОРГАНИЗМ" size={150} y={14} />
  <Stat s={s} t0={t0 + a(611.4)} dur={4.6} label="СТВОЛОВ" value="47 000" />
  <Stat s={s} t0={t0 + a(614.2)} dur={4.0} label="МАССА" value="6 000 т" />
  <Pop s={s} t0={t0 + a(616.12)} dur={3.1} text="СТВОЛ УМИРАЕТ — ВЫРАСТАЕТ НОВЫЙ" size={70} y={84} />
  <Pop s={s} t0={t0 + a(619.96)} dur={3.5} text="ВОЗРАСТ: ТЫСЯЧИ — 80 000?" sub="УЧЁНЫЕ СПОРЯТ" size={96} y={14} />
  <Pop s={s} t0={t0 + a(623.5)} dur={4.0} text="УМИРАЮТ ТОЛЬКО ЕГО ЧАСТИ" size={80} y={84} />
  {dive > 0.2 && null}</>); };

// 42 — deer eat the forest
const S42: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(-9, 2.6, 9, 0, 2.0, 0, 38), C(-2, 2.0, 7, 2, 1.8, 0, 36)]]);
  const trees = React.useMemo(() => Array.from({ length: 30 }, (_, i) => { const r = rnd(i + 200); return { x: -9 + r() * 20, z: -4 - r() * 8, h: 3.6 + r() * 2.0 }; }), []);
  return (<><Scene3D cam={cam} env="dusk">
    <Terrain c1="#7a8a3a" c2="#4a6a2a" size={160} seg={60} k={0.2} />
    {trees.map((q, i) => <Aspen key={i} t={s} p={[q.x, 0, q.z]} h={q.h} leaf="#d9b933" fall={i % 3 === 0 ? sm(a(638.0) + i * 0.1, a(640.5) + i * 0.1, u) : 0} rot={[0, i, 0]} />)}
    {[0, 1, 2].map((i) => <Deer key={i} t={s + i} p={[-1 + i * 2.8, 0, 1.5 - i * 0.6]} s={1.2} rot={[0, 0.3 - i * 0.2, 0]} eat={0.7} />)}
    {Array.from({ length: 12 }, (_, i) => <Cyl key={i} p={[-3 + i * 0.7, 0.22, 0.3 + (i % 3) * 0.5]} r={0.04} h={0.45 * (1 - sm(a(638) + i * 0.2, a(641) + i * 0.2, u)) + 0.01} c="#e9efdc" />)}
  </Scene3D>
  <Pop s={s} t0={t0 + a(633.2)} dur={2.6} text="ИРОНИЯ" size={160} y={14} />
  <Pop s={s} t0={t0 + a(636.0)} dur={3.4} text="СЕЙЧАС ЭТОТ ЛЕС ВЫМИРАЕТ — НЕ ИЗ-ЗА ВРЕМЕНИ" size={64} y={84} />
  <Pop s={s} t0={t0 + a(639.6)} dur={2.9} text="ЕГО СЪЕДАЮТ ОЛЕНИ" size={110} y={14} /></>); };

// 43 — tally
const S43: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const xs = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]; const idx = (u: number) => Math.min(5, Math.max(0, [a(644.24), a(647.18), a(649.42), a(652.26), a(654.44), a(656.76)].filter((t) => u >= t).length - 1));
  const cx = kf(u, [[0, -12.5], [a(644.5), -12.5], [a(647.4), -7.5], [a(649.8), -2.5], [a(652.5), 2.5], [a(654.7), 7.5], [a(657.0), 12.5], [a(659.8), 0], [d, 0]]);
  const wide = sm(a(659.5), a(661.0), u);
  const cam = C(cx, 1.8 + 4 * wide, 7 + 14 * wide, cx, 0.8, 0, 36);
  const act = idx(u);
  return (<><Scene3D cam={cam} env="void">
    <Terrain c1="#10152e" c2="#1d2850" size={120} seg={30} />
    {xs.map((x, i) => <group key={i}><Cyl p={[x, 0.05, 0]} r={2.0} h={0.1} c={act === i && u > a(644.2) ? "#3a4a8a" : "#1f2a52"} rough={0.4} /><Glow pos={[x, 2, 0]} r={2.6} color="#ffcf7a" a={act === i && u > a(644.2) ? 0.13 : 0.03} /></group>)}
    <Jelly t={s} p={[xs[0], 1.6, 0]} s={0.8} /><Hydra t={s} p={[xs[1], 0.1, 0]} s={1.1} />
    <Shark t={s} p={[xs[2] - 0.3, 1.4, 0]} s={0.42} rot={[0, 0.3, 0]} /><Clam t={s} p={[xs[2] + 1.0, 0.15, 0.8]} s={0.45} />
    <Planarian t={s} p={[xs[3], 0.25, 0]} s={0.7} /><Tardigrade t={s} p={[xs[4], 0.5, 0]} s={0.6} tun={act === 4 ? 0.6 : 0} /><MoleRat t={s} p={[xs[5] - 0.6, 0, 0]} s={0.7} walk={0.3} />
    <Motes s={s} n={100} box={[34, 8, 10]} center={[0, 3, 0]} color="#b6c6ff" size={0.05} seed={49} />
  </Scene3D>
  <Pop s={s} t0={t0 + 0.2} dur={2.4} text="ПОДВЕДЁМ СЧЁТ" size={150} y={14} />
  <Pop s={s} t0={t0 + a(644.4)} dur={2.3} text="МЕДУЗА — ЖИЗНЬ НАЗАД" size={80} y={84} /><Pop s={s} t0={t0 + a(647.2)} dur={2.1} text="ГИДРА — ОБНОВЛЯЕТ ТЕЛО" size={80} y={84} />
  <Pop s={s} t0={t0 + a(649.5)} dur={2.6} text="АКУЛА И МОЛЛЮСК — МЕДЛЕННО" size={80} y={84} /><Pop s={s} t0={t0 + a(652.3)} dur={2.0} text="ЧЕРВЬ — ИЗ ОБРЕЗКОВ" size={80} y={84} />
  <Pop s={s} t0={t0 + a(654.5)} dur={2.0} text="ТИХОХОДКА — ВЫКЛЮЧАЕТ ВРЕМЯ" size={80} y={84} /><Pop s={s} t0={t0 + a(656.8)} dur={2.6} text="ЗЕМЛЕКОП — НЕ СТАРЕЕТ ПО-ЗВЕРИНОМУ" size={72} y={84} />
  <Pop s={s} t0={t0 + a(659.9)} dur={1.6} text="У КАЖДОГО СВОЙ СЕКРЕТ" size={100} y={14} /></>); };

// 44 — the recipe
const S44: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[d, C(0, 0.8, 9, 0, 0, 0, 36), C(0.4, 0.4, 7.4, 0, 0, 0, 36)]]);
  return (<><Scene3D cam={cam} env="micro"><DNA t={s} p={[0, 0, 0]} len={6} />
    <Glow pos={[0, 0, 0]} r={5} color="#7fe8c6" a={0.06} /><Motes s={s} n={90} box={[14, 7, 6]} size={0.04} color="#bfffe8" seed={50} /></Scene3D>
  <Pop s={s} t0={t0 + 0.2} dur={2.7} text="ЕСЛИ СЛОЖИТЬ ВМЕСТЕ — РЕЦЕПТ" size={90} y={12} />
  <Pop s={s} t0={t0 + a(664.96)} dur={4.0} text="✓ ЧИНИТЬ КЛЕТКИ" size={100} y={36} x={26} color="#9dff7a" />
  <Pop s={s} t0={t0 + a(666.2)} dur={3.0} text="✓ МАЛО ТРАТИТЬ ЭНЕРГИИ" size={100} y={54} x={31} color="#ffd27a" />
  <Pop s={s} t0={t0 + a(667.7)} dur={2.4} text="✓ НЕ СТАТЬ ОПУХОЛЬЮ" size={100} y={72} x={27} color="#ff9ab5" /></>); };

// 45 — the uncomfortable question → Baltimore
const S45: React.FC<SP> = (p) => { const { u, s, d } = p; const { t0, a } = T(p);
  const cam = shots(u, [[a(676.0) - a(670.14), C(0, 2, 12, 0, 1.4, 0, 36), C(0, 1.8, 9.6, 0, 1.6, 0, 34)], [d - (a(676.0) - a(670.14)), C(-6, 2.6, 18, 0, 4.0, -8, 40), C(-2, 3.0, 12, 0, 4.0, -8, 38)]]);
  return (<><Scene3D cam={cam} env="night">
    <Terrain c1="#0a0f22" c2="#1a2144" size={120} seg={30} />
    <Clock p={[0, 2.4, 0]} s={1.6} ang={s * 1.2} glow="#ff9a5a" />
    <group position={[0, 0, -8]}><Box p={[0, 4, 0]} s={[14, 8, 5]} c="#2a3350" />{Array.from({ length: 24 }, (_, i) => <Box key={i} p={[-6 + (i % 8) * 1.7, 1.4 + Math.floor(i / 8) * 2.4, 2.55]} s={[0.9, 1.1, 0.05]} c="#ffd98a" e="#ffc860" ei={i % 5 === 0 ? 0.1 : 1.0} />)}
      <Box p={[0, 8.6, 0]} s={[4, 1.2, 4]} c="#c9253a" e="#ff2a3a" ei={0.6} /><Box p={[0, 8.6, 2.1]} s={[2, 0.2, 0.05]} c="#fff" e="#fff" ei={1} /></group>
    <Motes s={s} n={60} box={[20, 8, 14]} center={[0, 3, -2]} color="#7f93d8" size={0.04} opacity={0.5} seed={51} />
  </Scene3D>
  <Pop s={s} t0={t0 + 0.2} dur={2.0} text="САМЫЙ НЕПРИЯТНЫЙ ВОПРОС" size={96} y={14} />
  <Pop s={s} t0={t0 + a(672.5)} dur={3.4} text="ЕСЛИ РЕЦЕПТ ЕСТЬ — ПОЧЕМУ МЫ НЕ ПОЛЬЗУЕМСЯ?" size={64} y={84} />
  <Card s={s} t0={t0 + a(676.04)} small="ОТВЕТ — В ОДНОЙ БОЛЬНИЦЕ" big="БАЛТИМОР" dur={2.8} /></>); };

export const ACT3: SceneDef[] = [
  { id: 30, t0: 385.42, t1: 396.52, C: S30 }, { id: 31, t0: 396.52, t1: 415.08, C: S31 }, { id: 32, t0: 415.08, t1: 437.14, C: S32 }, { id: 33, t0: 437.14, t1: 457.22, C: S33 },
  { id: 34, t0: 457.22, t1: 480.3, C: S34 }, { id: 35, t0: 480.3, t1: 495.26, C: S35 }, { id: 36, t0: 495.26, t1: 515.7, C: S36 }, { id: 37, t0: 515.7, t1: 541.56, C: S37 },
  { id: 38, t0: 541.56, t1: 575.5, C: S38 }, { id: 39, t0: 575.5, t1: 583.4, C: S39 }, { id: 40, t0: 583.4, t1: 604.0, C: S40 }, { id: 41, t0: 604.0, t1: 628.04, C: S41 },
  { id: 42, t0: 628.04, t1: 643.06, C: S42 }, { id: 43, t0: 643.06, t1: 661.46, C: S43 }, { id: 44, t0: 661.46, t1: 670.14, C: S44 }, { id: 45, t0: 670.14, t1: 680.02, C: S45 },
];
void AbsoluteFill; void Person; void Microscope;
