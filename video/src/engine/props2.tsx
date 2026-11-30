import React from 'react';
import {rnd, shade} from './util';
import {FloorShadow, Rivet} from './props';

/* Вторая часть библиотеки предметов: Древний Египет и быт (еда, сосуды, инструменты, письмо), сиденья, стрелка для схем.
   Все — в том же приёме: 3–8 плоских форм в <g filter="url(#cut)">, блик сверху-слева, тень FloorShadow.
   Нужен <PropDefs/> в слое (в сценах библиотеки он уже есть). Центр предмета — (0,0), низ предмета ≈ y +h/2. */

type P = {x?: number; y?: number; s?: number; rot?: number; frame?: number; flip?: boolean; children?: React.ReactNode; shadow?: boolean};
const G: React.FC<P> = ({x = 0, y = 0, s = 1, rot = 0, flip, children}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>{children}</g>
);

/** Деревянная киянка каменотёса. В руку: held={{R: <Mallet rot={heldRot(a1, a2)} />}} */
export const Mallet: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <rect x={-9} y={-10} width={18} height={150} rx={7} fill="#8A5A2A" />
      <path d="M-46,-96 C-52,-40 -40,-6 0,-4 C40,-6 52,-40 46,-96 Q0,-116 -46,-96 Z" fill="#A8743E" />
      <path d="M-40,-90 C-44,-50 -36,-20 -8,-12" stroke="#D8A868" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M-44,-60 Q0,-48 44,-60" stroke="#6B4226" strokeWidth={4} fill="none" opacity={0.6} />
    </g>
  </G>
);
/** Медное долото. */
export const Chisel: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <rect x={-11} y={-90} width={22} height={86} rx={8} fill="#8A5A2A" />
      <path d="M-8,-6 H8 L12,84 L0,100 L-12,84 Z" fill="#C8783A" />
      <path d="M-4,0 L-6,80" stroke="#F0B878" strokeWidth={4} opacity={0.7} />
    </g>
  </G>
);
/** Мешок зерна. full 0…1 — насколько полон (пустой обвисает). */
export const GrainSack: React.FC<P & {full?: number}> = (p) => {
  const f = p.full ?? 1;
  const h = 70 + f * 110;
  return (
    <G {...p}>
      {p.shadow !== false && <FloorShadow y={6} rx={110} ry={16} />}
      <g filter="url(#cut)">
        <path d={`M-84,0 C-104,${-h * 0.5} -70,${-h} -30,${-h - 6} L-40,${-h - 44} L40,${-h - 44} L30,${-h - 6} C70,${-h} 104,${-h * 0.5} 84,0 Q0,16 -84,0 Z`} fill="#C8A56E" />
        <path d={`M-36,${-h - 8} H36`} stroke="#6B4226" strokeWidth={9} strokeLinecap="round" />
        <path d={`M-60,${-h * 0.8} C-74,${-h * 0.5} -70,${-h * 0.2} -58,-8`} stroke="#E6CC96" strokeWidth={7} fill="none" opacity={0.7} strokeLinecap="round" />
        {[-30, 10, 44].map((x, i) => <path key={i} d={`M${x},${-h * 0.86} Q${x + 8},${-h * 0.4} ${x},-6`} stroke="#8A6A3A" strokeWidth={3} fill="none" opacity={0.45} />)}
        {f > 0.6 && Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={-32 + i * 8} cy={-h - 48 - (i % 3) * 5} rx={6} ry={4} fill="#E2B85A" />)}
      </g>
    </G>
  );
};
/** Глиняная миска; grain 0…1 — горка зерна/каши. */
export const Bowl: React.FC<P & {grain?: number; col?: string}> = (p) => (
  <G {...p}>
    {p.shadow !== false && <FloorShadow y={44} rx={100} ry={12} />}
    <g filter="url(#cut)">
      {(p.grain ?? 0) > 0.05 && <path d={`M-78,-14 Q0,${-14 - (p.grain ?? 0) * 80} 78,-14 Z`} fill="#E2B85A" />}
      <path d="M-92,-16 H92 C86,30 50,44 0,44 C-50,44 -86,30 -92,-16 Z" fill={p.col ?? '#B5642A'} />
      <ellipse cx={0} cy={-16} rx={92} ry={12} fill={shade(p.col ?? '#B5642A', -0.3)} />
      {(p.grain ?? 0) > 0.05 && <ellipse cx={0} cy={-16} rx={78} ry={9} fill="#D0A040" />}
      <path d="M-74,2 C-66,22 -44,32 -20,36" stroke="#E69A5A" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M-84,0 Q0,16 84,0" stroke="#EDE4CF" strokeWidth={4} fill="none" opacity={0.6} strokeDasharray="10 8" />
    </g>
  </G>
);
/** Круглый хлеб (или стопка: n штук). */
export const Bread: React.FC<P & {n?: number}> = (p) => (
  <G {...p}>
    {p.shadow !== false && <FloorShadow y={22} rx={86} ry={11} />}
    <g filter="url(#cut)">
      {Array.from({length: p.n ?? 1}).map((_, i) => (
        <g key={i} transform={`translate(${(i % 2) * 8 - 4},${-i * 30})`}>
          <path d="M-74,10 C-74,-30 -40,-40 0,-40 C40,-40 74,-30 74,10 Q0,26 -74,10 Z" fill="#C8863A" />
          <path d="M-50,-20 Q0,-36 50,-20" stroke="#E8B46A" strokeWidth={7} fill="none" opacity={0.7} strokeLinecap="round" />
          <path d="M-20,-34 l-6,20 M6,-36 l-4,22 M30,-30 l-2,18" stroke="#8A5A22" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      ))}
    </g>
  </G>
);
/** Кувшин / амфора для пива, воды, вина. */
export const Jar: React.FC<P & {col?: string; band?: string}> = (p) => (
  <G {...p}>
    {p.shadow !== false && <FloorShadow y={6} rx={70} ry={12} />}
    <g filter="url(#cut)">
      <path d="M-30,-190 H30 L24,-150 C70,-120 78,-40 40,0 Q0,12 -40,0 C-78,-40 -70,-120 -24,-150 Z" fill={p.col ?? '#B5642A'} />
      <path d="M-34,-196 H34 V-180 H-34 Z" fill={shade(p.col ?? '#B5642A', -0.25)} />
      <path d="M-56,-96 Q0,-80 56,-96 L58,-76 Q0,-58 -58,-76 Z" fill={p.band ?? '#EDE4CF'} />
      <path d="M-56,-86 l12,-8 l12,10 l12,-10 l12,10 l12,-10 l12,10 l12,-10 l12,10 l8,-6" stroke="#2B4E8C" strokeWidth={4} fill="none" />
      <path d="M24,-150 C64,-160 70,-110 50,-100" stroke={shade(p.col ?? '#B5642A', -0.2)} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M-44,-110 C-56,-80 -52,-40 -34,-14" stroke="#E69A5A" strokeWidth={7} fill="none" opacity={0.6} strokeLinecap="round" />
    </g>
  </G>
);
/** Колос / сноп (n колосьев). */
export const Wheat: React.FC<P & {n?: number}> = (p) => {
  const n = p.n ?? 1;
  const sway = Math.sin((p.frame ?? 0) * 0.06) * 3;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        {Array.from({length: n}).map((_, i) => {
          const a = (i - (n - 1) / 2) * 13 + sway;
          return (
            <g key={i} transform={`rotate(${a})`}>
              <path d="M0,120 Q4,20 0,-60" stroke="#C8A040" strokeWidth={6} fill="none" strokeLinecap="round" />
              {[0, 1, 2, 3, 4].map((k) => <g key={k}><ellipse cx={-12} cy={-70 - k * 22} rx={8} ry={15} fill="#E2B85A" transform={`rotate(-24 -12 ${-70 - k * 22})`} /><ellipse cx={12} cy={-70 - k * 22} rx={8} ry={15} fill="#D0A040" transform={`rotate(24 12 ${-70 - k * 22})`} /></g>)}
              <ellipse cx={0} cy={-176} rx={8} ry={16} fill="#E2B85A" />
              <path d="M-12,-150 l-10,-40 M12,-150 l10,-40 M0,-186 v-34" stroke="#C8A040" strokeWidth={2.5} />
            </g>
          );
        })}
        {n > 2 && <rect x={-22} y={60} width={44} height={16} rx={6} fill="#8A5A2A" />}
      </g>
    </G>
  );
};
/** Рыба (нильский окунь): вяленая или свежая. */
export const Fish: React.FC<P & {col?: string}> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <path d="M90,0 L140,-36 L132,0 L140,36 Z" fill={shade(p.col ?? '#8A9AA0', -0.2)} />
      <path d="M-110,0 C-70,-50 40,-50 96,0 C40,50 -70,50 -110,0 Z" fill={p.col ?? '#8A9AA0'} />
      <path d="M-100,4 C-60,40 40,40 90,4 C40,26 -60,26 -100,4 Z" fill="#E6E0CC" opacity={0.8} />
      <path d="M-30,-36 L10,-62 L40,-34 Z" fill={shade(p.col ?? '#8A9AA0', -0.25)} />
      {[-30, 0, 30, 58].map((x) => <path key={x} d={`M${x},-22 q14,22 0,44`} stroke="#5A6A70" strokeWidth={3} fill="none" opacity={0.5} />)}
    </g>
    <circle cx={-76} cy={-8} r={8} fill="#F2E6C0" /><circle cx={-77} cy={-8} r={4} fill="#17100c" />
    <path d="M-56,-14 q10,14 0,28" stroke="#5A6A70" strokeWidth={3} fill="none" />
  </G>
);
/** Свиток папируса с иероглифами (развёрнут). lines — сколько строк уже «написано» (для анимации). */
export const Papyrus: React.FC<P & {w?: number; h?: number; lines?: number; seed?: number}> = (p) => {
  const w = p.w ?? 420, h = p.h ?? 300, lines = p.lines ?? 5;
  const rows = Math.floor((h - 60) / 44);
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#E3CC92" />
        <rect x={-w / 2 - 18} y={-h / 2 - 8} width={36} height={h + 16} rx={16} fill="#C8A866" /><rect x={w / 2 - 18} y={-h / 2 - 8} width={36} height={h + 16} rx={16} fill="#C8A866" />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-w / 2 + 22},${-h / 2 + 14 + i * (h - 28) / 8} H${w / 2 - 22}`} stroke="#B89A5A" strokeWidth={2} opacity={0.5} />)}
      </g>
      {Array.from({length: Math.min(rows, Math.ceil(lines))}).map((_, r) => {
        const cols = Math.floor((w - 90) / 34);
        const shown = r < Math.floor(lines) ? cols : Math.round(cols * (lines - Math.floor(lines)));
        return Array.from({length: shown}).map((_, c) => {
          const k = Math.floor(rnd(r * 13 + c * 7 + (p.seed ?? 0)) * 6);
          const d = ['M-8,0 Q0,-10 8,0 Q0,10 -8,0 Z', 'M-8,8 L-3,-6 Q2,-12 8,-4 L6,8 Z', 'M-9,0 l3,-6 l3,6 l3,-6 l3,6 l3,-6 l3,6', 'M0,-10 a4,4 0 1 0 0.1,0 M0,-2 V10 M-6,2 H6', 'M-6,-8 H6 V8 H-6 Z', 'M0,-8 a8,8 0 1 0 0.1,0'][k];
          return <path key={r + '_' + c} d={d} transform={`translate(${-w / 2 + 62 + c * 34},${-h / 2 + 48 + r * 44})`} fill={k === 2 || k === 3 ? 'none' : (c % 7 === 3 ? '#9A3324' : '#2A1A10')} stroke={c % 7 === 3 ? '#9A3324' : '#2A1A10'} strokeWidth={k === 2 || k === 3 ? 2.6 : 0} />;
        });
      })}
    </G>
  );
};
/** Остракон — черепок известняка с записью. */
export const Ostracon: React.FC<P & {lines?: number}> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <path d="M-120,-60 L-40,-96 L70,-84 L128,-20 L96,70 L-10,96 L-104,60 L-136,0 Z" fill="#E6DCC4" />
      <path d="M-120,-60 L-40,-96 L70,-84 L40,-70 L-50,-78 Z" fill="#F6EEDC" opacity={0.8} />
    </g>
    {Array.from({length: p.lines ?? 4}).map((_, r) => <path key={r} d={`M-90,${-44 + r * 32} q12,-8 24,0 t24,0 t24,0 t24,0 t24,0 t24,0 ${r % 2 ? 't18,0' : ''}`} stroke={r === 1 ? '#9A3324' : '#2A1A10'} strokeWidth={4.5} fill="none" strokeLinecap="round" />)}
  </G>
);
/** Палетка писца с тростниковыми перьями и двумя красками. */
export const ScribePalette: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <rect x={-26} y={-110} width={52} height={220} rx={8} fill="#A8743E" />
      <circle cx={0} cy={-74} r={15} fill="#17100c" /><circle cx={0} cy={-34} r={15} fill="#9A3324" />
      <rect x={-12} y={0} width={24} height={96} rx={4} fill="#6B4226" />
      <path d="M-5,-4 L-8,-150 M4,-2 L8,-140" stroke="#C8A040" strokeWidth={5} strokeLinecap="round" />
    </g>
  </G>
);
/** Масляный светильник на ладони/полу (пламя добавь отдельно: <Flame/>). */
export const OilLamp: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <path d="M-70,-10 C-70,26 -30,34 10,34 C50,34 70,20 96,-16 L70,-20 C56,-4 40,-10 30,-18 H-60 Z" fill="#B5642A" />
      <ellipse cx={-16} cy={-16} rx={48} ry={10} fill="#6B3A1E" />
      <path d="M-66,-6 C-80,-30 -100,-10 -74,10" stroke="#B5642A" strokeWidth={10} fill="none" />
    </g>
  </G>
);
/** Корзина плетёная. */
export const Basket: React.FC<P & {fill?: string}> = (p) => (
  <G {...p}>
    {p.shadow !== false && <FloorShadow y={6} rx={96} ry={12} />}
    <g filter="url(#cut)">
      {p.fill && <path d="M-76,-96 Q0,-150 76,-96 Z" fill={p.fill} />}
      <path d="M-88,-100 H88 L66,0 Q0,12 -66,0 Z" fill="#B88A44" />
      {[-80, -60, -40, -20].map((y) => <path key={y} d={`M${-84 - y * 0.2},${y} Q0,${y + 14} ${84 + y * 0.2},${y}`} stroke="#8A5E22" strokeWidth={5} fill="none" />)}
      {[-60, -30, 0, 30, 60].map((x) => <path key={x} d={`M${x},-100 L${x * 0.76},2`} stroke="#8A5E22" strokeWidth={3} opacity={0.6} />)}
      <path d="M-92,-106 H92 V-92 H-92 Z" fill="#8A5E22" />
    </g>
  </G>
);
/** Каменный блок с разметкой каменотёса. */
export const StoneBlock: React.FC<P & {w?: number; h?: number}> = (p) => {
  const w = p.w ?? 300, h = p.h ?? 180;
  return (
    <G {...p}>
      {p.shadow !== false && <FloorShadow y={6} rx={w * 0.6} ry={16} />}
      <g filter="url(#cut)">
        <rect x={-w / 2} y={-h} width={w} height={h} fill="#D8CCB0" />
        <path d={`M${-w / 2},${-h} L${-w / 2 + 30},${-h - 30} H${w / 2 + 30} L${w / 2},${-h} Z`} fill="#EDE4CF" />
        <path d={`M${w / 2},${-h} L${w / 2 + 30},${-h - 30} V-30 L${w / 2},0 Z`} fill="#A89A7A" />
        <path d={`M${-w / 2 + 20},${-h + 30} H${w / 2 - 20} M${-w / 2 + 20},${-h * 0.5} H${w / 2 - 60}`} stroke="#9A3324" strokeWidth={4} strokeDasharray="14 10" opacity={0.7} />
      </g>
    </G>
  );
};

/** Сиденье: табурет, скамья, подушка или камень. Ставится ЗА сидящей куклой (sit), верх сиденья y = 0. */
export const Seat: React.FC<P & {kind?: 'stool' | 'bench' | 'cushion' | 'stone'; w?: number}> = (p) => {
  const kind = p.kind ?? 'stool';
  const w = p.w ?? (kind === 'bench' ? 620 : 260);
  return (
    <G {...p}>
      {p.shadow !== false && <FloorShadow y={kind === 'cushion' ? 60 : 236} rx={w * 0.6} ry={18} />}
      <g filter="url(#cut)">
        {kind === 'cushion' && <g><path d={`M${-w / 2},10 C${-w / 2 - 20},70 ${w / 2 + 20},70 ${w / 2},10 C${w / 2 - 20},-16 ${-w / 2 + 20},-16 ${-w / 2},10 Z`} fill="#9A3324" /><path d={`M${-w / 2 + 20},8 Q0,30 ${w / 2 - 20},8`} stroke="#C9973A" strokeWidth={6} fill="none" /></g>}
        {kind === 'stone' && <g><path d={`M${-w / 2},230 L${-w / 2 + 16},10 Q0,-14 ${w / 2 - 16},10 L${w / 2},230 Z`} fill="#B8AC94" /><path d={`M${-w / 2 + 16},10 Q0,-14 ${w / 2 - 16},10 L${w / 2 - 30},40 Q0,20 ${-w / 2 + 30},40 Z`} fill="#D8CCB0" /></g>}
        {(kind === 'stool' || kind === 'bench') && <g><rect x={-w / 2} y={0} width={w} height={34} rx={8} fill="#8A5A2A" /><path d={`M${-w / 2 + 20},34 L${-w / 2 + 6},232 h30 L${-w / 2 + 52},34 Z M${w / 2 - 20},34 L${w / 2 - 6},232 h-30 L${w / 2 - 52},34 Z`} fill="#6B4226" /><path d={`M${-w / 2 + 30},140 H${w / 2 - 30}`} stroke="#6B4226" strokeWidth={14} /><path d={`M${-w / 2 + 14},8 H${w / 2 - 14}`} stroke="#C89A5A" strokeWidth={5} opacity={0.7} strokeLinecap="round" /></g>}
      </g>
      {(kind === 'stool' || kind === 'bench') && <><Rivet x={-w / 2 + 30} y={140} r={6} /><Rivet x={w / 2 - 30} y={140} r={6} /></>}
    </G>
  );
};

/** Стрелка для схем («мышь → ЗЕМЛЯ»). Символ «→» в тексте не используй: в шрифте заголовков его нет. */
export const ArrowSign: React.FC<{x: number; y: number; len?: number; col?: string; w?: number; rot?: number}> = ({x, y, len = 90, col = '#4A2C18', w = 10, rot = 0}) => (
  <path d={`M${-len / 2},0 H${len / 2} M${len / 2 - 22},-20 L${len / 2 + 4},0 L${len / 2 - 22},20`} transform={`translate(${x},${y}) rotate(${rot})`} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

/** Угол поворота предмета в руке, чтобы он стоял вертикально в кадре (кисть вращается вместе с предплечьем).
    side: -1 левая рука (pose.L), 1 правая (pose.R). Передай результат в rot предмета: <Spear rot={heldRot(-1, a1, a2)} />.
    Нужен другой наклон — прибавь градусы: heldRot(...) + 30. */
export const heldRot = (side: -1 | 1, shoulder: number, elbow: number) => (side < 0 ? -(shoulder - elbow) : shoulder - elbow);
