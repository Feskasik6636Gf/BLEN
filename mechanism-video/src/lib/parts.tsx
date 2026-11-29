import React, { useMemo } from 'react';
import * as THREE from 'three';
import { MAT, PAL, glowMat } from './materials';
import {
  cached, gearGeo, rimGeo, GearOpts, extrude, spiralCurve, helixCurve, reuleauxShape, camShape,
  palletForkShape, latheGeo, rng, gearShape,
} from './geom';
import { V3 } from './camera';
import { LOOK, TOON } from '../look';

// Библиотека параметрических деталей. Каждая деталь: position/rotation/scale + материал.
// Оси: детали «смотрят» на +Z (ось вращения шестерён = Z).
type Base = { position?: V3; rotation?: V3; scale?: number | V3; mat?: THREE.Material; children?: React.ReactNode };

/** Контур по рёбрам (EdgesGeometry): тёмные линии по силуэту и внутренним граням. В пиксельном
 * пресете холст рендерится в 360×640, поэтому линия = ровно 1 «пиксель», как в жанре. */
const inkMat = new THREE.LineBasicMaterial({ color: TOON.ink });
export function inkGeo(g: THREE.BufferGeometry, angle = TOON.inkAngle) {
  return cached(`ink:${g.uuid}:${angle}`, () => new THREE.EdgesGeometry(g, angle));
}
export const Ink: React.FC<{ g: THREE.BufferGeometry; angle?: number }> = ({ g, angle }) =>
  LOOK === 'pixel' ? <lineSegments geometry={inkGeo(g, angle)} material={inkMat} /> : null;
export const Mesh: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: number | V3; ink?: boolean }> = ({ g, m, p, r, s, ink = true }) => (
  <mesh geometry={g} material={m} position={p} rotation={r} scale={s as any} castShadow receiveShadow>
    {ink ? <Ink g={g} /> : null}
  </mesh>
);

// ───────── вращающиеся детали ─────────

/** Шестерня (колесо). spin — угол поворота вокруг своей оси, рад. pinion — трибка на той же оси. */
export const Gear: React.FC<Base & { opts: GearOpts; depth?: number; spin?: number; pinion?: { teeth: number; r: number; h: number }; arbor?: number; jewel?: boolean }> = ({
  opts, depth = 0.06, spin = 0, position, rotation, scale, mat = MAT.brass(), pinion, arbor = 0, jewel = true,
}) => (
  <group position={position} rotation={rotation} scale={scale as any}>
    <group rotation={[0, 0, spin]}>
      {/* полотно со спицами тоньше обода → ступенька и тень, как у настоящего колеса */}
      <Mesh g={gearGeo(opts, depth * 0.55)} m={mat} />
      <Mesh g={rimGeo(opts, depth)} m={mat} />
      <Mesh g={latheGeo(`boss:${opts.r}:${depth}`, [[opts.r * 0.04, depth * 0.9], [opts.r * 0.15, depth * 0.9], [opts.r * 0.2, depth * 0.6], [opts.r * 0.2, -depth * 0.6], [opts.r * 0.04, -depth * 0.6]], 0, 32)} m={MAT.steel()} r={[Math.PI / 2, 0, 0]} />
      {/* камень в ступице: красная точка с бликом — «живая» деталь */}
      {jewel ? <Jewel r={Math.max(0.03, opts.r * 0.07)} position={[0, 0, depth * 0.95]} /> : null /* камень — для часов; в авто/технике jewel={false} */}
      {pinion ? (
        <Mesh
          g={gearGeo({ teeth: pinion.teeth, r: pinion.r, toothH: pinion.r * 0.28, bore: pinion.r * 0.2 }, pinion.h)}
          m={MAT.steel()}
          p={[0, 0, -depth / 2 - pinion.h / 2]}
        />
      ) : null}
      {arbor > 0 ? (
        <Mesh g={cached(`arbor:${arbor}`, () => new THREE.CylinderGeometry(0.018, 0.018, arbor, 12).rotateX(Math.PI / 2))} m={MAT.steel()} />
      ) : null}
    </group>
  </group>
);

