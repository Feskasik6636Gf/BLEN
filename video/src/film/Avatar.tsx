import React from 'react';
import {Stage} from '../engine/Stage';
import {HallScene, TENT_LIGHTS} from '../engine/scenes';
import {Puppet} from '../engine/Puppet';
import {focusAt} from '../engine/util';
import {LK} from './kit';

/** Аватарка канала: Александр крупно при свечах. Рендерим кадр 1920x1080, центр-квадрат 1080x1080 вырезаем ffmpeg-ом. */
export const Avatar: React.FC = () => {
  const f = 40;
  const cam = focusAt(540, 884, 2.35, 560);
  return (
    <Stage frame={f} dur={100} cam={{from: cam, to: cam}} lights={TENT_LIGHTS(-1)} grade="candle" blurIn={false} dust={30} seed={5}>
      <HallScene frame={f} wall="#6A5842" banner="#8A1E22" lx={-1}>
        <Puppet id="av" frame={f} look={LK('alexKing')} emotion="stern" x={540} y={1650} scale={1.0} lx={-1} rim="#FFD08A" rimK={0.9} formK={0.5} pose={{turn: -0.15, head: 3}} />
      </HallScene>
    </Stage>
  );
};
