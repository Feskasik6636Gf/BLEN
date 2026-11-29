import React from 'react';
import * as THREE from 'three';
import { MAT, PAL, glowMat } from '../lib/materials';
import { Mesh, Screw } from '../lib/parts';
import { cached, extrude, gearGeo, rimGeo, latheGeo } from '../lib/geom';
import { V3 } from '../lib/camera';

// АВТОМОБИЛЬНЫЕ ДЕТАЛИ (из ролика «коробка передач»): шестерня коробки с облегчающими окнами,
// венцом синхронизатора и конусом (CarGear), вал со шлицами (Shaft), шариковый подшипник (Bearing),
// синхронизатор — ступица + муфта со скользящими зубьями + латунное кольцо (Synchro), вилка
// переключения со штоком (Selector). Ось деталей — Z (вдоль вала).
// РАЗРЕЗ: если деталь внутри соседней не видна (кольцо в муфте, шестерня в корпусе) — показывай
// её взрыв-схемой (сдвиг по оси, prop ex) или разрезом корпуса половинками (latheGeo с phiLength = π).

export const MOD = 2 / 51; // модуль зубьев: 51 зуб на межосевое 1.0
export const rp = (z: number) => (z * MOD) / 2; // делительный радиус по числу зубьев
export const FACE = 0.22; // ширина венца
export const TOOTH = 0.075; // высота зуба
export const tip = (z: number) => rp(z) + TOOTH / 2;
export const XM = -0.5; // главный вал (x) — для Selector
export const ZP = { in: 1.35, g2: 0.65, sync: 0.1, g1: -0.45 }; // положения по оси (пример)

// ───────── детали ─────────

/** Шестерня коробки (копия GoldGear, переделанная под авто): обод с зубьями полной ширины + фаска,
 * полотно тоньше с облегчающими окнами, стальная ступица-бобышка, масляные отверстия, канавка на полотне,
 * венец синхронизатора и конус сбоку (dog: +1 сверху, −1 снизу). */
export const CarGear: React.FC<{ z: number; face?: number; mat: THREE.Material; spin: number; dog?: 1 | -1; holes?: number; position?: V3; glowDog?: number }> = ({
  z, face = FACE, mat, spin, dog, holes = 5, position, glowDog = 0,
}) => {
  const r = tip(z);
  const root = r - TOOTH;
  const o = { teeth: z, r, toothH: TOOTH, rim: 0.07, bore: 0.1 };
  const webR = root - 0.06;
  const web = cached(`cgweb:${z}:${holes}`, () => {
    const s = new THREE.Shape();
    s.absarc(0, 0, webR + 0.02, 0, Math.PI * 2, false);
    const b = new THREE.Path(); b.absarc(0, 0, 0.1, 0, Math.PI * 2, true); s.holes.push(b);
    if (webR > 0.33) {
      const hr = Math.min(0.075, (webR - 0.2) * 0.33);
      const rc = (webR + 0.19) / 2;
      for (let k = 0; k < holes; k++) {
        const h = new THREE.Path();
        h.absarc(Math.cos((k * 2 * Math.PI) / holes) * rc, Math.sin((k * 2 * Math.PI) / holes) * rc, hr, 0, Math.PI * 2, true);
        s.holes.push(h);
      }
    }
    return extrude(s, face * 0.5, 0.012, 24);
  });
  const boss = latheGeo(`cgboss:${face}`, [[0.1, face * 0.62], [0.17, face * 0.62], [0.2, face * 0.5], [0.2, -face * 0.5], [0.17, -face * 0.62], [0.1, -face * 0.62]], 0, 40);
  const groove = cached(`cggroove:${z}`, () => new THREE.TorusGeometry((webR + 0.2) / 2 + (webR > 0.33 ? Math.min(0.075, (webR - 0.2) * 0.33) + 0.03 : 0), 0.008, 6, 64));
  const oil = cached('cgoil', () => new THREE.CylinderGeometry(0.018, 0.018, face * 1.3, 8).rotateX(Math.PI / 2));
  return (
    <group position={position}>
      <group rotation={[0, 0, spin]}>
        <Mesh g={rimGeo(o, face)} m={mat} />
        <Mesh g={web} m={mat} />
        <Mesh g={boss} m={MAT.steel()} r={[Math.PI / 2, 0, 0]} />
        <Mesh g={groove} m={MAT.darkSteel()} p={[0, 0, face * 0.26]} ink={false} />
        {[0, 1, 2].map((k) => <Mesh key={k} g={oil} m={MAT.plasticDark()} p={[Math.cos(k * 2.09 + 0.5) * 0.15, Math.sin(k * 2.09 + 0.5) * 0.15, 0]} ink={false} />)}
        {dog ? (
          <group position={[0, 0, dog * (face / 2 + 0.03)]}>
            {/* венец синхронизатора: мелкие зубья, в которые входит муфта */}
            <Mesh g={gearGeo({ teeth: 30, r: 0.33, toothH: 0.035, bore: 0.12 }, 0.06)} m={glowDog > 0.05 ? glowMat(PAL.mint, 0.6 + 1.4 * glowDog) : MAT.darkSteel()} />
            {/* конус под латунное кольцо */}
            <Mesh g={latheGeo(`cgcone:${dog}`, dog > 0 ? [[0.12, 0.03], [0.27, 0.03], [0.24, 0.13], [0.12, 0.13]] : [[0.12, -0.03], [0.27, -0.03], [0.24, -0.13], [0.12, -0.13]], 0, 40)} m={MAT.rhodium()} r={[Math.PI / 2, 0, 0]} />
          </group>
        ) : null}
      </group>
    </group>
  );
};