/** Анкерное колесо (15 «клубных» зубьев). */
export const EscapeWheel: React.FC<Base & { r?: number; teeth?: number; spin?: number }> = ({ r = 0.3, teeth = 15, spin = 0, ...b }) => (
  <Gear {...b} spin={spin} mat={b.mat ?? MAT.steel()} opts={{ teeth, r, toothH: r * 0.3, spokes: 4, profile: 'escape', hub: r * 0.22, rim: r * 0.1, spokeW: r * 0.06 }} depth={0.04} pinion={{ teeth: 7, r: r * 0.25, h: 0.08 }} />
);

/** Анкерная вилка с двумя палетами (рубины). stoneMat — для подсветки фазы. */
export const PalletFork: React.FC<Base & { span?: number; tail?: number; hornY?: number; angle?: number; entryMat?: THREE.Material; exitMat?: THREE.Material }> = ({
  span = 0.22, tail = 0.42, hornY = 0.13, angle = 0, position, rotation, mat = MAT.steel(), entryMat = MAT.ruby(), exitMat = MAT.ruby(),
}) => {
  const g = cached(`fork:${span}:${tail}:${hornY}`, () => extrude(palletForkShape(span, tail, hornY), 0.035));
  const stone = cached(`stone:${span}`, () => new THREE.BoxGeometry(span * 0.18, span * 0.42, 0.05));
  return (
    <group position={position} rotation={rotation}>
      <group rotation={[0, 0, angle]}>
        <Mesh g={g} m={mat} />
        <Mesh g={stone} m={entryMat} p={[-span * 0.92, hornY + span * 0.12, 0.005]} r={[0, 0, -0.35]} />
        <Mesh g={stone} m={exitMat} p={[span * 0.92, hornY + span * 0.12, 0.005]} r={[0, 0, 0.35]} />
      </group>
    </group>
  );
};

/** Баланс: обод, 3 спицы, винты по ободу. angle — угол колебания. */
export const BalanceWheel: React.FC<Base & { r?: number; angle?: number; screws?: number }> = ({ r = 0.5, angle = 0, screws = 12, position, rotation, mat = MAT.gold() }) => {
  const rim = cached(`brim:${r}`, () => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r, 0, Math.PI * 2, false);
    const h = new THREE.Path();
    h.absarc(0, 0, r * 0.86, 0, Math.PI * 2, true);
    s.holes.push(h);
    return extrude(s, 0.07, 0.01, 48);
  });
  const arm = cached(`barm:${r}`, () => new THREE.BoxGeometry(r * 1.74, r * 0.07, 0.04));
  const screw = cached(`bscrew:${r}`, () => new THREE.CylinderGeometry(r * 0.045, r * 0.045, r * 0.1, 12));
  return (
    <group position={position} rotation={rotation}>
      <group rotation={[0, 0, angle]}>
        <Mesh g={rim} m={mat} />
        {/* внутренняя ступень обода */}
        <Mesh g={cached(`brim2:${r}`, () => new THREE.TorusGeometry(r * 0.85, r * 0.025, 8, 64))} m={MAT.gold()} p={[0, 0, 0.045]} />
        {[0, 1, 2].map((k) => (
          <Mesh key={k} g={arm} m={mat} r={[0, 0, (k * Math.PI) / 3]} />
        ))}
        {Array.from({ length: screws }).map((_, k) => {
          const a = (k / screws) * Math.PI * 2;
          return <Mesh key={k} g={screw} m={MAT.gold()} p={[Math.cos(a) * r * 1.04, Math.sin(a) * r * 1.04, 0]} r={[0, 0, a - Math.PI / 2]} />;
        })}
        <Mesh g={cached('bstaff', () => new THREE.CylinderGeometry(0.025, 0.025, 0.4, 12).rotateX(Math.PI / 2))} m={MAT.steel()} />
        <Mesh g={cached('broller', () => new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24).rotateX(Math.PI / 2))} m={MAT.steel()} p={[0, 0, -0.1]} />
      </group>
    </group>
  );
};

