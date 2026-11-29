import React from 'react';
import * as THREE from 'three';
import { MAT, PAL, glowMat, toonMat } from '../lib/materials';
import { cached, extrude, latheGeo } from '../lib/geom';
import { Mesh, CoilSpring, Magnet, Coil, ParticleFlow, Screw } from '../lib/parts';
import { V3 } from '../lib/camera';
import { Hand } from './world';

// ДЕТАЛИ РОЛИКА «КАК ТЕЛЕФОН УСТРОЕН»: корпус телефона, сетка экрана, чип, батарея, гироскоп, вибромотор.
type B = { position?: V3; rotation?: V3; scale?: number };

const tcache = new Map<string, THREE.Material>();
export const tm = (k: string, color: string, o: { metal?: boolean; emissive?: string; ei?: number; transparent?: boolean; opacity?: number } = {}) => {
  if (!tcache.has(k)) tcache.set(k, toonMat({ color, metal: o.metal, emissive: o.emissive, emissiveIntensity: o.ei, transparent: o.transparent, opacity: o.opacity }));
  return tcache.get(k)!;
};
const gcacheM = new Map<string, THREE.Material>();
/** светящийся материал по ступеням 0..4 (без создания нового материала на каждый кадр) */
export const glowLvl = (color: string, level: number, max = 3) => {
  const q = Math.max(0, Math.min(5, Math.round(level * 5)));
  const key = `${color}:${q}`;
  if (!gcacheM.has(key)) gcacheM.set(key, glowMat(color, 0.25 + (q / 5) * max));
  return gcacheM.get(key)!;
};

const rrect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};
export const rrectGeo = (key: string, w: number, h: number, r: number, d: number, bevel = d * 0.12) => cached(`rr:${key}:${w}:${h}:${r}:${d}`, () => extrude(rrect(w, h, r), d, bevel, 8));
const flatGeo = (key: string, w: number, h: number, r: number) => cached(`rf:${key}:${w}:${h}:${r}`, () => new THREE.ShapeGeometry(rrect(w, h, r), 8));

// ───────── ТЕЛЕФОН (метры) ─────────
export const PW = 0.072, PH = 0.152, PD = 0.0085;
const ICONS = ['#ff5a5f', '#ffb547', '#6cf0c2', '#4fc3ff', '#9b8cff', '#ff8ad8', '#ffe066', '#7bf0a0', '#ff7a3d', '#5aa8ff', '#c6ff5a', '#ff4f9a', '#3de0ff', '#ffa94d', '#a78bfa', '#5ef2c0', '#ff6b6b', '#ffd43b', '#74c0fc', '#f783ac'];
export const iconPos = (i: number): [number, number] => [-0.0218 + (i % 4) * 0.0145, 0.0405 - Math.floor(i / 4) * 0.0175];

