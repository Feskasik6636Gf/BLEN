// Act 1: hook + the immortal jellyfish (0:00 – 2:22)
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene3D, SP, C, shots, Motes, Rays, Ball, Box, Cyl, Tube, Glow, sm, kf, Terrain, SceneDef } from "../lib/core";
import { Card, Marker } from "../kit/Overlays";
import { Pop, Scope, Stat } from "../kit/Overlays2";
import { project, lerp, clamp, rnd } from "../kit/util";
import { Jelly, Hydra, Fish, MuscleCell, NeuronCell, CellM, Planarian } from "../models/sea";
import { Clock, Hourglass, Person, Cake, DNA, Ship, Tortoise, Flask } from "../models/land";
import { Globe, ll2v } from "../models/globe";

const rotY = (a: number): [number, number, number] => [0, a, 0];

// 1 — hook: microscope view of the jellyfish
const S1: React.FC<SP> = ({ u, s }) => {
  const cam = shots(u, [[4.0, C(0, 0.1, 7.8, 0, -0.2, 0, 28), C(0, 0.25, 5.2, 0, -0.1, 0, 26)], [4.3, C(0.6, 0.7, 3.6, 0, 0.3, 0, 26), C(0.1, 0.45, 2.1, 0, 0.3, 0, 22)]]);
  return (<>
    <Scene3D cam={cam} env="deep" fogD={0.05}>
      <Jelly t={s} p={[0, 0, 0]} s={1.25} rot={[0.1, u * 0.12, 0.04]} />
      <Motes s={s} n={220} box={[12, 8, 9]} size={0.05} seed={3} />
      <Rays s={s} n={4} x={0} z={-16} spread={14} opacity={0.035} />
    </Scene3D>
    <Scope a={sm(0, 0.8, u)} />
    <Card s={s} t0={s - u + 5.4} small="УЧЁНЫЕ ВИДЕЛИ ЭТО" big="ПОД МИКРОСКОПОМ" dur={2.4} />
  </>);
};

// 2 — life and death: hourglass + four ages
const S2: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const cam = shots(u, [[3.4, C(0, 2.4, 12, 1.2, 1.8, 0, 38), C(1.2, 2.2, 10.5, 2.4, 1.6, 0, 36)], [d - 3.4, C(1.2, 2.0, 10.5, 2.8, 1.6, 0, 36), C(3.6, 1.9, 9.5, 4.2, 1.5, 0, 34)]]);
  const ages: { x: number; sc: number; age: number; hunch: number; at: number; color: string }[] = [
    { x: 2.0, sc: 0.4, age: 0, hunch: 0, at: a(11.6), color: "#ffd0a8" }, { x: 3.8, sc: 0.7, age: 0, hunch: 0, at: a(12.5), color: "#6bc47a" },
    { x: 5.6, sc: 1.0, age: 0, hunch: 0, at: a(13.3), color: "#3b6fb5" }, { x: 7.4, sc: 1.0, age: 1, hunch: 1, at: a(14.0), color: "#8a6bb5" }];
  return (<>
    <Scene3D cam={cam} env="void">
      <Terrain c1="#141a38" c2="#232d5a" size={80} seg={40} y={0} />
      <Hourglass p={[-2.2, 2.2, 0]} s={0.9} rot={[0, 0.2, 0]} f={clamp((u - 0.5) / (d - 1))} />
      <Glow pos={[-2.2, 2.2, -1]} r={3.2} color="#ffb85a" a={0.07} />
      {ages.map((g, i) => { const k = sm(g.at, g.at + 0.45, u); const gone = i === 3 ? sm(a(14.5), a(16.0), u) : 0; return k > 0.01 ? <Person key={i} t={s} p={[g.x, 0, 3.8 * gone * -1 - gone * 6]} s={g.sc * k} age={g.age} hunch={g.hunch} color={g.color} walk={gone > 0 ? 0.5 : 0} rot={[0, 0.4 - gone * 0.4, 0]} /> : null; })}
      <Motes s={s} n={90} box={[16, 8, 8]} center={[2, 3, 0]} color="#ffd9a0" size={0.05} opacity={0.5} seed={4} />
    </Scene3D>
    <Pop s={s} t0={t0 + a(14.96) + 0.0} dur={1.2} text="БЕЗ ВАРИАНТОВ" size={170} y={30} />
  </>);
};