/** Плоская спираль-волосок / заводная пружина. breathe: сжатие/разжатие (−1..1). */
export const FlatSpiral: React.FC<Base & { r0?: number; r1?: number; turns?: number; thick?: number; ribbon?: number; breathe?: number; spin?: number }> = ({
  r0 = 0.05, r1 = 0.38, turns = 12, thick = 0.006, ribbon = 1, breathe = 0, spin = 0, position, rotation, mat = MAT.blued(),
}) => {
  const g = cached(`spiral:${r0}:${r1}:${turns}:${thick}`, () => new THREE.TubeGeometry(spiralCurve(r0, r1, turns), Math.round(turns * 80), thick, 6, false));
  const s = 1 + breathe * 0.08;
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={g} material={mat} rotation={[0, 0, spin]} scale={[s, s, ribbon]} castShadow />
    </group>
  );
};

/** Заводной барабан: зубчатый стакан с крышкой; open — крышка снята (0..1), внутри спираль. */
export const Barrel: React.FC<Base & { r?: number; spin?: number; open?: number; tension?: number; glow?: number }> = ({
  r = 0.78, spin = 0, open = 0, tension = 0.5, glow = 0, position, rotation, mat = MAT.brass(),
}) => {
  const cup = latheGeo(`barrelcup:${r}`, [[0.02, -0.09], [r * 0.9, -0.09], [r * 0.9, 0.07], [r * 0.86, 0.07], [r * 0.86, -0.06], [0.02, -0.06]]);
  const lid = cached(`blid:${r}`, () => new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.02, 64).rotateX(Math.PI / 2));
  const turns = 6 + tension * 6;
  const springMat = glow > 0 ? glowMat(PAL.amber, glow) : MAT.darkSteel();
  return (
    <group position={position} rotation={rotation}>
      <group rotation={[0, 0, spin]}>
        <Mesh g={cup} m={mat} r={[Math.PI / 2, 0, 0]} />
        <Mesh g={gearGeo({ teeth: 72, r, toothH: r * 0.05, bore: r * 0.86 }, 0.05)} m={mat} p={[0, 0, -0.06]} />
        <FlatSpiral r0={r * 0.18} r1={r * 0.82} turns={Math.round(turns)} thick={0.012} ribbon={4} mat={springMat} position={[0, 0, -0.01]} />
        <Mesh g={cached(`barbor:${r}`, () => new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.22, 32).rotateX(Math.PI / 2))} m={MAT.steel()} />
      </group>
      <group position={[-open * r * 2.6, open * r * 2.2, 0.08 + open * 0.35]} rotation={[open * 0.4, -open * 0.9, 0]}>
        <Mesh g={lid} m={mat} />
        {/* храповик и 3 винта на крышке */}
        <Gear opts={{ teeth: 30, r: r * 0.45, profile: 'ratchet', toothH: r * 0.06 }} depth={0.04} position={[0, 0, 0.03]} mat={MAT.steel()} />
        {[0, 1, 2].map((k) => <Screw key={k} r={0.05} position={[Math.cos(k * 2.1 + 0.5) * r * 0.7, Math.sin(k * 2.1 + 0.5) * r * 0.7, 0.02]} />)}
      </group>
    </group>
  );
};

/** Вал / ось. length по Z. */
export const Shaft: React.FC<Base & { r?: number; length?: number; spin?: number }> = ({ r = 0.03, length = 1, spin = 0, position, rotation, mat = MAT.steel() }) => (
  <group position={position} rotation={rotation}>
    <Mesh g={cached(`shaft:${r}:${length}`, () => new THREE.CylinderGeometry(r, r, length, 24).rotateX(Math.PI / 2))} m={mat} r={[0, 0, spin]} />
  </group>
);

/** Винт с прорезью (синий по умолчанию). */
export const Screw: React.FC<Base & { r?: number }> = ({ r = 0.06, position, rotation, mat = MAT.blued() }) => {
  const head = latheGeo(`screwhead:${r}`, [[0.001, 0.04 * r * 10], [r * 0.85, 0.04 * r * 10], [r, 0.02 * r * 10], [r, 0], [0.001, 0]], 0, 32);
  return (
    <group position={position} rotation={rotation}>
      <Mesh g={head} m={mat} r={[Math.PI / 2, 0, 0]} />
      <Mesh g={cached(`slot:${r}`, () => new THREE.BoxGeometry(r * 2.1, r * 0.22, r * 0.3))} m={MAT.plasticDark()} p={[0, 0, r * 0.4]} r={[0, 0, 0.6]} />
    </group>
  );
};

