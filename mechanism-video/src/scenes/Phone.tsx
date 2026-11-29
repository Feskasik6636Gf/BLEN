import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { camAt, breathe, project, CamKey, V3, CamPose } from '../lib/camera';
import { makeTau, slowAt, SlowKey, ramp, win } from '../lib/timeline';
import { PAL } from '../lib/materials';
import { Canvas3D, Studio, Lights, Dust, Post } from '../lib/studio';
import { Mesh, ParticleFlow } from '../lib/parts';
import { Fonts, SlowScale, TopStrip, Question, Callout, Punch, FinalFact, Frame, HookTitle, ImpactRing } from '../lib/hud';
import { shake, popCurve, punch } from '../lib/juice';
import { Hand } from '../parts/world';
import {
  PhoneBody, PointerHand, TouchStack, Fingertip, Chip, TransistorPatch, BatteryCell, Gyro, Motor, ionState, iconPos, PW, PH, PD, rrectGeo, tm, GRID, gx, gy, BAT, glowLvl,
} from '../parts/phone';
import type { Config } from './Main';

// «КАК ТЕЛЕФОН УСТРОЕН» — путь одного касания. 1080×1920, 30 к/с, 1800 кадров = 60 с, 112,5 уд/мин (доля = 16 кадров).
export const B = 16;
const bf = (n: number) => Math.round(n * B);
// ─── раскадровка (кадры; события на долях/восьмых) ───
export const T = {
  title: 0, sub: bf(2.5), approach: bf(4), touch: bf(6), dive: bf(7.5), flash: bf(9),
  fast: bf(9), n1: bf(12), n2: bf(28), n3: bf(44), n4: bf(60), n5: bf(76), all: bf(92), outro: bf(100), final: bf(104), end: 1800,
};
export const NODE = [T.n1, T.n2, T.n3, T.n4, T.n5, T.all];
// константы, которые подтверждаются источниками (script.md)
const F_TOUCH = 120; // Гц, типичный опрос касаний (120–240)
const F_GYRO = 20000; // Гц, типичная частота дрожи массы MEMS-гироскопа (≈10–30 кГц) — проверено отдельно
const F_LRA = 170; // Гц, типичный резонанс LRA-вибромотора (150–200)
const CHIP_BN = 19; // млрд транзисторов, A17 Pro

export const SLOW: SlowKey[] = [[0, 1], [T.flash, 1], [T.flash + 46, 16], [T.n3 - 16, 16], [T.n3 + 16, 1], [T.n4 - 8, 1], [T.n4 + 40, 1024], [T.n5 - 16, 1024], [T.n5 + 16, 32], [T.all + 8, 32], [T.outro - 4, 1], [1800, 1]];

// ─── вспомогательное ───
const eul = (r: V3) => new THREE.Euler(...r);
const W = (r: V3, p: V3, s = 1, off: V3 = [0, 0, 0]): V3 => {
  const v = new THREE.Vector3(...p).multiplyScalar(s).applyEuler(eul(r));
  return [v.x + off[0], v.y + off[1], v.z + off[2]];
};
const inN = (f: number, a: number, b: number, d = 10) => Math.min(popCurve(Math.min(1.6, Math.max(0, (f - a) / d)), 0.1), 1 - ramp(f, b - 6, b));
const vis = (f: number, a: number, b: number) => f >= a - 2 && f <= b + 2;

// ─── МИР: телефон в руке ───
const WORLD_ROT: V3 = [-0.22, -0.3, 0.05];
const TAP_I = 2;
const tapLocal = (): V3 => { const [x, y] = iconPos(TAP_I); return [x, y, PD / 2 + 0.003]; };
const worldTap = (): V3 => W(WORLD_ROT, tapLocal());

export const PhoneWorld: React.FC<{ f: number; tapAt: number; reach: number; vib: number }> = ({ f, tapAt, reach, vib }) => {
  const tipW = worldTap();
  const tapK = f >= tapAt ? (f - tapAt) / 30 : -1;
  const jx = Math.sin(f * 2.1) * 0.0012 * vib, jy = Math.cos(f * 1.7) * 0.0012 * vib;
  return (
    <group>
      <group rotation={WORLD_ROT} position={[jx, jy, 0]}>
        <PhoneBody tapI={TAP_I} tapK={tapK} />
        {/* рука, которая держит телефон снизу-сзади */}
        <group position={[-0.078, -0.058, -0.0165]} rotation={[0, 0, -Math.PI / 2]}>
          <Hand pose="grip" curl={0.55} rotation={[-Math.PI / 2, 0, 0]} scale={1} sleeveLen={0.35} skin="#e39a70" />
        </group>
      </group>
      <PointerHand tip={tipW} reach={reach} />
    </group>
  );
};

