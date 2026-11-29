import React, { useMemo } from 'react';
import * as THREE from 'three';
import { MAT, PAL, glowMat, toonMat } from '../lib/materials';
import { cached, extrude, latheGeo, gearGeo } from '../lib/geom';
import { Mesh } from '../lib/parts';
import { V3 } from '../lib/camera';

// БИБЛИОТЕКА «МИРА» — первые 3 секунды жанра: вещь в своём мире и действие человека.
// Всё в том же облике (тун + контур Ink через Mesh + пиксели), параметрически.
// Оси: Y — вверх. Машина смотрит вдоль +X. Единица ≈ 1 м.
type B = { position?: V3; rotation?: V3; scale?: number };

const skinM = () => tm('skin', '#e39a70');
const sleeveM = () => toonMat({ color: '#3a5bd9' });
const cache = new Map<string, THREE.Material>();
const tm = (k: string, c: string, metal = false, emissive?: string, ei = 1) => {
  if (!cache.has(k)) cache.set(k, toonMat({ color: c, metal, emissive, emissiveIntensity: ei }));
  return cache.get(k)!;
};
const roundRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};

// ───────── РУКА ─────────
export type HandPose = 'open' | 'grip' | 'point' | 'pinch';
/** Стилизованная кисть: ладонь (скруглённая плита с фаской), 4 пальца по 3 фаланги + большой по 2,
 * костяшки-сферы в суставах, ногти, рукав с манжетой. curl 0..1 — сгиб пальцев; pose задаёт форму.
 * Ладонь смотрит в −Y (вниз), пальцы растут вдоль +Z. Размер ладони ~0.09 м × scale. */
export const Hand: React.FC<B & { pose?: HandPose; curl?: number; skin?: string; sleeve?: string; sleeveLen?: number }> = ({
  pose = 'grip', curl = 0, position, rotation, scale = 1, skin, sleeve, sleeveLen = 0.25,
}) => {
  const sk = skin ? tm('skin' + skin, skin) : skinM();
  const sl = sleeve ? tm('slv' + sleeve, sleeve) : sleeveM();
  const palm = cached('palm', () => extrude(roundRect(0.085, 0.095, 0.02), 0.03, 0.008, 6).rotateX(Math.PI / 2).translate(0, 0, 0.0475));
  const ph = (len: number, r: number) => cached(`ph:${len}:${r}`, () => new THREE.CapsuleGeometry(r, len, 4, 10).rotateX(Math.PI / 2).translate(0, 0, len / 2 + r));
  const knuckle = cached('knuck', () => new THREE.SphereGeometry(0.0105, 10, 8));
  const nail = cached('nail', () => new THREE.BoxGeometry(0.012, 0.004, 0.012));
  const nailM = tm('nail', '#ffd7c4');
  const fingers = [
    { x: -0.03, len: [0.03, 0.022, 0.018] }, { x: -0.01, len: [0.034, 0.025, 0.02] }, { x: 0.01, len: [0.032, 0.024, 0.019] }, { x: 0.03, len: [0.026, 0.019, 0.016] },
  ];
  const c = THREE.MathUtils.clamp(curl, 0, 1);
  const bend = (i: number, k: number) => {
    if (pose === 'open') return 0.1 * k;
    if (pose === 'point') return i === 1 ? 0.05 : (0.4 + 1.0 * c) * (k === 0 ? 1 : 0.9);
    if (pose === 'pinch') return i <= 1 ? 0.35 + 0.4 * c : 0.9;
    return (0.25 + 1.2 * c) * (k === 0 ? 0.9 : 1.05); // grip
  };
  const Finger: React.FC<{ i: number }> = ({ i }) => {
    const f = fingers[i];
    let node: React.ReactNode = null;
    for (let k = 2; k >= 0; k--) {
      const r = 0.0085 - k * 0.0008;
      node = (
        <group rotation={[bend(i, k), 0, 0]}>
          <Mesh g={ph(f.len[k], r)} m={sk} />
          {k === 2 ? <mesh geometry={nail} material={nailM} position={[0, -r * 0.9, f.len[k] + r * 0.6]} /> : null}
          <group position={[0, 0, f.len[k] + r * 1.2]}>{node}</group>
        </group>
      );
    }
    return (
      <group position={[f.x, 0, 0.095]}>
        <mesh geometry={knuckle} material={sk} />
        {node}
      </group>
    );
  };
  const thumbBend = pose === 'open' ? 0.2 : 0.5 + 0.7 * c;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Mesh g={palm} m={sk} />
      {[0, 1, 2, 3].map((i) => <Finger key={i} i={i} />)}
      {/* большой палец */}
      <group position={[-0.045, 0, 0.03]} rotation={[0.2, -0.9 + thumbBend * 0.5, 0.5]}>
        <mesh geometry={knuckle} material={sk} />
        <group rotation={[thumbBend * 0.6, 0, 0]}>
          <Mesh g={ph(0.03, 0.01)} m={sk} />
          <group position={[0, 0, 0.042]} rotation={[thumbBend * 0.7, 0, 0]}>
            <Mesh g={ph(0.022, 0.0095)} m={sk} />
          </group>
        </group>
      </group>
      {/* запястье и рукав с манжетой */}
      <Mesh g={cached('wrist', () => new THREE.CylinderGeometry(0.03, 0.034, 0.05, 16).rotateX(Math.PI / 2).translate(0, 0, -0.015))} m={sk} />
      <Mesh g={cached(`sleeve:${sleeveLen}`, () => new THREE.CylinderGeometry(0.046, 0.05, sleeveLen, 18).rotateX(Math.PI / 2).translate(0, 0, -0.04 - sleeveLen / 2))} m={sl} />
      <Mesh g={cached('cuff', () => new THREE.TorusGeometry(0.046, 0.007, 8, 24).translate(0, 0, -0.04))} m={tm('cuff', '#ffffff')} />
    </group>
  );
};