/** Камень-подшипник (рубин в шатоне). */
export const Jewel: React.FC<Base & { r?: number }> = ({ r = 0.05, position, rotation }) => (
  <group position={position} rotation={rotation}>
    <Mesh g={cached(`jwl:${r}`, () => new THREE.TorusGeometry(r * 0.7, r * 0.35, 12, 24))} m={MAT.ruby()} />
    <Mesh g={cached(`chaton:${r}`, () => new THREE.TorusGeometry(r * 1.15, r * 0.25, 8, 24))} m={MAT.gold()} />
  </group>
);

/** Платина/мост: диск с отверстиями. holes — [x,y,r]. cutAngle — вырезанный сектор (разрез), 0..1 круга. */
export const Plate: React.FC<Base & { r?: number; depth?: number; holes?: [number, number, number][]; cutFrom?: number; cut?: number }> = ({
  r = 2, depth = 0.12, holes = [], cut = 0, cutFrom = 0, position, rotation, mat = MAT.rhodium(),
}) => {
  const g = cached(`plate:${r}:${depth}:${JSON.stringify(holes)}:${cut}:${cutFrom}`, () => {
    const s = new THREE.Shape();
    if (cut > 0) {
      s.moveTo(0, 0);
      s.absarc(0, 0, r, cutFrom + cut * Math.PI * 2, cutFrom + Math.PI * 2, false);
      s.lineTo(0, 0);
    } else s.absarc(0, 0, r, 0, Math.PI * 2, false);
    holes.forEach(([x, y, hr]) => {
      const h = new THREE.Path();
      h.absarc(x, y, hr, 0, Math.PI * 2, true);
      s.holes.push(h);
    });
    return extrude(s, depth, 0.015, 64);
  });
  return <Mesh g={g} m={mat} p={position} r={rotation} />;
};

/** Пружина сжатия (винтовая). compress 0..1 укорачивает. */
export const CoilSpring: React.FC<Base & { r?: number; length?: number; turns?: number; wire?: number; compress?: number }> = ({
  r = 0.2, length = 1, turns = 8, wire = 0.025, compress = 0, position, rotation, mat = MAT.steel(),
}) => {
  const g = cached(`coil:${r}:${length}:${turns}:${wire}`, () => new THREE.TubeGeometry(helixCurve(r, length, turns), turns * 40, wire, 8, false));
  return <mesh geometry={g} material={mat} position={position} rotation={rotation} scale={[1, 1, 1 - compress * 0.6]} castShadow />;
};

/** Поршень с кольцами (ось Y). */
export const Piston: React.FC<Base & { r?: number; h?: number }> = ({ r = 0.4, h = 0.6, position, rotation, mat = MAT.steel() }) => {
  const g = latheGeo(`piston:${r}:${h}`, [[0.001, h / 2], [r * 0.96, h / 2], [r, h / 2 - 0.03], [r, h * 0.28], [r * 0.95, h * 0.26], [r, h * 0.22], [r, h * 0.16], [r * 0.95, h * 0.14], [r, h * 0.1], [r, -h / 2], [r * 0.85, -h / 2], [r * 0.85, h * 0.2], [0.001, h * 0.2]]);
  return <Mesh g={g} m={mat} p={position} r={rotation} />;
};

/** Корпус-цилиндр с вырезом (разрез). cut 0..0.5 — доля убранной стенки. Ось Y. */
export const CaseCut: React.FC<Base & { r?: number; h?: number; wall?: number; cut?: number }> = ({ r = 1, h = 2, wall = 0.06, cut = 0.25, position, rotation, mat = MAT.plasticDark() }) => {
  const g = latheGeo(`case:${r}:${h}:${wall}`, [[r - wall, -h / 2], [r, -h / 2], [r, h / 2], [r - wall, h / 2], [r - wall, -h / 2]], cut);
  return <Mesh g={g} m={mat} p={position} r={rotation} />;
};