const I_CAM: CamKey[] = [
  { f: 0, pos: [0.14, 0.05, 0.66], tgt: [0, 0.044, 0], fov: 34 },
  { f: T.approach, pos: [0.06, 0.09, 0.5], tgt: [0.004, 0.03, 0], fov: 34 },
  { f: T.touch, pos: [0.0, 0.11, 0.3], tgt: [0.004, 0.025, 0], fov: 34 },
  { f: T.touch + 16, pos: [0.004, 0.08, 0.2], tgt: [0.007, 0.035, 0], fov: 36 },
  { f: T.dive, pos: [0.007, 0.05, 0.09], tgt: [0.007, 0.04, 0], fov: 40 },
  { f: T.flash, pos: [0.007, 0.041, 0.014], tgt: [0.007, 0.04, 0], fov: 46 },
];
const O_CAM: CamKey[] = [
  { f: T.outro, pos: [0.0, 0.01, 0.025], tgt: [0, 0.01, 0], fov: 46 },
  { f: T.outro + 24, pos: [0.06, 0.05, 0.34], tgt: [0.0, -0.02, 0], fov: 36 },
  { f: T.outro + 64, pos: [0.1, 0.02, 0.5], tgt: [0.0, -0.05, 0], fov: 34 },
  { f: T.final, pos: [0.14, 0.04, 0.64], tgt: [0, -0.06, 0], fov: 34 },
  { f: T.end, pos: [0.2, 0.06, 0.68], tgt: [0, -0.06, 0], fov: 34 },
];

// ─── узлы: вращения групп ───
const R1: V3 = [-0.62, 0.42, 0];
const R2: V3 = [-0.78, 0.36, 0];
const R3: V3 = [-0.18, -0.5, 0];
const R4: V3 = [-0.82, 0.32, 0];
const R5: V3 = [-0.28, -0.5, 0];

