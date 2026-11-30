import React from 'react';
import {noise1, rnd, shade, clamp, lerp} from './util';

/* ------------------------------------------------------------------
   Параметрическая бумажная кукла «Ты в истории».
   Система координат куклы: (0,0) — точка на полу между ступнями,
   вверх — отрицательный y. Рост без головного убора ≈ 912.
   Каждая часть — «вырезка из бумаги»: свой фильтр (тень на нижний слой,
   тёплый контровой кант со стороны света, собственная тень с обратной),
   суставы — латунные заклёпки.
------------------------------------------------------------------- */

export type Emotion = 'neutral' | 'smug' | 'puzzled' | 'fear' | 'angry' | 'sad' | 'surprised' | 'sly' | 'laugh' | 'stern';
export type Hand = 'open' | 'fist' | 'point' | 'palm';
export type Garment = 'robe' | 'tunic' | 'kaftan' | 'kilt' | 'coat' | 'dress' | 'toga';
export type Headgear =
  | 'none' | 'crown' | 'kidaris' | 'bashlyk' | 'softcap' | 'hood' | 'coif' | 'helmet' | 'laurel'
  | 'nemes' | 'turban' | 'furhat' | 'tricorne' | 'tophat' | 'bonnet' | 'kerchief' | 'circlet';
export type Hair = 'short' | 'bob' | 'long' | 'bald' | 'curly' | 'bun' | 'wig' | 'egypt' | 'tonsure';
export type Beard = 'none' | 'short' | 'long' | 'persian' | 'moustache' | 'goatee' | 'full';
export type Pattern = 'none' | 'dots' | 'zigzag' | 'meander' | 'diamonds' | 'stripes' | 'rosettes';

export type Look = {
  skin?: 'light' | 'olive' | 'brown' | 'pale';
  hair?: Hair;
  hairColor?: string;
  beard?: Beard;
  headgear?: Headgear;
  hatColor?: string;
  hatTrim?: string;
  garment?: Garment;
  main?: string; // основной цвет одежды
  second?: string; // отделка / кайма
  under?: string; // нижняя рубаха / штаны
  belt?: string | null;
  pattern?: Pattern;
  cloak?: string | null; // плащ за спиной
  sleeves?: 'long' | 'bare' | 'short';
  boots?: string;
  collar?: 'round' | 'v' | 'wrap' | 'usekh' | 'lapels' | 'band' | 'none'; // 'none' — без воротника (простой работник в юбке-схенти)
  build?: number; // 0.9 худой … 1.15 широкий
  tall?: number; // 0.9 … 1.1
  age?: number; // 0 молодой … 1 старый (морщины, седина)
  bandage?: boolean; // повязка на лбу (раненый, больной)
};

export type Pose = {
  L?: [number, number]; // левая рука (слева на экране): [плечо, локоть] в градусах
  R?: [number, number];
  handL?: Hand;
  handR?: Hand;
  lean?: number; // наклон корпуса, градусы
  head?: number; // наклон головы, градусы
  turn?: number; // поворот лица -1…1
  lookX?: number; // взгляд -1…1
  lookY?: number;
};

export const SKIN = {
  light: {base: '#E6B48A', sh: '#B4764E', blush: '#D8846A', lip: '#A8543E'},
  pale: {base: '#EFCBA4', sh: '#C49670', blush: '#DE9A82', lip: '#B0624C'},
  olive: {base: '#D29A62', sh: '#9C6236', blush: '#C8744E', lip: '#8E4530'},
  brown: {base: '#A96C3A', sh: '#70401E', blush: '#B45E3C', lip: '#6E3020'},
};

const EMO: Record<Emotion, {bl: number; br: number; bh: number; up: number; lo: number; slant: number; mouth: string; pupil: number}> = {
  //            бровь лев/прав (угол), высота, верхнее веко, нижнее, раскос, рот
  neutral: {bl: 0, br: 0, bh: 0, up: 20, lo: 8, slant: 0, mouth: 'flat', pupil: 1},
  stern: {bl: 10, br: 10, bh: 3, up: 15, lo: 6, slant: 3, mouth: 'frown', pupil: 0.95},
  smug: {bl: -6, br: 8, bh: -2, up: 12, lo: 6, slant: 0, mouth: 'smirk', pupil: 1},
  sly: {bl: 6, br: -10, bh: 0, up: 10, lo: 7, slant: 0, mouth: 'smirk', pupil: 1},
  puzzled: {bl: -14, br: 10, bh: -3, up: 20, lo: 8, slant: 0, mouth: 'wry', pupil: 0.95},
  fear: {bl: -18, br: -18, bh: -9, up: 28, lo: 12, slant: -5, mouth: 'grit', pupil: 0.7},
  surprised: {bl: -8, br: -8, bh: -12, up: 28, lo: 11, slant: 0, mouth: 'open', pupil: 0.8},
  angry: {bl: 20, br: 20, bh: 6, up: 14, lo: 7, slant: 6, mouth: 'grit', pupil: 0.9},
  sad: {bl: -20, br: -20, bh: -2, up: 14, lo: 8, slant: -7, mouth: 'frown', pupil: 1},
  laugh: {bl: -6, br: -6, bh: -5, up: 7, lo: 3, slant: 0, mouth: 'laugh', pupil: 1},
};

const HEAD_PATH =
  'M -88,-30 C -92,-100 -50,-114 0,-114 C 50,-114 92,-100 88,-30 C 88,30 72,84 32,104 C 12,114 -12,114 -32,104 C -72,84 -88,30 -88,-30 Z';

const Brad: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 7}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r + 1.5} fill="#3a2208" opacity={0.55} />
    <circle r={r} fill="#C9973A" />
    <circle r={r * 0.62} cx={-r * 0.2} cy={-r * 0.22} fill="#F3D27A" />
    <circle r={r * 0.2} cx={-r * 0.3} cy={-r * 0.34} fill="#FFF3C8" />
  </g>
);

/** Фильтр «бумажная вырезка под свечой» для одной части куклы. */
const LitFilter: React.FC<{id: string; lx: number; rim: string; rimK: number; depth?: number; w?: number}> = ({id, lx, rim, rimK, depth = 1, w = 9}) => (
  <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation={9 * depth} result="b" />
    <feOffset in="b" dx={-lx * 8 * depth} dy={10 * depth} result="sh0" />
    <feFlood floodColor="#160703" floodOpacity={0.62} />
    <feComposite in2="sh0" operator="in" result="sh" />
    <feOffset in="SourceAlpha" dx={-lx * w} dy={w * 0.45} result="o1" />
    <feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" />
    <feGaussianBlur in="rimA" stdDeviation={1.4} result="rimB" />
    <feFlood floodColor={rim} floodOpacity={rimK} />
    <feComposite in2="rimB" operator="in" result="rim0" />
    <feComposite in="rim0" in2="SourceAlpha" operator="in" result="rim" />
    <feOffset in="SourceAlpha" dx={lx * 26} dy={-12} result="o2" />
    <feComposite in="SourceAlpha" in2="o2" operator="out" result="coreA" />
    <feGaussianBlur in="coreA" stdDeviation={13} result="coreB" />
    <feFlood floodColor="#1c0803" floodOpacity={0.58} />
    <feComposite in2="coreB" operator="in" result="core0" />
    <feComposite in="core0" in2="SourceAlpha" operator="in" result="core" />
    <feMerge>
      <feMergeNode in="sh" />
      <feMergeNode in="SourceGraphic" />
      <feMergeNode in="core" />
      <feMergeNode in="rim" />
    </feMerge>
  </filter>
);

