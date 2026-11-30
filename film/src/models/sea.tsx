// Procedural sea creatures and small organisms. Everything is a pure function of time `t` (seconds).
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../kit/util";
import { Tube, Ball, Cyl, sm } from "../lib/core";

type Common = { p?: V3; s?: number; rot?: V3; t: number };
const G: React.FC<{ p?: V3; s?: number; rot?: V3; children?: React.ReactNode }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], children }) => <group position={p} scale={s} rotation={rot}>{children}</group>;

/** Turritopsis-like jellyfish. pulse speed ~ 2 Hz, red stomach. `shrink` 0..1 squeezes it into a ball (for reverse-ageing). */
export const Jelly: React.FC<Common & { color?: string; red?: boolean; opacity?: number; tent?: number; shrink?: number; speed?: number }> = ({ p, s, rot, t, color = "#bfe8ff", red = true, opacity = 0.5, tent = 14, shrink = 0, speed = 1 }) => {
  const k = Math.sin(t * 2.4 * speed);
  const sx = (1 + 0.1 * k) * (1 - 0.45 * shrink), sy = (1 - 0.16 * k) * (1 - 0.1 * shrink);
  return (
    <G p={p} s={s} rot={rot}>
      <group scale={[sx, sy, sx]}>
        <mesh><sphereGeometry args={[1, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.25} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        <mesh scale={[0.84, 0.84, 0.84]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={0.2} transparent opacity={opacity * 0.5} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.97, 0.025, 8, 40]} /><meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={0.7} transparent opacity={0.8} /></mesh>
        {red && <Ball p={[0, 0.28, 0]} r={[0.2, 0.3, 0.2]} c="#e0262e" e="#ff2a35" ei={1.1} o={0.95} />}
        {red && [0, 1, 2, 3].map((i) => <Tube key={i} from={[Math.cos(i * 1.57) * 0.08, 0.1, Math.sin(i * 1.57) * 0.08]} len={0.55} seg={5} r={0.04} color="#ff5a5f" emissive="#ff3040" t={t} phase={i} amp={0.1} freq={2.2} />)}
      </group>
      {Array.from({ length: tent }, (_, i) => { const a = (i / tent) * 6.283; return <Tube key={i} from={[Math.cos(a) * 0.93 * sx, -0.02, Math.sin(a) * 0.93 * sx]} len={(1.5 - 0.9 * shrink)} seg={8} r={0.012} color="#ffffff" emissive={color} t={t} phase={i * 0.7} amp={0.2} freq={2.4 * speed} opacity={0.75} />; })}
    </G>
  );
};

/** Hydra / polyp: base disc, stalk, mouth cone, tentacle crown. `bud` 0..1 grows a bud on the side. `sz` overall pull-in. */
export const Hydra: React.FC<Common & { color?: string; bud?: number; tent?: number; stalk?: number; grow?: number; slit?: boolean }> = ({ p, s, rot, t, color = "#8fe07a", bud = 0, tent = 7, stalk = 1.4, grow = 1 }) => {
  const sw = Math.sin(t * 0.8) * 0.12;
  const h = stalk * grow;
  const pts = [0, 0.33, 0.66, 1].map((f) => new THREE.Vector3(Math.sin(f * 2 + t * 0.7) * 0.12 * f + sw * f, f * h, Math.cos(f * 2 + t * 0.5) * 0.06 * f));
  const curve = new THREE.CatmullRomCurve3(pts);
  const top = pts[3];
  return (
    <G p={p} s={s} rot={rot}>
      <Cyl p={[0, 0.02, 0]} r={0.34} r2={0.26} h={0.1} c="#86a08d" rough={0.9} />
      <mesh><tubeGeometry args={[curve, 20, 0.115, 10]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.22} roughness={0.35} transparent opacity={0.92} /></mesh>
      <mesh position={[top.x, top.y + 0.1, top.z]}><coneGeometry args={[0.13, 0.22, 12]} /><meshStandardMaterial color="#d2ff9f" emissive="#a8ff60" emissiveIntensity={0.3} /></mesh>
      <Ball p={[top.x, top.y + 0.2, top.z]} r={0.05} c="#3a1d10" />
      {Array.from({ length: tent }, (_, i) => { const a = (i / tent) * 6.283 + t * 0.15; return <Tube key={i} from={[top.x + Math.cos(a) * 0.1, top.y, top.z + Math.sin(a) * 0.1]} dir={[Math.cos(a) * 0.9, 0.35, Math.sin(a) * 0.9]} len={0.95 * grow} seg={9} r={0.022} color={color} emissive={color} t={t} phase={i * 1.1} amp={0.11} freq={1.8} curl={0.15 * Math.sin(t + i)} />; })}
      {bud > 0 && <group position={[0.14, h * 0.4, 0]} scale={bud}><Tube from={[0, 0, 0]} dir={[1, 0.8, 0]} len={0.5} seg={4} r={0.07} color={color} emissive={color} t={t} amp={0.02} /><Ball p={[0.38, 0.4, 0]} r={0.1} c="#c8ff9a" e="#a0ff50" ei={0.3} /></group>}
    </G>
  );
};