const M_CAM: CamKey[] = [
  // слишком быстро + ① экран
  { f: T.flash, pos: [6.5, 5.5, 12], tgt: [0, 0, 0], fov: 34 },
  { f: T.n1, pos: [5, 3.2, 10.5], tgt: [0, 0, 0], fov: 34 },
  { f: T.n1 + 32, pos: [3.4, 2.4, 8.2], tgt: [0.2, 0.3, 0.4], fov: 34 },
  { f: T.n1 + 80, pos: [-3.6, 2.8, 9.2], tgt: [0, 0.4, 0], fov: 34 },
  { f: T.n1 + 150, pos: [-1.5, 5.2, 9.8], tgt: [0, 0, 0], fov: 34 },
  { f: T.n1 + 240, pos: [2.8, 2.6, 10.5], tgt: [0, 0, 0], fov: 34 },
  // ② чип
  { f: T.n2, pos: [0.5, 6.6, 11], tgt: [0, 0, 0], fov: 34 },
  { f: T.n2 + 64, pos: [3.6, 4.2, 9.2], tgt: [0, 0, 0.4], fov: 34 },
  { f: T.n2 + 112, pos: [0.4, 2.6, 7.8], tgt: [0, 0, 1.2], fov: 32 },
  { f: T.n2 + 176, pos: [-2.8, 3.0, 8.4], tgt: [0, 0, 1.0], fov: 32 },
  { f: T.n2 + 240, pos: [-3.2, 3.6, 9.6], tgt: [0, 0, 0], fov: 34 },
  // ③ батарея
  { f: T.n3, pos: [-2.6, 1.4, 9.2], tgt: [0, 0.6, 0], fov: 34 },
  { f: T.n3 + 64, pos: [1.8, 1.8, 8.2], tgt: [0, 0.4, 0], fov: 34 },
  { f: T.n3 + 128, pos: [5.6, 2.2, 7.0], tgt: [0.8, 0.4, 0], fov: 34 },
  { f: T.n3 + 200, pos: [-4.2, 3.4, 8.6], tgt: [-0.3, 0.6, 0], fov: 34 },
  { f: T.n3 + 240, pos: [0.4, 3.4, 11.5], tgt: [0, 0.6, 0], fov: 34 },
  // ④ гироскоп
  { f: T.n4, pos: [4.6, 6.2, 9.4], tgt: [0, 0, 0], fov: 34 },
  { f: T.n4 + 64, pos: [-3.2, 5.2, 8.2], tgt: [0, 0, 0], fov: 34 },
  { f: T.n4 + 128, pos: [0.4, 4.6, 9.6], tgt: [0, 0.2, 0.2], fov: 32 },
  { f: T.n4 + 200, pos: [3.8, 5.0, 8.8], tgt: [0, 0, 0], fov: 34 },
  { f: T.n4 + 240, pos: [1.2, 6.8, 9.6], tgt: [0, 0, 0], fov: 34 },
  // ⑤ вибромотор
  { f: T.n5, pos: [-3.0, 2.2, 10.4], tgt: [0, 0, 0], fov: 34 },
  { f: T.n5 + 64, pos: [2.6, 3.0, 8.4], tgt: [0, 0, 0], fov: 34 },
  { f: T.n5 + 128, pos: [0.4, 2.0, 6.6], tgt: [0, 0, 0], fov: 32 },
  { f: T.n5 + 192, pos: [-2.4, 1.6, 8.0], tgt: [0, 0, 0], fov: 34 },
  { f: T.n5 + 240, pos: [-1.2, 3.4, 12], tgt: [0, 0, 0], fov: 34 },
  // всё вместе
  { f: T.all, pos: [2.8, 2.4, 13.6], tgt: [0, 0, 0], fov: 32 },
  { f: T.all + 64, pos: [-2.6, 1.8, 12.4], tgt: [0, 0, 0], fov: 32 },
  { f: T.all + 126, pos: [0.4, 0.6, 10.6], tgt: [0, 0, 0], fov: 32 },
];

const M_CAM_S: CamKey[] = M_CAM.map((k) => ({ ...k, pos: k.pos.map((p, i) => k.tgt[i] + (p - k.tgt[i]) * 1.3) as V3 }));
const poseAt = (f: number): CamPose => (f < T.flash ? camAt(I_CAM, f) : f >= T.outro ? camAt(O_CAM, f) : camAt(M_CAM_S, f));

// ─── вспомогательные функции движения ───
const FINGER_X = gx(3), FINGER_Y = gy(4); // перекрёсток под пальцем в ①
const TOUCH1 = T.n1 + 32; // кадр касания в узле ①