/** Корпус телефона, экран с иконками, камера сзади. tapI — индекс иконки под пальцем, tapK — секунды после касания. */
export const PhoneBody: React.FC<B & { glow?: number; tapI?: number; tapK?: number }> = ({ position, rotation, scale = 1, glow = 1, tapI = -1, tapK = -1 }) => {
  const body = rrectGeo('body', PW, PH, 0.011, PD, 0.0012);
  const bezel = flatGeo('bezel', PW - 0.0045, PH - 0.0045, 0.0095);
  const screen = flatGeo('screen', PW - 0.0075, PH - 0.0075, 0.0082);
  const icon = flatGeo('icon', 0.0112, 0.0112, 0.003);
  const pill = flatGeo('pill', 0.056, 0.0085, 0.0042);
  const lens = cached('lens', () => new THREE.CylinderGeometry(0.0052, 0.0052, 0.003, 18).rotateX(Math.PI / 2));
  const bump = rrectGeo('bump', 0.032, 0.032, 0.008, 0.0024, 0.0006);
  const z = PD / 2;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Mesh g={body} m={tm('phoneBody', '#3a4fd0', { metal: true })} />
      <mesh geometry={bezel} material={tm('bezel', '#0a0d26')} position={[0, 0, z + 0.0015]} />
      <mesh geometry={screen} material={tm('scr', '#101a52', { emissive: '#1a2a8a', ei: 0.6 * glow })} position={[0, 0, z + 0.0017]} />
      <mesh geometry={pill} material={tm('pill', '#2a3a90', { emissive: '#3d5cff', ei: 0.5 * glow })} position={[0, 0.0585, z + 0.0019]} />
      {ICONS.map((c, i) => {
        const [x, y] = iconPos(i);
        const hit = i === tapI && tapK >= 0;
        const sc = hit ? 1 + 0.35 * Math.exp(-tapK * 8) : 1;
        return <mesh key={i} geometry={icon} material={tm('ic' + c, c, { emissive: c, ei: 0.55 * glow })} position={[x, y, z + 0.0021]} scale={[sc, sc, 1]} />;
      })}
      {[0, 1, 2, 3].map((i) => <mesh key={'d' + i} geometry={icon} material={tm('dk' + ICONS[i + 8], ICONS[i + 8], { emissive: ICONS[i + 8], ei: 0.5 * glow })} position={[-0.0218 + i * 0.0145, -0.0635, z + 0.0021]} />)}
      {/* кнопки сбоку */}
      <Mesh g={cached('btn', () => new THREE.BoxGeometry(0.0016, 0.016, 0.0034))} m={tm('btnm', '#c9d6ee', { metal: true })} p={[PW / 2 + 0.0004, 0.025, 0]} />
      <Mesh g={cached('btn2', () => new THREE.BoxGeometry(0.0016, 0.011, 0.0034))} m={tm('btnm', '#c9d6ee', { metal: true })} p={[-PW / 2 - 0.0004, 0.03, 0]} />
      {/* камера сзади */}
      <Mesh g={bump} m={tm('bump', '#1a2058', { metal: true })} p={[-0.017, 0.055, -z - 0.0012]} r={[0, Math.PI, 0]} />
      {[[-0.0075, 0.0075], [0.0075, 0.0075], [0, -0.0075]].map(([x, y], i) => (
        <Mesh key={i} g={lens} m={tm('lensm', '#0a0d26')} p={[-0.017 - x, 0.055 + y, -z - 0.0034]} />
      ))}
    </group>
  );
};

// ───────── РУКА-УКАЗАТЕЛЬ (палец касается точки tip) ─────────
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
export const PointerHand: React.FC<{ tip: V3; reach: number; dir?: V3; roll?: number; curl?: number; sleeveLen?: number }> = ({ tip, reach, dir = [-0.28, 0.38, -0.88], roll = 0, curl = 0.9, sleeveLen = 0.3 }) => {
  const d = new THREE.Vector3(...dir).normalize();
  const up = new THREE.Vector3(0, 0, 1).cross(d).lengthSq() < 1e-4 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
  const x = new THREE.Vector3().crossVectors(up, d).normalize();
  const y = new THREE.Vector3().crossVectors(d, x).normalize();
  _m.makeBasis(x, y, d);
  _q.setFromRotationMatrix(_m);
  const rq = new THREE.Quaternion().setFromAxisAngle(d, roll);
  _q.premultiply(rq);
  const tipLocal = new THREE.Vector3(-0.01, 0.003, 0.205);
  const base = new THREE.Vector3(...tip).add(d.clone().multiplyScalar(-0.0)); // кончик пальца в точке касания
  const off = new THREE.Vector3(0, 0, 0.0);
  // дальше от экрана на reach (0 — касание)
  const away = new THREE.Vector3(...tip).add(new THREE.Vector3(0.085, -0.1, 0.035).multiplyScalar(reach));
  const pos = away.clone().sub(tipLocal.clone().applyQuaternion(_q)).add(off).add(base.clone().multiplyScalar(0));
  const e = new THREE.Euler().setFromQuaternion(_q);
  return <Hand pose="point" curl={curl} position={[pos.x, pos.y, pos.z]} rotation={[e.x, e.y, e.z]} scale={1} sleeveLen={sleeveLen} skin="#e39a70" />;
};

