// Core helpers: scene wrapper (3D canvas + fog + lights), camera shots, small geometry helpers.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cam, W, H, ease, clamp, camLerp, V3, rnd } from "../kit/util";

export type SP = { u: number; d: number; s: number }; // u = seconds since scene start, d = scene length, s = global seconds
export const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 35): Cam => ({ pos: [px, py, pz], look: [lx, ly, lz], fov });
export type Shot = [number, Cam, Cam];
/** camera by local time through a list of [duration, from, to] shots (each eased); the last shot holds */
export const shots = (u: number, list: Shot[]): Cam => {
  let t = 0;
  for (let i = 0; i < list.length; i++) {
    const [d, a, b] = list[i];
    if (u < t + d || i === list.length - 1) return camLerp(a, b, ease(clamp((u - t) / d)));
    t += d;
  }
  return list[0][1];
};
/** index of the current shot (for cutting content between shots) */
export const shotIdx = (u: number, durs: number[]) => { let t = 0; for (let i = 0; i < durs.length; i++) { t += durs[i]; if (u < t) return i; } return durs.length - 1; };
export const shotU = (u: number, durs: number[]) => { let t = 0; for (let i = 0; i < durs.length; i++) { if (u < t + durs[i]) return u - t; t += durs[i]; } return u - t + durs[durs.length - 1]; };

const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = cam.fov; c.near = 0.05; c.far = 900; c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateProjectionMatrix();
  return null;
};

export type Env = { bg: [string, string]; fog: string; fogD: number; amb?: [string, string, number]; key?: [string, number, V3]; fill?: [string, number, V3]; };
export const ENVS: Record<string, Env> = {
  void:   { bg: ["#070b1c", "#141a38"], fog: "#0a1028", fogD: 0.012, amb: ["#8fa4ff", "#1a1530", 0.7], key: ["#ffe9c8", 1.6, [4, 8, 6]], fill: ["#6a7dff", 0.9, [-6, 2, 4]] },
  deep:   { bg: ["#04202f", "#0a4a63"], fog: "#08394e", fogD: 0.035, amb: ["#7fd0e8", "#06202c", 0.9], key: ["#d8f6ff", 1.7, [3, 12, 5]], fill: ["#2aa3c9", 0.9, [-5, 2, 3]] },
  shallow:{ bg: ["#0a5f7f", "#32a6bf"], fog: "#1b7f9c", fogD: 0.03, amb: ["#bff2ff", "#0b4156", 1.0], key: ["#fffbe6", 2.2, [4, 14, 6]], fill: ["#46c1d9", 1.0, [-6, 2, 4]] },
  arctic: { bg: ["#04182c", "#0e3a5c"], fog: "#07304c", fogD: 0.035, amb: ["#9fd4f0", "#06182a", 1.3], key: ["#d6f0ff", 2.2, [2, 10, 5]], fill: ["#3a8fc0", 1.2, [-5, 1, 3]] },
  lab:    { bg: ["#101a2c", "#26364f"], fog: "#16223a", fogD: 0.012, amb: ["#e4eeff", "#2c2a2a", 1.0], key: ["#fff1dc", 2.2, [5, 9, 6]], fill: ["#8fb0ff", 0.9, [-6, 3, 4]] },
  micro:  { bg: ["#06141a", "#0f3a40"], fog: "#07252b", fogD: 0.03, amb: ["#a6ffe9", "#07181c", 0.9], key: ["#e6fff6", 1.6, [3, 8, 6]], fill: ["#2fc7a8", 1.1, [-5, 2, 4]] },
  dusk:   { bg: ["#1c2a52", "#f09a62"], fog: "#c98a6d", fogD: 0.012, amb: ["#ffd9b0", "#3a2a3a", 0.9], key: ["#ffb978", 2.6, [-40, 10, -40]], fill: ["#7b8bd0", 0.7, [20, 10, 20]] },
  day:    { bg: ["#7fb0e0", "#dfe9f0"], fog: "#cfdde8", fogD: 0.008, amb: ["#e4efff", "#6a6048", 1.0], key: ["#fff0d0", 2.6, [-30, 40, 20]], fill: ["#9ec1ff", 0.5, [20, 10, 10]] },
  night:  { bg: ["#050814", "#14224a"], fog: "#0a1230", fogD: 0.012, amb: ["#6f86d8", "#0a0c18", 0.6], key: ["#a8c0ff", 1.0, [-10, 20, 10]], fill: ["#22305f", 0.6, [10, 3, 5]] },
  dirt:   { bg: ["#1a1008", "#3a2512"], fog: "#2a190c", fogD: 0.05, amb: ["#e2b88a", "#1a0e06", 0.9], key: ["#ffd9a0", 1.8, [2, 6, 5]], fill: ["#a8602c", 0.9, [-4, 1, 3]] },
};

