import React from 'react';
import {Layer, Flame, Campfire} from './Stage';
import {W, H, rnd, noise1, shade, flicker} from './util';
import {PropDefs, Tent} from './props';

/* Библиотека сцен-диорам. Каждая сцена = 4–5 слоёв разной глубины:
   дальний (размыт), средний, пол, главный (children — куклы и предметы), передний (размыт, тёмный).
   Пол кукол — y ≈ 1620 (общий план, scale 0.9). */

type SceneProps = {frame: number; children?: React.ReactNode; seed?: number; fg?: boolean; lx?: number};

const Grad: React.FC<{id: string; stops: [number, string, number?][]; dir?: 'v' | 'h'}> = ({id, stops, dir = 'v'}) => (
  <linearGradient id={id} x1="0" y1="0" x2={dir === 'h' ? '1' : '0'} y2={dir === 'h' ? '0' : '1'}>
    {stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}
  </linearGradient>
);

/* ======================= ШАТЁР / ПОКОИ ВОСТОКА ======================= */
export const TentScene: React.FC<SceneProps & {night?: boolean; opening?: boolean; throne?: boolean}> = ({frame, children, seed = 1, fg = false, lx = -1, opening, throne}) => {
  const fl = flicker(frame, seed);
  return (
    <>
      <Layer depth={0.25} blur={6}>
        <defs>
          <Grad id="tentBack" stops={[[0, '#1E0806'], [0.45, '#7A2A1A'], [0.8, '#4A160E'], [1, '#200907']]} />
          <radialGradient id="tentGlow" cx="0.22" cy="0.48" r="0.75"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.55 * fl} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={-300} y={-200} width={W + 600} height={H + 200} fill="url(#tentBack)" />
        {/* полотнища шатра: складки */}
        {Array.from({length: 13}).map((_, i) => {
          const x = -240 + i * 130;
          const sway = noise1(frame * 0.01 + i, seed) * 6;
          return (
            <g key={i}>
              <path d={`M${x},-100 Q${x + 26 + sway},700 ${x + 6},1560`} stroke="#2A0A06" strokeWidth={34} opacity={0.55} fill="none" />
              <path d={`M${x + 64},-100 Q${x + 80 + sway},700 ${x + 68},1560`} stroke="#C9973A" strokeWidth={5} opacity={0.5} fill="none" />
              <path d={`M${x + 86},-100 Q${x + 100 + sway},700 ${x + 90},1560`} stroke="#F0C870" strokeWidth={2} opacity={0.35} fill="none" />
            </g>
          );
        })}
        {/* золотой медальон-розетка на задней стене */}
        <g transform="translate(560,640)" opacity={0.85}>
          <circle r={210} fill="#4A160E" stroke="#C9973A" strokeWidth={10} />
          <circle r={176} fill="none" stroke="#C9973A" strokeWidth={4} strokeDasharray="6 14" />
          {Array.from({length: 12}).map((_, i) => <ellipse key={i} cx={0} cy={-104} rx={26} ry={64} fill={i % 2 ? '#C9973A' : '#E2B85A'} transform={`rotate(${i * 30})`} />)}
          <circle r={44} fill="#7A2A1A" stroke="#E2B85A" strokeWidth={8} />
        </g>
        {/* подзор с фестонами сверху */}
        <path d={`M-300,-200 H${W + 300} V150 ${Array.from({length: 9}).map((_, i) => `Q${W + 300 - i * 190 - 95},330 ${W + 300 - (i + 1) * 190},150`).join(' ')} Z`} fill="#3A0E0A" />
        <path d={`M${W + 300},150 ${Array.from({length: 9}).map((_, i) => `Q${W + 300 - i * 190 - 95},330 ${W + 300 - (i + 1) * 190},150`).join(' ')}`} stroke="#C9973A" strokeWidth={8} fill="none" />
        {Array.from({length: 9}).map((_, i) => <circle key={i} cx={W + 300 - i * 190 - 95} cy={262} r={13} fill="#E2B85A" />)}
        {opening && (
          <g>
            <path d="M700,1560 L760,560 Q900,470 1040,560 L1100,1560 Z" fill="#E8964A" />
            <path d="M700,1560 L760,560 Q900,470 1040,560 L1100,1560 Z" fill="url(#tentBack)" opacity={0.25} />
            <path d="M690,1200 Q900,1150 1110,1200 L1110,1560 L690,1560 Z" fill="#8A5A2A" />
            <path d="M700,1560 L760,560 Q820,900 760,1560 Z" fill="#3A0E0A" />
          </g>
        )}
        <rect x={-300} y={-200} width={W + 600} height={H + 200} fill="url(#tentGlow)" />
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        {/* опорные столбы */}
        {[70, 1010].map((x) => (
          <g key={x} filter="url(#cut)">
            <rect x={x - 22} y={-100} width={44} height={1700} fill="#3A1E10" />
            {[380, 420, 1100].map((y) => <rect key={y} x={x - 28} y={y} width={56} height={22} rx={6} fill="#C9973A" />)}
          </g>
        ))}
        {/* светильник на высокой ножке */}
        <g transform={`translate(${lx < 0 ? 190 : 890},0)`}>
          <g filter="url(#cut)">
            <path d="M-10,1010 L10,1010 L16,1560 L-16,1560 Z" fill="#8A5E1E" />
            <path d="M-70,1560 Q0,1500 70,1560 Z" fill="#8A5E1E" />
            <path d="M-78,960 Q0,1060 78,960 Z" fill="#C9973A" />
            <path d="M-86,950 H86 V966 H-86 Z" fill="#E2B85A" />
            {[1120, 1260].map((y) => <ellipse key={y} cx={0} cy={y} rx={24} ry={12} fill="#C9973A" />)}
          </g>
          <Flame x={0} y={950} s={1.7} frame={frame} seed={seed} />
        </g>
        {throne && (
          <g transform="translate(540,0)" filter="url(#cut)">
            <path d="M-210,1600 L-210,760 Q0,640 210,760 L210,1600 Z" fill="#5A2A12" />
            <path d="M-180,1600 L-180,790 Q0,690 180,790 L180,1600 Z" fill="#8A2A22" />
            <path d="M-210,760 Q0,640 210,760" stroke="#E2B85A" strokeWidth={14} fill="none" />
            {[-210, 210].map((x) => <g key={x}><rect x={x - 26} y={1140} width={52} height={460} fill="#6B3A16" /><circle cx={x} cy={1130} r={34} fill="#E2B85A" /></g>)}
            {Array.from({length: 5}).map((_, i) => <circle key={i} cx={-120 + i * 60} cy={800 - Math.cos((i - 2) * 0.5) * 50} r={12} fill="#E2B85A" />)}
          </g>
        )}
      </Layer>
      {/* пол: ковёр в перспективе */}
      <Layer depth={0.9}>
        <defs>
          <Grad id="tentFloor" stops={[[0, '#5A1A12'], [0.5, '#4A140E'], [1, '#1E0705']]} />
          <radialGradient id="floorPool" cx={lx < 0 ? '0.2' : '0.8'} cy="0.1" r="0.8"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.5 * fl} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient>
        </defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#tentFloor)" />
        {[0, 1, 2, 3, 4].map((r) => {
          const y = 1570 + r * r * 22 + r * 34;
          return (
            <g key={r} opacity={0.75 - r * 0.08}>
              <path d={`M-400,${y} H${W + 400}`} stroke="#C9973A" strokeWidth={4 + r * 2} />
              {Array.from({length: 16}).map((_, i) => {
                const sp = 90 + r * 34;
                const x = 540 + (i - 8) * sp + (r % 2) * sp * 0.5;
                const hh = 16 + r * 9;
                return <path key={i} d={`M${x},${y + 12} l${sp * 0.3},${hh} l${-sp * 0.3},${hh} l${-sp * 0.3},${-hh} Z`} fill={i % 2 ? '#C9973A' : '#2F7F86'} opacity={0.55} />;
              })}
            </g>
          );
        })}
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#floorPool)" />
        <path d={`M-400,1532 H${W + 400} V1552 H-400 Z`} fill="#160604" opacity={0.6} />
      </Layer>
      <Layer depth={1}>
        <PropDefs lx={lx} />
        {children}
      </Layer>
      {fg && (
        <Layer depth={1.7} blur={14}>
          <path d="M-260,-200 H360 Q200,300 60,700 Q-60,1100 -260,1300 Z" fill="#140504" opacity={0.92} />
          <path d={`M${W + 260},-200 H${W - 200} Q${W - 80},200 ${W + 20},500 Q${W + 120},800 ${W + 260},900 Z`} fill="#140504" opacity={0.9} />
          <circle cx={W - 60} cy={1700} r={70} fill="#FFB45A" opacity={0.2 * fl} />
          <circle cx={90} cy={1820} r={50} fill="#FFC870" opacity={0.16 * fl} />
        </Layer>
      )}
    </>
  );
};
export const TENT_LIGHTS = (lx = -1) => [{x: lx < 0 ? 190 : 890, y: 900, r: 950, k: 0.5, color: '#FFAA4A'}, {x: 540, y: 700, r: 700, k: 0.16, color: '#FFD08A', seed: 5}];

