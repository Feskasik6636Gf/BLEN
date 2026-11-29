import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { camAt } from '../lib/camera';
import { MAT, PAL, glowMat } from '../lib/materials';
import { Canvas3D, Studio, Lights, Post } from '../lib/studio';
import * as P from '../lib/parts';
import { Fonts, SlowScale, TopStrip, Question, Callout, Punch, FinalFact } from '../lib/hud';
import { helixCurve } from '../lib/geom';
import * as Wd from '../parts/world';
import * as A from '../parts/auto';

// Галерея библиотеки: кадр N = плитка N. Рендер: node scripts/stills.mjs Gallery out 0 1 2 ...
// Нужна, чтобы проверить новую деталь: добавь плитку и посмотри кадр.
type Tile = { name: string; el: (t: number) => React.ReactNode; hud?: (t: number) => React.ReactNode };
const flowCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-1, -0.5, 0), new THREE.Vector3(-0.3, 0.4, 0.2), new THREE.Vector3(0.4, -0.3, 0), new THREE.Vector3(1, 0.5, 0)]);
const tubeCurve = helixCurve(0.0001, 2.2, 0.001);

export const TILES: Tile[] = [
  { name: 'Gear (шестерня, спицы)', el: (t) => <P.Gear opts={{ teeth: 40, r: 0.9, spokes: 5 }} depth={0.12} spin={t} /> },
  { name: 'Gear + pinion (трибка)', el: (t) => <P.Gear opts={{ teeth: 48, r: 0.8, spokes: 4 }} depth={0.1} spin={t} pinion={{ teeth: 10, r: 0.2, h: 0.3 }} rotation={[0.6, 0.4, 0]} arbor={1} /> },
  { name: 'Ratchet (храповик)', el: (t) => <P.Gear opts={{ teeth: 24, r: 0.8, profile: 'ratchet', toothH: 0.15 }} depth={0.15} spin={t} mat={MAT.steel()} /> },
  { name: 'EscapeWheel (анкерное колесо)', el: (t) => <P.EscapeWheel r={0.85} spin={t} /> },
  { name: 'PalletFork (анкерная вилка)', el: (t) => <P.PalletFork span={0.6} tail={1.0} hornY={0.35} angle={Math.sin(t * 3) * 0.15} position={[0, 0.3, 0]} /> },
  { name: 'BalanceWheel (баланс)', el: (t) => <P.BalanceWheel r={0.85} angle={Math.sin(t * 2) * 2} /> },
  { name: 'FlatSpiral (волосок/пружина)', el: (t) => <P.FlatSpiral r0={0.08} r1={0.85} turns={12} thick={0.01} breathe={Math.sin(t * 3)} /> },
  { name: 'Barrel open (барабан+пружина)', el: () => <P.Barrel r={0.85} open={0.6} glow={0.5} rotation={[0.3, 0, 0]} /> },
  { name: 'Shaft + Screw + Jewel', el: () => (<><P.Shaft r={0.06} length={2} rotation={[0, 0.8, 0]} /><P.Screw r={0.25} position={[-0.6, 0.5, 0.2]} /><P.Jewel r={0.2} position={[0.6, -0.5, 0.2]} /></>) },
  { name: 'Plate cut (платина с вырезом)', el: () => <P.Plate r={1} cut={0.25} holes={[[0.3, -0.3, 0.12]]} mat={MAT.plate()} rotation={[0.4, 0, 0]} /> },
  { name: 'CoilSpring (пружина сжатия)', el: (t) => <P.CoilSpring r={0.4} length={1.8} turns={9} wire={0.05} compress={(Math.sin(t * 3) + 1) / 2} rotation={[0, Math.PI / 2, 0]} /> },
  { name: 'Piston (поршень)', el: () => <P.Piston r={0.6} h={1.1} rotation={[0.3, 0, 0]} /> },
  { name: 'CaseCut (корпус в разрезе)', el: () => (<><P.CaseCut r={0.9} h={1.8} cut={0.25} rotation={[0.3, 0.6, 0]} /><P.Piston r={0.8} h={0.8} position={[0, 0.2, 0]} rotation={[0.3, 0.6, 0]} /></>) },
  { name: 'Rotor (треугольник Рело)', el: (t) => <P.Rotor r={0.9} spin={t} /> },
  { name: 'Blades (крыльчатка/турбина)', el: (t) => <P.Blades n={14} r={0.95} spin={t} rotation={[0.5, 0.3, 0]} /> },
  { name: 'Magnet N/S', el: () => <P.Magnet len={1.6} w={0.45} rotation={[0.4, 0.5, 0]} /> },
  { name: 'Coil (катушка)', el: () => <P.Coil r={0.35} length={1.4} turns={26} rotation={[0.3, 1.2, 0]} /> },
  { name: 'Cam (кулачок)', el: (t) => <P.Cam r={0.5} lift={0.35} spin={t} /> },
  { name: 'Lever (рычаг)', el: (t) => <P.Lever len={1.6} w={0.15} angle={Math.sin(t * 2) * 0.4} position={[-0.8, 0, 0]} /> },
  { name: 'LiquidTube (трубка с жидкостью)', el: (t) => <P.LiquidTube r={0.35} h={1.8} level={0.6} color={PAL.cyan} /> },
  { name: 'GlassDisk (стекло)', el: () => (<><P.GlassDisk r={0.9} t={0.1} rotation={[0.5, 0.4, 0]} /><P.Gear opts={{ teeth: 30, r: 0.5 }} position={[0, 0, -0.5]} /></>) },
  { name: 'Cell (клетка)', el: (t) => <P.Cell r={0.8} wobble={t * 3} /> },
  { name: 'Bacterium (бактерии)', el: () => (<>{[0, 1, 2, 3, 4].map((i) => <P.Bacterium key={i} position={[Math.cos(i * 1.3) * 0.6, Math.sin(i * 1.7) * 0.6, 0]} rotation={[0, 0, i]} />)}</>) },
  { name: 'Lattice (кристалл)', el: () => <P.Lattice n={4} step={0.4} dissolve={0.15} rotation={[0.5, 0.6, 0]} /> },
  { name: 'ParticleFlow (поток)', el: (t) => <P.ParticleFlow curve={flowCurve} count={50} t={t} size={0.04} /> },
  // ── мир (вступление) ──
  { name: 'Мир: Hand grip', el: () => <group scale={9} rotation={[0.6, 0.6, 0]}><Wd.Hand pose="grip" curl={0.8} /></group> },
  { name: 'Мир: Hand open/point', el: () => (<group scale={8}><Wd.Hand pose="open" position={[-0.07, 0, 0]} rotation={[0.9, 0, 0]} /><Wd.Hand pose="point" curl={1} position={[0.08, 0, 0]} rotation={[0.9, 0, 0]} /></group>) },
  { name: 'Мир: Car', el: () => <group scale={0.42} rotation={[0.25, -0.7, 0]}><Wd.Car /></group> },
  { name: 'Мир: NightRoad + Car', el: () => <group scale={0.2} rotation={[0.35, -0.5, 0]} position={[0, -0.6, 0]}><Wd.NightRoad travel={3} length={30} /><Wd.Car /></group> },
  { name: 'Мир: CarInterior', el: () => <group scale={1.9} rotation={[0.4, -1.9, 0]} position={[0.2, -1.4, 0]}><Wd.CarInterior rpm={4200} lever={[1, -1]} /></group> },
  { name: 'Мир: Wall + Workbench', el: () => <group scale={0.55} position={[0, -0.9, 0]} rotation={[0.2, -0.4, 0]}><Wd.Wall position={[0, 1.6, -0.6]} /><Wd.Workbench /></group> },
  { name: 'Мир: Table', el: () => <group scale={1.3} position={[0, -0.6, 0]} rotation={[0.3, 0, 0]}><Wd.Table /></group> },
  { name: 'Мир: PistolTool + Hand', el: () => <group scale={6} rotation={[0.3, -0.5, 0]}><Wd.PistolTool chuckSpin={1} /><Wd.Hand pose="grip" curl={1} position={[-0.05, 0.0, -0.06]} rotation={[0, 0, 0]} scale={1} /></group> },
  // ── авто ──
  { name: 'Авто: CarGear', el: (t) => <group rotation={[0.6, 0.3, 0]} scale={1.8}><A.CarGear z={30} mat={MAT.brass()} spin={t} dog={1} /></group> },
  { name: 'Авто: Synchro', el: (t) => <group rotation={[0.6, 0.3, 0]} scale={2.2}><A.Synchro spin={t} s={0.3} ex={0.6} ringGlow={0.3} /></group> },
  { name: 'Авто: Bearing + Shaft', el: (t) => <group rotation={[0.6, 0.3, 0]} scale={1.6}><A.Bearing position={[0, 0, 0.3]} spin={t} /><A.Shaft x={0} z0={-1} z1={1} spin={t} splines={[-0.6, -0.1]} /></group> },
  { name: 'Операция: взрыв-схема', el: () => (<>{[0, 1, 2].map((i) => (<React.Fragment key={i}><P.Gear opts={{ teeth: 30 + i * 8, r: 0.5 + i * 0.12, spokes: 4 }} position={[0, 0.9 - i * 0.9, i * 0.4]} rotation={[0.5, 0, 0]} /><P.ExplodeAxis from={[0, 0, -0.6]} to={[0, 0.9 - i * 0.9, i * 0.4]} /></React.Fragment>))}</>) },
  { name: 'Операция: зацепление ×3', el: (t) => (<><P.Gear opts={{ teeth: 45, r: 0.75 }} position={[-0.45, 0, 0]} spin={t} /><P.Gear opts={{ teeth: 15, r: 0.25 }} position={[0.55, 0, 0]} spin={-t * 3 + 0.1} mat={MAT.steel()} /></>) },
  { name: 'Операция: подсветка фазы', el: () => (<><P.Gear opts={{ teeth: 30, r: 0.8 }} mat={glowMat(PAL.amber, 0.35)} position={[-0.3, 0.3, 0]} /><P.Gear opts={{ teeth: 20, r: 0.5 }} mat={glowMat(PAL.cyan, 0.35)} position={[0.6, -0.5, 0]} /></>) },
  { name: 'HUD: полоса + шкала', el: () => <P.Gear opts={{ teeth: 40, r: 0.9, spokes: 5 }} />, hud: () => (<><TopStrip slow={16} label="ОБОРОТОВ В МИНУТУ" base={15360} unit="об" y={30} /><SlowScale slow={16} frame={0} max={1024} y={420} /></>) },
  { name: 'HUD: вопрос + выноска + удар', el: () => <P.Gear opts={{ teeth: 40, r: 0.9, spokes: 5 }} />, hud: () => (<><Question n={2} text="ЗАЧЕМ ШЕСТЕРНИ?" sub="В 16 РАЗ СИЛЬНЕЕ" appear={1} y={30} /><Callout x={300} y={330} dx={160} dy={60} text="ВЫНОСКА" sub="вторая строка" appear={1} /><Punch text="БАХ!" k={0.3} x={150} y={470} /></>) },
  { name: 'HUD: финальная цифра', el: () => null, hud: () => <FinalFact big="256" line="ОБОРОТОВ В СЕКУНДУ" sub="ФИНАЛЬНЫЙ ФАКТ" appear={1} y={120} /> },
];

export const Gallery: React.FC = () => {
  const f = useCurrentFrame();
  const tile = TILES[Math.min(TILES.length - 1, f)];
  const t = 0.7;
  const pose = camAt([{ f: 0, pos: [0, 0.4, 4.2], tgt: [0, 0, 0], fov: 35 }], 0);
  return (
    <AbsoluteFill style={{ background: PAL.bg0 }}>
      <Fonts />
      {/* HUD-плитки рендерим «как в кадре 1080», уменьшенными: */}
      <Canvas3D width={600} height={600}>
        <Studio pose={pose} />
        <Lights />
        {tile.el(t)}
        <Post focus={[0, 0, 0]} bokeh={0.5} />
      </Canvas3D>
      {tile.hud ? <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transform: 'scale(0.5556)', transformOrigin: '0 0' }}>{tile.hud(t)}</div> : null}
      <div style={{ position: 'absolute', left: 14, bottom: 12, fontFamily: 'IMMono', fontSize: 20, color: PAL.mint, background: 'rgba(0,0,0,0.6)', padding: '4px 10px', borderRadius: 6 }}>
        {f + 1}. {tile.name}
      </div>
    </AbsoluteFill>
  );
};