const PatternDef: React.FC<{id: string; kind: Pattern; a: string; b: string}> = ({id, kind, a, b}) => {
  const s = 44;
  let body: React.ReactNode = null;
  if (kind === 'dots') body = <><circle cx={11} cy={22} r={5} fill={b} /><circle cx={33} cy={22} r={5} fill={b} /></>;
  if (kind === 'zigzag') body = <path d="M0,34 L11,10 L22,34 L33,10 L44,34" fill="none" stroke={b} strokeWidth={5} strokeLinejoin="miter" />;
  if (kind === 'meander') body = <path d="M0,36 H8 V8 H30 V26 H18 V18 M30,36 H44" fill="none" stroke={b} strokeWidth={4.5} />;
  if (kind === 'diamonds') body = <><path d="M22,5 L38,22 L22,39 L6,22 Z" fill={b} /><path d="M22,14 L30,22 L22,30 L14,22 Z" fill={a} /></>;
  if (kind === 'stripes') body = <><rect x={0} y={0} width={10} height={44} fill={b} /><rect x={22} y={0} width={10} height={44} fill={b} /></>;
  if (kind === 'rosettes') body = <>{[0, 60, 120, 180, 240, 300].map((d) => <ellipse key={d} cx={22} cy={12} rx={4} ry={8} fill={b} transform={`rotate(${d} 22 22)`} />)}<circle cx={22} cy={22} r={4} fill={a} /></>;
  return (
    <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
      <rect width={s} height={s} fill={a} />
      {body}
    </pattern>
  );
};

/** Общий свет на фигуру: широкая мягкая тень с дальней от света стороны и тёплый засвет с ближней. */
const FormFilter: React.FC<{id: string; lx: number; k: number}> = ({id, lx, k}) => (
  <filter id={id} x="-25%" y="-15%" width="150%" height="130%" colorInterpolationFilters="sRGB">
    <feOffset in="SourceAlpha" dx={lx * 120} dy={-40} result="o" />
    <feComposite in="SourceAlpha" in2="o" operator="out" result="a" />
    <feGaussianBlur in="a" stdDeviation={46} result="b" />
    <feFlood floodColor="#1a0804" floodOpacity={k} />
    <feComposite in2="b" operator="in" result="c0" />
    <feComposite in="c0" in2="SourceAlpha" operator="in" result="c" />
    <feOffset in="SourceAlpha" dx={-lx * 150} dy={30} result="o3" />
    <feComposite in="SourceAlpha" in2="o3" operator="out" result="a3" />
    <feGaussianBlur in="a3" stdDeviation={40} result="b3" />
    <feFlood floodColor="#FFB45A" floodOpacity={k * 0.32} />
    <feComposite in2="b3" operator="in" result="w0" />
    <feComposite in="w0" in2="SourceAlpha" operator="in" result="w" />
    <feMerge>
      <feMergeNode in="SourceGraphic" />
      <feMergeNode in="c" />
      <feMergeNode in="w" />
    </feMerge>
  </filter>
);

/* ----------------------------- РУКА ----------------------------- */
const HandShape: React.FC<{kind: Hand; skin: typeof SKIN.light; side: number}> = ({kind, skin, side}) => {
  // локально: (0,0) — запястье, кисть уходит вниз (+y)
  const s = side; // -1 левая, 1 правая: большой палец к центру тела
  if (kind === 'fist')
    return (
      <g>
        <rect x={-21} y={-4} width={42} height={42} rx={15} fill={skin.base} />
        <path d="M-12,20 v14 M-2,21 v15 M8,20 v14" stroke={skin.sh} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
        <ellipse cx={-s * 17} cy={14} rx={8} ry={13} fill={skin.base} stroke={skin.sh} strokeWidth={1.5} />
      </g>
    );
  if (kind === 'point')
    return (
      <g>
        <rect x={-20} y={-4} width={40} height={38} rx={14} fill={skin.base} />
        <rect x={s * 2 - 7.5} y={18} width={15} height={48} rx={7.5} fill={skin.base} stroke={skin.sh} strokeWidth={1.4} />
        <path d="M-10,22 v10 M0,24 v0" stroke={skin.sh} strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
        <ellipse cx={-s * 16} cy={14} rx={8} ry={12} fill={skin.base} stroke={skin.sh} strokeWidth={1.5} />
      </g>
    );
  if (kind === 'palm')
    return (
      <g>
        {[-15, -5, 5, 15].map((x, i) => (
          <rect key={i} x={x - 5.5} y={22} width={11} height={[36, 44, 42, 32][i]} rx={5.5} fill={skin.base} stroke={skin.sh} strokeWidth={1.2} />
        ))}
        <rect x={-23} y={-4} width={46} height={40} rx={14} fill={skin.base} />
        <ellipse cx={-s * 24} cy={12} rx={8} ry={15} fill={skin.base} stroke={skin.sh} strokeWidth={1.4} transform={`rotate(${s * 28} ${-s * 24} 12)`} />
        <path d="M-12,14 Q0,22 12,12" stroke={skin.sh} strokeWidth={2} fill="none" opacity={0.6} />
      </g>
    );
  return (
    <g>
      <path d="M-19,-4 h38 q4,0 4,6 v26 q0,26 -23,26 q-23,0 -23,-26 v-26 q0,-6 4,-6 z" fill={skin.base} />
      <path d="M-8,34 v14 M2,35 v15 M11,33 v13" stroke={skin.sh} strokeWidth={2.2} strokeLinecap="round" opacity={0.65} />
      <ellipse cx={-s * 19} cy={16} rx={7.5} ry={14} fill={skin.base} stroke={skin.sh} strokeWidth={1.4} transform={`rotate(${s * 14} ${-s * 19} 16)`} />
    </g>
  );
};

const Arm: React.FC<{
  side: number; a1: number; a2: number; hand: Hand; skin: typeof SKIN.light; sleeve: string; trim: string;
  bare: boolean; short: boolean; filter: string; held?: React.ReactNode; w: number;
}> = ({side, a1, a2, hand, skin, sleeve, trim, bare, short, filter, held, w}) => {
  const UP = 148;
  const FO = 138;
  const r1 = side < 0 ? a1 : -a1;
  const r2 = side < 0 ? -a2 : a2;
  const upCol = bare ? skin.base : sleeve;
  const foCol = bare || short ? skin.base : sleeve;
  return (
    <g transform={`rotate(${r1})`}>
      <g transform={`translate(0,${UP}) rotate(${r2})`}>
        <g filter={filter}>
          <path d={`M${-26 * w},-14 Q0,-26 ${26 * w},-14 L${21 * w},${FO} Q0,${FO + 8} ${-21 * w},${FO} Z`} fill={foCol} />
          {!bare && !short && <path d={`M${-22 * w},${FO - 22} Q0,${FO - 14} ${22 * w},${FO - 22} L${21 * w},${FO} Q0,${FO + 8} ${-21 * w},${FO} Z`} fill={trim} />}
          {(bare || short) && <path d={`M${-22 * w},${FO - 30} Q0,${FO - 24} ${22 * w},${FO - 30} L${22 * w},${FO - 18} Q0,${FO - 12} ${-22 * w},${FO - 18} Z`} fill="#C9973A" />}
        </g>
        <g transform={`translate(0,${FO})`}>
          <g filter={filter}>
            <HandShape kind={hand} skin={skin} side={side} />
          </g>
          {held}
        </g>
        <Brad x={0} y={0} r={6.5} />
      </g>
      <g filter={filter}>
        <path d={`M${-31 * w},-10 Q0,-34 ${31 * w},-10 L${27 * w},${UP + 4} Q0,${UP + 20} ${-27 * w},${UP + 4} Z`} fill={upCol} />
        {short && !bare && <path d={`M${-29 * w},${UP - 60} L${29 * w},${UP - 60} L${27 * w},${UP + 4} Q0,${UP + 20} ${-27 * w},${UP + 4} Z`} fill={skin.base} />}
        {short && !bare && <path d={`M${-30 * w},${UP - 72} L${30 * w},${UP - 72} L${29 * w},${UP - 56} L${-29 * w},${UP - 56} Z`} fill={trim} />}
      </g>
      <Brad x={0} y={2} r={7.5} />
    </g>
  );
};