/* ======================= СТЕПЬ / ПОЛЕ / ДОРОГА ======================= */
const SKY = {
  day: [[0, '#6E97A8'], [0.55, '#C9D2B8'], [1, '#F0DCA6']],
  dusk: [[0, '#2A2748'], [0.4, '#8A3E3A'], [0.72, '#E07A34'], [1, '#F6B85A']],
  night: [[0, '#05070F'], [0.6, '#121833'], [1, '#2A2444']],
  dawn: [[0, '#3A4466'], [0.55, '#C8847A'], [1, '#F2C48A']],
} as Record<string, [number, string][]>;
const LAND = {
  day: ['#B5A45E', '#8E8A44', '#6E7436', '#4E5A2A'],
  dusk: ['#8A4A2A', '#6A3A22', '#4A2A1A', '#2A160E'],
  night: ['#1A1C30', '#14162A', '#0E1020', '#080914'],
  dawn: ['#9A7A5A', '#7A6444', '#5A4E34', '#3A3424'],
} as Record<string, string[]>;

export const SteppeScene: React.FC<SceneProps & {time?: 'day' | 'dusk' | 'night' | 'dawn'; sun?: [number, number]; road?: boolean; horizon?: number; farLayer?: React.ReactNode; midLayer?: React.ReactNode; fgLayer?: React.ReactNode; wind?: number}> = ({
  frame, children, seed = 1, fg = false, time = 'dusk', sun, road, horizon = 1150, farLayer, midLayer, fgLayer, wind = 1, lx = -1,
}) => {
  const land = LAND[time];
  const night = time === 'night';
  const sx = sun?.[0] ?? 760;
  const sy = sun?.[1] ?? (night ? 360 : horizon - 90);
  return (
    <>
      <Layer depth={0.06}>
        <defs>
          <Grad id={`sky${time}`} stops={SKY[time] as any} />
          <radialGradient id={`sun${time}`}><stop offset="0" stopColor={night ? '#E8E4D0' : '#FFF2C0'} stopOpacity={1} /><stop offset="0.25" stopColor={night ? '#C8C8E0' : '#FFD27A'} stopOpacity={0.55} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={-300} y={-300} width={W + 600} height={horizon + 400} fill={`url(#sky${time})`} />
        {night && Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd(i * 3.3 + seed) * (W + 400) - 200} cy={rnd(i * 5.1 + seed) * (horizon - 100)} r={1.2 + rnd(i * 7 + seed) * 2.4} fill="#FFF2D8" opacity={0.35 + 0.65 * Math.abs(Math.sin(frame * 0.04 + i))} />)}
        <circle cx={sx} cy={sy} r={night ? 260 : 420} fill={`url(#sun${time})`} />
        <circle cx={sx} cy={sy} r={night ? 46 : 84} fill={night ? '#EDE8D4' : '#FFF0C0'} />
        {night && <g opacity={0.22} fill="#7A7A8A"><circle cx={sx - 12} cy={sy - 10} r={10} /><circle cx={sx + 14} cy={sy + 8} r={14} /><circle cx={sx + 8} cy={sy - 22} r={6} /></g>}
        {/* облака-полосы */}
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={((i * 370 + frame * (0.25 + i * 0.07) + seed * 90) % (W + 700)) - 350} cy={horizon - 420 + i * 96 - (i % 2) * 150} rx={280 - i * 30} ry={20 + i * 5} fill={night ? '#2A2A4A' : time === 'dusk' ? '#FFC07A' : '#FFF6E0'} opacity={night ? 0.5 : 0.42} style={{filter: 'blur(10px)'}} />
        ))}
      </Layer>
      <Layer depth={0.2} blur={4}>
        <path d={`M-300,${horizon + 10} C-100,${horizon - 70} 120,${horizon - 30} 300,${horizon - 60} C430,${horizon - 150} 520,${horizon - 150} 620,${horizon - 56} C800,${horizon - 30} 1000,${horizon - 90} ${W + 300},${horizon - 20} V${horizon + 200} H-300 Z`} fill={land[0]} />
        {farLayer}
      </Layer>
      <Layer depth={0.5} blur={1.5}>
        <path d={`M-300,${horizon + 40} C0,${horizon - 14} 300,${horizon + 30} 620,${horizon + 6} C860,${horizon - 12} 1000,${horizon + 30} ${W + 300},${horizon + 10} V${H + 300} H-300 Z`} fill={land[1]} />
        {Array.from({length: 40}).map((_, i) => {
          const x = rnd(i * 2.3 + seed) * (W + 500) - 250;
          const y = horizon + 40 + rnd(i * 4.1 + seed) * 150;
          const sw = Math.sin(frame * 0.06 * wind + i) * 8 * wind;
          return <path key={i} d={`M${x},${y} q${sw},-26 ${sw * 1.6 - 6},-44 M${x + 8},${y} q${sw},-22 ${sw * 1.6 + 8},-36`} stroke={shade(land[0], 0.25)} strokeWidth={3} fill="none" opacity={0.6} />;
        })}
        {midLayer}
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id={`gr${time}`} stops={[[0, land[2]], [1, land[3]]]} /></defs>
        <path d={`M-400,${horizon + 250} C0,${horizon + 210} 500,${horizon + 250} ${W + 400},${horizon + 216} V${H + 400} H-400 Z`} fill={`url(#gr${time})`} />
        {road && <path d={`M440,${horizon + 236} C470,1500 380,1700 200,${H + 300} H900 C760,1700 620,1500 560,${horizon + 236} Z`} fill={shade(land[1], 0.2)} opacity={0.75} />}
        {Array.from({length: 60}).map((_, i) => {
          const x = rnd(i * 1.7 + seed * 3) * (W + 700) - 350;
          const y = horizon + 300 + rnd(i * 6.3 + seed) * 560;
          const k = 0.7 + (y - horizon - 300) / 400;
          const sw = Math.sin(frame * 0.07 * wind + i * 1.3) * 10 * wind * k;
          return <path key={i} d={`M${x},${y} q${sw},${-34 * k} ${sw * 1.7 - 8},${-58 * k} M${x + 10 * k},${y} q${sw},${-30 * k} ${sw * 1.7 + 10},${-50 * k} M${x - 9 * k},${y} q${sw},${-22 * k} ${sw * 1.5 - 14},${-40 * k}`} stroke={i % 3 ? shade(land[1], 0.12) : shade(land[0], 0.2)} strokeWidth={3.5 * k} fill="none" strokeLinecap="round" opacity={0.75} />;
        })}
      </Layer>
      <Layer depth={1}>
        <PropDefs lx={lx} />
        {children}
      </Layer>
      {fg && (
        <Layer depth={1.8} blur={9}>
          {Array.from({length: 26}).map((_, i) => {
            const left = i % 2 === 0;
            const x = left ? rnd(i + seed) * 330 - 120 : W - rnd(i + seed) * 330 + 120;
            const sw = Math.sin(frame * 0.05 * wind + i) * 26 * wind;
            const h = 320 + rnd(i * 3 + seed) * 380;
            return <path key={i} d={`M${x},${H + 80} q${sw * 0.4},${-h * 0.6} ${sw + (left ? 40 : -40)},${-h}`} stroke={night ? '#04050b' : '#1c0d06'} strokeWidth={15 + rnd(i * 9) * 12} fill="none" strokeLinecap="round" />;
          })}
          {fgLayer}
        </Layer>
      )}
    </>
  );
};