// 3 — three escape routes (three stages)
const S3: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const cam = shots(u, [[a(19.8), C(0, 4.5, 20, 0, 1.5, 0, 34), C(0, 4, 15, 0, 1.5, 0, 34)], [a(22.3) - a(19.8), C(-5, 2.4, 8, -7, 1.2, 0, 36), C(-6, 2.2, 6, -7, 1.2, 0, 34)], [a(24.5) - a(22.3), C(-2, 2.5, 7.5, 0, 1.6, 0, 36), C(0, 2.3, 6.2, 0, 1.6, 0, 34)], [d - a(24.5), C(4, 2.4, 8, 7, 1.0, 0, 36), C(6.4, 2.0, 5.5, 7, 0.9, 0, 32)]]);
  const clockAng = kf(u, [[a(22.3), 8], [a(24.3), -3]]);
  const cutF = sm(a(25.4), a(25.9), u), grow = sm(a(25.9), a(27.2), u);
  return (<>
    <Scene3D cam={cam} env="void">
      <Terrain c1="#10152e" c2="#1d2850" size={80} seg={30} />
      {[-7, 0, 7].map((x, i) => <group key={i}><Cyl p={[x, 0.1, 0]} r={2.2} h={0.2} c="#26335e" rough={0.4} /><Glow pos={[x, 2.2, 0]} r={2.6} color={["#7fe8c6", "#ffcf7a", "#ff9ab5"][i]} a={0.07} /></group>)}
      <Tortoise t={s} p={[-7.8, 0.2, 0]} s={0.75} walk={0.35} />
      <Clock p={[0, 2.0, 0]} s={1.0} ang={clockAng} glow="#ffcf7a" />
      <Planarian t={s} p={[7 - cutF * 0.5, 0.45, 0]} s={0.9} a={0} b={1 - 0.55 * cutF * (1 - grow)} grow={grow} />
      <Planarian t={s} p={[7 + 1.6 * cutF * (1 - grow), 0.45, 1.2 * cutF * (1 - grow)]} s={0.9 * cutF} a={0.55} b={1} grow={0} />
      <Motes s={s} n={100} box={[26, 8, 10]} center={[0, 3, 0]} color="#b6c6ff" size={0.05} seed={9} />
    </Scene3D>
    <Pop s={s} t0={t0 + a(19.88)} dur={2.3} text="1" sub="ПОЧТИ НЕ СТАРЕЮТ" x={14} y={22} size={170} />
    <Pop s={s} t0={t0 + a(22.4)} dur={1.9} text="2" sub="ОТМАТЫВАЮТ ВРЕМЯ" x={14} y={22} size={170} />
    <Pop s={s} t0={t0 + a(24.6)} dur={2.4} text="3" sub="ОТРАЩИВАЮТ СЕБЯ" x={14} y={22} size={170} />
  </>);
};

// 4 — the scariest one lives inside a human; then the wall of clocks
const S4: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const cam = u < a(36.3) ? shots(u, [[a(31.9), C(1.8, 1.7, 6.4, 0, 1.4, 0, 32), C(0.9, 1.65, 4.6, 0, 1.4, 0, 28)], [a(36.3) - a(31.9), C(-0.6, 1.5, 3.2, 0, 1.35, 0, 30), C(-0.1, 1.45, 2.1, 0, 1.4, 0, 24)]])
    : shots(u - a(36.3), [[d - a(36.3), C(-6, 4.5, 14, 0, 3.5, 0, 36), C(6, 4.5, 12, 0, 3.5, 0, 36)]]);
  const beat = 1 + 0.22 * Math.max(0, Math.sin(s * 5.2));
  const wall = u >= a(36.0);
  return (<>
    <Scene3D cam={cam} env="night">
      {!wall && <>
        <Terrain c1="#0a0f22" c2="#1a2144" size={40} seg={20} />
        <Box p={[0, 3, -4]} s={[16, 8, 0.2]} c="#0c1230" />
        <Person t={s} p={[0, 0, 0]} s={1.0} color="#0c0f20" skin="#1a1d33" rot={[0, 0.3, 0]} />
        <Ball p={[0.02, 1.35, 0.17]} r={0.13 * beat} c="#ff3040" e="#ff2030" ei={2.2} />
        <Glow pos={[0.02, 1.35, 0.2]} r={0.5 * beat} color="#ff3040" a={0.32} />
        <pointLight position={[0.1, 1.4, 0.8]} intensity={1.8} color="#ff3040" distance={5} />
        {[0, 1, 2, 3, 4].map((i) => <Tube key={i} from={[0.02, 1.35, 0.2]} dir={[Math.cos(i * 1.3) * 0.5, Math.sin(i * 1.3) * 0.5 + 0.2, 0.5]} len={0.5 + 0.2 * (i % 2)} seg={5} r={0.012} color="#ff6a74" emissive="#ff2030" t={s} phase={i} amp={0.05} />)}
      </>}
      {wall && <>
        <Box p={[0, 3.5, -2.2]} s={[26, 12, 0.3]} c="#0d1330" />
        {Array.from({ length: 15 }, (_, i) => { const cx = (i % 5 - 2) * 3.3, cy = (Math.floor(i / 5)) * 3.2 + 1.2; const rev = i === 7; const ang = (rev ? -1 : 1) * (s - t0) * (0.9 + (i % 4) * 0.25); const stopped = i === 11; return <Clock key={i} p={[cx, cy, -1.9]} s={1.2} ang={stopped ? 2.0 : ang} glow={rev ? "#7fe8c6" : stopped ? "#ff5a5f" : "#ffcf7a"} />; })}
      </>}
      <Motes s={s} n={80} box={[14, 7, 8]} center={[0, 2.5, 0]} color="#7f93d8" size={0.04} opacity={0.5} seed={5} />
    </Scene3D>
    <Pop s={s} t0={t0 + a(32.44)} dur={2.3} text="ТОЛЬКО ОН УБИВАЕТ" size={120} y={80} />
    <Pop s={s} t0={t0 + a(35.16)} dur={1.6} text="ОБ ЭТОМ — В КОНЦЕ" size={110} y={80} />
    <Pop s={s} t0={t0 + a(36.44)} dur={2.6} text="КТО ОБМАНУЛ ЧАСЫ" size={150} y={86} />
  </>);
};