/* ----------------------------- ЛИЦО ----------------------------- */
const Eye: React.FC<{id: string; x: number; y: number; up: number; lo: number; slant: number; lookX: number; lookY: number; pupil: number; side: number; narrow: number}> = ({
  id, x, y, up, lo, slant, lookX, lookY, pupil, side, narrow,
}) => {
  const w = 18 * narrow;
  const shape = `M ${-w},0 Q 0,${-up * 1.9} ${w},0 Q 0,${lo * 1.9} ${-w},0 Z`;
  return (
    <g transform={`translate(${x},${y}) rotate(${side * slant})`}>
      <clipPath id={id}>
        <path d={shape} />
      </clipPath>
      {/* впадина глаза */}
      <ellipse cx={0} cy={-3} rx={w + 6} ry={14} fill="#5a2c14" opacity={0.12} />
      <path d={shape} fill="#F4E6CC" />
      <g clipPath={`url(#${id})`}>
        <circle cx={lookX * 6} cy={lookY * 4 + 1} r={10.5} fill="#3A2113" />
        <circle cx={lookX * 6} cy={lookY * 4 + 1} r={10.5} fill="none" stroke="#1d0f08" strokeWidth={2} />
        <circle cx={lookX * 6} cy={lookY * 4 + 1} r={4.8 * pupil} fill="#0d0705" />
        <circle cx={lookX * 6 - 3.5} cy={lookY * 4 - 3.5} r={2.8} fill="#FFE1A0" />
        <circle cx={lookX * 6 + 4} cy={lookY * 4 + 4.5} r={1.3} fill="#FFB25A" opacity={0.8} />
        <path d={`M ${-w},0 Q 0,${-up * 1.9} ${w},0 L ${w},${-up} L ${-w},${-up} Z`} fill="#2a1208" opacity={0.28} transform="translate(0,5)" />
      </g>
      <path d={`M ${-w - 1},0 Q 0,${-up * 1.9} ${w + 1},0`} fill="none" stroke="#24100a" strokeWidth={3.6} strokeLinecap="round" />
      <path d={`M ${-w + 3},${1} Q 0,${lo * 1.9} ${w - 3},${1}`} fill="none" stroke="#7a4326" strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
      <path d={`M ${-w + 1},${-up * 0.95 - 7} Q 0,${-up * 0.95 - 13} ${w - 1},${-up * 0.95 - 7}`} fill="none" stroke="#7a4326" strokeWidth={1.8} strokeLinecap="round" opacity={0.45} />
    </g>
  );
};

const Mouth: React.FC<{kind: string; lip: string; sh: string}> = ({kind, lip, sh}) => {
  const dark = '#3a130c';
  switch (kind) {
    case 'smirk':
      return <g><path d="M-17,3 Q2,9 19,-7" fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" /><path d="M17,-11 q5,3 3,9" fill="none" stroke={sh} strokeWidth={2.4} strokeLinecap="round" /><path d="M-8,13 Q2,17 10,11" fill="none" stroke={sh} strokeWidth={2.4} strokeLinecap="round" opacity={0.6} /></g>;
    case 'wry':
      return <g><path d="M-15,4 Q-4,-2 4,2 Q10,5 16,0" fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" /><path d="M-6,13 Q2,16 8,12" fill="none" stroke={sh} strokeWidth={2.4} strokeLinecap="round" opacity={0.6} /></g>;
    case 'frown':
      return <g><path d="M-17,6 Q0,-7 17,6" fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" /><path d="M-8,15 Q0,12 8,15" fill="none" stroke={sh} strokeWidth={2.4} strokeLinecap="round" opacity={0.6} /></g>;
    case 'open':
      return <g><ellipse cx={0} cy={3} rx={11} ry={14} fill={dark} /><ellipse cx={0} cy={3} rx={11} ry={14} fill="none" stroke={lip} strokeWidth={3} /><path d="M-7,-6 Q0,-3 7,-6" stroke="#F4E6CC" strokeWidth={3.4} fill="none" strokeLinecap="round" /></g>;
    case 'grit':
      return <g><path d="M-19,-5 Q0,-10 19,-5 Q21,6 17,11 Q0,15 -17,11 Q-21,6 -19,-5 Z" fill="#F1E3C6" stroke={dark} strokeWidth={3.4} /><path d="M-18,3 H18 M-9,-7 V12 M0,-8 V13 M9,-7 V12" stroke={dark} strokeWidth={1.6} opacity={0.7} /></g>;
    case 'laugh':
      return <g><path d="M-21,-5 Q0,0 21,-5 Q16,22 0,22 Q-16,22 -21,-5 Z" fill={dark} stroke={lip} strokeWidth={3} /><path d="M-17,-3 Q0,2 17,-3 L15,4 Q0,8 -15,4 Z" fill="#F4E6CC" /><ellipse cx={0} cy={17} rx={9} ry={5} fill="#B4503C" /></g>;
    case 'smile':
      return <g><path d="M-18,-3 Q0,12 18,-3" fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" /></g>;
    default:
      return <g><path d="M-16,1 Q0,4 16,1" fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" /><path d="M-7,11 Q0,14 7,11" fill="none" stroke={sh} strokeWidth={2.4} strokeLinecap="round" opacity={0.6} /></g>;
  }
};

const BeardShape: React.FC<{kind: Beard; col: string; id: string}> = ({kind, col, id}) => {
  const dk = shade(col, -0.35);
  const lt = shade(col, 0.18);
  if (kind === 'none') return null;
  if (kind === 'moustache')
    return <path d="M0,50 C-10,44 -26,48 -34,60 C-22,58 -10,60 0,56 C10,60 22,58 34,60 C26,48 10,44 0,50 Z" fill={col} />;
  if (kind === 'goatee')
    return <g><path d="M0,50 C-10,44 -24,48 -30,58 C-20,56 -10,58 0,55 C10,58 20,56 30,58 C24,48 10,44 0,50 Z" fill={col} /><path d="M-16,84 Q0,76 16,84 Q14,128 0,142 Q-14,128 -16,84 Z" fill={col} /></g>;
  if (kind === 'short')
    return <g><path d="M-84,10 C-84,70 -62,112 -30,122 Q0,130 30,122 C62,112 84,70 84,10 C80,44 66,60 46,58 Q0,112 -46,58 C-66,60 -80,44 -84,10 Z" fill={col} /><path d="M0,50 C-10,44 -26,48 -34,60 C-22,58 -10,60 0,56 C10,60 22,58 34,60 C26,48 10,44 0,50 Z" fill={dk} /></g>;
  if (kind === 'full')
    return <g><path d="M-86,6 C-90,90 -60,150 0,168 C60,150 90,90 86,6 C80,44 66,60 46,58 Q0,118 -46,58 C-66,60 -80,44 -86,6 Z" fill={col} /><path d="M-40,110 Q-30,140 -10,158 M0,104 V162 M40,110 Q30,140 10,158" stroke={dk} strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" /><path d="M0,50 C-10,44 -26,48 -36,62 C-22,60 -10,62 0,57 C10,62 22,60 36,62 C26,48 10,44 0,50 Z" fill={dk} /></g>;
  if (kind === 'long')
    return <g><path d="M-86,6 C-92,90 -50,170 -10,236 Q0,250 10,236 C50,170 92,90 86,6 C80,44 66,60 46,58 Q0,118 -46,58 C-66,60 -80,44 -86,6 Z" fill={col} /><path d="M-36,112 Q-24,170 -6,222 M0,104 V232 M36,112 Q24,170 6,222" stroke={dk} strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" /><path d="M0,50 C-10,44 -26,48 -38,64 C-22,62 -10,62 0,57 C10,62 22,62 38,64 C26,48 10,44 0,50 Z" fill={dk} /></g>;
  // persian — длинная прямоугольная борода рядами завитков, как на рельефах Персеполя
  const rows = [92, 116, 140, 164, 188, 212];
  return (
    <g>
      <clipPath id={id}>
        <path d="M-86,6 C-90,60 -76,96 -66,120 L-58,222 Q0,246 58,222 L66,120 C76,96 90,60 86,6 C80,44 66,60 46,58 Q0,118 -46,58 C-66,60 -80,44 -86,6 Z" />
      </clipPath>
      <path d="M-86,6 C-90,60 -76,96 -66,120 L-58,222 Q0,246 58,222 L66,120 C76,96 90,60 86,6 C80,44 66,60 46,58 Q0,118 -46,58 C-66,60 -80,44 -86,6 Z" fill={col} />
      <g clipPath={`url(#${id})`}>
        {rows.map((y, r) =>
          [-70, -50, -30, -10, 10, 30, 50, 70].map((x, i) => (
            <g key={r + '_' + i} transform={`translate(${x + (r % 2) * 10},${y + 8})`}>
              <circle r={10} fill="none" stroke={lt} strokeWidth={2.4} opacity={0.75} />
              <path d="M-4,0 a4,4 0 1 1 4,4" fill="none" stroke={lt} strokeWidth={2.2} opacity={0.75} />
            </g>
          )),
        )}
        <path d="M-70,224 H70 V250 H-70 Z" fill={dk} opacity={0.5} />
      </g>
      {[[85, 16], [80, 36], [69, 52], [52, 60], [36, 70], [18, 82]].map(([x, y], i) => (
        <g key={i}><circle cx={x} cy={y} r={11.5} fill={col} /><circle cx={-x} cy={y} r={11.5} fill={col} /></g>
      ))}
      <circle cx={0} cy={90} r={11.5} fill={col} />
      <path d="M0,50 C-10,42 -30,46 -44,66 C-26,62 -10,62 0,57 C10,62 26,62 44,66 C30,46 10,42 0,50 Z" fill={dk} />
    </g>
  );
};

