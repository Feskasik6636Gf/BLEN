import React from 'react';
import {Stage, Flame} from '../engine/Stage';
import {PropDefs, FloorShadow, Rivet} from '../engine/props';
import {VoidScene} from './art';
import {focusAt, shade} from '../engine/util';

/** Универсальная аватарка канала: бумажная золотая корона при свечах. Центр-квадрат 1080x1080 вырезаем из кадра 1920x1080. */
const Crown: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const gold = '#D9A640', hi = '#FFE08A', lo = '#9A6A22';
  const pts = [-260, -130, 0, 130, 260];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <g filter="url(#cut)">
        {/* зубцы */}
        <path d="M-300,0 L-300,-230 L-215,-110 L-130,-330 L-45,-110 L0,-400 L45,-110 L130,-330 L215,-110 L300,-230 L300,0 Z" fill={gold} />
        <path d="M-300,-230 L-215,-110 L-130,-330 L-45,-110 L0,-400" stroke={hi} strokeWidth={8} fill="none" opacity={0.7} strokeLinejoin="round" />
        <path d="M0,-400 L45,-110 L130,-330 L215,-110 L300,-230 L300,0" stroke={lo} strokeWidth={10} fill="none" opacity={0.5} strokeLinejoin="round" />
        {/* шары на зубцах */}
        {[[-300, -230], [-130, -330], [0, -400], [130, -330], [300, -230]].map(([cx, cy], i) => (
          <g key={i}><circle cx={cx} cy={cy - 6} r={i === 2 ? 34 : 26} fill={hi} /><circle cx={cx - 8} cy={cy - 16} r={i === 2 ? 10 : 8} fill="#FFFBE0" opacity={0.9} /></g>
        ))}
        {/* обод */}
        <rect x={-320} y={-30} width={640} height={110} rx={14} fill={gold} />
        <rect x={-320} y={-30} width={640} height={22} rx={10} fill={hi} opacity={0.75} />
        <rect x={-320} y={54} width={640} height={26} rx={10} fill={lo} opacity={0.6} />
        {/* камни */}
        {pts.map((px, i) => (
          <g key={i}>
            <ellipse cx={px} cy={26} rx={30} ry={26} fill={i % 2 ? '#2F7F86' : '#9A1E3A'} stroke={lo} strokeWidth={6} />
            <ellipse cx={px - 8} cy={16} rx={9} ry={7} fill="#FFFFFF" opacity={0.6} />
          </g>
        ))}
        {[-195, -65, 65, 195].map((px) => <Rivet key={px} x={px} y={26} r={8} />)}
        {/* внутренняя подкладка */}
      </g>
    </g>
  );
};

export const Avatar2: React.FC = () => {
  const f = 34;
  const cam = focusAt(540, 1300, 1.0, 540);
  return (
    <Stage frame={f} dur={100} cam={{from: cam, to: cam}} lights={[{x: 540, y: 1200, r: 900, k: 0.65, color: '#FFB45A'}, {x: 540, y: 1250, r: 500, k: 0.3, color: '#FFE2A0', seed: 4}]} grade="candle" blurIn={false} dust={40} seed={9}>
      <VoidScene frame={f} tone="#3A2010" floor="#2A140A" lx={-1}>
        <FloorShadow x={540} y={1488} rx={330} ry={26} k={0.7} />
        <Crown x={540} y={1480} s={1.02} />
        <g filter="url(#cut)">
          <path d="M96,1400 H134 L130,1488 H100 Z" fill="#E8DCC0" /><path d="M946,1400 H984 L980,1488 H950 Z" fill="#E8DCC0" />
        </g>
        <Flame x={115} y={1400} s={1.5} frame={f} seed={1} />
        <Flame x={965} y={1400} s={1.5} frame={f + 11} seed={2} />
      </VoidScene>
    </Stage>
  );
};