export const Scene3D: React.FC<{ cam: Cam; env: keyof typeof ENVS | Env; children?: React.ReactNode; fogD?: number }> = ({ cam, env, children, fogD }) => {
  const e = typeof env === "string" ? ENVS[env] : env;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${e.bg[0]}, ${e.bg[1]})` }}>
      <ThreeCanvas width={W} height={H} gl={{ antialias: true }} camera={{ fov: cam.fov, position: cam.pos }}>
        <CamRig cam={cam} />
        <fogExp2 attach="fog" args={[e.fog, fogD ?? e.fogD]} />
        <color attach="background" args={[e.bg[0]]} />
        <hemisphereLight args={[e.amb![0], e.amb![1], e.amb![2]]} />
        <directionalLight color={e.key![0]} intensity={e.key![1]} position={e.key![2]} />
        <directionalLight color={e.fill![0]} intensity={e.fill![1]} position={e.fill![2]} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** fbm-ish value noise for ground colours */
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x: number, y: number) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const fbm = (x: number, y: number, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };

/** Terrain patch with vertex colours from two colours + fbm; heightFn(x,z) -> y */
export const Terrain: React.FC<{ size?: number; seg?: number; c1: string; c2: string; h?: (x: number, z: number) => number; y?: number; k?: number; rough?: number }> = ({ size = 300, seg = 120, c1, c2, h = () => 0, y = 0, k = 0.3, rough = 0.95 }) => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position as THREE.BufferAttribute; const col = new Float32Array(p.count * 3);
    const a = new THREE.Color(c1), b = new THREE.Color(c2), m = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, h(x, z)); const n = fbm(x * k, z * k, 4); m.copy(a).lerp(b, n); col[i * 3] = m.r; col[i * 3 + 1] = m.g; col[i * 3 + 2] = m.b; }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
  }, [size, seg, c1, c2, k]);
  return <mesh geometry={g} position={[0, y, 0]}><meshStandardMaterial vertexColors roughness={rough} /></mesh>;
};

/** floating particles (marine snow, dust, pollen, sparks); slow drift by time */
export const Motes: React.FC<{ s: number; n?: number; box?: V3; center?: V3; color?: string; size?: number; speed?: number; seed?: number; opacity?: number }> = ({ s, n = 120, box = [12, 8, 12], center = [0, 0, 0], color = "#dff8ff", size = 0.05, speed = 0.15, seed = 1, opacity = 0.7 }) => {
  const pts = useMemo(() => { const r = rnd(seed * 977); return Array.from({ length: n }, () => [r(), r(), r(), r() * 6.28] as number[]); }, [n, seed]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(n * 3);
  pts.forEach((p, i) => {
    arr[i * 3] = center[0] + (p[0] - 0.5) * box[0] + Math.sin(s * 0.4 + p[3]) * 0.3;
    arr[i * 3 + 1] = center[1] + (((p[1] + s * speed * 0.1) % 1) - 0.5) * box[1];
    arr[i * 3 + 2] = center[2] + (p[2] - 0.5) * box[2] + Math.cos(s * 0.3 + p[3]) * 0.3;
  });
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return <points geometry={geo}><pointsMaterial color={color} size={size} sizeAttenuation transparent opacity={opacity} depthWrite={false} /></points>;
};

/** soft light shafts from above (additive cones) */
export const Rays: React.FC<{ s: number; n?: number; color?: string; x?: number; z?: number; spread?: number; height?: number; opacity?: number }> = ({ s, n = 6, color = "#bfeeff", x = 0, z = -4, spread = 10, height = 22, opacity = 0.06 }) => (
  <group>{Array.from({ length: n }, (_, i) => {
    const px = x + (i / (n - 1) - 0.5) * spread, w = 1.2 + (i % 3) * 0.8;
    return <mesh key={i} position={[px, height / 2 - 2, z - (i % 2) * 3]} rotation={[0, 0, -0.18 + 0.02 * Math.sin(s * 0.3 + i)]}>
      <cylinderGeometry args={[w * 0.4, w * 2.2, height, 12, 1, true]} />
      <meshBasicMaterial color={color} transparent opacity={opacity * (0.7 + 0.3 * Math.sin(s * 0.5 + i * 2))} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>;
  })}</group>
);

let _glowTex: THREE.CanvasTexture | null = null;
const glowTex = () => {
  if (_glowTex) return _glowTex;
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _glowTex = new THREE.CanvasTexture(c); return _glowTex;
};
/** soft round glow (sprite with radial gradient) */
export const Glow: React.FC<{ pos: V3; r: number; color: string; a?: number }> = ({ pos, r, color, a = 0.25 }) => (
  <sprite position={pos} scale={[r * 2, r * 2, 1]}><spriteMaterial map={glowTex()} color={color} transparent opacity={Math.min(1, a * 3)} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
);

/** a tentacle / tube following a wavy path */
export const Tube: React.FC<{ from: V3; dir?: V3; len: number; seg?: number; r: number; color: string; emissive?: string; t: number; phase?: number; amp?: number; freq?: number; curl?: number; opacity?: number; rough?: number }> =
({ from, dir = [0, -1, 0], len, seg = 8, r, color, emissive, t, phase = 0, amp = 0.15, freq = 3, curl = 0, opacity = 1, rough = 0.6 }) => {
  const pts: THREE.Vector3[] = [];
  const dv = new THREE.Vector3(...dir).normalize();
  const side = new THREE.Vector3(1, 0, 0).cross(dv); if (side.lengthSq() < 1e-4) side.set(0, 0, 1); side.normalize();
  const side2 = dv.clone().cross(side).normalize();
  for (let i = 0; i <= seg; i++) {
    const f = i / seg;
    const w = Math.sin(t * freq + phase - f * 4) * amp * f;
    const w2 = Math.cos(t * freq * 0.8 + phase * 1.3 - f * 3) * amp * f * 0.7;
    const cu = curl * f * f;
    pts.push(new THREE.Vector3(...from).addScaledVector(dv, f * len).addScaledVector(side, w + cu).addScaledVector(side2, w2));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return <mesh><tubeGeometry args={[curve, seg * 2, r, 6, false]} /><meshStandardMaterial color={color} emissive={emissive ?? "#000"} emissiveIntensity={emissive ? 0.8 : 0} roughness={rough} transparent={opacity < 1} opacity={opacity} /></mesh>;
};

export const Ball: React.FC<{ p: V3; r: number | V3; c: string; e?: string; ei?: number; o?: number; rough?: number; metal?: number }> = ({ p, r, c, e, ei = 0.8, o = 1, rough = 0.5, metal = 0 }) => (
  <mesh position={p} scale={typeof r === "number" ? [r, r, r] : r}><sphereGeometry args={[1, 24, 18]} />
    <meshStandardMaterial color={c} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} roughness={rough} metalness={metal} transparent={o < 1} opacity={o} depthWrite={o >= 1} /></mesh>
);
export const Box: React.FC<{ p: V3; s: V3; c: string; rot?: V3; e?: string; ei?: number; o?: number; rough?: number; metal?: number }> = ({ p, s, c, rot = [0, 0, 0], e, ei = 0.8, o = 1, rough = 0.6, metal = 0 }) => (
  <mesh position={p} rotation={rot}><boxGeometry args={s} /><meshStandardMaterial color={c} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} roughness={rough} metalness={metal} transparent={o < 1} opacity={o} /></mesh>
);
export const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; rot?: V3; r2?: number; e?: string; ei?: number; o?: number; seg?: number; rough?: number }> = ({ p, r, h, c, rot = [0, 0, 0], r2, e, ei = 0.8, o = 1, seg = 20, rough = 0.6 }) => (
  <mesh position={p} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><meshStandardMaterial color={c} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} roughness={rough} transparent={o < 1} opacity={o} /></mesh>
);

export const sm = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** smooth piecewise interpolation of keyframes [[time, value], ...] */
export const kf = (u: number, keys: [number, number][]): number => {
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) { if (u <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; const t = clamp((u - a) / (b - a)); return va + (vb - va) * t * t * (3 - 2 * t); } }
  return keys[keys.length - 1][1];
};
export type SceneDef = { id: number; t0: number; t1: number; C: React.FC<SP> };
