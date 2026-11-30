// Land animals, plants, people and props. Pure functions of time.
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3, rnd } from "../kit/util";
import { Tube, Ball, Box, Cyl, sm, fbm } from "../lib/core";

type Common = { p?: V3; s?: number; rot?: V3; t: number };
const G: React.FC<{ p?: V3; s?: number; rot?: V3; children?: React.ReactNode }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], children }) => <group position={p} scale={s} rotation={rot}>{children}</group>;

/** Giant tortoise (Jonathan). Faces +x. */
export const Tortoise: React.FC<Common & { walk?: number; eat?: number }> = ({ p, s, rot, t, walk = 1, eat = 0 }) => {
  const shell = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5); const pos = g.attributes.position as THREE.BufferAttribute; const col = new Float32Array(pos.count * 3);
    const a = new THREE.Color("#7a6a45"), b = new THREE.Color("#3e3220"), m = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const n = fbm(x * 5 + 3, z * 5 - 2, 3); const sc = Math.abs(Math.sin(x * 9) * Math.sin(z * 9)); m.copy(a).lerp(b, 0.25 + 0.55 * (1 - Math.min(1, sc * 2.2)) + 0.25 * n); col[i * 3] = m.r; col[i * 3 + 1] = m.g; col[i * 3 + 2] = m.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, []);
  const ph = t * 1.1 * walk; const bob = Math.sin(ph * 2) * 0.02 * walk;
  const skin = "#8a7d63";
  const neckX = 1.0 + eat * 0.12, neckY = 0.42 - eat * 0.28;
  return (
    <G p={p} s={s} rot={rot}>
      <group position={[0, 0.5 + bob, 0]}>
        <mesh geometry={shell} scale={[1.2, 0.72, 0.95]}><meshStandardMaterial vertexColors roughness={0.85} /></mesh>
        <mesh position={[0, -0.02, 0]} scale={[1.2, 0.08, 0.95]}><cylinderGeometry args={[1, 1, 1, 30]} /><meshStandardMaterial color="#b0a483" roughness={0.9} /></mesh>
      </group>
      {[[0.65, 1], [0.65, -1], [-0.65, 1], [-0.65, -1]].map(([x, sd], i) => { const q = Math.sin(ph * 2 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.25 * walk; return <Cyl key={i} p={[x + q * 0.4, 0.28, sd * 0.62]} r={0.2} r2={0.17} h={0.6} c={skin} rot={[0, 0, q * 0.5]} rough={0.9} />; })}
      <Tube from={[0.95, 0.55, 0]} dir={[neckX, neckY - 0.45, 0]} len={0.9} seg={4} r={0.17} color={skin} t={t} amp={0.02} rough={0.9} />
      <Ball p={[1.95 + eat * 0.15, 0.62 - eat * 0.42, 0]} r={[0.3, 0.22, 0.2]} c={skin} rough={0.9} />
      <Ball p={[2.12 + eat * 0.15, 0.7 - eat * 0.42, 0.14]} r={0.045} c="#101010" /><Ball p={[2.12 + eat * 0.15, 0.7 - eat * 0.42, -0.14]} r={0.045} c="#101010" />
      <Ball p={[2.15 + eat * 0.15, 0.57 - eat * 0.42, 0]} r={[0.1, 0.05, 0.12]} c="#6b5a45" />
    </G>
  );
};