// ─── МЕХАНИЗМ: все узлы по кадрам ───
const Mech: React.FC<{ f: number; tau: number }> = ({ f, tau }) => {
  const els: React.ReactNode[] = [];

  // ① сетка экрана (с «слишком быстро»)
  if (vis(f, T.flash, T.n2)) {
    const k = inN(f, T.flash, T.n2, 12);
    const touch = ramp(f, TOUCH1 - 24, TOUCH1) * (1 - ramp(f, T.n2 - 40, T.n2 - 16));
    const scan = (tau * F_TOUCH + f * 0.0713) % 1;
    const hover = 1.9 * (1 - ramp(f, TOUCH1 - 40, TOUCH1)) + 0.12;
    const fy = FINGER_Y + (1 - ramp(f, TOUCH1 - 40, TOUCH1)) * -0.6;
    els.push(
      <group key="n1" rotation={R1} scale={k}>
        <TouchStack fx={FINGER_X} fy={FINGER_Y} hover={hover} scan={scan} glowK={touch} />
        <Fingertip position={[FINGER_X + 0.05, fy - 0.1, 0.36 + hover]} rotation={[-0.55, 0, 0]} />
      </group>,
    );
  }
  // ② чип
  if (vis(f, T.n2, T.n3)) {
    const k = inN(f, T.n2, T.n3, 12);
    const lid = ramp(f, T.n2 + 16, T.n2 + 64) * (1 - ramp(f, T.n3 - 40, T.n3 - 16));
    const wake = ramp(f, T.n2 + 8, T.n2 + 48);
    const patch = inN(f, T.n2 + 96, T.n3 - 20, 12);
    const flowCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-3.7, -1.9, 0.3), new THREE.Vector3(-2.4, -1.3, 0.35), new THREE.Vector3(-1.2, -0.4, 0.4), new THREE.Vector3(0, 0, 0.4), new THREE.Vector3(1.2, 0.5, 0.4), new THREE.Vector3(2.4, 1.4, 0.35), new THREE.Vector3(3.7, 1.9, 0.3)]);
    els.push(
      <group key="n2" rotation={R2} scale={k}>
        <Chip lidUp={lid} t={tau * 6} wake={wake} />
        <Mesh g={rrectGeo('ctrl', 0.9, 0.9, 0.1, 0.25, 0.03)} m={tm('ctrlM', '#ff9a2e', { metal: true })} p={[-3.9, -2.1, 0.0]} />
        <Mesh g={rrectGeo('scrbox', 0.9, 0.9, 0.1, 0.25, 0.03)} m={tm('scrM', '#6cf0c2', { metal: true, emissive: '#2bd9a0', ei: 0.4 })} p={[3.9, 2.1, 0.0]} />
        <ParticleFlow curve={flowCurve} count={22} t={tau * 1.2} speed={0.9} size={0.07} color="#FFB547" intensity={3} jitter={0.02} />
        {patch > 0.02 ? <TransistorPatch position={[0, 0, 1.5]} t={tau * 6} wake={wake} scale={patch * 0.5} /> : null}
      </group>,
    );
  }
  // ③ батарея
  if (vis(f, T.n3, T.n4)) {
    const k = inN(f, T.n3, T.n4, 12);
    const ph = ((f - T.n3) / 140) % 2;
    const u = ph < 1 ? ph : 2 - ph;
    els.push(
      <group key="n3" rotation={R3} scale={k * 0.72}>
        <BatteryCell u={u} flow={(f - T.n3) / 30 * 0.5 * (ph < 1 ? 1 : -1)} wake={1} />
      </group>,
    );
  }
  // ④ гироскоп
  if (vis(f, T.n4, T.n5)) {
    const k = inN(f, T.n4, T.n5, 12);
    const rel = f - T.n4;
    const om = Math.max(0, Math.sin(Math.PI * ramp(rel, 80, 176))); // скорость поворота 0..1
    const spin = (Math.PI / 2) * ramp(rel, 80, 176);
    const phi = tau * Math.PI * 2 * F_GYRO;
    const x = 0.55 * Math.sin(phi);
    const y = 0.5 * om * Math.cos(phi);
    els.push(
      <group key="n4" rotation={R4} scale={k * 0.8}>
        <Gyro x={x} y={y} arrow={Math.abs(y) / 0.5 * om} spin={spin} />
      </group>,
    );
  }
  // ⑤ вибромотор
  if (vis(f, T.n5, T.all)) {
    const k = inN(f, T.n5, T.all, 12);
    const amp = ramp(f, T.n5 + 40, T.n5 + 200) * (1 - ramp(f, T.all - 30, T.all - 6));
    const x = 0.85 * amp * Math.sin(tau * Math.PI * 2 * F_LRA);
    els.push(
      <group key="n5" rotation={R5} scale={k * 0.68}>
        <Motor x={x} amp={amp} flow={tau * F_LRA * 0.02} />
      </group>,
    );
  }
  // всё вместе
  if (vis(f, T.all, T.outro)) {
    const k = inN(f, T.all, T.outro, 12);
    const t6 = tau * 6;
    const phr = f - T.all;
    const rotAll: V3 = [-0.25, -0.55, 0.02];
    const link = (a: V3, b: V3) => new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.9), new THREE.Vector3(...b)]);
    els.push(
      <group key="all" rotation={rotAll} scale={k * 1.3}>
        <Mesh g={rrectGeo('phoneBig', 3.0, 6.2, 0.45, 0.35, 0.05)} m={tm('phoneBigM', '#3a4fd0', { metal: true })} p={[0, 0, -0.35]} />
        <Mesh g={rrectGeo('phoneInner', 2.72, 5.9, 0.35, 0.12, 0.03)} m={tm('phoneInnerM', '#0a0d26')} p={[0, 0, -0.1]} />
        <group position={[0, 0.1, -0.05]} scale={0.6}><TouchStack fx={0.5} fy={0.4} hover={0.1} scan={(tau * F_TOUCH) % 1} glowK={0.6 + 0.4 * Math.sin(phr * 0.2)} /></group>
        <group position={[0, 0.9, 0.12]} scale={0.34}><Chip lidUp={0} t={t6} wake={1} /></group>
        <group position={[0, -1.6, 0.12]} scale={0.46}><BatteryCell u={((phr / 120) % 2) < 1 ? (phr / 120) % 2 : 2 - ((phr / 120) % 2)} flow={phr / 60} wake={1} /></group>
        <group position={[-0.85, -0.2, 0.12]} scale={0.26}><Gyro x={0.5 * Math.sin(tau * 40)} y={0.2 * Math.cos(tau * 40)} arrow={0} spin={0} /></group>
        <group position={[0.7, -0.35, 0.12]} scale={0.3}><Motor x={0.7 * Math.sin(tau * 24)} amp={0.6} flow={tau * 4} /></group>
        <ParticleFlow curve={link([0, 0.9, 0.4], [0, -1.3, 0.4])} count={10} t={phr / 40} speed={0.8} size={0.05} color="#FFB547" intensity={3} jitter={0.01} />
        <ParticleFlow curve={link([-0.85, -0.2, 0.4], [0, 0.9, 0.4])} count={8} t={phr / 36} speed={0.8} size={0.05} color="#6CF0C2" intensity={3} jitter={0.01} />
        <ParticleFlow curve={link([0.7, -0.35, 0.4], [0, 0.9, 0.4])} count={8} t={phr / 33} speed={0.8} size={0.05} color="#4FC3FF" intensity={3} jitter={0.01} />
      </group>,
    );
  }
  return <group>{els}</group>;
};