const HairBack: React.FC<{kind: Hair; col: string}> = ({kind, col}) => {
  if (kind === 'long') return <path d="M-96,-40 C-104,40 -110,120 -92,170 Q0,196 92,170 C110,120 104,40 96,-40 Z" fill={shade(col, -0.2)} />;
  if (kind === 'bob') return <path d="M-98,-40 C-104,20 -100,66 -86,92 L86,92 C100,66 104,20 98,-40 Z" fill={shade(col, -0.2)} />;
  if (kind === 'curly') return <g fill={shade(col, -0.2)}>{[-90, -96, -92, 90, 96, 92].map((x, i) => <circle key={i} cx={x} cy={[-30, 12, 52][i % 3]} r={28} />)}</g>;
  if (kind === 'wig') return <g fill={shade(col, -0.12)}>{[-92, -98, -96, 92, 98, 96].map((x, i) => <ellipse key={i} cx={x} cy={[-10, 34, 78][i % 3]} rx={26} ry={24} />)}</g>;
  if (kind === 'egypt') return <path d="M-100,-60 L-108,130 L-52,130 L-60,20 L60,20 L52,130 L108,130 L100,-60 Z" fill={shade(col, -0.1)} />;
  if (kind === 'bun') return <circle cx={0} cy={-122} r={34} fill={shade(col, -0.15)} />;
  return null;
};

const HairFront: React.FC<{kind: Hair; col: string}> = ({kind, col}) => {
  const dk = shade(col, -0.3);
  if (kind === 'bald') return null;
  if (kind === 'tonsure') return <g><path d="M-90,-36 C-92,-66 -84,-86 -70,-98 C-66,-70 -72,-44 -80,-14 Z" fill={col} /><path d="M90,-36 C92,-66 84,-86 70,-98 C66,-70 72,-44 80,-14 Z" fill={col} /></g>;
  if (kind === 'egypt') return <g><path d="M-92,-30 C-96,-104 -50,-120 0,-120 C50,-120 96,-104 92,-30 L88,-52 L-88,-52 Z" fill={col} /><path d="M-90,-50 H90" stroke="#C9973A" strokeWidth={7} /></g>;
  if (kind === 'wig') return <g><path d="M-92,-20 C-100,-110 -50,-128 0,-128 C50,-128 100,-110 92,-20 C84,-62 50,-84 0,-84 C-50,-84 -84,-62 -92,-20 Z" fill={col} /><path d="M-60,-104 Q-30,-116 0,-104 Q30,-116 60,-104" stroke={dk} strokeWidth={3} fill="none" opacity={0.5} /></g>;
  if (kind === 'curly') return <g fill={col}>{[-72, -44, -14, 16, 46, 72].map((x, i) => <circle key={i} cx={x} cy={-92 - (i % 2) * 8 + Math.abs(x) * 0.25} r={26} />)}</g>;
  if (kind === 'bun' || kind === 'long')
    return <g><path d="M-92,-16 C-98,-106 -50,-122 0,-122 C50,-122 98,-106 92,-16 C82,-58 50,-90 0,-94 C-50,-90 -82,-58 -92,-16 Z" fill={col} /><path d="M0,-120 V-92" stroke={dk} strokeWidth={3} opacity={0.5} /></g>;
  if (kind === 'bob')
    return <g><path d="M-92,-6 C-100,-106 -50,-124 0,-124 C50,-124 100,-106 92,-6 C90,-40 86,-58 80,-66 L-80,-66 C-86,-58 -90,-40 -92,-6 Z" fill={col} /><path d="M-78,-66 H78" stroke={dk} strokeWidth={2.5} opacity={0.4} /></g>;
  return <g><path d="M-91,-28 C-96,-104 -50,-121 0,-121 C50,-121 96,-104 91,-28 C84,-64 60,-86 20,-88 C-20,-84 -70,-70 -91,-28 Z" fill={col} /><path d="M-30,-112 Q0,-100 30,-96" stroke={dk} strokeWidth={3} fill="none" opacity={0.45} /></g>;
};

