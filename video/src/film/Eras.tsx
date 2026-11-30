import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Stage, Flame} from '../engine/Stage';
import {focusAt} from '../engine/util';
import {TentScene, TENT_LIGHTS, SteppeScene, HallScene, StreetScene} from '../engine/scenes';
import {NileScene, TombScene, TempleScene, VillageScene, GranaryScene, ForumScene, SalonScene} from '../engine/scenes2';
import {Puppet, Emotion, Pose} from '../engine/Puppet';
import {CAST} from '../engine/cast';
import {Shield, Spear, Scroll, Bow} from '../engine/props';
import {Mallet, Chisel, GrainSack, Bowl, Bread, Jar, Wheat, Fish, Papyrus, Ostracon, ScribePalette, OilLamp, Basket, StoneBlock, Seat, heldRot} from '../engine/props2';

/* Ревизия эпох: по одной характерной сцене с двумя куклами на каждые 45 кадров (1,5 с).
   Первые пять сцен — Древний Египет. Лист: node tools/stills.mjs Eras 20,65,110,155,200,245,290,335,380,425 out/eras 0.5
   Это же — шпаргалка «какая сцена и какие типажи годятся для эпохи». */

export const ERA_LIST = ['Египет: гробница', 'Египет: посёлок мастеров', 'Египет: храм', 'Египет: амбары', 'Египет: берег Нила', 'Средневековье: зал', 'Античность: форум', 'Восток: улица', 'Степь', 'XVIII–XIX век: салон'];
const SEG = 45;
export const ERAS_FRAMES = SEG * ERA_LIST.length;

const P: React.FC<{id: string; who: string; f: number; x: number; e?: Emotion; lx?: number; s?: number; y?: number; pose?: Pose; held?: any; dim?: number; sit?: boolean}> = ({id, who, f, x, e = 'neutral', lx = -1, s = 1.0, y = 1700, pose, held, dim, sit}) => (
  <Puppet id={id} frame={f} look={CAST[who]} emotion={e} x={x} y={y} scale={s} lx={lx} seed={x} pose={pose} held={held} dim={dim} sit={sit} />
);