// ─── показания верхней полосы: честные, из самой сцены ───
type Read = { label: string; value: number; unit: string; digits: number };
const omegaOf = (f: number) => Math.max(0, Math.sin(Math.PI * ramp(f - T.n4, 80, 176)));
const readout = (f: number, slow: number): Read => {
  if (f < T.n2) return { label: 'ОПРОС КАСАНИЙ', value: F_TOUCH / slow, unit: '/с', digits: 2 };
  if (f < T.n3) return { label: 'ТРАНЗИСТОРОВ', value: CHIP_BN, unit: 'млрд', digits: 0 };
  if (f < T.n4) {
    const ph = ((f - T.n3) / 140) % 2; const u = ph < 1 ? ph : 2 - ph;
    let s = 0; for (let i = 0; i < 16; i++) s += 1 - ionState(i, u);
    return { label: 'ИОНОВ В ГРАФИТЕ', value: (s / 16) * 100, unit: '%', digits: 0 };
  }
  if (f < T.n5) return { label: 'ПОВОРОТ ТЕЛЕФОНА', value: 180 * omegaOf(f), unit: '°/с', digits: 0 };
  if (f < T.all) return { label: 'КАЧАНИЙ (ТИПИЧНО)', value: F_LRA / slow, unit: '/с', digits: 1 };
  return { label: 'ОПРОС КАСАНИЙ', value: F_TOUCH / slow, unit: '/с', digits: 1 };
};