/** Ротор-треугольник (Рело). */
export const Rotor: React.FC<Base & { r?: number; depth?: number; spin?: number }> = ({ r = 0.6, depth = 0.25, spin = 0, position, rotation, mat = MAT.steel() }) => (
  <group position={position} rotation={rotation}>
    <Mesh g={cached(`rotor:${r}:${depth}`, () => extrude(reuleauxShape(r), depth, 0.02, 24))} m={mat} r={[0, 0, spin]} />
  </group>
);

/** Крыльчатка / турбина: n лопаток с закруткой. Ось Z. */
export const Blades: React.FC<Base & { n?: number; r?: number; twist?: number; chord?: number; spin?: number }> = ({ n = 12, r = 0.8, twist = 0.6, chord = 0.18, spin = 0, position, rotation, mat = MAT.steel() }) => {
  const g = cached(`blade:${r}:${twist}:${chord}`, () => {
    const b = new THREE.BoxGeometry(r, chord, 0.015, 12, 1, 1);
    const p = b.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + r / 2;
      const a = (x / r) * twist + 0.4;
      const y = p.getY(i);
      const z = p.getZ(i);
      p.setXYZ(i, x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a));
    }
    b.computeVertexNormals();
    return b;
  });
  return (
    <group position={position} rotation={rotation}>
      <group rotation={[0, 0, spin]}>
        {Array.from({ length: n }).map((_, k) => (
          <Mesh key={k} g={g} m={mat} r={[0, 0, (k / n) * Math.PI * 2]} p={[0, 0, 0]} />
        ))}
        <Mesh g={cached(`bhub:${r}`, () => new THREE.SphereGeometry(r * 0.22, 32, 16).scale(1, 1, 1.4))} m={mat} />
      </group>
    </group>
  );
};

/** Магнит-брусок N/S (ось X). */
export const Magnet: React.FC<Base & { len?: number; w?: number }> = ({ len = 0.6, w = 0.2, position, rotation }) => {
  const g = cached(`mag:${len}:${w}`, () => new THREE.BoxGeometry(len / 2, w, w));
  return (
    <group position={position} rotation={rotation}>
      <Mesh g={g} m={MAT.magnetN()} p={[len / 4, 0, 0]} />
      <Mesh g={g} m={MAT.magnetS()} p={[-len / 4, 0, 0]} />
    </group>
  );
};

/** Катушка: медная обмотка вокруг сердечника (ось Z). */
export const Coil: React.FC<Base & { r?: number; length?: number; turns?: number }> = ({ r = 0.15, length = 0.5, turns = 24, position, rotation }) => (
  <group position={position} rotation={rotation}>
    <CoilSpring r={r} length={length} turns={turns} wire={0.018} mat={MAT.copper()} />
    <Mesh g={cached(`core:${r}:${length}`, () => new THREE.CylinderGeometry(r * 0.8, r * 0.8, length * 1.1, 24).rotateX(Math.PI / 2))} m={MAT.darkSteel()} />
  </group>
);

/** Кулачок на валу (ось Z). */
export const Cam: React.FC<Base & { r?: number; lift?: number; spin?: number }> = ({ r = 0.25, lift = 0.15, spin = 0, position, rotation, mat = MAT.steel() }) => (
  <group position={position} rotation={rotation}>
    <Mesh g={cached(`cam:${r}:${lift}`, () => extrude(camShape(r, lift), 0.12, 0.01, 48))} m={mat} r={[0, 0, spin]} />
  </group>
);

/** Рычаг: брусок с осью на одном конце. angle — поворот вокруг оси. */
export const Lever: React.FC<Base & { len?: number; w?: number; angle?: number }> = ({ len = 0.8, w = 0.08, angle = 0, position, rotation, mat = MAT.steel() }) => (
  <group position={position} rotation={rotation}>
    <group rotation={[0, 0, angle]}>
      <Mesh g={cached(`lever:${len}:${w}`, () => new THREE.BoxGeometry(len, w, w * 0.5).translate(len / 2, 0, 0))} m={mat} />
      <Mesh g={cached(`pivot:${w}`, () => new THREE.CylinderGeometry(w * 0.6, w * 0.6, w, 16).rotateX(Math.PI / 2))} m={MAT.brass()} />
    </group>
  </group>
);