/** American lobster */
export const Lobster: React.FC<Common & { color?: string; walk?: number; molt?: number }> = ({ p, s, rot, t, color = "#b3442a", walk = 1, molt = 0 }) => {
  const c = molt > 0 ? "#d9c3a0" : color; const sw = Math.sin(t * 3 * walk);
  return (
    <G p={p} s={s} rot={rot}>
      <mesh position={[0.0, 0.32, 0]} scale={[1.3, 0.55, 0.7]}><sphereGeometry args={[0.55, 22, 16]} /><meshStandardMaterial color={c} roughness={0.55} /></mesh>
      <mesh position={[0.55, 0.34, 0]} scale={[0.8, 0.4, 0.45]}><coneGeometry args={[0.5, 0.8, 12]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-0.7 - i * 0.28, 0.27 - i * 0.015, 0]} scale={[0.5, 0.5 - i * 0.03, 0.6 - i * 0.05]}><sphereGeometry args={[0.38, 16, 12]} /><meshStandardMaterial color={c} roughness={0.55} /></mesh>)}
      <mesh position={[-2.2, 0.2, 0]} rotation={[0, 0, 0]} scale={[0.5, 0.1, 0.75]}><sphereGeometry args={[0.5, 12, 8]} /><meshStandardMaterial color={c} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <group position={[0.7, 0.35, sd * 0.38]} rotation={[0, sd * (0.5 + 0.08 * sw), 0]}>
            <Cyl p={[0.45, 0, 0]} r={0.1} h={0.9} c={c} rot={[0, 0, Math.PI / 2]} />
            <mesh position={[1.05, 0, 0]} scale={[0.75, 0.22, 0.34]}><sphereGeometry args={[0.65, 18, 12]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
            <mesh position={[1.62, 0.1 + 0.05 * sw, 0.0]} rotation={[0, 0, 0.1]} scale={[0.6, 0.12, 0.2]}><coneGeometry args={[0.4, 0.9, 8]} /><meshStandardMaterial color={c} /></mesh>
          </group>
          {[0, 1, 2, 3].map((i) => <Tube key={i} from={[0.3 - i * 0.28, 0.25, sd * 0.3]} dir={[0.2, -0.6, sd * 1.0]} len={0.9} seg={4} r={0.035} color={c} t={t} phase={i * 1.6 + (sd > 0 ? 0 : 3)} amp={0.1} freq={6 * walk} />)}
          <Tube from={[0.95, 0.55, sd * 0.15]} dir={[1, 0.25, sd * 0.5]} len={2.4} seg={9} r={0.016} color={c} t={t} phase={sd} amp={0.18} freq={1.6} />
          <Ball p={[0.95, 0.52, sd * 0.2]} r={0.045} c="#0a0a0a" />
        </group>))}
    </G>
  );
};