/** Naked mole-rat. Faces +x. */
export const MoleRat: React.FC<Common & { walk?: number }> = ({ p, s, rot, t, walk = 1 }) => {
  const body = useMemo(() => {
    const g = new THREE.CapsuleGeometry(0.42, 0.9, 10, 24); g.rotateZ(Math.PI / 2); const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const n = fbm(x * 4.5 + y * 2, z * 4.5, 3) - 0.5 + 0.35 * Math.sin(x * 22) * 0.2; const l = Math.hypot(y, z) || 1; pos.setY(i, y + (y / l) * n * 0.1); pos.setZ(i, z + (z / l) * n * 0.1); }
    g.computeVertexNormals(); return g;
  }, []);
  const q = t * 7 * walk; const skin = "#e8a798";
  return (
    <G p={p} s={s} rot={rot}>
      <mesh geometry={body} position={[0, 0.42, 0]} scale={[1, 0.9, 0.95]}><meshStandardMaterial color={skin} roughness={0.55} /></mesh>
      <Ball p={[0.95, 0.46, 0]} r={[0.38, 0.33, 0.33]} c={skin} rough={0.5} />
      <Box p={[1.3, 0.4, 0.07]} s={[0.2, 0.17, 0.09]} c="#f6e8c2" rough={0.35} /><Box p={[1.3, 0.4, -0.07]} s={[0.2, 0.17, 0.09]} c="#f6e8c2" rough={0.35} />
      <Ball p={[1.2, 0.55, 0.2]} r={0.035} c="#0c0c0c" /><Ball p={[1.2, 0.55, -0.2]} r={0.035} c="#0c0c0c" />
      <Ball p={[1.28, 0.5, 0]} r={[0.07, 0.05, 0.1]} c="#c97d70" />
      {[[0.5, 1], [0.5, -1], [-0.5, 1], [-0.5, -1]].map(([x, sd], i) => { const sw = Math.sin(q + (i % 3 === 0 ? 0 : Math.PI)) * 0.2 * walk; return <Cyl key={i} p={[x + sw * 0.3, 0.14, sd * 0.3]} r={0.09} r2={0.07} h={0.3} c={skin} rot={[0, 0, sw]} />; })}
      <Tube from={[-1.0, 0.42, 0]} dir={[-1, -0.2, 0]} len={0.85} seg={5} r={0.045} color={skin} t={t} amp={0.1} freq={3} />
    </G>
  );
};

/** Bristlecone pine: twisted trunk + gnarled branches + foliage tufts */
export const Pine: React.FC<Common & { h?: number; leaf?: string }> = ({ p, s, rot, t, h = 4, leaf = "#355b3a" }) => {
  const trunk = useMemo(() => {
    const pts = Array.from({ length: 10 }, (_, i) => { const f = i / 9; return new THREE.Vector3(Math.sin(f * 5.2) * 0.45 * f + 0.3 * f * f, f * h, Math.cos(f * 4.4) * 0.35 * f); });
    return new THREE.CatmullRomCurve3(pts);
  }, [h]);
  const r = rnd(7);
  const tufts = useMemo(() => Array.from({ length: 9 }, (_, i) => { const f = 0.55 + 0.45 * (i / 8); const pt = trunk.getPoint(Math.min(1, f)); return { x: pt.x + (r() - 0.5) * 1.8, y: pt.y + (r() - 0.3) * 0.5, z: pt.z + (r() - 0.5) * 1.4, sc: 0.5 + r() * 0.5, f }; }), [trunk]);
  const sway = Math.sin(t * 0.7) * 0.015;
  return (
    <G p={p} s={s} rot={rot}>
      <group rotation={[0, 0, sway]}>
        <mesh><tubeGeometry args={[trunk, 30, 0.34, 8]} /><meshStandardMaterial color="#7a5b3c" roughness={0.95} /></mesh>
        <mesh position={[0, 0.2, 0]}><coneGeometry args={[0.6, 0.6, 10]} /><meshStandardMaterial color="#6a4d33" roughness={0.95} /></mesh>
        {tufts.map((q, i) => <group key={i} position={[q.x, q.y, q.z]}><Tube from={[0, 0, 0]} dir={[q.x - trunk.getPoint(q.f).x, 0.1, q.z - trunk.getPoint(q.f).z]} len={0.01} seg={1} r={0.01} color="#7a5b3c" t={t} />
          <Ball p={[0, 0, 0]} r={[0.8 * q.sc, 0.45 * q.sc, 0.8 * q.sc]} c={leaf} rough={0.9} /><Ball p={[0.1, 0.18, 0.1]} r={[0.55 * q.sc, 0.3 * q.sc, 0.55 * q.sc]} c="#47714a" rough={0.9} /></group>)}
      </group>
    </G>
  );
};

