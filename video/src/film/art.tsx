import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Layer, Flame} from '../engine/Stage';
import {PropDefs, FloorShadow, Rivet} from '../engine/props';
import {rnd, noise1, shade, clamp, easeOutBack, W, SW, SH} from '../engine/util';

/* Самодельные предметы и сцены для ролика про Александра. Тот же язык, что у движка:
   плоская заливка, светлая грань сверху-слева, тёмная снизу-справа, фильтр url(#cut), латунные заклёпки. */

type P = {x?: number; y?: number; s?: number; rot?: number; frame?: number; flip?: boolean; dim?: number};
const G: React.FC<P & {children?: React.ReactNode}> = ({x = 0, y = 0, s = 1, rot = 0, flip, children, dim}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`} style={dim ? {filter: `brightness(${1 - dim})`} : undefined}>{children}</g>
);

/* ------------------------------ ЛОШАДЬ ------------------------------ */
export const Horse: React.FC<P & {pose?: 'stand' | 'rear' | 'lie' | 'weak' | 'run'; col?: string; shy?: number; form?: boolean}> = (p) => {
  const f = p.frame ?? 0;
  const col = p.col ?? '#1D1613';
  const hi = shade(col, 0.22);
  const lo = shade(col, -0.35);
  const pose = p.pose ?? 'stand';
  const br = Math.sin(f * 0.09) * 2;
  const tail = Math.sin(f * 0.14) * 10 + (pose === 'run' ? 18 : 0);
  const head = Math.sin(f * 0.06) * 2 + (p.shy ?? 0) * 8;
  const run = pose === 'run' ? Math.sin(f * 0.7) : 0;
  const leg = (x: number, top: number, sw: number, bend = 0, key = '') => (
    <g key={key}>
      <path d={`M${x - 26},${top} L${x + 26},${top} L${x + 15 + sw * 0.6},-100 L${x + 17 + sw},-16 L${x - 15 + sw},-16 L${x - 17 + sw * 0.6},-100 Z`} fill={col} />
      <path d={`M${x - 20 + sw},-18 L${x + 20 + sw},-18 L${x + 24 + sw},8 L${x - 24 + sw},8 Z`} fill="#0C0807" />
      <path d={`M${x - 22},${top + 10} L${x - 12 + sw * 0.5},-96`} stroke={hi} strokeWidth={4} opacity={0.5} />
    </g>
  );
  const body = (
    <g>
      {/* хвост */}
      <path d={`M128,-236 C170,-230 ${190 + tail},-160 ${176 + tail},-70 C${160 + tail},-130 150,-180 120,-206 Z`} fill={lo} />
      {/* дальние ноги */}
      <g opacity={0.85} fill={lo}>{leg(-70 + run * 12, -150, run * 18, 0, 'a')}{leg(98 - run * 12, -150, -run * 18, 0, 'b')}</g>
      {/* туловище */}
      <path d={`M-122,-232 C-90,-296 60,-306 126,-252 C158,-226 156,-170 124,-138 C60,-104 -84,-106 -122,-150 C-142,-176 -142,-210 -122,-232 Z`} fill={col} />
      <path d="M-100,-250 C-40,-290 60,-296 110,-262" stroke={hi} strokeWidth={9} fill="none" opacity={0.45} strokeLinecap="round" />
      <path d="M-90,-130 C-30,-116 60,-116 110,-140" stroke={lo} strokeWidth={14} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* шея и голова */}
      <g transform={`translate(0,${br * 0.5}) rotate(${head * 0.3 + (pose === 'weak' || pose === 'lie' ? -42 : 0)} -120 -230)`}>
        <path d="M-132,-246 C-150,-300 -172,-338 -196,-362 L-148,-392 C-112,-350 -84,-312 -70,-276 Z" fill={col} />
        <path d="M-150,-300 L-190,-356" stroke={hi} strokeWidth={6} opacity={0.4} />
        <path d="M-176,-392 C-206,-400 -224,-380 -240,-352 C-258,-322 -276,-292 -274,-270 C-270,-256 -252,-256 -244,-264 C-224,-282 -200,-302 -172,-330 Z" fill={col} />
        <path d="M-262,-268 C-258,-258 -246,-258 -240,-266" stroke={lo} strokeWidth={6} fill="none" />
        <ellipse cx={-258} cy={-270} rx={5} ry={4} fill="#0A0605" />
        <path d="M-214,-372 L-196,-312 L-212,-310 Z" fill="#F1E2C4" opacity={0.9} />
        <path d="M-178,-396 L-168,-424 L-150,-394 Z" fill={col} />
        <ellipse cx={-212} cy={-346} rx={11} ry={8} fill="#FFE1A0" opacity={0.9} />
        <ellipse cx={-212} cy={-346} rx={7} ry={7} fill="#1A0C06" />
        <circle cx={-215} cy={-349} r={2.6} fill="#FFF2C0" />
        {/* грива */}
        <path d={`M-168,-402 C-140,-396 -100,-340 -66,-262 C-96,-290 -120,-312 -140,-330 C-126,-340 -150,-364 -168,-402 Z`} fill={lo} />
        <path d="M-140,-390 q10,18 -2,30 M-114,-352 q12,14 0,28 M-92,-312 q10,14 0,26" stroke={col} strokeWidth={6} fill="none" />
      </g>
      {/* ближние ноги */}
      {leg(-96 - run * 12, -140, -run * 18, 0, 'c')}
      {leg(70 + run * 12, -140, run * 18, 0, 'd')}
    </g>
  );
  const foldedFront = (
    <g>
      <path d="M-110,-150 L-196,-196 L-176,-226 L-84,-180 Z" fill={col} />
      <path d="M-186,-200 L-212,-110 L-182,-100 L-160,-190 Z" fill={col} />
      <path d="M-216,-112 h38 l6,24 h-46 Z" fill="#0C0807" />
      <path d="M-70,-150 L-150,-170 L-136,-198 L-50,-176 Z" fill={lo} />
      <path d="M-146,-184 L-170,-104 L-142,-96 L-120,-176 Z" fill={lo} />
    </g>
  );
  if (pose === 'rear') {
    return (
      <G {...p}>
        <FloorShadow x={60} y={6} rx={190} ry={22} />
        <g filter="url(#cut)">
          <g transform={`rotate(${30 + Math.sin(f * 0.2) * 2.5} 120 -10)`}>
            <path d="M128,-236 C170,-230 ${190 + tail},-160 176,-70 C160,-130 150,-180 120,-206 Z" fill={lo} />
            {foldedFront}
            <path d="M-122,-232 C-90,-296 60,-306 126,-252 C158,-226 156,-170 124,-138 C60,-104 -84,-106 -122,-150 C-142,-176 -142,-210 -122,-232 Z" fill={col} />
            <path d="M-100,-250 C-40,-290 60,-296 110,-262" stroke={hi} strokeWidth={9} fill="none" opacity={0.45} strokeLinecap="round" />
            <g transform="rotate(-6 -120 -230)">
              <path d="M-132,-246 C-150,-300 -172,-338 -196,-362 L-148,-392 C-112,-350 -84,-312 -70,-276 Z" fill={col} />
              <path d="M-176,-392 C-206,-400 -224,-380 -240,-352 C-258,-322 -276,-292 -274,-270 C-270,-256 -252,-256 -244,-264 C-224,-282 -200,-302 -172,-330 Z" fill={col} />
              <path d="M-214,-372 L-196,-312 L-212,-310 Z" fill="#F1E2C4" />
              <ellipse cx={-212} cy={-346} rx={11} ry={8} fill="#FFE1A0" /><ellipse cx={-212} cy={-346} rx={7} ry={7} fill="#1A0C06" />
              <path d="M-178,-396 L-168,-424 L-150,-394 Z" fill={col} />
              <path d="M-168,-402 C-140,-396 -100,-340 -66,-262 C-96,-290 -120,-312 -140,-330 C-126,-340 -150,-364 -168,-402 Z" fill={lo} />
            </g>
          </g>
          {[70, 118].map((x, i) => <g key={i}><path d={`M${x - 30},-190 L${x + 30},-190 L${x + 22 + i * 6},-16 L${x - 22 + i * 6},-16 Z`} fill={i ? col : lo} /><path d={`M${x - 26 + i * 6},-18 h52 l4,26 h-60 Z`} fill="#0C0807" /></g>)}
        </g>
      </G>
    );
  }
  return (
    <G {...p}>
      <FloorShadow x={0} y={4} rx={210} ry={24} />
      <g filter={p.form ? 'url(#cutForm)' : 'url(#cut)'} transform={pose === 'weak' || pose === 'lie' ? 'translate(0,34) rotate(3 0 0)' : undefined}>{body}</g>
    </G>
  );
};

/* ------------------------------ СЛОН ------------------------------ */
export const Elephant: React.FC<P & {col?: string; tower?: boolean; trunk?: number}> = (p) => {
  const f = p.frame ?? 0;
  const col = p.col ?? '#7E7A78';
  const hi = shade(col, 0.2);
  const lo = shade(col, -0.35);
  const sway = Math.sin(f * 0.1);
  const tr = (p.trunk ?? 0) + Math.sin(f * 0.13) * 0.5;
  const step = Math.sin(f * 0.2) * 8;
  return (
    <G {...p}>
      <FloorShadow x={0} y={6} rx={230} ry={26} />
      <g filter="url(#cut)">
        <path d={`M110,-300 C170,-290 200,-220 190,-120 L160,-124 C168,-190 140,-240 100,-250 Z`} fill={lo} />
        {[-110, 60].map((lx, i) => <path key={'b' + i} d={`M${lx - 40},-170 L${lx + 40},-170 L${lx + 36},-8 L${lx - 36},-8 Z`} fill={lo} />)}
        <path d="M-190,-290 C-190,-420 -60,-470 70,-440 C170,-418 200,-340 190,-250 C180,-190 160,-170 120,-166 L-130,-170 C-180,-190 -190,-240 -190,-290 Z" fill={col} />
        <path d="M-150,-420 C-60,-460 80,-452 150,-400" stroke={hi} strokeWidth={10} fill="none" opacity={0.45} strokeLinecap="round" />
        {[-96, 80].map((lx, i) => <g key={'f' + i}><path d={`M${lx - 44},-190 L${lx + 44},-190 L${lx + 38 + (i ? step : -step) * 0.3},-10 L${lx - 38},-10 Z`} fill={col} /><path d={`M${lx - 40},-30 h80 v30 h-80 Z`} fill={shade(col, -0.2)} /><path d={`M${lx - 30},-16 l10,-12 l12,12 M${lx + 4},-16 l10,-12 l12,12`} stroke="#CFC6B2" strokeWidth={5} fill="none" /></g>)}
        {/* голова */}
        <g transform={`translate(0,${sway})`}>
          <path d="M-170,-380 C-250,-410 -300,-330 -290,-250 C-286,-200 -262,-170 -232,-170 L-200,-190 C-190,-250 -170,-300 -150,-320 Z" fill={col} />
          <path d="M-200,-370 C-260,-380 -318,-340 -330,-290 C-300,-310 -250,-300 -222,-270 Z" fill={lo} />
          <path d={`M-262,-262 C-296,-210 ${-300 - tr * 20},-150 ${-286 - tr * 30},-70 C${-280 - tr * 30},-30 ${-250 - tr * 40},-10 ${-236 - tr * 30},-30 C${-250},-60 ${-262 - tr * 30},-100 ${-250},-150 C-246,-190 -232,-230 -222,-262 Z`} fill={col} />
          <path d={`M-286,-200 l8,2 M-290,-160 l10,2 M-286,-120 l10,2`} stroke={lo} strokeWidth={4} />
          <path d="M-230,-246 C-262,-226 -286,-210 -300,-176 C-282,-200 -258,-212 -226,-224 Z" fill="#EFE5CC" />
          <ellipse cx={-236} cy={-310} rx={9} ry={7} fill="#FFE1A0" /><circle cx={-236} cy={-310} r={5} fill="#1A0C06" />
          <path d="M-140,-440 C-190,-470 -260,-440 -280,-400 C-250,-410 -190,-410 -150,-380 Z" fill={hi} opacity={0.35} />
        </g>
        {p.tower && (
          <g>
            <path d="M-150,-430 L170,-430 L180,-400 L-160,-400 Z" fill="#7A2A1A" />
            <path d="M-120,-430 L-110,-520 L120,-520 L130,-430 Z" fill="#8A5A34" /><path d="M-120,-520 L130,-520 L130,-540 L-120,-540 Z" fill="#C9973A" />
            {[-80, -20, 40, 100].map((x) => <rect key={x} x={x - 8} y={-516} width={16} height={74} fill="#4A2C18" opacity={0.5} />)}
            <path d="M-100,-540 V-600 L-60,-590 V-540 Z M20,-540 v-70 l40,10 v60 Z" fill="#7A2A1A" />
            <path d="M40,-540 V-690" stroke="#4A2C18" strokeWidth={6} /><path d="M40,-690 l70,16 l-70,22 Z" fill="#9A3324" />
          </g>
        )}
        <Rivet x={-100} y={-170} r={7} /><Rivet x={90} y={-170} r={7} />
      </g>
    </G>
  );
};

/* ------------------------------ ЦАРСКАЯ КОЛЕСНИЦА С КОСАМИ ------------------------------ */
export const Chariot: React.FC<P & {col?: string; spin?: number}> = (p) => {
  const f = p.frame ?? 0;
  const col = p.col ?? '#2A1510';
  const sp = p.spin ?? f * 14;
  const bob = Math.sin(f * 0.8) * 3;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx},-60) rotate(${sp})`}>
      <circle r={62} fill="none" stroke={col} strokeWidth={14} />
      {[0, 45, 90, 135].map((a) => <rect key={a} x={-62} y={-4} width={124} height={8} fill={col} transform={`rotate(${a})`} />)}
      <circle r={12} fill="#C9973A" />
      {[0, 90, 180, 270].map((a) => <path key={a} d="M-6,-62 L6,-62 L0,-170 Z" fill="#C8C8C0" transform={`rotate(${a})`} opacity={0.9} />)}
    </g>
  );
  return (
    <G {...p}>
      <FloorShadow x={0} y={6} rx={230} ry={20} />
      <g filter="url(#cut)" transform={`translate(0,${bob})`}>
        <path d="M-200,-110 L-20,-110 L-20,-210 L-170,-210 Q-210,-190 -200,-110 Z" fill="#8A2A1E" />
        <path d="M-200,-120 H-20" stroke="#C9973A" strokeWidth={8} />
        <path d="M-20,-130 L240,-150 L244,-140 L-20,-110 Z" fill={col} />
        {wheel(-110)}
        <path d="M240,-146 C300,-160 330,-210 360,-230 L400,-222 C420,-200 400,-140 360,-110 L350,-40 L320,-40 L320,-110 C290,-120 270,-130 240,-136 Z" fill={col} />
        <path d="M360,-230 L330,-292 L348,-296 L384,-236 Z" fill={col} />
        <path d="M-150,-210 V-300 L-120,-300 V-210" fill="#C9973A" /><path d="M-165,-300 h60 v14 h-60 Z" fill="#E2B85A" />
      </g>
    </G>
  );
};