/** Вал со шлицами на участке синхронизатора и проточками. Ось Z, от z0 до z1. */
export const Shaft: React.FC<{ x: number; z0: number; z1: number; r?: number; spin: number; splines?: [number, number]; mat?: THREE.Material }> = ({ x, z0, z1, r = 0.09, spin, splines, mat = MAT.steel() }) => {
  const len = z1 - z0;
  const g = latheGeo(`shaft:${r}:${len}`, [[0.001, -len / 2], [r * 0.8, -len / 2], [r, -len / 2 + 0.03], [r, len / 2 - 0.03], [r * 0.8, len / 2], [0.001, len / 2]], 0, 32);
  return (
    <group position={[x, 0, (z0 + z1) / 2]} rotation={[0, 0, spin]}>
      <Mesh g={g} m={mat} r={[Math.PI / 2, 0, 0]} />
      {splines ? <Mesh g={gearGeo({ teeth: 16, r: r * 1.28, toothH: r * 0.25, bore: r * 0.5 }, splines[1] - splines[0])} m={MAT.darkSteel()} p={[0, 0, (splines[0] + splines[1]) / 2 - (z0 + z1) / 2]} /> : null}
    </group>
  );
};

/** Шарикоподшипник: наружное и внутреннее кольца с фаской, 11 шариков, сепаратор. Ось Z. */
export const Bearing: React.FC<{ r?: number; position: V3; spin: number }> = ({ r = 0.24, position, spin }) => {
  const outer = latheGeo(`bro:${r}`, [[r * 0.78, -0.07], [r * 0.98, -0.07], [r, -0.05], [r, 0.05], [r * 0.98, 0.07], [r * 0.78, 0.07]], 0, 48);
  const inner = latheGeo(`bri:${r}`, [[r * 0.4, -0.07], [r * 0.56, -0.07], [r * 0.58, -0.05], [r * 0.58, 0.05], [r * 0.56, 0.07], [r * 0.4, 0.07]], 0, 48);
  const ball = cached(`brb:${r}`, () => new THREE.SphereGeometry(r * 0.1, 12, 8));
  return (
    <group position={position}>
      <Mesh g={outer} m={MAT.rhodium()} r={[Math.PI / 2, 0, 0]} />
      <group rotation={[0, 0, spin]}>
        <Mesh g={inner} m={MAT.steel()} r={[Math.PI / 2, 0, 0]} />
      </group>
      <group rotation={[0, 0, spin * 0.4]}>
        {Array.from({ length: 11 }).map((_, k) => <Mesh key={k} g={ball} m={MAT.steel()} p={[Math.cos((k / 11) * Math.PI * 2) * r * 0.68, Math.sin((k / 11) * Math.PI * 2) * r * 0.68, 0]} ink={false} />)}
        <Mesh g={cached(`brc:${r}`, () => new THREE.TorusGeometry(r * 0.68, r * 0.03, 6, 48))} m={MAT.brass()} ink={false} />
      </group>
    </group>
  );
};