/* ======================= НОЧНОЙ ЛАГЕРЬ (степь + шатры + костры) ======================= */
export const CampScene: React.FC<SceneProps & {fires?: number; firesLit?: number; horizon?: number; midLayer?: React.ReactNode}> = ({frame, children, seed = 2, fg = false, fires = 6, firesLit = 1, horizon = 1100, midLayer, lx = 1}) => (
  <SteppeScene frame={frame} seed={seed} time="night" fg={fg} horizon={horizon} sun={[250, 330]} wind={0.5} lx={lx}
    farLayer={
      <g>
        {Array.from({length: 9}).map((_, i) => <Tent key={i} x={-120 + i * 170 + rnd(i + seed) * 60} y={horizon - 4 + (i % 3) * 16} s={0.42 + (i % 3) * 0.08} col="#1B1E3C" trim="#6a6a8a" lit={i % 2 ? 0.6 * firesLit : 0} />)}
        {Array.from({length: fires}).map((_, i) => {
          const on = firesLit * fires > i ? 1 : 0;
          return <g key={i} opacity={on}><circle cx={-60 + i * (W + 200) / fires + rnd(i * 5 + seed) * 70} cy={horizon + 34 + (i % 2) * 30} r={36 * flicker(frame, i)} fill="#FF9A2E" opacity={0.6} style={{filter: 'blur(12px)'}} /><circle cx={-60 + i * (W + 200) / fires + rnd(i * 5 + seed) * 70} cy={horizon + 34 + (i % 2) * 30} r={7} fill="#FFE2A0" /></g>;
        })}
      </g>
    }
    midLayer={<g>
      <Tent x={110} y={horizon + 200} s={1.05} col="#24284A" trim="#8a6a3a" lit={0.55 * firesLit} />
      <Tent x={980} y={horizon + 180} s={0.9} col="#20244A" trim="#8a6a3a" lit={0.4 * firesLit} />
      {[330, 790].map((x, i) => <g key={x} transform={`translate(${x},${horizon + 196})`} stroke="#0c0d1c" strokeWidth={7} strokeLinecap="round"><path d={`M-34,0 L10,-190 M34,0 L-10,-190 M0,0 L${i ? -4 : 4},-200`} /><path d="M10,-190 l-4,-26 M-10,-190 l4,-26" stroke="#5a5a7a" strokeWidth={5} /></g>)}
      <ellipse cx={600} cy={horizon + 190} rx={54} ry={22} fill="#141630" /><ellipse cx={660} cy={horizon + 196} rx={40} ry={18} fill="#181a36" />
      {midLayer}
    </g>}
  >
    {children}
  </SteppeScene>
);