/* ------------------------------ ГОРДИЕВ УЗЕЛ ------------------------------ */
export const Knot: React.FC<P & {cut?: number}> = (p) => {
  const c = p.cut ?? 0;
  const rope = '#B88A4E';
  const dk = '#6A4A24';
  const loops = [
    'M-140,0 C-140,-120 100,-130 90,-20 C80,70 -110,60 -60,-40 C-20,-110 150,-60 120,40',
    'M-120,40 C-60,130 130,110 120,10 C110,-70 -80,-90 -70,10',
    'M-60,-80 C0,-150 140,-100 90,-10 C50,50 -60,40 -30,-30',
  ];
  return (
    <G {...p}>
      <FloorShadow x={0} y={110} rx={190} ry={20} />
      <g filter="url(#cut)">
        <g transform={`translate(${-c * 34},${-c * 6}) rotate(${-c * 8})`} style={{clipPath: c > 0.02 ? 'polygon(-100% -100%, 51% -100%, 40% 200%, -100% 200%)' : undefined}}>
          {loops.map((d, i) => <g key={i}><path d={d} stroke={dk} strokeWidth={30} fill="none" strokeLinecap="round" /><path d={d} stroke={rope} strokeWidth={22} fill="none" strokeLinecap="round" /><path d={d} stroke="#E0BC80" strokeWidth={5} fill="none" strokeDasharray="6 10" /></g>)}
        </g>
        {c > 0.02 && <g transform={`translate(${c * 34},${c * 6}) rotate(${c * 8})`} style={{clipPath: 'polygon(49% -100%, 200% -100%, 200% 200%, 60% 200%)'}}>
          {loops.map((d, i) => <g key={i}><path d={d} stroke={dk} strokeWidth={30} fill="none" strokeLinecap="round" /><path d={d} stroke={rope} strokeWidth={22} fill="none" strokeLinecap="round" /></g>)}
        </g>}
        <path d="M-150,10 L-230,70" stroke={dk} strokeWidth={26} strokeLinecap="round" /><path d="M-150,10 L-230,70" stroke={rope} strokeWidth={18} strokeLinecap="round" />
        <path d="M130,40 L220,90" stroke={dk} strokeWidth={26} strokeLinecap="round" /><path d="M130,40 L220,90" stroke={rope} strokeWidth={18} strokeLinecap="round" />
      </g>
    </G>
  );
};