// ───────── ДОРОГА НОЧЬЮ ─────────
/** Ночная дорога: асфальт, сплошные по краям, прерывистая по центру, фонари. Машина стоит, мир бежит:
 * travel — пройденный путь (м), считается сценой от скорости. */
export const NightRoad: React.FC<B & { travel: number; length?: number; lampEvery?: number }> = ({ travel, length = 90, lampEvery = 9, position, rotation }) => {
  const dash = cached('dash', () => new THREE.BoxGeometry(2.2, 0.02, 0.14));
  const lineM = tm('roadline', '#fff4c2', false, '#fff4c2', 0.35);
  const edgeM = tm('edgeline', '#ffffff');
  const lampM = useMemo(() => glowMat('#ffd27a', 2.4), []);
  const asphM = useMemo(() => new THREE.MeshBasicMaterial({ color: '#15183a' }), []);
  const grassM = useMemo(() => new THREE.MeshBasicMaterial({ color: '#0b1026' }), []);
  const pole = cached('pole', () => new THREE.CylinderGeometry(0.06, 0.08, 6, 10).translate(0, 3, 0));
  const arm = cached('arm', () => new THREE.BoxGeometry(0.08, 0.08, 1.6).translate(0, 0, 0.8));
  const lamp = cached('lamp', () => new THREE.BoxGeometry(0.5, 0.12, 0.3));
  const off = ((travel % 6) + 6) % 6;
  const loff = ((travel % lampEvery) + lampEvery) % lampEvery;
  const nD = Math.ceil(length / 6);
  const nL = Math.ceil(length / lampEvery);
  return (
    <group position={position} rotation={rotation}>
      {/* асфальт и обочина без освещения — ночью они тёмные, светятся только разметка и фонари */}
      <mesh geometry={cached(`asph:${length}`, () => new THREE.BoxGeometry(length, 0.1, 9).translate(0, -0.05, 0))} material={asphM} />
      <mesh geometry={cached(`grass:${length}`, () => new THREE.BoxGeometry(length, 0.06, 30).translate(0, -0.1, 0))} material={grassM} />
      {[-4.2, 4.2].map((z) => <mesh key={z} geometry={cached(`edge:${length}`, () => new THREE.BoxGeometry(length, 0.02, 0.12))} material={edgeM} position={[0, 0.01, z]} />)}
      {Array.from({ length: nD }).map((_, i) => <mesh key={i} geometry={dash} material={lineM} position={[-length / 2 + i * 6 - off, 0.012, 0]} />)}
      {Array.from({ length: nL }).flatMap((_, i) => [-5.2, 5.2].map((z) => (
        <group key={`${i}:${z}`} position={[-length / 2 + i * lampEvery - loff + (z > 0 ? lampEvery / 2 : 0), 0, z]} rotation={[0, z > 0 ? Math.PI : 0, 0]}>
          <Mesh g={pole} m={tm('pole', '#4b5578', true)} />
          <group position={[0, 5.9, 0]}>
            <Mesh g={arm} m={tm('pole', '#4b5578', true)} />
            <mesh geometry={lamp} material={lampM} position={[0, -0.06, 1.5]} />
          </group>
        </group>
      )))}
    </group>
  );
};