// ─── тексты ───
const Q = (n: number | undefined, text: string, sub: string, from: number, to: number) => ({ n, text, sub, from, to, subAt: from + bf(4) });
export const QUESTIONS = [
  Q(undefined, 'СЛИШКОМ БЫСТРО', 'ЗАМЕДЛЯЕМ В 16 РАЗ', T.flash + 8, T.n1 - 4),
  Q(1, 'ЧЕМ ЭКРАН ЧУВСТВУЕТ?', 'ПАЛЕЦ МЕНЯЕТ ПОЛЕ СЕТКИ', T.n1, T.n2 - 8),
  Q(2, 'КТО СЧИТАЕТ КАСАНИЕ?', 'МИЛЛИАРДЫ ТРАНЗИСТОРОВ', T.n2, T.n3 - 8),
  Q(3, 'ОТКУДА ЭНЕРГИЯ?', 'ИОНЫ ЛИТИЯ ИДУТ ТУДА-СЮДА', T.n3, T.n4 - 8),
  Q(4, 'КАК ОН ЗНАЕТ ПОВОРОТ?', 'ДРОЖАЩАЯ МАССА + КОРИОЛИС', T.n4, T.n5 - 8),
  Q(5, 'КАК ОН БЬЁТ ПО РУКЕ?', 'МАГНИТ НА ПРУЖИНЕ + ТОК', T.n5, T.all - 8),
  Q(undefined, 'ВСЁ ВМЕСТЕ', 'ЭТО ПУТЬ ОДНОГО КАСАНИЯ', T.all, T.outro - 8),
];
type CO = { at: (f: number) => V3; dx: number; dy: number; text: string; sub?: string; from: number; to: number; color?: string };
export const CALLOUTS: CO[] = [
  { at: () => W(R1, [gx(0), gy(7), 0.1]), dx: 140, dy: -110, text: 'СТРОКИ', sub: 'шлют сигнал', from: T.n1 + bf(6), to: T.n1 + bf(11) },
  { at: () => W(R1, [gx(5), gy(1), 0.0]), dx: -170, dy: 120, text: 'СТОЛБЦЫ', sub: 'слушают его', from: T.n1 + bf(8), to: T.n1 + bf(13) },
  { at: () => W(R1, [FINGER_X, FINGER_Y, 0.3]), dx: -190, dy: 150, text: 'ПАЛЕЦ ЗАБИРАЕТ', sub: 'часть заряда', from: T.n1 + bf(10), to: T.n1 + bf(15), color: PAL.amber },
  { at: () => W(R2, [0, 1.9, 0.2]), dx: -190, dy: -80, text: 'КРЫШКА СНЯТА', sub: 'под ней кристалл', from: T.n2 + bf(3), to: T.n2 + bf(7) },
  { at: () => W(R2, [0, 0, 2.2], 1), dx: 170, dy: -140, text: 'ТРАНЗИСТОР', sub: 'затвор = выключатель', from: T.n2 + bf(8), to: T.n2 + bf(13), color: PAL.amber },
  { at: () => W(R3, [BAT.anodeX, 0.5, 0.2]), dx: -120, dy: 220, text: 'ГРАФИТ', sub: 'слои-«полки»', from: T.n3 + bf(5), to: T.n3 + bf(10) },
  { at: () => W(R3, [BAT.cathodeX, 0.6, 0.2]), dx: -30, dy: 230, text: 'ОКСИД МЕТАЛЛА', sub: 'ионы заселяются', from: T.n3 + bf(8), to: T.n3 + bf(13) },
  { at: () => W(R3, [0, 2.4, 0]), dx: 90, dy: -70, text: 'ТОК К ЧИПУ', sub: 'электроны по проводу', from: T.n3 + bf(11), to: T.n3 + bf(15), color: PAL.amber },
  { at: () => W(R4, [0, 0, 0.3]), dx: 170, dy: -170, text: 'МАССА', sub: 'дрожит туда-сюда', from: T.n4 + bf(4), to: T.n4 + bf(8) },
  { at: () => W(R4, [0, 1.28, 0.0]), dx: -190, dy: -90, text: 'ОБКЛАДКИ', sub: 'считают сдвиг', from: T.n4 + bf(11), to: T.n4 + bf(15), color: PAL.mint },
  { at: () => W(R5, [0, -0.45, 0.4]), dx: -150, dy: 190, text: 'КАТУШКА', sub: 'ток → поле', from: T.n5 + bf(4), to: T.n5 + bf(8) },
  { at: () => W(R5, [0, 0.15, 0.1]), dx: 130, dy: -150, text: 'МАГНИТ + ПРУЖИНЫ', sub: 'качается в резонансе', from: T.n5 + bf(8), to: T.n5 + bf(15), color: PAL.amber },
];
const HITS = [
  { at: 0, s: 'medium' as const }, { at: T.touch, s: 'medium' as const }, { at: T.flash, s: 'big' as const },
  { at: T.n1, s: 'medium' as const }, { at: TOUCH1, s: 'big' as const },
  { at: T.n2, s: 'medium' as const }, { at: T.n2 + bf(8), s: 'big' as const },
  { at: T.n3, s: 'medium' as const }, { at: T.n3 + bf(8), s: 'small' as const },
  { at: T.n4, s: 'medium' as const }, { at: T.n4 + bf(8), s: 'big' as const },
  { at: T.n5, s: 'medium' as const }, { at: T.n5 + 192, s: 'big' as const },
  { at: T.all, s: 'medium' as const }, { at: T.outro, s: 'big' as const }, { at: T.final, s: 'big' as const },
];