/** Стеклянная трубка с жидкостью. level 0..1. Ось Y. */
export const LiquidTube: React.FC<Base & { r?: number; h?: number; level?: number; color?: string }> = ({ r = 0.15, h = 1.2, level = 0.5, color = PAL.cyan, position, rotation }) => {
  const liq = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.1, transmission: 0.4, thickness: 0.3, emissive: color, emissiveIntensity: 0.25 }), [color]);
  return (
    <group position={position} rotation={rotation}>
      <Mesh g={cached(`tube:${r}:${h}`, () => new THREE.CylinderGeometry(r, r, h, 32, 1, true))} m={MAT.glass()} />
      <mesh geometry={cached(`liq:${r}`, () => new THREE.CylinderGeometry(r * 0.9, r * 0.9, 1, 32))} material={liq} position={[0, -h / 2 + (h * level) / 2, 0]} scale={[1, Math.max(0.001, h * level), 1]} />
    </group>
  );
};

/** Стекло часов/окно (диск). */
export const GlassDisk: React.FC<Base & { r?: number; t?: number }> = ({ r = 1, t = 0.05, position, rotation }) => (
  <Mesh g={cached(`gdisk:${r}:${t}`, () => new THREE.CylinderGeometry(r, r, t, 64).rotateX(Math.PI / 2))} m={MAT.glass()} p={position} r={rotation} />
);

// ───────── микроуровень ─────────

/** Клетка: прозрачная оболочка + ядро. wobble — фаза «дыхания». */
export const Cell: React.FC<Base & { r?: number; wobble?: number; color?: string }> = ({ r = 0.5, wobble = 0, color = '#ff9fb0', position }) => {
  const g = cached(`cell:${r}`, () => {
    const s = new THREE.IcosahedronGeometry(r, 5);
    const p = s.attributes.position as THREE.BufferAttribute;
    const R = rng(7);
    const bumps = Array.from({ length: 6 }, () => new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize());
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      const n = v.clone().normalize();
      let k = 1;
      bumps.forEach((b) => (k += 0.06 * Math.pow(Math.max(0, n.dot(b)), 4)));
      v.multiplyScalar(k);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    s.computeVertexNormals();
    return s;
  });
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, transmission: 0.6, thickness: r, clearcoat: 1, transparent: true, opacity: 0.9 }), [color, r]);
  const s = 1 + Math.sin(wobble) * 0.03;
  return (
    <group position={position}>
      <mesh geometry={g} material={m} scale={[s, 1 / s, s]} castShadow />
      <Mesh g={cached(`nuc:${r}`, () => new THREE.SphereGeometry(r * 0.35, 32, 16))} m={glowMat('#a0306a', 0.4)} p={[r * 0.1, r * 0.05, 0]} />
    </group>
  );
};

/** Бактерия-капсула. */
export const Bacterium: React.FC<Base & { len?: number; r?: number; color?: string }> = ({ len = 0.4, r = 0.08, color = '#7be0b0', position, rotation }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 1, emissive: color, emissiveIntensity: 0.15 }), [color]);
  return <mesh geometry={cached(`bact:${len}:${r}`, () => new THREE.CapsuleGeometry(r, len, 8, 16))} material={m} position={position} rotation={rotation} castShadow />;
};