/** Greenland shark (long, slow, grey). Body is a chain of ellipsoids that bend. */
export const Shark: React.FC<Common & { speed?: number; color?: string }> = ({ p, s, rot, t, speed = 0.9, color = "#7d8893" }) => {
  const N = 12;
  const segs = useMemo(() => Array.from({ length: N }, (_, i) => i), []);
  const prof = (f: number) => (f < 0.18 ? 0.5 + 2.2 * f : 0.9 - 0.62 * ((f - 0.18) / 0.82));
  let x = 1.9; const out: React.ReactElement[] = []; let yaw = 0;
  for (const i of segs) {
    const f = i / (N - 1), rr = prof(f) * 0.62, ln = 0.34;
    const bend = Math.sin(t * speed * 2.0 - f * 3.6) * 0.07 * (0.4 + f * 1.4);
    yaw += bend;
    out.push(<mesh key={i} position={[x, 0, -Math.sin(yaw) * 0.3 * i * 0.4]} scale={[ln * 1.75, rr, rr * 0.9]}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>);
    out.push(<mesh key={"b" + i} position={[x, -rr * 0.35, -Math.sin(yaw) * 0.3 * i * 0.4]} scale={[ln * 1.7, rr * 0.7, rr * 0.82]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#aab2b8" roughness={0.9} /></mesh>);
    x -= ln * 1.5;
  }
  const tailZ = -Math.sin(yaw) * 0.3 * 11 * 0.4;
  return (
    <G p={p} s={s} rot={rot}>
      {out}
      <mesh position={[2.4, -0.05, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.5, 0.9, 0.5]}><coneGeometry args={[0.6, 0.9, 12]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
      <mesh position={[0.9, 0.78, 0]} rotation={[0, 0, -0.5]} scale={[1, 1, 0.12]}><coneGeometry args={[0.38, 0.8, 4]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
      <mesh position={[1.7, -0.35, 0.5]} rotation={[0.9, 0, -0.9]} scale={[1, 1, 0.12]}><coneGeometry args={[0.28, 0.9, 4]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[1.7, -0.35, -0.5]} rotation={[-0.9, 0, -0.9]} scale={[1, 1, 0.12]}><coneGeometry args={[0.28, 0.9, 4]} /><meshStandardMaterial color={color} /></mesh>
      <group position={[-3.6, 0, tailZ]}>
        <mesh position={[-0.35, 0.34, 0]} rotation={[0, 0, 0.9]} scale={[1, 1, 0.12]}><coneGeometry args={[0.28, 1.1, 4]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
        <mesh position={[-0.35, -0.2, 0]} rotation={[0, 0, 2.5]} scale={[1, 1, 0.12]}><coneGeometry args={[0.2, 0.7, 4]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
      </group>
      <Ball p={[2.15, 0.2, 0.38]} r={0.06} c="#0b0b0b" /><Ball p={[2.15, 0.2, -0.38]} r={0.06} c="#0b0b0b" />
      <Ball p={[2.2, 0.12, 0.42]} r={0.05} c="#d8fff0" e="#9dffe0" ei={1.4} /><Ball p={[2.2, 0.12, -0.42]} r={0.05} c="#d8fff0" e="#9dffe0" ei={1.4} />
    </G>
  );
};

/** Iceland cyprine clam (ocean quahog): two ridged valves; `open` 0..1 */
export const Clam: React.FC<Common & { open?: number; ring?: number; color?: string }> = ({ p, s, rot, t, open = 0, ring = 1, color = "#3b2a22" }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.5); const pos = g.attributes.position as THREE.BufferAttribute; const col = new Float32Array(pos.count * 3);
    const a = new THREE.Color("#b09070"), b = new THREE.Color("#5a4332"), m = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const d = Math.hypot(x + 0.5, z * 1.0, y * 0.4); const st = 0.5 + 0.5 * Math.sin(d * 34); m.copy(a).lerp(b, st * 0.8); col[i * 3] = m.r; col[i * 3 + 1] = m.g; col[i * 3 + 2] = m.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
  }, []);
  void color; void ring; void t;
  const ang = open * 0.55;
  return (
    <G p={p} s={s} rot={rot}>
      <group position={[0, 0, -0.55]} rotation={[ang, 0, 0]}><group position={[0, 0, 0.55]} scale={[1.15, 0.6, 1]} rotation={[Math.PI * 0.5, 0, 0]}><mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}><meshStandardMaterial vertexColors roughness={0.75} side={THREE.DoubleSide} /></mesh></group></group>
      <group position={[0, 0, -0.55]} rotation={[-ang, 0, 0]}><group position={[0, 0, 0.55]} scale={[1.15, 0.6, 1]} rotation={[-Math.PI * 0.5, 0, 0]}><mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]}><meshStandardMaterial vertexColors roughness={0.75} side={THREE.DoubleSide} /></mesh></group></group>
      {open > 0.1 && <Ball p={[0, 0, 0.1]} r={[0.8, 0.25 * open, 0.7]} c="#f1b9a4" e="#ff9a80" ei={0.25} />}
    </G>
  );
};