// 5 — Turritopsis dohrnii
const Finger: React.FC<{ p: [number, number, number]; r?: [number, number, number] }> = ({ p, r = [0, 0, 0] }) => (
  <group position={p} rotation={r}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.78, 2.6, 10, 24]} /><meshStandardMaterial color="#efb494" roughness={0.6} /></mesh>
    <mesh position={[0.5, 0.74, 0]} scale={[1.05, 0.12, 0.72]}><sphereGeometry args={[1, 24, 14]} /><meshStandardMaterial color="#f6cdbb" roughness={0.25} /></mesh>
  </group>);
const S5: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const m = u < a(45.8) ? 0 : u < a(50.2) ? 1 : 2;
  const cam = m === 0 ? shots(u, [[a(45.8), C(0, 0.3, 9, 0, 0, 0, 30), C(0.5, 0.2, 5.5, 0, 0, 0, 30)]])
    : m === 1 ? shots(u - a(45.8), [[a(50.2) - a(45.8), C(-0.5, 1.5, 6.0, 0.0, 0.2, 0, 32), C(0.3, 1.0, 4.4, 0.4, 0.1, 0, 30)]])
    : shots(u - a(50.2), [[d - a(50.2), C(0.9, 0.5, 4.2, 0, 0.1, 0, 28), C(0.25, 0.25, 2.4, 0, 0.1, 0, 22)]]);
  const jx = m === 1 ? 0.0 : 0;
  const mk = project([0.1, 0.65, 0], cam);
  return (<>
    <Scene3D cam={cam} env={m === 1 ? "lab" : "deep"} fogD={m === 1 ? 0.01 : 0.04}>
      {m === 1 && <>
        <Finger p={[1.0, -0.4, -1.5]} r={[0.0, 0.0, -0.1]} />
        <Jelly t={s} p={[-0.6, 0.35, 0.3]} s={0.34} rot={[0.1, u * 0.2, 0]} />
        <Glow pos={[0, 0, 0]} r={0.01} color="#fff" a={0} />
      </>}
      {m !== 1 && <>
        <Jelly t={s} p={[jx, m === 2 ? 0.0 : -0.1, 0]} s={m === 2 ? 1.3 : 1.0} rot={[0.12, u * 0.15, 0.05]} />
        <Motes s={s} n={160} box={[12, 7, 9]} size={0.045} seed={8} />
        <Rays s={s} n={4} x={0} z={-16} spread={14} opacity={0.035} />
      </>}
    </Scene3D>
    <Pop s={s} t0={t0 + a(41.74)} dur={3.6} text="TURRITOPSIS DOHRNII" sub="БЕССМЕРТНАЯ МЕДУЗА" size={120} y={80} />
    {m === 1 && <Marker x={mk[0]} y={mk[1]} r={70} text="4,5 мм" a={sm(a(46.4), a(47.0), u)} align="right" />}
    <Stat s={s} t0={t0 + a(46.0)} dur={3.4} label="КОЛОКОЛ" value="4,5 мм" />
    <Pop s={s} t0={t0 + a(50.5)} dur={2.6} text="КРАСНОЕ ПЯТНЫШКО" size={100} y={84} />
  </>);
};