// ───────── МАШИНА ─────────
const CAR_PROFILE: [number, number][] = [
  [-2.2, 0.32], [2.15, 0.32], [2.25, 0.5], [2.2, 0.78], [1.2, 0.9], [0.55, 1.38], [-0.9, 1.42], [-1.7, 1.0], [-2.2, 0.92], [-2.28, 0.6],
];
/** Машина: кузов по профилю сбоку (extrude по ширине с фаской), стёкла-вставки, колёса с дисками и шинами,
 * фары и задние огни со свечением, зеркала. Длина ~4.5. open — прозрачность кузова 0..1 (для пролёта внутрь). */
export const Car: React.FC<B & { color?: string; wheelSpin?: number; lights?: number; open?: number }> = ({ color = '#d4140e', wheelSpin = 0, lights = 1, open = 0, position, rotation, scale = 1 }) => {
  const body = cached('carBody', () => {
    const s = new THREE.Shape();
    CAR_PROFILE.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return extrude(s, 1.7, 0.08, 10);
  });
  const glass = cached('carGlass', () => {
    const s = new THREE.Shape();
    [[1.12, 0.93], [0.55, 1.33], [-0.85, 1.36], [-1.6, 1.0]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return extrude(s, 1.74, 0.02, 4);
  });
  const bodyM = useMemo(() => {
    const m = toonMat({ color, metal: true, transparent: open > 0, opacity: 1 - open * 0.9 });
    m.depthWrite = open < 0.3;
    return m;
  }, [color, open > 0 ? Math.round(open * 20) : 0]);
  const glassM = useMemo(() => toonMat({ color: '#1b2a5c', metal: true, transparent: true, opacity: 0.75 * (1 - open) }), [Math.round(open * 20)]);
  const tire = cached('tire', () => new THREE.TorusGeometry(0.3, 0.12, 12, 28));
  const rimG = gearGeo({ teeth: 10, r: 0.24, toothH: 0.02, spokes: 5, hub: 0.06, rim: 0.05, spokeW: 0.025, bore: 0.03 }, 0.06);
  const headM = useMemo(() => glowMat('#fff6d0', 3 * lights), [lights]);
  const tailM = useMemo(() => glowMat('#ff2a3a', 2.2 * lights), [lights]);
  const beamM = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.12 * lights, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), [lights]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* open > 0: кузов-«рентген» — полупрозрачный, контур остаётся, видно салон и коробку под полом */}
      <Mesh g={body} m={bodyM} />
      {open < 0.6 ? <Mesh g={glass} m={glassM} /> : null}
      {[[1.45, 0.85], [-1.45, 0.85], [1.45, -0.85], [-1.45, -0.85]].map(([x, z], i) => (
        <group key={i} position={[x, 0.38, z]}>
          <Mesh g={tire} m={tm('tire', '#15172a')} />
          <group rotation={[0, 0, -wheelSpin]} position={[0, 0, z > 0 ? 0.06 : -0.06]}>
            <Mesh g={rimG} m={tm('rimw', '#c9d3ea', true)} />
          </group>
        </group>
      ))}
      {[-0.55, 0.55].map((z) => <mesh key={'h' + z} geometry={cached('headl', () => new THREE.BoxGeometry(0.08, 0.14, 0.38))} material={headM} position={[2.22, 0.62, z]} />)}
      {lights > 0 ? [-0.55, 0.55].map((z) => <mesh key={'beam' + z} geometry={cached('beam', () => new THREE.ConeGeometry(0.9, 6, 20, 1, true).rotateZ(Math.PI / 2).translate(5.2, 0, 0))} material={beamM} position={[0, 0.6, z]} />) : null}
      {[-0.6, 0.6].map((z) => <mesh key={'t' + z} geometry={cached('taill', () => new THREE.BoxGeometry(0.06, 0.12, 0.42))} material={tailM} position={[-2.27, 0.75, z]} />)}
      {[-0.92, 0.92].map((z) => <Mesh key={'m' + z} g={cached('mirror', () => extrude(roundRect(0.16, 0.1, 0.03), 0.06, 0.01, 4))} m={bodyM} p={[0.95, 1.0, z]} />)}
      {/* решётка радиатора */}
      <Mesh g={cached('grille', () => new THREE.BoxGeometry(0.05, 0.12, 0.7))} m={tm('grille', '#15172a')} p={[2.24, 0.45, 0]} />
    </group>
  );
};