/* ------------------------------ МЕЧ, КОЛЬЦО, КИНЖАЛ, КНИГА, КУБОК ------------------------------ */
export const Sword: React.FC<P & {len?: number; glint?: number}> = (p) => {
  const L = p.len ?? 300;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <path d={`M-12,0 L12,0 L9,${-L} L0,${-L - 34} L-9,${-L} Z`} fill="#C8CCCE" />
        <path d={`M0,0 L12,0 L9,${-L} L0,${-L - 34} Z`} fill="#8E9498" />
        <path d={`M-4,-10 L-3,${-L + 10}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />
        <rect x={-48} y={0} width={96} height={16} rx={6} fill="#C9973A" /><rect x={-9} y={16} width={18} height={70} rx={5} fill="#4A2C18" /><circle cx={0} cy={96} r={14} fill="#C9973A" />
        <Rivet x={-34} y={8} r={4} /><Rivet x={34} y={8} r={4} />
      </g>
      {(p.glint ?? 0) > 0 && <g opacity={p.glint}><path d={`M-40,${-L * 0.6} h80 M0,${-L * 0.6 - 40} v80`} stroke="#FFF6D0" strokeWidth={5} strokeLinecap="round" /><circle cx={0} cy={-L * 0.6} r={14} fill="#FFF6D0" opacity={0.8} /></g>}
    </G>
  );
};

export const Ring: React.FC<P & {glow?: number}> = (p) => {
  const f = p.frame ?? 0;
  const gl = (p.glow ?? 1) * (0.8 + Math.sin(f * 0.08) * 0.2);
  return (
    <G {...p}>
      <circle r={190} fill="#FFC24A" opacity={0.22 * gl} style={{filter: 'blur(40px)'}} />
      <FloorShadow x={0} y={86} rx={110} ry={14} />
      <g filter="url(#cut)">
        <ellipse cx={0} cy={0} rx={96} ry={92} fill="#C9973A" />
        <ellipse cx={0} cy={4} rx={62} ry={58} fill="#2A160C" />
        <ellipse cx={0} cy={0} rx={96} ry={92} fill="none" stroke="#FFE08A" strokeWidth={6} opacity={0.6} strokeDasharray="80 300" strokeDashoffset={-40} />
        <path d="M-40,-96 L40,-96 L52,-132 L-52,-132 Z" fill="#E2B85A" />
        <circle cx={0} cy={-136} r={28} fill="#7A1E3A" /><circle cx={-9} cy={-146} r={8} fill="#FFB8C0" opacity={0.8} />
        <path d="M-60,-84 C-70,-30 -60,40 -30,70" stroke="#FFF2C0" strokeWidth={6} fill="none" opacity={0.7} />
      </g>
    </G>
  );
};

export const Dagger: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <path d="M-10,0 L10,0 L4,-150 L0,-170 L-4,-150 Z" fill="#C8CCCE" /><path d="M0,0 L10,0 L4,-150 L0,-170 Z" fill="#8E9498" />
      <rect x={-30} y={0} width={60} height={12} rx={4} fill="#C9973A" /><rect x={-7} y={12} width={14} height={46} rx={4} fill="#6E1F1A" /><circle cx={0} cy={64} r={10} fill="#C9973A" />
    </g>
  </G>
);

export const Book: React.FC<P & {w?: number}> = (p) => {
  const w = p.w ?? 180;
  return (
    <G {...p}>
      <FloorShadow x={0} y={6} rx={w * 0.6} ry={12} />
      <g filter="url(#cut)">
        <path d={`M${-w / 2},0 L${w / 2},0 L${w / 2 - 10},${-w * 0.7} L${-w / 2 + 10},${-w * 0.7} Z`} fill="#6E1F1A" />
        <path d={`M${-w / 2 + 14},-10 H${w / 2 - 14} L${w / 2 - 22},${-w * 0.7 + 12} H${-w / 2 + 22} Z`} fill="#F1E2C4" />
        <path d={`M${-w / 2 + 30},${-w * 0.28} H${w / 2 - 30} M${-w / 2 + 34},${-w * 0.4} H${w / 2 - 34} M${-w / 2 + 38},${-w * 0.52} H${w / 2 - 50}`} stroke="#6B4226" strokeWidth={4} />
        <rect x={-w / 2} y={-w * 0.72} width={w} height={18} fill="#C9973A" opacity={0.0} />
      </g>
    </G>
  );
};

export const Cup: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <path d="M-34,-70 H34 C34,-20 16,-6 0,-6 C-16,-6 -34,-20 -34,-70 Z" fill="#C9973A" /><path d="M-34,-70 H34" stroke="#FFE08A" strokeWidth={5} />
      <rect x={-5} y={-8} width={10} height={26} fill="#C9973A" /><ellipse cx={0} cy={20} rx={28} ry={8} fill="#B8832E" />
      <path d="M-34,-60 q-22,4 -18,24 q6,12 24,4" stroke="#C9973A" strokeWidth={6} fill="none" />
      <path d="M-26,-62 C-24,-30 -10,-16 0,-14" stroke="#FFF2C0" strokeWidth={4} fill="none" opacity={0.7} />
      <ellipse cx={0} cy={-68} rx={28} ry={6} fill="#6E1F1A" />
    </g>
  </G>
);

export const Snake: React.FC<P & {col?: string}> = (p) => {
  const f = p.frame ?? 0;
  const col = p.col ?? '#6A7A34';
  const a = Math.sin(f * 0.12) * 8;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <path d={`M-120,0 C-90,${-50 + a} -50,${40 - a} -10,-10 C30,-60 60,${30 + a} 100,-20 C120,-40 130,-70 118,-96`} stroke={shade(col, -0.35)} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M-120,0 C-90,${-50 + a} -50,${40 - a} -10,-10 C30,-60 60,${30 + a} 100,-20 C120,-40 130,-70 118,-96`} stroke={col} strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d={`M-120,0 C-90,${-50 + a} -50,${40 - a} -10,-10 C30,-60 60,${30 + a} 100,-20 C120,-40 130,-70 118,-96`} stroke="#D8C26A" strokeWidth={4} fill="none" strokeDasharray="4 14" />
        <ellipse cx={122} cy={-106} rx={18} ry={13} fill={col} transform="rotate(-30 122 -106)" />
        <circle cx={128} cy={-110} r={3.5} fill="#FFE1A0" /><path d="M136,-100 l22,-6 m-22,6 l22,8" stroke="#B8322A" strokeWidth={3} />
      </g>
    </G>
  );
};

/* лежащий человек в белой тоге на камнях (без крови: только поза и тень) */
export const Fallen: React.FC<P & {robe?: string}> = (p) => (
  <G {...p}>
    <FloorShadow x={0} y={4} rx={230} ry={20} />
    <g filter="url(#cut)">
      <path d="M-220,-30 C-200,-80 -140,-90 -90,-70 C-20,-100 120,-90 210,-40 C230,-20 220,4 190,6 L-190,6 C-230,6 -236,-10 -220,-30 Z" fill={p.robe ?? '#E8DDC6'} />
      <path d="M-140,-76 C-80,-96 40,-96 120,-70" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.5} />
      <path d="M-60,-70 C-40,-30 20,-20 60,6" stroke="#B9A98A" strokeWidth={6} fill="none" opacity={0.7} />
      <path d="M-230,-34 C-262,-40 -270,-76 -246,-92 C-222,-102 -200,-84 -204,-58 Z" fill="#E6B48A" /><path d="M-246,-90 C-250,-70 -232,-78 -222,-96 Z" fill="#6A5A48" />
      <path d="M180,-8 l40,10 l-6,14 l-42,-4 Z" fill="#E6B48A" />
    </g>
  </G>
);

export const Torch: React.FC<P> = (p) => {
  const f = p.frame ?? 0;
  return (
    <G {...p}>
      <g filter="url(#cut)"><path d="M-8,0 L8,0 L5,-190 L-5,-190 Z" fill="#4A2C18" /><path d="M-18,-190 H18 L12,-214 H-12 Z" fill="#2A1810" /></g>
      <Flame x={0} y={-214} s={1.4} frame={f} seed={p.x ?? 0} />
    </G>
  );
};