/** Кристаллическая решётка (узлы-шары + связи). n×n×n, step. */
export const Lattice: React.FC<Base & { n?: number; step?: number; colorA?: string; colorB?: string; dissolve?: number }> = ({
  n = 4, step = 0.3, colorA = '#e9edf2', colorB = PAL.cyan, dissolve = 0, position, rotation,
}) => {
  const ma = useMemo(() => new THREE.MeshPhysicalMaterial({ color: colorA, roughness: 0.2, clearcoat: 1 }), [colorA]);
  const mb = useMemo(() => new THREE.MeshPhysicalMaterial({ color: colorB, roughness: 0.2, clearcoat: 1, emissive: colorB, emissiveIntensity: 0.2 }), [colorB]);
  const sph = cached('latsph', () => new THREE.SphereGeometry(0.06, 16, 8));
  const R = rng(3);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n; k++) {
        const gone = R() < dissolve;
        if (gone) continue;
        out.push(<Mesh key={`${i}${j}${k}`} g={sph} m={(i + j + k) % 2 ? ma : mb} p={[(i - (n - 1) / 2) * step, (j - (n - 1) / 2) * step, (k - (n - 1) / 2) * step]} />);
      }
  return <group position={position} rotation={rotation}>{out}</group>;
};

/** Поток частиц вдоль кривой: t — время, speed — сколько длин кривой за секунду. */
export const ParticleFlow: React.FC<Base & { curve: THREE.Curve<THREE.Vector3>; count?: number; t: number; speed?: number; size?: number; color?: string; intensity?: number; jitter?: number }> = ({
  curve, count = 40, t, speed = 0.3, size = 0.02, color = PAL.amber, intensity = 3, jitter = 0.03,
}) => {
  const m = useMemo(() => glowMat(color, intensity), [color, intensity]);
  const g = cached(`pf:${size}`, () => new THREE.SphereGeometry(size, 10, 6));
  const R = rng(11);
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const u = (((i / count + t * speed) % 1) + 1) % 1;
        const p = curve.getPointAt(u);
        return <mesh key={i} geometry={g} material={m} position={[p.x + (R() - 0.5) * jitter, p.y + (R() - 0.5) * jitter, p.z + (R() - 0.5) * jitter]} />;
      })}
    </group>
  );
};

/** Ось-пунктир взрыв-схемы: тонкий светящийся отрезок между точками. */
export const ExplodeAxis: React.FC<{ from: V3; to: V3; opacity?: number; color?: string }> = ({ from, to, opacity = 0.6, color = PAL.mint }) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthWrite: false }), [color, opacity]);
  const dashes = Math.max(1, Math.floor(len / 0.06));
  return (
    <group position={mid} quaternion={q}>
      {Array.from({ length: dashes }).map((_, i) => (
        <mesh key={i} material={m} position={[0, -len / 2 + (i + 0.5) * (len / dashes), 0]} geometry={cached('dash', () => new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6))} />
      ))}
    </group>
  );
};

export { gearShape };

// ───────── детали корпуса и отделки (проработка как в жанре) ─────────

/** Контур «капсулы» вдоль ломаной pts шириной w (мост, планка). */
function stadiumShape(pts: [number, number][], w: number) {
  const s = new THREE.Shape();
  const L: THREE.Vector2[] = [];
  const R: THREE.Vector2[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const d = new THREE.Vector2(b[0] - a[0], b[1] - a[1]).normalize();
    const n = new THREE.Vector2(-d.y, d.x).multiplyScalar(w / 2);
    L.push(new THREE.Vector2(p[0] + n.x, p[1] + n.y));
    R.push(new THREE.Vector2(p[0] - n.x, p[1] - n.y));
  });
  s.moveTo(L[0].x, L[0].y);
  L.forEach((v) => s.lineTo(v.x, v.y));
  const e = pts[pts.length - 1];
  const e0 = pts[pts.length - 2];
  const ae = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
  s.absarc(e[0], e[1], w / 2, ae + Math.PI / 2, ae - Math.PI / 2, true);
  [...R].reverse().forEach((v) => s.lineTo(v.x, v.y));
  const b0 = pts[0];
  const b1 = pts[1];
  const ab = Math.atan2(b0[1] - b1[1], b0[0] - b1[0]);
  s.absarc(b0[0], b0[1], w / 2, ab + Math.PI / 2, ab - Math.PI / 2, true);
  return s;
}

