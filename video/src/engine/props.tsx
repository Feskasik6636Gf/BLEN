import React from 'react';
import {noise1, rnd, shade} from './util';

/* Библиотека предметов и животных. Все — в SVG-координатах, центр в (0,0), масштаб через s.
   Стиль: бумажная вырезка — плоская заливка + светлая грань сверху-слева + тёмная снизу-справа. */

type P = {x?: number; y?: number; s?: number; rot?: number; frame?: number; flip?: boolean; children?: React.ReactNode; dim?: number};
const G: React.FC<P> = ({x = 0, y = 0, s = 1, rot = 0, flip, children, dim}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`} style={dim ? {filter: `brightness(${1 - dim})`} : undefined}>{children}</g>
);
/** общий фильтр «вырезка»: вставь <PropDefs/> один раз в слой и используй filter="url(#cut)" */
export const PropDefs: React.FC<{lx?: number}> = ({lx = -1}) => (
  <defs>
    <filter id="cut" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation={7} result="b" />
      <feOffset in="b" dx={-lx * 6} dy={9} result="sh0" />
      <feFlood floodColor="#140603" floodOpacity={0.55} />
      <feComposite in2="sh0" operator="in" result="sh" />
      <feOffset in="SourceAlpha" dx={-lx * 5} dy={4} result="o1" />
      <feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" />
      <feGaussianBlur in="rimA" stdDeviation={1.2} result="rimB" />
      <feFlood floodColor="#FFDCA0" floodOpacity={0.7} />
      <feComposite in2="rimB" operator="in" result="rim0" />
      <feComposite in="rim0" in2="SourceAlpha" operator="in" result="rim" />
      <feOffset in="SourceAlpha" dx={lx * 18} dy={-9} result="o2" />
      <feComposite in="SourceAlpha" in2="o2" operator="out" result="coreA" />
      <feGaussianBlur in="coreA" stdDeviation={9} result="coreB" />
      <feFlood floodColor="#1c0803" floodOpacity={0.55} />
      <feComposite in2="coreB" operator="in" result="core0" />
      <feComposite in="core0" in2="SourceAlpha" operator="in" result="core" />
      <feMerge><feMergeNode in="sh" /><feMergeNode in="SourceGraphic" /><feMergeNode in="core" /><feMergeNode in="rim" /></feMerge>
    </filter>
    {/* общий свет на крупный предмет/животное: тень с дальней стороны, тёплый засвет с ближней */}
    <filter id="cutForm" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={lx * 90} dy={-36} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="a" />
      <feGaussianBlur in="a" stdDeviation={34} result="b" />
      <feFlood floodColor="#0c0a1a" floodOpacity={0.6} />
      <feComposite in2="b" operator="in" result="c0" />
      <feComposite in="c0" in2="SourceAlpha" operator="in" result="c" />
      <feOffset in="SourceAlpha" dx={-lx * 110} dy={40} result="o3" />
      <feComposite in="SourceAlpha" in2="o3" operator="out" result="a3" />
      <feGaussianBlur in="a3" stdDeviation={30} result="b3" />
      <feFlood floodColor="#FF9A3C" floodOpacity={0.3} />
      <feComposite in2="b3" operator="in" result="w0" />
      <feComposite in="w0" in2="SourceAlpha" operator="in" result="w" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="c" /><feMergeNode in="w" /></feMerge>
    </filter>
    <filter id="cutSoft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={10} result="b" />
      <feOffset in="b" dx={-lx * 4} dy={12} result="sh0" />
      <feFlood floodColor="#140603" floodOpacity={0.5} />
      <feComposite in2="sh0" operator="in" result="sh" />
      <feMerge><feMergeNode in="sh" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
);

export const FloorShadow: React.FC<{x?: number; y?: number; rx?: number; ry?: number; k?: number}> = ({x = 0, y = 0, rx = 160, ry = 24, k = 0.55}) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#0c0302" opacity={k} style={{filter: 'blur(12px)'}} />
);
export const Rivet: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 7}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r + 1.5} fill="#3a2208" opacity={0.55} />
    <circle r={r} fill="#C9973A" />
    <circle r={r * 0.62} cx={-r * 0.2} cy={-r * 0.22} fill="#F3D27A" />
    <circle r={r * 0.2} cx={-r * 0.3} cy={-r * 0.34} fill="#FFF3C8" />
  </g>
);

/* ---------------- животные ---------------- */
export const Frog: React.FC<P & {croak?: number; blink?: boolean}> = (p) => {
  const f = p.frame ?? 0;
  const cr = p.croak ?? (0.5 + 0.5 * Math.sin(f * 0.35));
  const bl = (f % 70) < 4 && p.blink !== false;
  return (
    <G {...p}>
      <FloorShadow y={94} rx={160} ry={20} />
      <g filter="url(#cut)">
        {/* задние лапы: бедро, голень, перепончатая стопа */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s},1)`}>
            <path d="M-70,24 C-128,-6 -158,40 -124,62 C-104,76 -76,70 -58,50 Z" fill="#56722A" />
            <path d="M-128,56 C-150,66 -168,76 -176,92 L-150,88 L-158,100 L-132,90 L-134,102 L-104,84 C-100,74 -110,62 -128,56 Z" fill="#6A8832" />
          </g>
        ))}
        {/* тело */}
        <path d="M-94,34 C-98,-30 -52,-66 0,-66 C52,-66 98,-30 94,34 C82,76 40,86 0,86 C-40,86 -82,76 -94,34 Z" fill="#74923A" />
        <path d="M-70,-24 C-40,-58 40,-58 70,-24 C40,-40 -40,-40 -70,-24 Z" fill="#4E6A26" opacity={0.7} />
        {/* брюхо и горловой мешок */}
        <path d="M-70,44 C-50,10 50,10 70,44 C54,82 -54,82 -70,44 Z" fill="#C9C47A" />
        <ellipse cx={0} cy={46} rx={44 + cr * 14} ry={24 + cr * 13} fill="#E2DC98" />
        <path d={`M${-30 - cr * 8},52 Q0,${66 + cr * 10} ${30 + cr * 8},52`} stroke="#A8A45E" strokeWidth={3} fill="none" opacity={0.7} />
        {/* пятна и бугорки */}
        <ellipse cx={-48} cy={-6} rx={15} ry={10} fill="#4E6A26" /><ellipse cx={40} cy={-20} rx={12} ry={8} fill="#4E6A26" /><ellipse cx={58} cy={14} rx={9} ry={6} fill="#4E6A26" /><ellipse cx={-66} cy={22} rx={7} ry={5} fill="#4E6A26" />
        {[[-20, -44], [8, -50], [24, -36], [-34, -28], [66, -6], [-74, 2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.2} fill="#9AB850" opacity={0.8} />)}
        {/* передние лапы с пальцами */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s},1)`}>
            <path d="M-56,50 C-66,70 -70,84 -72,92 L-44,94 C-38,80 -38,64 -40,54 Z" fill="#6A8832" />
            <path d="M-78,90 L-96,100 L-74,98 L-80,108 L-60,98 L-56,108 L-42,96 Z" fill="#7C9A38" />
          </g>
        ))}
      </g>
      {/* глаза-шары с горизонтальным зрачком */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 46},-60)`}>
          <circle r={28} fill="#74923A" filter="url(#cut)" />
          <circle r={20} fill="#E8C24A" />
          <circle r={20} fill="none" stroke="#3a4a18" strokeWidth={3} />
          {bl ? <path d="M-20,0 Q0,9 20,0" stroke="#3a4a18" strokeWidth={5} fill="none" /> : <><rect x={-13} y={-5} width={26} height={10} rx={5} fill="#14100a" /><circle cx={-7} cy={-8} r={4.5} fill="#FFF2C0" /><circle cx={8} cy={7} r={2} fill="#FFB25A" /></>}
          <path d="M-26,-10 Q0,-34 26,-10" stroke="#4E6A26" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <path d="M-88,10 C-72,-36 -30,-58 0,-60 C-40,-30 -62,10 -62,60 C-78,50 -90,34 -88,10 Z" fill="#B8D05A" opacity={0.3} />
      <Rivet x={-88} y={40} r={6} /><Rivet x={88} y={40} r={6} />
      {/* широкий недовольный рот */}
      <path d="M-66,2 Q-40,14 0,12 Q40,14 66,2" stroke="#2E3C14" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M-66,2 q-6,6 -4,12 M66,2 q6,6 4,12" stroke="#2E3C14" strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={-9} cy={-12} r={2.6} fill="#2E3C14" /><circle cx={9} cy={-12} r={2.6} fill="#2E3C14" />
    </G>
  );
};