// ───────── САЛОН ─────────
/** Салон: торпедо, руль (обод + спицы), тахометр со стрелкой (rpm), центральная консоль со схемой передач,
 * рычаг КПП с пыльником и набалдашником (lever: смещение по схеме [x вперёд/назад, z влево/вправо], −1..1),
 * пол. Координаты в системе машины (как Car). */
export const CarInterior: React.FC<B & { rpm?: number; lever?: [number, number]; tachMax?: number; floor?: boolean }> = ({ rpm = 2000, lever = [0, 0], tachMax = 8000, floor = true, position, rotation }) => {
  const dash = cached('dash', () => {
    const s = new THREE.Shape();
    [[1.25, 0.55], [1.2, 0.95], [0.95, 1.05], [0.75, 0.98], [0.78, 0.6]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return extrude(s, 1.6, 0.04, 6);
  });
  const wheel = cached('steer', () => new THREE.TorusGeometry(0.19, 0.025, 10, 32));
  const spoke = cached('spoke', () => new THREE.BoxGeometry(0.34, 0.035, 0.02));
  const needleM = useMemo(() => glowMat('#ff5a3d', 2), []);
  const tickM = useMemo(() => glowMat('#bff7ff', 1.2), []);
  const a = -2.2 + 4.4 * THREE.MathUtils.clamp(rpm / tachMax, 0, 1);
  const [lx, lz] = lever;
  return (
    <group position={position} rotation={rotation}>
      {floor ? <Mesh g={cached('floor', () => new THREE.BoxGeometry(3.2, 0.04, 1.6).translate(0, 0.34, 0))} m={tm('floor', '#2a2f55')} /> : null}
      <Mesh g={dash} m={tm('dash', '#32386a')} />
      {/* рамка лобового стекла: стойки, верхняя балка, стекло — чтобы салон читался как салон */}
      {[-0.72, 0.72].map((z) => <Mesh key={'ap' + z} g={cached('apillar', () => new THREE.BoxGeometry(0.06, 0.62, 0.06))} m={tm('pillar', '#2a2f55')} p={[0.85, 1.15, z]} r={[0, 0, 0.75]} />)}
      <Mesh g={cached('roofbar', () => new THREE.BoxGeometry(0.08, 0.06, 1.5))} m={tm('pillar', '#2a2f55')} p={[0.6, 1.38, 0]} />
      <mesh geometry={cached('wsGlass', () => new THREE.PlaneGeometry(0.62, 1.42).rotateY(-Math.PI / 2).rotateZ(0.75))} material={tm('wsg', '#3a5bd9', true, '#1b2a5c', 0.2)} position={[0.86, 1.16, 0]} visible={false} />
      {/* руль слева */}
      <group position={[0.72, 0.92, -0.38]} rotation={[0, Math.PI / 2, -0.35]}>
        <Mesh g={wheel} m={tm('steerM', '#20243f')} />
        <Mesh g={spoke} m={tm('steerM', '#20243f')} />
        <Mesh g={spoke} m={tm('steerM', '#20243f')} r={[0, 0, Math.PI / 2]} p={[0, -0.08, 0]} />
        <Mesh g={cached('hubSteer', () => new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16).rotateX(Math.PI / 2))} m={tm('dash', '#32386a')} />
      </group>
      {/* тахометр */}
      <group position={[0.83, 0.98, -0.38]} rotation={[0, -Math.PI / 2, 0.25]}>
        <Mesh g={cached('tach', () => new THREE.CylinderGeometry(0.09, 0.09, 0.02, 32).rotateX(Math.PI / 2))} m={tm('tachFace', '#0f1330')} />
        {Array.from({ length: 9 }).map((_, i) => {
          const t = -2.2 + (4.4 * i) / 8;
          return <mesh key={i} geometry={cached('tick', () => new THREE.BoxGeometry(0.006, 0.02, 0.004))} material={i > 6 ? needleM : tickM} position={[Math.sin(t) * 0.075, Math.cos(t) * 0.075, 0.012]} rotation={[0, 0, -t]} />;
        })}
        <mesh geometry={cached('needle', () => new THREE.BoxGeometry(0.006, 0.075, 0.004).translate(0, 0.035, 0))} material={needleM} position={[0, 0, 0.016]} rotation={[0, 0, -a]} />
      </group>
      {/* консоль, схема передач, рычаг */}
      {floor ? <Mesh g={cached('console', () => extrude(roundRect(0.75, 0.28, 0.05), 0.2, 0.02, 6).rotateX(-Math.PI / 2).translate(0.35, 0.34, 0))} m={tm('console', '#262b52')} /> : null}
      <group position={[0.3, 0.56, 0]}>
        {/* щель-«H» */}
        {[[-0.07, 0], [0, 0], [0.07, 0]].map(([z], i) => <mesh key={i} geometry={cached('slotV', () => new THREE.BoxGeometry(0.12, 0.005, 0.012))} material={tm('slot', '#090b1c')} position={[0, 0.003, z]} />)}
        <mesh geometry={cached('slotH', () => new THREE.BoxGeometry(0.012, 0.005, 0.15))} material={tm('slot', '#090b1c')} position={[0, 0.003, 0]} />
        <group rotation={[lz * 0.32, 0, -lx * 0.32]}>
          <Mesh g={latheGeo('boot', [[0.001, 0.0], [0.08, 0.0], [0.07, 0.03], [0.045, 0.07], [0.025, 0.11], [0.001, 0.11]], 0, 20)} m={tm('boot', '#15172a')} />
          <Mesh g={cached('stick', () => new THREE.CylinderGeometry(0.011, 0.013, 0.24, 12).translate(0, 0.17, 0))} m={tm('stick', '#c9d3ea', true)} />
          <Mesh g={cached('knob', () => new THREE.SphereGeometry(0.04, 18, 12).scale(1, 0.85, 1).translate(0, 0.3, 0))} m={tm('knob', '#1b1e38', true)} />
          {/* схема на набалдашнике */}
          {[-0.015, 0, 0.015].map((z) => <mesh key={z} geometry={cached('kH', () => new THREE.BoxGeometry(0.018, 0.002, 0.003))} material={tm('kpat', '#ffffff')} position={[0, 0.334, z]} />)}
        </group>
      </group>
      {/* сиденья (спинки) */}
      {[-0.42, 0.42].map((z) => <Mesh key={z} g={cached('seat', () => extrude(roundRect(0.16, 0.7, 0.06), 0.5, 0.03, 6).translate(-0.35, 0.8, 0))} m={tm('seat', '#2f3566')} p={[0, 0, z]} />)}
    </group>
  );
};