/** Planarian: flat worm, segments 0..N-1 along x; `a`,`b` = visible fraction of the body (regrow with `grow`) */
export const Planarian: React.FC<Common & { a?: number; b?: number; grow?: number; color?: string; wave?: number }> = ({ p, s, rot, t, a = 0, b = 1, grow = 1, color = "#c99b62", wave = 1 }) => {
  const N = 16; const els: React.ReactElement[] = [];
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1); const inR = f >= a - 1e-6 && f <= b + 1e-6; const vis = inR ? 1 : sm(0, 1, grow);
    if (vis < 0.02) continue;
    const w = f < 0.12 ? 0.42 + 2.8 * f : 0.78 - 0.5 * Math.pow((f - 0.12) / 0.88, 1.4);
    const x = (0.5 - f) * 3.0; const z = Math.sin(t * 3 * wave - f * 6) * 0.1 * (0.5 + f);
    els.push(<mesh key={i} position={[x, 0, z]} scale={[0.17 * vis, 0.06 * vis, 0.32 * w * vis]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>);
  }
  const headOn = a <= 0.07 || grow > 0.8;
  const hz = Math.sin(t * 3 * wave) * 0.04;
  return (
    <G p={p} s={s} rot={rot}>
      {els}
      {headOn && <group position={[1.62, 0.02, hz]}>
        <mesh scale={[0.2, 0.06, 0.34]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={color} /></mesh>
        <Ball p={[0.1, 0.06, 0.14]} r={0.065} c="#fff" /><Ball p={[0.15, 0.07, 0.14]} r={0.03} c="#111" />
        <Ball p={[0.1, 0.06, -0.14]} r={0.065} c="#fff" /><Ball p={[0.15, 0.07, -0.14]} r={0.03} c="#111" />
        <mesh position={[-0.06, 0, 0.32]} rotation={[0, 0.5, 0]} scale={[0.14, 0.04, 0.1]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={color} /></mesh>
        <mesh position={[-0.06, 0, -0.32]} rotation={[0, -0.5, 0]} scale={[0.14, 0.04, 0.1]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={color} /></mesh>
      </group>}
    </G>
  );
};

/** Tardigrade; `tun` 0..1 = dried barrel */
export const Tardigrade: React.FC<Common & { tun?: number; color?: string }> = ({ p, s, rot, t, tun = 0, color = "#e6dcc3" }) => {
  const k = 1 - tun;
  const bodyScale: V3 = [1 - 0.28 * tun, 1 - 0.1 * tun, 1 - 0.1 * tun];
  return (
    <G p={p} s={s} rot={rot}>
      <group scale={bodyScale}>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[(1.6 - i * 0.82) * (1 - 0.25 * tun), 0, 0]} scale={[0.62 * (1 + 0.15 * tun), 0.62, 0.6]}><sphereGeometry args={[0.8 + (i === 0 ? -0.1 : 0), 20, 16]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.18} roughness={0.45} transparent opacity={0.96} /></mesh>)}
        {[0, 1, 2, 3].map((i) => <mesh key={"r" + i} position={[(1.2 - i * 0.82) * (1 - 0.25 * tun), 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.52 + 0.03 * tun * (i % 2), 0.02, 6, 24]} /><meshStandardMaterial color="#9a8d70" /></mesh>)}
        <Ball p={[2.35 * (1 - 0.2 * tun), 0, 0]} r={[0.35, 0.3, 0.3]} c="#efe6cf" />
        <Ball p={[2.6 * (1 - 0.2 * tun), 0.12, 0.22]} r={0.05} c="#111" /><Ball p={[2.6 * (1 - 0.2 * tun), 0.12, -0.22]} r={0.05} c="#111" />
        <mesh position={[2.72 * (1 - 0.2 * tun), -0.05, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.1, 0.15, 8]} /><meshStandardMaterial color="#7a6a58" /></mesh>
      </group>
      {k > 0.05 && [0, 1, 2, 3].map((i) => [-1, 1].map((sd) => {
        const ph = i * 1.7 + (sd > 0 ? 0 : Math.PI); const lift = Math.max(0, Math.sin(t * 4 + ph));
        const x = 1.5 - i * 0.82;
        return <group key={i + "_" + sd} position={[x, -0.35, sd * 0.45]} scale={k}>
          <Cyl p={[Math.sin(t * 4 + ph) * 0.18, -0.12 + lift * 0.1, sd * 0.1]} r={0.15} r2={0.11} h={0.4} c={color} rot={[sd * 0.5, 0, 0]} />
          {[-1, 0, 1].map((c) => <mesh key={c} position={[Math.sin(t * 4 + ph) * 0.18 + c * 0.05, -0.34 + lift * 0.1, sd * 0.2]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.02, 0.1, 5]} /><meshStandardMaterial color="#3a2f22" /></mesh>)}
        </group>;
      }))}
    </G>
  );
};

