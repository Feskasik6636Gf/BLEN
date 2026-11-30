// Shared helpers: easing, cameras, projection of a 3D point to screen (for markers).
import * as THREE from "three";

export const W = 1920, H = 1080, FPS = 60;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** smoothstep from a to b (seconds or any unit) */
export const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = (u: number) => u * u * (3 - 2 * u);
/** xorshift32 seeded RNG. Don't use a plain LCG with consecutive seeds: neighbouring seeds correlate (a "column of lights" bug). */
export const rnd = (seed: number) => { let s = (Math.imul(seed + 0x9e3779b9, 2654435761) ^ 0x5bd1e995) >>> 0 || 1; const nx = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; nx(); nx(); return nx; };

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number };
export const lv = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const camLerp = (a: Cam, b: Cam, u: number): Cam => ({ pos: lv(a.pos, b.pos, u), look: lv(a.look, b.look, u), fov: lerp(a.fov, b.fov, u) });

/** world point -> [x, y, inFront] in 1920x1080 pixels, for 2D markers that follow a 3D object */
export const project = (p: V3, cam: Cam): [number, number, boolean] => {
  const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.2, 2500); c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z < 1];
};
