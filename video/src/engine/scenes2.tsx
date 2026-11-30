import React from 'react';
import {Layer, Flame} from './Stage';
import {W, H, rnd, noise1, shade, flicker} from './util';
import {PropDefs} from './props';

/* Вторая часть библиотеки сцен: Древний Египет (5 сцен), античный форум, салон XVIII–XIX века.
   Устройство то же, что в scenes.tsx: небо/стена (размыто) → средний план с крупными деталями и орнаментом →
   пол со световым пятном → главный слой (children) → тёмный размытый передний план. Пол кукол y ≈ 1620–1760. */

type SceneProps = {frame: number; children?: React.ReactNode; seed?: number; fg?: boolean; lx?: number};
type Time = 'day' | 'dusk' | 'night';

const Grad: React.FC<{id: string; stops: [number, string, number?][]; dir?: 'v' | 'h'}> = ({id, stops, dir = 'v'}) => (
  <linearGradient id={id} x1="0" y1="0" x2={dir === 'h' ? '1' : '0'} y2={dir === 'h' ? '0' : '1'}>
    {stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}
  </linearGradient>
);
const EG_SKY: Record<Time, [number, string][]> = {
  day: [[0, '#5E93A8'], [0.6, '#C9D2B0'], [1, '#F3DDA0']],
  dusk: [[0, '#3A2A4E'], [0.45, '#B5522E'], [0.8, '#F0943A'], [1, '#F8C864']],
  night: [[0, '#05070F'], [0.6, '#141a36'], [1, '#2E2848']],
};
const DARK: Record<Time, number> = {day: 0, dusk: 0.22, night: 0.6};
const tone = (c: string, t: Time, extra = 0) => (t === 'night' ? shade(shade(c, -0.55 - extra), 0) : shade(c, -DARK[t] - extra));

const Sky: React.FC<{id: string; time: Time; frame: number; seed: number; sun?: [number, number]; h?: number}> = ({id, time, frame, seed, sun, h = 1500}) => {
  const night = time === 'night';
  const sx = sun?.[0] ?? 760, sy = sun?.[1] ?? (night ? 340 : time === 'dusk' ? 1000 : 520);
  return (
    <Layer depth={0.06}>
      <defs>
        <Grad id={id} stops={EG_SKY[time] as any} />
        <radialGradient id={id + 's'}><stop offset="0" stopColor={night ? '#E8E4D0' : '#FFF2C0'} /><stop offset="0.25" stopColor={night ? '#C8C8E0' : '#FFD27A'} stopOpacity={0.55} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={`url(#${id})`} />
      {night && Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd(i * 3.3 + seed) * (W + 400) - 200} cy={rnd(i * 5.1 + seed) * (h - 400)} r={1.2 + rnd(i * 7 + seed) * 2.4} fill="#FFF2D8" opacity={0.35 + 0.65 * Math.abs(Math.sin(frame * 0.04 + i))} />)}
      <circle cx={sx} cy={sy} r={night ? 260 : 420} fill={`url(#${id}s)`} />
      <circle cx={sx} cy={sy} r={night ? 46 : 84} fill={night ? '#EDE8D4' : '#FFF0C0'} />
    </Layer>
  );
};