// 6 — the ordinary jellyfish life cycle (ring of stations, camera in the middle)
const S6: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const ang = kf(u, [[0, -0.4], [a(57.3), 0], [a(59.8), 1], [a(62.0), 2], [a(64.0), 3], [a(65.8), 4], [d, 4.3]]) * (Math.PI * 2 / 5);
  const R = 6; const cam = C(0, 1.6, 0, Math.cos(ang) * R, 1.0, Math.sin(ang) * R, 52);
  cam.pos = [-Math.cos(ang) * 4.2, 1.8, -Math.sin(ang) * 4.2]; cam.look = [Math.cos(ang) * 2, 0.9, Math.sin(ang) * 2];
  const st = (k: number): [number, number, number] => [Math.cos(k * Math.PI * 2 / 5) * R, 0, Math.sin(k * Math.PI * 2 / 5) * R];
  const dies = sm(a(65.8), a(66.8), u);
  return (<>
    <Scene3D cam={cam} env="shallow">
      <Terrain c1="#c9b27a" c2="#8f7a4e" size={120} seg={50} y={-0.1} k={0.5} />
      {/* 0 larva */}
      <group position={st(0)}>{[0, 1, 2].map((i) => <Ball key={i} p={[Math.sin(s * 0.8 + i * 2) * 0.8, 1.2 + 0.3 * Math.sin(s + i), Math.cos(s * 0.6 + i) * 0.8]} r={[0.16, 0.07, 0.07]} c="#ffd0e8" e="#ff9ad0" ei={0.5} />)}</group>
      {/* 1 settles */}
      <group position={st(1)}><Ball p={[0, 0.1 + 0.5 * (1 - sm(a(60.0), a(61.5), u)), 0]} r={[0.2, 0.09, 0.09]} c="#ffd0e8" e="#ff9ad0" ei={0.5} /><Cyl p={[0, 0.0, 0]} r={0.6} h={0.12} c="#6a5a45" /></group>
      {/* 2 polyp */}
      <group position={st(2)}><Hydra t={s} s={0.7} color="#ffb0c0" tent={6} stalk={1.3} grow={sm(a(62.0), a(63.2), u)} /></group>
      {/* 3 releases medusae */}
      <group position={st(3)}><Hydra t={s} s={0.7} color="#ffb0c0" tent={6} stalk={1.3} />
        {[0, 1, 2].map((i) => { const k = sm(a(63.4 + i * 0.6), a(64.8 + i * 0.6), u); return k > 0.01 ? <Jelly key={i} t={s + i} p={[0.2 + i * 0.35, 1.2 + k * (2.0 + i * 0.5), 0.1 * i]} s={0.38 * k} color="#bfe8ff" tent={8} /> : null; })}</group>
      {/* 4 adults reproduce and die */}
      <group position={st(4)}>{[0, 1, 2].map((i) => <Jelly key={i} t={s + i} p={[i * 0.9 - 0.9, 1.5 - dies * 1.35 + 0.2 * Math.sin(s + i), 0.3 * i]} s={0.85 * (1 - 0.5 * dies)} color={dies > 0.3 ? "#9aa6b0" : "#bfe8ff"} opacity={0.5 * (1 - 0.6 * dies)} />)}</group>
      <Motes s={s} n={140} box={[22, 7, 22]} center={[0, 3, 0]} size={0.04} seed={6} />
    </Scene3D>
    <Card s={s} t0={t0 + a(57.5)} small="ОБЫЧНАЯ МЕДУЗА · ПО СЦЕНАРИЮ" big="" dur={8.5} />
    <Pop s={s} t0={t0 + a(60.0)} dur={1.8} text="ЛИЧИНКА → ПОЛИП" size={110} y={82} />
    <Pop s={s} t0={t0 + a(63.4)} dur={1.8} text="ПОЛИП → МЕДУЗЫ" size={110} y={82} />
    <Pop s={s} t0={t0 + a(66.86)} dur={1.0} text="КОНЕЦ" size={230} y={46} />
    <AbsoluteFill style={{ background: "#000", opacity: 0.55 * sm(a(66.86), a(67.3), u) }} />
  </>);
};