/** Мост: фрезерованная планка с фаской (женевские полосы), камни в оправах и винты в точках. */
export const Bridge: React.FC<Base & { pts: [number, number][]; w?: number; depth?: number; jewels?: [number, number][]; screws?: [number, number][] }> = ({
  pts, w = 0.3, depth = 0.07, jewels = [], screws = [], position, rotation, mat = MAT.bridge(),
}) => {
  const g = cached(`bridge:${JSON.stringify(pts)}:${w}:${depth}`, () => {
    const ge = extrude(stadiumShape(pts, w), depth, depth * 0.3, 10);
    const pos = ge.attributes.position as THREE.BufferAttribute;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) * 0.6; uv[i * 2 + 1] = pos.getY(i) * 0.6; }
    ge.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return ge;
  });
  return (
    <group position={position} rotation={rotation}>
      <Mesh g={g} m={mat} />
      {jewels.map(([x, y], i) => <Jewel key={'j' + i} r={0.045} position={[x, y, depth / 2 + 0.01]} />)}
      {screws.map(([x, y], i) => <Screw key={'s' + i} r={0.045} position={[x, y, depth / 2]} />)}
    </group>
  );
};

/** Ушко корпуса: скруглённый брусок с фаской. */
export const Lug: React.FC<Base & { w?: number; h?: number; d?: number }> = ({ w = 0.42, h = 0.9, d = 0.45, position, rotation, mat = MAT.steel() }) => {
  const g = cached(`lug:${w}:${h}:${d}`, () => {
    const s = new THREE.Shape();
    const r = w * 0.35;
    s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.closePath();
    return extrude(s, d, d * 0.18, 6);
  });
  return <Mesh g={g} m={mat} p={position} r={rotation} />;
};

/** Ремешок: толстая лента с фаской, стежки по краям, дырочки. Растёт вдоль +Y. */
export const Strap: React.FC<Base & { w?: number; len?: number; t?: number; holes?: number }> = ({ w = 1.5, len = 3, t = 0.22, holes = 0, position, rotation, mat = MAT.rubber() }) => {
  const g = cached(`strap:${w}:${len}:${t}`, () => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, len - w / 2); s.absarc(0, len - w / 2, w / 2, 0, Math.PI, false); s.closePath();
    return extrude(s, t, t * 0.25, 12);
  });
  const stitch = cached('stitch', () => new THREE.BoxGeometry(0.03, 0.11, 0.02));
  const st = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fff1c9' }), []);
  const n = Math.max(0, Math.floor((len - w * 0.6) / 0.2));
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++)
    for (const sx of [-1, 1]) out.push(<mesh key={`${i}:${sx}`} geometry={stitch} material={st} position={[sx * (w / 2 - 0.1), 0.15 + i * 0.2, t / 2 + 0.03]} />);
  return (
    <group position={position} rotation={rotation}>
      <Mesh g={g} m={mat} />
      {out}
      {Array.from({ length: holes }).map((_, i) => (
        <Mesh key={'h' + i} g={cached('strapHole', () => new THREE.CylinderGeometry(0.06, 0.06, t * 1.3, 16).rotateX(Math.PI / 2))} m={MAT.plasticDark()} p={[0, len * 0.45 + i * 0.3, 0]} />
      ))}
    </group>
  );
};

/** Блик на стекле: косые светлые полосы — стекло читается даже в пикселях. */
export const GlassGlint: React.FC<Base & { r?: number; opacity?: number }> = ({ r = 2, opacity = 0.35, position, rotation }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity, depthWrite: false, toneMapped: false }), [opacity]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={cached(`glint:${r}`, () => new THREE.PlaneGeometry(r * 0.22, r * 1.7))} material={m} position={[-r * 0.3, r * 0.15, 0]} rotation={[0, 0, -0.6]} />
      <mesh geometry={cached(`glint2:${r}`, () => new THREE.PlaneGeometry(r * 0.07, r * 1.4))} material={m} position={[-r * 0.05, r * 0.25, 0]} rotation={[0, 0, -0.6]} />
    </group>
  );
};

/** Заклёпка (полусфера). */
export const Rivet: React.FC<Base & { r?: number }> = ({ r = 0.05, position, rotation, mat = MAT.steel() }) => (
  <Mesh g={cached(`rivet:${r}`, () => new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2))} m={mat} p={position} r={rotation} />
);