// ───────── ① СЕТКА ЭКРАНА ─────────
export const GRID = { cols: 6, rows: 8, w: 3.3, h: 4.5 };
export const gx = (c: number) => ((c + 0.5) / GRID.cols - 0.5) * GRID.w * 0.86;
export const gy = (r: number) => ((r + 0.5) / GRID.rows - 0.5) * GRID.h * 0.86;
/** Стек экрана: стекло, строки (передают), столбцы (слушают), перекрёстки светятся рядом с пальцем.
 * finger — позиция кончика пальца (x,y) и высота; scan 0..1 — луч опроса; glowK — сила отклика. */
export const TouchStack: React.FC<B & { fx: number; fy: number; hover: number; scan: number; glowK: number; showGlass?: number }> = ({ position, rotation, scale = 1, fx, fy, hover, scan, glowK, showGlass = 1 }) => {
  const rowG = cached('rowbar', () => new THREE.BoxGeometry(GRID.w * 0.92, 0.075, 0.05));
  const colG = cached('colbar', () => new THREE.BoxGeometry(0.075, GRID.h * 0.92, 0.05));
  const node = cached('xnode', () => new THREE.BoxGeometry(0.17, 0.17, 0.09));
  const base = rrectGeo('tbase', GRID.w + 0.3, GRID.h + 0.3, 0.3, 0.14, 0.03);
  const rowSel = Math.floor(scan * GRID.rows);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Mesh g={base} m={tm('tbaseM', '#171b46', { metal: true })} p={[0, 0, -0.16]} />
      {Array.from({ length: GRID.cols }).map((_, c) => <Mesh key={'c' + c} g={colG} m={tm('colM', '#ff9a2e', { metal: true, emissive: '#ff7a00', ei: 0.35 })} p={[gx(c), 0, 0]} />)}
      {Array.from({ length: GRID.rows }).map((_, r) => (
        <Mesh key={'r' + r} g={rowG} m={r === rowSel ? glowLvl('#6CF0C2', 1) : tm('rowM', '#4fc3ff', { metal: true, emissive: '#1a8fff', ei: 0.35 })} p={[0, gy(r), 0.09]} />
      ))}
      {Array.from({ length: GRID.rows }).flatMap((_, r) => Array.from({ length: GRID.cols }).map((__, c) => {
        const d2 = (gx(c) - fx) ** 2 + (gy(r) - fy) ** 2;
        const k = Math.exp(-d2 / 0.55) * glowK;
        const hot = k > 0.15;
        return <mesh key={`${r}-${c}`} geometry={node} material={hot ? glowLvl('#FFB547', k) : tm('nodeM', '#8a98c8', { metal: true })} position={[gx(c), gy(r), 0.045]} scale={hot ? 1 + 0.9 * k : 1} />;
      }))}
      {[[0, GRID.h / 2 + 0.1, GRID.w + 0.3, 0.12], [0, -GRID.h / 2 - 0.1, GRID.w + 0.3, 0.12], [GRID.w / 2 + 0.1, 0, 0.12, GRID.h + 0.3], [-GRID.w / 2 - 0.1, 0, 0.12, GRID.h + 0.3]].map(([x, y, w, h], i) => (
        <Mesh key={'fr' + i} g={cached(`frb:${w}:${h}`, () => new THREE.BoxGeometry(w, h, 0.2))} m={tm('frameM', '#c9d6ee', { metal: true })} p={[x, y, 0.2 + 0.0 * showGlass]} />
      ))}
      {/* поле вокруг пальца */}
      {glowK > 0.05 ? [0, 1, 2].map((i) => (
        <mesh key={i} geometry={cached('fieldring', () => new THREE.TorusGeometry(1, 0.025, 6, 48))} material={glowLvl('#6CF0C2', glowK * (1 - i * 0.28), 2)} position={[fx, fy, 0.32 + i * 0.01]} scale={0.45 + i * 0.4 + 0.1 * Math.sin(i)} />
      )) : null}
    </group>
  );
};
/** Палец-капсула (тот же тон кожи, что у руки) для крупных планов. */
export const Fingertip: React.FC<B> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <Mesh g={cached('ftip', () => new THREE.CapsuleGeometry(0.34, 2.4, 6, 16).rotateX(Math.PI / 2).translate(0, 0, 1.55))} m={tm('skinC', '#e39a70')} />
    <Mesh g={cached('fnail', () => new THREE.BoxGeometry(0.34, 0.05, 0.4))} m={tm('nailC', '#ffd7c4')} p={[0, 0.3, 0.4]} r={[-0.25, 0, 0]} />
  </group>
);