export const FINAL = { big: '19', line: 'МЛРД ТРАНЗИСТОРОВ', sub: 'В ЧИПЕ A17 PRO · 19 000 000 000', from: T.final };

// ─── полный ролик ───
export const PhoneVideo: React.FC = () => {
  const f = useCurrentFrame();
  const tauOf = useMemo(() => makeTau(SLOW, T.end + 10), []);
  const tau = tauOf(f);
  const slow = slowAt(SLOW, f);
  const pose: CamPose = breathe(poseAt(f), f, f < T.flash || f >= T.outro ? 0.002 : 0.03);
  const inWorld = f < T.flash + 2 || f >= T.outro - 2;
  const inMech = f >= T.flash - 2 && f < T.outro + 2;
  const [sx, sy] = shake(f, HITS);
  const outroTap = T.outro + bf(2.5);
  const reachIn = f < T.touch + 4 ? (1 - ramp(f, T.approach, T.touch)) : ramp(f, T.touch + 4, T.touch + 22);
  const reachOut = f < T.outro + 40 ? 1 : 1 - Math.min(ramp(f, T.outro + 40, outroTap), 1) + Math.max(0, ramp(f, outroTap + 8, outroTap + 40));
  const reach = f < T.flash ? reachIn : reachOut;
  const tapAt = f < T.flash ? T.touch : outroTap;
  const vib = f >= T.final + 16 && f < T.end - 16 ? 1 : 0;
  const rd = readout(f, slow);
  const tipProj = project(pose, W(WORLD_ROT, tapLocal()));
  const flash = Math.max(win(f, T.flash - 2, T.flash + 6, 2), win(f, T.outro - 4, T.outro + 6, 2));
  const mechHud = f >= T.flash && f < T.outro;
  const fp = project(pose, W(R1, [FINGER_X, FINGER_Y, 0.3]));
  return (
    <AbsoluteFill style={{ background: PAL.bg0, transform: `translate(${sx}px, ${sy}px)` }}>
      <Fonts />
      <Canvas3D width={1080} height={1920}>
        <Studio pose={pose} bg={['#1b2150', '#0b0e2c']} />
        <Lights />
        <Dust t={f / 30} count={inWorld ? 18 : 50} spread={inWorld ? 0.5 : 7} />
        {inWorld ? <PhoneWorld f={f} tapAt={tapAt} reach={Math.max(0, Math.min(1.2, reach))} vib={vib} /> : null}
        {inMech ? <Mech f={f} tau={tau} /> : null}
        <Post focus={[0, 0, 0]} bokeh={2} />
      </Canvas3D>
      <Frame opacity={0.9} />
      {mechHud ? <TopStrip slow={slow} label={rd.label} base={rd.label === 'ОПРОС КАСАНИЙ' || rd.label === 'КАЧАНИЙ (ТИПИЧНО)' ? rd.value * slow : rd.value * slow} unit={rd.unit} digits={rd.digits} /> : null}
      {mechHud ? <div style={{ opacity: 1 - ramp(f, T.outro - 20, T.outro - 4) }}><SlowScale slow={slow} frame={f} max={1024} /></div> : null}
      <HookTitle lines={['ЧТО ПРОИСХОДИТ', 'ВНУТРИ ТЕЛЕФОНА,', 'КОГДА ТЫ КАСАЕШЬСЯ', 'ЭКРАНА?']} accentLine={3} sub="5 УЗЛОВ · 60 СЕКУНД" appear={win(f, T.title, T.touch + bf(1), 8)} subAppear={ramp(f, T.sub, T.sub + 8)} y={390} />
      {QUESTIONS.map((q, i) => <Question key={i} n={q.n} text={q.text} sub={q.sub} appear={win(f, q.from, q.to, 10)} subAppear={ramp(f, q.subAt, q.subAt + 12)} />)}
      {CALLOUTS.map((c, i) => { const s = project(pose, c.at(f)); return <Callout key={i} x={s.x} y={s.y} dx={c.dx} dy={c.dy} text={c.text} sub={c.sub} appear={win(f, c.from, c.to, 8)} color={c.color} />; })}
      <Callout x={tipProj.x} y={tipProj.y} dx={-170} dy={170} text="КАСАНИЕ" sub="палец у экрана" appear={win(f, T.touch + 4, T.dive, 6)} color={PAL.amber} />
      <ImpactRing f={f} at={T.touch} x={tipProj.x} y={tipProj.y} color={PAL.amber} />
      <ImpactRing f={f} at={TOUCH1} x={fp.x} y={fp.y} color={PAL.amber} rMax={170} />
      <ImpactRing f={f} at={outroTap} x={tipProj.x} y={tipProj.y} color={PAL.amber} />
      <Punch text="ЕСТЬ КООРДИНАТА!" k={(f - TOUCH1) / 26} x={540} y={900} size={70} />
      <Punch text="ТОЛЧОК!" k={(f - (T.n5 + 192)) / 26} x={540} y={900} size={110} />
      <FinalFact big={FINAL.big} line={FINAL.line} sub={FINAL.sub} appear={ramp(f, FINAL.from, FINAL.from + 22)} y={1000} />
      <AbsoluteFill style={{ background: '#ffffff', opacity: flash * 0.85 }} />
    </AbsoluteFill>
  );
};
void punch; void Hand; void PW; void PH; void glowLvl; void GRID;

