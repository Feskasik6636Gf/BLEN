import React from 'react';
import * as THREE from 'three';
import { MAT } from '../lib/materials';
import { cached, latheGeo, gearGeo, rimGeo, gearShape, GearOpts } from '../lib/geom';
import { Gear, Barrel, Screw, Jewel, BalanceWheel, FlatSpiral, Plate, Bridge, Lug, Strap, GlassDisk, GlassGlint, Rivet, Mesh } from '../lib/parts';
import { V3 } from '../lib/camera';

// ЭТАЛОННЫЕ ДЕТАЛИ — уровень ролика-примера. Новую деталь НАЧИНАЙ С КОПИИ БЛИЖАЙШЕЙ ЭТАЛОННОЙ,
// а не с примитива (Box/Cylinder). Каждая эталонная деталь соблюдает планку (references/DETAIL.md):
//  • силуэт с профилем (зубья, скругления), • толщина + фаска на всех видимых кромках,
//  • ≥ 3 вторичные формы (ступица, обод-ступенька, отверстия, рёбра, полотно тоньше обода),
//  • ≥ 2 мелочи (винт со шлицем, камень в оправе, насечка, строчка, гравировка/фрезеровка),
//  • материал из MAT (в пиксельном пресете это тун 4 тона + светлая кромка + блик) и контур Ink по рёбрам.

/** 1. Шестерня-герой. Живой её делают: полотно со спицами тоньше обода (ступенька даёт тень),
 * обод полной толщины с фаской на зубьях, стальная ступица-«бобышка» (тело вращения), рубин в ступице,
 * трибка на оси, круговые насечки на полотне (карта wheelRings у латуни), контур по всем рёбрам. */
export const GoldGear: React.FC<{ r?: number; teeth?: number; spokes?: number; depth?: number; spin?: number; position?: V3; rotation?: V3; mat?: THREE.Material }> = ({
  r = 0.6, teeth = 54, spokes = 5, depth = 0.1, spin = 0, position, rotation, mat,
}) => (
  <Gear opts={{ teeth, r, spokes, toothH: r * 0.11, hub: r * 0.2, rim: r * 0.13, spokeW: r * 0.08 }} depth={depth} spin={spin} position={position} rotation={rotation}
    pinion={{ teeth: 10, r: r * 0.2, h: depth * 1.4 }} arbor={depth * 6} mat={mat} />
);

/** 2. Пружина в барабане. Живой: зубчатый стакан (тело вращения с бортом), лента-спираль объёмной трубкой
 * (ribbon = сплющенная трубка, не линия), вал-сердечник, снятая крышка с храповиком и тремя винтами. */
export const GoldSpring: React.FC<{ r?: number; open?: number; tension?: number; spin?: number; glow?: number; position?: V3; rotation?: V3 }> = (p) => (
  <Barrel r={p.r ?? 0.78} open={p.open ?? 0.6} tension={p.tension ?? 0.6} spin={p.spin ?? 0} glow={p.glow ?? 0} position={p.position} rotation={p.rotation} />
);

/** 3. Винт. Живой: головка — тело вращения с фаской (не цилиндр), прорезь-шлиц тёмной вставкой под углом,
 * синёная сталь (синий + блик). Ставь винты парами/тройками на мосты и крышки — «мелочь», которая делает деталь настоящей. */
export const GoldScrew: React.FC<{ r?: number; position?: V3; rotation?: V3 }> = ({ r = 0.06, position, rotation }) => <Screw r={r} position={position} rotation={rotation} />;

/** 4. Корпус с вырезом и стеклом. Живой: профиль корпуса со ступенями безеля (Lathe), разрез половинками
 * (phiLength = π) — внутренности видны, ушки с фаской, ремешок с фаской + строчка + дырочки,
 * стекло (transmission) + косой блик-полоса (GlassGlint) — без блика стекло в пикселях не читается. */
export const GoldCase: React.FC<{ r?: number; open?: number; position?: V3; rotation?: V3 }> = ({ r = 2, open = 0, position, rotation }) => (
  <group position={position} rotation={rotation}>
    {[1, -1].map((sd) => (
      <group key={sd} position={[sd * open * r * 1.7, 0, 0]}>
        <Mesh g={cached(`goldcase:${r}:${sd}`, () => {
          const k = r / 2;
          const pts = [[1.98, -0.42], [2.3, -0.42], [2.42, -0.2], [2.42, 0.32], [2.36, 0.4], [2.28, 0.52], [2.08, 0.52], [2.02, 0.46], [1.98, 0.4], [1.98, -0.42]].map(([a, b]) => new THREE.Vector2(a * k, b * k));
          const g = new THREE.LatheGeometry(pts, 64, sd > 0 ? 0 : Math.PI, Math.PI);
          g.rotateX(Math.PI / 2);
          g.computeVertexNormals();
          return g;
        })} m={MAT.steel()} />
        {[1, -1].map((sy) => <Lug key={sy} position={[sd * 0.67 * r, sy * 1.17 * r, 0.02]} rotation={[0, 0, sd * sy * -0.12]} />)}
      </group>
    ))}
    <Strap w={r * 1.05} len={r * 1.6} t={0.26} holes={3} position={[0, -r * 1.3, -0.05]} rotation={[0.25, 0, Math.PI]} />
    <group position={[0, 0, 0.3 * r]}>
      <GlassDisk r={r} t={0.06} />
      <GlassGlint r={r} position={[0, 0, 0.04]} opacity={0.14} />
    </group>
  </group>
);

/** 5. Баланс со спиралью. Живой: обод-кольцо с внутренней ступенью, 3 спицы, винты по ободу, ось с роликом,
 * волосок — спираль Архимеда ТРУБКОЙ (не линией, не текстурой), «дышит» (breathe) в такт углу. */