// 7 — reverse ageing
const S7: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const shr = sm(a(75.4), a(77.2), u); const fall = sm(a(76.4), a(78.4), u);
  const polypG = sm(a(78.6), a(80.6), u);
  const cam = shots(u, [[a(71.4), C(0, 1.6, 8, 0, 1.4, 0, 34), C(0.5, 1.7, 6.6, 0, 1.5, 0, 32)], [a(75.4) - a(71.4), C(-2.6, 1.8, 5.6, 0, 1.5, 0, 34), C(2.6, 1.9, 5.8, 0, 1.4, 0, 34)], [a(79.0) - a(75.4), C(0.5, 1.8, 6.2, 0, 0.9, 0, 34), C(-0.3, 1.0, 4.2, 0, 0.7, 0, 30)], [a(81.8) - a(79.0), C(-0.5, 1.7, 7.0, 0, 1.0, 0, 34), C(1.5, 1.7, 7.0, 0.2, 1.0, 0, 32)], [d - a(81.8), C(1, 2.4, 8, 0, 1.6, 0, 36), C(-1, 2.8, 9.5, 0, 1.9, 0, 36)]]);
  const evt = u < a(73.0) ? 0 : u < a(74.2) ? 1 : 2; // hunger, wound, cold
  const clockAng = kf(u, [[a(79.1), 5], [a(81.5), -1.5]]);
  const born = (i: number) => sm(a(82.2 + i * 0.9), a(84.0 + i * 0.9), u);
  return (<>
    <Scene3D cam={cam} env={u > a(75.4) && u < a(81.8) ? "deep" : "shallow"}>
      <Terrain c1="#9a8760" c2="#6b5a3a" size={60} seg={40} y={-0.2} />
      {fall < 0.99 && <Jelly t={s} p={[0, 2.4 - 2.2 * fall + 0.12 * Math.sin(s * 2), 0]} s={1.1} shrink={shr} color={evt === 2 && u < a(75.4) ? "#9fd0ff" : evt === 1 && u < a(75.4) ? "#ffb0b0" : "#bfe8ff"} opacity={u < a(73) ? 0.35 + 0.2 * (1 - sm(a(71.5), a(73), u)) : 0.5} />}
      {fall >= 0.99 && polypG < 0.2 && <Ball p={[0, 0.12, 0]} r={0.28} c="#7a9a7a" rough={1} />}
      {fall >= 0.99 && polypG > 0.01 && <Hydra t={s} p={[0, 0, 0]} s={1.0} color="#ffb0c0" tent={7} grow={polypG} bud={sm(a(82.0), a(83.5), u)} />}
      {[0, 1, 2].map((i) => { const k = born(i); return k > 0.01 ? <Jelly key={i} t={s + i} p={[0.4 + i * 0.9, 1.8 + k * (1.5 + i * 0.6), -0.2 * i]} s={0.5 * k} tent={8} /> : null; })}
      {evt === 2 && u < a(75.4) && Array.from({ length: 40 }, (_, i) => { const r = rnd(i + 1); return <Ball key={i} p={[(r() - 0.5) * 5, 1 + r() * 3 - ((s * 0.3 + r()) % 1) * 1.2, (r() - 0.5) * 3]} r={0.04} c="#cdeaff" e="#9ad0ff" ei={1} />; })}
      {evt === 1 && u < a(75.4) && Array.from({ length: 10 }, (_, i) => <Ball key={i} p={[Math.sin(i * 2.3) * 0.9, 2.3 + Math.cos(i * 1.7) * 0.5, 0.4]} r={0.05} c="#ff4a4a" e="#ff2020" ei={1.6} />)}
      <Motes s={s} n={120} box={[14, 7, 8]} center={[0, 3, 0]} size={0.04} seed={7} />
    </Scene3D>
    {u > a(79.0) && u < a(82.0) && <div style={{ position: "absolute", right: 170, top: 190, width: 300, height: 300 }}><svg viewBox="-1.4 -1.4 2.8 2.8" width={300} height={300}><circle r={1.2} fill="rgba(10,18,40,0.6)" stroke="#fff3dc" strokeWidth={0.06} />{Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-1.0} x2={0} y2={-1.12} stroke="#fff3dc" strokeWidth={0.05} transform={`rotate(${i * 30})`} />)}<line x1={0} y1={0} x2={0} y2={-0.9} stroke="#ffcf7a" strokeWidth={0.07} transform={`rotate(${clockAng * 57.3})`} /></svg></div>}
    <Pop s={s} t0={t0 + a(71.56)} dur={1.5} text="ГОЛОД" size={150} y={80} /><Pop s={s} t0={t0 + a(73.0)} dur={1.1} text="РАНЕНИЕ" size={150} y={80} /><Pop s={s} t0={t0 + a(74.3)} dur={1.5} text="ХОЛОД" size={150} y={80} />
    <Pop s={s} t0={t0 + a(79.1)} dur={2.6} text="СНОВА РЕБЁНОК" size={140} y={86} />
    <Pop s={s} t0={t0 + a(85.2)} dur={1.2} text="ТЕ ЖЕ ГЕНЫ" size={150} y={86} />
  </>);
};