// ─── конфиг для events.json (scripts/events_cfg.mjs) ───
export const CONFIG: Config & { events: { f: number; type: string; [k: string]: any }[]; beat_grid: any; worldIntroEnd: number; worldOutroFrom: number } = {
  duration: T.end,
  slow: SLOW,
  cam: [],
  focus: [[0, [0, 0, 0]]],
  counter: { label: 'ОПРОС КАСАНИЙ', base: F_TOUCH, unit: '/с' },
  scaleMax: 1024,
  questions: QUESTIONS,
  callouts: CALLOUTS.map((c) => ({ ...c, at: () => [0, 0, 0] as V3 })),
  punches: [{ text: 'ЕСТЬ КООРДИНАТА!', at: TOUCH1, x: 540, y: 900 }, { text: 'ТОЛЧОК!', at: T.n5 + 192, x: 540, y: 900 }],
  final: { big: FINAL.big, line: FINAL.line, sub: FINAL.sub, from: FINAL.from },
  music: 'music_bed.mp3',
  sfx: [],
  beat_grid: { bpm: 112.5, offset: 0, frames_per_beat: 16 },
  worldIntroEnd: T.flash,
  worldOutroFrom: T.outro,
  events: [
    { f: T.title, type: 'title_in', text: 'ЧТО ПРОИСХОДИТ ВНУТРИ ТЕЛЕФОНА' },
    { f: T.approach, type: 'lever_grab', what: 'палец тянется к экрану' },
    { f: T.touch, type: 'lever_click', what: 'касание экрана' },
    { f: T.dive, type: 'dive', dur: 1.0 },
    { f: T.flash, type: 'flash' },
    { f: TOUCH1, type: 'contact', what: 'палец у сетки: заряд уходит в палец' },
    { f: T.n2 + bf(3), type: 'case_open_start', what: 'крышка чипа снята' },
    { f: T.n2 + bf(8), type: 'explode_start', what: 'вылетает кусок кристалла: решётка транзисторов' },
    { f: T.n3 + bf(2), type: 'energy_flow_start', end_t: +((T.n4 - 8) / 30).toFixed(3), what: 'электроны по проводу' },
    { f: T.n4 + bf(5), type: 'explode_start', what: 'телефон поворачивают, масса дрожит' },
    { f: T.n5 + 192, type: 'dog_engage', what: 'вибромотор раскачан — толчок' },
    { f: T.all, type: 'assemble_start' },
    { f: T.outro, type: 'flash' },
    { f: T.outro + bf(2.5), type: 'lever_click', what: 'палец касается экрана' },
    { f: T.final + 16, type: 'engine_rev', what: 'телефон тихо вибрирует' },
  ],
};