/* иероглифическая строка: 8 знаков-заготовок, цвет и размер задаются */
const GLYPH: [string, boolean][] = [
  ['M-10,0 Q0,-12 10,0 Q0,12 -10,0 Z', true], ['M-10,8 L-4,-6 Q0,-14 6,-8 L12,-10 L8,-4 L10,8 Z', true],
  ['M-12,0 l4,-6 l4,6 l4,-6 l4,6 l4,-6 l4,6', false], ['M0,-12 a5,5 0 1 0 0.1,0 M0,-2 V12 M-8,2 H8', false],
  ['M-3,12 V-10 Q4,-14 6,-6 Q2,-4 -3,-6', false], ['M-8,-8 H8 V8 H-8 Z', true], ['M0,-9 a9,9 0 1 0 0.1,0', true], ['M-10,8 Q0,-14 10,8 Z', true],
];
export const Glyphs: React.FC<{x: number; y: number; n: number; s?: number; col?: string; seed?: number; vertical?: boolean; gap?: number}> = ({x, y, n, s = 1, col = '#3A2012', seed = 0, vertical, gap = 34}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const [d, fill] = GLYPH[Math.floor(rnd(i * 7.3 + seed) * GLYPH.length)];
      return <path key={i} d={d} transform={`translate(${x + (vertical ? 0 : i * gap * s)},${y + (vertical ? i * gap * s : 0)}) scale(${s})`} fill={fill ? col : 'none'} stroke={col} strokeWidth={fill ? 0 : 3} strokeLinecap="round" />;
    })}
  </g>
);
/* фигурка со стенной росписи: красно-охристое тело, белая юбка, чёрные волосы, рука с дарами */
const WallFigure: React.FC<{x: number; y: number; s?: number; flip?: boolean; skin?: string; i?: number}> = ({x, y, s = 1, flip, skin = '#B5522E', i = 0}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M-14,-150 L16,-150 L20,-96 L-18,-96 Z" fill={skin} />
    <path d="M-20,-96 L22,-96 L30,-30 L-28,-30 Z" fill="#EDE4CF" />
    <path d="M-20,-30 L-8,-30 L-10,40 L-24,40 Z M8,-30 L22,-30 L28,40 L12,40 Z" fill={skin} />
    <circle cx={2} cy={-172} r={20} fill={skin} /><path d="M-18,-176 Q0,-204 20,-180 L18,-150 L-12,-150 Z" fill="#1A120C" /><circle cx={12} cy={-172} r={3} fill="#1A120C" />
    <path d={i % 2 ? 'M14,-140 L62,-150 L62,-138 L14,-124 Z' : 'M14,-140 L54,-176 L62,-168 L16,-122 Z'} fill={skin} />
    {i % 2 ? <path d="M58,-166 h26 l-4,26 h-18 Z" fill="#C9973A" /> : <path d="M50,-184 l10,-26 l10,26 Z" fill="#6E8A3A" />}
    <path d="M-14,-150 Q0,-136 16,-150" stroke="#2B4E8C" strokeWidth={7} fill="none" />
  </g>
);
const Palm: React.FC<{x: number; y: number; s?: number; frame: number; col?: string; i?: number}> = ({x, y, s = 1, frame, col = '#3E5A2A', i = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-9,0 Q-20,-140 4,-300 L20,-300 Q0,-140 11,0 Z" fill={shade('#6B4226', -0.2)} />
    {[-70, -40, -10, 20, 50, 80, 110].map((a, k) => <path key={k} d="M0,0 Q70,-50 150,10 Q70,-18 0,0 Z" fill={k % 2 ? col : shade(col, 0.18)} transform={`translate(12,-300) rotate(${a - 110 + Math.sin(frame * 0.04 + k + i) * 4})`} />)}
    <circle cx={8} cy={-292} r={10} fill="#8A5A2A" /><circle cx={20} cy={-286} r={9} fill="#7A4A1E" />
  </g>
);

/* ======================= ЕГИПЕТ 1: БЕРЕГ НИЛА, СКАЛЫ, ПУСТЫНЯ ======================= */
export const NileScene: React.FC<SceneProps & {time?: Time; pyramids?: boolean; horizon?: number; midLayer?: React.ReactNode; sun?: [number, number]}> = ({frame, children, seed = 11, fg = false, lx = -1, time = 'day', pyramids, horizon = 1120, midLayer, sun}) => {
  const cliff = tone('#C98A4A', time), cliffSh = tone('#8A5230', time), sand = tone('#D9B36A', time), sand2 = tone('#B88A44', time);
  return (
    <>
      <Sky id={`nile${time}`} time={time} frame={frame} seed={seed} sun={sun} h={horizon + 200} />
      <Layer depth={0.2} blur={4}>
        {/* фиванские скалы: ступенчатые уступы с тенями-расселинами */}
        <path d={`M-300,${horizon} L-300,${horizon - 300} L-120,${horizon - 330} L-60,${horizon - 400} L140,${horizon - 420} L200,${horizon - 350} L360,${horizon - 366} L420,${horizon - 300} L560,${horizon - 310} L640,${horizon - 250} L${W + 300},${horizon - 270} L${W + 300},${horizon} Z`} fill={cliff} />
        {[-200, -40, 150, 300, 470, 700, 900].map((x, i) => <path key={i} d={`M${x},${horizon - 240 - rnd(i + seed) * 120} l${20 + rnd(i) * 30},${130 + rnd(i * 2) * 90} l-36,${20} Z`} fill={cliffSh} opacity={0.75} />)}
        {[0, 1, 2].map((i) => <path key={i} d={`M-300,${horizon - 80 - i * 70} Q300,${horizon - 100 - i * 70} ${W + 300},${horizon - 70 - i * 70}`} stroke={cliffSh} strokeWidth={5} fill="none" opacity={0.35} />)}
        {pyramids && [[760, 300, 1], [940, 210, 0.8]].map(([x, h, k], i) => <g key={i}><path d={`M${x - h * 0.8},${horizon - 10} L${x},${horizon - 10 - h} L${x + h * 0.8},${horizon - 10} Z`} fill={shade(sand, 0.1)} /><path d={`M${x},${horizon - 10 - h} L${x + h * 0.8},${horizon - 10} L${x + h * 0.2},${horizon - 10} Z`} fill={cliffSh} opacity={0.7} /></g>)}
      </Layer>
      <Layer depth={0.5} blur={1.5}>
        <PropDefs lx={lx} />
        <path d={`M-300,${horizon + 6} H${W + 300} V${horizon + 60} H-300 Z`} fill={tone('#6E8A3A', time)} />
        <path d={`M-300,${horizon + 50} C100,${horizon + 30} 500,${horizon + 70} ${W + 300},${horizon + 40} V${horizon + 190} H-300 Z`} fill={time === 'night' ? '#22346A' : time === 'dusk' ? '#7A5A6E' : '#3E8C96'} />
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${rnd(i + seed) * W},${horizon + 76 + (i % 4) * 26} q30,-8 60,0 t60,0`} stroke="#FFF2C0" strokeWidth={3.5} fill="none" opacity={0.4} transform={`translate(${Math.sin(frame * 0.05 + i) * 14},0)`} />)}
        {[60, 250, 830, 1010].map((x, i) => <Palm key={x} x={x} y={horizon + 30} s={0.6 + (i % 2) * 0.16} frame={frame} col={tone('#3E5A2A', time)} i={i} />)}
        <g transform={`translate(${520 + Math.sin(frame * 0.02) * 30},${horizon + 110})`}><path d="M-90,0 Q0,34 90,0 L70,-8 H-70 Z" fill={tone('#6B4226', time)} /><rect x={-3} y={-110} width={6} height={104} fill={tone('#4A2C18', time)} /><path d="M3,-106 L60,-20 L3,-20 Z" fill={tone('#EDE4CF', time)} /></g>
        {midLayer}
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id={`nsand${time}`} stops={[[0, sand], [1, sand2]]} /></defs>
        <path d={`M-400,${horizon + 180} C0,${horizon + 150} 500,${horizon + 200} ${W + 400},${horizon + 160} V${H + 400} H-400 Z`} fill={`url(#nsand${time})`} />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M-300,${horizon + 260 + i * 78} C200,${horizon + 230 + i * 78} 600,${horizon + 290 + i * 78} ${W + 300},${horizon + 250 + i * 78}`} stroke={shade(sand2, -0.2)} strokeWidth={4} fill="none" opacity={0.3} />)}
        {Array.from({length: 16}).map((_, i) => <ellipse key={i} cx={rnd(i * 2 + seed) * (W + 300) - 150} cy={horizon + 280 + rnd(i * 5 + seed) * 560} rx={14 + rnd(i) * 26} ry={8 + rnd(i * 3) * 10} fill={shade(sand2, -0.35)} opacity={0.5} />)}
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.8} blur={9}>{Array.from({length: 14}).map((_, i) => { const left = i % 2 === 0; const x = left ? rnd(i + seed) * 220 - 100 : W - rnd(i + seed) * 220 + 100; const sw = Math.sin(frame * 0.05 + i) * 18; const h = 380 + rnd(i * 3 + seed) * 420; return <g key={i}><path d={`M${x},${H + 80} q${sw * 0.4},${-h * 0.6} ${sw},${-h}`} stroke={time === 'night' ? '#04050b' : '#2A1A0C'} strokeWidth={13} fill="none" strokeLinecap="round" /><ellipse cx={x + sw} cy={H + 80 - h} rx={34} ry={20} fill={time === 'night' ? '#04050b' : '#2A1A0C'} /></g>; })}</Layer>}
    </>
  );
};