// 8 — cells change profession
const S8: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const cam = shots(u, [[a(90.5), C(0, 0.4, 7, 0, 0, 0, 36), C(0.6, 0.3, 5.5, 0, 0, 0, 34)], [a(95.4) - a(90.5), C(-0.5, 0.6, 5.6, 0, 0, 0, 34), C(1.2, 0.2, 4.6, 0, 0, 0, 32)], [d - a(95.4), C(0, 0.3, 7.5, 0, 0, 0, 36), C(0, 0.2, 6, 0, 0, 0, 34)]]);
  const m1 = sm(a(91.2), a(92.2), u), m2 = sm(a(93.4), a(94.4), u);
  return (<>
    <Scene3D cam={cam} env="micro">
      {m1 < 0.99 && <MuscleCell t={s} p={[0, 0, 0]} s={1.5 * (1 - m1)} rot={[0, 0.3, 0.1 + m1 * 2]} />}
      {m1 > 0.01 && m2 < 0.99 && <NeuronCell t={s} p={[0, 0, 0]} s={1.5 * m1 * (1 - m2)} rot={[0, u * 0.3, 0]} />}
      {m2 > 0.01 && <CellM t={s} p={[0, 0, 0]} s={1.2 * m2} color="#ffd27a" nuc="#b3541e" o={0.5} />}
      {Array.from({ length: 30 }, (_, i) => { const r = rnd(i + 5); const an = r() * 6.28 + s * 0.2; return <Ball key={i} p={[Math.cos(an) * (3 + r() * 3), (r() - 0.5) * 4, Math.sin(an) * (2 + r() * 3) - 2]} r={0.1 + r() * 0.2} c="#8fffd8" e="#6fffd0" ei={0.3} o={0.35} />; })}
      <Motes s={s} n={120} box={[14, 8, 8]} size={0.05} color="#bfffe8" seed={12} />
    </Scene3D>
    <Pop s={s} t0={t0 + a(88.24)} dur={2.2} text="КЛЕТКИ МЕНЯЮТ ПРОФЕССИЮ" size={105} y={84} />
    <Pop s={s} t0={t0 + a(90.58)} dur={2.0} text="МЫШЦА → НЕРВ" size={130} y={16} x={50} color="#ffb4a8" />
    <Pop s={s} t0={t0 + a(92.9)} dur={2.2} text="НЕРВ → ДРУГАЯ" size={130} y={16} color="#7bbcff" />
    <Pop s={s} t0={t0 + a(95.42)} dur={2.8} text="ТРАНСДИФФЕРЕНЦИРОВКА" size={96} y={50} />
  </>);
};

// 9 — cake back to flour, eggs, sugar
const S9: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const crumble = sm(a(100.4), a(103.2), u);
  const cam = shots(u, [[d, C(-3.4, 2.6, 4.2, 0, 0.7, 0, 36), C(3.2, 2.2, 4.4, 0, 0.6, 0, 34)]]);
  return (<>
    <Scene3D cam={cam} env="lab">
      <Box p={[0, -0.2, 0]} s={[12, 0.4, 7]} c="#8a5a35" rough={0.5} />
      <Cake t={s} p={[0, 0, 0]} s={1.2} crumble={crumble} />
      {crumble > 0.3 && [0, 1, 2].map((i) => <Ball key={i} p={[2.0 + i * 0.5, 0.2, -0.3 + i * 0.3]} r={[0.22, 0.28, 0.22]} c="#fff6e2" o={sm(0.3, 0.8, crumble)} />)}
      {crumble > 0.3 && [0, 1, 2, 3, 4].map((i) => <Box key={i} p={[-2.0 + (i % 3) * 0.28, 0.12 + Math.floor(i / 3) * 0.22, 0.3 + (i % 2) * 0.3]} s={[0.2, 0.2, 0.2]} c="#ffffff" o={sm(0.3, 0.8, crumble)} />)}
      <Motes s={s} n={90} box={[8, 4, 6]} center={[0, 1.5, 0]} color="#fff8e6" size={0.04} seed={13} />
    </Scene3D>
    <Pop s={s} t0={t0 + a(98.7)} dur={2.4} text="ТОРТ" size={200} y={20} x={20} />
    <Pop s={s} t0={t0 + a(101.5)} dur={2.6} text="МУКА · ЯЙЦА · САХАР" size={110} y={86} />
    <Pop s={s} t0={t0 + a(104.34)} dur={0.9} text="ВОТ ТАК" size={170} y={20} x={80} />
  </>);
};