/** aspen trunk + canopy; `leaf` colour; `fall` (0..1) is how fallen (animation of dying/regrowing) */
export const Aspen: React.FC<Common & { h?: number; leaf?: string; shimmer?: number; fall?: number }> = ({ p, s, rot, t, h = 5, leaf = "#d9b933", shimmer = 1, fall = 0 }) => {
  const sh = Math.sin(t * 3 + (p ? p[0] * 3 : 0)) * 0.03 * shimmer;
  return (
    <G p={p} s={s} rot={[rot?.[0] ?? 0, rot?.[1] ?? 0, (rot?.[2] ?? 0) + fall * 1.45]}>
      <Cyl p={[0, h / 2, 0]} r={0.12} r2={0.08} h={h} c="#efeadc" rough={0.8} seg={10} />
      {[0.2, 0.38, 0.52, 0.7, 0.85].map((f, i) => <Box key={i} p={[0.1, h * f, 0.02 * i]} s={[0.03, 0.12 + (i % 2) * 0.08, 0.12]} c="#2b2a26" rot={[0, i, 0]} />)}
      <Ball p={[sh, h + 0.4, 0]} r={[0.8, 1.1, 0.8]} c={leaf} rough={0.7} />
      <Ball p={[0.3 + sh, h * 0.82, 0.2]} r={[0.5, 0.65, 0.5]} c={leaf} rough={0.7} />
      <Ball p={[-0.3 - sh, h * 0.74, -0.15]} r={[0.45, 0.6, 0.45]} c={leaf} rough={0.7} />
    </G>
  );
};

/** simple person made of capsules. `walk` swings legs; `age` greys hair */
export const Person: React.FC<Common & { color?: string; skin?: string; walk?: number; age?: number; lie?: boolean; hunch?: number }> = ({ p, s, rot, t, color = "#3b6fb5", skin = "#e9c4a0", walk = 0, age = 0, lie = false, hunch = 0 }) => {
  const sw = Math.sin(t * 5) * 0.5 * walk;
  return (
    <G p={p} s={s} rot={rot}>
      <group rotation={[0, 0, lie ? Math.PI / 2 : 0]} position={[lie ? 0.9 : 0, lie ? 0.28 : 0, 0]}>
        <group rotation={[0, 0, -hunch * 0.3]}>
          <mesh position={[0, 1.15, 0]}><capsuleGeometry args={[0.24, 0.55, 6, 14]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
          <Ball p={[0, 1.78, 0]} r={0.22} c={skin} rough={0.6} />
          <Ball p={[0, 1.88, -0.02]} r={[0.23, 0.17, 0.23]} c={age > 0.5 ? "#e8e8ee" : "#3a2a20"} rough={0.9} />
          {[-1, 1].map((sd) => <group key={sd} position={[0, 1.4, sd * 0.32]} rotation={[sd * sw * 0.7, 0, 0.1]}><Cyl p={[0, -0.28, 0]} r={0.07} h={0.6} c={color} rough={0.7} /><Ball p={[0, -0.6, 0]} r={0.07} c={skin} /></group>)}
        </group>
        {[-1, 1].map((sd) => <group key={sd} position={[0, 0.75, sd * 0.13]} rotation={[0, 0, sd * sw]}><Cyl p={[0, -0.38, 0]} r={0.09} r2={0.07} h={0.78} c="#2a3350" rough={0.8} /><Box p={[0.08, -0.8, 0]} s={[0.26, 0.1, 0.13]} c="#222" /></group>)}
      </group>
    </G>
  );
};

export const Clock: React.FC<{ p?: V3; s?: number; rot?: V3; ang: number; color?: string; glow?: string; hours?: number }> = ({ p, s, rot, ang, color = "#e6d9b8", glow = "#ffcf7a", hours }) => (
  <G p={p} s={s} rot={rot}>
    <Cyl p={[0, 0, 0]} r={1.2} h={0.12} c="#14203a" rot={[Math.PI / 2, 0, 0]} rough={0.4} seg={48} />
    <mesh><torusGeometry args={[1.2, 0.07, 10, 56]} /><meshStandardMaterial color={color} metalness={0.5} roughness={0.35} emissive={glow} emissiveIntensity={0.25} /></mesh>
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return <Box key={i} p={[Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0.08]} s={[0.05, i % 3 === 0 ? 0.22 : 0.12, 0.04]} c={color} rot={[0, 0, -a]} e={glow} ei={0.5} />; })}
    <group position={[0, 0, 0.1]} rotation={[0, 0, -(hours ?? ang / 12)]}><Box p={[0, 0.3, 0]} s={[0.075, 0.6, 0.04]} c={color} e={glow} ei={0.4} /></group>
    <group position={[0, 0, 0.14]} rotation={[0, 0, -ang]}><Box p={[0, 0.45, 0]} s={[0.05, 0.9, 0.03]} c={glow} e={glow} ei={0.9} /></group>
    <Ball p={[0, 0, 0.16]} r={0.07} c={color} />
  </G>
);

