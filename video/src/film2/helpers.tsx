import React from 'react';
import {Puppet, Emotion, Pose} from '../engine/Puppet';
import {ArmyRow, Rider, Arrow, Spear, Shield, Bird} from '../engine/props';
import {StoneBlock, Papyrus, Jar, Basket, Bowl} from '../engine/props2';
import {lerp, clamp, prog, easeInOut, rnd} from '../engine/util';
import {Horse, Blaze, Smoke, Treasure, Cloth, CastShadow} from './art';
import {LK} from './kit';

/** Массовка-силуэты (толпа / войско). dim — осветлить/затемнить цвет. */
export const Crowd: React.FC<{x?: number; y?: number; n?: number; gap?: number; s?: number; f: number; col?: string; seed?: number; spears?: boolean; caps?: 'round' | 'point'}> = ({x = -300, y = 1500, n = 14, gap = 130, s = 0.9, f, col = '#2A140C', seed = 1, spears, caps}) => (
  <ArmyRow x={x} y={y} n={n} gap={gap} s={s} frame={f} col={col} seed={seed} spears={spears} caps={caps} />
);

/** Всадник: лошадь + сидящая кукла. */
export const Mounted: React.FC<{id: string; x: number; y?: number; s?: number; f: number; who?: string; e?: Emotion; pose?: 'stand' | 'run' | 'rear' | 'weak'; flip?: boolean; arm?: Pose; col?: string; held?: any}> = ({id, x, y = 1650, s = 1.1, f, who = 'alex', e = 'stern', pose = 'stand', flip, arm, col, held}) => {
  const dir = flip ? -1 : 1;
  return (
    <g>
      <Horse x={x} y={y} s={s} frame={f} pose={pose} flip={flip} col={col} />
      <Puppet id={id} frame={f} look={LK(who)} emotion={e} x={x + dir * 12 * s} y={y - 185 * s} scale={0.5 * s} sit lx={-1} pose={{...arm, turn: dir * -0.2}} held={held} />
    </g>
  );
};

/** Ряд всадников-силуэтов, скачущих слева направо (dir 1) или справа налево (-1) */
export const Charge: React.FC<{f: number; d: number; y?: number; n?: number; s?: number; dir?: 1 | -1; col?: string; from?: number; to?: number; spread?: number}> = ({f, d, y = 1560, n = 4, s = 1, dir = 1, col = '#1a0d08', from = -500, to = 1700, spread = 220}) => {
  const t = easeInOut(prog(f, 0, d));
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = lerp(from - i * spread, to - i * spread * 0.5, t);
        return <Rider key={i} x={x} y={y + (i % 2) * 40 - i * 6} s={s * (0.9 + (i % 3) * 0.1)} frame={f + i * 3} col={col} flip={dir < 0} />;
      })}
    </g>
  );
};

/** Пожар вдоль линии горизонта */
export const FireLine: React.FC<{f: number; y?: number; x0?: number; x1?: number; n?: number; s?: number}> = ({f, y = 1300, x0 = -400, x1 = 1450, n = 10, s = 2.4}) => (
  <g>
    <Blaze x={x0} y={y} w={x1 - x0} frame={f} s={s} n={n} />
    <Smoke x={x0 + (x1 - x0) * 0.3} y={y - 80} f={f} n={8} s={1.4} />
    <Smoke x={x0 + (x1 - x0) * 0.75} y={y - 80} f={f + 20} n={8} s={1.3} />
  </g>
);

/** Фигура-силуэт для теней и памяти: кукла, затемнённая до чёрного */
export const Ghost: React.FC<{id: string; who: string; x: number; y?: number; s?: number; f: number; e?: Emotion; op?: number; pose?: Pose; lx?: number; flip?: boolean}> = ({id, who, x, y = 1650, s = 0.95, f, e = 'neutral', op = 0.4, pose, lx = -1, flip}) => (
  <g opacity={op}>
    <Puppet id={id} frame={f} look={LK(who)} emotion={e} x={x} y={y} scale={s} lx={lx} pose={pose} flip={flip} />
  </g>
);

/** Каменная дорожка из блоков для носильщиков */
export const Stones: React.FC<{x: number; y: number; n?: number}> = ({x, y, n = 3}) => (
  <g>{Array.from({length: n}).map((_, i) => <StoneBlock key={i} x={x + i * 130} y={y} w={120} h={86} />)}</g>
);

/** Дождь стрел сверху вниз */
export const ArrowRain: React.FC<{f: number; k?: number; x0?: number; x1?: number}> = ({f, k = 1, x0 = -300, x1 = 1400}) => (
  <g>
    {Array.from({length: Math.round(18 * k)}).map((_, i) => {
      const life = ((f * (1.2 + rnd(i) * 0.5) + rnd(i * 7) * 60) % 40) / 40;
      const x = x0 + rnd(i * 3) * (x1 - x0);
      return <Arrow key={i} x={x + life * 120} y={600 + life * 900} rot={-62} s={0.8} len={150} />;
    })}
  </g>
);

export const ph = (f: number, a: number, b: number) => easeInOut(prog(f, a, b));
export {clamp, lerp, prog, easeInOut, Treasure, Cloth, CastShadow, Smoke, Blaze, Arrow, Spear, Shield, Bird, StoneBlock, Papyrus, Jar, Basket, Bowl, Rider};