export const Standard: React.FC<P & {col?: string; emblem?: string}> = (p) => {
  const f = p.frame ?? 0;
  const col = p.col ?? '#8A1E22';
  const w = Math.sin(f * 0.15) * 10;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <path d="M-5,0 H5 V-520 H-5 Z" fill="#4A2C18" /><circle cx={0} cy={-528} r={12} fill="#C9973A" />
        <path d={`M5,-500 C60,${-516 + w} 120,${-484 - w} 190,${-500 + w} L190,${-360 + w} C120,${-344 - w} 60,${-376 + w} 5,-360 Z`} fill={col} />
        <path d={`M5,-500 C60,${-516 + w} 120,${-484 - w} 190,${-500 + w}`} stroke="#E2B85A" strokeWidth={7} fill="none" />
        <circle cx={96} cy={-430 + w * 0.3} r={30} fill="#E2B85A" /><path d={`M96,${-452 + w * 0.3} l7,16 h18 l-14,11 l5,17 l-16,-10 l-16,10 l5,-17 l-14,-11 h18 Z`} fill={col} />
      </g>
    </G>
  );
};

export const Table: React.FC<P & {w?: number; food?: boolean}> = (p) => {
  const w = p.w ?? 600;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <rect x={-w / 2} y={-30} width={w} height={30} rx={6} fill="#6B4226" />
        <rect x={-w / 2 - 10} y={-46} width={w + 20} height={20} rx={6} fill="#8A5A34" />
        <path d={`M${-w / 2 + 20},0 L${-w / 2 + 30},120 L${-w / 2 + 52},120 L${-w / 2 + 50},0 Z M${w / 2 - 20},0 L${w / 2 - 30},120 L${w / 2 - 52},120 L${w / 2 - 50},0 Z`} fill="#4A2C18" />
        <path d={`M${-w / 2},-8 H${w / 2}`} stroke="#C9973A" strokeWidth={4} opacity={0.5} />
      </g>
      {p.food && <g>
        <Cup x={-w * 0.3} y={-44} s={0.7} /><Cup x={w * 0.05} y={-44} s={0.7} /><Cup x={w * 0.34} y={-44} s={0.7} />
        <g filter="url(#cut)"><ellipse cx={-w * 0.1} cy={-52} rx={60} ry={12} fill="#C9973A" /><ellipse cx={-w * 0.1} cy={-62} rx={40} ry={16} fill="#9A3324" /><ellipse cx={w * 0.2} cy={-54} rx={44} ry={10} fill="#C8A56E" /></g>
      </g>}
    </G>
  );
};