/** hourglass: `f` = fraction of sand already fallen (0..1) */
export const Hourglass: React.FC<{ p?: V3; s?: number; rot?: V3; f: number; sand?: string }> = ({ p, s, rot, f, sand = "#ffc766" }) => (
  <G p={p} s={s} rot={rot}>
    <Cyl p={[0, 2.05, 0]} r={0.95} h={0.14} c="#6b4a2b" rough={0.6} /><Cyl p={[0, -2.05, 0]} r={0.95} h={0.14} c="#6b4a2b" rough={0.6} />
    {[0, 2.1, 4.2].map((a, i) => <Cyl key={i} p={[Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92]} r={0.05} h={4.1} c="#8a633a" rough={0.5} />)}
    <mesh position={[0, 1.0, 0]} rotation={[Math.PI, 0, 0]}><cylinderGeometry args={[0.04, 0.85, 1.9, 28, 1, true]} /><meshStandardMaterial color="#bfe4ff" transparent opacity={0.22} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    <mesh position={[0, -1.0, 0]}><cylinderGeometry args={[0.04, 0.85, 1.9, 28, 1, true]} /><meshStandardMaterial color="#bfe4ff" transparent opacity={0.22} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    <mesh position={[0, 1.0 + (0.85 * (1 - f)) * 0 + 0.0, 0]} scale={[Math.max(0.02, 1 - f), Math.max(0.02, (1 - f)), Math.max(0.02, 1 - f)]}><cylinderGeometry args={[0.02, 0.7, 1.4, 24]} /><meshStandardMaterial color={sand} emissive={sand} emissiveIntensity={0.35} roughness={0.8} /></mesh>
    <mesh position={[0, -1.9 + 0.8 * f, 0]} scale={[1, Math.max(0.03, f), 1]}><coneGeometry args={[0.8, 1.2, 24]} /><meshStandardMaterial color={sand} emissive={sand} emissiveIntensity={0.35} roughness={0.8} /></mesh>
    {f > 0.01 && f < 0.99 && <Cyl p={[0, 0, 0]} r={0.025} h={2.0} c={sand} e={sand} ei={0.8} />}
  </G>
);