// ───────── ② ЧИП ─────────
export const CORE_COL = ['#ff5a5f', '#ffb547', '#6cf0c2', '#4fc3ff', '#9b8cff', '#ff8ad8'];
/** Корпус чипа с крышкой (lidUp 0..1 — крышка улетает), кристалл с ядрами, штырьки по краям. pulse 0..1 — бег сигнала по ядрам. */
export const Chip: React.FC<B & { lidUp: number; t: number; wake: number }> = ({ position, rotation, scale = 1, lidUp, t, wake }) => {
  const pkg = rrectGeo('pkg', 3.4, 3.4, 0.25, 0.2, 0.03);
  const lid = rrectGeo('lid', 2.9, 2.9, 0.18, 0.12, 0.03);
  const die = rrectGeo('die', 2.3, 2.3, 0.08, 0.1, 0.02);
  const pin = cached('pin', () => new THREE.BoxGeometry(0.08, 0.22, 0.05));
  const pinH = cached('pinH', () => new THREE.BoxGeometry(0.22, 0.08, 0.05));
  const core = cached('corebox', () => new THREE.BoxGeometry(0.62, 0.62, 0.05));
  const cells = 12;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Mesh g={pkg} m={tm('pkgM', '#2a2f70', { metal: true })} />
      {Array.from({ length: 14 }).flatMap((_, i) => {
        const p = -1.5 + (i + 0.5) * (3 / 14);
        return [
          <Mesh key={'a' + i} g={pin} m={tm('pinM', '#ffd33a', { metal: true })} p={[p, 1.78, -0.05]} ink={false} />,
          <Mesh key={'b' + i} g={pin} m={tm('pinM', '#ffd33a', { metal: true })} p={[p, -1.78, -0.05]} ink={false} />,
          <Mesh key={'c' + i} g={pinH} m={tm('pinM', '#ffd33a', { metal: true })} p={[1.78, p, -0.05]} ink={false} />,
          <Mesh key={'d' + i} g={pinH} m={tm('pinM', '#ffd33a', { metal: true })} p={[-1.78, p, -0.05]} ink={false} />,
        ];
      })}
      <Mesh g={die} m={tm('dieM', '#6f86c4', { metal: true })} p={[0, 0, 0.16]} />
      {/* ядра */}
      {Array.from({ length: 9 }).map((_, i) => {
        const cx = (i % 3 - 1) * 0.72, cy = (Math.floor(i / 3) - 1) * 0.72;
        const on = Math.sin(t * 5 - i * 0.9) > 0.35 ? wake : wake * 0.25;
        const c = CORE_COL[i % 6];
        return <mesh key={i} geometry={core} material={on > 0.4 ? glowLvl(c, 0.9) : tm('core' + c, c, { emissive: c, ei: 0.35 })} position={[cx, cy, 0.25]} scale={[1, 1, on > 0.4 ? 1.8 : 1]} />;
      })}
      {/* сетка транзисторов на кристалле */}
      {Array.from({ length: cells * cells }).map((_, i) => {
        const x = (i % cells - (cells - 1) / 2) * 0.19, y = (Math.floor(i / cells) - (cells - 1) / 2) * 0.19;
        const on = Math.sin(t * 7 + x * 2.4 + y * 1.7) > 0.5 ? wake : 0;
        return on > 0.3 ? <mesh key={i} geometry={cached('tdot', () => new THREE.BoxGeometry(0.06, 0.06, 0.02))} material={glowLvl('#6CF0C2', 0.9)} position={[x, y, 0.225]} /> : null;
      })}
      {/* крышка */}
      <group position={[lidUp * 3.4, lidUp * 1.6, 0.35 + lidUp * 0.6]} rotation={[lidUp * 0.5, lidUp * -0.6, lidUp * 0.3]}>
        <Mesh g={lid} m={tm('lidM', '#8497c8', { metal: true })} />
        <Mesh g={rrectGeo('lidtop', 2.2, 2.2, 0.12, 0.05, 0.01)} m={tm('lidTop', '#a9b8de', { metal: true })} p={[0, 0, 0.1]} />
      </group>
    </group>
  );
};
/** Увеличенный кусок кристалла: решётка транзисторов (затвор + исток + сток). wave — бегущая волна сигнала. */
export const TransistorPatch: React.FC<B & { t: number; wake: number; n?: number }> = ({ position, rotation, scale = 1, t, wake, n = 6 }) => {
  const gate = cached('tgate', () => new THREE.BoxGeometry(0.18, 0.5, 0.12));
  const sd = cached('tsd', () => new THREE.BoxGeometry(0.2, 0.5, 0.08));
  const base = rrectGeo('tpatch', n * 0.6 + 0.3, n * 0.6 + 0.3, 0.12, 0.1, 0.02);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Mesh g={base} m={tm('patchM', '#2a2f70', { metal: true })} p={[0, 0, -0.1]} />
      {Array.from({ length: n * n }).map((_, i) => {
        const cx = (i % n - (n - 1) / 2) * 0.6, cy = (Math.floor(i / n) - (n - 1) / 2) * 0.6;
        const on = Math.sin(t * 6 - (cx + cy) * 1.2) > 0.2 ? wake : 0;
        return (
          <group key={i} position={[cx, cy, 0]}>
            <Mesh g={sd} m={tm('sdM', '#4fc3ff', { metal: true })} p={[-0.2, 0, 0]} ink={false} />
            <Mesh g={sd} m={tm('sdM', '#4fc3ff', { metal: true })} p={[0.2, 0, 0]} ink={false} />
            <mesh geometry={gate} material={on > 0.4 ? glowLvl('#FFB547', 1) : tm('gateM', '#ff9a2e', { metal: true })} position={[0, 0, 0.03]} />
          </group>
        );
      })}
    </group>
  );
};

