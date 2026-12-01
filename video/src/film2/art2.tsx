import React from 'react';
import {Layer, Flame} from '../engine/Stage';
import {PropDefs, FloorShadow, Rivet} from '../engine/props';
import {rnd, shade, W} from '../engine/util';

/* Реквизит и сцены для ролика про Юлия Цезаря. Тот же язык, что у движка. */
type P = {x?: number; y?: number; s?: number; rot?: number; frame?: number; flip?: boolean; dim?: number};
const G: React.FC<P & {children?: React.ReactNode}> = ({x = 0, y = 0, s = 1, rot = 0, flip, children, dim}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`} style={dim ? {filter: `brightness(${1 - dim})`} : undefined}>{children}</g>
);

/** Свёрнутый ковёр, перевязанный верёвкой (Клеопатра). */
export const Rug: React.FC<P> = (p) => (
  <G {...p}>
    <FloorShadow x={0} y={4} rx={250} ry={22} />
    <g filter="url(#cut)">
      <rect x={-230} y={-120} width={460} height={120} rx={60} fill="#9A3324" />
      {[-170, -110, -50, 10, 70, 130, 190].map((x, i) => <rect key={i} x={x - 14} y={-120} width={28} height={120} fill={i % 2 ? '#C9973A' : '#2F7F86'} opacity={0.85} />)}
      <ellipse cx={-230} cy={-60} rx={34} ry={60} fill="#6E1F1A" /><ellipse cx={-230} cy={-60} rx={20} ry={36} fill="#C9973A" /><ellipse cx={-230} cy={-60} rx={8} ry={16} fill="#6E1F1A" />
      <path d="M-120,-124 V4 M100,-124 V4" stroke="#E8DCC0" strokeWidth={9} />
      <path d="M-230,-96 H230" stroke="#FFF2C0" strokeWidth={5} opacity={0.35} />
    </g>
  </G>
);

/** Мраморная статуя на постаменте (Помпей, Александр). */
export const Statue: React.FC<P & {col?: string}> = (p) => {
  const m = p.col ?? '#E4DFD2', d = shade(m, -0.22);
  return (
    <G {...p}>
      <FloorShadow x={0} y={4} rx={190} ry={20} />
      <g filter="url(#cut)">
        <rect x={-150} y={-190} width={300} height={190} fill={m} /><rect x={-170} y={-220} width={340} height={36} fill={shade(m, 0.08)} /><rect x={-150} y={-190} width={300} height={14} fill={d} opacity={0.6} />
        <path d="M-90,-220 C-110,-380 -100,-520 -60,-640 L60,-640 C100,-520 110,-380 90,-220 Z" fill={m} />
        <path d="M-20,-220 C-30,-380 -20,-520 0,-640" stroke={d} strokeWidth={8} fill="none" opacity={0.6} />
        <path d="M-84,-560 L-170,-440 L-140,-420 L-60,-520 Z M84,-560 L150,-480 L130,-460 L70,-520 Z" fill={m} />
        <circle cx={0} cy={-700} r={64} fill={m} /><path d="M-50,-730 C-30,-780 30,-780 50,-730 C30,-740 -30,-740 -50,-730 Z" fill={d} />
        <path d="M-40,-690 q10,-12 24,0 M16,-690 q12,-12 24,0 M-16,-660 q16,12 32,0" stroke={d} strokeWidth={5} fill="none" opacity={0.7} />
        <path d="M0,-690 v26" stroke={d} strokeWidth={5} opacity={0.7} /><path d="M-30,-745 C-10,-770 10,-770 30,-745" stroke={shade(m, 0.2)} strokeWidth={8} fill="none" opacity={0.7} />
        <path d="M-80,-640 L80,-640 L100,-560 L-100,-560 Z" fill={shade(m, 0.12)} opacity={0.6} />
      </g>
    </G>
  );
};

/** Ряд крестов на холме (только силуэты, без кровавых подробностей). */
export const Crosses: React.FC<P & {n?: number; col?: string}> = (p) => (
  <G {...p}>
    <g fill={p.col ?? '#1A0C06'}>
      {Array.from({length: p.n ?? 5}).map((_, i) => {
        const h = 300 + rnd(i * 3) * 50;
        return <g key={i} transform={`translate(${i * 150 - ((p.n ?? 5) - 1) * 75},${-rnd(i * 5) * 16})`}><rect x={-8} y={-h} width={16} height={h} /><rect x={-60} y={-h + 60} width={120} height={14} /></g>;
      })}
    </g>
  </G>
);

/** Комета с хвостом (Звезда Юлия). */
export const Comet: React.FC<P> = (p) => {
  const f = p.frame ?? 0;
  return (
    <G {...p}>
      <path d="M0,0 C140,30 320,90 520,190 C320,70 140,0 0,-14 Z" fill="#FFE9A0" opacity={0.45} style={{filter: 'blur(10px)'}} />
      <path d="M0,0 C100,16 240,60 420,140" stroke="#FFF2C0" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />
      <circle r={70} fill="#FFE9A0" opacity={0.35 * (0.85 + Math.sin(f * 0.1) * 0.15)} style={{filter: 'blur(18px)'}} />
      <circle r={26} fill="#FFFBE0" /><circle r={14} fill="#FFFFFF" />
    </G>
  );
};

/** Монета с профилем. */
export const Coin: React.FC<P> = (p) => (
  <G {...p}>
    <FloorShadow x={0} y={110} rx={110} ry={14} />
    <g filter="url(#cut)">
      <circle r={130} fill="#C9973A" /><circle r={112} fill="#E2B85A" /><circle r={112} fill="none" stroke="#9A6A22" strokeWidth={5} strokeDasharray="6 10" />
      <path d="M-40,-70 C-10,-86 40,-70 52,-30 C58,-6 48,10 52,26 C40,30 30,40 28,60 L-30,60 C-34,30 -50,20 -56,-10 C-60,-34 -56,-56 -40,-70 Z" fill="#B8832E" />
      <path d="M-30,-60 C0,-70 24,-60 34,-34" stroke="#FFF2C0" strokeWidth={6} fill="none" opacity={0.7} /><circle cx={14} cy={-28} r={5} fill="#6B4A1E" />
      <path d="M-90,-20 q-6,-40 20,-66" stroke="#FFF2C0" strokeWidth={6} fill="none" opacity={0.5} />
    </g>
  </G>
);

/** Календарь: сетка из 12 месяцев на пергаменте. */
export const Calendar: React.FC<P & {fill?: number}> = (p) => {
  const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <rect x={-340} y={-250} width={680} height={500} rx={14} fill="#EAD9AE" /><rect x={-340} y={-250} width={680} height={60} rx={14} fill="#9A3324" />
        {M.map((m, i) => (
          <g key={i} opacity={(p.fill ?? 1) > i / 12 ? 1 : 0.15}>
            <rect x={-310 + (i % 4) * 160} y={-160 + Math.floor(i / 4) * 130} width={140} height={110} rx={8} fill="#F6EBCB" stroke="#9A6A22" strokeWidth={4} />
            <text x={-240 + (i % 4) * 160} y={-90 + Math.floor(i / 4) * 130} textAnchor="middle" fontFamily="YihSerif" fontWeight={800} fontSize={42} fill="#3A2012">{m}</text>
          </g>
        ))}
        <Rivet x={-320} y={-230} r={7} /><Rivet x={320} y={-230} r={7} />
      </g>
    </G>
  );
};

export const Dice: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      {[[-50, 0, 6], [40, -8, 5]].map(([x, r, n], i) => (
        <g key={i} transform={`translate(${x},0) rotate(${r})`}>
          <rect x={-34} y={-68} width={68} height={68} rx={10} fill="#F1E2C4" />
          {[[-16, -52], [16, -52], [-16, -34], [16, -34], [-16, -16], [16, -16]].slice(0, n).map(([dx, dy], k) => <circle key={k} cx={dx} cy={dy} r={6} fill="#2A1A10" />)}
        </g>
      ))}
    </g>
  </G>
);

export const GoldCrown: React.FC<P> = (p) => (
  <G {...p}>
    <FloorShadow x={0} y={4} rx={130} ry={12} />
    <g filter="url(#cut)">
      <path d="M-120,0 L-120,-100 L-70,-50 L-40,-140 L-10,-50 L0,-170 L10,-50 L40,-140 L70,-50 L120,-100 L120,0 Z" fill="#D9A640" />
      {[[-120, -100], [-40, -140], [0, -170], [40, -140], [120, -100]].map(([x, y], i) => <circle key={i} cx={x} cy={y - 8} r={13} fill="#FFE08A" />)}
      <rect x={-130} y={-28} width={260} height={46} rx={8} fill="#D9A640" /><rect x={-130} y={-28} width={260} height={10} rx={5} fill="#FFE08A" opacity={0.7} />
      {[-80, 0, 80].map((x, i) => <ellipse key={i} cx={x} cy={-4} rx={14} ry={12} fill={i === 1 ? '#2F7F86' : '#9A1E3A'} />)}
    </g>
  </G>
);

export const Note: React.FC<P & {lines?: number}> = (p) => (
  <G {...p}>
    <FloorShadow x={0} y={4} rx={80} ry={10} />
    <g filter="url(#cut)">
      <path d="M-70,0 L70,0 L76,-130 L-76,-130 Z" fill="#EFE0B8" />
      {Array.from({length: p.lines ?? 5}).map((_, i) => <path key={i} d={`M-50,${-100 + i * 18} H${50 - (i % 2) * 20}`} stroke="#6B4226" strokeWidth={4} />)}
      <path d="M-76,-130 L-60,-146 L76,-130" fill="#D8C79C" />
    </g>
  </G>
);

export const Trumpet: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <path d="M-120,-10 L40,-10 L40,10 L-120,10 Z" fill="#C9973A" /><path d="M40,-24 C100,-60 150,-70 160,-40 C150,10 100,20 40,24 Z" fill="#D9A640" />
      <circle cx={-124} cy={0} r={12} fill="#9A6A22" /><path d="M-100,-8 H30" stroke="#FFF2C0" strokeWidth={4} opacity={0.6} />
    </g>
  </G>
);

export const Rope: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      {[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-i * 10} rx={70 - i * 8} ry={20 - i * 2} fill="none" stroke="#B88A4E" strokeWidth={12} />)}
      <path d="M60,0 q60,10 90,40" stroke="#B88A4E" strokeWidth={12} fill="none" strokeLinecap="round" />
    </g>
  </G>
);

/* -------------------------------- СЦЕНЫ -------------------------------- */
/** Крепость Алезия на холме и два кольца стен (внутреннее смотрит на крепость, внешнее — наружу). */
export const AlesiaScene: React.FC<{frame: number; children?: React.ReactNode; rings?: number; time?: 'day' | 'dusk' | 'night'; fire?: boolean}> = ({frame, children, rings = 2, time = 'day', fire}) => {
  const night = time === 'night';
  const sky = night ? ['#0C1230', '#2A2F5A'] : time === 'dusk' ? ['#5A4A7A', '#F29A5A'] : ['#9AC4D8', '#E9D8A8'];
  const land = night ? ['#1A1C30', '#10122A', '#0A0C1E'] : time === 'dusk' ? ['#7A4A2A', '#5A3420', '#3A2214'] : ['#8E9A5E', '#6E7A40', '#4E5A2E'];
  const hz = 1130;
  const wall = (y: number, x0: number, x1: number, h: number, col: string) => (
    <g>
      <rect x={x0} y={y - h} width={x1 - x0} height={h} fill={col} />
      {Array.from({length: Math.floor((x1 - x0) / 34)}).map((_, i) => <rect key={i} x={x0 + 6 + i * 34} y={y - h - 16} width={20} height={18} fill={col} />)}
      <rect x={x0} y={y - h} width={x1 - x0} height={8} fill="#FFFFFF" opacity={0.14} />
    </g>
  );
  return (
    <>
      <Layer depth={0.06}>
        <defs><linearGradient id={`alSky${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient></defs>
        <rect x={-700} y={-300} width={W + 1400} height={hz + 320} fill={`url(#alSky${time})`} />
        <circle cx={860} cy={night ? 360 : hz - 130} r={night ? 56 : 100} fill={night ? '#EDE8D4' : '#FFF0C0'} opacity={0.95} />
      </Layer>
      <Layer depth={0.2} blur={3}>
        <path d={`M-700,${hz} L-700,${hz - 60} C-300,${hz - 140} 100,${hz - 120} 400,${hz - 220} C560,${hz - 340} 640,${hz - 340} 760,${hz - 230} C960,${hz - 120} 1300,${hz - 160} 1500,${hz - 60} V${hz} Z`} fill={land[1]} />
        {/* город на холме Алезии */}
        <g>
          {wall(hz - 200, 400, 800, 120, night ? '#2A2A3E' : '#B8A478')}
          {[440, 520, 600, 680, 760].map((x, i) => <g key={i}><rect x={x - 24} y={hz - 380 + (i % 2) * 20} width={48} height={140 - (i % 2) * 20} fill={night ? '#34344A' : '#C8B48A'} /><path d={`M${x - 30},${hz - 380 + (i % 2) * 20} L${x},${hz - 430 + (i % 2) * 20} L${x + 30},${hz - 380 + (i % 2) * 20} Z`} fill="#9A3324" /></g>)}
          {fire && <g>{[480, 600, 720].map((x, i) => <Flame key={i} x={x} y={hz - 380} s={1.6} frame={frame + i * 7} seed={i} />)}</g>}
        </g>
      </Layer>
      <Layer depth={0.45} blur={1.5}>
        <rect x={-700} y={hz - 20} width={W + 1400} height={700} fill={land[0]} />
        {/* внешнее кольцо (смотрит наружу) */}
        {rings >= 2 && <g>{wall(hz + 60, -700, 1500, 56, night ? '#4A3A2A' : '#7A5A34')}{Array.from({length: 14}).map((_, i) => <rect key={i} x={-660 + i * 160} y={hz - 20} width={10} height={40} fill="#3A2412" />)}</g>}
        {/* лагерь римлян */}
        {[-300, 80, 960, 1280].map((x, i) => <path key={i} d={`M${x - 80},${hz + 170} L${x},${hz + 80} L${x + 80},${hz + 170} Z`} fill={i % 2 ? '#B8322A' : '#D8C79C'} />)}
        {rings >= 1 && <g>{wall(hz + 300, -700, 1500, 60, night ? '#4A3A2A' : '#8A6A3E')}</g>}
      </Layer>
      <Layer depth={0.9}>
        <rect x={-700} y={1440} width={W + 1400} height={700} fill={land[2]} />
        {Array.from({length: 40}).map((_, i) => <path key={i} d={`M${-600 + rnd(i) * 2300},${1470 + rnd(i * 3) * 400} l6,-30 l6,30`} stroke={shade(land[2], 0.25)} strokeWidth={3} fill="none" opacity={0.6} />)}
      </Layer>
      <Layer depth={1}>
        <PropDefs lx={-1} />
        {children}
      </Layer>
    </>
  );
};

