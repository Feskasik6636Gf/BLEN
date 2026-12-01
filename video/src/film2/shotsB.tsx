import React from 'react';
import {Seat, Papyrus, Bowl, GrainSack, Basket, StoneBlock, Jar, heldRot} from '../engine/props2';
import {Scroll, Shield, Spear, ArmyRow, Rider, Bird} from '../engine/props';
import {Treasure, Dagger, Sword, Statue, Coin, Dice, Note, GoldCrown, Card, Flash, Embers, Dust, Torch, Cup, Table, Blaze, Smoke} from './art';
import {ListScroll} from './art2';
import {ShotDef, P, CW, CM, CC, CO, CBack, POINT, PALMS, ARMSUP, VICT, CHIN, FISTS} from './kit';
import {Crowd, Mounted, Charge, Ghost, FireLine, ph} from './helpers';

const cd = (top: string, bottom?: string, pos: 'top' | 'mid' | 'low' = 'top', o: {size?: number; dx?: number} = {}) => ({f, d}: {f: number; d: number}) => (
  <Card f={f} top={top} bottom={bottom} pos={pos} out={d - 6} size={o.size} dx={o.dx} />
);
const FIRE = {rim: '#FF9A3C', rimK: 0.7, rimW: 5, formK: 0.6};

export const SHOTS_B: ShotDef[] = [
  /* ============================ ИСПАНИЯ: СТАТУЯ АЛЕКСАНДРА ============================ */
  {at: 'now fast forward', sc: 'forum', o: {time: 'day'}, cam: CM(540, 1.0, 1.35, 20), sfx: [['forward', 'rise', 0.4]], ch: [P('c', 'caesar', 540, 'smug', {s: 1.0, lx: 1, pose: PALMS})]},
  {at: "you're 33 in spain working as a junior official", sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 40), ch: [P('c', 'caesarYoung', 540, 'neutral', {s: 0.95, lx: 1, pose: {R: [26, 104]}, held: {R: <Scroll s={0.5} rot={heldRot(1, 26, 104)} />}}), P('o', 'senator2', 1000, 'neutral', {s: 0.9, flip: true})]},
  {at: 'you walk into a temple and see a statue', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 100), ch: [P('c', 'caesarYoung', 100, 'neutral', {s: 0.92, lx: 1, to: 460, pose: {lookX: 0.6}})], post: () => <Statue x={880} y={1650} s={1.0} />},
  {at: 'of alexander the great', sc: 'forum', o: {time: 'day'}, cam: CO(880, 1150, 1.4, 20, 1.6), lights: [{x: 880, y: 900, r: 1000, k: 0.6, color: '#FFE08A'}], post: () => <Statue x={880} y={1650} s={1.2} col="#EADDBF" />},
  {at: 'and you burst into tears', sc: 'forum', o: {time: 'day'}, cam: CC(540, 0.95, 2.0), lower: 40, ch: [P('c', 'caesarYoung', 540, 'sad', {s: 0.95, lx: 1, pose: {head: 10}})], sfx: [['tears', 'pluck', 0.4]]},
  {at: 'your friends are confused', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 20), ch: [P('f1', 'senator3', 160, 'puzzled', {s: 0.9, lx: 1}), P('c', 'caesarYoung', 540, 'sad', {s: 0.95, pose: {head: 10}}), P('f2', 'senator', 940, 'puzzled', {s: 0.9, flip: true})]},
  {at: "what's wrong", sc: 'forum', o: {time: 'day'}, cam: CM(540, 0.9, 1.35, 20), ch: [P('f1', 'senator3', 540, 'puzzled', {s: 0.9, lx: 1, pose: {R: [60, 60], handR: 'open'}})]},
  {at: 'you say he was my age', sc: 'forum', o: {time: 'day'}, cam: CC(540, 0.95, 2.1), lower: 40, ch: [P('c', 'caesarYoung', 540, 'sad', {s: 0.95, lx: 1, e2: ['age', 'stern']})]},
  {at: 'and he had conquered the world', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 40), post: () => <Statue x={900} y={1650} s={1.1} col="#EADDBF" />, ch: [P('c', 'caesarYoung', 380, 'stern', {s: 0.95, lx: 1, pose: POINT('R')})]},
  {at: "and i've done nothing", sc: 'forum', o: {time: 'day'}, cam: CC(540, 0.95, 2.2), lower: 40, ch: [P('c', 'caesarYoung', 540, 'sad', {s: 0.95, lx: 1})]},
  {at: 'you leave the next day', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 140), ch: [P('c', 'caesarYoung', 100, 'stern', {s: 0.92, lx: 1, to: 1100})]},
  {at: 'you never forget it', sc: 'forum', o: {time: 'night'}, cam: CC(540, 0.95, 2.0), lower: 40, grade: 'night', ch: [P('c', 'caesarYoung', 540, 'stern', {s: 0.95, lx: 1, pose: {lookY: -0.4}, rim: '#FF9A3C', rimK: 0.7, rimW: 5})]},

  /* ============================ ДОЛГИ И ПОЛИТИКА ============================ */
  {at: 'you go home and play the long game', sc: 'forum', o: {time: 'day'}, cam: CM(540, 1.0, 1.35, 20), ch: [P('c', 'caesar', 540, 'sly', {s: 1.0, lx: 1, pose: {R: [25, 150]}})]},
  {at: 'you borrow money mountains of it', sc: 'void', o: {tone: '#3A2A14'}, cam: CO(540, 1400, 1.0, 30, 1.25), grade: 'candle', post: () => <><Treasure x={200} y={1640} s={1.5} /><Treasure x={620} y={1640} s={1.9} /><Treasure x={1000} y={1640} s={1.4} /></>},
  {at: 'you spend it on games on feasts', sc: 'palace', o: {wall: '#6A4838'}, cam: CW(540, 1.0, 40), grade: 'candle', post: () => <Table x={540} y={1650} w={900} food />,
    ch: [P('c', 'caesar', 300, 'laugh', {s: 0.9, lx: 1, hop: 6}), P('s1', 'senator3', 800, 'laugh', {s: 0.9, flip: true, hop: 8}), P('s2', 'merchant', 1080, 'laugh', {s: 0.9, flip: true, hop: 8})]},
  {at: 'on gladiators on gifts to the poor', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 60), shake: 2,
    ch: [P('g1', 'legion', 160, 'angry', {s: 0.92, lx: 1, pose: {R: [100, 40]}, held: {R: <Sword s={0.8} rot={heldRot(1, 100, 40)} />}}), P('g2', 'legion2', 460, 'angry', {s: 0.92, flip: true, pose: {L: [100, 40]}}), P('v1', 'villager', 860, 'laugh', {s: 0.85, flip: true, hop: 10, pose: ARMSUP}), P('v2', 'slave', 1120, 'laugh', {s: 0.85, flip: true, hop: 10, pose: ARMSUP})]},
  {at: "you're so deep in debt", sc: 'void', o: {tone: '#2A1A10'}, cam: CO(540, 1400, 1.3, 20), grade: 'candle', post: () => <><GrainSack x={400} y={1640} s={1.4} full={0} /><Basket x={820} y={1640} s={1.3} /></>},
  {at: 'that you tell your mother on the day of an election', sc: 'palace', o: {wall: '#8A7A64'}, cam: CW(540, 1.0, 30), ch: [P('c', 'caesar', 330, 'stern', {s: 1.0, lx: 1, pose: {turn: 0.3}}), P('m', 'matron', 780, 'sad', {s: 0.92, flip: true, pose: {R: [25, 150]}})]},
  {at: "i won't come back unless i win", sc: 'palace', o: {wall: '#8A7A64'}, cam: CC(540, 1.0, 2.2), lower: 40, sfx: [['win', 'sting', 0.4]], ch: [P('c', 'caesar', 540, 'stern', {s: 1.0, lx: 1})]},
  {at: 'you win', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 30), pre: ({f}) => <Crowd x={-300} y={1480} n={14} gap={130} s={0.9} f={f} col="#3A2014" seed={4} />, ch: [P('c', 'caesar', 540, 'laugh', {s: 1.0, pose: VICT, rim: '#FFD08A', rimK: 0.7})]},
  {at: "you're elected pontifex maximus", sc: 'forum', o: {time: 'day'}, cam: CM(540, 1.0, 1.3, 20), lights: [{x: 540, y: 800, r: 1000, k: 0.5, color: '#FFE08A'}], ch: [P('c', 'caesar', 540, 'smug', {s: 1.0, lx: 1, pose: {L: [140, 24], R: [140, 24]}})]},
  {at: 'the chief priest of rome', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 30), ch: [P('p1', 'priest', 160, 'neutral', {s: 0.9, lx: 1, pose: {lean: 14}}), P('c', 'caesarDict', 540, 'smug', {s: 1.0}), P('p2', 'priest', 920, 'neutral', {s: 0.9, flip: true, pose: {lean: -14}})]},
  {at: 'your creditors are suddenly very very polite', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 30), ch: [P('k1', 'merchant', 160, 'smug', {s: 0.9, lx: 1, pose: {lean: 22}}), P('c', 'caesar', 540, 'smug', {s: 1.0}), P('k2', 'senator2', 940, 'smug', {s: 0.9, flip: true, pose: {lean: -22}})]},

  /* ============================ ТРИУМВИРАТ ============================ */
  {at: 'then you make a deal', sc: 'palace', o: {wall: '#8A7A64'}, cam: CM(540, 1.0, 1.35, 20), ch: [P('c', 'caesar', 540, 'sly', {s: 1.0, lx: 1, pose: {R: [80, 60], handR: 'open'}})]},
  {at: 'two of the most powerful men in rome', sc: 'palace', o: {wall: '#8A7A64'}, cam: CW(540, 1.0, 20), ch: [P('p', 'pompey', 300, 'stern', {s: 1.0, lx: 1}), P('cr', 'crassus', 780, 'smug', {s: 1.0, flip: true})]},
  {at: 'pompey the greatest general', sc: 'forum', o: {time: 'day'}, cam: CM(540, 1.0, 1.35, 20), ch: [P('p', 'pompey', 540, 'stern', {s: 1.05, lx: 1, pose: VICT})]},
  {at: 'crassus the richest man alive', sc: 'palace', o: {wall: '#8A7A64'}, cam: CM(540, 1.1, 1.3, 20), post: () => <Treasure x={900} y={1640} s={1.3} />, ch: [P('cr', 'crassus', 400, 'smug', {s: 1.1, lx: 1, pose: {L: [26, 104], R: [26, 104]}})]},
  {at: 'they hate each other', sc: 'palace', o: {wall: '#8A7A64'}, cam: CW(540, 1.0, 20), ch: [P('p', 'pompey', 260, 'angry', {s: 1.0, lx: 1, pose: {turn: 0.5, L: [25, 150], R: [25, 150]}}), P('cr', 'crassus', 820, 'angry', {s: 1.1, flip: true, pose: {turn: -0.5, L: [25, 150], R: [25, 150]}})]},
  {at: 'you bring them together', sc: 'palace', o: {wall: '#8A7A64'}, cam: CW(540, 1.05, 20), ch: [P('p', 'pompey', 140, 'neutral', {s: 0.95, lx: 1, to: 260}), P('c', 'caesar', 540, 'smug', {s: 1.0, pose: {L: [80, 60], R: [80, 60], handL: 'open', handR: 'open'}}), P('cr', 'crassus', 960, 'neutral', {s: 1.05, flip: true, to: 840})]},
  {at: 'and the three of you rule the republic in secret', sc: 'palace', o: {wall: '#3A2A22'}, cam: CW(540, 1.1, 20), grade: 'night', lights: [{x: 540, y: 1000, r: 800, k: 0.4, color: '#FF9A4A'}],
    ch: [P('p', 'pompey', 200, 'sly', {s: 0.95, lx: 1, pose: {lean: 8, turn: 0.4}}), P('c', 'caesar', 540, 'sly', {s: 1.0}), P('cr', 'crassus', 880, 'sly', {s: 1.05, flip: true, pose: {lean: -8, turn: -0.4}})]},
  {at: 'historians call it the first triumvirate', sc: 'void', o: {tone: '#2A2A38'}, cam: CO(540, 1380, 1.2, 20), grade: 'candle', post: () => <ListScroll x={540} y={1560} s={2.6} lines={8} />},
  {at: 'you call it a business partnership', sc: 'palace', o: {wall: '#8A7A64'}, cam: CC(540, 1.0, 2.1), lower: 40, ch: [P('c', 'caesar', 540, 'smug', {s: 1.0, lx: 1, e2: ['partnership', 'laugh']})]},
  {at: 'you become consul', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 30), lights: [{x: 540, y: 800, r: 1000, k: 0.5, color: '#FFE08A'}], pre: ({f}) => <Crowd x={-300} y={1480} n={14} gap={130} s={0.9} f={f} col="#3A2014" seed={4} />, ch: [P('c', 'caesarDict', 540, 'smug', {s: 1.0, pose: {L: [140, 24], R: [140, 24]}})]},

  /* ============================ ГАЛЛИЯ ============================ */
  {at: 'then you take the one job nobody wants', sc: 'palace', o: {wall: '#8A7A64'}, cam: CM(540, 1.0, 1.35, 20), ch: [P('c', 'caesar', 540, 'stern', {s: 1.0, lx: 1, pose: PALMS})]},
  {at: 'governor of gaul', sc: 'steppe', o: {time: 'day'}, cam: CW(540, 1.0, 80), grade: 'day', over: cd('GAUL', undefined, 'top', {size: 130}), ch: [P('c', 'caesarWar', 540, 'stern', {s: 0.95, lx: 1})]},
  {at: 'a wild cold enormous country full of angry tribes', sc: 'steppe', o: {time: 'dawn'}, cam: CW(540, 1.1, 100), pre: ({f}) => <Crowd x={-300} y={1380} n={18} gap={110} s={0.7} f={f} col="#3A2A1E" spears seed={7} />,
    ch: [P('g1', 'gaul1', 200, 'angry', {s: 0.95, lx: 1, pose: FISTS}), P('g2', 'gaul2', 880, 'angry', {s: 0.95, flip: true, pose: FISTS})]},
  {at: '3000 miles of mud and forests', sc: 'steppe', o: {time: 'dusk'}, cam: CW(540, 1.0, 140), grade: 'dusk', ch: [P('c', 'caesarWar', 100, 'stern', {s: 0.85, to: 1000, lx: 1, pose: {lean: 4}}), P('l1', 'legion', -200, 'sad', {s: 0.8, to: 700}), P('l2', 'legion2', -420, 'sad', {s: 0.8, to: 520})]},
  {at: 'and a lot of very big men with very big swords', sc: 'steppe', o: {time: 'day'}, cam: CW(540, 1.0, 30), ch: [P('g1', 'vercing', 160, 'angry', {s: 1.05, lx: 1, pose: {R: [26, 104]}, held: {R: <Sword s={1.1} rot={heldRot(1, 26, 104)} />}}), P('g2', 'gaul2', 540, 'angry', {s: 1.05, pose: {R: [26, 104]}, held: {R: <Sword s={1.1} rot={heldRot(1, 26, 104)} />}}), P('g3', 'gaul1', 920, 'angry', {s: 1.05, flip: true, pose: {R: [26, 104]}, held: {R: <Sword s={1.1} rot={heldRot(1, 26, 104)} />}})]},
  {at: 'you stay for eight years', sc: 'camp', o: {fires: 5}, cam: CW(540, 1.0, 40), grade: 'night', ch: [P('c', 'caesarWar', 540, 'stern', {s: 0.95, lx: 1, ...FIRE})]},
  {at: 'you write a book about it in the third person', sc: 'tent', o: {night: true}, cam: CW(540, 1.0, 30), grade: 'night', post: () => <ListScroll x={900} y={1640} s={1.3} lines={7} />, ch: [P('c', 'caesarWar', 540, 'smug', {s: 0.95, lx: 1, pose: {R: [60, 60]}})]},
  {at: 'so it sounds modest', sc: 'tent', o: {night: true}, cam: CC(540, 0.95, 2.0), lower: 40, grade: 'night', ch: [P('c', 'caesarWar', 540, 'sly', {s: 0.95, lx: 1})]},
  {at: 'caesar did this', sc: 'tent', o: {night: true}, cam: CM(540, 0.95, 1.35, 20), grade: 'night', ch: [P('c', 'caesarWar', 540, 'smug', {s: 0.95, lx: 1, pose: POINT('R')})]},
  {at: 'caesar did that', sc: 'tent', o: {night: true}, cam: CM(540, 0.95, 1.4, -20), grade: 'night', ch: [P('c', 'caesarWar', 540, 'smug', {s: 0.95, flip: true, pose: POINT('L')})]},
  {at: 'the ancient writers say your wars cost a million lives', sc: 'steppe', o: {time: 'dusk'}, cam: CW(540, 1.0, 40), grade: 'dusk', ch: [P('c', 'caesarWar', 540, 'sad', {s: 0.95, lx: 1})], post: ({f}) => <><Bird x={300} y={640} s={1.1} frame={f} fly /><Bird x={800} y={560} s={1.0} frame={f + 14} fly /></>},
  {at: 'you build bridges across the rhine in 10 days', sc: 'river', o: {time: 'dusk'}, cam: CW(540, 1.0, 80), grade: 'dusk', ch: [P('s1', 'legion', 160, 'stern', {s: 0.9, lx: 1, pose: {R: [100, 40]}, held: {R: <StoneBlock s={0.4} rot={0} />}}), P('s2', 'legion2', 460, 'stern', {s: 0.9, pose: {R: [100, 40]}}), P('s3', 'centurion', 860, 'stern', {s: 0.95, flip: true, pose: POINT('L')})], sfx: [['bridges', 'hammer', 0.5]]},
  {at: 'you sail across the sea to britain', sc: 'sea', o: {time: 'day', ships: 5, progress: 0.4}, cam: CW(540, 1.0, 140)},
  {at: 'you march faster than anyone thinks is possible', sc: 'steppe', o: {time: 'day'}, cam: CW(540, 1.0, 200), shake: 3, sfx: [['march', 'steps', 0.5]], ch: [P('c', 'caesarWar', -100, 'stern', {s: 0.9, to: 1300, lx: 1}), P('l1', 'legion', -400, 'stern', {s: 0.85, to: 1000}), P('l2', 'legion2', -620, 'stern', {s: 0.85, to: 800})]},

  /* ============================ АЛЕЗИЯ ============================ */
  {at: 'and then in the year 52 bce', sc: 'alesia', o: {rings: 0, time: 'day'}, cam: CW(540, 1.0, 40), over: cd('ALESIA', '52 BCE', 'top', {size: 130})},
  {at: 'a young gallic chieftain named vercingetorix', sc: 'steppe', o: {time: 'dawn'}, cam: CM(540, 1.05, 1.35, 20), ch: [P('v', 'vercing', 540, 'stern', {s: 1.05, lx: 1, pose: {R: [26, 104]}, held: {R: <Spear s={1.0} rot={heldRot(1, 26, 104)} len={620} />}})]},
  {at: 'unites every tribe against you', sc: 'steppe', o: {time: 'dawn'}, cam: CW(540, 1.0, 40), pre: ({f}) => <Crowd x={-300} y={1480} n={14} gap={130} s={0.95} f={f} col="#3A2A1E" spears seed={7} />, ch: [P('v', 'vercing', 540, 'angry', {s: 1.05, pose: {...VICT}, rim: '#FFD08A', rimK: 0.7})]},
  {at: 'he retreats into a fortress called alesia', sc: 'alesia', o: {rings: 0, time: 'day'}, cam: CW(540, 1.05, 60), ch: [P('v', 'vercing', 100, 'stern', {s: 0.7, to: 380, lx: 1})]},
  {at: 'on a hilltop with 80000 warriors', sc: 'alesia', o: {rings: 0, time: 'day'}, cam: CO(560, 1000, 1.3, 40), pre: ({f}) => <Crowd x={420} y={1250} n={16} gap={26} s={0.35} f={f} col="#3A2A1E" spears seed={7} />},
  {at: 'you surround it', sc: 'alesia', o: {rings: 0, time: 'day'}, cam: CW(540, 1.0, 120), post: ({f, d}) => <ArmyRow x={-400 + ph(f, 0, d) * 300} y={1620} n={12} gap={130} s={0.95} col="#2A1410" spears frame={f} />},
  {at: 'you build a wall around the fortress 11 miles long', sc: 'alesia', o: {rings: 1, time: 'day'}, cam: CW(540, 1.0, 100), sfx: [['wall', 'hammer', 0.5]], ch: [P('s1', 'legion', 160, 'stern', {s: 0.9, lx: 1, pose: {R: [100, 40]}}), P('s2', 'legion2', 880, 'stern', {s: 0.9, flip: true, pose: {R: [100, 40]}})]},
  {at: 'and then because you know a gallic army', sc: 'steppe', o: {time: 'dusk'}, cam: CW(540, 1.0, 60), grade: 'dusk', ch: [P('c', 'caesarWar', 300, 'stern', {s: 0.95, lx: 1, pose: {lookX: 1, turn: 0.4}})], pre: ({f}) => <Crowd x={640} y={1360} n={20} gap={40} s={0.45} f={f} col="#3A2A1E" spears seed={7} />},
  {at: 'is coming to rescue him', sc: 'steppe', o: {time: 'dusk'}, cam: CW(540, 1.1, 120), grade: 'dusk', pre: ({f}) => <Crowd x={-300} y={1360} n={26} gap={50} s={0.5} f={f} col="#3A2A1E" spears seed={9} />},
  {at: 'you build a second wall around yourself facing outward', sc: 'alesia', o: {rings: 2, time: 'day'}, cam: CW(540, 1.0, 100), over: cd('2 WALLS', undefined, 'top', {size: 120}), sfx: [['wall', 'hammer', 0.5]]},
  {at: '13 miles long', sc: 'alesia', o: {rings: 2, time: 'day'}, cam: CW(540, 1.0, 200)},
  {at: 'you are besieging a city', sc: 'alesia', o: {rings: 2, time: 'day'}, cam: CO(540, 1150, 1.2, 40), ch: [P('c', 'caesarWar', 540, 'stern', {s: 0.9, lx: 1, pose: {turn: 0.3}})]},
  {at: 'and besieged by an army at the same time', sc: 'alesia', o: {rings: 2, time: 'day'}, cam: CW(540, 1.0, 120), pre: ({f}) => <Crowd x={-700} y={1330} n={8} gap={90} s={0.45} f={f} col="#3A2A1E" spears seed={5} />, ch: [P('c', 'caesarWar', 540, 'fear', {s: 0.9, lx: 1, pose: {L: [140, 24], R: [140, 24]}})]},
  {at: '250000 gauls on one side', sc: 'steppe', o: {time: 'day'}, cam: CW(540, 1.0, 40), pre: ({f}) => <><Crowd x={-400} y={1250} n={30} gap={40} s={0.5} f={f} col="#4A3A2A" spears seed={5} /><Crowd x={-300} y={1340} n={22} gap={60} s={0.7} f={f} col="#3A2A1E" spears seed={7} /></>},
  {at: 'and your men 50000 stuck in the middle', sc: 'alesia', o: {rings: 2, time: 'day'}, cam: CW(540, 1.1, 40), pre: ({f}) => <Crowd x={-300} y={1560} n={9} gap={150} s={0.95} f={f} col="#2A1410" spears seed={4} />, ch: [P('c', 'caesarWar', 540, 'fear', {s: 0.9, lx: 1})]},
  {at: 'you fight on both walls for days', sc: 'alesia', o: {rings: 2, time: 'day'}, cam: CW(540, 1.0, 100), shake: 5, sfx: [['fight', 'clink', 0.6]], over: ({f}) => <Dust frame={f} k={0.5} />, post: ({f}) => <ArrowRainSafe f={f} />},
  {at: "it's the most dangerous battle of your life", sc: 'alesia', o: {rings: 2, time: 'dusk'}, cam: CM(540, 0.95, 1.35, 20), grade: 'dusk', shake: 3, ch: [P('c', 'caesarWar', 540, 'stern', {s: 0.95, lx: 1, pose: {R: [60, 60]}})]},
  {at: 'and at the last moment', sc: 'alesia', o: {rings: 2, time: 'dusk'}, cam: CC(540, 0.95, 2.1), lower: 40, grade: 'dusk', sfx: [['moment', 'heartbeat', 0.6]], ch: [P('c', 'caesarWar', 540, 'stern', {s: 0.95, lx: 1})]},
  {at: 'you lead the final charge yourself', sc: 'alesia', o: {rings: 2, time: 'dusk'}, cam: CW(540, 1.0, 200), shake: 5, grade: 'dusk', dust: 28, sfx: [['charge', 'hooves', 0.6]], post: ({f, d}) => <Mounted id="rid" x={-300 + (1500 * f) / d} f={f} who="caesarWar" s={1.15} e="angry" pose="run" arm={{R: [100, 40]}} />, over: ({f}) => <Dust frame={f} k={0.6} />},
  {at: 'in a bright red cloak so the men can see you', sc: 'alesia', o: {rings: 2, time: 'dusk'}, cam: CM(540, 1.0, 1.3, 20), grade: 'dusk', lights: [{x: 540, y: 900, r: 1000, k: 0.55, color: '#FFB45A'}], ch: [P('c', 'caesarWar', 540, 'angry', {s: 1.0, lx: 1, pose: {...VICT}, rim: '#FF9A3C', rimK: 0.9})]},
  {at: 'the gauls break', sc: 'alesia', o: {rings: 2, time: 'dusk'}, cam: CW(540, 1.0, 200), grade: 'dusk', shake: 4, post: ({f, d}) => <Charge f={f} d={d} y={1580} n={4} s={1.0} from={-700} to={1500} />, over: ({f}) => <Dust frame={f} k={0.7} />},
  {at: 'vercingetorix surrenders', sc: 'steppe', o: {time: 'dusk'}, cam: CW(540, 1.0, 40), grade: 'dusk', ch: [P('v', 'vercing', 1300, 'sad', {s: 1.05, flip: true, to: 780, pose: {lean: 4}}), P('c', 'caesarWar', 300, 'stern', {s: 0.95, lx: 1})]},
  {at: 'he rides out alone throws his weapons at your feet', sc: 'steppe', o: {time: 'dusk'}, cam: CW(540, 1.0, 40), grade: 'dusk', post: () => <><Sword x={420} y={1650} s={1.0} rot={80} /><Spear x={540} y={1650} s={1.0} len={500} rot={70} /></>, ch: [P('v', 'vercing', 780, 'sad', {s: 1.05, flip: true}), P('c', 'caesarWar', 220, 'stern', {s: 0.95, lx: 1})]},
  {at: 'and sits in silence', sc: 'steppe', o: {time: 'dusk'}, cam: CC(780, 1.05, 2.1), lower: 40, grade: 'dusk', ch: [P('v', 'vercing', 780, 'sad', {s: 1.05, flip: true})]},
  {at: "you've conquered a country", sc: 'steppe', o: {time: 'dusk', sun: [540, 1000]}, cam: CW(540, 1.0, 20), grade: 'dusk', lights: [{x: 540, y: 1000, r: 1200, k: 0.5, color: '#FFD27A'}], ch: [P('c', 'caesarWar', 540, 'smug', {s: 1.0, pose: ARMSUP})]},
  {at: "and you've made enemies at home", sc: 'forum', o: {time: 'night'}, cam: CW(540, 1.0, 60), grade: 'night', ch: [P('e1', 'senator', 160, 'sly', {s: 0.92, lx: 1, dim: 0.35, pose: {turn: 0.4}}), P('e2', 'senator2', 540, 'sly', {s: 0.92, dim: 0.35}), P('e3', 'senator3', 920, 'angry', {s: 0.92, flip: true, dim: 0.35, pose: {turn: -0.4}})]},
  {at: 'because while you were winning rome changed', sc: 'forum', o: {time: 'dusk'}, cam: CW(540, 1.0, 80), grade: 'dusk', ch: [P('s1', 'senator', 160, 'puzzled', {s: 0.92, lx: 1}), P('s2', 'senator3', 540, 'sly', {s: 0.92}), P('s3', 'senator2', 920, 'sly', {s: 0.92, flip: true})]},
  {at: 'crassus died in a faraway war', sc: 'desert', o: {time: 'dusk'}, cam: CW(540, 1.0, 40), grade: 'dusk', ch: [P('cr', 'crassus', 540, 'sad', {s: 1.1, lx: 1, pose: {lean: -30}, to: 600})]},
  {at: 'pompey drifted away from you', sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 100), ch: [P('p', 'pompey', 440, 'neutral', {s: 1.0, lx: 1, to: 900, pose: {turn: -0.4}}), P('c', 'caesar', 200, 'sad', {s: 1.0, lx: 1})]},
  {at: "and became the senate's hero", sc: 'forum', o: {time: 'day'}, cam: CW(540, 1.0, 30), pre: ({f}) => <Crowd x={-300} y={1480} n={14} gap={130} s={0.9} f={f} col="#3A2014" seed={4} />, ch: [P('p', 'pompey', 540, 'smug', {s: 1.05, pose: VICT, rim: '#FFD08A', rimK: 0.7})]},
  {at: 'and the senate scared of you sends a message', sc: 'palace', o: {wall: '#8A7A64'}, cam: CW(540, 1.0, 30), ch: [P('s1', 'senator', 200, 'stern', {s: 0.95, lx: 1, pose: {R: [26, 104]}, held: {R: <Note s={0.8} rot={heldRot(1, 26, 104)} />}}), P('s2', 'senator2', 700, 'stern', {s: 0.95}), P('s3', 'senator3', 1000, 'stern', {s: 0.95, flip: true})]},
  {at: 'lay down your command', sc: 'palace', o: {wall: '#8A7A64'}, cam: CC(540, 0.95, 2.0), lower: 40, ch: [P('s1', 'senator', 540, 'stern', {s: 0.95, lx: 1})]},
  {at: 'disband your army', sc: 'camp', o: {fires: 5}, cam: CW(540, 1.0, 30), grade: 'night', ch: [P('c', 'caesarWar', 540, 'stern', {s: 0.95, lx: 1, ...FIRE, pose: {lookX: 0.6}})]},
  {at: 'return to rome as a private citizen', sc: 'forum', o: {time: 'dusk'}, cam: CM(540, 0.95, 1.3, 20), grade: 'dusk', ch: [P('c', 'caesarYoung', 540, 'sad', {s: 0.95, lx: 1, pose: {L: [25, 150], R: [25, 150]}})]},
  {at: 'you know what that means', sc: 'forum', o: {time: 'dusk'}, cam: CC(540, 1.0, 2.1), lower: 40, grade: 'dusk', ch: [P('c', 'caesar', 540, 'stern', {s: 1.0, lx: 1})]},
  {at: "without your soldiers you're a target", sc: 'forum', o: {time: 'night'}, cam: CW(540, 1.0, 40), grade: 'night', ch: [P('c', 'caesar', 540, 'fear', {s: 0.95, lx: 1}), P('e1', 'senator', 100, 'angry', {s: 0.92, dim: 0.4, pose: POINT('R')}), P('e2', 'senator3', 1000, 'angry', {s: 0.92, flip: true, dim: 0.4, pose: POINT('L')})]},
  {at: "they'll put you on trial", sc: 'forum', o: {time: 'night'}, cam: CM(540, 0.95, 1.3, 20), grade: 'night', ch: [P('c', 'caesar', 540, 'sad', {s: 0.95, lx: 1})]},
  {at: "they'll destroy you", sc: 'forum', o: {time: 'night'}, cam: CC(540, 1.0, 2.2), lower: 40, grade: 'night', sfx: [['destroy', 'sting', 0.5]], ch: [P('c', 'caesar', 540, 'stern', {s: 1.0, lx: 1})]},
  {at: 'january 49 bce', sc: 'river', o: {time: 'dusk'}, cam: CW(540, 1.0, 60), grade: 'dusk', over: cd('49 BCE', undefined, 'top', {size: 130}), ch: [P('c', 'caesarWar', 540, 'stern', {s: 0.9, lx: 1})]},
];

const ArrowRainSafe: React.FC<{f: number}> = ({f}) => (
  <g>
    {Array.from({length: 14}).map((_, i) => {
      const life = ((f * (1.2 + (i % 5) * 0.1) + i * 11) % 40) / 40;
      const x = -300 + ((i * 137) % 1700);
      return <path key={i} d={`M${x + life * 100},${600 + life * 900} l-24,-60`} stroke="#3A2412" strokeWidth={5} strokeLinecap="round" />;
    })}
  </g>
);