export const Ship: React.FC<Common & { color?: string }> = ({ p, s, rot, color = "#3b4a63" }) => (
  <G p={p} s={s} rot={rot}>
    <mesh position={[0, 0.6, 0]} scale={[1, 1, 1]}><boxGeometry args={[10, 1.4, 2.4]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
    <mesh position={[5.5, 0.6, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1.2, 1.2, 2.4]}><coneGeometry args={[1.2, 1.6, 4]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
    <Box p={[0, 0.95, 0]} s={[10.1, 0.18, 2.5]} c="#b33a3a" />
    <Box p={[-3.5, 2.1, 0]} s={[2.2, 1.6, 1.8]} c="#e8e4da" /><Box p={[-3.5, 3.1, 0]} s={[1.4, 0.7, 1.4]} c="#d6d1c4" /><Cyl p={[-4.4, 3.3, 0]} r={0.3} h={1.2} c="#b33a3a" />
    {[0, 1, 2].map((i) => <Box key={i} p={[-0.5 + i * 2.2, 1.55, 0]} s={[1.9, 1.1, 1.9]} c={["#c9743a", "#3a8fc9", "#c9b53a"][i]} />)}
  </G>
);

export const Cake: React.FC<Common & { crumble?: number }> = ({ p, s, rot, t, crumble = 0 }) => {
  const k = 1 - crumble;
  return (
    <G p={p} s={s} rot={rot}>
      <Cyl p={[0, 0.3 * k, 0]} r={1.1 * k + 0.001} h={0.6 * k + 0.001} c="#f1d8b0" rough={0.8} />
      <Cyl p={[0, 0.92 * k, 0]} r={0.85 * k + 0.001} h={0.6 * k + 0.001} c="#f6b3c5" rough={0.7} />
      <mesh position={[0, 1.28 * k, 0]} scale={[k + 0.001, k + 0.001, k + 0.001]}><torusGeometry args={[0.7, 0.14, 12, 28]} /><meshStandardMaterial color="#fffaf0" roughness={0.5} /></mesh>
      <Ball p={[0, 1.45 * k, 0]} r={0.16 * k + 0.001} c="#d11a2a" e="#ff1a2a" ei={0.2} />
      {crumble > 0 && <>
        <mesh position={[-1.2, 0.18 * crumble, 0.3]} scale={[1, crumble + 0.01, 1]}><coneGeometry args={[0.8, 0.8, 16]} /><meshStandardMaterial color="#f7f3ea" roughness={1} /></mesh>
        {[0, 1, 2, 3].map((i) => <Ball key={i} p={[0.7 + (i % 2) * 0.4, 0.22, -0.4 + i * 0.35]} r={[0.2, 0.14, 0.17]} c="#fff6c8" e="#ffee99" ei={0.3} o={sm(0, 1, crumble)} />)}
        <Cyl p={[0.2, 0.15 * crumble, 0.9]} r={0.5} h={0.3 * crumble + 0.01} c="#e8d9b0" />
      </>}
    </G>
  );
};

export const Carrot: React.FC<Common> = ({ p, s, rot }) => (
  <G p={p} s={s} rot={rot}>
    <mesh rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.1, 0.7, 12]} /><meshStandardMaterial color="#f0831a" roughness={0.6} /></mesh>
    <Ball p={[-0.38, 0.05, 0]} r={[0.12, 0.08, 0.1]} c="#3d9a34" /><Ball p={[-0.46, -0.03, 0.04]} r={[0.12, 0.06, 0.1]} c="#2f8a2b" />
  </G>
);
export const Cucumber: React.FC<Common> = ({ p, s, rot }) => (
  <G p={p} s={s} rot={rot}><mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.1, 0.5, 6, 14]} /><meshStandardMaterial color="#4a9a40" roughness={0.5} /></mesh></G>
);

/** DNA double helix along y */
export const DNA: React.FC<Common & { len?: number; c1?: string; c2?: string }> = ({ p, s, rot, t, len = 4, c1 = "#5ad1ff", c2 = "#ff6fa0" }) => (
  <G p={p} s={s} rot={rot}>
    {Array.from({ length: 28 }, (_, i) => { const f = i / 27, a = f * 12 + t * 0.8, y = (f - 0.5) * len; return <group key={i}>
      <Ball p={[Math.cos(a) * 0.5, y, Math.sin(a) * 0.5]} r={0.11} c={c1} e={c1} ei={0.7} /><Ball p={[-Math.cos(a) * 0.5, y, -Math.sin(a) * 0.5]} r={0.11} c={c2} e={c2} ei={0.7} />
      <Cyl p={[0, y, 0]} r={0.025} h={1.0} c="#e8f1ff" rot={[Math.PI / 2, a, 0]} o={0.6} seg={6} />
    </group>; })}
  </G>
);