/* ======================= ЕГИПЕТ 2: ГРОБНИЦА С РОСПИСЬЮ ======================= */
export const TombScene: React.FC<SceneProps & {sarcophagus?: boolean}> = ({frame, children, seed = 12, fg = false, lx = -1, sarcophagus}) => {
  const fl = flicker(frame, seed);
  const lampX = lx < 0 ? 170 : 910;
  return (
    <>
      <Layer depth={0.25} blur={5}>
        <defs><Grad id="tombW" stops={[[0, '#2A1A10'], [0.5, '#C89A52'], [1, '#6B4A26']]} /><radialGradient id="tombGlow" cx={lx < 0 ? '0.18' : '0.82'} cy="0.5" r="0.8"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.6 * fl} /><stop offset="1" stopColor="#1a0a04" stopOpacity={0.55} /></radialGradient></defs>
        <rect x={-300} y={-200} width={W + 600} height={H} fill="url(#tombW)" />
        {/* звёздный потолок и фриз */}
        <rect x={-300} y={-200} width={W + 600} height={420} fill="#1E2C5A" />
        {Array.from({length: 60}).map((_, i) => <path key={i} d="M0,-9 L3,-3 L9,-3 L4,2 L6,9 L0,5 L-6,9 L-4,2 L-9,-3 L-3,-3 Z" fill="#E2B85A" transform={`translate(${rnd(i * 3 + seed) * (W + 400) - 200},${rnd(i * 7 + seed) * 380 - 180}) scale(0.9)`} />)}
        {Array.from({length: 26}).map((_, i) => <path key={i} d={`M${-260 + i * 64},300 q32,-90 64,0 Z`} fill={['#B5452A', '#2B4E8C', '#2F8F86'][i % 3]} />)}
        <rect x={-300} y={296} width={W + 600} height={18} fill="#C9973A" />
        {/* два регистра росписи: процессия и столбцы знаков */}
        {[420, 800].map((y0, r) => (
          <g key={r}>
            <rect x={-300} y={y0 - 40} width={W + 600} height={330} fill="#E3C98C" opacity={0.85} />
            <rect x={-300} y={y0 + 286} width={W + 600} height={12} fill="#3A2012" />
            {Array.from({length: 7}).map((_, i) => <WallFigure key={i} x={-120 + i * 210 + r * 90} y={y0 + 240} s={1.08} flip={r === 1} i={i + r} skin={i % 3 === 2 ? '#C8963A' : '#B5522E'} />)}
            {Array.from({length: 7}).map((_, i) => <Glyphs key={'g' + i} x={-30 + i * 210 + r * 90} y={y0} n={6} s={0.9} vertical col="#3A2012" seed={i * 5 + r * 31 + seed} />)}
          </g>
        ))}
        {/* ложная дверь в центре */}
        <g transform="translate(540,1160)"><rect x={-150} y={-10} width={300} height={400} fill="#8A5A2A" /><rect x={-110} y={30} width={220} height={360} fill="#C9973A" /><rect x={-64} y={74} width={128} height={316} fill="#2A1A10" /><path d="M-150,-10 H150 L170,-50 H-170 Z" fill="#B5452A" /></g>
        <rect x={-300} y={-200} width={W + 600} height={H} fill="url(#tombGlow)" />
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        {[40, 1040].map((x, k) => (
          <g key={x} filter="url(#cut)">
            <rect x={x - 70} y={-100} width={140} height={1700} fill="#D8B878" />
            {[200, 520, 840, 1160].map((y, i) => <g key={y}><rect x={x - 70} y={y} width={140} height={26} fill={['#B5452A', '#2B4E8C'][i % 2]} /><rect x={x - 70} y={y + 34} width={140} height={10} fill="#C9973A" /></g>)}
            <Glyphs x={x} y={280} n={6} s={1.3} vertical col="#6B4226" seed={k * 9 + seed} gap={36} />
            <Glyphs x={x} y={900} n={6} s={1.3} vertical col="#6B4226" seed={k * 13 + seed} gap={36} />
          </g>
        ))}
        {sarcophagus && <g filter="url(#cut)" transform="translate(560,1470)"><path d="M-300,90 L-270,-50 Q0,-110 270,-50 L300,90 Z" fill="#C9973A" /><path d="M-240,-44 Q0,-96 240,-44" stroke="#2B4E8C" strokeWidth={16} fill="none" /><path d="M-250,10 H250 M-262,50 H262" stroke="#B5452A" strokeWidth={10} /><ellipse cx={-180} cy={-52} rx={52} ry={40} fill="#E2B85A" /></g>}
        <g transform={`translate(${lampX},0)`}>
          <g filter="url(#cut)"><path d="M-9,1150 L9,1150 L14,1560 L-14,1560 Z" fill="#8A5E1E" /><path d="M-60,1560 Q0,1512 60,1560 Z" fill="#8A5E1E" /><path d="M-56,1120 Q0,1180 56,1120 L44,1112 H-44 Z" fill="#C9973A" /></g>
          <Flame x={0} y={1114} s={1.5} frame={frame} seed={seed} />
        </g>
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id="tombF" stops={[[0, '#7A5A34'], [1, '#1E1208']]} /><radialGradient id="tombPool" cx={lx < 0 ? '0.2' : '0.8'} cy="0.08" r="0.8"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.5 * fl} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#tombF)" />
        {[0, 1, 2, 3].map((r) => <path key={r} d={`M-400,${1580 + r * r * 26 + r * 34} H${W + 400}`} stroke="#1a0f08" strokeWidth={4} opacity={0.5} />)}
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${540 + (i - 4) * 180},1540 L${540 + (i - 4) * 470},${H + 300}`} stroke="#1a0f08" strokeWidth={4} opacity={0.4} />)}
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#tombPool)" />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={13}><path d="M-260,-200 H260 Q120,200 150,600 Q60,1100 -260,1400 Z" fill="#0c0604" opacity={0.94} /><path d={`M${W + 260},-200 H${W - 160} Q${W - 40},300 ${W - 90},700 Q${W},1000 ${W + 260},1200 Z`} fill="#0c0604" opacity={0.92} /></Layer>}
    </>
  );
};

/* ======================= ЕГИПЕТ 3: ХРАМ — ПИЛОН И ДВОР ======================= */
export const TempleScene: React.FC<SceneProps & {time?: Time; sun?: [number, number]}> = ({frame, children, seed = 13, fg = false, lx = -1, time = 'day', sun}) => {
  const stone = tone('#DCC08A', time), stoneSh = tone('#A8844E', time), paint = (c: string) => tone(c, time, 0.05);
  return (
    <>
      <Sky id={`temple${time}`} time={time} frame={frame} seed={seed} sun={sun ?? [540, time === 'night' ? 300 : 700]} h={1500} />
      <Layer depth={0.22} blur={4}>
        {/* два пилона с воротами, карнизом, рельефами и флагштоками */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(540,0) scale(${s},1)`}>
            <path d="M110,1540 L140,380 L560,380 L620,1540 Z" fill={stone} />
            <path d="M130,380 H570 L590,330 H110 Z" fill={stoneSh} />
            <path d="M140,430 H560" stroke={paint('#B5452A')} strokeWidth={16} /><path d="M142,470 H558" stroke={paint('#2B4E8C')} strokeWidth={10} />
            <g opacity={0.5}><WallFigure x={330} y={1180} s={3} skin={stoneSh} flip={s < 0} /></g>
            <Glyphs x={200} y={560} n={9} s={1.5} vertical col={stoneSh} seed={seed + s} gap={40} />
            <rect x={470} y={120} width={14} height={1420} fill={tone('#6B4226', time)} />
            <path d={`M484,130 q${50 + Math.sin(frame * 0.08 + s) * 14},16 96,${Math.sin(frame * 0.1) * 10} l-8,40 q-46,-12 -88,6 Z`} fill={paint(s > 0 ? '#B5452A' : '#2B4E8C')} />
          </g>
        ))}
        <path d="M430,1540 V760 H650 V1540 Z" fill={tone('#3A2A1A', time, 0.2)} />
        <path d="M410,760 H670 L690,700 H390 Z" fill={stoneSh} /><circle cx={540} cy={730} r={22} fill={paint('#C9973A')} /><path d="M470,730 q35,-22 70,0 q35,-22 70,0" stroke={paint('#C9973A')} strokeWidth={8} fill="none" />
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        {[60, 1020].map((x, k) => (
          <g key={x} filter="url(#cut)">
            <path d={`M${x - 56},1560 L${x - 50},420 H${x + 50} L${x + 56},1560 Z`} fill={stone} />
            <path d={`M${x - 50},420 C${x - 110},330 ${x - 96},260 ${x - 76},240 H${x + 76} C${x + 96},260 ${x + 110},330 ${x + 50},420 Z`} fill={paint('#6E8A3A')} />
            {[-50, -18, 14, 46].map((dx) => <path key={dx} d={`M${x + dx},412 Q${x + dx * 1.7},330 ${x + dx * 1.5},250`} stroke={paint('#C9973A')} strokeWidth={6} fill="none" />)}
            <rect x={x - 84} y={200} width={168} height={44} fill={stoneSh} />
            {[520, 560, 1380].map((y, i) => <rect key={y} x={x - 54} y={y} width={108} height={22} fill={paint(['#B5452A', '#2B4E8C', '#B5452A'][i])} />)}
            <Glyphs x={x} y={660} n={12} s={1.4} vertical col={stoneSh} seed={k * 7 + seed} gap={38} />
          </g>
        ))}
        <g filter="url(#cut)" transform="translate(800,0)"><path d="M-30,1560 L-22,620 L0,560 L22,620 L30,1560 Z" fill={tone('#C8A86A', time)} /><path d="M-22,620 L0,560 L22,620 Z" fill={paint('#E2B85A')} /><Glyphs x={0} y={700} n={16} s={1.1} vertical col={stoneSh} seed={seed + 40} gap={46} /></g>
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id={`tmplF${time}`} stops={[[0, tone('#D8BE8C', time)], [1, tone('#8A6A3E', time)]]} /></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill={`url(#tmplF${time})`} />
        {[0, 1, 2, 3].map((r) => <path key={r} d={`M-400,${1580 + r * r * 26 + r * 34} H${W + 400}`} stroke={tone('#6B4A26', time)} strokeWidth={4} opacity={0.5} />)}
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${540 + (i - 4) * 180},1540 L${540 + (i - 4) * 470},${H + 300}`} stroke={tone('#6B4A26', time)} strokeWidth={4} opacity={0.4} />)}
        <path d={`M-400,1532 H${W + 400} V1550 H-400 Z`} fill="#1a0f08" opacity={0.45} />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={13}><path d="M-260,-200 H130 L170,1920 H-260 Z" fill="#150c06" opacity={0.92} /><path d={`M${W + 260},1500 Q${W - 100},1560 ${W - 260},1920 H${W + 260} Z`} fill="#150c06" opacity={0.9} /></Layer>}
    </>
  );
};

/* ======================= ЕГИПЕТ 4: ПОСЁЛОК МАСТЕРОВ (дома из сырца) ======================= */
export const VillageScene: React.FC<SceneProps & {time?: Time; sun?: [number, number]}> = ({frame, children, seed = 14, fg = false, lx = -1, time = 'day', sun}) => {
  const mud = tone('#C8A070', time), mudSh = tone('#8E6A40', time), white = tone('#EDE4CF', time), night = time === 'night';
  const House: React.FC<{x: number; w: number; h: number; k: number}> = ({x, w, h, k}) => (
    <g filter="url(#cut)">
      <rect x={x} y={1560 - h} width={w} height={h} fill={k % 2 ? mud : shade(mud, 0.08)} />
      <rect x={x - 10} y={1560 - h - 16} width={w + 20} height={22} fill={mudSh} />
      {Array.from({length: Math.floor(w / 70)}).map((_, i) => <rect key={i} x={x + 26 + i * 70} y={1560 - h - 4} width={16} height={26} rx={8} fill={tone('#6B4226', time)} />)}
      {Array.from({length: Math.floor(h / 56)}).map((_, r) => <path key={r} d={`M${x},${1560 - h + 40 + r * 56} H${x + w}`} stroke={mudSh} strokeWidth={3} opacity={0.35} strokeDasharray="60 8" strokeDashoffset={r * 34} />)}
      <rect x={x + w * 0.5 - 62} y={1560 - 260} width={124} height={260} fill={tone('#B5452A', time)} /><rect x={x + w * 0.5 - 46} y={1560 - 240} width={92} height={240} fill={night ? '#FFB45A' : '#2A1A10'} opacity={night ? 0.85 : 1} />
      <rect x={x + w * 0.5 - 72} y={1560 - 284} width={144} height={28} fill={white} />
      {[0.16, 0.84].map((t) => <rect key={t} x={x + w * t - 20} y={1560 - h + 70} width={40} height={30} fill={night && k % 2 ? '#FFB45A' : '#2A1A10'} />)}
      <rect x={x} y={1560 - 70} width={w} height={70} fill={white} opacity={0.5} />
    </g>
  );
  return (
    <>
      <Sky id={`vil${time}`} time={time} frame={frame} seed={seed} sun={sun} h={1500} />
      <Layer depth={0.22} blur={4}>
        <path d={`M-300,1300 L-300,760 L-80,720 L0,640 L220,620 L300,700 L520,690 L600,760 L${W + 300},730 V1300 Z`} fill={tone('#C98A4A', time)} />
        {[-160, 60, 260, 480, 720, 940].map((x, i) => <path key={i} d={`M${x},${760 + rnd(i + seed) * 80} l30,180 l-40,10 Z`} fill={tone('#8A5230', time)} opacity={0.7} />)}
        {Array.from({length: 7}).map((_, i) => <g key={i}><rect x={-240 + i * 220} y={1010 - (i % 3) * 40} width={200} height={300 + (i % 3) * 40} fill={shade(mud, -0.18 - (i % 2) * 0.06)} /><rect x={-240 + i * 220 + 80} y={1150} width={40} height={90} fill={night ? '#FFB45A' : '#2A1A10'} opacity={0.8} /></g>)}
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        <House x={-80} w={430} h={620} k={0} />
        <House x={720} w={460} h={540} k={1} />
        {/* навес и лестница */}
        <g filter="url(#cut)"><path d="M330,1090 L700,1060 L716,1090 L346,1124 Z" fill={tone('#B5452A', time)} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${360 + i * 90},${1088 - i * 7} l40,-4 l14,30 l-40,4 Z`} fill={white} opacity={0.8} />)}<rect x={690} y={1070} width={12} height={490} fill={tone('#6B4226', time)} /></g>
        <g filter="url(#cut)" transform="translate(380,0)"><path d="M0,1560 L40,940 M70,1560 L110,940" stroke={tone('#6B4226', time)} strokeWidth={12} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${6 + i * 6},${1480 - i * 96} h70`} stroke={tone('#6B4226', time)} strokeWidth={10} />)}</g>
        {[[560, 1.2], [640, 0.9]].map(([x, s], i) => <g key={i} filter="url(#cut)" transform={`translate(${x},1560) scale(${s})`}><path d="M-34,0 C-60,-50 -50,-110 -22,-130 L-26,-150 H26 L22,-130 C50,-110 60,-50 34,0 Z" fill={tone(i ? '#B5642A' : '#C8783A', time)} /><path d="M-44,-70 Q0,-56 44,-70" stroke={tone('#6B4226', time)} strokeWidth={5} fill="none" /></g>)}
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id={`vilF${time}`} stops={[[0, tone('#D0AC72', time)], [1, tone('#8A6638', time)]]} /></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill={`url(#vilF${time})`} />
        {Array.from({length: 34}).map((_, i) => <ellipse key={i} cx={rnd(i * 2 + seed) * (W + 400) - 200} cy={1570 + rnd(i * 5 + seed) * 330} rx={36} ry={10} fill="#3A2412" opacity={0.16} />)}
        <path d={`M-400,1532 H${W + 400} V1552 H-400 Z`} fill="#1a0f08" opacity={0.45} />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={13}><path d={`M${W + 260},-200 H${W - 200} L${W - 150},1920 H${W + 260} Z`} fill="#150c06" opacity={0.92} /><path d="M-260,1560 Q-40,1500 60,1640 Q160,1800 120,1920 H-260 Z" fill="#150c06" opacity={0.9} /></Layer>}
    </>
  );
};

