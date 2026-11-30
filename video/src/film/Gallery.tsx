import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Stage} from '../engine/Stage';
import {TentScene, TENT_LIGHTS, SteppeScene, CampScene, HallScene, StreetScene, DungeonScene, ShipScene, WorkshopScene, ParchmentScene} from '../engine/scenes';
import {Puppet, Emotion} from '../engine/Puppet';
import {CAST} from '../engine/cast';
import {Frog, Mouse, Bird, Hare, Donkey, Arrow, Shield, Well, Tray} from '../engine/props';

/* Галерея движка: каждая секунда (30 кадров) — новая сцена с типажами эпохи.
   Снять листом: node tools/stills.mjs Gallery 15,45,75,105,135,165,195,225,255 out/gallery 0.5
   Нужна, чтобы быстро посмотреть все сцены, костюмы и эмоции перед постановкой своего ролика. */

const EMO: Emotion[] = ['neutral', 'stern', 'smug', 'sly', 'puzzled', 'fear', 'surprised', 'angry', 'sad', 'laugh'];
const P: React.FC<{id: string; who: string; f: number; x: number; e?: Emotion; lx?: number; s?: number; y?: number; pose?: any}> = ({id, who, f, x, e = 'neutral', lx = -1, s = 0.86, y = 1680, pose}) => (
  <Puppet id={id} frame={f} look={CAST[who]} emotion={e} x={x} y={y} scale={s} lx={lx} seed={x} pose={pose} />
);

export const GALLERY_FRAMES = 300;
export const Gallery: React.FC = () => {
  const f0 = useCurrentFrame();
  const n = Math.floor(f0 / 30);
  const f = (f0 % 30) + 20;
  const cam = {from: {z: 1.05}, to: {z: 1.1}};
  switch (n) {
    case 0: // Средневековье: зал
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 200, y: 950, r: 900, k: 0.5}]} grade="candle"><HallScene frame={f}><P id="a" who="king" f={f} x={300} e="stern" /><P id="b" who="queen" f={f} x={560} e="sly" /><P id="c" who="monk" f={f} x={820} e="fear" pose={{L: [25, 150], R: [25, 150]}} /></HallScene></Stage>;
    case 1: // Средневековье: улица
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 300, y: 900, r: 900, k: 0.3}]} grade="dusk"><StreetScene frame={f}><P id="a" who="peasant" f={f} x={260} e="puzzled" /><P id="b" who="merchant" f={f} x={540} e="smug" pose={{R: [30, 112], handR: 'point'}} /><P id="c" who="peasantWoman" f={f} x={820} e="laugh" /></StreetScene></Stage>;
    case 2: // темница
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 170, y: 800, r: 800, k: 0.5, color: '#FF9A3C'}]} grade="candle"><DungeonScene frame={f}><P id="a" who="knight" f={f} x={330} e="angry" lx={1} /><P id="b" who="rusPrince" f={f} x={740} e="sad" lx={1} /></DungeonScene></Stage>;
    case 3: // античность: степь днём
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 300, y: 600, r: 1000, k: 0.25, color: '#FFE2A0'}]} grade="day" bg="#6E97A8"><SteppeScene frame={f} time="day" sun={[250, 520]} road><P id="a" who="romanSenator" f={f} x={260} e="smug" /><P id="b" who="legionary" f={f} x={540} e="stern" /><P id="c" who="greekPhilosopher" f={f} x={820} e="surprised" /></SteppeScene></Stage>;
    case 4: // Египет: мастерская
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 860, y: 1300, r: 900, k: 0.55, color: '#FF8A2E'}]} grade="candle"><WorkshopScene frame={f}><P id="a" who="pharaoh" f={f} x={300} e="stern" lx={1} /><P id="b" who="scribe" f={f} x={540} e="puzzled" lx={1} /><P id="c" who="egyptWorker" f={f} x={780} e="sad" lx={1} /></WorkshopScene></Stage>;
    case 5: // Восток: шатёр
      return <Stage frame={f} dur={50} cam={cam} lights={TENT_LIGHTS(-1)} grade="tent"><TentScene frame={f}><P id="a" who="sultan" f={f} x={300} e="smug" /><P id="b" who="silkMerchant" f={f} x={560} e="sly" /><P id="c" who="khan" f={f} x={820} e="angry" /></TentScene></Stage>;
    case 6: // корабль, XVIII век
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 300, y: 900, r: 900, k: 0.3}]} grade="dusk"><ShipScene frame={f}><P id="a" who="gentleman" f={f} x={280} e="surprised" /><P id="b" who="sailor" f={f} x={540} e="laugh" /><P id="c" who="lady" f={f} x={800} e="sly" /></ShipScene></Stage>;
    case 7: // казаки и XIX век: ночной лагерь
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 540, y: 1650, r: 800, k: 0.5, color: '#FF8A2E'}]} grade="night" bg="#05070F"><CampScene frame={f}><P id="a" who="cossack" f={f} x={280} e="laugh" lx={1} /><P id="b" who="victorian" f={f} x={540} e="stern" lx={1} /><P id="c" who="doctor18" f={f} x={800} e="puzzled" lx={-1} /></CampScene></Stage>;
    case 8: // предметы на пергаменте
      return <Stage frame={f} dur={50} cam={cam} lights={[{x: 260, y: 420, r: 900, k: 0.35}]} grade="parchment"><ParchmentScene frame={f}><Frog x={260} y={420} frame={f} /><Mouse x={600} y={420} frame={f} /><Bird x={860} y={640} s={0.8} frame={f} /><Hare x={300} y={760} frame={f} /><Donkey x={640} y={1150} s={0.9} frame={f} bray={1} /><Arrow x={300} y={1000} len={300} /><Shield x={880} y={1320} s={0.6} /><Well x={260} y={1300} s={0.6} fill={0.5} /></ParchmentScene></Stage>;
    default: // эмоции крупно
      return <Stage frame={f} dur={50} cam={{from: {z: 1}, to: {z: 1}}} lights={TENT_LIGHTS(-1)} grade="tent" blurIn={false}><TentScene frame={f} fg={false}>{EMO.map((e, i) => <Puppet key={e} id={'e' + i} frame={f} look={CAST[['persianNoble', 'nomad', 'janissary', 'priestess', 'scythianYoung'][i % 5]]} emotion={e} x={150 + (i % 5) * 195} y={i < 5 ? 1000 : 1700} scale={0.62} lx={-1} seed={i} />)}</TentScene></Stage>;
  }
};