export const Mouse: React.FC<P> = (p) => {
  const f = p.frame ?? 0;
  const tw = Math.sin(f * 0.5) * 3;
  const step = Math.sin(f * 0.9) * 5;
  return (
    <G {...p}>
      <FloorShadow y={58} rx={110} ry={13} k={0.45} />
      <path d={`M70,30 C130,44 150,${-10 + tw * 3} 196,${6 - tw * 2}`} stroke="#B8857A" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M70,28 C130,42 150,${-12 + tw * 3} 196,${4 - tw * 2}`} stroke="#E2B0A2" strokeWidth={3} fill="none" strokeLinecap="round" />
      <g filter="url(#cut)">
        {/* дальнее ухо, тело, ближнее ухо */}
        <circle cx={-30} cy={-42} r={24} fill="#7A6654" /><circle cx={-30} cy={-42} r={14} fill="#C8968A" />
        <path d="M-100,26 C-74,-34 10,-60 62,-32 C100,-10 102,36 70,48 L-60,48 C-86,46 -104,40 -100,26 Z" fill="#9A8672" />
        <path d="M-84,36 C-40,52 40,52 78,36 C70,48 60,50 50,50 L-60,50 C-72,48 -80,44 -84,36 Z" fill="#DDD0BC" />
        <path d="M-40,-36 C0,-52 40,-44 66,-26 C40,-36 0,-40 -40,-26 Z" fill="#7A6654" opacity={0.7} />
        <circle cx={-62} cy={-28} r={21} fill="#8A7662" /><circle cx={-62} cy={-28} r={12} fill="#DDA898" />
        {/* лапки */}
        <path d={`M-40,46 l${-8 + step},12 l-12,2 M34,46 l${8 - step},12 l12,2`} stroke="#C8786A" strokeWidth={7} strokeLinecap="round" fill="none" />
      </g>
      <circle cx={-68} cy={8} r={7.5} fill="#17100c" /><circle cx={-70} cy={6} r={2.6} fill="#FFE9B0" /><circle cx={-65} cy={11} r={1.4} fill="#FF9A3C" />
      <circle cx={-102} cy={26} r={6.5} fill="#C8786A" /><circle cx={-104} cy={24} r={2} fill="#F0B8A8" />
      <path d={`M-96,24 l-34,${-12 + tw} M-96,28 l-38,${2 + tw} M-94,32 l-32,${13 + tw}`} stroke="#3a2a20" strokeWidth={1.8} />
      <Rivet x={-62} y={-28} r={4} />
    </G>
  );
};

export const Bird: React.FC<P & {fly?: boolean}> = (p) => {
  const f = p.frame ?? 0;
  const wing = p.fly ? Math.sin(f * 0.9) * 38 : 0;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <path d="M70,10 L150,-6 L146,30 L78,34 Z" fill="#5A4636" />
        <path d="M-70,-6 C-60,-52 20,-62 70,-20 C96,4 90,44 50,54 C0,66 -60,52 -70,-6 Z" fill="#8A6A4A" />
        <path d="M-40,18 C-10,40 30,44 62,34 C40,58 -10,62 -46,40 Z" fill="#E2CDA4" />
        <circle cx={-66} cy={-30} r={34} fill="#8A6A4A" />
        <path d={p.fly ? `M-10,-10 C10,${-70 - wing} 70,${-90 - wing} 110,${-60 - wing} C80,${-30 - wing * 0.4} 50,0 30,10 Z` : 'M-20,-12 C10,-30 60,-20 84,10 C50,22 10,24 -10,14 Z'} fill="#6A4E36" />
      </g>
      <path d="M-20,2 Q10,14 44,8 M-10,14 Q16,24 44,20 M96,8 L140,2 M96,18 L142,16" stroke="#4A3626" strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M-84,-52 C-70,-62 -52,-60 -42,-48" stroke="#B89878" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M-98,-34 L-132,-24 L-98,-15 Z" fill="#E0A23A" /><path d="M-98,-25 L-130,-24" stroke="#8A5E1E" strokeWidth={2} />
      <circle cx={-76} cy={-38} r={7} fill="#17100c" /><circle cx={-78} cy={-40} r={2.4} fill="#FFE9B0" />
      {!p.fly && <path d="M-6,56 v22 m-10,0 h20 M28,54 v22 m-10,0 h20" stroke="#E0A23A" strokeWidth={5} strokeLinecap="round" />}
    </G>
  );
};

export const Arrow: React.FC<P & {len?: number}> = (p) => {
  const L = p.len ?? 420;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <rect x={-L / 2} y={-5} width={L} height={10} rx={4} fill="#B58A52" />
        <path d={`M${L / 2 - 6},-16 L${L / 2 + 46},0 L${L / 2 - 6},16 L${L / 2 + 4},0 Z`} fill="#9A9A96" />
        <path d={`M${-L / 2},-5 l-30,-22 h54 l26,22 Z`} fill="#9A3324" />
        <path d={`M${-L / 2},5 l-30,22 h54 l26,-22 Z`} fill="#7A2418" />
      </g>
      <path d={`M${L / 2 - 30},-5 v10 M${L / 2 - 38},-5 v10`} stroke="#4A2C18" strokeWidth={3} />
    </G>
  );
};

export const Hare: React.FC<P> = (p) => {
  const f = p.frame ?? 0;
  const ph = (f % 8) / 8;
  const st = Math.sin(ph * Math.PI * 2);
  return (
    <G {...p} y={(p.y ?? 0) - Math.abs(st) * 26}>
      <FloorShadow y={70 + Math.abs(st) * 26} rx={110 - Math.abs(st) * 30} ry={12} k={0.4} />
      <g filter="url(#cut)" transform={`rotate(${st * 9})`}>
        <path d={`M40,20 L${110 + st * 30},${50 - st * 14} L${124 + st * 30},${64 - st * 14} L50,44 Z`} fill="#9A7A52" />
        <path d={`M-50,26 L${-110 - st * 34},${52 + st * 10} L${-102 - st * 34},${66 + st * 10} L-36,46 Z`} fill="#9A7A52" />
        <path d="M-70,6 C-60,-42 20,-54 66,-24 C94,-4 88,36 50,46 L-40,48 C-64,44 -74,26 -70,6 Z" fill="#B8966A" />
        <path d="M-60,30 C-20,50 30,50 70,24 C70,38 60,44 50,46 L-40,48 C-52,46 -58,40 -60,30 Z" fill="#E6D8BC" />
        <path d="M-40,-30 C0,-48 40,-40 66,-22 C40,-30 0,-34 -40,-22 Z" fill="#8E6E48" opacity={0.7} />
        <circle cx={78} cy={8} r={16} fill="#F1E8D6" />
        <path d="M-78,-46 C-90,-116 -66,-134 -60,-116 C-56,-92 -62,-60 -64,-46 Z" fill="#A8865E" />
        <circle cx={-78} cy={-24} r={31} fill="#B8966A" />
        <path d="M-64,-46 C-58,-108 -28,-128 -28,-108 C-30,-84 -46,-58 -54,-44 Z" fill="#B8966A" />
        <path d="M-58,-52 C-54,-96 -36,-112 -36,-100 C-38,-82 -48,-62 -52,-50 Z" fill="#D8A894" />
        <path d="M-104,-22 C-100,-6 -88,2 -74,2 C-84,-4 -94,-12 -98,-24 Z" fill="#E6D8BC" />
      </g>
      <g transform={`rotate(${st * 9})`}><circle cx={-88} cy={-30} r={6.5} fill="#17100c" /><circle cx={-90} cy={-32} r={2.2} fill="#FFE9B0" /><circle cx={-109} cy={-18} r={4} fill="#6E3020" /><path d="M-106,-14 l-22,-4 M-106,-12 l-22,4" stroke="#3a2a20" strokeWidth={1.5} /></g>
    </G>
  );
};

/** Осёл: сбоку, мордой влево. bray 0…1 — рёв: голова задирается, пасть открыта. form — общий свет костра (ночные сцены). */
export const Donkey: React.FC<P & {bray?: number; ear?: number; col?: string; tether?: boolean; form?: boolean}> = (p) => {
  const f = p.frame ?? 0;
  const col = p.col ?? '#9A8670';
  const dk = shade(col, -0.42);
  const md = shade(col, -0.18);
  const lt = '#EDE2CC';
  const br = p.bray ?? 0;
  const ear = (p.ear ?? 0) + Math.sin(f * 0.13) * 4 + (f % 80 < 5 ? 14 : 0) + br * 10;
  const headRot = br * 30 + Math.sin(f * 0.07) * 1.5 + (br > 0.2 ? Math.sin(f * 1.3) * 2.5 : 0);
  const tail = Math.sin(f * 0.16) * 12;
  const breath = Math.sin(f * 0.09) * 2;
  const leg = (x: number, top: number, w: number, c: string, key: string) => (
    <g key={key}>
      <path d={`M${x - w},${top} L${x + w},${top} L${x + w * 0.62},128 L${x + w * 0.7},216 L${x - w * 0.7},216 L${x - w * 0.62},128 Z`} fill={c} />
      <path d={`M${x - w * 0.7},132 h${w * 1.4} M${x - w * 0.66},156 h${w * 1.3} M${x - w * 0.66},178 h${w * 1.3}`} stroke={dk} strokeWidth={4} opacity={0.4} />
      <path d={`M${x - w * 0.86},214 L${x + w * 0.86},214 L${x + w},242 L${x - w},242 Z`} fill="#241610" />
    </g>
  );
  const headGroup = (
    <g transform={`rotate(${headRot} -120 -40)`}>
      <g filter="url(#cut)">
        {/* шея */}
        <path d="M-56,-72 L-116,44 C-190,-26 -238,-118 -250,-190 L-174,-218 C-158,-150 -118,-104 -56,-72 Z" fill={col} />
        <path d="M-116,44 C-170,-6 -214,-70 -236,-136 C-206,-90 -168,-40 -128,-4 Z" fill={lt} opacity={0.55} />
        {/* грива — щёткой */}
        {Array.from({length: 9}).map((_, i) => {
          const t = i / 8;
          const x = -172 + t * 96, y = -224 + t * 142;
          return <path key={i} d={`M${x},${y} l${20 + (i % 2) * 6},${-22 - (i % 3) * 4} l8,26 Z`} fill={dk} />;
        })}
        {/* уши */}
        <path d="M-196,-214 C-206,-306 -176,-338 -164,-316 C-158,-280 -168,-242 -178,-212 Z" fill={md} transform={`rotate(${ear * 0.7} -186 -214)`} />
        <path d="M-232,-212 C-264,-300 -240,-338 -224,-318 C-212,-284 -212,-246 -214,-214 Z" fill={col} transform={`rotate(${-ear} -224 -212)`} />
        <path d="M-232,-228 C-252,-288 -238,-312 -229,-300 C-223,-276 -221,-252 -221,-228 Z" fill="#C89A8A" transform={`rotate(${-ear} -224 -212)`} />
        {/* нижняя челюсть */}
        <g transform={`rotate(${-br * 24} -262 -128)`}>
          <path d="M-262,-140 L-346,-92 C-368,-74 -350,-48 -326,-56 L-240,-104 Z" fill={lt} />
          {br > 0.15 && <path d="M-266,-130 L-340,-92 C-336,-80 -326,-74 -316,-76 L-258,-110 Z" fill="#4A1410" />}
          {br > 0.15 && <path d="M-300,-108 l-8,-10 l14,2 Z M-320,-98 l-8,-10 l14,2 Z" fill="#F1E6CC" />}
        </g>
        {/* голова */}
        <path d="M-176,-238 C-144,-228 -138,-176 -176,-150 L-262,-104 L-330,-92 C-380,-88 -394,-132 -356,-158 L-244,-234 C-226,-248 -198,-248 -176,-238 Z" fill={col} />
        <path d="M-330,-92 C-380,-88 -394,-132 -356,-158 L-322,-180 C-296,-156 -288,-122 -298,-98 Z" fill={lt} />
        <path d="M-240,-232 C-226,-210 -226,-186 -238,-166" stroke={md} strokeWidth={6} fill="none" opacity={0.6} />
        <ellipse cx={-228} cy={-196} rx={22} ry={20} fill={lt} opacity={0.7} />
      </g>
      {(f + 37) % 84 < 5 && br < 0.3 ? <path d="M-240,-196 q12,8 24,0" stroke="#17100c" strokeWidth={5} fill="none" strokeLinecap="round" /> : <><ellipse cx={-228} cy={-196} rx={11} ry={12} fill="#17100c" /><circle cx={-231} cy={-200} r={3.6} fill="#FFDCA0" /><circle cx={-224} cy={-191} r={1.8} fill="#FF9A3C" /></>}
      <path d="M-248,-214 q18,-12 38,-2" stroke={dk} strokeWidth={5} fill="none" strokeLinecap="round" />
      {br > 0.15 && <path d="M-250,-150 q10,10 26,8" stroke={dk} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />}
      <ellipse cx={-362} cy={-128} rx={5} ry={8} fill="#3A2A20" />
      {p.tether && <g><path d="M-322,-178 L-300,-102 M-262,-232 L-322,-178 M-262,-232 L-300,-102" stroke="#8A5E1E" strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M-300,-102 Q-262,-56 -240,70" stroke="#C9973A" strokeWidth={6} fill="none" strokeLinecap="round" /></g>}
    </g>
  );
  return (
    <G {...p}>
      <FloorShadow x={10} y={244} rx={270} ry={30} k={0.7} />
      <g filter={p.form ? 'url(#cutForm)' : undefined}>
        <g filter="url(#cut)">
          <path d={`M188,-40 q${34 + tail},50 ${20 + tail},150`} stroke={dk} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d={`M${202 + tail},94 q14,30 -6,56 q-18,-22 -8,-56 Z`} fill="#241610" />
          {leg(-96, 30, 17, dk, 'l1')}
          {leg(120, 30, 18, dk, 'l2')}
        </g>
        {headGroup}
        <g filter="url(#cut)" transform={`translate(0,${-breath})`}>
          {/* корпус с прогибом спины и круглым крупом */}
          <path d="M-152,-56 C-120,-90 -50,-76 20,-72 C90,-70 150,-92 190,-54 C218,-22 210,40 176,64 C120,98 -70,100 -130,74 C-172,50 -178,-24 -152,-56 Z" fill={col} />
          <path d="M-140,46 C-70,108 110,106 180,54 C182,70 170,82 150,86 C60,108 -80,108 -132,80 Z" fill={lt} />
          <path d="M-150,-56 C-120,-90 -50,-76 20,-72 C90,-70 150,-92 190,-54 C150,-74 90,-60 20,-58 C-50,-60 -110,-66 -150,-40 Z" fill={dk} opacity={0.75} />
          <path d="M-104,-70 C-100,-30 -104,10 -114,44 L-92,46 C-84,10 -82,-30 -86,-72 Z" fill={dk} opacity={0.6} />
          <path d="M40,-50 Q46,0 30,60 M96,-56 Q104,-4 92,58" stroke={md} strokeWidth={5} fill="none" opacity={0.35} />
        </g>
        <g filter="url(#cut)">
          {leg(-132, 22, 21, col, 'l3')}
          {leg(166, 20, 22, col, 'l4')}
        </g>
        <Rivet x={-120} y={-34} r={9} /><Rivet x={-132} y={36} r={7} /><Rivet x={166} y={32} r={7} /><Rivet x={186} y={-38} r={6} />
      </g>
    </G>
  );
};

/* ---------------- вещи ---------------- */
export const Tray: React.FC<P & {w?: number}> = (p) => {
  const w = p.w ?? 360;
  return (
    <G {...p}>
      <FloorShadow y={w * 0.2} rx={w * 1.02} ry={w * 0.2} k={0.6} />
      <g filter="url(#cut)">
        <ellipse cx={0} cy={14} rx={w} ry={w * 0.34} fill="#7A5218" />
        <ellipse cx={0} cy={0} rx={w} ry={w * 0.34} fill="#B5842E" />
        <ellipse cx={0} cy={-8} rx={w * 0.94} ry={w * 0.3} fill="#E2B85A" />
        <ellipse cx={0} cy={-6} rx={w * 0.8} ry={w * 0.245} fill="#B88A30" />
        <ellipse cx={0} cy={0} rx={w * 0.78} ry={w * 0.225} fill="#D0A040" />
      </g>
      <ellipse cx={0} cy={-2} rx={w * 0.66} ry={w * 0.19} fill="none" stroke="#8A5E1E" strokeWidth={3} strokeDasharray="10 12" />
      <path d={`M${-w * 0.86},${-w * 0.1} A${w * 0.94},${w * 0.3} 0 0 1 ${-w * 0.1},${-w * 0.3}`} stroke="#FFF2C0" strokeWidth={5} fill="none" opacity={0.75} strokeLinecap="round" />
      <ellipse cx={-w * 0.36} cy={-w * 0.06} rx={w * 0.26} ry={w * 0.07} fill="#FFD890" opacity={0.4} style={{filter: 'blur(6px)'}} />
    </G>
  );
};

export const Shield: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <ellipse rx={152} ry={212} fill="#5A3418" />
      <ellipse rx={138} ry={198} fill="#A8682E" />
      {[-150, -90, -30, 30, 90, 150].map((y) => <path key={y} d={`M-134,${y} Q0,${y + 28} 134,${y}`} stroke="#7A4A22" strokeWidth={7} fill="none" />)}
      {[-90, -45, 0, 45, 90].map((x) => <path key={x} d={`M${x},-194 V194`} stroke="#6B4226" strokeWidth={4} opacity={0.55} />)}
      <ellipse rx={138} ry={198} fill="none" stroke="#C9973A" strokeWidth={9} />
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={Math.cos((i / 14) * Math.PI * 2) * 138} cy={Math.sin((i / 14) * Math.PI * 2) * 198} r={7} fill="#E2B85A" />)}
      <circle r={42} fill="#8A5E1E" /><circle r={34} fill="#C9973A" /><circle r={14} fill="#E2B85A" />
    </g>
    <path d="M-110,-110 Q-70,-176 -10,-190" stroke="#FFE2A0" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.5} />
  </G>
);

export const Well: React.FC<P & {fill?: number}> = (p) => {
  const fl = p.fill ?? 0;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <path d="M-210,-40 L210,-40 L190,200 L-190,200 Z" fill="#7A6A58" />
        {[0, 1, 2, 3].map((r) => [-3, -2, -1, 0, 1, 2].map((c) => <rect key={r + '_' + c} x={c * 66 + (r % 2) * 33 - 10} y={-30 + r * 56} width={58} height={48} rx={8} fill={(r + c) % 2 ? '#8E7E6A' : '#9A8A76'} />))}
        <ellipse cx={0} cy={-40} rx={212} ry={62} fill="#A89882" />
      </g>
      <ellipse cx={0} cy={-40} rx={170} ry={44} fill="#0c0705" />
      <clipPath id="wellclip"><ellipse cx={0} cy={-40} rx={170} ry={44} /></clipPath>
      <g clipPath="url(#wellclip)">
        <ellipse cx={0} cy={30 - fl * 62} rx={176} ry={50} fill="#5A3E26" />
        <ellipse cx={-30} cy={22 - fl * 62} rx={90} ry={22} fill="#6B4A2E" />
      </g>
    </G>
  );
};

export const Tent: React.FC<P & {col?: string; trim?: string; lit?: number}> = (p) => {
  const col = p.col ?? '#6E3A26';
  return (
    <G {...p}>
      <path d="M-200,0 L-40,-230 L0,-250 L40,-230 L200,0 Z" fill={col} />
      <path d="M-200,0 L-40,-230 L0,-250 L-30,0 Z" fill={shade(col, -0.25)} />
      <path d="M-28,0 L0,-120 L28,0 Z" fill="#120806" />
      {(p.lit ?? 0) > 0 && <path d="M-28,0 L0,-120 L28,0 Z" fill="#FF9A2E" opacity={(p.lit ?? 0) * 0.8} />}
      <path d="M0,-250 V-300 M0,-300 L40,-288 L0,-276" stroke={p.trim ?? '#C9973A'} strokeWidth={6} fill={p.trim ?? '#C9973A'} />
    </G>
  );
};

export const Spear: React.FC<P & {len?: number}> = (p) => (
  <G {...p}>
    <rect x={-4} y={-(p.len ?? 500)} width={8} height={p.len ?? 500} fill="#6B4226" />
    <path d={`M-14,${-(p.len ?? 500)} L0,${-(p.len ?? 500) - 64} L14,${-(p.len ?? 500)} Z`} fill="#B8B4A8" />
  </G>
);

export const Bow: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M0,-150 C70,-110 40,-30 12,0 C40,30 70,110 0,150" stroke="#8A5A2A" strokeWidth={11} fill="none" strokeLinecap="round" />
    <path d="M0,-150 L0,150" stroke="#EFE6D2" strokeWidth={2.5} />
  </G>
);

export const Scroll: React.FC<P & {w?: number; h?: number}> = (p) => {
  const w = p.w ?? 700, h = p.h ?? 900;
  return (
    <G {...p}>
      <g filter="url(#cutSoft)">
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#E7D3A6" />
        <rect x={-w / 2 - 24} y={-h / 2 - 26} width={w + 48} height={44} rx={22} fill="#B58A52" />
        <rect x={-w / 2 - 24} y={h / 2 - 18} width={w + 48} height={44} rx={22} fill="#B58A52" />
      </g>
      {p.children}
    </G>
  );
};

/** Силуэт всадника (дальний план). */
export const Rider: React.FC<P & {col?: string; gallop?: boolean}> = (p) => {
  const f = p.frame ?? 0;
  const col = p.col ?? '#1a0d08';
  const ph = Math.sin(f * 0.8);
  const leg = p.gallop === false ? 0 : ph * 16;
  return (
    <G {...p} y={(p.y ?? 0) + (p.gallop === false ? 0 : -Math.abs(ph) * 6)}>
      <g fill={col} transform={`rotate(${p.gallop === false ? 0 : ph * 2})`}>
        <path d="M-70,-40 C-40,-62 40,-62 70,-44 C92,-34 96,-6 84,6 L-66,8 C-84,-4 -84,-28 -70,-40 Z" />
        <path d="M-64,-40 L-100,-100 L-118,-92 L-130,-60 L-104,-56 L-84,-26 Z" />
        <path d="M-104,-100 l-4,-18 l12,10 Z" />
        <path d={`M-58,0 L${-70 - leg},64 L${-60 - leg},66 L-40,6 Z M-36,2 L${-30 + leg},66 L${-20 + leg},66 L-22,4 Z M50,2 L${44 - leg},66 L${54 - leg},66 L64,4 Z M70,0 L${86 + leg},62 L${96 + leg},60 L84,-2 Z`} />
        <path d={`M82,-36 q${40 + leg},10 ${44 + leg},44`} stroke={col} strokeWidth={7} fill="none" />
        {/* всадник в башлыке */}
        <path d="M-22,-50 L-14,-112 L14,-112 L20,-50 Z" />
        <circle cx={0} cy={-128} r={16} />
        <path d="M-16,-132 L4,-166 L16,-132 Z" />
        <path d="M10,-104 L44,-120 L46,-112 L14,-92 Z" />
        <path d="M40,-150 C64,-136 64,-104 42,-90" stroke={col} strokeWidth={4} fill="none" />
      </g>
    </G>
  );
};

/** Ряд воинов-силуэтов с копьями (массовка войска). */
export const ArmyRow: React.FC<{x: number; y: number; n: number; gap?: number; s?: number; col?: string; frame?: number; seed?: number; spears?: boolean; caps?: 'round' | 'point'}> = ({x, y, n, gap = 62, s = 1, col = '#1a0d08', frame = 0, seed = 0, spears = true, caps = 'round'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={col}>
    {Array.from({length: n}).map((_, i) => {
      const h = 150 + rnd(i * 3 + seed) * 26;
      const bob = Math.sin(frame * 0.12 + i * 1.7 + seed) * 2.5;
      const xx = i * gap + rnd(i + seed) * 14;
      return (
        <g key={i} transform={`translate(${xx},${bob})`}>
          <path d={`M-22,0 L-30,${-h * 0.5} Q-32,${-h * 0.66} -14,${-h * 0.69} L14,${-h * 0.69} Q32,${-h * 0.66} 30,${-h * 0.5} L22,0 Z`} />
          <circle cx={0} cy={-h * 0.81} r={16} />
          {caps === 'point' ? <path d={`M-16,${-h * 0.84} Q-10,${-h * 0.84 - 30} 6,${-h * 0.84 - 40} Q12,${-h * 0.84 - 18} 16,${-h * 0.84} Z`} /> : <path d={`M-18,${-h * 0.85} Q0,${-h * 0.85 - 28} 18,${-h * 0.85} Z`} />}
          {i % 2 === 0 && <ellipse cx={-20} cy={-h * 0.36} rx={19} ry={30} />}
          {spears && <path d={`M30,10 L${30 + rnd(i * 7 + seed) * 8},${-h * 1.5} l-6,0 l8,-34 l8,34 l-6,0 L36,10 Z`} />}
        </g>
      );
    })}
  </g>
);