const Hat: React.FC<{kind: Headgear; col: string; trim: string; id: string}> = ({kind, col, trim, id}) => {
  const dk = shade(col, -0.3);
  const lt = shade(col, 0.2);
  switch (kind) {
    case 'crown':
      return <g><path d="M-80,-78 L-90,-170 L-52,-128 L-28,-186 L0,-132 L28,-186 L52,-128 L90,-170 L80,-78 Z" fill={col} /><path d="M-82,-100 H82 V-76 H-82 Z" fill={dk} />{[-56, -28, 0, 28, 56].map((x, i) => <circle key={i} cx={x} cy={-88} r={7} fill={i % 2 ? '#3E8E7E' : '#B5322A'} stroke="#3a2208" strokeWidth={1.5} />)}{[-90, -28, 28, 90].map((x, i) => <circle key={i} cx={x} cy={i % 3 ? -186 : -170} r={7} fill={lt} />)}</g>;
    case 'circlet':
      return <g><path d="M-90,-58 Q0,-84 90,-58 L88,-40 Q0,-66 -88,-40 Z" fill={col} /><circle cx={0} cy={-64} r={9} fill="#B5322A" stroke="#3a2208" strokeWidth={1.5} /></g>;
    case 'kidaris': // персидская царская тиара: расширяющийся кверху цилиндр с зубцами
      return (
        <g transform="translate(0,-14) scale(1,0.8) translate(0,14)">
          <path d="M-84,-62 L-96,-196 L96,-196 L84,-62 Q0,-84 -84,-62 Z" fill={col} />
          {[-72, -36, 0, 36, 72].map((x, i) => <path key={i} d={`M${x * 1.02},-74 L${x * 1.16},-194`} stroke={dk} strokeWidth={4} opacity={0.5} />)}
          <path d="M-97,-196 L-97,-222 L-78,-222 L-78,-206 L-58,-206 L-58,-222 L-38,-222 L-38,-206 L-18,-206 L-18,-222 L18,-222 L18,-206 L38,-206 L38,-222 L58,-222 L58,-206 L78,-206 L78,-222 L97,-222 L97,-196 Z" fill={lt} />
          <path d="M-86,-84 Q0,-106 86,-84 L84,-62 Q0,-84 -84,-62 Z" fill={trim} />
          {[-60, -30, 0, 30, 60].map((x, i) => <circle key={i} cx={x} cy={-80 - (1 - Math.abs(x) / 60) * 9} r={5} fill={i % 2 ? '#3E8E7E' : '#B5322A'} />)}
        </g>
      );
    case 'bashlyk': // скифский островерхий башлык с наушами
      return <g><path d="M-96,-30 C-100,-110 -60,-150 -10,-176 C10,-200 40,-206 58,-190 C40,-186 34,-170 44,-150 C80,-124 100,-90 96,-30 L104,70 L74,84 L80,-30 C60,-70 -60,-70 -80,-30 L-74,84 L-104,70 Z" fill={col} /><path d="M-82,-44 C-56,-78 56,-78 82,-44" fill="none" stroke={trim} strokeWidth={9} /><path d="M-98,60 L-76,72 M98,60 L76,72" stroke={trim} strokeWidth={7} /></g>;
    case 'softcap': // мягкая персидская шапка-тиара с повязкой под подбородок
      return <g><path d="M-94,-24 C-100,-110 -60,-146 0,-150 C40,-152 78,-140 92,-112 C100,-90 96,-50 94,-24 C70,-66 -70,-66 -94,-24 Z" fill={col} /><path d="M60,-140 C92,-150 110,-126 100,-104 C96,-120 82,-128 64,-124 Z" fill={dk} /><path d="M-92,-40 C-60,-76 60,-76 92,-40" fill="none" stroke={trim} strokeWidth={8} /><path d="M-92,-20 C-98,40 -80,96 -40,116 L-34,104 C-66,86 -82,40 -80,-16 Z" fill={col} /><path d="M92,-20 C98,40 80,96 40,116 L34,104 C66,86 82,40 80,-16 Z" fill={col} /></g>;
    case 'hood':
      return <g><path d="M-100,-10 C-112,-110 -56,-140 0,-140 C56,-140 112,-110 100,-10 C104,60 96,110 70,140 L50,120 C80,80 84,30 80,-20 C70,-70 30,-92 0,-92 C-30,-92 -70,-70 -80,-20 C-84,30 -80,80 -50,120 L-70,140 C-96,110 -104,60 -100,-10 Z" fill={col} /><path d="M-80,-20 C-70,-70 -30,-92 0,-92 C30,-92 70,-70 80,-20" fill="none" stroke={dk} strokeWidth={5} opacity={0.5} /></g>;
    case 'coif':
      return <g><path d="M-94,-10 C-100,-106 -52,-124 0,-124 C52,-124 100,-106 94,-10 C92,40 86,80 60,112 L46,104 C70,70 78,30 78,-16 C70,-64 30,-86 0,-86 C-30,-86 -70,-64 -78,-16 C-78,30 -70,70 -46,104 L-60,112 C-86,80 -92,40 -94,-10 Z" fill={col} /><path d="M0,-124 V-88" stroke={dk} strokeWidth={2.5} opacity={0.5} /></g>;
    case 'helmet':
      return <g><path d="M-92,-40 C-92,-120 -40,-168 0,-176 C40,-168 92,-120 92,-40 Q0,-64 -92,-40 Z" fill={col} /><path d="M-94,-52 Q0,-76 94,-52 L92,-34 Q0,-58 -92,-34 Z" fill={trim} /><path d="M-9,-58 L9,-58 L7,26 L-7,26 Z" fill={trim} /><path d="M0,-176 V-64" stroke={lt} strokeWidth={4} opacity={0.6} /><circle cx={0} cy={-180} r={9} fill={trim} /></g>;
    case 'laurel':
      return <g>{[-1, 1].map((s) => [0, 1, 2, 3, 4].map((i) => <ellipse key={s + '_' + i} cx={s * (86 - i * 16)} cy={-54 - i * 14} rx={8} ry={18} fill={i % 2 ? col : lt} transform={`rotate(${s * (50 - i * 8)} ${s * (86 - i * 16)} ${-54 - i * 14})`} />))}</g>;
    case 'nemes':
      return <g><clipPath id={id}><path d="M-96,-40 C-100,-110 -50,-128 0,-128 C50,-128 100,-110 96,-40 L132,150 L74,150 L80,-30 C60,-70 -60,-70 -80,-30 L-74,150 L-132,150 Z" /></clipPath><path d="M-96,-40 C-100,-110 -50,-128 0,-128 C50,-128 100,-110 96,-40 L132,150 L74,150 L80,-30 C60,-70 -60,-70 -80,-30 L-74,150 L-132,150 Z" fill={col} /><g clipPath={`url(#${id})`}>{Array.from({length: 13}).map((_, i) => <path key={i} d={`M-140,${-120 + i * 22} Q0,${-150 + i * 22} 140,${-120 + i * 22}`} stroke={trim} strokeWidth={9} fill="none" />)}</g><path d="M-84,-52 Q0,-80 84,-52" stroke="#C9973A" strokeWidth={10} fill="none" /><path d="M0,-74 q-12,-22 0,-40 q12,18 0,40" fill="#C9973A" /></g>;
    case 'turban':
      return <g><path d="M-100,-40 C-116,-110 -60,-164 0,-164 C60,-164 116,-110 100,-40 C60,-78 -60,-78 -100,-40 Z" fill={col} /><path d="M-96,-56 C-50,-110 40,-130 96,-80 M-80,-96 C-30,-140 50,-150 92,-110 M-100,-44 C-40,-80 50,-90 100,-52" stroke={dk} strokeWidth={4} fill="none" opacity={0.5} /><circle cx={0} cy={-108} r={11} fill={trim} stroke="#3a2208" strokeWidth={2} /><path d="M0,-118 q-10,-34 6,-56 q10,26 -6,56" fill={lt} /></g>;
    case 'furhat':
      return <g><path d="M-78,-70 C-70,-150 -30,-176 0,-178 C30,-176 70,-150 78,-70 Z" fill={col} /><path d="M-104,-44 C-108,-84 -84,-98 -60,-94 C-40,-104 -16,-104 0,-96 C16,-104 40,-104 60,-94 C84,-98 108,-84 104,-44 C108,-20 84,-12 66,-22 C44,-10 20,-12 0,-22 C-20,-12 -44,-10 -66,-22 C-84,-12 -108,-20 -104,-44 Z" fill={trim} /><path d="M-70,-60 q10,-14 20,0 M-20,-64 q10,-14 20,0 M30,-62 q10,-14 20,0" stroke={shade(trim, -0.35)} strokeWidth={3} fill="none" opacity={0.6} /></g>;
    case 'tricorne':
      return <g><path d="M-140,-70 C-90,-120 -40,-140 0,-142 C40,-140 90,-120 140,-70 C90,-60 40,-50 0,-48 C-40,-50 -90,-60 -140,-70 Z" fill={col} /><path d="M-60,-120 C-30,-170 30,-170 60,-120 C30,-134 -30,-134 -60,-120 Z" fill={dk} /><path d="M-136,-70 C-90,-62 -40,-52 0,-50 C40,-52 90,-62 136,-70" fill="none" stroke={trim} strokeWidth={6} /></g>;
    case 'tophat':
      return <g><path d="M-70,-90 L-76,-250 L76,-250 L70,-90 Z" fill={col} /><path d="M-72,-124 H72 V-92 H-72 Z" fill={trim} /><path d="M-120,-78 Q0,-110 120,-78 Q0,-64 -120,-78 Z" fill={dk} /><path d="M-50,-244 V-130" stroke={lt} strokeWidth={8} opacity={0.25} /></g>;
    case 'bonnet':
      return <g><path d="M-104,-20 C-116,-116 -56,-146 0,-146 C56,-146 116,-116 104,-20 C96,-66 56,-98 0,-98 C-56,-98 -96,-66 -104,-20 Z" fill={col} /><path d="M-104,-20 C-96,-66 -56,-98 0,-98 C56,-98 96,-66 104,-20" fill="none" stroke={trim} strokeWidth={7} /><path d="M-96,10 C-80,70 -40,110 0,120 M96,10 C80,70 40,110 0,120" stroke={trim} strokeWidth={6} fill="none" /></g>;
    case 'kerchief':
      return <g><path d="M-96,-10 C-104,-106 -52,-126 0,-126 C52,-126 104,-106 96,-10 C100,50 80,100 40,128 L0,150 L-40,128 C-80,100 -100,50 -96,-10 Z M-78,-16 C-78,40 -60,84 -30,104 Q0,112 30,104 C60,84 78,40 78,-16 C70,-64 30,-86 0,-86 C-30,-86 -70,-64 -78,-16 Z" fill={col} fillRule="evenodd" /><path d="M-90,-48 C-60,-92 60,-92 90,-48" stroke={trim} strokeWidth={6} fill="none" /></g>;
    default:
      return null;
  }
};

/* ----------------------------- ТЕЛО ----------------------------- */
const TORSO_TOP = 'M -104,-648 C -74,-668 -44,-674 -30,-674 L 30,-674 C 44,-674 74,-668 104,-648';

