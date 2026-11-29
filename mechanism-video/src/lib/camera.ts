import * as THREE from 'three';
import { ease } from './timeline';

// Камера = список ключей. Между ключами плавный пролёт (ease in/out),
// ключ можно «держать»: два ключа с одинаковой позой подряд.
export type V3 = [number, number, number];
export type CamKey = { f: number; pos: V3; tgt: V3; fov?: number; roll?: number };
export type CamPose = { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; roll: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function camAt(keys: CamKey[], f: number): CamPose {
  let a = keys[0];
  let b = keys[keys.length - 1];
  if (f <= a.f) b = a;
  else if (f >= b.f) a = b;
  else
    for (let i = 0; i < keys.length - 1; i++)
      if (f >= keys[i].f && f <= keys[i + 1].f) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
  const t = a === b ? 0 : ease((f - a.f) / (b.f - a.f));
  const v = (p: V3, q: V3) => new THREE.Vector3(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t));
  return {
    pos: v(a.pos, b.pos),
    tgt: v(a.tgt, b.tgt),
    fov: lerp(a.fov ?? 35, b.fov ?? 35, t),
    roll: lerp(a.roll ?? 0, b.roll ?? 0, t),
  };
}

/** Лёгкое «дыхание» ручной камеры — чтобы кадр не стоял мёртво. */
export function breathe(p: CamPose, f: number, amp = 0.02): CamPose {
  const pos = p.pos.clone();
  pos.x += Math.sin(f * 0.031) * amp;
  pos.y += Math.sin(f * 0.023 + 1.3) * amp * 0.8;
  return { ...p, pos };
}

const tmpCam = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.01, 200);
export function applyPose(cam: THREE.PerspectiveCamera, p: CamPose) {
  cam.position.copy(p.pos);
  cam.up.set(Math.sin(p.roll), Math.cos(p.roll), 0);
  cam.lookAt(p.tgt);
  cam.fov = p.fov;
  cam.near = 0.01;
  cam.far = 200;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}

/** 3D-точка → пиксели кадра (для выносок HUD). */
export function project(p: CamPose, world: V3, W = 1080, H = 1920) {
  tmpCam.aspect = W / H;
  applyPose(tmpCam, p);
  const v = new THREE.Vector3(...world).project(tmpCam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, behind: v.z > 1 };
}