// 10 — the accidental discovery in the Italian lab
const S10: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const cam = shots(u, [[a(107.1), C(-1, 2.8, 11, 0, 2.0, 0, 38), C(0, 2.6, 9.0, 0.5, 2.0, 0, 34)], [a(113.0) - a(107.1), C(4, 2.8, 6, 1.5, 2.0, 0, 34), C(3.2, 2.6, 5, 1.5, 2.0, 0, 30)], [d - a(113.0), C(0.6, 2.4, 6.5, 1.2, 1.9, 0, 32), C(1.2, 2.2, 5.0, 1.2, 1.9, 0, 28)]]);
  const shr = sm(a(114.4), a(116.4), u), sink = sm(a(115.0), a(117.0), u), pol = sm(a(117.2), a(118.9), u);
  const clk = (s - t0) * 4;
  return (<>
    <Scene3D cam={cam} env="lab">
      <Box p={[0, -0.1, 0]} s={[20, 0.2, 12]} c="#6a7488" rough={0.6} />
      <Box p={[0, 4, -4.2]} s={[20, 9, 0.3]} c="#bfc9d8" />
      <Clock p={[-4.5, 5.2, -4]} s={1.1} ang={clk} glow="#ff9a5a" />
      <Box p={[1.3, 1.1, 0]} s={[6.2, 0.2, 2.6]} c="#8a5a35" rough={0.5} />
      <group position={[1.3, 1.2, 0]}>
        <mesh position={[0, 1.2, 0]}><boxGeometry args={[2.6, 2.4, 1.8]} /><meshStandardMaterial color="#9fe2ff" transparent opacity={0.22} depthWrite={false} /></mesh>
        <Box p={[0, 0.9, 0]} s={[2.5, 1.7, 1.7]} c="#4aa6c9" o={0.35} />
        {sink < 0.99 && <Jelly t={s} p={[0, 1.7 - 1.3 * sink, 0]} s={0.45} shrink={shr} />}
        {sink >= 0.99 && pol < 0.15 && <Ball p={[0, 0.1, 0]} r={[0.28, 0.2, 0.28]} c="#7f8f6a" rough={1} />}
        {pol > 0.01 && <Hydra t={s} s={0.45} color="#ffb0c0" grow={pol} tent={6} />}
      </group>
      <Flask p={[-1.4, 1.2, 0.4]} s={0.9} liquid="#7fe8c6" level={0.5} /><Flask p={[-2.2, 1.2, -0.3]} s={0.7} liquid="#ffb27a" level={0.7} />
      <Person t={s} p={[-0.6, 0, 2.4]} color="#f4f6fa" rot={[0, 0.5, 0]} s={1.0} /><Person t={s} p={[3.6, 0, 2.2]} color="#f4f6fa" rot={[0, -0.6, 0]} s={0.97} skin="#c68a63" age={1} />
    </Scene3D>
    <Card s={s} t0={t0 + 0.5} small="ИТАЛИЯ · НАЧАЛО 1990-х" big="СЛУЧАЙНО" dur={5.0} />
    <Pop s={s} t0={t0 + a(113.0)} dur={1.2} text="НЕ УМИРАЮТ" size={150} y={84} />
    <Pop s={s} t0={t0 + a(116.0)} dur={2.6} text="КОМОЧЕК, КАК МОХ" size={110} y={84} />
  </>);
};

// 11 — immortal is not invulnerable
const S11: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const cam = shots(u, [[a(122.9), C(0, 1.6, 9, 0, 1.6, 0, 34), C(0.5, 1.8, 7.6, 0, 1.6, 0, 32)], [a(129.0) - a(122.9), C(-3, 1.6, 7, 0, 1.5, 0, 34), C(1.5, 1.4, 5.6, 1, 1.4, 0, 34)], [d - a(129.0), C(0, 1.8, 7.5, 0, 1.6, 0, 34), C(0, 1.8, 6.4, 0, 1.6, 0, 32)]]);
  const fx = kf(u, [[a(123.0), 6], [a(125.2), 1.4], [a(126.0), 1.0]]);
  const eaten = sm(a(126.0), a(126.9), u);
  const clk = 1 - sm(a(133.4), a(134.7), u);
  return (<>
    <Scene3D cam={cam} env="shallow">
      <Terrain c1="#9a8760" c2="#6b5a3a" size={60} seg={30} y={-1.2} />
      {eaten < 0.99 && <Jelly t={s} p={[1.0, 1.7 + 0.15 * Math.sin(s * 2), 0]} s={0.8 * (1 - 0.6 * eaten)} />}
      {u > a(122.9) && <Fish t={s} p={[fx - 1.2 + (u > a(125.5) ? 0 : 0), 1.7, 0.2]} s={1.3} mouth={sm(a(125.0), a(125.9), u)} />}
      <Jelly t={s + 2} p={[-3.4, 2.6, -2]} s={0.7} color="#d6c8ff" /><Jelly t={s + 3} p={[3.8, 2.4, -2.5]} s={1.0} color="#ffd0e0" />
      {clk > 0.01 && u > a(131.0) && <Clock p={[0, 1.8, 0]} s={1.2 * clk} ang={(s - t0) * 2} glow="#ffcf7a" />}
      <Motes s={s} n={140} box={[16, 7, 9]} center={[0, 2, 0]} size={0.04} seed={14} />
    </Scene3D>
    <Pop s={s} t0={t0 + a(122.94)} dur={2.8} text="ИХ ЕДЯТ" size={150} y={82} />
    <Pop s={s} t0={t0 + a(129.0)} dur={1.6} text="НЕ ОТ ЗУБОВ" size={150} y={82} />
    <Pop s={s} t0={t0 + a(131.0)} dur={3.7} text="НЕ БРОНЯ" sub="ПРОСТО НЕТ ЧАСОВ" size={190} y={82} />
  </>);
};