/** simple reef/predator fish */
export const Fish: React.FC<Common & { color?: string; belly?: string; mouth?: number }> = ({ p, s, rot, t, color = "#d8d046", belly = "#fff2b0", mouth = 0 }) => (
  <G p={p} s={s} rot={rot}>
    <Ball p={[0, 0, 0]} r={[0.9, 0.46, 0.28]} c={color} rough={0.35} />
    <Ball p={[0, -0.14, 0]} r={[0.8, 0.28, 0.26]} c={belly} rough={0.4} />
    <group position={[-0.85, 0, 0]} rotation={[0, Math.sin(t * 7) * 0.4, 0]}><mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.12]}><coneGeometry args={[0.4, 0.55, 3]} /><meshStandardMaterial color={color} /></mesh></group>
    <mesh position={[0, 0.5, 0]} rotation={[0, 0, 0.4]} scale={[1, 1, 0.12]}><coneGeometry args={[0.28, 0.5, 3]} /><meshStandardMaterial color={color} /></mesh>
    <Ball p={[0.6, 0.1, 0.22]} r={0.08} c="#fff" /><Ball p={[0.64, 0.1, 0.27]} r={0.04} c="#000" />
    <mesh position={[0.9, -0.05, 0]} rotation={[0, 0, mouth * 0.5]} scale={[1, 1, 0.9]}><coneGeometry args={[0.16, 0.2, 8]} /><meshStandardMaterial color="#c0803a" /></mesh>
  </G>
);

/** Muscle cell (spindle) / neuron cells for 'cells change profession' */
export const MuscleCell: React.FC<Common & { o?: number }> = ({ p, s, rot, t, o = 1 }) => (
  <G p={p} s={s} rot={rot}>
    <Ball p={[0, 0, 0]} r={[1.5, 0.42, 0.42]} c="#e0564a" e="#ff5a4a" ei={0.35} o={0.82 * o} rough={0.3} />
    {[-0.7, 0, 0.7].map((x, i) => <Ball key={i} p={[x, 0, 0]} r={[0.18, 0.15, 0.15]} c="#751e1e" o={o} />)}
    {[-1, 0, 1].map((k) => <Tube key={k} from={[-1.2, k * 0.13, 0]} dir={[1, 0, 0]} len={2.4} seg={4} r={0.03} color="#ffb4a8" t={t} amp={0.01} opacity={0.8 * o} />)}
  </G>
);
export const NeuronCell: React.FC<Common & { o?: number }> = ({ p, s, rot, t, o = 1 }) => (
  <G p={p} s={s} rot={rot}>
    <Ball p={[0, 0, 0]} r={0.55} c="#4fa3ff" e="#3a8cff" ei={0.55} o={0.88 * o} rough={0.25} />
    <Ball p={[0, 0, 0]} r={0.24} c="#14325f" o={o} />
    {Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; return <Tube key={i} from={[Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0]} dir={[Math.cos(a), Math.sin(a), Math.sin(i) * 0.3]} len={1.2 + (i % 3) * 0.3} seg={6} r={0.05} color="#7bbcff" emissive="#4fa3ff" t={t} phase={i} amp={0.08} freq={1.4} curl={0.2} opacity={0.9 * o} />; })}
  </G>
);

/** generic cell: membrane + nucleus + organelles */
export const CellM: React.FC<Common & { color?: string; nuc?: string; o?: number; glowNuc?: boolean }> = ({ p, s, rot, t, color = "#8fffd8", nuc = "#2a8f7b", o = 0.5, glowNuc = false }) => (
  <G p={p} s={s} rot={rot}>
    <Ball p={[0, 0, 0]} r={1} c={color} e={color} ei={0.25} o={o} rough={0.2} />
    <Ball p={[0.1, 0.05, 0]} r={0.42} c={nuc} e={glowNuc ? nuc : undefined} ei={1.1} />
    {Array.from({ length: 5 }, (_, i) => { const a = i * 1.26 + t * 0.4; return <Ball key={i} p={[Math.cos(a) * 0.65, Math.sin(a * 1.3) * 0.5, Math.sin(a) * 0.4]} r={[0.17, 0.1, 0.1]} c="#ffd27a" e="#ffb347" ei={0.4} />; })}
  </G>
);