function bodyPath(g: Garment) {
  if (g === 'robe' || g === 'toga')
    return `${TORSO_TOP} C 118,-560 106,-470 114,-380 C 124,-250 152,-110 170,-14 Q 0,16 -170,-14 C -152,-110 -124,-250 -114,-380 C -106,-470 -118,-560 -104,-648 Z`;
  if (g === 'dress')
    return `${TORSO_TOP} C 114,-570 96,-500 92,-452 C 150,-330 214,-140 232,-14 Q 0,18 -232,-14 C -214,-140 -150,-330 -92,-452 C -96,-500 -114,-570 -104,-648 Z`;
  if (g === 'tunic')
    return `${TORSO_TOP} C 118,-560 106,-470 114,-400 C 120,-340 132,-290 140,-248 Q 0,-226 -140,-248 C -132,-290 -120,-340 -114,-400 C -106,-470 -118,-560 -104,-648 Z`;
  if (g === 'kaftan')
    return `${TORSO_TOP} C 118,-560 106,-480 112,-420 C 116,-380 122,-350 128,-318 Q 0,-298 -128,-318 C -122,-350 -116,-380 -112,-420 C -106,-480 -118,-560 -104,-648 Z`;
  if (g === 'coat')
    return `${TORSO_TOP} C 118,-560 104,-480 108,-430 C 116,-380 128,-330 136,-272 L 40,-262 L 0,-420 L -40,-262 L -136,-272 C -128,-330 -116,-380 -108,-430 C -104,-480 -118,-560 -104,-648 Z`;
  // kilt: голый торс
  return `${TORSO_TOP} C 116,-570 100,-500 98,-430 L -98,-430 C -100,-500 -116,-570 -104,-648 Z`;
}