/* ======================= ПЕРГАМЕНТ: карта, схема, цифра ======================= */
export const ParchmentScene: React.FC<SceneProps & {tone?: string}> = ({frame, children, seed = 3, tone = '#E3CB96'}) => (
  <>
    <Layer depth={0.3} blur={8}>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#2A160C" />
      <rect x={-300} y={1500} width={W + 600} height={700} fill="#1A0C06" />
    </Layer>
    <Layer depth={1}>
      <PropDefs lx={-1} />
      <defs>
        <radialGradient id="parchG" cx="0.4" cy="0.38" r="0.8"><stop offset="0" stopColor={shade(tone, 0.25)} /><stop offset="0.7" stopColor={tone} /><stop offset="1" stopColor={shade(tone, -0.35)} /></radialGradient>
        <clipPath id="parchClip"><path d="M40,150 Q200,120 380,146 T760,138 T1046,160 L1052,1740 Q900,1770 700,1746 T330,1760 T36,1736 Z" /></clipPath>
      </defs>
      <g filter="url(#cutSoft)">
        <path d="M40,150 Q200,120 380,146 T760,138 T1046,160 L1052,1740 Q900,1770 700,1746 T330,1760 T36,1736 Z" fill="url(#parchG)" />
      </g>
      <g clipPath="url(#parchClip)">
        {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={rnd(i * 3 + seed) * W} cy={150 + rnd(i * 7 + seed) * 1560} rx={60 + rnd(i) * 130} ry={40 + rnd(i * 2) * 80} fill="#8A5A2A" opacity={0.07} />)}
        <path d="M70,186 H1010 V1706 H70 Z" fill="none" stroke="#6B4226" strokeWidth={5} opacity={0.5} />
        <path d="M86,202 H994 V1690 H86 Z" fill="none" stroke="#6B4226" strokeWidth={2} opacity={0.45} strokeDasharray="14 8" />
        {children}
      </g>
    </Layer>
  </>
);