// ───────── ③ БАТАРЕЯ ─────────
export const BAT = { w: 4.4, h: 2.6, anodeX: -1.45, cathodeX: 1.45, slab: 1.2 };
const ION_N = 16;
export const ionState = (i: number, u: number) => {
  // u — фаза цикла 0..1; ион i стартует с небольшим сдвигом, чтобы шли волной
  const k = Math.min(1, Math.max(0, u * 1.35 - (i / ION_N) * 0.35));
  const s = k * k * (3 - 2 * k);
  return s; // 0 — в графите, 1 — в оксиде
};
export const BatteryCell: React.FC<B & { u: number; flow: number; wake: number }> = ({ position, rotation, scale = 1, u, flow, wake }) => {
  const sheet = cached('sheet', () => new THREE.BoxGeometry(BAT.slab, 0.035, 1.3));
  const atom = cached('atom', () => new THREE.SphereGeometry(0.11, 10, 8));
  const oxy = cached('oxy', () => new THREE.SphereGeometry(0.07, 8, 6));
  const ion = cached('ion', () => new THREE.SphereGeometry(0.11, 12, 10));
  const wire = new THREE.CatmullRomCurve3([new THREE.Vector3(BAT.anodeX, BAT.h / 2 + 0.2, 0), new THREE.Vector3(BAT.anodeX, 2.1, 0), new THREE.Vector3(0, 2.4, 0), new THREE.Vector3(BAT.cathodeX, 2.1, 0), new THREE.Vector3(BAT.cathodeX, BAT.h / 2 + 0.2, 0)]);
  const wireG = cached('batwire', () => new THREE.TubeGeometry(wire, 40, 0.035, 6, false));
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* корпус-ёмкость: задняя стенка, донышко; перед — стекло */}
      <Mesh g={rrectGeo('batback', BAT.w + 0.4, BAT.h + 0.3, 0.2, 0.12, 0.02)} m={tm('batBack', '#171b46', { metal: true })} p={[0, 0, -0.75]} />
      <Mesh g={cached('electro', () => new THREE.BoxGeometry(BAT.w, BAT.h, 1.4))} m={tm('electro', '#4fc3ff', { transparent: true, opacity: 0.14 })} p={[0, 0, 0]} ink={false} />
      {/* анод: графит — слои-листы */}
      <Mesh g={cached('anbase', () => new THREE.BoxGeometry(BAT.slab + 0.2, BAT.h, 0.08))} m={tm('collA', '#ff9a2e', { metal: true })} p={[BAT.anodeX, 0, -0.68]} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Mesh key={i} g={sheet} m={tm('graph', '#59607f', { metal: true })} p={[BAT.anodeX, -BAT.h / 2 + 0.2 + i * 0.3, 0]} />
      ))}
      {/* катод: оксид — решётка атомов */}
      <Mesh g={cached('cabase', () => new THREE.BoxGeometry(BAT.slab + 0.2, BAT.h, 0.08))} m={tm('collC', '#c9d6ee', { metal: true })} p={[BAT.cathodeX, 0, -0.68]} />
      {Array.from({ length: 5 * 7 }).map((_, i) => {
        const cx = BAT.cathodeX + ((i % 5) - 2) * 0.24, cy = (Math.floor(i / 5) - 3) * 0.34;
        return (
          <group key={i} position={[cx, cy, ((i * 7) % 3 - 1) * 0.28]}>
            <Mesh g={atom} m={tm('coM', '#9b8cff', { metal: true })} ink={false} />
            <Mesh g={oxy} m={tm('oxM', '#ff5a5f')} p={[0.12, 0.1, 0.08]} ink={false} />
          </group>
        );
      })}
      {/* сепаратор */}
      <Mesh g={cached('sepa', () => new THREE.BoxGeometry(0.05, BAT.h, 1.4))} m={tm('sep', '#ffe9c4', { transparent: true, opacity: 0.45 })} p={[0, 0, 0]} />
      {/* ионы лития */}
      {Array.from({ length: ION_N }).map((_, i) => {
        const s = ionState(i, u);
        const y = -BAT.h / 2 + 0.35 + (i % 8) * 0.3 + 0.15 * Math.sin(u * 20 + i);
        const x = BAT.anodeX + 0.1 + s * (BAT.cathodeX - BAT.anodeX - 0.3);
        const zc = ((i * 5) % 3 - 1) * 0.28 + 0.05 * Math.sin(u * 14 + i * 2);
        return <mesh key={i} geometry={ion} material={glowLvl('#6CF0C2', 0.85)} position={[x, y, zc + 0.1]} />;
      })}
      {/* внешняя цепь: провод и поток электронов */}
      <mesh geometry={wireG} material={tm('wireM', '#ff9a2e', { metal: true })} />
      <Mesh g={cached('term', () => new THREE.BoxGeometry(0.4, 0.2, 0.3))} m={tm('termA', '#ff9a2e', { metal: true })} p={[BAT.anodeX, BAT.h / 2 + 0.1, 0]} />
      <Mesh g={cached('term', () => new THREE.BoxGeometry(0.4, 0.2, 0.3))} m={tm('termC', '#c9d6ee', { metal: true })} p={[BAT.cathodeX, BAT.h / 2 + 0.1, 0]} />
      <ParticleFlow curve={wire} count={14} t={flow} speed={1} size={0.06} color="#FFB547" intensity={3} jitter={0.02} />
      {/* нагрузка (чип) на проводе */}
      <Mesh g={rrectGeo('load', 0.9, 0.5, 0.06, 0.2, 0.02)} m={wake > 0.5 ? glowLvl('#FFB547', 0.6) : tm('loadM', '#2a2f70', { metal: true })} p={[0, 2.4, 0.0]} />
    </group>
  );
};