/* ======================= ЕГИПЕТ 5: АМБАРЫ (купола-зернохранилища) ======================= */
export const GranaryScene: React.FC<SceneProps & {time?: Time; sun?: [number, number]; empty?: boolean}> = ({frame, children, seed = 15, fg = false, lx = -1, time = 'day', sun, empty}) => {
  const white = tone('#EDE2C6', time), sh = tone('#B89A66', time), mud = tone('#C8A070', time);
  return (
    <>
      <Sky id={`gran${time}`} time={time} frame={frame} seed={seed} sun={sun} h={1500} />
      <Layer depth={0.22} blur={4}>
        <path d={`M-300,1300 L-300,800 L-60,770 L40,700 L300,690 L380,760 L${W + 300},740 V1300 Z`} fill={tone('#C98A4A', time)} />
        <rect x={-300} y={1050} width={W + 600} height={500} fill={shade(mud, -0.15)} />
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={-280 + i * 70} y={1022} width={44} height={36} fill={shade(mud, -0.15)} />)}
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        {[[90, 620, 250], [420, 760, 290], [790, 680, 270], [1060, 560, 230]].map(([x, h, w], i) => (
          <g key={i} filter="url(#cut)">
            <path d={`M${x - w / 2},1560 V${1560 - h * 0.55} C${x - w / 2},${1560 - h} ${x - 30},${1560 - h - 30} ${x},${1560 - h - 30} C${x + 30},${1560 - h - 30} ${x + w / 2},${1560 - h} ${x + w / 2},${1560 - h * 0.55} V1560 Z`} fill={white} />
            <path d={`M${x + w * 0.18},1560 V${1560 - h * 0.6} C${x + w * 0.2},${1560 - h * 0.92} ${x + w * 0.3},${1560 - h} ${x + w / 2},${1560 - h * 0.55} V1560 Z`} fill={sh} opacity={lx < 0 ? 0.55 : 0.15} />
            <rect x={x - 26} y={1560 - h * 0.82} width={52} height={60} rx={6} fill="#2A1A10" /><rect x={x - 34} y={1560 - h * 0.82 - 10} width={68} height={12} fill={tone('#6B4226', time)} />
            <rect x={x - 30} y={1560 - 110} width={60} height={70} rx={6} fill={tone('#6B4226', time)} />
            {[0.3, 0.5, 0.7].map((t) => <path key={t} d={`M${x - w / 2},${1560 - h * t} Q${x},${1560 - h * t + 14} ${x + w / 2},${1560 - h * t}`} stroke={sh} strokeWidth={4} fill="none" opacity={0.5} />)}
            {i % 2 === 1 && <g><path d={`M${x + 60},1560 L${x + 20},${1560 - h * 0.78} M${x + 120},1560 L${x + 80},${1560 - h * 0.78}`} stroke={tone('#6B4226', time)} strokeWidth={11} />{Array.from({length: 6}).map((_, k) => <path key={k} d={`M${x + 56 - k * 6.5},${1500 - k * (h * 0.78 - 60) / 6} h62`} stroke={tone('#6B4226', time)} strokeWidth={9} />)}</g>}
          </g>
        ))}
        {!empty && <g filter="url(#cut)" transform="translate(600,1560)"><path d="M-170,0 Q-90,-150 0,-170 Q100,-150 180,0 Z" fill={tone('#E2B85A', time)} /><path d="M-110,0 Q-40,-110 20,-130 Q-10,-60 -30,0 Z" fill={tone('#F3D27A', time)} opacity={0.7} />{Array.from({length: 22}).map((_, i) => <ellipse key={i} cx={(rnd(i + seed) - 0.5) * 280} cy={-rnd(i * 3 + seed) * 120 * (1 - Math.abs(rnd(i + seed) - 0.5) * 1.6)} rx={5} ry={3} fill={tone('#A8782A', time)} />)}</g>}
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id={`granF${time}`} stops={[[0, tone('#D0AC72', time)], [1, tone('#8A6638', time)]]} /></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill={`url(#granF${time})`} />
        {Array.from({length: 30}).map((_, i) => <ellipse key={i} cx={rnd(i * 2 + seed) * (W + 400) - 200} cy={1570 + rnd(i * 5 + seed) * 330} rx={30} ry={9} fill="#3A2412" opacity={0.16} />)}
        <path d={`M-400,1532 H${W + 400} V1552 H-400 Z`} fill="#1a0f08" opacity={0.45} />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={13}><path d="M-260,1200 C-60,1100 120,1300 160,1920 H-260 Z" fill="#150c06" opacity={0.92} /><path d={`M${W + 260},-200 H${W - 120} L${W - 70},1920 H${W + 260} Z`} fill="#150c06" opacity={0.9} /></Layer>}
    </>
  );
};