/** Синхронизатор 1–2: ступица со шлицами (на валу), муфта с канавкой под вилку, два латунных кольца. */
export const Synchro: React.FC<{ spin: number; s: number; ex: number; ringGlow: number }> = ({ spin, s, ex, ringGlow }) => {
  const sleeveZ = 0.3 * s; // ход муфты
  const hub = gearGeo({ teeth: 32, r: 0.34, toothH: 0.03, bore: 0.11, spokes: 0 }, 0.14);
  // муфта в РАЗРЕЗЕ: передняя треть вырезана (кольцо внутри её диаметра иначе не видно ни под каким углом);
  // корпус муфты не вращается (вырез всегда к зрителю), вращаются её внутренние зубья
  const SLP: [number, number][] = [[0.345, -0.1], [0.43, -0.1], [0.45, -0.08], [0.45, -0.04], [0.39, -0.03], [0.39, 0.03], [0.45, 0.04], [0.45, 0.08], [0.43, 0.1], [0.345, 0.1], [0.345, -0.1]];
  const sleeve = latheGeo('sleeveCut', SLP, 0.3, 64);
  const ringGeo = gearGeo({ teeth: 30, r: 0.335, toothH: 0.03, bore: 0.2 }, 0.04);
  const ringCone = (d: number) => latheGeo(`rcone:${d}`, d > 0 ? [[0.24, 0.02], [0.3, 0.02], [0.28, 0.1], [0.24, 0.1]] : [[0.24, -0.02], [0.3, -0.02], [0.28, -0.1], [0.24, -0.1]], 0, 48);
  const glow = MAT.brass(); // кольцо остаётся латунным (4 тона); трение — отдельный ореол, не пересвет детали
  const halo = ringGlow > 0.02 ? glowMat('#ff8a1f', 1.2 + 1.6 * ringGlow) : null;
  const r2Push = Math.max(0, sleeveZ - 0.2) * 0.4 + (s > 0.6 ? 0.03 : 0);
  return (
    <group>
      {/* ступица — всегда с валом */}
      <group position={[0, ex * -0.6, 0]} rotation={[0, 0, spin]}>
        <Mesh g={hub} m={MAT.darkSteel()} />
        {[0, 1, 2].map((k) => <Mesh key={k} g={cached('strut', () => new THREE.BoxGeometry(0.06, 0.05, 0.16))} m={MAT.blued()} p={[Math.cos(k * 2.094) * 0.3, Math.sin(k * 2.094) * 0.3, 0]} r={[0, 0, k * 2.094]} />)}
      </group>
      {/* муфта — скользит вдоль вала */}
      <group position={[ex * -0.55, ex * -1.1, sleeveZ]}>
        <Mesh g={sleeve} m={MAT.steel()} r={[Math.PI / 2, 0, 0]} />
      </group>
      <group position={[ex * -0.55, ex * -1.1, sleeveZ]} rotation={[0, 0, spin]}>
        {Array.from({ length: 12 }).map((_, k) => <Mesh key={k} g={cached('sltooth', () => new THREE.BoxGeometry(0.035, 0.03, 0.2))} m={MAT.steel()} p={[Math.cos((k / 12) * Math.PI * 2) * 0.355, Math.sin((k / 12) * Math.PI * 2) * 0.355, 0]} r={[0, 0, (k / 12) * Math.PI * 2]} />)}
      </group>
      {/* латунные кольца: к 2-й (сверху) и к 1-й (снизу) */}
      <group position={[ex * 0.15, ex * -0.4, 0.32 + r2Push + ex * 0.35]} rotation={[0, 0, spin + 0.05]}>
        <Mesh g={ringGeo} m={glow} />
        <Mesh g={ringCone(1)} m={glow} r={[Math.PI / 2, 0, 0]} />
        {halo ? <mesh geometry={cached('halo', () => new THREE.TorusGeometry(0.37, 0.024, 8, 64))} material={halo} position={[0, 0, -0.025]} /> : null}
        {halo ? <mesh geometry={cached('halo2', () => new THREE.TorusGeometry(0.255, 0.012, 8, 64))} material={halo} position={[0, 0, 0.1]} /> : null}
        {[0, 1, 2].map((k) => <Mesh key={k} g={cached('rlug', () => new THREE.BoxGeometry(0.07, 0.05, 0.05))} m={MAT.gold()} p={[Math.cos(k * 2.094 + 0.5) * 0.3, Math.sin(k * 2.094 + 0.5) * 0.3, -0.03]} r={[0, 0, k * 2.094 + 0.5]} ink={false} />)}
      </group>
      <group position={[ex * 0.15, ex * -0.4, -0.32 - ex * 0.35]} rotation={[0, 0, spin - 0.05]}>
        <Mesh g={ringGeo} m={MAT.brass()} />
        <Mesh g={ringCone(-1)} m={MAT.brass()} r={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
};

/** Вилка + шток + рычаг. s — положение муфты. Вилка обнимает канавку муфты слева (−X). */
export const Selector: React.FC<{ s: number; ex: number }> = ({ s, ex }) => {
  const z = 0.3 * s;
  const fork = cached('fork', () => {
    const sh = new THREE.Shape();
    sh.absarc(0, 0, 0.5, Math.PI * 0.32, Math.PI * 1.68, false);
    sh.absarc(0, 0, 0.405, Math.PI * 1.68, Math.PI * 0.32, true);
    sh.closePath();
    return extrude(sh, 0.06, 0.012, 24);
  });
  const arm = cached('forkarm', () => new THREE.BoxGeometry(0.42, 0.1, 0.08));
  const rail = cached('rail', () => new THREE.CylinderGeometry(0.045, 0.045, 2.5, 16).rotateX(Math.PI / 2));
  // рычаг: опора на стенке корпуса, внутренний конец ведёт шток, ручка снаружи — ходит в обратную сторону
  const ang = -0.55 * s;
  return (
    <group position={[ex * -0.55, ex * -1.1, 0]}>
      <group position={[XM, 0, ZP.sync + z]}>
        <Mesh g={fork} m={MAT.magnetN()} />
        <Mesh g={arm} m={MAT.magnetN()} p={[-0.68, 0, 0]} />
        <Mesh g={cached('forkrib', () => new THREE.BoxGeometry(0.4, 0.04, 0.16))} m={MAT.magnetN()} p={[-0.66, 0, 0]} />
        {[1, -1].map((sy) => <Mesh key={sy} g={cached('forkpad', () => new THREE.BoxGeometry(0.08, 0.1, 0.07))} m={MAT.blued()} p={[Math.cos(Math.PI * 0.34) * 0.45, sy * Math.sin(Math.PI * 0.34) * 0.45, 0]} />)}
        <Mesh g={cached('forkboss', () => new THREE.CylinderGeometry(0.09, 0.09, 0.22, 20).rotateX(Math.PI / 2))} m={MAT.magnetN()} p={[-0.92, 0, 0]} />
        <Screw r={0.04} position={[-0.92, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Mesh g={rail} m={MAT.steel()} p={[-0.92, 0, -0.2]} />
      </group>
      <group position={[XM - 0.92, 0, ZP.sync + 1.25]}>
        <group rotation={[0, ang, 0]}>
          <Mesh g={cached('lever', () => new THREE.CylinderGeometry(0.035, 0.045, 1.2, 14).rotateZ(Math.PI / 2).translate(-0.42, 0, 0))} m={MAT.darkSteel()} r={[0, -0.0, 0]} />
          <Mesh g={cached('knob', () => new THREE.SphereGeometry(0.16, 24, 16))} m={MAT.rhodium()} p={[-1.02, 0, 0]} />
          <Mesh g={cached('knobring', () => new THREE.TorusGeometry(0.1, 0.022, 8, 32).rotateY(Math.PI / 2))} m={MAT.copper()} p={[-1.1, 0, 0]} />
          <Mesh g={cached('pivot', () => new THREE.SphereGeometry(0.09, 16, 12))} m={MAT.rhodium()} />
        </group>
      </group>
    </group>
  );
};

/** Корпус: тело вращения (колокол сцепления + картер + хвостовик), разрезан на половины по X.
 * Стенка с толщиной, фланец разъёма, болты по фланцу, рёбра колокола, пробка, сапун. */