// ───────── ④ ГИРОСКОП MEMS ─────────
export const Gyro: React.FC<B & { x: number; y: number; arrow: number; spin: number }> = ({ position, rotation, scale = 1, x, y, arrow, spin }) => {
  const frame = cached('gframe', () => {
    const s = new THREE.Shape(); const R = 2.1;
    s.moveTo(-R, -R); s.lineTo(R, -R); s.lineTo(R, R); s.lineTo(-R, R); s.closePath();
    const h = new THREE.Path(); const r = 1.75;
    h.moveTo(-r, -r); h.lineTo(-r, r); h.lineTo(r, r); h.lineTo(r, -r); h.closePath(); s.holes.push(h);
    return extrude(s, 0.3, 0.03, 4);
  });
  const mass = cached('gmass', () => {
    const s = new THREE.Shape(); const R = 0.85;
    s.moveTo(-R, -R); s.lineTo(R, -R); s.lineTo(R, R); s.lineTo(-R, R); s.closePath();
    for (let i = 0; i < 9; i++) { const cx = (i % 3 - 1) * 0.5, cy = (Math.floor(i / 3) - 1) * 0.5; const p = new THREE.Path(); p.absarc(cx, cy, 0.12, 0, Math.PI * 2, true); s.holes.push(p); }
    return extrude(s, 0.3, 0.04, 8);
  });
  const plate = cached('gplate', () => new THREE.BoxGeometry(1.2, 0.1, 0.22));
  const arrowShaft = cached('arShaft', () => new THREE.CylinderGeometry(0.06, 0.06, 1, 10));
  const arrowHead = cached('arHead', () => new THREE.ConeGeometry(0.16, 0.34, 12));
  const nearY = Math.min(1, Math.abs(y) / 0.5);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group rotation={[0, 0, spin]}>
        <Mesh g={frame} m={tm('gframeM', '#2a2f70', { metal: true })} />
        {/* якоря и пружины */}
        {[[-1, 0], [1, 0]].map(([sx], i) => (
          <React.Fragment key={'sx' + i}>
            <Mesh g={cached('anch', () => new THREE.BoxGeometry(0.35, 0.8, 0.3))} m={tm('anchM', '#ffd33a', { metal: true })} p={[sx * 1.58, 0, 0]} />
            <CoilSpring r={0.15} length={Math.max(0.2, 0.75 - sx * x)} turns={7} wire={0.04} position={[sx * (1.4 - (0.75 - sx * x) / 2 + 0.0), y, 0.0]} rotation={[0, Math.PI / 2, 0]} mat={tm('springM', '#c9d6ee', { metal: true })} />
          </React.Fragment>
        ))}
        {[[-1], [1]].map(([sy], i) => (
          <React.Fragment key={'sy' + i}>
            <Mesh g={cached('anchy', () => new THREE.BoxGeometry(0.8, 0.35, 0.3))} m={tm('anchM', '#ffd33a', { metal: true })} p={[0, sy * 1.58, 0]} />
          </React.Fragment>
        ))}
        {/* обкладки: считывают смещение по Y (светятся, когда масса ближе) */}
        {[-1, 1].map((sy) => {
          const near = sy * y > 0 ? nearY : 0;
          return <mesh key={sy} geometry={plate} material={near > 0.25 ? glowLvl('#6CF0C2', near) : tm('capM', '#4fc3ff', { metal: true })} position={[0, sy * 1.28, 0.02]} />;
        })}
        {/* колеблющаяся масса */}
        <group position={[x, y, 0.02]}>
          <Mesh g={mass} m={tm('massM', '#ffc400', { metal: true })} />
          <Mesh g={cached('gm2', () => new THREE.BoxGeometry(0.9, 0.9, 0.05))} m={tm('massTop', '#ff9a2e', { metal: true })} p={[0, 0, 0.19]} ink={false} />
          {arrow > 0.05 ? (
            <group position={[0, Math.sign(y || 1) * 0.95, 0.1]} rotation={[0, 0, y >= 0 ? 0 : Math.PI]}>
              <mesh geometry={arrowShaft} material={glowLvl('#FFB547', 0.9)} position={[0, arrow * 0.3, 0]} scale={[1, arrow * 0.6, 1]} />
              <mesh geometry={arrowHead} material={glowLvl('#FFB547', 0.9)} position={[0, arrow * 0.6 + 0.15, 0]} />
            </group>
          ) : null}
        </group>
      </group>
    </group>
  );
};