/* ======================= АНТИЧНОСТЬ: ФОРУМ / АГОРА / ХРАМ С КОЛОННАДОЙ ======================= */
export const ForumScene: React.FC<SceneProps & {time?: Time; sun?: [number, number]}> = ({frame, children, seed = 16, fg = false, lx = -1, time = 'day', sun}) => {
  const marble = tone('#EDE6D6', time), msh = tone('#B8AC94', time), terra = tone('#B5522E', time);
  const Column: React.FC<{x: number; top: number; w?: number}> = ({x, top, w = 50}) => (
    <g>
      <path d={`M${x - w},1560 L${x - w * 0.86},${top + 60} H${x + w * 0.86} L${x + w},1560 Z`} fill={marble} />
      {[-0.56, -0.2, 0.16, 0.52].map((t) => <path key={t} d={`M${x + w * t},${top + 70} L${x + w * t * 1.14},1550`} stroke={msh} strokeWidth={6} opacity={0.6} />)}
      <path d={`M${x - w * 1.3},${top} H${x + w * 1.3} V${top + 26} L${x + w * 0.9},${top + 62} H${x - w * 0.9} L${x - w * 1.3},${top + 26} Z`} fill={marble} />
      <path d={`M${x - w * 1.3},${top + 24} q${w * 0.3},26 ${w * 0.5},0 M${x + w * 1.3},${top + 24} q${-w * 0.3},26 ${-w * 0.5},0`} stroke={msh} strokeWidth={6} fill="none" />
      <rect x={x - w * 1.2} y={1520} width={w * 2.4} height={40} fill={msh} />
    </g>
  );
  return (
    <>
      <Sky id={`forum${time}`} time={time} frame={frame} seed={seed} sun={sun} h={1500} />
      <Layer depth={0.2} blur={4}>
        <path d={`M-300,1300 C0,1080 300,1040 560,1100 C800,1040 1000,1120 ${W + 300},1060 V1400 H-300 Z`} fill={tone('#8E9A5E', time)} />
        <g transform="translate(600,1090)">
          <rect x={-250} y={-30} width={500} height={60} fill={msh} /><path d="M-270,-230 L0,-330 L270,-230 Z" fill={marble} /><path d="M-200,-236 L0,-306 L200,-236 Z" fill={terra} opacity={0.7} /><rect x={-270} y={-232} width={540} height={34} fill={marble} />
          {Array.from({length: 7}).map((_, i) => <rect key={i} x={-246 + i * 76} y={-198} width={36} height={170} fill={i % 2 ? marble : shade(marble, -0.06)} />)}
        </g>
        {[80, 180, 980].map((x, i) => <path key={x} d={`M${x},1230 q-34,-160 0,-330 q34,170 0,330 Z`} fill={tone('#3E5A2A', time)} />)}
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        <g filter="url(#cut)">
          <rect x={-200} y={300} width={W + 400} height={120} fill={marble} /><rect x={-200} y={404} width={W + 400} height={22} fill={msh} />
          {Array.from({length: 18}).map((_, i) => <g key={i}><rect x={-180 + i * 84} y={320} width={50} height={66} fill={terra} opacity={0.75} /><path d={`M${-168 + i * 84},330 v46 M${-155 + i * 84},330 v46 M${-142 + i * 84},330 v46`} stroke={marble} strokeWidth={5} /></g>)}
          <Column x={110} top={426} /><Column x={980} top={426} /><Column x={-120} top={426} /><Column x={1210} top={426} />
        </g>
        <g filter="url(#cut)" transform="translate(790,0)">
          <rect x={-70} y={1320} width={140} height={240} fill={msh} /><rect x={-86} y={1300} width={172} height={30} fill={marble} />
          <path d="M-44,1300 L-50,1090 Q-56,1000 0,990 Q56,1000 50,1090 L44,1300 Z" fill={marble} /><circle cx={0} cy={950} r={44} fill={marble} /><path d="M-50,1090 Q0,1130 50,1060" stroke={msh} strokeWidth={8} fill="none" /><path d="M50,1050 L110,960 L122,972 L60,1080 Z" fill={marble} />
        </g>
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id={`forumF${time}`} stops={[[0, tone('#E2D8C2', time)], [1, tone('#8E8470', time)]]} /></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill={`url(#forumF${time})`} />
        {[0, 1, 2, 3].map((r) => <path key={r} d={`M-400,${1580 + r * r * 26 + r * 34} H${W + 400}`} stroke={tone('#7A705E', time)} strokeWidth={4} opacity={0.5} />)}
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${540 + (i - 4) * 180},1540 L${540 + (i - 4) * 470},${H + 300}`} stroke={tone('#7A705E', time)} strokeWidth={4} opacity={0.4} />)}
        <path d={`M-400,1532 H${W + 400} V1552 H-400 Z`} fill="#1a0f08" opacity={0.4} />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={13}><path d="M-260,-200 H110 L150,1920 H-260 Z" fill="#14100c" opacity={0.92} /><path d={`M${W + 260},1480 Q${W - 80},1540 ${W - 240},1920 H${W + 260} Z`} fill="#14100c" opacity={0.9} /></Layer>}
    </>
  );
};

/* ======================= XVIII–XIX ВЕК: САЛОН / КАБИНЕТ / ГОСТИНАЯ ======================= */
export const SalonScene: React.FC<SceneProps & {wall?: string; night?: boolean}> = ({frame, children, seed = 17, fg = false, lx = -1, wall = '#5E7A6E', night = true}) => {
  const fl = flicker(frame, seed);
  const cx = lx < 0 ? 200 : 880;
  return (
    <>
      <Layer depth={0.25} blur={5}>
        <defs><Grad id="salW" stops={[[0, shade(wall, -0.55)], [0.5, wall], [1, shade(wall, -0.4)]]} /><radialGradient id="salGlow" cx={lx < 0 ? '0.2' : '0.8'} cy="0.5" r="0.8"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.5 * fl} /><stop offset="1" stopColor="#120806" stopOpacity={0.5} /></radialGradient></defs>
        <rect x={-300} y={-200} width={W + 600} height={H} fill="url(#salW)" />
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={-280 + i * 76} y={-200} width={22} height={1500} fill={shade(wall, 0.14)} opacity={0.35} />)}
        {Array.from({length: 22}).map((_, i) => [0, 1, 2, 3, 4, 5, 6].map((r) => <path key={i + '_' + r} d="M0,-12 q10,12 0,24 q-10,-12 0,-24 Z" fill="#C9973A" opacity={0.3} transform={`translate(${-230 + i * 76},${120 + r * 170})`} />))}
        <rect x={-300} y={1250} width={W + 600} height={320} fill={shade('#6B4226', -0.2)} /><rect x={-300} y={1240} width={W + 600} height={18} fill="#C9973A" opacity={0.7} />
        {Array.from({length: 7}).map((_, i) => <rect key={i} x={-240 + i * 230} y={1300} width={190} height={220} fill="none" stroke="#3A2012" strokeWidth={8} opacity={0.6} />)}
        {/* высокое окно с переплётом и портьерами */}
        <g transform={`translate(${lx < 0 ? 800 : 280},0)`}>
          <rect x={-150} y={250} width={300} height={900} fill={night ? '#1E2C5A' : '#C9D8D8'} /><circle cx={60} cy={420} r={34} fill={night ? '#EDE8D4' : '#FFF6D8'} opacity={0.9} />
          <path d="M-150,250 H150 V1150 H-150 Z M0,250 V1150 M-150,550 H150 M-150,850 H150" stroke="#EDE6D6" strokeWidth={14} fill="none" />
          <path d="M-210,200 Q-110,700 -200,1230 L-120,1230 Q-60,700 -120,200 Z M210,200 Q110,700 200,1230 L120,1230 Q60,700 120,200 Z" fill="#7A1E2A" />
          <path d="M-230,180 H230 V250 Q0,320 -230,250 Z" fill="#8A2A34" /><path d="M-230,250 Q0,320 230,250" stroke="#C9973A" strokeWidth={8} fill="none" />
        </g>
        {/* портреты в овальных рамах */}
        {[[lx < 0 ? 330 : 720, 520], [lx < 0 ? 470 : 600, 800]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={74} ry={96} fill="#C9973A" /><ellipse cx={x} cy={y} rx={58} ry={80} fill="#2A1A14" /><circle cx={x} cy={y - 14} r={22} fill="#D9A886" /><path d={`M${x - 40},${y + 70} Q${x},${y + 4} ${x + 40},${y + 70} Z`} fill={i ? '#2E4A5A' : '#6E1F1A'} /></g>)}
        <rect x={-300} y={-200} width={W + 600} height={H} fill="url(#salGlow)" />
      </Layer>
      <Layer depth={0.55} blur={2}>
        <PropDefs lx={lx} />
        {/* столик с канделябром */}
        <g transform={`translate(${cx},0)`}>
          <g filter="url(#cut)"><path d="M-110,1250 H110 V1276 H-110 Z" fill="#6B3A1E" /><path d="M-10,1276 H10 L26,1560 H-26 Z" fill="#5A2E16" /><path d="M-80,1560 Q0,1500 80,1560 Z" fill="#5A2E16" />
            <path d="M-6,1250 V1090 M-6,1130 Q-70,1120 -70,1060 M6,1130 Q70,1120 70,1060" stroke="#C9973A" strokeWidth={10} fill="none" />
            {[-70, 0, 70].map((x) => <rect key={x} x={x - 9} y={x ? 990 : 1010} width={18} height={76} rx={5} fill="#EFE6D2" />)}
          </g>
          {[-70, 0, 70].map((x, i) => <Flame key={x} x={x} y={x ? 988 : 1008} s={1.05} frame={frame + i * 7} seed={seed + i} />)}
        </g>
        {/* кресло */}
        <g filter="url(#cut)" transform={`translate(${lx < 0 ? 900 : 180},0)`}><path d="M-110,1560 V1180 Q0,1090 110,1180 V1560 Z" fill="#7A1E2A" /><path d="M-110,1180 Q0,1090 110,1180" stroke="#C9973A" strokeWidth={10} fill="none" /><rect x={-130} y={1400} width={260} height={60} rx={20} fill="#8A2A34" />{[-110, 110].map((x) => <rect key={x} x={x - 10} y={1460} width={20} height={100} fill="#5A2E16" />)}</g>
      </Layer>
      <Layer depth={0.9}>
        <defs><Grad id="salF" stops={[[0, '#8A5A30'], [1, '#22140a']]} /><radialGradient id="salPool" cx={lx < 0 ? '0.2' : '0.8'} cy="0.05" r="0.8"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.45 * fl} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient></defs>
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#salF)" />
        {[0, 1, 2, 3, 4].map((r) => Array.from({length: 12}).map((_, i) => { const y = 1560 + r * r * 20 + r * 40; const sp = 150 + r * 40; return <path key={r + '_' + i} d={`M${540 + (i - 6) * sp + (r % 2) * sp * 0.5},${y} l${sp * 0.5},${24 + r * 10} l${-sp * 0.5},${24 + r * 10} l${-sp * 0.5},${-24 - r * 10} Z`} fill={i % 2 ? '#5A3418' : '#A8743E'} opacity={0.35} />; }))}
        <path d={`M-400,1540 H${W + 400} V${H + 300} H-400 Z`} fill="url(#salPool)" />
        <path d={`M-400,1532 H${W + 400} V1552 H-400 Z`} fill="#120806" opacity={0.6} />
      </Layer>
      <Layer depth={1}><PropDefs lx={lx} />{children}</Layer>
      {fg && <Layer depth={1.7} blur={14}><path d="M-260,-200 H240 Q120,400 30,900 Q-60,1300 -260,1500 Z" fill="#100604" opacity={0.92} /><circle cx={W - 70} cy={1730} r={64} fill="#FFB45A" opacity={0.2 * fl} /></Layer>}
    </>
  );
};
