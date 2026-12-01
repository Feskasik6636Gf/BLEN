import React from 'react';
import {Stage, Flame} from '../engine/Stage';
import {FloorShadow, Rivet} from '../engine/props';
import {Puppet} from '../engine/Puppet';
import {VoidScene} from './art';
import {focusAt, rnd} from '../engine/util';
import {LK} from './kit';

/** Баннер канала 16:9 (рендер 1920x1080 с масштабом 4/3 даёт 2560x1440). Текст — в центральной безопасной зоне (1546x423 при 2560x1440). */
const LETTERS = 'Subscribe'.split('');
const TILES = [
  {bg: '#F1E2C4', fg: '#2A1A10'}, {bg: '#9A3324', fg: '#F6E8CC'}, {bg: '#E2B85A', fg: '#2A1A10'}, {bg: '#F1E2C4', fg: '#6E1F1A'},
  {bg: '#2F7F86', fg: '#F6E8CC'}, {bg: '#E3CB96', fg: '#2A1A10'}, {bg: '#6E1F1A', fg: '#F6E8CC'}, {bg: '#F1E2C4', fg: '#2A1A10'}, {bg: '#C9973A', fg: '#2A1A10'},
];

const PaperWord: React.FC<{x: number; y: number}> = ({x, y}) => {
  const W = 122, gap = 8;
  const total = LETTERS.length * W + (LETTERS.length - 1) * gap;
  return (
    <g transform={`translate(${x - total / 2},${y})`}>
      {LETTERS.map((ch, i) => {
        const rot = (rnd(i * 3.7) - 0.5) * 9;
        const dy = (rnd(i * 5.1) - 0.5) * 30;
        const h = 178 + rnd(i * 2.3) * 22;
        const t = TILES[i];
        const narrow = ch === 'i' || ch === 'r' ? 0.8 : 1;
        const w = W * narrow;
        return (
          <g key={i} transform={`translate(${i * (W + gap) + (W - w) / 2},${dy}) rotate(${rot} ${w / 2} ${h / 2})`}>
            <g filter="url(#cut)">
              <path d={`M0,${6 + rnd(i) * 6} L${w},0 L${w - 4},${h} L${4},${h - 6 - rnd(i * 9) * 6} Z`} fill={t.bg} />
              <path d={`M6,10 L${w - 6},6`} stroke="#FFFFFF" strokeWidth={4} opacity={0.35} />
              <text x={w / 2} y={h * 0.76} textAnchor="middle" fontFamily="YihSerif" fontWeight={900} fontSize={ch === ch.toUpperCase() ? 138 : 132} fill={t.fg}>{ch}</text>
              <Rivet x={14} y={14} r={5} />
              <Rivet x={w - 14} y={h - 14} r={5} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

export const Banner: React.FC = () => {
  const f = 36;
  const cam = focusAt(540, 1180, 1.0, 540);
  return (
    <Stage frame={f} dur={100} cam={{from: cam, to: cam}} lights={[{x: 540, y: 1180, r: 1100, k: 0.55, color: '#FFB45A'}, {x: 540, y: 1250, r: 600, k: 0.25, color: '#FFE2A0', seed: 4}]} grade="candle" blurIn={false} dust={46} seed={11}>
      <VoidScene frame={f} tone="#3A2010" floor="#2A140A" lx={-1}>
        <FloorShadow x={540} y={1430} rx={520} ry={26} k={0.6} />
        <g transform="translate(540,1180) scale(0.9) translate(-540,-1180)"><PaperWord x={540} y={1090} /></g>
        {/* свечи под словом */}
        <g filter="url(#cut)"><path d="M60,1370 H100 L96,1440 H64 Z" fill="#E8DCC0" /><path d="M980,1370 H1020 L1016,1440 H984 Z" fill="#E8DCC0" /></g>
        <Flame x={80} y={1370} s={1.4} frame={f} seed={1} />
        <Flame x={1000} y={1370} s={1.4} frame={f + 11} seed={2} />
        {/* короли разных эпох по краям (вне безопасной зоны) */}
        <Puppet id="kl" frame={f} look={LK('pharaoh')} emotion="smug" x={-215} y={1650} scale={0.95} lx={-1} rim="#FFD08A" rimK={0.8} dim={0.05} pose={{turn: 0.25}} />
        <Puppet id="kr" frame={f + 9} look={LK('sultan')} emotion="stern" x={1295} y={1650} scale={0.95} lx={-1} flip rim="#FFD08A" rimK={0.8} dim={0.05} pose={{turn: -0.25}} />
      </VoidScene>
    </Stage>
  );
};