/* ======================= ЗАЛ (замок, дворец, храм) ======================= */
export const HallScene: React.FC<SceneProps & {wall?: string; banner?: string}> = ({frame, children, seed = 4, fg = false, lx = -1, wall = '#4A3A30', banner = '#7A1E1A'}) => {
  const fl = flicker(frame, seed);
  return (
    <>
      <Layer depth={0.25} blur={6}>
        <defs><Grad id="hallW" stops={[[0, '#120a08'], [0.5, wall], [1, shade(wall, -0.5)]]} /></defs>
        <rect x={-300} y={-200} width={W + 600} height={H} fill="url(#hallW)" />
        {Array.from({length: 9}).map((_, r) => Array.from({length: 8}).map((_, c) => <rect key={r + '_' + c} x={-260 + c * 210 + (r % 2) * 105} y={r * 170} width={200} height={160} fill="none" stroke="#1a0f0a" strokeWidth={5} opacity={0.5} />))}
        {[250, 830].map((x) => (
          <g key={x}>
            <path d={`M${x - 100},1100 V520 Q${x},330 ${x + 100},520 V1100 Z`} fill="#F2B45A" opacity={0.75} />
            <path d={`M${x - 100},1100 V520 Q${x},330 ${x + 100},520 V1100 Z`} fill="none" stroke="#1a0f0a" strokeWidth={16} />
            <path d={`M${x},420 V1100 M${x - 100},760 H${x + 100}`} stroke="#1a0f0a" strokeWidth={10} />
          </g>
        ))}
        <path d="M440,300 H640 V900 L540,820 L440,900 Z" fill={banner} />
        <circle cx={540} cy={520} r={54} fill="none" stroke="#C9973A" strokeWidth={10} />
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        {[40, 1040].map((x) => <g key={x} filter="url(#cut)"><rect x={x - 60} y={-100} width={120} height={1700} fill={shade(wall, 0.12)} /><rect x={x - 80} y={1480} width={160} height={120} fill={shade(wall, 0.2)} /><rect x={x - 80} y={300} width={160} height={60} fill={shade(wall, 0.2)} /></g>)}
        {[lx < 0 ? 200 : 880].map((x) => <g key={x}><g filter="url(#cut)"><rect x={x - 8} y={1040} width={16} height={520} fill="#3A2A20" /><path d={`M${x - 60},1560 Q${x},1510 ${x + 60},1560 Z`} fill="#3A2A20" /><rect x={x - 16} y={960} width={32} height={84} rx={6} fill="#EFE6D2" /></g><Flame x={x} y={958} s={1.5} frame={frame} seed={seed} /></g>)}
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id="hallF" stops={[[0, '#3A2A22'], [1, '#120a08']]} /><radialGradient id="hallPool" cx={lx < 0 ? '0.2' : '0.8'} cy="0.05" r="0.8"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.45 * fl} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#hallF)" />
        {[0, 1, 2, 3, 4].map((r) => <path key={r} d={`M-400,${1570 + r * r * 22 + r * 30} H${W + 400}`} stroke="#0c0605" strokeWidth={4} opacity={0.6} />)}
        {Array.from({length: 11}).map((_, i) => <path key={i} d={`M${540 + (i - 5) * 150},1540 L${540 + (i - 5) * 420},${H + 300}`} stroke="#0c0605" strokeWidth={4} opacity={0.5} />)}
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#hallPool)" />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={14}><path d="M-260,-200 H300 Q160,400 40,900 Q-60,1300 -260,1500 Z" fill="#0c0605" opacity={0.92} /><circle cx={W - 80} cy={1720} r={64} fill="#FFB45A" opacity={0.2 * fl} /></Layer>}
    </>
  );
};