// 12 — spreading across the world in ballast water
const S12: React.FC<SP> = ({ u, s, d }) => {
  const t0 = s - u; const a = (t: number) => t - t0;
  const cam = u < a(137.4) ? shots(u, [[a(137.4), C(0, 3.2, 9, 0, 0.6, 0, 34), C(5, 2.4, 7, 2, 0.5, 0, 34)]]) : shots(u - a(137.4), [[d - a(137.4), C(0, 1.6, 6.5, 0, 0.1, 0, 36), C(0, 0.8, 4.6, 0, 0, 0, 36)]]);
  const rot = (s * 0.22);
  const dots: [number, number][] = [[41.9, 12.4], [43.0, -70], [-33.9, 18.5], [35.7, 139.7], [-37.8, 145], [51.5, 0], [29.8, -95], [-23.5, -46.6], [1.3, 103.8], [60, 10]];
  const shown = Math.floor(clamp((u - a(137.5)) / 2.4) * dots.length);
  return (<>
    <Scene3D cam={cam} env="void">
      {u < a(137.4) && <>
        <Terrain c1="#0b2a46" c2="#12527a" size={80} seg={40} y={-0.6} />
        <Ship t={s} p={[0, -0.2 + 0.1 * Math.sin(s), 0]} s={0.8} rot={[0.02 * Math.sin(s), 0.35, 0]} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Jelly key={i} t={s + i} p={[-3.2 + i * 1.2 + Math.sin(s + i) * 0.2, -0.9 + ((s * 0.2 + i * 0.17) % 1) * 0.3, 1.8]} s={0.16} tent={6} />)}
      </>}
      {u >= a(137.4) && <>
        <Globe p={[0, 0, 0]} s={2.3} rot={[0.35, rot, 0.1]} />
        <group rotation={[0.35, rot, 0.1]} scale={2.3}>
          {dots.slice(0, shown).map(([la, lo], i) => <Ball key={i} p={ll2v(la, lo, 1.02)} r={0.034} c="#ff3a3a" e="#ff2020" ei={2.5} />)}
        </group>
      </>}
    </Scene3D>
    <Pop s={s} t0={t0 + a(135.4)} dur={3.4} text="БАЛЛАСТНЫЕ ВОДЫ" size={130} y={16} />
    <Pop s={s} t0={t0 + a(138.0)} dur={2.4} text="ПО ВСЕМУ МИРУ" size={140} y={86} />
    <Pop s={s} t0={t0 + a(140.9)} dur={1.2} text="НО ОНА НЕ ОДНА" size={120} y={50} />
  </>);
};

export const ACT1: SceneDef[] = [
  { id: 1, t0: 0, t1: 8.28, C: S1 }, { id: 2, t0: 8.28, t1: 16.22, C: S2 }, { id: 3, t0: 16.22, t1: 27.26, C: S3 }, { id: 4, t0: 27.26, t1: 39.88, C: S4 },
  { id: 5, t0: 39.88, t1: 53.54, C: S5 }, { id: 6, t0: 53.54, t1: 67.86, C: S6 }, { id: 7, t0: 67.86, t1: 86.86, C: S7 }, { id: 8, t0: 86.86, t1: 98.48, C: S8 },
  { id: 9, t0: 98.48, t1: 105.32, C: S9 }, { id: 10, t0: 105.32, t1: 119.54, C: S10 }, { id: 11, t0: 119.54, t1: 135.38, C: S11 }, { id: 12, t0: 135.38, t1: 142.26, C: S12 },
];
void lerp; void rotY; void DNA; void Tortoise; void Planarian; void Box; void Cyl;
