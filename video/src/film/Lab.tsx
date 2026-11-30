import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Stage} from '../engine/Stage';
import {focusAt} from '../engine/util';
import {Horse, Elephant, Chariot, Knot, Sword, Ring, Dagger, Book, Cup, Snake, Fallen, Pyre, GoldCoffin, Bed, Table, Standard, VoidScene, SeaScene, TyreScene, DesertScene, MapScene, Rain, Card} from './art';

const SEG = 30;
const ITEMS: ((f: number) => React.ReactNode)[] = [
  (f) => <VoidScene frame={f}><Horse x={400} y={1640} s={1.3} frame={f} /><Horse x={1000} y={1640} s={1.0} frame={f} pose="rear" /></VoidScene>,
  (f) => <VoidScene frame={f}><Horse x={500} y={1640} s={1.2} frame={f} pose="weak" /><Horse x={1100} y={1640} s={1} frame={f} pose="run" /></VoidScene>,
  (f) => <VoidScene frame={f}><Elephant x={500} y={1640} s={1.0} frame={f} tower /><Elephant x={1050} y={1640} s={0.8} frame={f} trunk={1} /></VoidScene>,
  (f) => <VoidScene frame={f}><Chariot x={500} y={1640} s={1.0} frame={f} /><Knot x={1100} y={1450} s={1.2} frame={f} cut={0} /><Knot x={1100} y={1000} s={0.8} frame={f} cut={1} /></VoidScene>,
  (f) => <VoidScene frame={f}><Sword x={300} y={1620} s={1.1} /><Ring x={700} y={1500} s={1.3} frame={f} /><Dagger x={1000} y={1620} s={1.2} /><Book x={1200} y={1620} /><Cup x={150} y={1620} s={1.4} /><Snake x={600} y={1200} s={1.2} frame={f} /></VoidScene>,
  (f) => <VoidScene frame={f}><Fallen x={500} y={1640} frame={f} /><Pyre x={1000} y={1640} s={0.9} frame={f} fire={1} /><GoldCoffin x={300} y={1300} s={0.8} /><Standard x={1250} y={1640} frame={f} /></VoidScene>,
  (f) => <VoidScene frame={f}><Bed x={300} y={1640} frame={f} /><Table x={950} y={1640} frame={f} food /></VoidScene>,
  (f) => <SeaScene frame={f} progress={0.3}><Horse x={500} y={1640} s={1} frame={f} /></SeaScene>,
  (f) => <TyreScene frame={f} progress={0.6}><Horse x={500} y={1640} s={1} frame={f} /></TyreScene>,
  (f) => <DesertScene frame={f} oasis><Horse x={500} y={1640} s={1} frame={f} /></DesertScene>,
  (f) => <MapScene frame={f} progress={0.5} upto={6} focus={['issus']} />,
  (f) => <SeaScene frame={f} time="night" progress={0.3}><Horse x={500} y={1640} s={1} frame={f} /></SeaScene>,
];
export const LAB_FRAMES = SEG * ITEMS.length;
export const Lab: React.FC = () => {
  const f0 = useCurrentFrame();
  const n = Math.floor(f0 / SEG);
  const f = (f0 % SEG) + 10;
  return (
    <>
      <Stage frame={f} dur={60} cam={{from: focusAt(540, 1180, 1.0), to: focusAt(540, 1180, 1.04)}} grade="tent" lights={[{x: 300, y: 1100, r: 1100, k: 0.35}]}>{ITEMS[n](f)}</Stage>
      {n === 11 && <Rain frame={f} />}
      <Card f={f} top="TEST" bottom="card" pos="mid" />
    </>
  );
};