export const Eras: React.FC = () => {
  const f0 = useCurrentFrame();
  const n = Math.floor(f0 / SEG);
  const f = (f0 % SEG) + 12;
  const cam = {from: focusAt(540, 1230, 1.0), to: focusAt(540, 1230, 1.06)};
  const hit = Math.max(0, Math.sin(f * 0.5)) * 24;
  switch (n) {
    case 0: // гробница: каменотёс с киянкой и долотом, писец с палеткой
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 170, y: 1060, r: 950, k: 0.55, color: '#FFAA4A'}]} grade="candle">
          <TombScene frame={f}>
            <StoneBlock x={130} y={1730} w={220} h={170} />
            <P id="a" who="egyptWorker" f={f} x={330} e="stern" pose={{L: [22, 96], R: [40 + hit, 120], handL: 'fist', handR: 'fist', lookY: 0.6, head: 5}} held={{L: <Chisel rot={heldRot(-1, 22, 96) + 150} y={10} s={0.9} />, R: <Mallet rot={heldRot(1, 40 + hit, 120) - 20} y={10} s={0.9} />}} />
            <Seat x={760} y={1700 - 228 * 0.98} kind="stool" s={0.98} />
            <P id="b" who="scribe" f={f} x={760} e="sly" s={0.98} sit pose={{L: [26, 104], R: [30, 110], handL: 'fist', handR: 'fist', turn: -0.6, lookX: -0.7}} held={{L: <ScribePalette rot={heldRot(-1, 26, 104)} s={0.7} y={-10} />, R: <g transform={`rotate(${heldRot(1, 30, 110) + 20})`}><rect x={-4} y={-90} width={8} height={120} rx={4} fill="#C8A040" /></g>}} />
          </TombScene>
        </Stage>
      );
    case 1: // посёлок мастеров: хозяйка с миской и мастер с пустым мешком
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 300, y: 700, r: 1100, k: 0.28, color: '#FFE2A0'}]} grade="day" bg="#5E93A8">
          <VillageScene frame={f} time="day" sun={[300, 420]}>
            <P id="a" who="egyptWoman" f={f} x={330} e="angry" pose={{L: [24, 100], R: [60, 130], handR: 'point', turn: 0.6, lookX: 0.8}} held={{L: <Bowl rot={heldRot(-1, 24, 100)} s={0.62} y={24} shadow={false} />}} />
            <P id="b" who="egyptWorker" f={f} x={760} e="sad" pose={{L: [10, 14], R: [26, 96], turn: -0.5, lookY: 0.7, head: 7}} held={{R: <GrainSack rot={heldRot(1, 26, 96)} s={0.55} y={150} full={0.05} shadow={false} />}} />
            <Jar x={560} y={1720} s={0.9} /><Bread x={150} y={1730} s={0.7} n={2} /><Fish x={930} y={1760} s={0.5} rot={-14} />
          </VillageScene>
        </Stage>
      );
    case 2: // храм: фараон и страж со щитом
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 540, y: 900, r: 1000, k: 0.35, color: '#FFB45A'}]} grade="dusk" bg="#3A2A4E">
          <TempleScene frame={f} time="dusk">
            <P id="a" who="pharaoh" f={f} x={380} e="stern" s={1.04} pose={{L: [12, 16], R: [30, 112], handR: 'point', turn: 0.3}} />
            <P id="b" who="egyptGuard" f={f} x={760} e="neutral" pose={{L: [24, 92], R: [16, 30], handL: 'fist', handR: 'fist', turn: -0.4}} held={{L: <Shield rot={heldRot(-1, 24, 92)} s={0.62} y={10} />, R: <Spear rot={heldRot(1, 16, 30)} y={150} len={720} />}} />
          </TempleScene>
        </Stage>
      );
    case 3: // амбары: начальник работ и писец считают зерно
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 300, y: 700, r: 1100, k: 0.28, color: '#FFE2A0'}]} grade="day" bg="#5E93A8">
          <GranaryScene frame={f} time="day" sun={[280, 400]}>
            <P id="a" who="egyptForeman" f={f} x={320} e="smug" pose={{L: [12, 16], R: [44, 120], handR: 'palm', turn: 0.5, lookX: 0.6}} />
            <P id="b" who="scribe" f={f} x={770} e="puzzled" s={0.98} pose={{L: [24, 100], R: [10, 14], turn: -0.5, lookY: 0.6}} held={{L: <Ostracon rot={heldRot(-1, 24, 100)} s={0.5} y={20} />}} />
            <GrainSack x={560} y={1740} s={0.8} /><Basket x={120} y={1740} s={0.8} fill="#E2B85A" /><Wheat x={940} y={1640} s={0.8} n={5} frame={f} />
          </GranaryScene>
        </Stage>
      );
    case 4: // берег Нила на закате
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 760, y: 1000, r: 900, k: 0.4, color: '#FFB45A'}]} grade="dusk" bg="#3A2A4E">
          <NileScene frame={f} time="dusk" pyramids>
            <P id="a" who="priestess" f={f} x={340} e="sly" lx={1} pose={{L: [12, 16], R: [26, 100], handR: 'fist'}} held={{R: <g transform={`rotate(${heldRot(1, 26, 100)})`}><OilLamp s={0.5} y={-6} /><Flame x={36} y={-26} s={0.7} frame={f} /></g>}} dim={0.1} />
            <P id="b" who="vizier" f={f} x={760} e="stern" lx={1} pose={{L: [24, 104], R: [12, 16], turn: -0.5}} held={{L: <Papyrus rot={heldRot(-1, 24, 104)} w={220} h={150} lines={3} s={0.9} y={20} />}} dim={0.1} />
          </NileScene>
        </Stage>
      );
    case 5: // Средневековье: зал
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 200, y: 950, r: 900, k: 0.5}]} grade="candle">
          <HallScene frame={f}><P id="a" who="king" f={f} x={340} e="stern" pose={{R: [30, 112], handR: 'point', turn: 0.4}} /><P id="b" who="monk" f={f} x={770} e="fear" pose={{L: [25, 150], R: [25, 150], turn: -0.4}} /></HallScene>
        </Stage>
      );
    case 6: // Античность: форум
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 300, y: 700, r: 1100, k: 0.28, color: '#FFE2A0'}]} grade="day" bg="#5E93A8">
          <ForumScene frame={f} time="day" sun={[280, 420]}><P id="a" who="romanSenator" f={f} x={340} e="smug" pose={{R: [44, 120], handR: 'palm', turn: 0.4}} /><P id="b" who="greekPhilosopher" f={f} x={770} e="puzzled" pose={{L: [25, 150], turn: -0.4}} /></ForumScene>
        </Stage>
      );
    case 7: // Восток: улица-базар
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 300, y: 900, r: 900, k: 0.32}]} grade="dusk">
          <StreetScene frame={f} style="east" time="dusk"><P id="a" who="silkMerchant" f={f} x={340} e="sly" pose={{R: [44, 120], handR: 'palm', turn: 0.4}} /><P id="b" who="sultan" f={f} x={770} e="stern" pose={{turn: -0.4}} /></StreetScene>
        </Stage>
      );
    case 8: // Великая степь
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 760, y: 1060, r: 900, k: 0.4, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
          <SteppeScene frame={f} time="dusk"><P id="a" who="khan" f={f} x={340} y={1740} e="stern" lx={1} dim={0.1} pose={{R: [30, 112], handR: 'point', turn: 0.4}} /><P id="b" who="nomad" f={f} x={770} y={1740} e="sly" lx={1} dim={0.1} pose={{L: [26, 104], handL: 'fist', turn: -0.4}} held={{L: <Bow rot={heldRot(-1, 26, 104)} s={1.05} y={10} flip />}} /></SteppeScene>
        </Stage>
      );
    default: // XVIII–XIX век: салон
      return (
        <Stage frame={f} dur={SEG + 12} cam={cam} lights={[{x: 200, y: 1000, r: 900, k: 0.5}]} grade="candle">
          <SalonScene frame={f}><P id="a" who="gentleman" f={f} x={380} e="surprised" pose={{R: [44, 120], handR: 'palm', turn: 0.4}} /><Seat x={760} y={1700 - 228} kind="cushion" w={300} /><P id="b" who="lady" f={f} x={760} e="sly" sit pose={{turn: -0.4}} /></SalonScene>
        </Stage>
      );
  }
};