/* ======================= УЛИЦА / РЫНОК ======================= */
export const StreetScene: React.FC<SceneProps & {time?: 'day' | 'dusk' | 'night'; style?: 'europe' | 'east'}> = ({frame, children, seed = 5, fg = false, lx = -1, time = 'dusk', style = 'europe'}) => {
  const sky = SKY[time];
  const wallC = style === 'east' ? '#C8A56E' : '#8A7258';
  const dark = time === 'night' ? 0.55 : time === 'dusk' ? 0.25 : 0;
  return (
    <>
      <Layer depth={0.08}><defs><Grad id={`stsky${time}`} stops={sky as any} /></defs><rect x={-300} y={-300} width={W + 600} height={1700} fill={`url(#stsky${time})`} /></Layer>
      <Layer depth={0.3} blur={5}>
        {Array.from({length: 6}).map((_, i) => {
          const x = -200 + i * 250; const h = 520 + rnd(i + seed) * 360;
          return (
            <g key={i}>
              <rect x={x} y={1300 - h} width={240} height={h + 300} fill={shade(wallC, -0.25 - dark - (i % 2) * 0.1)} />
              {style === 'east' ? <path d={`M${x + 40},${1300 - h} q80,-150 160,0 Z`} fill={shade(wallC, -0.3 - dark)} /> : <path d={`M${x - 14},${1300 - h} L${x + 120},${1300 - h - 150} L${x + 254},${1300 - h} Z`} fill={shade('#6E3A26', -0.2 - dark)} />}
              {[0, 1].map((r) => [0, 1].map((c) => <rect key={r + '' + c} x={x + 44 + c * 96} y={1300 - h + 80 + r * 150} width={52} height={78} rx={style === 'east' ? 26 : 4} fill={rnd(i * 4 + r * 2 + c + seed) > 0.45 ? '#FFB45A' : '#1a0f0a'} opacity={0.85} />))}
            </g>
          );
        })}
      </Layer>
      <Layer depth={0.6} blur={2}>
        <PropDefs lx={lx} />
        {[80, 760].map((x, i) => (
          <g key={x} filter="url(#cut)">
            <rect x={x} y={1180} width={280} height={380} fill={shade('#6B4226', -dark)} />
            <path d={`M${x - 30},1180 L${x + 20},1040 H${x + 260} L${x + 310},1180 Z`} fill={i ? '#9A3324' : '#2F7F86'} />
            {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${x - 30 + k * 68},1180 L${x + 20 + k * 48},1040 h24 L${x + 4 + k * 68},1180 Z`} fill="#EFE6D2" opacity={0.85} />)}
            {[0, 1, 2, 3].map((k) => <circle key={k} cx={x + 50 + k * 60} cy={1170} r={24} fill={['#C9973A', '#9A3324', '#7C9A38', '#E2B85A'][k]} />)}
          </g>
        ))}
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id="stF" stops={[[0, shade('#8A7A66', -dark)], [1, shade('#3A2E26', -dark)]]} /></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#stF)" />
        {Array.from({length: 40}).map((_, i) => <ellipse key={i} cx={rnd(i * 2 + seed) * (W + 400) - 200} cy={1570 + rnd(i * 5 + seed) * 330} rx={44} ry={13} fill="#1a0f0a" opacity={0.22} />)}
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={13}><path d={`M${W + 260},-200 H${W - 240} Q${W - 100},500 ${W + 30},1000 Z`} fill="#0c0605" opacity={0.9} /><path d="M-260,1500 Q0,1560 260,1920 H-260 Z" fill="#0c0605" opacity={0.9} /></Layer>}
    </>
  );
};

/* ======================= ТЕМНИЦА / ПОДЗЕМЕЛЬЕ ======================= */
export const DungeonScene: React.FC<SceneProps> = ({frame, children, seed = 6, fg = false, lx = 1}) => {
  const fl = flicker(frame, seed);
  return (
    <>
      <Layer depth={0.25} blur={5}>
        <rect x={-300} y={-200} width={W + 600} height={H} fill="#1A1614" />
        {Array.from({length: 12}).map((_, r) => Array.from({length: 7}).map((_, c) => <rect key={r + '_' + c} x={-260 + c * 240 + (r % 2) * 120} y={r * 140 - 40} width={228} height={128} rx={14} fill={rnd(r * 9 + c + seed) > 0.5 ? '#2E2824' : '#262120'} />))}
        <g transform={`translate(${lx > 0 ? 780 : 300},420)`}>
          <rect x={-90} y={-110} width={180} height={220} rx={12} fill="#7A8CA8" opacity={0.75} />
          {[-45, 0, 45].map((x) => <rect key={x} x={x - 8} y={-116} width={16} height={232} fill="#0c0a09" />)}
        </g>
        <path d={`M${lx > 0 ? 690 : 210},310 l180,0 l${lx > 0 ? -460 : 460},1300 l-420,0 Z`} fill="#8AA0C8" opacity={0.1} />
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        <g transform={`translate(${lx > 0 ? 170 : 910},820)`}><g filter="url(#cut)"><path d="M-12,0 L12,0 L8,120 L-8,120 Z" fill="#3A2A20" /><path d="M-30,0 H30 L22,-34 H-22 Z" fill="#5A4636" /></g><Flame x={0} y={-30} s={1.6} frame={frame} seed={seed} /></g>
        {[0, 1, 2].map((i) => <path key={i} d={`M${420 + i * 30},200 q${Math.sin(frame * 0.03 + i) * 10},120 0,240`} stroke="#4A4642" strokeWidth={9} fill="none" strokeDasharray="22 10" />)}
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id="dnF" stops={[[0, '#2A2420'], [1, '#0c0a09']]} /><radialGradient id="dnPool" cx={lx > 0 ? '0.2' : '0.8'} cy="0" r="0.8"><stop offset="0" stopColor="#FF9A3C" stopOpacity={0.4 * fl} /><stop offset="1" stopColor="#FF9A3C" stopOpacity={0} /></radialGradient></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#dnF)" />
        {Array.from({length: 30}).map((_, i) => <path key={i} d={`M${rnd(i * 3 + seed) * W},${1580 + rnd(i * 5 + seed) * 300} l${30 + rnd(i) * 40},6`} stroke="#C8A56E" strokeWidth={3} opacity={0.35} />)}
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#dnPool)" />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={10}>{[-40, 150, 930, 1120].map((x) => <rect key={x} x={x - 22} y={-200} width={44} height={H + 400} fill="#050404" opacity={0.95} />)}</Layer>}
    </>
  );
};

/* ======================= КОРАБЛЬ / БЕРЕГ ======================= */
export const ShipScene: React.FC<SceneProps & {time?: 'day' | 'dusk' | 'night'}> = ({frame, children, seed = 7, fg = false, lx = -1, time = 'dusk'}) => {
  const sky = SKY[time];
  const sea = time === 'night' ? ['#0E1630', '#070B1A'] : time === 'dusk' ? ['#B5633A', '#3A2A3A'] : ['#5E93A0', '#2E5A6E'];
  const roll = Math.sin(frame * 0.035) * 1.6;
  return (
    <>
      <Layer depth={0.06}><defs><Grad id={`shsky${time}`} stops={sky as any} /></defs><rect x={-300} y={-300} width={W + 600} height={1500} fill={`url(#shsky${time})`} /><circle cx={300} cy={time === 'night' ? 380 : 900} r={time === 'night' ? 50 : 90} fill={time === 'night' ? '#EDE8D4' : '#FFF0C0'} /></Layer>
      <Layer depth={0.25} blur={4}>
        <defs><Grad id="sea" stops={[[0, sea[0]], [1, sea[1]]]} /></defs>
        <rect x={-300} y={1020} width={W + 600} height={900} fill="url(#sea)" />
        {Array.from({length: 26}).map((_, i) => <path key={i} d={`M${((rnd(i + seed) * (W + 500) + frame * (0.6 + rnd(i * 2) * 0.8)) % (W + 500)) - 250},${1050 + i * 22} q30,-10 60,0 t60,0`} stroke="#FFE2B0" strokeWidth={3} fill="none" opacity={0.25} />)}
        <path d="M700,1030 l120,-30 l60,-80 l20,80 l160,30 Z" fill="#1a0f0a" opacity={0.7} />
      </Layer>
      <Layer depth={0.6} blur={1.5}>
        <PropDefs lx={lx} />
        <g transform={`rotate(${roll} 540 1500)`}>
          <g filter="url(#cut)">
            <rect x={520} y={60} width={40} height={1500} fill="#4A2C18" />
            <path d={`M130,300 Q${540 + Math.sin(frame * 0.05) * 30},520 130,980 L950,980 Q${1000 + Math.sin(frame * 0.05) * 30},640 950,300 Z`} fill="#E2D2A8" />
            {[420, 560, 700, 840].map((y) => <path key={y} d={`M150,${y} H940`} stroke="#B5642A" strokeWidth={22} opacity={0.75} />)}
            <rect x={100} y={280} width={880} height={30} rx={10} fill="#4A2C18" />
          </g>
          {[[130, 300, -260, 1560], [950, 300, 1340, 1560], [540, 80, -260, 1300], [540, 80, 1340, 1300]].map((l, i) => <path key={i} d={`M${l[0]},${l[1]} L${l[2]},${l[3]}`} stroke="#2A1A10" strokeWidth={6} />)}
        </g>
      </Layer>
      <Layer depth={0.9}>
        <g transform={`rotate(${roll} 540 1500)`}>
          <defs><Grad id="deck" stops={[[0, '#7A5230'], [1, '#2A160C']]} /></defs>
          <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#deck)" />
          {Array.from({length: 13}).map((_, i) => <path key={i} d={`M${540 + (i - 6) * 130},1540 L${540 + (i - 6) * 360},${H + 300}`} stroke="#1a0f0a" strokeWidth={5} opacity={0.5} />)}
          <path d={`M-400,1420 H${W + 400} V1470 H-400 Z`} fill="#4A2C18" />
          {Array.from({length: 12}).map((_, i) => <rect key={i} x={-300 + i * 150} y={1460} width={24} height={90} fill="#3A2012" />)}
        </g>
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} /><g transform={`rotate(${roll} 540 1500)`}>{children}</g></Layer>
      {fg && <Layer depth={1.7} blur={12}><path d="M-200,-200 L260,1920 H-260 Z" fill="#0c0605" opacity={0.85} /><path d={`M${W - 180},-200 q-40,1000 200,1700`} stroke="#0c0605" strokeWidth={36} fill="none" /></Layer>}
    </>
  );
};

/* ======================= МАСТЕРСКАЯ / КУЗНИЦА / ЛАБОРАТОРИЯ ======================= */
export const WorkshopScene: React.FC<SceneProps> = ({frame, children, seed = 8, fg = false, lx = 1}) => {
  const fl = flicker(frame, seed);
  const fx = lx > 0 ? 860 : 220;
  return (
    <>
      <Layer depth={0.25} blur={5}>
        <defs><Grad id="wsW" stops={[[0, '#140c08'], [0.5, '#4A3220'], [1, '#22140c']]} /></defs>
        <rect x={-300} y={-200} width={W + 600} height={H} fill="url(#wsW)" />
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={-260 + i * 180} y={-200} width={12} height={H} fill="#0c0605" opacity={0.5} />)}
        {[360, 620].map((y) => <g key={y}><rect x={120} y={y} width={560} height={22} fill="#2A1A10" />{Array.from({length: 7}).map((_, i) => <rect key={i} x={140 + i * 76} y={y - 50 - rnd(i + y) * 60} width={46} height={50 + rnd(i + y) * 60} rx={8} fill={['#7A5A3A', '#2F7F86', '#9A3324', '#C9973A'][i % 4]} opacity={0.8} />)}</g>)}
        <g transform={`translate(${fx},1000)`}><path d="M-190,560 V-140 Q0,-300 190,-140 V560 Z" fill="#2A1A14" /><path d="M-120,560 V60 Q0,-60 120,60 V560 Z" fill="#0c0605" /><ellipse cx={0} cy={440} rx={110} ry={90} fill="#FF7A1E" opacity={0.75 * fl} style={{filter: 'blur(20px)'}} /></g>
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        <Campfire x={fx} y={1480} s={1.1} frame={frame} seed={seed} />
        <g filter="url(#cut)" transform={`translate(${lx > 0 ? 250 : 830},0)`}>
          <rect x={-200} y={1330} width={400} height={40} fill="#6B4226" /><rect x={-180} y={1370} width={30} height={200} fill="#4A2C18" /><rect x={150} y={1370} width={30} height={200} fill="#4A2C18" />
          <path d="M-60,1330 q0,-70 40,-70 q40,0 40,70 Z" fill="#8A8E92" /><rect x={60} y={1290} width={90} height={40} rx={8} fill="#C9973A" />
        </g>
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id="wsF" stops={[[0, '#3A2A1E'], [1, '#100806']]} /><radialGradient id="wsPool" cx={lx > 0 ? '0.8' : '0.2'} cy="0" r="0.8"><stop offset="0" stopColor="#FF8A2E" stopOpacity={0.5 * fl} /><stop offset="1" stopColor="#FF8A2E" stopOpacity={0} /></radialGradient></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#wsF)" />
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#wsPool)" />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={13}><path d="M-260,1300 Q100,1420 300,1920 H-260 Z" fill="#070403" opacity={0.92} /><path d={`M${W + 260},-200 H${W - 160} Q${W - 60},300 ${W + 40},700 Z`} fill="#070403" opacity={0.9} /></Layer>}
    </>
  );
};
