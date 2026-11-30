// Minimal 3D stage: low sun from behind (rim light + long shadows), sky gradient, exponential fog for depth,
// procedural ground. Replace/extend per film — the rich valley, penguin and skua builders are in
// <skill>/assets/examples/antarctida (Valley.tsx, Penguin.ts, Skua.ts, world.ts).
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cam, W, H } from "./util";

const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera; c.fov = cam.fov; c.near = 0.2; c.far = 2500; c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateProjectionMatrix();
  return null;
};

// ЗАГЛУШКА-сцена для старта. В ролике заменить миром из src/examples/antarctida (Valley.tsx + world.ts), иначе замечание «однотон».
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const fbm = (x: number, y: number, o = 5) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };
export const groundH = (x: number, z: number) => 2.2 * (fbm(x * 0.035, z * 0.035) - 0.5);

export type Actor = { x: number; z: number; yaw: number; scale: number; color?: string };

export const Stage: React.FC<{ cam: Cam; actors?: Actor[]; sky?: [string, string]; fog?: string; children?: React.ReactNode }> = ({ cam, actors = [], sky = ["#9fb7d3", "#e9e2d6"], fog = "#cfd8e2", children }) => {
  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(600, 600, 200, 200); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute; const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const y = groundH(x, z); p.setY(i, y); const n = fbm(x * 0.4 + 17, z * 0.4 - 9, 4); col[i * 3] = 0.36 + 0.06 * n; col[i * 3 + 1] = 0.34 + 0.05 * n; col[i * 3 + 2] = 0.31 + 0.04 * n; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, []);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sky[0]}, ${sky[1]})` }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} camera={{ fov: cam.fov, position: cam.pos }}>
        <CamRig cam={cam} />
        <fogExp2 attach="fog" args={[fog, 0.006]} />
        <hemisphereLight args={["#dfe8f5", "#5a5246", 0.9]} />
        <directionalLight position={[-60, 35, -70]} intensity={2.4} color="#ffe2b8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
        <mesh geometry={ground} receiveShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>
        {actors.map((a, i) => (
          <group key={i} position={[a.x, groundH(a.x, a.z), a.z]} rotation={[0, a.yaw, 0]} scale={a.scale}>
            <mesh castShadow position={[0, 0.45, 0]}><capsuleGeometry args={[0.22, 0.45, 8, 16]} /><meshStandardMaterial color={a.color ?? "#2b2b30"} roughness={0.6} /></mesh>
            <mesh castShadow position={[0, 0.42, 0.12]}><sphereGeometry args={[0.18, 20, 16]} /><meshStandardMaterial color="#f2efe8" roughness={0.7} /></mesh>
          </group>))}
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