// ───────── ⑤ ВИБРОМОТОР (LRA) ─────────
export const Motor: React.FC<B & { x: number; amp: number; flow: number; cut?: number }> = ({ position, rotation, scale = 1, x, amp, flow, cut = 0.22 }) => {
  const hous = cached('mhous', () => {
    const s = rrect(4.6, 1.9, 0.3);
    return extrude(s, 1.5, 0.05, 8);
  });
  const cur = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.7, -0.45, 0.4), new THREE.Vector3(-0.7, -0.45, -0.4), new THREE.Vector3(0.7, -0.45, -0.4), new THREE.Vector3(0.7, -0.45, 0.4), new THREE.Vector3(-0.7, -0.45, 0.4)], true);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* корпус: дно и задняя стенка (передняя убрана — разрез) */}
      <Mesh g={cached('mfloor', () => new THREE.BoxGeometry(4.6, 0.12, 1.5))} m={tm('mhouse', '#c9d6ee', { metal: true })} p={[0, -0.95, 0]} />
      <Mesh g={cached('mback', () => new THREE.BoxGeometry(4.6, 1.9, 0.1))} m={tm('mhouse', '#c9d6ee', { metal: true })} p={[0, 0, -0.7]} />
      <Mesh g={cached('mcap', () => new THREE.BoxGeometry(0.1, 1.9, 1.5))} m={tm('mhouse', '#c9d6ee', { metal: true })} p={[-2.3, 0, 0]} />
      <Mesh g={cached('mcap', () => new THREE.BoxGeometry(0.1, 1.9, 1.5))} m={tm('mhouse', '#c9d6ee', { metal: true })} p={[2.3, 0, 0]} />
      <Mesh g={cached('mtop', () => new THREE.BoxGeometry(4.6, 0.1, 1.5))} m={tm('mhouse', '#c9d6ee', { metal: true, transparent: true, opacity: 0.35 })} p={[0, 0.95, 0]} ink={false} />
      {/* неподвижная катушка снизу */}
      <Coil r={0.55} length={1.3} turns={10} position={[0, -0.42, 0]} rotation={[0, 0, 0]} />
      {/* подвижная масса: магнит + вольфрамовая «гиря» на двух пружинах */}
      <group position={[x, 0.15, 0]}>
        <Magnet len={1.6} w={0.7} rotation={[0, 0, 0]} />
        <Mesh g={cached('wmass', () => new THREE.BoxGeometry(0.55, 0.75, 1.05))} m={tm('tung', '#8a98b8', { metal: true })} p={[-1.05, 0, 0]} />
        <Mesh g={cached('wmass', () => new THREE.BoxGeometry(0.55, 0.75, 1.05))} m={tm('tung', '#8a98b8', { metal: true })} p={[1.05, 0, 0]} />
      </group>
      <CoilSpring r={0.25} length={Math.max(0.15, 1.3 + x)} turns={8} wire={0.05} position={[-2.2 + (1.3 + x) / 2 - 0.0, 0.15, 0]} rotation={[0, Math.PI / 2, 0]} />
      <CoilSpring r={0.25} length={Math.max(0.15, 1.3 - x)} turns={8} wire={0.05} position={[2.2 - (1.3 - x) / 2 + 0.0, 0.15, 0]} rotation={[0, Math.PI / 2, 0]} />
      <ParticleFlow curve={cur} count={12} t={flow} speed={1.5} size={0.05} color="#FFB547" intensity={3} jitter={0.01} position={[0, 0, 0]} />
      {/* волны удара наружу */}
      {amp > 0.1 ? [0, 1].map((i) => <mesh key={i} geometry={cached('mwave', () => new THREE.TorusGeometry(1, 0.03, 6, 64))} material={glowLvl('#6CF0C2', amp * (1 - i * 0.4), 2)} position={[0, 0, 0.9]} rotation={[0, 0, 0]} scale={[1.9 + i * 0.5 + amp * 0.5, 0.95 + i * 0.3 + amp * 0.3, 1]} />) : null}
    </group>
  );
};
export { Screw, latheGeo };
void PAL;