export const Bed: React.FC<P & {w?: number; cover?: string; lift?: number}> = (p) => {
  const w = p.w ?? 520;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <rect x={-w / 2 - 20} y={-330} width={36} height={360} rx={10} fill="#5A3416" />
        <rect x={w / 2 - 16} y={-250} width={36} height={280} rx={10} fill="#5A3416" />
        <circle cx={-w / 2 - 2} cy={-338} r={20} fill="#C9973A" /><circle cx={w / 2 + 2} cy={-258} r={16} fill="#C9973A" />
        <rect x={-w / 2} y={-130} width={w} height={150} rx={20} fill="#7A2A1A" />
        <path d={`M${-w / 2 + 8},-130 q${w / 2},-34 ${w - 16},0 V-96 H${-w / 2 + 8} Z`} fill={p.cover ?? '#9A3324'} />
        <path d={`M${-w / 2 + 8},-96 H${w / 2 - 8} V-80 H${-w / 2 + 8} Z`} fill="#C9973A" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-w / 2 + 60 + i * 120},-120 v90`} stroke="#6E1F1A" strokeWidth={5} opacity={0.5} />)}
      </g>
    </G>
  );
};

export const Pyre: React.FC<P & {fire?: number}> = (p) => {
  const f = p.frame ?? 0;
  const fire = p.fire ?? 0;
  return (
    <G {...p}>
      <FloorShadow x={0} y={4} rx={330} ry={26} />
      <g filter="url(#cut)">
        {[0, 1, 2, 3, 4].map((i) => {
          const w = 520 - i * 80;
          return <g key={i}><rect x={-w / 2} y={-i * 74 - 70} width={w} height={70} fill={i % 2 ? '#6B4226' : '#4A2C18'} />{Array.from({length: 7}).map((_, k) => <ellipse key={k} cx={-w / 2 + 14 + (k * (w - 28)) / 6} cy={-i * 74 - 35} rx={10} ry={30} fill="#8A6A44" />)}<rect x={-w / 2 - 4} y={-i * 74 - 76} width={w + 8} height={10} fill="#C9973A" opacity={0.6} /></g>;
        })}
        <path d="M-70,-370 L0,-440 L70,-370 Z" fill="#E2B85A" /><rect x={-60} y={-372} width={120} height={20} fill="#9A3324" />
        <g fill="#C9973A">{[-200, -100, 0, 100, 200].map((x, i) => <circle key={i} cx={x} cy={-50 - (i % 2) * 74} r={9} />)}</g>
      </g>
      {fire > 0.02 && <g transform={`scale(${fire})`} style={{transformOrigin: '0px 0px'}}>
        {[-170, -90, 0, 90, 170].map((x, i) => <Flame key={i} x={x} y={-300 + (i % 2) * 30} s={2.4 - Math.abs(x) / 160} frame={f + i * 7} seed={i} />)}
        <Flame x={0} y={-240} s={3.6} frame={f + 5} seed={9} />
      </g>}
    </G>
  );
};

export const GoldCoffin: React.FC<P> = (p) => (
  <G {...p}>
    <FloorShadow x={0} y={4} rx={300} ry={22} />
    <g filter="url(#cut)">
      <path d="M-290,-60 L290,-60 L270,-6 L-270,-6 Z" fill="#7A4A1E" />
      <path d="M-280,-62 C-280,-130 -200,-150 0,-150 C200,-150 280,-130 280,-62 Z" fill="#E2B85A" />
      <path d="M-200,-120 C-100,-140 100,-140 200,-120" stroke="#FFF2C0" strokeWidth={8} fill="none" opacity={0.8} />
      <path d="M-240,-84 H240" stroke="#9A6A22" strokeWidth={6} />
      {[-200, -120, -40, 40, 120, 200].map((x, i) => <circle key={i} cx={x} cy={-100} r={8} fill={i % 2 ? '#7A1E3A' : '#2F7F86'} />)}
      <path d="M-300,-40 q-20,-40 0,-80 M300,-40 q20,-40 0,-80" stroke="#C9973A" strokeWidth={10} fill="none" />
    </g>
  </G>
);

/* ------------------------------ ПОГОДА И ЭФФЕКТЫ ------------------------------ */
export const Rain: React.FC<{frame: number; k?: number; angle?: number}> = ({frame, k = 1, angle = 14}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: 0.65 * k}}>
    <svg width={SW} height={SH}>
      {Array.from({length: 150}).map((_, i) => {
        const sp = 38 + rnd(i * 3) * 26;
        const x0 = rnd(i * 7.1) * (SW + 400) - 200;
        const y = ((rnd(i * 1.9) * SH * 2 + frame * sp) % (SH + 200)) - 100;
        const x = x0 - Math.tan((angle * Math.PI) / 180) * y;
        const len = 40 + rnd(i * 5) * 50;
        return <line key={i} x1={x} y1={y} x2={x - Math.tan((angle * Math.PI) / 180) * len} y2={y + len} stroke="#B8C4E0" strokeWidth={1.6 + rnd(i) * 1.6} opacity={0.35 + rnd(i * 2) * 0.5} />;
      })}
    </svg>
  </AbsoluteFill>
);

export const Flash: React.FC<{frame: number; at: number[]; k?: number}> = ({frame, at, k = 0.8}) => {
  const v = Math.max(0, ...at.map((a) => (frame >= a && frame < a + 9 ? (frame - a < 3 ? 1 : 1 - (frame - a - 3) / 6) : 0)));
  return v > 0 ? <AbsoluteFill style={{background: '#DDE6FF', opacity: v * k, mixBlendMode: 'screen', pointerEvents: 'none'}} /> : null;
};

export const Embers: React.FC<{frame: number; n?: number; k?: number}> = ({frame, n = 40, k = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: k}}>
    <svg width={SW} height={SH}>
      {Array.from({length: n}).map((_, i) => {
        const life = ((frame * (0.5 + rnd(i) * 0.7) + rnd(i * 3) * 200) % 200) / 200;
        return <circle key={i} cx={rnd(i * 5) * SW + Math.sin(life * 9 + i) * 40} cy={SH + 20 - life * (SH + 80)} r={2 + rnd(i * 7) * 3.5} fill={rnd(i) > 0.5 ? '#FFB02E' : '#FF6A1E'} opacity={(1 - life) * 0.9} />;
      })}
    </svg>
  </AbsoluteFill>
);

export const Blaze: React.FC<{x: number; y: number; w: number; frame: number; s?: number; n?: number; seed?: number}> = ({x, y, w, frame, s = 2, n = 6, seed = 0}) => (
  <g>
    <ellipse cx={x + w / 2} cy={y - 40} rx={w * 0.7} ry={140} fill="#FF7A1E" opacity={0.28} style={{filter: 'blur(40px)', mixBlendMode: 'screen'}} />
    {Array.from({length: n}).map((_, i) => <Flame key={i} x={x + (i * w) / Math.max(1, n - 1)} y={y + (i % 2) * 16} s={s * (0.8 + rnd(i + seed) * 0.6)} frame={frame + i * 5} seed={i + seed} />)}
  </g>
);

export const Smoke: React.FC<{x: number; y: number; f: number; n?: number; s?: number; col?: string}> = ({x, y, f, n = 8, s = 1, col = '#2A1A14'}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const life = ((f * 0.9 + i * (60 / n)) % 60) / 60;
      return <circle key={i} cx={x + Math.sin(life * 5 + i) * 30 * s + life * 70 * s} cy={y - life * 420 * s} r={(26 + life * 70) * s} fill={col} opacity={(1 - life) * 0.55} style={{filter: 'blur(14px)'}} />;
    })}
  </g>
);

export const Dust: React.FC<{frame: number; k?: number; col?: string}> = ({frame, k = 0.5, col = '#E2C48A'}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity: k, mixBlendMode: 'screen'}}>
    <svg width={SW} height={SH}>
      {Array.from({length: 26}).map((_, i) => {
        const life = ((frame * (1 + rnd(i) * 1.4) + rnd(i * 3) * 300) % 300) / 300;
        return <ellipse key={i} cx={-100 + life * (SW + 300)} cy={500 + rnd(i * 7) * 520} rx={90 + rnd(i) * 140} ry={26 + rnd(i * 2) * 44} fill={col} opacity={0.18 * Math.sin(life * Math.PI)} style={{filter: 'blur(24px)'}} />;
      })}
    </svg>
  </AbsoluteFill>
);

/* ------------------------------ ПЛАШКА С ТЕКСТОМ ------------------------------ */
/** Плашки только там, где они нужны: ключевые цифры, названия, даты и вопрос зрителю. */
const KEEP = new Set(['YOU ARE ALEXANDER', '356 BCE', 'ARISTOTLE', 'BUCEPHALUS', '37,000', 'DARIUS III', 'THE GORDIAN KNOT', 'ISSUS', '100,000', '40,000',
  'TYRE', '7 MONTHS', 'ALEXANDRIA', 'GAUGAMELA', 'INDIA', '"LIKE A KING"', '10,000 MILES', '3 DAYS', '"WE GO HOME"', 'JUNE 323 BCE', '32', '?',
  'TURN BACK?', 'ONE STEP FURTHER?', 'LIKE  AND  SUBSCRIBE']);
export const Card: React.FC<{f: number; top: string; bottom?: string; pos?: 'top' | 'mid' | 'low'; out?: number; size?: number; dx?: number}> = ({f, top, bottom, pos = 'top', out = 9999, size = 96, dx = 0}) => {
  if (!KEEP.has(top)) return null;
  const k = easeOutBack(clamp((f + 2) / 9));
  const o = (1 - clamp((f - out) / 7)) * clamp((f + 3) / 4);
  const y = pos === 'top' ? 110 : pos === 'mid' ? 340 : 600;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: o}}>
      {pos === 'top' && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(10,4,2,0.8) 0%, rgba(10,4,2,0.5) 55%, rgba(10,4,2,0) 100%)'}} />}
      <div style={{position: 'absolute', left: 80 + dx, right: 80 - dx, top: y, textAlign: 'center', transform: `scale(${0.84 + k * 0.16})`}}>
        <div style={{fontFamily: 'YihSerif', fontWeight: 900, fontSize: size, lineHeight: 1.02, color: '#FFE9BC', letterSpacing: 3, textShadow: '0 6px 0 #1a0a04, 0 0 40px rgba(10,4,2,0.95), 4px 4px 0 #1a0a04, -4px 4px 0 #1a0a04, 4px -4px 0 #1a0a04, -4px -4px 0 #1a0a04'}}>{top}</div>
        {bottom && <div style={{fontFamily: 'YihSerif', fontWeight: 800, fontStyle: 'italic', fontSize: Math.round(size * 0.5), marginTop: 10, color: '#FFC24A', textShadow: '0 4px 0 #1a0a04, 0 0 30px rgba(10,4,2,0.95), 3px 3px 0 #1a0a04, -3px 3px 0 #1a0a04'}}>{bottom}</div>}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------ САМОДЕЛЬНЫЕ СЦЕНЫ ------------------------------ */
const SceneBand: React.FC<{y0: number; y1: number; fill: string}> = ({y0, y1, fill}) => <rect x={-700} y={y0} width={W + 1400} height={y1 - y0} fill={fill} />;

/** Тёмная «витрина» для крупных предметов: тёплый свет, дерево, ткань. */
export const VoidScene: React.FC<{frame: number; children?: React.ReactNode; tone?: string; floor?: string; lx?: number}> = ({frame, children, tone = '#2A160C', floor = '#4A2C18', lx = -1}) => (
  <>
    <Layer depth={0.2} blur={6}>
      <defs>
        <radialGradient id="voidG" cx={lx < 0 ? 0.3 : 0.7} cy="0.45" r="0.85"><stop offset="0" stopColor={shade(tone, 0.45)} /><stop offset="0.55" stopColor={tone} /><stop offset="1" stopColor={shade(tone, -0.7)} /></radialGradient>
        <pattern id="voidP" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0,60 H120 M60,0 V120" stroke="#000" strokeWidth={2} opacity={0.12} /></pattern>
      </defs>
      <rect x={-700} y={-300} width={W + 1400} height={2400} fill="url(#voidG)" />
      <rect x={-700} y={-300} width={W + 1400} height={2400} fill="url(#voidP)" />
    </Layer>
    <Layer depth={0.9}>
      <defs><linearGradient id="voidF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(floor, -0.3)} /><stop offset="1" stopColor={shade(floor, -0.6)} /></linearGradient></defs>
      <rect x={-700} y={1420} width={W + 1400} height={600} fill="url(#voidF)" />
      <path d={`M-700,1420 H${W + 700}`} stroke={shade(floor, 0.3)} strokeWidth={4} opacity={0.5} />
    </Layer>
    <Layer depth={1}>
      <PropDefs lx={lx} />
      {children}
    </Layer>
  </>
);

/** Берег моря/пролива: небо, далёкий берег Азии, волны, корабли-триремы. */
const Trireme: React.FC<{x: number; y: number; s?: number; f: number; col?: string; sail?: string}> = ({x, y, s = 1, f, col = '#3A2012', sail = '#E6D8B8'}) => {
  const bob = Math.sin(f * 0.07 + x) * 5;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s}) rotate(${Math.sin(f * 0.05 + x * 0.01) * 1.4})`}>
      <path d="M-160,-40 L170,-40 C200,-70 214,-90 230,-110 L240,-96 C230,-50 200,-6 150,6 L-120,6 C-160,-4 -180,-24 -160,-40 Z" fill={col} />
      <path d="M-160,-40 L170,-40" stroke="#C9973A" strokeWidth={6} />
      {Array.from({length: 9}).map((_, i) => <circle key={i} cx={-130 + i * 36} cy={-18} r={7} fill="#C9973A" opacity={0.8} />)}
      <path d="M0,-40 V-230" stroke="#4A2C18" strokeWidth={8} />
      <path d="M-70,-216 C-30,-196 30,-196 70,-216 L74,-90 C30,-70 -30,-70 -74,-90 Z" fill={sail} />
      <path d="M-70,-216 C-30,-196 30,-196 70,-216" stroke="#9A3324" strokeWidth={8} fill="none" /><path d="M-72,-150 H72" stroke="#9A3324" strokeWidth={14} opacity={0.8} />
      {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${-100 + i * 40},-16 L${-132 + i * 40},${34 + Math.sin(f * 0.2 + i) * 6}`} stroke="#6B4226" strokeWidth={5} />)}
    </g>
  );
};

export const SeaScene: React.FC<{frame: number; children?: React.ReactNode; time?: 'day' | 'dusk' | 'night'; ships?: number; coast?: boolean; progress?: number}> = ({frame, children, time = 'day', ships = 3, coast = true, progress = 0}) => {
  const sky = time === 'day' ? ['#9AC4D8', '#E9D8A8'] : time === 'dusk' ? ['#5A4A7A', '#F29A5A'] : ['#0C1230', '#2A2F5A'];
  const sea = time === 'day' ? ['#3F7F92', '#245A70'] : time === 'dusk' ? ['#5A4A66', '#2A2440'] : ['#10183A', '#080C22'];
  const hz = 1180;
  return (
    <>
      <Layer depth={0.06}>
        <defs><linearGradient id={`seaSky${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient></defs>
        <rect x={-700} y={-300} width={W + 1400} height={hz + 320} fill={`url(#seaSky${time})`} />
        <circle cx={760 + progress * 60} cy={hz - 150} r={time === 'night' ? 70 : 110} fill={time === 'night' ? '#EDE8D4' : '#FFF0C0'} opacity={0.95} />
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-300 + i * 420 + (frame * 0.2 + i * 60) % 120} cy={780 + (i % 3) * 70} rx={210} ry={26} fill="#FFFFFF" opacity={time === 'night' ? 0.06 : 0.3} style={{filter: 'blur(10px)'}} />)}
      </Layer>
      {coast && (
        <Layer depth={0.2} blur={3}>
          <path d={`M-700,${hz} L-700,${hz - 120} C-500,${hz - 200} -300,${hz - 150} -80,${hz - 230} C100,${hz - 280} 300,${hz - 170} 500,${hz - 220} C720,${hz - 260} 900,${hz - 150} 1200,${hz - 210} L1500,${hz - 120} L1500,${hz} Z`} fill={time === 'night' ? '#0A1024' : time === 'dusk' ? '#4A3252' : '#7A8A6A'} />
          <path d={`M-700,${hz} L-700,${hz - 70} C-400,${hz - 120} 100,${hz - 90} 500,${hz - 110} C900,${hz - 130} 1200,${hz - 80} 1500,${hz - 70} L1500,${hz} Z`} fill={time === 'night' ? '#080C1E' : time === 'dusk' ? '#3A2742' : '#5E7A58'} />
        </Layer>
      )}
      <Layer depth={0.45} blur={1.5}>
        <defs><linearGradient id={`sea${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sea[0]} /><stop offset="1" stopColor={sea[1]} /></linearGradient></defs>
        <rect x={-700} y={hz - 4} width={W + 1400} height={900} fill={`url(#sea${time})`} />
        {Array.from({length: 22}).map((_, i) => <path key={i} d={`M${-600 + i * 110 + Math.sin(frame * 0.05 + i) * 20},${hz + 20 + (i % 5) * 36} q30,-10 60,0 t60,0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={time === 'night' ? 0.12 : 0.3} strokeLinecap="round" />)}
        <ellipse cx={760 + progress * 60} cy={hz + 80} rx={80} ry={220} fill="#FFE9A0" opacity={time === 'night' ? 0.25 : 0.32} style={{filter: 'blur(22px)'}} />
        <PropDefs lx={-1} />
        <g filter="url(#cut)">
          {Array.from({length: ships}).map((_, i) => <Trireme key={i} x={-220 + i * 520 + progress * 360 + ((frame * 0.5) % 40)} y={hz + 70 + (i % 2) * 40} s={0.5 + (i % 2) * 0.12} f={frame + i * 13} col={time === 'night' ? '#14161E' : '#3A2012'} sail={time === 'night' ? '#4A4A5A' : '#E6D8B8'} />)}
        </g>
      </Layer>
      <Layer depth={0.9}>
        <defs><linearGradient id={`seaF${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sea[1]} /><stop offset="1" stopColor={shade(sea[1], -0.5)} /></linearGradient></defs>
        <rect x={-700} y={1500} width={W + 1400} height={700} fill={`url(#seaF${time})`} />
        {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${-600 + i * 170 + Math.sin(frame * 0.06 + i) * 30},${1560 + (i % 4) * 50} q40,-14 80,0 t80,0`} stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={time === 'night' ? 0.1 : 0.26} strokeLinecap="round" />)}
      </Layer>
      <Layer depth={1}>
        <PropDefs lx={-1} />
        {children}
      </Layer>
    </>
  );
};

/** Остров-крепость Тир, море вокруг, дамба из камня растёт по прогрессу (0…1). */
export const TyreScene: React.FC<{frame: number; children?: React.ReactNode; progress?: number; time?: 'day' | 'dusk'; fire?: boolean}> = ({frame, children, progress = 0.5, time = 'day', fire}) => {
  const hz = 1180;
  const sea = time === 'day' ? ['#4A8FA0', '#25596E'] : ['#5A4A66', '#2A2440'];
  return (
    <>
      <Layer depth={0.06}>
        <defs><linearGradient id={`tySky${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={time === 'day' ? '#A6CCDA' : '#5A4A7A'} /><stop offset="1" stopColor={time === 'day' ? '#F0DDB0' : '#F29A5A'} /></linearGradient></defs>
        <rect x={-700} y={-300} width={W + 1400} height={hz + 320} fill={`url(#tySky${time})`} />
        <circle cx={160} cy={hz - 340} r={100} fill="#FFF0C0" opacity={0.9} />
      </Layer>
      <Layer depth={0.3} blur={1.5}>
        <defs><linearGradient id={`tySea${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sea[0]} /><stop offset="1" stopColor={sea[1]} /></linearGradient></defs>
        <rect x={-700} y={hz - 6} width={W + 1400} height={900} fill={`url(#tySea${time})`} />
        {/* город на острове */}
        <g transform={`translate(620,${hz}) scale(0.78) translate(-840,${-hz})`}>
          <path d={`M520,${hz} C560,${hz - 40} 1100,${hz - 40} 1160,${hz} Z`} fill="#8A7A5A" />
          <path d={`M540,${hz - 8} H1140 V${hz - 330} H540 Z`} fill="#D2BF92" />
          <path d={`M540,${hz - 330} H1140 V${hz - 350} H540 Z`} fill="#B8A478" />
          {Array.from({length: 17}).map((_, i) => <rect key={i} x={548 + i * 36} y={hz - 372} width={22} height={24} fill="#D2BF92" />)}
          {[560, 740, 920, 1110].map((x, i) => <g key={i}><rect x={x - 34} y={hz - 470 + (i % 2) * 20} width={68} height={140 - (i % 2) * 20} fill="#C4AE80" /><rect x={x - 44} y={hz - 488 + (i % 2) * 20} width={88} height={20} fill="#B09A6C" />{[-30, -8, 14, 36].map((dx) => <rect key={dx} x={x + dx - 6} y={hz - 508 + (i % 2) * 20} width={12} height={20} fill="#B09A6C" />)}<rect x={x - 8} y={hz - 440 + (i % 2) * 20} width={16} height={34} fill="#3A2012" /></g>)}
          {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${600 + i * 100},${hz - 330} v-70 h60 v70 Z`} fill="#E4D2A6" opacity={0.9} />)}
          <rect x={660} y={hz - 200} width={44} height={74} fill="#3A2012" /><rect x={980} y={hz - 200} width={44} height={74} fill="#3A2012" />
          {fire && <Blaze x={600} y={hz - 330} w={500} frame={frame} s={1.4} n={8} />}
        </g>
      </Layer>
      <Layer depth={0.55} blur={1}>
        <PropDefs lx={-1} />
        {/* дамба — растёт слева направо */}
        <g filter="url(#cut)">
          <path d={`M-700,${hz + 40} L${-700 + (400 + 700) * progress},${hz + 40} L${-700 + (400 + 700) * progress - 30},${hz + 140} L-700,${hz + 160} Z`} fill="#8A7A62" />
          {Array.from({length: 22}).map((_, i) => <ellipse key={i} cx={-680 + i * 56} cy={hz + 66 + (i % 3) * 22} rx={26} ry={14} fill={i % 2 ? '#7A6A52' : '#9A8A6E'} opacity={-680 + i * 56 < -700 + 1100 * progress ? 1 : 0} />)}
          <path d={`M-700,${hz + 40} L${-700 + 1100 * progress},${hz + 40}`} stroke="#C8B48A" strokeWidth={8} />
        </g>
        {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${-500 + i * 130 + Math.sin(frame * 0.06 + i) * 20},${hz + 190 + (i % 4) * 44} q30,-10 60,0 t60,0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.3} strokeLinecap="round" />)}
      </Layer>
      <Layer depth={0.9}>
        <defs><linearGradient id="tyF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A7A62" /><stop offset="1" stopColor="#4A3E30" /></linearGradient></defs>
        <rect x={-700} y={1380} width={W + 1400} height={700} fill="url(#tyF)" />
        {Array.from({length: 36}).map((_, i) => <ellipse key={i} cx={-640 + (i % 12) * 150 + (Math.floor(i / 12) % 2) * 70} cy={1430 + Math.floor(i / 12) * 90} rx={50 + rnd(i) * 16} ry={24} fill={i % 2 ? '#6E5E48' : '#9A8A6E'} opacity={0.85} />)}
      </Layer>
      <Layer depth={1}>
        <PropDefs lx={-1} />
        {children}
      </Layer>
    </>
  );
};

/** Пустыня: дюны, жар, большое солнце. */
export const DesertScene: React.FC<{frame: number; children?: React.ReactNode; time?: 'day' | 'dusk' | 'dawn'; oasis?: boolean}> = ({frame, children, time = 'day', oasis}) => {
  const c = time === 'day' ? {sky: ['#E8C888', '#F6E4B0'], d: ['#D9A860', '#C48A48', '#A8703A', '#8A5A2E']} : time === 'dusk' ? {sky: ['#6A3A52', '#F08A4A'], d: ['#A85A36', '#8A4628', '#6A341E', '#4A2416']} : {sky: ['#7A6A8A', '#F2C890'], d: ['#B88A58', '#9A7048', '#7A5638', '#5A402A']};
  const hz = 1150;
  return (
    <>
      <Layer depth={0.06}>
        <defs><linearGradient id={`dsk${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.sky[0]} /><stop offset="1" stopColor={c.sky[1]} /></linearGradient><radialGradient id={`dsun${time}`}><stop offset="0" stopColor="#FFF6D0" /><stop offset="0.3" stopColor="#FFE08A" stopOpacity={0.6} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient></defs>
        <rect x={-700} y={-300} width={W + 1400} height={hz + 320} fill={`url(#dsk${time})`} />
        <circle cx={820} cy={time === 'day' ? 520 : hz - 120} r={520} fill={`url(#dsun${time})`} />
        <circle cx={820} cy={time === 'day' ? 520 : hz - 120} r={90} fill="#FFF8DC" />
      </Layer>
      <Layer depth={0.2} blur={4}>
        <path d={`M-700,${hz} C-500,${hz - 120} -200,${hz - 140} 100,${hz - 60} C400,${hz - 150} 700,${hz - 130} 1000,${hz - 40} C1200,${hz - 100} 1400,${hz - 90} 1500,${hz - 40} V${hz + 100} H-700 Z`} fill={c.d[0]} />
      </Layer>
      <Layer depth={0.5} blur={2}>
        <path d={`M-700,${hz + 40} C-400,${hz - 50} -100,${hz - 70} 240,${hz + 10} C560,${hz - 60} 860,${hz - 50} 1200,${hz + 20} L1500,${hz + 30} V${hz + 400} H-700 Z`} fill={c.d[1]} />
        <path d={`M-700,${hz + 40} C-400,${hz - 50} -100,${hz - 70} 240,${hz + 10}`} stroke="#FFE2A0" strokeWidth={5} fill="none" opacity={0.5} />
        <path d={`M240,${hz + 10} C560,${hz - 60} 860,${hz - 50} 1200,${hz + 20}`} stroke={c.d[3]} strokeWidth={30} fill="none" opacity={0.18} />
        {oasis && <g><ellipse cx={780} cy={hz + 24} rx={150} ry={20} fill="#2F7F86" opacity={0.85} />{[690, 740, 840, 880].map((x, i) => <g key={i}><path d={`M${x},${hz + 20} q4,-70 -2,-130`} stroke="#4A3A1E" strokeWidth={10} fill="none" />{[-1, 1, -0.5, 0.5].map((d, k) => <path key={k} d={`M${x - 2},${hz - 110} q${d * 50},-34 ${d * 80},4`} stroke="#4E6A2A" strokeWidth={9} fill="none" strokeLinecap="round" />)}</g>)}</g>}
      </Layer>
      <Layer depth={0.9}>
        <path d={`M-700,1430 C-300,1360 100,1500 500,1420 C900,1350 1200,1470 1500,1400 V2000 H-700 Z`} fill={c.d[2]} />
        {Array.from({length: 7}).map((_, i) => <path key={i} d={`M-700,${1480 + i * 70} C-300,${1450 + i * 70} 100,${1520 + i * 70} 500,${1480 + i * 70} S1200,${1500 + i * 70} 1500,${1480 + i * 70}`} stroke={c.d[3]} strokeWidth={3} fill="none" opacity={0.4} />)}
        <path d={`M-700,1430 C-300,1360 100,1500 500,1420 C900,1350 1200,1470 1500,1400`} stroke="#FFE2A0" strokeWidth={4} fill="none" opacity={0.45} />
      </Layer>
      <Layer depth={1}>
        <PropDefs lx={-1} />
        {children}
      </Layer>
    </>
  );
};

/* ------------------------------ КАРТА ПОХОДА ------------------------------ */
export type MapPt = {id: string; x: number; y: number; name: string; dx?: number; dy?: number};
export const MAP_PTS: Record<string, MapPt> = {
  pella: {id: 'pella', x: 150, y: 250, name: 'PELLA'},
  hellespont: {id: 'hellespont', x: 360, y: 215, name: 'HELLESPONT', dy: -30},
  issus: {id: 'issus', x: 520, y: 330, name: 'ISSUS'},
  tyre: {id: 'tyre', x: 500, y: 420, name: 'TYRE', dx: -70},
  alexandria: {id: 'alexandria', x: 400, y: 520, name: 'ALEXANDRIA', dx: -20, dy: 34},
  siwa: {id: 'siwa', x: 340, y: 590, name: 'SIWA', dx: -10, dy: 34},
  gaugamela: {id: 'gaugamela', x: 690, y: 300, name: 'GAUGAMELA'},
  babylon: {id: 'babylon', x: 730, y: 420, name: 'BABYLON', dy: 36},
  susa: {id: 'susa', x: 830, y: 410, name: 'SUSA', dy: -26},
  persepolis: {id: 'persepolis', x: 900, y: 480, name: 'PERSEPOLIS', dy: 36},
  samarkand: {id: 'samarkand', x: 1020, y: 240, name: 'SAMARKAND'},
  hydaspes: {id: 'hydaspes', x: 1190, y: 360, name: 'HYDASPES', dy: -28},
  hyphasis: {id: 'hyphasis', x: 1280, y: 330, name: 'HYPHASIS', dy: -28},
  gedrosia: {id: 'gedrosia', x: 1060, y: 560, name: 'GEDROSIA', dy: 38},
};
export const MAP_ROUTE = ['pella', 'hellespont', 'issus', 'tyre', 'alexandria', 'siwa', 'gaugamela', 'babylon', 'susa', 'persepolis', 'samarkand', 'hydaspes', 'hyphasis', 'gedrosia', 'susa', 'babylon'];

export const MapScene: React.FC<{frame: number; children?: React.ReactNode; progress: number; upto?: number; focus?: string[]; label?: boolean}> = ({frame, children, progress, upto = MAP_ROUTE.length - 1, focus, label = true}) => {
  const pts = MAP_ROUTE.slice(0, upto + 1).map((id) => MAP_PTS[id]);
  // длина участков для анимации
  const segs: number[] = [];
  for (let i = 1; i < pts.length; i++) segs.push(Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = segs.reduce((a, b) => a + b, 0) || 1;
  let want = total * clamp(progress);
  const drawn: {x: number; y: number}[] = [pts[0]];
  let cur = {x: pts[0].x, y: pts[0].y};
  for (let i = 1; i < pts.length; i++) {
    const sl = segs[i - 1];
    if (want >= sl) { drawn.push(pts[i]); want -= sl; cur = pts[i]; }
    else { const t = want / sl; cur = {x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t}; drawn.push(cur); break; }
  }
  const d = drawn.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
  const ox = -170, oy = 640;
  return (
    <>
      <Layer depth={0.3} blur={8}><rect x={-700} y={-300} width={W + 1400} height={2600} fill="#2A160C" /></Layer>
      <Layer depth={1}>
        <PropDefs lx={-1} />
        <defs>
          <radialGradient id="mapG" cx="0.4" cy="0.38" r="0.85"><stop offset="0" stopColor="#F0DDAE" /><stop offset="0.7" stopColor="#E0C690" /><stop offset="1" stopColor="#B8955A" /></radialGradient>
          <clipPath id="mapClip"><path d="M-380,690 Q-100,670 300,688 T1000,676 T1420,696 L1426,1690 Q1100,1712 800,1690 T200,1706 T-386,1684 Z" /></clipPath>
        </defs>
        <g filter="url(#cutSoft)"><path d="M-380,690 Q-100,670 300,688 T1000,676 T1420,696 L1426,1690 Q1100,1712 800,1690 T200,1706 T-386,1684 Z" fill="url(#mapG)" /></g>
        <g clipPath="url(#mapClip)">
          {Array.from({length: 8}).map((_, i) => <ellipse key={i} cx={-300 + rnd(i * 3) * 1600} cy={700 + rnd(i * 7) * 980} rx={70 + rnd(i) * 140} ry={40 + rnd(i * 2) * 80} fill="#8A5A2A" opacity={0.08} />)}
          <g transform={`translate(${ox},${oy})`}>
            {/* моря */}
            <g fill="#7FA6A8" opacity={0.85} stroke="#4E7A80" strokeWidth={4}>
              <path d="M180,300 C260,250 340,280 380,330 C440,380 520,380 640,430 C720,470 700,520 560,540 C440,560 380,640 260,630 C160,620 120,520 200,470 C250,430 160,380 180,300 Z" />
              <path d="M340,120 C420,90 520,100 600,130 C650,150 640,200 580,215 C500,230 420,200 340,190 Z" />
              <path d="M740,130 C800,110 860,140 850,190 C840,240 760,240 730,200 Z" />
              <path d="M860,540 C900,520 960,540 1000,590 C1040,640 1000,690 960,660 C920,630 840,600 860,540 Z" />
              <path d="M1000,640 C1100,700 1250,690 1400,620 C1460,800 1300,900 1000,900 Z" />
            </g>
            {/* суша — тонкие контуры гор и рек */}
            <g stroke="#7A5A2E" strokeWidth={3} fill="none" opacity={0.6}>
              <path d="M760,360 C800,300 880,300 940,340 C1000,380 1100,360 1180,300" />
              <path d="M1060,300 C1100,260 1180,250 1260,280" /><path d="M1180,300 C1190,340 1200,380 1190,420" />
              <path d="M600,250 C640,290 700,290 740,260" />
            </g>
            {[[640, 250], [700, 230], [1120, 270], [1170, 250], [1230, 240], [820, 330], [900, 300]].map(([x, y], i) => <path key={i} d={`M${x - 24},${y} L${x},${y - 34} L${x + 24},${y} Z`} fill="#9A7A4A" stroke="#6B4226" strokeWidth={3} />)}
            <path d={d} stroke="#6E1F1A" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22 14" />
            {MAP_ROUTE.slice(0, upto + 1).filter((id, i, a) => a.indexOf(id) === i).map((id) => {
              const m = MAP_PTS[id];
              const idx = MAP_ROUTE.indexOf(id);
              const reached = idx === 0 || drawn.length > idx;
              const hot = focus?.includes(id);
              return (
                <g key={id} opacity={reached ? 1 : 0.35}>
                  {hot && <circle cx={m.x} cy={m.y} r={34 + Math.sin(frame * 0.2) * 5} fill="none" stroke="#9A3324" strokeWidth={5} />}
                  <circle cx={m.x} cy={m.y} r={13} fill="#9A3324" stroke="#F1E2C4" strokeWidth={4} />
                  {label && <text x={m.x + (m.dx ?? 0)} y={m.y + (m.dy ?? -26)} textAnchor="middle" fontFamily="YihSerif" fontWeight={800} fontSize={hot ? 34 : 26} letterSpacing={2} fill="#3A2012" stroke="#F1E2C4" strokeWidth={5} paintOrder="stroke">{m.name}</text>}
                </g>
              );
            })}
            <g transform={`translate(${cur.x},${cur.y - 40 + Math.sin(frame * 0.2) * 4})`}><circle r={26} fill="#C9973A" stroke="#3A2012" strokeWidth={4} /><path d="M-12,8 L0,-14 L12,8 Z" fill="#6E1F1A" /><circle cx={0} cy={-2} r={5} fill="#F1E2C4" /></g>
          </g>
        </g>
        {children}
      </Layer>
    </>
  );
};

export const Axe: React.FC<P> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <rect x={-6} y={-200} width={12} height={220} rx={5} fill="#6B4226" />
      <path d="M6,-200 C70,-220 100,-170 90,-130 C60,-110 30,-116 6,-130 Z" fill="#B8BCBE" />
      <path d="M6,-200 C70,-220 100,-170 90,-130" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.7} />
      <rect x={-12} y={-210} width={24} height={20} fill="#8E9498" />
    </g>
  </G>
);

export const Lighthouse: React.FC<P & {lit?: number}> = (p) => {
  const f = p.frame ?? 0;
  return (
    <G {...p}>
      <g filter="url(#cut)">
        <path d="M-90,0 L90,0 L70,-200 L-70,-200 Z" fill="#E4D6B2" />
        <path d="M-70,-200 L70,-200 L54,-380 L-54,-380 Z" fill="#D8C79C" />
        <path d="M-54,-380 L54,-380 L40,-520 L-40,-520 Z" fill="#CDBB8E" />
        <rect x={-50} y={-548} width={100} height={30} fill="#B8A478" />
        <rect x={-34} y={-620} width={68} height={74} fill="#2A160C" /><path d="M-44,-620 L0,-680 L44,-620 Z" fill="#9A3324" />
        {[-120, -280, -440].map((y, i) => <rect key={i} x={-12} y={y} width={24} height={46} fill="#3A2012" />)}
        <path d="M-80,-100 H80" stroke="#B8A478" strokeWidth={6} />
      </g>
      <circle cx={0} cy={-584} r={160} fill="#FFC24A" opacity={0.3 * (p.lit ?? 1) * (0.85 + Math.sin(f * 0.1) * 0.15)} style={{filter: 'blur(30px)', mixBlendMode: 'screen'}} />
      <path d={`M0,-584 L${520},-640 L${520},-520 Z`} fill="#FFE9A0" opacity={0.18 * (p.lit ?? 1)} style={{filter: 'blur(6px)'}} />
    </G>
  );
};

export const Treasure: React.FC<P> = (p) => (
  <G {...p}>
    <FloorShadow x={0} y={6} rx={200} ry={20} />
    <g filter="url(#cut)">
      <path d="M-170,0 C-140,-80 -60,-120 0,-124 C60,-120 140,-80 170,0 Z" fill="#E2B85A" />
      {Array.from({length: 26}).map((_, i) => <ellipse key={i} cx={-150 + rnd(i) * 300} cy={-10 - rnd(i * 3) * 100 * (1 - Math.abs(-150 + rnd(i) * 300) / 190)} rx={20} ry={7} fill={i % 3 ? '#FFD36A' : '#C9973A'} stroke="#8A6A22" strokeWidth={2} />)}
      <rect x={90} y={-100} width={110} height={70} rx={8} fill="#6B4226" /><rect x={90} y={-100} width={110} height={18} rx={8} fill="#4A2C18" /><circle cx={145} cy={-70} r={9} fill="#C9973A" />
      <path d="M-170,-6 L-120,-70" stroke="#FFF2C0" strokeWidth={4} opacity={0.7} />
    </g>
  </G>
);

export const Cloth: React.FC<P & {col?: string; w?: number}> = (p) => (
  <G {...p}>
    <g filter="url(#cut)">
      <path d={`M${-(p.w ?? 260)},0 C${-(p.w ?? 260) * 0.8},-70 ${(p.w ?? 260) * 0.6},-84 ${p.w ?? 260},0 L${(p.w ?? 260) * 0.9},18 L${-(p.w ?? 260) * 0.9},18 Z`} fill={p.col ?? '#8A1E22'} />
      <path d="M-120,-30 C-60,-50 60,-50 120,-24" stroke="#FFFFFF" strokeWidth={5} opacity={0.25} fill="none" />
      <path d={`M${-(p.w ?? 260)},0 L${p.w ?? 260},0`} stroke="#C9973A" strokeWidth={6} opacity={0.8} />
    </g>
  </G>
);

/** тень лошади/предмета на земле: косая тёмная копия */
export const CastShadow: React.FC<{x: number; y: number; s?: number; sway?: number; k?: number; children: React.ReactNode}> = ({x, y, s = 1, sway = 0, k = 0.4, children}) => (
  <g transform={`translate(${x},${y}) skewX(${-48 + sway}) scale(${s},${s * 0.42})`} opacity={k} style={{filter: 'brightness(0) blur(3px)'}}>{children}</g>
);