export const GoldBalance: React.FC<{ r?: number; angle?: number; position?: V3; rotation?: V3 }> = ({ r = 0.5, angle = 0, position, rotation }) => (
  <group position={position} rotation={rotation}>
    <BalanceWheel r={r} angle={angle} />
    <FlatSpiral r0={r * 0.1} r1={r * 0.66} turns={13} thick={r * 0.011} breathe={Math.sin(angle)} spin={angle * 0.25} position={[0, 0, 0.07]} />
    <Bridge pts={[[0, 0], [r * 1.24, r * 0.84]]} w={r * 0.2} depth={0.04} position={[0, 0, 0.17]} jewels={[[0, 0]]} screws={[[r * 1.24, r * 0.84]]} />
  </group>
);

/** 6. Платина с фрезеровкой. Живой: фаска по краю, отделка (круги «côtes» в пиксельном пресете, перляж в гладком),
 * отверстия под оси с камнями в оправах, винты и заклёпки по краю, мост с женевскими полосами поверх. */
export const GoldPlate: React.FC<{ r?: number; holes?: [number, number][]; position?: V3 }> = ({ r = 2, holes = [[0.6, 0], [-0.4, 0.5]], position }) => (
  <group position={position}>
    <Plate r={r} depth={0.14} mat={MAT.plate()} />
    {holes.map(([x, y], i) => <Jewel key={i} r={0.06} position={[x, y, 0.08]} />)}
    {[0.4, 1.5, 2.6, 3.7, 4.8, 5.9].map((a, i) => <Screw key={'s' + i} r={0.09} position={[Math.cos(a) * r * 0.89, Math.sin(a) * r * 0.89, 0.08]} />)}
    {[0.9, 2.0, 3.1, 4.2, 5.3].map((a, i) => <Rivet key={'r' + i} r={0.04} position={[Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 0.08]} />)}
    <Bridge pts={[[r * 0.75, r * 0.3], [0.6, 0], [r * 0.5, -r * 0.55]]} w={0.34} depth={0.07} position={[0, 0, 0.18]} jewels={[[0.6, 0]]} screws={[[r * 0.75, r * 0.3], [r * 0.5, -r * 0.55]]} />
  </group>
);

// ───────── РЕЦЕПТ «от примитива к проработке»: одна шестерня в 5 шагах (картинка: assets/detail_steps.jpg) ─────────
const flat = new THREE.MeshBasicMaterial({ color: '#c8a04a' });
const O: GearOpts = { teeth: 40, r: 0.9, spokes: 5, toothH: 0.1, hub: 0.18, rim: 0.12, spokeW: 0.07 };
/** Шаг 1. Силуэт: плоский контур (ShapeGeometry) — зубья и окна уже есть, но это наклейка. */
export const Step1: React.FC = () => <mesh geometry={cached('s1', () => new THREE.ShapeGeometry(gearShape(O)))} material={flat} rotation={[-0.5, 0.3, 0]} />;
/** Шаг 2. Толщина и фаски: ExtrudeGeometry с bevel — появились торцы и светлая кромка фаски. */
export const Step2: React.FC = () => <mesh geometry={gearGeo(O, 0.12)} material={MAT.brass()} rotation={[-0.5, 0.3, 0]} castShadow receiveShadow />;
/** Шаг 3. Вторичные формы: полотно тоньше обода, обод полной толщины, ступица-бобышка, трибка. */
export const Step3: React.FC = () => (
  <group rotation={[-0.5, 0.3, 0]}>
    <mesh geometry={gearGeo(O, 0.066)} material={MAT.brass()} castShadow receiveShadow />
    <mesh geometry={rimGeo(O, 0.12)} material={MAT.brass()} castShadow receiveShadow />
    <mesh geometry={latheGeo('s3boss', [[0.03, 0.11], [0.14, 0.11], [0.18, 0.07], [0.18, -0.07], [0.03, -0.07]], 0, 32)} material={MAT.steel()} rotation={[Math.PI / 2, 0, 0]} />
    <mesh geometry={gearGeo({ teeth: 10, r: 0.18, toothH: 0.05, bore: 0.03 }, 0.17)} material={MAT.steel()} position={[0, 0, -0.14]} />
  </group>
);
/** Шаг 4. Мелочи: камень в оправе на ступице, винты на ступице, круговые насечки на полотне (wheelRings). */
export const Step4: React.FC = () => (
  <group rotation={[-0.5, 0.3, 0]}>
    <Step3Inner />
    <Jewel r={0.06} position={[0, 0, 0.12]} />
    {[0, 1, 2].map((k) => <Screw key={k} r={0.035} position={[Math.cos(k * 2.1) * 0.12, Math.sin(k * 2.1) * 0.12, 0.1]} />)}
  </group>
);
const Step3Inner: React.FC = () => (
  <>
    <mesh geometry={gearGeo(O, 0.066)} material={MAT.brass()} castShadow receiveShadow />
    <mesh geometry={rimGeo(O, 0.12)} material={MAT.brass()} castShadow receiveShadow />
    <mesh geometry={latheGeo('s3boss', [[0.03, 0.11], [0.14, 0.11], [0.18, 0.07], [0.18, -0.07], [0.03, -0.07]], 0, 32)} material={MAT.steel()} rotation={[Math.PI / 2, 0, 0]} />
  </>
);
/** Шаг 5. Свет и контур: тот же набор через Mesh (тун 4 тона + кромка + блик + Ink по рёбрам) = GoldGear. */
export const Step5: React.FC = () => <GoldGear r={0.9} teeth={40} rotation={[-0.5, 0.3, 0]} />;