const Legs: React.FC<{g: Garment; skin: typeof SKIN.light; under: string; boots: string; second: string; filter: string}> = ({g, skin, under, boots, second, filter}) => {
  if (g === 'robe' || g === 'dress' || g === 'toga')
    return (
      <g filter={filter}>
        <path d="M-70,-20 Q-70,4 -40,6 L-8,6 L-8,-20 Z" fill={boots} />
        <path d="M70,-20 Q70,4 40,6 L8,6 L8,-20 Z" fill={boots} />
      </g>
    );
  const bare = g === 'kilt';
  const legCol = bare ? skin.base : under;
  const top = g === 'coat' ? -300 : g === 'kaftan' ? -340 : -270;
  return (
    <g filter={filter}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 14},${top} L${s * 84},${top} L${s * 68},-60 L${s * 22},-60 Z`} fill={legCol} />
          {g === 'coat' && <path d={`M${s * 20},-190 L${s * 76},-190 L${s * 68},-60 L${s * 22},-60 Z`} fill="#E9DFC8" />}
          {g === 'coat' && <path d={`M${s * 18},-200 L${s * 78},-200 L${s * 77},-186 L${s * 19},-186 Z`} fill={second} />}
          {g === 'kaftan' && [0, 1, 2, 3].map((i) => <path key={i} d={`M${s * (20 + i * 1)},${-300 + i * 56} l${s * 24},-16 l${s * 24},16`} stroke={second} strokeWidth={5} fill="none" opacity={0.85} />)}
          {bare ? (
            <g>
              <path d={`M${s * 18},-18 L${s * 72},-18 Q${s * 96},-10 ${s * 96},6 L${s * 16},6 Z`} fill={skin.base} />
              <path d={`M${s * 14},2 H${s * 98} V10 H${s * 14} Z`} fill={boots} />
              <path d={`M${s * 30},-20 L${s * 60},4 M${s * 62},-20 L${s * 34},4`} stroke={boots} strokeWidth={4} />
            </g>
          ) : (
            <path d={`M${s * 18},-96 L${s * 72},-96 L${s * 70},-34 Q${s * 104},-22 ${s * 102},6 L${s * 16},6 Z`} fill={boots} />
          )}
          {!bare && g !== 'coat' && <path d={`M${s * 17},-98 L${s * 73},-98 L${s * 72},-84 L${s * 18},-84 Z`} fill={shade(boots, 0.25)} />}
          {g === 'coat' && <rect x={s > 0 ? 40 : -62} y={-30} width={22} height={14} rx={3} fill="#C9973A" />}
        </g>
      ))}
    </g>
  );
};

export type PuppetProps = {
  id: string; // уникальный идентификатор (для фильтров)
  frame: number;
  look: Look;
  emotion?: Emotion;
  pose?: Pose;
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  lx?: number; // откуда свет: -1 слева, 1 справа
  rim?: string; // цвет контрового света
  rimK?: number; // сила контрового 0…1
  rimW?: number; // ширина канта, px (9 — интерьер, 5 — ночь у костра)
  dim?: number; // затемнение 0…1 (массовка, задний план)
  held?: {L?: React.ReactNode; R?: React.ReactNode};
  blink?: boolean;
  alive?: number; // сила «живого» покачивания 0…2
  seed?: number;
  sweat?: boolean;
  sit?: boolean; // сидит: рост меньше на 152, верх сиденья — на y куклы − 228 × scale (см. Seat в props2.tsx)
  armsBack?: boolean;
  formK?: number; // сила общей тени формы 0…1
};

export const Puppet: React.FC<PuppetProps> = (p) => {
  const {id, frame, look} = p;
  const lx = p.lx ?? -1;
  const emo = EMO[p.emotion ?? 'neutral'];
  const pose = p.pose ?? {};
  const seed = p.seed ?? id.length * 7.3;
  const alive = p.alive ?? 1;
  const skin = SKIN[look.skin ?? 'light'];
  const g = look.garment ?? 'robe';
  const main = look.main ?? '#7A2E22';
  const second = look.second ?? '#C9973A';
  const under = look.under ?? '#3B2A20';
  const boots = look.boots ?? '#3A2418';
  const hairCol = look.hairColor ?? '#2A1810';
  const build = look.build ?? 1;
  const tall = look.tall ?? 1;
  const sleeves = look.sleeves ?? (g === 'kilt' ? 'bare' : 'long');
  const f1 = `url(#${id}-lit)`;
  const f2 = `url(#${id}-lit2)`;

  // жизнь: дыхание, покачивание, моргание
  const breath = Math.sin(frame * 0.085 + seed) * 0.5 + 0.5;
  const sway = noise1(frame * 0.022, seed) * 1.1 * alive + (pose.lean ?? 0);
  const headTilt = noise1(frame * 0.03, seed + 4) * 2.2 * alive + (pose.head ?? 0);
  const turn = clamp(pose.turn ?? 0, -1, 1);
  const bt = (frame + Math.floor(rnd(seed) * 90)) % 96;
  const blinkK = p.blink === false ? 1 : bt < 2 ? 0.45 : bt < 4 ? 0.06 : bt < 6 ? 0.5 : 1;
  const up = emo.up * blinkK;
  const lo = emo.lo * (0.5 + blinkK * 0.5);
  const lookX = clamp((pose.lookX ?? 0) + noise1(frame * 0.012, seed + 8) * 0.25, -1, 1);
  const lookY = pose.lookY ?? 0;

  const L = pose.L ?? [9, 8];
  const R = pose.R ?? [9, 8];
  const armW = 1 * build;
  const mkArm = (side: number) => (
    <g transform={`translate(${side * 102 * build},-640)`}>
      <Arm
        side={side}
        a1={(side < 0 ? L[0] : R[0]) + Math.sin(frame * 0.06 + seed + side) * 0.9 * alive}
        a2={(side < 0 ? L[1] : R[1]) + Math.sin(frame * 0.05 + seed * 2 + side) * 1.2 * alive}
        hand={(side < 0 ? pose.handL : pose.handR) ?? 'open'}
        skin={skin}
        sleeve={g === 'kilt' ? skin.base : main}
        trim={second}
        bare={sleeves === 'bare'}
        short={sleeves === 'short'}
        filter={f2}
        held={side < 0 ? p.held?.L : p.held?.R}
        w={armW}
      />
    </g>
  );

  const bp = bodyPath(g);
  const patId = `${id}-pat`;
  const hasPat = look.pattern && look.pattern !== 'none';
  const trimFill = hasPat ? `url(#${patId})` : second;
  const fx = turn * 13;

  return (
    <g transform={`translate(${p.x ?? 0},${p.y ?? 0}) scale(${(p.scale ?? 1) * (p.flip ? -1 : 1)},${(p.scale ?? 1) * tall})`} style={p.dim ? {filter: `brightness(${1 - p.dim}) saturate(${1 - p.dim * 0.4})`} : undefined}>
      <defs>
        <LitFilter id={`${id}-lit`} lx={p.flip ? -lx : lx} rim={p.rim ?? '#FFD08A'} rimK={p.rimK ?? 0.75} w={p.rimW ?? 9} />
        <FormFilter id={`${id}-form`} lx={p.flip ? -lx : lx} k={p.formK ?? 0.5} />
        <LitFilter id={`${id}-lit2`} lx={p.flip ? -lx : lx} rim={p.rim ?? '#FFD08A'} rimK={(p.rimK ?? 0.75) * 0.9} depth={0.8} w={p.rimW ?? 9} />
        {hasPat && <PatternDef id={patId} kind={look.pattern!} a={second} b={shade(main, -0.25)} />}
        <clipPath id={`${id}-body`}>
          <path d={bp} />
        </clipPath>
        <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={lx < 0 ? 0 : 0.28} />
          <stop offset="0.5" stopColor="#000" stopOpacity={0.04} />
          <stop offset="1" stopColor="#000" stopOpacity={lx < 0 ? 0.28 : 0} />
        </linearGradient>
      </defs>
      {/* тень на полу */}
      <ellipse cx={-lx * 46} cy={8} rx={210 * build} ry={30} fill="#0c0302" opacity={0.62} style={{filter: 'blur(13px)'}} />
      <g transform={`rotate(${sway}) scale(${build},1)`} filter={`url(#${id}-form)`}>
        {(() => {
          const lowerEl = (
            <>
        {look.cloak && (
          <g filter={f1}>
            <path d="M-112,-650 C-150,-500 -190,-200 -196,-30 Q0,10 196,-30 C190,-200 150,-500 112,-650 Z" fill={look.cloak} />
            <path d="M-150,-420 Q-130,-200 -150,-30 M150,-420 Q130,-200 150,-30" stroke="#000" strokeWidth={5} opacity={0.18} fill="none" />
          </g>
        )}
        {p.armsBack && !p.sit && <>{mkArm(-1)}{mkArm(1)}</>}
        <Legs g={g} skin={skin} under={under} boots={boots} second={second} filter={f1} />
        {/* корпус */}
        <g filter={f1} transform={`translate(0,${-breath * 2.2 * alive})`}>
          <path d={bp} fill={g === 'kilt' ? skin.base : main} />
          <g clipPath={`url(#${id}-body)`}>
            {g === 'kilt' && (
              <g>
                <path d="M-40,-600 Q0,-584 40,-600 M-56,-560 Q-30,-540 0,-548 Q30,-540 56,-560 M0,-548 V-460" stroke={skin.sh} strokeWidth={3.5} fill="none" opacity={0.5} strokeLinecap="round" />
              </g>
            )}
            {(g === 'robe' || g === 'dress' || g === 'toga') && (
              <g>
                {[-110, -70, -34, 34, 70, 110].map((x, i) => (
                  <path key={i} d={`M${x * 0.55},-420 Q${x * 0.9},-220 ${x * 1.25},0`} stroke="#000" strokeWidth={5} opacity={0.14} fill="none" />
                ))}
                <path d={`M-260,-74 Q0,-44 260,-74 L260,30 L-260,30 Z`} fill={trimFill} />
                <path d={`M-260,-80 Q0,-50 260,-80`} stroke={shade(second, 0.25)} strokeWidth={5} fill="none" />
                {g === 'robe' && <path d="M-18,-674 L18,-674 L22,10 L-22,10 Z" fill={trimFill} opacity={0.95} />}
              </g>
            )}
            {g === 'toga' && (
              <g>
                <path d="M-130,-660 C-40,-560 60,-470 150,-430 L170,-330 C40,-380 -80,-470 -150,-560 Z" fill={shade(main, 0.12)} />
                <path d="M-130,-660 C-40,-560 60,-470 150,-430" stroke={second} strokeWidth={14} fill="none" />
                <path d="M-120,-600 C-30,-500 60,-420 160,-384 M-140,-560 C-60,-460 40,-380 164,-350" stroke="#000" strokeWidth={4} opacity={0.14} fill="none" />
              </g>
            )}
            {(g === 'tunic' || g === 'kaftan') && (
              <g>
                <path d={g === 'tunic' ? 'M-200,-286 Q0,-262 200,-286 L200,-200 L-200,-200 Z' : 'M-200,-350 Q0,-330 200,-350 L200,-280 L-200,-280 Z'} fill={trimFill} />
                {g === 'kaftan' && <path d="M-34,-674 L4,-674 L44,-300 L4,-296 Z" fill={trimFill} />}
                {g === 'kaftan' && <path d="M-34,-674 L44,-300" stroke={shade(main, -0.35)} strokeWidth={3} opacity={0.6} />}
                {[-60, 60].map((x, i) => <path key={i} d={`M${x * 0.7},-430 Q${x},-340 ${x * 1.3},-240`} stroke="#000" strokeWidth={5} opacity={0.14} fill="none" />)}
              </g>
            )}
            {g === 'coat' && (
              <g>
                <path d="M-30,-674 L30,-674 L26,-430 L0,-420 L-26,-430 Z" fill={under} />
                {[-610, -560, -510, -460].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#C9973A" />)}
                <path d="M-30,-674 L-74,-640 L-30,-470 L-4,-430 Z" fill={shade(main, -0.22)} />
                <path d="M30,-674 L74,-640 L30,-470 L4,-430 Z" fill={shade(main, -0.22)} />
                <path d="M-24,-676 L24,-676 L16,-610 L0,-590 L-16,-610 Z" fill="#EFE6D2" />
              </g>
            )}
            {g === 'dress' && <path d="M-110,-470 Q0,-440 110,-470 L104,-440 Q0,-412 -104,-440 Z" fill={second} />}
            {/* объём: затемнение со стороны, противоположной свету */}
            <rect x={-260} y={-700} width={520} height={740} fill={`url(#${id}-fold)`} />
          </g>
          {/* воротник */}
          {(look.collar ?? 'round') === 'round' && g !== 'kilt' && g !== 'coat' && <path d="M-46,-676 Q0,-634 46,-676 L40,-680 Q0,-650 -40,-680 Z" fill={second} />}
          {look.collar === 'v' && <path d="M-44,-676 L0,-600 L44,-676 L32,-680 L0,-624 L-32,-680 Z" fill={second} />}
          {look.collar === 'band' && <path d="M-70,-668 Q0,-620 70,-668 L66,-640 Q0,-590 -66,-640 Z" fill={trimFill} />}
          {look.collar === 'wrap' && <path d="M-40,-678 L30,-560 L44,-570 L-22,-682 Z" fill={second} />}
          {(look.collar === 'usekh' || (g === 'kilt' && look.collar === undefined)) && (
            <g>
              <path d="M-96,-656 C-70,-672 -44,-676 -30,-676 Q0,-660 30,-676 C44,-676 70,-672 96,-656 C80,-590 40,-566 0,-566 C-40,-566 -80,-590 -96,-656 Z" fill="#C9973A" />
              <path d="M-80,-650 C-64,-604 -34,-586 0,-586 C34,-586 64,-604 80,-650" stroke="#2F7F86" strokeWidth={11} fill="none" />
              <path d="M-66,-656 C-52,-620 -28,-606 0,-606 C28,-606 52,-620 66,-656" stroke="#B5322A" strokeWidth={8} fill="none" />
            </g>
          )}
          {/* пояс */}
          {look.belt !== null && g !== 'dress' && g !== 'toga' && (
            <g>
              <path d={g === 'kilt' ? 'M-100,-446 Q0,-428 100,-446 L99,-414 Q0,-396 -99,-414 Z' : 'M-112,-452 Q0,-432 112,-452 L112,-420 Q0,-400 -112,-420 Z'} fill={look.belt ?? '#4A2C18'} />
              <rect x={-17} y={-448} width={34} height={38} rx={6} fill="#C9973A" stroke="#3a2208" strokeWidth={2} />
              <rect x={-8} y={-440} width={16} height={22} rx={3} fill={look.belt ?? '#4A2C18'} />
            </g>
          )}
          {g === 'kilt' && (
            <g>
              <path d="M-99,-416 Q0,-398 99,-416 L112,-236 Q0,-214 -112,-236 Z" fill={main} />
              {[-80, -56, -32, 32, 56, 80].map((x) => <path key={x} d={`M${x * 0.88},-410 L${x},-232`} stroke="#000" strokeWidth={3} opacity={0.12} />)}
              <path d="M-26,-412 L26,-412 L44,-226 L-44,-226 Z" fill={trimFill} />
            </g>
          )}
        </g>
            </>
          );
          const upperEl = (
            <>
        {/* шея */}
        <path d="M-30,-700 L30,-700 L34,-664 Q0,-646 -34,-664 Z" fill={skin.sh} />
        {(!p.armsBack || p.sit) && <>{mkArm(-1)}{mkArm(1)}</>}
        {/* ГОЛОВА */}
        <g transform={`translate(0,${-800 - breath * 3 * alive}) rotate(${headTilt})`}>
          <g filter={f1}>
            <HairBack kind={look.hair ?? 'short'} col={hairCol} />
            {look.headgear === 'nemes' && <Hat kind="nemes" col={look.hatColor ?? '#C9973A'} trim={look.hatTrim ?? '#2B4E8C'} id={`${id}-hatc`} />}
          </g>
          <g filter={f1}>
            {/* уши */}
            <ellipse cx={-90 - fx * 0.3} cy={8} rx={13} ry={22} fill={skin.base} />
            <ellipse cx={90 - fx * 0.3} cy={8} rx={13} ry={22} fill={skin.base} />
            <path d={HEAD_PATH} fill={skin.base} />
          </g>
          <clipPath id={`${id}-head`}>
            <path d={HEAD_PATH} />
          </clipPath>
          <g clipPath={`url(#${id}-head)`}>
            {/* скульптурная тень половины лица + румянец */}
            <path d="M34,-116 C64,-112 96,-100 92,-30 C92,30 74,86 32,106 L0,116 C44,60 56,-20 34,-116 Z" fill={skin.sh} opacity={0.6} transform={`scale(${-lx},1)`} style={{filter: 'blur(9px)'}} />
            <ellipse cx={-48 + fx} cy={34} rx={24} ry={15} fill={skin.blush} opacity={0.42} />
            <ellipse cx={48 + fx} cy={34} rx={24} ry={15} fill={skin.blush} opacity={0.42} />
            <path d="M-92,-34 C-60,-62 60,-62 92,-34 L92,-120 L-92,-120 Z" fill="#2a1208" opacity={look.headgear && look.headgear !== 'none' ? 0.42 : 0.16} style={{filter: 'blur(6px)'}} />
            {(look.age ?? 0) > 0.5 && <path d={`M${-52 + fx},-58 Q${fx},-66 ${52 + fx},-58 M${-44 + fx},-72 Q${fx},-78 ${44 + fx},-72 M${-58 + fx},22 q6,12 2,22 M${58 + fx},22 q-6,12 -2,22`} stroke={skin.sh} strokeWidth={2.4} fill="none" opacity={0.7} />}
          </g>
          {/* борода под ртом, лицо поверх */}
          <g filter={f2} transform={`translate(${fx * 0.4},0)`}>
            <BeardShape kind={look.beard ?? 'none'} col={hairCol} id={`${id}-brd`} />
          </g>
          <g transform={`translate(${fx},0)`}>
            <Eye id={`${id}-eL`} x={-37} y={-10} up={up} lo={lo} slant={emo.slant} lookX={lookX} lookY={lookY} pupil={emo.pupil} side={-1} narrow={turn < 0 ? 1 + turn * 0.14 : 1} />
            <Eye id={`${id}-eR`} x={37} y={-10} up={up} lo={lo} slant={emo.slant} lookX={lookX} lookY={lookY} pupil={emo.pupil} side={1} narrow={turn > 0 ? 1 - turn * 0.14 : 1} />
            {/* брови */}
            <path d="M-17,3 Q-2,-8 18,-1" transform={`translate(-38,${-44 + emo.bh}) rotate(${emo.bl})`} fill="none" stroke={shade(hairCol, -0.1)} strokeWidth={7.5} strokeLinecap="round" />
            <path d="M17,3 Q2,-8 -18,-1" transform={`translate(38,${-44 + emo.bh}) rotate(${-emo.br})`} fill="none" stroke={shade(hairCol, -0.1)} strokeWidth={7.5} strokeLinecap="round" />
            {/* нос */}
            <g transform={`translate(${turn * 7},0) scale(${-lx},1)`}>
              <path d="M3,-8 L15,36 Q6,45 -5,40 Z" fill={skin.sh} opacity={0.42} />
              <path d="M2,-6 C5,10 10,26 14,34 Q6,44 -7,39" fill="none" stroke={skin.sh} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M-4,-4 L-2,26" stroke="#fff3d8" strokeWidth={3} strokeLinecap="round" opacity={0.3} />
            </g>
            <g transform={`translate(${turn * 3},70)`}>
              <ellipse cx={0} cy={17} rx={17} ry={6} fill={skin.sh} opacity={0.3} />
              <Mouth kind={emo.mouth} lip={skin.lip} sh={skin.sh} />
            </g>
            {p.sweat && (
              <g>
                <path d="M-70,-50 q-9,16 0,22 q9,-6 0,-22" fill="#CFE6F0" opacity={0.9} transform={`translate(0,${((frame * 1.4) % 46)})`} />
                <path d="M66,-20 q-7,13 0,18 q7,-5 0,-18" fill="#CFE6F0" opacity={0.85} transform={`translate(0,${((frame * 1.1 + 20) % 40)})`} />
              </g>
            )}
          </g>
          <g filter={f1}>
            <HairFront kind={look.hair ?? 'short'} col={hairCol} />
            {look.bandage && (
              <g>
                <path d="M-92,-52 Q0,-84 92,-52 L90,-18 Q0,-50 -90,-18 Z" fill="#E9DFC8" />
                <path d="M-92,-52 Q0,-84 92,-52" stroke="#B8AA8A" strokeWidth={3} fill="none" />
                <path d="M70,-40 l34,-10 l-6,22 Z M74,-36 l30,18 l-22,6 Z" fill="#DDD0B4" />
                <ellipse cx={-30} cy={-50} rx={16} ry={9} fill="#9A3324" opacity={0.55} />
              </g>
            )}
            {look.headgear && look.headgear !== 'none' && look.headgear !== 'nemes' && (
              <Hat kind={look.headgear} col={look.hatColor ?? '#C9973A'} trim={look.hatTrim ?? '#7A2E22'} id={`${id}-hatc`} />
            )}
          </g>
        </g>
            </>
          );
          if (!p.sit) return <>{lowerEl}{upperEl}</>;
          // Сидячая поза: всё выше бёдер опускается на SIT, всё ниже сжимается по вертикали (ноги и подол «уходят на зрителя»).
          const SIT = 152, K = (380 - SIT) / 380, lapCol = g === 'kilt' ? main : g === 'robe' || g === 'dress' || g === 'toga' ? main : under;
          return (
            <>
              <clipPath id={`${id}-sitLo`}><rect x={-400} y={-380 + SIT} width={800} height={500} /></clipPath>
              <clipPath id={`${id}-sitHi`}><rect x={-400} y={-1400} width={800} height={1400 - 380 + SIT} /></clipPath>
              <g clipPath={`url(#${id}-sitLo)`}><g transform={`scale(1,${K})`}>{lowerEl}</g></g>
              <g clipPath={`url(#${id}-sitHi)`}><g transform={`translate(0,${SIT})`}>{lowerEl}</g></g>
              {/* колени: бёдра выходят вперёд */}
              <g filter={f2}>
                <ellipse cx={-56} cy={-380 + SIT + 26} rx={62} ry={40} fill={shade(lapCol, 0.06)} />
                <ellipse cx={56} cy={-380 + SIT + 26} rx={62} ry={40} fill={shade(lapCol, 0.06)} />
              </g>
              <path d={`M-104,${-380 + SIT + 60} Q-56,${-380 + SIT + 82} -8,${-380 + SIT + 60} M8,${-380 + SIT + 60} Q56,${-380 + SIT + 82} 104,${-380 + SIT + 60}`} stroke="#1a0a04" strokeWidth={5} fill="none" opacity={0.3} strokeLinecap="round" />
              <g transform={`translate(0,${SIT})`}>{upperEl}</g>
            </>
          );
        })()}
      </g>
    </g>
  );
};