export const Deer: React.FC<Common & { eat?: number }> = ({ p, s, rot, t, eat = 0.5 }) => {
  const c = "#8b6a45"; const hd = Math.sin(t * 1.6) * 0.2 * eat;
  return (
    <G p={p} s={s} rot={rot}>
      <Ball p={[0, 1.1, 0]} r={[0.9, 0.42, 0.34]} c={c} rough={0.9} />
      {[[0.55, 1], [0.55, -1], [-0.55, 1], [-0.55, -1]].map(([x, sd], i) => <Cyl key={i} p={[x, 0.5, sd * 0.2]} r={0.06} r2={0.045} h={1.0} c="#5e4730" />)}
      <Tube from={[0.75, 1.25, 0]} dir={[0.5, 0.2 - eat * 1.0, 0]} len={0.7} seg={3} r={0.12} color={c} t={t} amp={0.01} />
      <Ball p={[1.38, 0.95 + hd * 0.3 + 0.1 * (1 - eat), 0]} r={[0.26, 0.15, 0.13]} c={c} rough={0.9} />
      <Ball p={[1.58, 0.92 + 0.1 * (1 - eat), 0]} r={0.05} c="#111" />
      <Tube from={[1.3, 1.1 + 0.1 * (1 - eat), 0.05]} dir={[0, 1, 0.3]} len={0.35} seg={3} r={0.015} color="#4b3a28" t={t} amp={0.0} />
    </G>
  );
};

export const Boulder: React.FC<{ p: V3; s?: V3 | number; c?: string; seed?: number }> = ({ p, s = 1, c = "#6a6a66", seed = 1 }) => {
  const g = useMemo(() => { const geo = new THREE.IcosahedronGeometry(1, 2); const pos = geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const n = 0.8 + 0.4 * fbm(x * 1.7 + seed * 9, y * 1.7 + z * 1.3, 3); pos.setXYZ(i, x * n, y * n * 0.8, z * n); } geo.computeVertexNormals(); return geo; }, [seed]);
  return <mesh geometry={g} position={p} scale={typeof s === "number" ? [s, s, s] : s}><meshStandardMaterial color={c} roughness={0.95} flatShading /></mesh>;
};

export const Flask: React.FC<{ p?: V3; s?: number; liquid?: string; level?: number }> = ({ p, s, liquid = "#7fe8c6", level = 0.5 }) => (
  <G p={p} s={s}>
    <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.45, 0.45, 1.0, 24, 1, true]} /><meshStandardMaterial color="#d6efff" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    <Cyl p={[0, level * 0.5, 0]} r={0.42} h={level} c={liquid} e={liquid} ei={0.3} o={0.7} />
  </G>
);

export const Microscope: React.FC<{ p?: V3; s?: number }> = ({ p, s }) => (
  <G p={p} s={s}>
    <Box p={[0, 0.05, 0]} s={[1.3, 0.1, 1.0]} c="#2a2f3a" metal={0.4} rough={0.4} />
    <Cyl p={[-0.4, 0.9, 0]} r={0.12} h={1.7} c="#cfd5df" rough={0.3} />
    <Cyl p={[0.15, 1.6, 0]} r={0.15} h={0.9} c="#2a2f3a" rot={[0, 0, 0.5]} />
    <Cyl p={[0.45, 1.2, 0]} r={0.1} h={0.5} c="#aab" rot={[0, 0, 0.5]} />
    <Box p={[0.2, 0.55, 0]} s={[0.8, 0.07, 0.6]} c="#3a4252" />
  </G>
);