/** Узкая речка Рубикон на закате: берега, ручей, редкий лес. */
export const RiverScene: React.FC<{frame: number; children?: React.ReactNode; time?: 'dusk' | 'night' | 'dawn'}> = ({frame, children, time = 'dusk'}) => {
  const c = time === 'night' ? {sky: ['#0C1230', '#2A2F5A'], land: ['#1A1C30', '#10122A', '#0A0C1E'], water: '#1E2A52'} : time === 'dawn' ? {sky: ['#7A6A8A', '#F2C890'], land: ['#7A8A5A', '#5A6A3E', '#3E4A2A'], water: '#6A8AA8'} : {sky: ['#5A4A7A', '#F29A5A'], land: ['#6A5A3A', '#4A3E28', '#2E2418'], water: '#7A6A8A'};
  const hz = 1140;
  return (
    <>
      <Layer depth={0.06}>
        <defs><linearGradient id={`rvSky${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.sky[0]} /><stop offset="1" stopColor={c.sky[1]} /></linearGradient></defs>
        <rect x={-700} y={-300} width={W + 1400} height={hz + 320} fill={`url(#rvSky${time})`} />
        <circle cx={760} cy={time === 'night' ? 380 : hz - 100} r={time === 'night' ? 56 : 96} fill={time === 'night' ? '#EDE8D4' : '#FFF0C0'} opacity={0.95} />
      </Layer>
      <Layer depth={0.2} blur={3}>
        <path d={`M-700,${hz} L-700,${hz - 90} C-300,${hz - 190} 200,${hz - 120} 600,${hz - 200} C1000,${hz - 270} 1300,${hz - 150} 1500,${hz - 100} V${hz} Z`} fill={c.land[1]} />
        {[-200, 60, 880, 1140].map((x, i) => <g key={i}><rect x={x - 6} y={hz - 150} width={12} height={90} fill="#2A1A10" /><ellipse cx={x} cy={hz - 170} rx={50} ry={70} fill={c.land[2]} /></g>)}
      </Layer>
      <Layer depth={0.45} blur={1.5}>
        <rect x={-700} y={hz - 10} width={W + 1400} height={700} fill={c.land[0]} />
        <path d={`M-700,${hz + 130} C-300,${hz + 100} 100,${hz + 170} 540,${hz + 120} C900,${hz + 80} 1200,${hz + 150} 1500,${hz + 120} V${hz + 190} C1200,${hz + 230} 900,${hz + 150} 540,${hz + 200} C100,${hz + 250} -300,${hz + 180} -700,${hz + 210} Z`} fill={c.water} />
        {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${-600 + i * 150 + Math.sin(frame * 0.06 + i) * 20},${hz + 160 + (i % 3) * 14} q24,-8 48,0`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.3} strokeLinecap="round" />)}
      </Layer>
      <Layer depth={0.9}>
        <rect x={-700} y={1480} width={W + 1400} height={700} fill={c.land[2]} />
        {Array.from({length: 40}).map((_, i) => <path key={i} d={`M${-600 + rnd(i) * 2300},${1500 + rnd(i * 3) * 400} l6,-30 l6,30`} stroke={shade(c.land[2], 0.25)} strokeWidth={3} fill="none" opacity={0.6} />)}
      </Layer>
      <Layer depth={1}>
        <PropDefs lx={-1} />
        {children}
      </Layer>
    </>
  );
};

/** Римский свиток-список: строки «латинского» текста и красные пометки. */
export const ListScroll: React.FC<P & {lines?: number}> = (p) => {
  const n = p.lines ?? 8;
  return (
    <G {...p}>
      <FloorShadow x={0} y={4} rx={230} ry={16} />
      <g filter="url(#cut)">
        <rect x={-210} y={-n * 34 - 70} width={420} height={n * 34 + 70} rx={12} fill="#EAD9AE" />
        <rect x={-228} y={-n * 34 - 86} width={456} height={32} rx={16} fill="#B8955A" /><rect x={-228} y={-18} width={456} height={32} rx={16} fill="#B8955A" />
        {Array.from({length: n}).map((_, i) => {
          let x = -170;
          const segs: React.ReactNode[] = [];
          let k = 0;
          while (x < 130 - rnd(i * 7) * 40) {
            const w = 24 + rnd(i * 13 + k) * 50;
            segs.push(<rect key={k} x={x} y={-n * 34 - 30 + i * 34} width={w} height={9} rx={4} fill="#4A3320" />);
            x += w + 14; k++;
          }
          return <g key={i}>{segs}{i % 3 === 1 && <path d={`M150,${-n * 34 - 36 + i * 34} l22,22 m0,-22 l-22,22`} stroke="#9A1E22" strokeWidth={6} strokeLinecap="round" />}</g>;
        })}
      </g>
    </G>
  );
};