// ───────── СТЕНА / ВЕРСТАК / СТОЛ / ИНСТРУМЕНТ ─────────
/** Стена из досок или плитки с перфопанелью. */
export const Wall: React.FC<B & { w?: number; h?: number; kind?: 'planks' | 'tiles'; color?: string }> = ({ w = 4, h = 3, kind = 'planks', color = '#9a5a35', position, rotation }) => {
  const n = kind === 'planks' ? 10 : 8;
  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: n }).map((_, i) => (
        <Mesh key={i} g={cached(`plank:${w}:${h}:${n}:${kind}`, () => new THREE.BoxGeometry(kind === 'planks' ? w / n - 0.01 : w, h / (kind === 'planks' ? 1 : n) - 0.01, 0.06))}
          m={tm('wall' + color + (i % 2), i % 2 ? color : new THREE.Color(color).multiplyScalar(0.85).getStyle())}
          p={kind === 'planks' ? [-w / 2 + (i + 0.5) * (w / n), 0, 0] : [0, -h / 2 + (i + 0.5) * (h / n), 0]} />
      ))}
    </group>
  );
};
/** Верстак: столешница из брусков с фаской, ножки, тиски-блок. */
export const Workbench: React.FC<B & { w?: number }> = ({ w = 2.4, position, rotation }) => (
  <group position={position} rotation={rotation}>
    {Array.from({ length: 5 }).map((_, i) => <Mesh key={i} g={cached(`benchTop:${w}`, () => extrude(roundRect(w, 0.16, 0.02), 0.08, 0.01, 4).rotateX(Math.PI / 2))} m={tm('bench' + (i % 2), i % 2 ? '#d08a45' : '#c07a3a')} p={[0, 0.9, -0.32 + i * 0.16]} />)}
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Mesh key={i} g={cached('benchLeg', () => new THREE.BoxGeometry(0.08, 0.86, 0.08).translate(0, 0.43, 0))} m={tm('leg', '#7a4a2a')} p={[sx * (w / 2 - 0.1), 0, sz * 0.3]} />)}
  </group>
);
/** Стол для бытовых вещей: круглая/прямоугольная столешница + ножка. */
export const Table: React.FC<B & { r?: number; color?: string }> = ({ r = 0.8, color = '#e8d2a8', position, rotation }) => (
  <group position={position} rotation={rotation}>
    <Mesh g={latheGeo(`tableTop:${r}`, [[0.001, 0.78], [r, 0.78], [r + 0.02, 0.76], [r, 0.73], [0.001, 0.73]], 0, 48)} m={tm('table' + color, color)} />
    <Mesh g={latheGeo('tableLeg', [[0.001, 0], [0.3, 0], [0.28, 0.04], [0.05, 0.08], [0.04, 0.73], [0.001, 0.73]], 0, 24)} m={tm('tleg', '#3a3f6a', true)} />
  </group>
);
/** Инструмент с пистолетной рукоятью (шуруповёрт/фен/дрель): корпус, рукоять, курок, батарея, патрон. */
export const PistolTool: React.FC<B & { color?: string; chuckSpin?: number; trigger?: number }> = ({ color = '#ffc400', chuckSpin = 0, trigger = 0, position, rotation, scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <Mesh g={cached('toolBody', () => extrude(roundRect(0.22, 0.08, 0.035), 0.07, 0.012, 6))} m={tm('tool' + color, color)} p={[0, 0.06, 0]} />
    <Mesh g={cached('toolGrip', () => extrude(roundRect(0.05, 0.15, 0.02), 0.055, 0.01, 6))} m={tm('toolGrip', '#1e2240')} p={[-0.04, -0.04, 0]} r={[0, 0, -0.18]} />
    <Mesh g={cached('toolBat', () => extrude(roundRect(0.12, 0.05, 0.012), 0.09, 0.01, 4))} m={tm('tool' + color, color)} p={[-0.05, -0.14, 0]} />
    <Mesh g={cached('trigger', () => new THREE.BoxGeometry(0.014, 0.035, 0.02))} m={tm('trig', '#ff3b3b')} p={[0.0 - trigger * 0.008, 0.0, 0]} />
    <group position={[0.13, 0.06, 0]} rotation={[chuckSpin, 0, 0]}>
      <Mesh g={latheGeo('chuck', [[0.001, 0], [0.028, 0], [0.03, 0.02], [0.024, 0.06], [0.012, 0.075], [0.001, 0.075]], 0, 20)} m={tm('chuck', '#c9d3ea', true)} r={[0, 0, -Math.PI / 2]} />
      <Mesh g={cached('bit', () => new THREE.CylinderGeometry(0.004, 0.004, 0.06, 6).rotateZ(Math.PI / 2).translate(0.1, 0, 0))} m={tm('chuck', '#c9d3ea', true)} />
    </group>
  </group>
);

export { PAL };
