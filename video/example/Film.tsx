import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {Stage, Layer, Campfire, Flame, Cam} from '../engine/Stage';
import {TentScene, TENT_LIGHTS, SteppeScene, CampScene, ParchmentScene} from '../engine/scenes';
import {Puppet, Emotion} from '../engine/Puppet';
import {CAST} from '../engine/cast';
import {Frog, Tray, Donkey, ArmyRow, Bow, Arrow, Mouse, Bird, Hare, Shield, Well, Rider, PropDefs, FloorShadow, Tent} from '../engine/props';
import {Subtitles, Word} from '../engine/Subtitles';
import {clamp, easeOut, easeOutBack, easeInOut, prog, keys, rnd, noise1, lerp, W, H, FPS} from '../engine/util';
import data from './words.json';

/* ============================================================================
   РОЛИК-ПРИМЕР: «Ты — царь персов, и враг прислал тебе лягушку»
   (поход Дария I на скифов, ок. 513 до н. э., по Геродоту, «История», IV, 120–135).
   Пример, рендерить заново не нужно. Новый ролик = новый Film.tsx по этому образцу:
   планы привязаны к номерам слов озвучки (words.json), а не к секундам.
============================================================================ */

const words = (data as any).words as Word[];
const VOICE_END = (data as any).duration as number;
const TAIL = 1.7; // секунд после последнего слова
export const FILM_FRAMES = Math.round((VOICE_END + TAIL) * FPS);
/** кадр начала слова № i (с опережением lead кадров, чтобы картинка приходила чуть раньше слова) */
const at = (i: number, lead = 3) => Math.max(0, Math.round(words[i].s * FPS) - lead);
/** камера: поставить точку сцены (px,py) в (540, ty) экрана при наезде z */
const focus = (px: number, py: number, z: number, ty = 780): Cam => ({x: (px - 540) * z, y: 1056 + (py - 1056) * z - ty, z});

const DAR = CAST.persianKing;
const GOB = CAST.persianNoble;
const SOL = CAST.persianSoldier;
const SCY = CAST.scythian;
const SCY2 = CAST.scythianYoung;

type Shot = {from: number; r: (f: number, d: number) => React.ReactNode};

const Title: React.FC<{f: number; top: string; bottom?: string; out: number}> = ({f, top, bottom, out}) => {
  const k = easeOutBack(clamp((f + 7) / 9));
  const o = 1 - clamp((f - out) / 8);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: 'linear-gradient(180deg, rgba(10,4,2,0.82) 0%, rgba(10,4,2,0.6) 55%, rgba(10,4,2,0) 100%)'}} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 222, textAlign: 'center', transform: `scale(${0.86 + k * 0.14})`}}>
        <div style={{fontFamily: 'YihSerif', fontWeight: 900, fontSize: 104, lineHeight: 1.02, color: '#FFE9BC', letterSpacing: 2, textShadow: '0 6px 0 #1a0a04, 0 0 40px rgba(10,4,2,0.9), 4px 4px 0 #1a0a04, -4px 4px 0 #1a0a04, 4px -4px 0 #1a0a04, -4px -4px 0 #1a0a04'}}>{top}</div>
        {bottom && <div style={{fontFamily: 'YihSerif', fontWeight: 800, fontStyle: 'italic', fontSize: 58, marginTop: 14, color: '#FFC24A', textShadow: '0 4px 0 #1a0a04, 0 0 30px rgba(10,4,2,0.9), 3px 3px 0 #1a0a04, -3px 3px 0 #1a0a04'}}>{bottom}</div>}
      </div>
    </AbsoluteFill>
  );
};

const Wagon: React.FC<{x: number; y: number; s?: number; f: number; col?: string}> = ({x, y, s = 1, f, col = '#1f0f08'}) => (
  <g transform={`translate(${x},${y + Math.sin(f * 0.5 + x) * 2}) scale(${s})`} fill={col}>
    <path d="M-90,-30 Q-90,-130 0,-134 Q90,-130 90,-30 Z" />
    <rect x={-104} y={-34} width={208} height={22} rx={5} />
    {[-58, 58].map((cx) => (
      <g key={cx} transform={`translate(${cx},6) rotate(${f * 6})`}>
        <circle r={34} fill="none" stroke={col} strokeWidth={9} />
        {[0, 45, 90, 135].map((a) => <rect key={a} x={-34} y={-3} width={68} height={6} transform={`rotate(${a})`} />)}
      </g>
    ))}
    <rect x={100} y={-26} width={90} height={7} />
  </g>
);

const Reed: React.FC<{x: number; y: number; h: number; f: number; i: number}> = ({x, y, h, f, i}) => {
  const sw = Math.sin(f * 0.07 + i) * 10;
  return (
    <g>
      <path d={`M${x},${y} q${sw * 0.4},${-h * 0.5} ${sw},${-h}`} stroke="#3E4A22" strokeWidth={9} fill="none" strokeLinecap="round" />
      <rect x={x + sw - 9} y={y - h - 10} width={18} height={70} rx={9} fill="#5A3A1E" transform={`rotate(${sw * 0.5} ${x + sw} ${y - h})`} />
    </g>
  );
};

const Smoke: React.FC<{x: number; y: number; f: number; n?: number; seed?: number; s?: number}> = ({x, y, f, n = 8, seed = 0, s = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const life = ((f * 0.9 + i * (60 / n) + seed * 7) % 60) / 60;
      return <circle key={i} cx={x + Math.sin(life * 5 + i) * 30 * s + life * 60 * s} cy={y - life * 420 * s} r={(26 + life * 70) * s} fill="#2A1A14" opacity={(1 - life) * 0.5} style={{filter: 'blur(14px)'}} />;
    })}
  </g>
);

/* --------------------------- ПЛАНЫ --------------------------- */
const tentCam = (a: Cam, b: Cam) => ({from: a, to: b});

const SHOTS: Shot[] = [
  // 1. Хук: царь и лягушка на подносе
  {from: 0, r: (f, d) => {
    const croak = f > at(7) ? 0.5 + 0.5 * Math.sin((f - at(7)) * 0.9) : 0.25 + 0.2 * Math.sin(f * 0.3);
    const hop = f > at(7) && f < at(7) + 10 ? Math.sin(((f - at(7)) / 10) * Math.PI) * 34 : 0;
    return (
      <>
        <Stage frame={f} dur={d} cam={tentCam({z: 1.0, x: 0, y: -30}, {z: 1.14, x: -40, y: 10})} lights={TENT_LIGHTS(-1)} grade="tent" blurIn={false}>
          <TentScene frame={f} throne>
            <Puppet id="dar" frame={f} look={DAR} emotion={f > at(7) ? 'surprised' : 'puzzled'} x={690} y={1700} scale={1.0} lx={-1} pose={{L: [14, 24], R: [30, keys(f, [[0, 60], [18, 112]])], handR: 'point', lookX: -1, lookY: 1, turn: -0.75, head: 7, lean: -3}} />
            {/* резной столик под подносом */}
            <g filter="url(#cut)">
              <path d="M250,1250 L470,1250 L440,1600 L410,1600 L400,1330 L320,1330 L310,1600 L280,1600 Z" fill="#5A2A12" />
              <path d="M230,1226 H490 V1258 H230 Z" fill="#8A4A1E" />
              <path d="M300,1330 Q360,1400 420,1330" stroke="#C9973A" strokeWidth={6} fill="none" />
            </g>
            <g transform="translate(360,1200)">
              <Tray w={235} />
              <Frog x={0} y={-104 - hop} s={1.3} frame={f} croak={croak} />
            </g>
          </TentScene>
        </Stage>
        <Title f={f} top="ТЫ — ЦАРЬ ПЕРСОВ" out={at(8) - 14} />
      </>
    );
  }},
  // 2. Ставка: войско в степи
  {from: at(8), r: (f, d) => {
    const fade = prog(f, at(12) - at(8), d);
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.25, x: -90, y: 30}, to: {z: 1.05, x: 40, y: 0}}} lights={[{x: 760, y: 1060, r: 900, k: 0.42, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
        <SteppeScene frame={f} time="dusk"
          farLayer={<g opacity={1 - fade * 0.7}><ArmyRow x={-260} y={1160} n={40} gap={40} s={0.5} frame={f} col="#3A1A10" /></g>}
          midLayer={<g opacity={1 - fade * 0.5}><ArmyRow x={-200} y={1290} n={26} gap={60} s={0.82} frame={f} col="#2A120C" seed={3} /></g>}>
          <g style={{filter: `brightness(${1 - fade * 0.6})`}}><ArmyRow x={-160} y={1640} n={12} gap={118} s={1.75} frame={f} col="#160905" seed={8} /></g>
        </SteppeScene>
        <AbsoluteFill style={{background: '#3a0a06', opacity: fade * 0.45, mixBlendMode: 'multiply'}} />
      </Stage>
    );
  }},
  // 3. Вид сверху: дары на подносе
  {from: at(14), r: (f, d) => {
    const drop = (w: number) => easeOutBack(prog(f, at(w) - at(14), at(w) - at(14) + 7));
    const land = (w: number) => 1.6 - 0.6 * easeOut(prog(f, at(w) - at(14), at(w) - at(14) + 7));
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.0, rot: -4}, to: {z: 1.12, rot: 3}}} lights={[{x: 240, y: 520, r: 900, k: 0.5, color: '#FFAA4A'}]} grade="candle" dust={14}>
        <Layer depth={0.8}>
          <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#5A1A12" />
          {Array.from({length: 11}).map((_, r) => Array.from({length: 7}).map((_, c) => (
            <path key={r + '_' + c} d={`M${c * 200 - 60 + (r % 2) * 100},${r * 200 - 60} l70,70 l-70,70 l-70,-70 Z`} fill={(r + c) % 2 ? '#C9973A' : '#2F7F86'} opacity={0.4} />
          )))}
          {[90, 990].map((x) => <rect key={x} x={x - 26} y={-300} width={52} height={H + 600} fill="#C9973A" opacity={0.45} />)}
        </Layer>
        <Layer depth={1}>
          <PropDefs lx={-1} />
          <FloorShadow x={560} y={900} rx={470} ry={470} k={0.55} />
          <g filter="url(#cut)">
            <circle cx={540} cy={860} r={450} fill="#B5842E" />
            <circle cx={540} cy={860} r={420} fill="#E2B85A" />
            <circle cx={540} cy={860} r={360} fill="#C9973A" />
          </g>
          <circle cx={540} cy={860} r={330} fill="none" stroke="#8A5E1E" strokeWidth={4} strokeDasharray="12 14" />
          <path d="M170,700 A420,420 0 0 1 430,470" stroke="#FFF2C0" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
          <g transform={`translate(370,700) scale(${land(14)})`} opacity={clamp(drop(14) * 2)}><Frog s={1.45} frame={f} /></g>
          {f >= at(16) - at(14) && <g transform={`translate(720,650) scale(${land(16)})`} opacity={clamp(drop(16) * 2)}><Bird s={1.3} frame={f} /></g>}
          {f >= at(17) - at(14) && <g transform={`translate(400,1010) scale(${land(17)})`} opacity={clamp(drop(17) * 2)}><Mouse s={1.3} frame={f} /></g>}
          {[0, 1, 2, 3, 4].map((i) => {
            const st = at(19) - at(14) + i * 2;
            if (f < st) return null;
            const k = easeOut(prog(f, st, st + 6));
            return <Arrow key={i} x={lerp(1300, 700 + i * 6, k)} y={lerp(1500, 1010 + (i - 2) * 40, k)} rot={-166 + (i - 2) * 7} len={330} s={1.25} />;
          })}
        </Layer>
      </Stage>
    );
  }},
  // 4. Гонец скифов
  {from: at(21), r: (f, d) => {
    const sh = prog(f, at(24) - at(21), at(24) - at(21) + 8);
    const leave = easeInOut(prog(f, at(27) - at(21), d));
    return (
      <Stage frame={f} dur={d} cam={tentCam(focus(540, 1000, 1.4, 800), focus(600, 900, 1.95, 780))} lights={TENT_LIGHTS(1)} grade="tent">
        <TentScene frame={f} opening lx={1} seed={4}>
          <Puppet id="msg" frame={f} look={SCY} emotion={sh > 0.5 ? 'sly' : 'neutral'} x={520 + leave * 130} y={1650} scale={1.08} lx={1} pose={{L: [10 + sh * 34, 10 + sh * 96], R: [10 + sh * 34, 10 + sh * 96], handL: 'palm', handR: 'palm', turn: leave * 0.9, lookX: leave * 0.8, head: sh * -5 + leave * 4}} />
        </TentScene>
      </Stage>
    );
  }},
  // 5. «Ты — Дарий»
  {from: at(29), r: (f, d) => (
    <Stage frame={f} dur={d} cam={tentCam(focus(560, 800, 2.1, 760), focus(560, 790, 2.35, 760))} lights={TENT_LIGHTS(-1)} grade="tent">
      <TentScene frame={f} throne fg={false}>
        <Puppet id="dar" frame={f} look={DAR} emotion="smug" x={560} y={1640} scale={1.08} lx={-1} pose={{turn: -0.3, lookX: 0, head: -3}} />
      </TentScene>
    </Stage>
  )},
  // 6. Карта: степи у Чёрного моря
  {from: at(31), r: (f, d) => {
    const go = easeInOut(prog(f, 6, d - 6));
    const pts: [number, number][] = [[120, 1150], [250, 1010], [420, 860], [600, 700], [760, 560]];
    const along = (u: number): [number, number] => {
      const t = clamp(u) * (pts.length - 1);
      const i = Math.min(pts.length - 2, Math.floor(t));
      return [lerp(pts[i][0], pts[i + 1][0], t - i), lerp(pts[i][1], pts[i + 1][1], t - i)];
    };
    const path = 'M120,1150 C170,1090 210,1050 250,1010 C310,950 360,910 420,860 C490,800 540,750 600,700 C660,650 710,600 760,560';
    const [hx, hy] = along(go);
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.04, y: 30}, to: {z: 1.16, y: -50}}} lights={[{x: 260, y: 420, r: 900, k: 0.35, color: '#FFB45A'}]} grade="parchment" dust={10}>
        <ParchmentScene frame={f}>
          <g transform="translate(46,-40)">
            {/* Чёрное море с Крымом и Азовом */}
            <path d="M330,1090 C380,1040 470,1020 560,1030 C600,1034 640,1020 680,1016 C760,1008 860,1020 930,1060 C990,1096 1010,1160 980,1210 C930,1262 800,1270 690,1262 C560,1254 430,1240 370,1196 C330,1166 312,1124 330,1090 Z" fill="#3E7C86" stroke="#2A5A64" strokeWidth={7} />
            <path d="M330,1090 C380,1040 470,1020 560,1030 C600,1034 640,1020 680,1016 C760,1008 860,1020 930,1060" stroke="#8FC0C4" strokeWidth={4} fill="none" opacity={0.6} transform="translate(4,12)" />
            <path d="M612,1024 C618,1062 640,1100 690,1112 C730,1104 752,1074 770,1050 C750,1030 730,1022 716,1016 C690,1022 650,1028 612,1024 Z" fill="#DCC690" stroke="#6B4226" strokeWidth={4} />
            <path d="M770,1010 C800,970 870,960 900,990 C880,1012 820,1020 770,1010 Z" fill="#3E7C86" stroke="#2A5A64" strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${420 + i * 110},${1150 + (i % 2) * 44} q20,-12 40,0 t40,0`} stroke="#E7D3A6" strokeWidth={4} fill="none" opacity={0.55} transform={`translate(${Math.sin(f * 0.08 + i) * 8},0)`} />)}
            <text x={650} y={1206} textAnchor="middle" fontFamily="YihSerif" fontWeight={800} fontStyle="italic" fontSize={48} fill="#F3E4BE">Чёрное море</text>
            {/* Дунай */}
            <path d="M70,960 C130,1000 170,1060 230,1076 C280,1088 310,1080 334,1094" stroke="#3E7C86" strokeWidth={13} fill="none" strokeLinecap="round" />
            <text x={84} y={930} fontFamily="YihSerif" fontWeight={700} fontStyle="italic" fontSize={40} fill="#3a4a4e">Дунай</text>
            {/* мост */}
            <g transform="translate(186,1052) rotate(-42)"><rect x={-44} y={-9} width={88} height={18} rx={4} fill="#6B4226" /><path d="M-30,-9 V9 M-10,-9 V9 M10,-9 V9 M30,-9 V9" stroke="#E7D3A6" strokeWidth={3} /></g>
            {/* степь: трава и курганы */}
            {Array.from({length: 30}).map((_, i) => <path key={i} d={`M${130 + rnd(i * 3) * 780},${470 + rnd(i * 7) * 480} q8,-22 16,0 M${144 + rnd(i * 3) * 780},${470 + rnd(i * 7) * 480} q8,-28 18,-4`} stroke="#7A6A3A" strokeWidth={4} fill="none" opacity={0.5} />)}
            {[[300, 600], [840, 820], [180, 760]].map(([x, y], i) => <path key={i} d={`M${x - 46},${y} Q${x},${y - 50} ${x + 46},${y} Z`} fill="#B99A5E" stroke="#6B4226" strokeWidth={3} opacity={0.8} />)}
            <text x={520} y={400} textAnchor="middle" fontFamily="YihSerif" fontWeight={900} fontSize={104} fill="#6B4226" letterSpacing={16} opacity={0.85}>СТЕПЬ</text>
            {/* путь войска по суше */}
            <path d={path} stroke="#9A3324" strokeWidth={50} fill="none" strokeLinecap="round" strokeDasharray="1100" strokeDashoffset={1100 * (1 - go)} opacity={0.16} />
            <path d={path} stroke="#9A3324" strokeWidth={15} fill="none" strokeLinecap="round" strokeDasharray="1100" strokeDashoffset={1100 * (1 - go)} />
            {Array.from({length: 40}).map((_, i) => {
              const [px, py] = along(go * 1.1 - i * 0.02);
              return <g key={i} transform={`translate(${px + (rnd(i * 5) - 0.5) * 84},${py + (rnd(i * 9) - 0.5) * 64})`} opacity={clamp(go * 8 - i * 0.12)}><path d="M-8,11 L-9,-8 Q0,-15 9,-8 L8,11 Z" fill="#5A1E16" /><circle cy={-17} r={7} fill="#5A1E16" /><path d="M11,11 L11,-38" stroke="#5A1E16" strokeWidth={2.6} /></g>;
            })}
            <g transform={`translate(${hx},${hy})`}><circle r={30} fill="#C9973A" stroke="#5A1E16" strokeWidth={7} /><path d="M-16,7 L-16,-12 L-7,-3 L0,-15 L7,-3 L16,-12 L16,7 Z" fill="#5A1E16" /></g>
          </g>
        </ParchmentScene>
      </Stage>
    );
  }},
  // 7. «Семьсот тысяч» — и сомнение историков
  {from: at(40), r: (f, d) => {
    const q = f - (at(44) - at(40));
    const pop = easeOutBack(prog(f, at(42) - at(40), at(42) - at(40) + 8));
    const doubt = q > 0 ? easeOutBack(clamp(q / 8)) : 0;
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.06}, to: {z: 1.14, y: -20}}} lights={[{x: 260, y: 420, r: 900, k: 0.35, color: '#FFB45A'}]} grade="parchment" dust={10}>
        <ParchmentScene frame={f} seed={9}>
          <text x={540} y={420} textAnchor="middle" fontFamily="YihSerif" fontWeight={700} fontStyle="italic" fontSize={58} fill="#6B4226">по Геродоту</text>
          <path d="M300,460 H780" stroke="#6B4226" strokeWidth={4} opacity={0.6} />
          <g transform={`translate(540,720) rotate(${doubt * -5 + (q > 0 ? Math.sin(q * 0.9) * 1.2 * (1 - clamp(q / 20)) : 0)}) scale(${0.6 + pop * 0.4})`} opacity={clamp(pop * 2)}>
            <text textAnchor="middle" fontFamily="YihSerif" fontWeight={900} fontSize={208} fill="#7A1E16" letterSpacing={-2}>700 000</text>
            <text y={84} textAnchor="middle" fontFamily="YihSerif" fontWeight={800} fontSize={66} fill="#4A2C18" letterSpacing={10}>ВОИНОВ</text>
          </g>
          {Array.from({length: 120}).map((_, i) => {
            const c = i % 15, r = Math.floor(i / 15);
            const on = clamp((f - (at(42) - at(40)) - 2) / 14 * 120 - i);
            return <g key={i} transform={`translate(${190 + c * 50},${930 + r * 52})`} opacity={on * (doubt > 0 && rnd(i * 3.7) < 0.55 ? 1 - doubt * 0.82 : 1)}><path d="M-9,14 L-10,-8 Q0,-15 10,-8 L9,14 Z" fill="#5A1E16" /><circle cy={-17} r={7.5} fill="#5A1E16" /><path d="M13,14 L13,-36 l-4,0 l4,-12 l4,12 l-4,0" stroke="#5A1E16" strokeWidth={2.6} fill="#5A1E16" /></g>;
          })}
          {doubt > 0 && (
            <g transform={`translate(880,470) rotate(${12}) scale(${doubt * 0.9})`}>
              <circle r={96} fill="#C9973A" stroke="#4A2C18" strokeWidth={8} />
              <text y={56} textAnchor="middle" fontFamily="YihSerif" fontWeight={900} fontSize={160} fill="#4A2C18">?</text>
            </g>
          )}
        </ParchmentScene>
      </Stage>
    );
  }},
  // 8. Воевать не с кем
  {from: at(47), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.2, x: -70, y: 40}, to: {z: 1.06, x: 40, y: 20}}} lights={[{x: 300, y: 900, r: 1100, k: 0.3, color: '#FFD08A'}]} grade="dusk" bg="#3A4466">
      <SteppeScene frame={f} time="dawn" sun={[260, 880]} wind={1.6} lx={-1}>
        <Puppet id="sol" frame={f} look={SOL} emotion="puzzled" x={600} y={1760} scale={1.22} lx={-1} dim={0.08} pose={{L: [14, 16], R: [58, 124], handR: 'open', turn: Math.sin(f * 0.16) * 0.9, lookX: Math.sin(f * 0.16), head: -2}} held={{L: <g transform="translate(0,20) rotate(6)"><rect x={-5} y={-560} width={10} height={680} fill="#6B4226" /><path d="M-16,-560 L0,-630 L16,-560 Z" fill="#B8B4A8" /></g>}} />
      </SteppeScene>
    </Stage>
  )},
  // 9. Скифы отступают
  {from: at(52), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.2, x: -120, y: 20}, to: {z: 1.3, x: 120, y: 20}}} lights={[{x: 760, y: 1060, r: 900, k: 0.42, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
      <SteppeScene frame={f} time="dusk" wind={1.4}
        midLayer={<g>
          {[0, 1, 2, 3, 4].map((i) => <g key={i}><ellipse cx={200 + i * 130 + f * 9 - 60} cy={1262} rx={70} ry={20} fill="#E8964A" opacity={0.3} style={{filter: 'blur(10px)'}} /><Rider x={200 + i * 130 + f * 9} y={1200 + (i % 2) * 14} s={0.7 + (i % 2) * 0.1} frame={f + i * 3} flip col="#22100a" /></g>)}
        </g>}>
        {[0, 1].map((i) => <g key={i}><ellipse cx={120 + i * 420 + f * 16 - 120} cy={1700} rx={150} ry={36} fill="#E8964A" opacity={0.25} style={{filter: 'blur(16px)'}} /><Rider x={120 + i * 420 + f * 16} y={1560 + i * 40} s={1.9} frame={f + i * 4} flip col="#140805" /></g>)}
      </SteppeScene>
    </Stage>
  )},
  // 10. Засыпают колодцы
  {from: at(54), r: (f, d) => {
    const fill = easeOut(prog(f, 4, d - 2));
    const dig = Math.sin(f * 0.5);
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.16, y: 250, x: 20}, to: {z: 1.3, y: 300, x: -10}}} lights={[{x: 760, y: 1000, r: 900, k: 0.4, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
        <SteppeScene frame={f} time="dusk" horizon={980} fg={false} lx={1}>
          <Puppet id="dig" frame={f} look={SCY2} emotion="sly" x={800} y={1780} scale={0.98} lx={1} dim={0.12} rim="#FFB45A" rimK={0.9} alive={1.5} pose={{turn: -0.8, lookX: -0.8, lookY: 0.5, lean: -6 + dig * 4, head: 4, L: [36 + dig * 16, 62], R: [20 + dig * 10, 96], handL: 'fist', handR: 'fist'}}
            held={{L: <g transform={`translate(0,16) rotate(${62 + dig * 10})`}><rect x={-7} y={-250} width={14} height={330} rx={6} fill="#6B4226" /><path d="M-56,-250 Q0,-372 56,-250 Q0,-226 -56,-250 Z" fill="#8A8E92" /><path d="M-40,-262 Q0,-340 40,-262" stroke="#C9CDD2" strokeWidth={5} fill="none" opacity={0.6} /></g>}} />
          <Well x={400} y={1340} s={1.2} fill={fill} />
          {Array.from({length: 16}).map((_, i) => {
            const life = ((f * 1.5 + i * 7) % 26) / 26;
            const px = 640 - life * 250 + (rnd(i) - 0.5) * 50;
            const py = 1180 + life * life * 150 - Math.sin(life * 3.1) * 190;
            const r = 14 + rnd(i * 3) * 16;
            return (
              <g key={i} transform={`translate(${px},${py}) rotate(${life * 300 + i * 40})`}>
                <path d={`M${-r},${-r * 0.3} L${-r * 0.3},${-r} L${r * 0.8},${-r * 0.6} L${r},${r * 0.4} L${r * 0.1},${r} L${-r * 0.8},${r * 0.6} Z`} fill={i % 2 ? '#4A3220' : '#5E4028'} />
                <path d={`M${-r * 0.3},${-r} L${r * 0.8},${-r * 0.6} L${r * 0.2},${-r * 0.1} Z`} fill="#8A6A44" opacity={0.7} />
              </g>
            );
          })}
        </SteppeScene>
      </Stage>
    );
  }},
  // 11. Уничтожают траву
  {from: at(56), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.1, x: -70}, to: {z: 1.22, x: 70}}} lights={[{x: 540, y: 1380, r: 1000, k: 0.6, color: '#FF7A1E'}]} grade="dusk" bg="#2A1A1A" shake={2}>
      <SteppeScene frame={f} time="dusk" wind={2}
        midLayer={<g>{[0, 1, 2, 3, 4, 5].map((i) => <Smoke key={i} x={i * 200} y={1280} f={f} seed={i} s={1.2} n={5} />)}{Array.from({length: 13}).map((_, i) => <Flame key={i} x={i * 90} y={1300 + (i % 2) * 14} s={1.6 + (i % 3) * 0.4} frame={f + i * 5} seed={i} />)}</g>}>
        <path d={`M-200,1500 H${W + 200} V${H + 200} H-200 Z`} fill="#160a06" opacity={0.75} />
        {Array.from({length: 9}).map((_, i) => <Flame key={i} x={60 + i * 125} y={1560 + (i % 2) * 40} s={3 + (i % 3) * 0.9} frame={f + i * 7} seed={i + 20} />)}
        <Smoke x={300} y={1500} f={f} seed={3} s={2} />
        <Smoke x={760} y={1520} f={f} seed={7} s={2.2} />
      </SteppeScene>
    </Stage>
  )},
  // 12. Городов у них нет — кибитки уходят
  {from: at(58), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.15, x: 60}, to: {z: 1.05, x: -60}}} lights={[{x: 300, y: 900, r: 1000, k: 0.3, color: '#FFD08A'}]} grade="day" bg="#6E97A8">
      <SteppeScene frame={f} time="dawn" sun={[260, 900]} wind={1.2}
        midLayer={<g>{[0, 1, 2].map((i) => <Wagon key={i} x={260 + i * 300 + f * 2.2} y={1250} s={0.62} f={f} col="#3A2A1E" />)}<Rider x={130 + f * 2.2} y={1236} s={0.6} frame={f} flip col="#3A2A1E" gallop={false} /></g>}>
        <Wagon x={360 + f * 4} y={1640} s={1.9} f={f} col="#22140c" />
        <Rider x={900 + f * 4} y={1600} s={1.7} frame={f} flip col="#22140c" gallop={false} />
      </SteppeScene>
    </Stage>
  )},
  // 13. «И вот — подарок»
  {from: at(64), r: (f, d) => (
    <Stage frame={f} dur={d} cam={tentCam(focus(540, 1380, 1.5, 860), focus(540, 1370, 1.75, 860))} lights={TENT_LIGHTS(-1)} grade="tent">
      <TentScene frame={f} fg={false} seed={2}>
        <g transform="translate(540,1470)">
          <Tray w={330} />
          <Arrow x={110} y={-30} rot={-14} len={300} s={0.9} />
          <Arrow x={120} y={-8} rot={-6} len={300} s={0.9} />
          <Arrow x={126} y={16} rot={2} len={300} s={0.9} />
          <Bird x={150} y={-150} s={0.72} frame={f} />
          <Mouse x={-10} y={-74} s={0.66} frame={f} />
          <Frog x={-170} y={-112} s={0.92} frame={f} />
        </g>
      </TentScene>
    </Stage>
  )},
  // 14. «Ты решаешь: это сдача»
  {from: at(67), r: (f, d) => {
    const up = easeOutBack(prog(f, at(69) - at(67) - 2, at(69) - at(67) + 6));
    return (
      <Stage frame={f} dur={d} cam={tentCam(focus(560, 880, 1.6, 790), focus(560, 860, 1.8, 790))} lights={TENT_LIGHTS(-1)} grade="tent">
        <TentScene frame={f} throne>
          <Puppet id="dar" frame={f} look={DAR} emotion={up > 0.5 ? 'laugh' : 'smug'} x={560} y={1640} scale={1.08} lx={-1} pose={{L: [12, 30], R: [24 + up * 30, 60 + up * 92], handR: 'point', head: -4 * up, turn: 0.1}} />
        </TentScene>
      </Stage>
    );
  }},
  // 15. Схема: как царь читает дары
  {from: at(71), r: (f, d) => {
    const rows: [number, string, React.ReactNode, string][] = [
      [71, 'ЗЕМЛЯ', <Mouse s={1.05} frame={f} x={10} />, '#7A5A2E'],
      [75, 'ВОДА', <Frog s={0.72} frame={f} />, '#2F7F86'],
      [78, 'СИЛА', <g><Arrow rot={-20} len={230} s={0.8} y={-24} /><Arrow rot={-8} len={230} s={0.8} /><Arrow rot={4} len={230} s={0.8} y={24} /></g>, '#9A3324'],
    ];
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.04, y: -20}, to: {z: 1.12, y: 20}}} lights={[{x: 260, y: 420, r: 900, k: 0.35, color: '#FFB45A'}]} grade="parchment" dust={10}>
        <ParchmentScene frame={f} seed={5}>
          <text x={540} y={310} textAnchor="middle" fontFamily="YihSerif" fontWeight={800} fontStyle="italic" fontSize={56} fill="#6B4226">как читает царь</text>
          {rows.map(([w, label, icon, col], i) => <rect key={'slot' + i} x={110} y={500 + i * 285 - 120} width={860} height={245} rx={26} fill="#C8AE78" opacity={0.3} stroke="#6B4226" strokeWidth={4} strokeDasharray="18 14" />)}
          {rows.map(([w, label, icon, col], i) => {
            const st = at(w) - at(71);
            const k = easeOutBack(prog(f, st, st + 8));
            if (f < st) return null;
            const y = 500 + i * 285;
            return (
              <g key={i} transform={`translate(${lerp(-500, 0, k)},0)`}>
                <g filter="url(#cutSoft)"><rect x={110} y={y - 120} width={860} height={245} rx={26} fill="#F1E2C4" /><rect x={110} y={y - 120} width={860} height={245} rx={26} fill="none" stroke={col} strokeWidth={8} /></g>
                <g transform={`translate(280,${y + 10})`}>{icon}</g>
                <path d={`M440,${y} H520 M500,${y - 20} L526,${y} L500,${y + 20}`} stroke="#4A2C18" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <text x={760} y={y + 32} textAnchor="middle" fontFamily="YihSerif" fontWeight={900} fontSize={88} fill={col} letterSpacing={3}>{label}</text>
              </g>
            );
          })}
        </ParchmentScene>
      </Stage>
    );
  }},
  // 16. Триумф: «Скифы отдают тебе землю и воду»
  {from: at(82), r: (f, d) => (
    <Stage frame={f} dur={d} cam={tentCam(focus(540, 1010, 1.1, 800), focus(540, 980, 1.22, 800))} lights={[...TENT_LIGHTS(-1), {x: 540, y: 800, r: 800, k: 0.2, color: '#FFE2A0', seed: 8}]} grade="tent">
      <TentScene frame={f} throne>
        <Puppet id="n1" frame={f} look={{...SOL, hatColor: '#C8A56E'}} emotion="laugh" x={236} y={1850} scale={0.84} lx={-1} dim={0.26} seed={3} pose={{L: [12, 16], R: [14, 20]}} />
        <Puppet id="n2" frame={f} look={GOB} emotion="stern" x={848} y={1860} scale={0.84} lx={-1} dim={0.28} seed={6} pose={{turn: -0.6, lookX: -0.8}} />
        <Puppet id="dar" frame={f} look={DAR} emotion="laugh" x={550} y={1660 - Math.abs(Math.sin(f * 0.38)) * 10} scale={1.1} lx={-1} pose={{L: [78 + Math.sin(f * 0.38) * 7, -92], R: [78 - Math.sin(f * 0.38) * 7, -92], handL: 'fist', handR: 'fist', head: Math.sin(f * 0.38) * 3}} />
      </TentScene>
    </Stage>
  )},
  // 17. «Но есть проблема»
  {from: at(88), r: (f, d) => {
    const k = prog(f, 0, 12);
    return (
      <Stage frame={f} dur={d} cam={tentCam(focus(560, 800, 1.9, 760), focus(560, 790, 2.3, 760))} lights={[{x: 190, y: 900, r: 950, k: 0.5 - k * 0.22, color: '#FFAA4A'}]} grade="tent" blurIn={false}>
        <TentScene frame={f} throne fg={false}>
          <Puppet id="dar" frame={f} look={DAR} emotion={f < 7 ? 'laugh' : f < 13 ? 'neutral' : 'puzzled'} x={560} y={1640} scale={1.08} lx={-1} pose={{turn: keys(f, [[8, 0], [20, 0.6]]), lookX: keys(f, [[8, 0], [20, 0.9]]), head: 3}} />
        </TentScene>
        <AbsoluteFill style={{background: '#101a3a', opacity: k * 0.3, mixBlendMode: 'multiply'}} />
      </Stage>
    );
  }},
  // 18. Гобрий
  {from: at(91), r: (f, d) => {
    const inn = easeOut(prog(f, 0, 12));
    return (
      <Stage frame={f} dur={d} cam={tentCam(focus(560, 900, 1.5, 790), focus(540, 880, 1.72, 790))} lights={TENT_LIGHTS(1)} grade="tent">
        <TentScene frame={f} lx={1} seed={6}>
          <Puppet id="gob" frame={f} look={GOB} emotion="stern" x={lerp(300, 540, inn)} y={1650} scale={1.08} lx={1} pose={{L: [14, 18], R: [26, keys(f, [[10, 40], [24, 112]])], handR: 'fist', head: -3, turn: 0.2}} held={{R: <Arrow x={0} y={14} rot={-96} len={330} s={0.9} />}} />
        </TentScene>
      </Stage>
    );
  }},
  // 19. «не улетите, как птицы»
  {from: at(96), r: (f, d) => {
    const st = at(99) - at(96);
    const k = easeInOut(prog(f, st - 6, d + 6));
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.1, y: 80}, to: {z: 1.1, y: -120}}} lights={[{x: 760, y: 1060, r: 900, k: 0.42, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
        <SteppeScene frame={f} time="dusk" midLayer={<ArmyRow x={-100} y={1260} n={22} gap={58} s={0.8} frame={f} col="#2A120C" />}>
          <ArmyRow x={-120} y={1660} n={9} gap={150} s={1.9} frame={f} col="#160905" seed={8} spears={false} />
          <g transform={`translate(${lerp(300, 720, k)},${lerp(1250, 420, k)}) rotate(${-18})`}><Bird s={1.5} frame={f} fly flip /></g>
        </SteppeScene>
      </Stage>
    );
  }},
  // 20. «не зароетесь в землю, как мыши» — разрез норы
  {from: at(103), r: (f, d) => {
    const k = easeInOut(prog(f, 2, d - 4));
    const mx = lerp(250, 640, k), my = lerp(700, 1150, easeInOut(k));
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.08, y: -140}, to: {z: 1.2, y: 60}}} lights={[{x: 640, y: 1150, r: 620, k: 0.35, color: '#FFB45A'}]} grade="candle" dust={0} bg="#2A160C">
        <Layer depth={0.3} blur={3}>
          <rect x={-300} y={-300} width={W + 600} height={900} fill="#E07A34" />
          <rect x={-300} y={-300} width={W + 600} height={500} fill="#8A3E3A" opacity={0.6} />
        </Layer>
        <Layer depth={1}>
          <PropDefs lx={-1} />
          <path d={`M-300,620 C100,590 500,640 ${W + 300},600 V${H + 300} H-300 Z`} fill="#4A2C18" />
          <path d={`M-300,620 C100,590 500,640 ${W + 300},600 V690 C500,720 100,680 -300,700 Z`} fill="#55633A" />
          {Array.from({length: 30}).map((_, i) => <ellipse key={i} cx={rnd(i * 3) * (W + 300) - 150} cy={760 + rnd(i * 7) * 1000} rx={20 + rnd(i) * 40} ry={10 + rnd(i * 2) * 16} fill="#3A2012" opacity={0.6} />)}
          {Array.from({length: 22}).map((_, i) => <path key={i} d={`M${rnd(i * 5) * W},690 q${(rnd(i) - 0.5) * 60},${60 + rnd(i * 2) * 100} ${(rnd(i * 4) - 0.5) * 90},${120 + rnd(i * 3) * 160}`} stroke="#8A6A44" strokeWidth={3} fill="none" opacity={0.5} />)}
          {/* ход норы */}
          <path d="M220,640 C240,820 360,900 480,980 C580,1040 640,1090 640,1160" stroke="#1E0E08" strokeWidth={170} fill="none" strokeLinecap="round" />
          <ellipse cx={660} cy={1180} rx={290} ry={180} fill="#1E0E08" />
          <ellipse cx={660} cy={1300} rx={170} ry={30} fill="#C8A56E" opacity={0.35} />
          {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${540 + i * 18},1310 l${10 + rnd(i) * 20},${-14 - rnd(i * 2) * 14}`} stroke="#C8A56E" strokeWidth={4} opacity={0.6} />)}
          <g transform={`translate(${mx},${my}) rotate(${lerp(48, 0, k)})`}><Mouse s={1.35} frame={f * 2} flip /></g>
          {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${rnd(i * 2.3) * W},${640} q${Math.sin(f * 0.08 + i) * 8},-30 ${Math.sin(f * 0.08 + i) * 14},-56`} stroke="#7C9A38" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        </Layer>
      </Stage>
    );
  }},
  // 21. «не ускачете в болото, как лягушки»
  {from: at(109), r: (f, d) => {
    const st = at(112) - at(109) + 4;
    const k = prog(f, st, st + 14);
    const fx = lerp(250, 640, k), fy = 1180 - Math.sin(k * Math.PI) * 420 + k * 120;
    const splash = f - (st + 14);
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.12, x: -40}, to: {z: 1.2, x: 50}}} lights={[{x: 780, y: 760, r: 900, k: 0.4, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
        <SteppeScene frame={f} time="dusk" horizon={900} fg={false} sun={[780, 800]}>
          <path d={`M-300,1260 C100,1220 600,1250 ${W + 300},1230 V${H + 300} H-300 Z`} fill="#27413E" />
          <path d={`M-300,1260 C100,1220 600,1250 ${W + 300},1230 V1330 H-300 Z`} fill="#E8964A" opacity={0.35} />
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${rnd(i) * W},${1330 + i * 60} q40,-10 80,0 t80,0`} stroke="#F6B85A" strokeWidth={4} fill="none" opacity={0.3} transform={`translate(${Math.sin(f * 0.06 + i) * 14},0)`} />)}
          {Array.from({length: 7}).map((_, i) => <Reed key={i} x={700 + i * 60 + (i % 2) * 20} y={1330 + (i % 3) * 30} h={300 + rnd(i) * 200} f={f} i={i} />)}
          <path d="M-100,1300 C0,1180 300,1170 420,1300 Z" fill="#4E5A2A" />
          {splash < 0 ? <g transform={`translate(${fx},${fy}) rotate(${lerp(-24, 30, k)})`}><Frog s={1.15} frame={f} croak={0} /></g> : (
            <g>
              {[0, 1, 2].map((i) => <ellipse key={i} cx={640} cy={1300} rx={60 + (splash + i * 5) * 12} ry={12 + (splash + i * 5) * 2.4} fill="none" stroke="#FFE2B0" strokeWidth={5} opacity={clamp(1 - (splash + i * 5) / 24)} />)}
              {Array.from({length: 9}).map((_, i) => <circle key={i} cx={640 + (rnd(i) - 0.5) * 30 * splash} cy={1290 - Math.sin(clamp(splash / 14) * Math.PI) * (120 + rnd(i * 3) * 160)} r={9} fill="#FFE2B0" opacity={clamp(1 - splash / 16)} />)}
            </g>
          )}
        </SteppeScene>
      </Stage>
    );
  }},
  // 22. «домой не вернётесь»
  {from: at(116), r: (f, d) => (
    <Stage frame={f} dur={d} cam={tentCam(focus(500, 900, 1.26, 800), focus(500, 890, 1.38, 800))} lights={[{x: 890, y: 900, r: 950, k: 0.4, color: '#FFAA4A'}]} grade="tent">
      <TentScene frame={f} lx={1} seed={6}>
        <Puppet id="dar" frame={f} look={DAR} emotion="fear" x={300} y={1650} scale={1.0} lx={1} sweat pose={{turn: 0.7, lookX: 0.9, L: [10, 10], R: [20, 60]}} />
        <Puppet id="gob" frame={f} look={GOB} emotion="stern" x={700} y={1660} scale={1.0} lx={1} seed={9} pose={{turn: -0.7, lookX: -0.9, L: [40, 120], R: [10, 10], handL: 'point', head: 3}} />
      </TentScene>
    </Stage>
  )},
  // 23. «Вас поразят эти стрелы»
  {from: at(119), r: (f, d) => {
    const hits = [4, 9, 14, 20, 26];
    const last = hits.filter((h) => f >= h).pop();
    const jolt = last !== undefined ? Math.max(0, 1 - (f - last) / 5) : 0;
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.2, y: -60}, to: {z: 1.32, y: -60}}} lights={[{x: 200, y: 600, r: 900, k: 0.45, color: '#FFAA4A'}]} grade="candle" bg="#1A0806" shake={jolt * 10}>
        <Layer depth={0.3} blur={8}>
          <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#3A120C" />
          <ArmyRow x={-100} y={1500} n={10} gap={130} s={2.4} frame={f} col="#1a0806" />
        </Layer>
        <Layer depth={1}>
          <PropDefs lx={-1} />
          <g transform={`translate(${540 + jolt * 8},${900}) rotate(${jolt * 2})`}>
            <Shield s={2.1} />
            {hits.map((h, i) => {
              if (f < h) return null;
              const k = easeOut(prog(f, h, h + 3));
              const px = [-120, 90, -30, 130, -150][i], py = [-200, -90, 60, 220, 260][i];
              return <g key={i} transform={`translate(${lerp(px - 700, px - 150, k)},${lerp(py - 420, py - 90, k)}) rotate(31)`}><Arrow len={340} s={1.05} rot={Math.sin((f - h) * 2) * 2 * Math.max(0, 1 - (f - h) / 8)} /></g>;
            })}
          </g>
        </Layer>
      </Stage>
    );
  }},
  // 24. Скифы строятся к бою
  {from: at(123), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.2, x: 120}, to: {z: 1.08, x: -40}}} lights={[{x: 300, y: 1000, r: 900, k: 0.4, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
      <SteppeScene frame={f} time="dawn" sun={[280, 960]} lx={-1} midLayer={<ArmyRow x={-100} y={1250} n={22} gap={58} s={0.8} caps="point" frame={f} col="#3A2418" />}>
        <Puppet id="s3" frame={f} look={{...SCY2, main: '#6E3A26', hatColor: '#55633A'}} emotion="stern" x={880} y={1700} scale={0.92} lx={-1} seed={11} dim={0.12} pose={{L: [24, 100], R: [10, 10], handL: 'fist'}} held={{L: <Bow x={0} y={10} s={1.05} rot={10} flip />}} />
        <Puppet id="s1" frame={f} look={SCY} emotion="stern" x={300} y={1730} scale={1.05} lx={-1} pose={{L: [10, 10], R: [26, 104], handR: 'fist'}} held={{R: <Bow x={0} y={10} s={1.1} rot={-10} />}} />
        <Puppet id="s2" frame={f} look={SCY2} emotion="angry" x={610} y={1760} scale={1.0} lx={-1} seed={5} pose={{L: [10, 10], R: [128, 10], handR: 'fist'}} held={{R: <Arrow x={0} y={30} rot={90} len={300} s={0.85} />}} />
      </SteppeScene>
    </Stage>
  )},
  // 25. Заяц между войсками
  {from: at(128), r: (f, d) => {
    const st = at(130) - at(128) - 4;
    const hx = lerp(-260, W + 200, prog(f, st, d + 4));
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.3, x: -160, y: 150}, to: {z: 1.3, x: 160, y: 150}}} lights={[{x: 300, y: 1000, r: 900, k: 0.4, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A">
        <SteppeScene frame={f} time="dawn" sun={[280, 960]} lx={-1}
          midLayer={<g><ArmyRow x={-200} y={1250} n={8} gap={56} s={0.95} frame={f} col="#3A2418" /><ArmyRow x={700} y={1250} n={9} gap={56} s={0.95} caps="point" frame={f} col="#3A2418" seed={4} spears={false} /></g>}>
          {f >= st && [0, 1, 2].map((i) => <ellipse key={i} cx={hx - 120 - i * 90} cy={1370} rx={40 + i * 16} ry={14 + i * 4} fill="#C8A56E" opacity={0.3 - i * 0.08} style={{filter: 'blur(8px)'}} />)}
          {f >= st && <Hare x={hx} y={1280} s={1.7} frame={f} flip />}
        </SteppeScene>
      </Stage>
    );
  }},
  // 26. Скифы бросаются ловить зайца
  {from: at(132), r: (f, d) => {
    const go = easeInOut(prog(f, 8, 44)); // скифы срываются с места
    const run = go * 430;
    const hop = (i: number) => Math.abs(Math.sin(f * 0.8 + i * 1.3)) * (16 + go * 34);
    const hx = 640 + Math.pow(prog(f, 4, 34), 1.6) * 700; // заяц уходит за правый край
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.06, x: -70}, to: {z: 1.14, x: 70}}} lights={[{x: 300, y: 1000, r: 900, k: 0.4, color: '#FFB45A'}]} grade="dusk" bg="#2A1A1A" shake={2 + go * 4}>
        <SteppeScene frame={f} time="dawn" sun={[280, 960]} lx={-1} wind={1.6}
          midLayer={<g transform={`translate(${go * 260},0)`}><ArmyRow x={-520} y={1250} n={14} gap={64} s={0.82} caps="point" frame={f * 4} col="#3A2418" spears={false} /></g>}>
          {[0, 1, 2].map((i) => <ellipse key={i} cx={hx - 120 - i * 90} cy={1326} rx={44 + i * 16} ry={13 + i * 4} fill="#C8A56E" opacity={0.32 - i * 0.08} style={{filter: 'blur(8px)'}} />)}
          <Hare x={hx} y={1236} s={1.4} frame={f} flip />
          <Puppet id="s3" frame={f} look={{...SCY2, main: '#6E3A26', hatColor: '#55633A'}} emotion="laugh" x={-360 + run} y={1700 - hop(2)} scale={0.9} lx={-1} seed={11} dim={0.1} alive={2} pose={{L: [150, 10], R: [30, 30], lean: 4 + go * 8, handL: 'fist', handR: 'open', turn: 0.8}} />
          <Puppet id="s1" frame={f} look={SCY} emotion="laugh" x={-90 + run} y={1740 - hop(0)} scale={1.04} lx={-1} alive={2} pose={{L: [30, 40], R: [46 + Math.sin(f * 0.75) * 10, 26], lean: 4 + go * 9, handR: 'point', handL: 'fist', turn: 0.9}} />
          <Puppet id="s2" frame={f} look={SCY2} emotion="laugh" x={190 + run} y={1770 - hop(1)} scale={1.0} lx={-1} seed={5} alive={2} pose={{L: [24, 40], R: [150, 8], lean: 4 + go * 10, handL: 'fist', handR: 'open', turn: 0.9}} />
        </SteppeScene>
      </Stage>
    );
  }},
  // 27. «Ты понимаешь: вас презирают»
  {from: at(139), r: (f, d) => (
    <Stage frame={f} dur={d} cam={tentCam(focus(560, 800, 2.0, 760), focus(560, 790, 2.4, 760))} lights={[{x: 190, y: 900, r: 950, k: 0.36, color: '#FFAA4A'}]} grade="tent">
      <TentScene frame={f} throne fg={false}>
        <Puppet id="dar" frame={f} look={DAR} emotion={f < at(141) - at(139) ? 'surprised' : 'sad'} x={560} y={1640} scale={1.08} lx={-1} sweat pose={{lookY: f < at(141) - at(139) ? 0 : 0.8, head: f < at(141) - at(139) ? 0 : 5}} />
      </TentScene>
      <AbsoluteFill style={{background: '#101a3a', opacity: 0.22, mixBlendMode: 'multiply'}} />
    </Stage>
  )},
  // 28. «Гобрий прав»
  {from: at(143), r: (f, d) => (
    <Stage frame={f} dur={d} cam={tentCam(focus(540, 810, 2.0, 760), focus(540, 800, 2.25, 760))} lights={TENT_LIGHTS(1)} grade="tent">
      <TentScene frame={f} lx={1} seed={6} fg={false}>
        <Puppet id="gob" frame={f} look={GOB} emotion="stern" x={540} y={1650} scale={1.08} lx={1} seed={9} pose={{head: keys(f, [[4, 0], [10, 9], [16, 0], [22, 7], [28, 0]]), lookY: 0.2}} />
      </TentScene>
    </Stage>
  )},
  // 29. «Он же подсказывает выход»
  {from: at(145), r: (f, d) => {
    const k = easeInOut(prog(f, 2, 16));
    return (
      <Stage frame={f} dur={d} cam={tentCam(focus(520, 890, 1.3, 800), focus(530, 880, 1.44, 800))} lights={[{x: 890, y: 900, r: 900, k: 0.34, color: '#FFAA4A'}]} grade="tent">
        <TentScene frame={f} lx={1} seed={6}>
          <Puppet id="dar" frame={f} look={DAR} emotion="puzzled" x={340} y={1650} scale={1.06} lx={1} pose={{turn: 0.5, lookX: 0.8, head: 4}} />
          <Puppet id="gob" frame={f} look={GOB} emotion="sly" x={lerp(820, 690, k)} y={1660} scale={1.06} lx={1} seed={9} pose={{turn: -0.8, lookX: -0.9, lean: -9 * k, L: [30 + k * 30, 110 + k * 30], handL: 'open', head: -6 * k}} />
        </TentScene>
        <AbsoluteFill style={{background: '#101a3a', opacity: 0.25, mixBlendMode: 'multiply'}} />
      </Stage>
    );
  }},
  // 30. Ночью разжигают костры
  {from: at(149), r: (f, d) => {
    const lit = prog(f, at(150) - at(149), at(153) - at(149) + 6);
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.42, x: -90, y: 250}, to: {z: 1.22, x: 50, y: 190}}} lights={[{x: 540, y: 1280, r: 900, k: 0.62 * clamp(lit * 3), color: '#FF8A2E'}]} grade="night" bg="#05070F">
        <CampScene frame={f} fires={7} firesLit={lit} fg={false}>
          <Tent x={150} y={1420} s={1.5} col="#2E2640" trim="#8a6a3a" lit={clamp(lit * 2) * 0.7} />
          <Tent x={930} y={1400} s={1.3} col="#282038" trim="#8a6a3a" lit={clamp(lit * 2 - 0.6) * 0.7} />
          <Campfire x={250} y={1620} s={1.3} frame={f + 9} seed={1} lit={easeOutBack(clamp((lit - 0.35) * 4))} />
          <Campfire x={850} y={1650} s={1.5} frame={f + 18} seed={2} lit={easeOutBack(clamp((lit - 0.6) * 4))} />
          <ArmyRow x={640} y={1400} n={3} gap={74} s={1.0} frame={f} col="#0c0c18" />
          <Campfire x={540} y={1400} s={1.9} frame={f} seed={0} lit={easeOutBack(clamp(lit * 4))} />
        </CampScene>
      </Stage>
    );
  }},
  // 31. В лагере оставляют больных
  {from: at(154), r: (f, d) => {
    const cough = Math.max(0, Math.sin((f - 14) * 0.7)) * (f > 14 && f < 32 ? 1 : 0);
    return (
      <Stage frame={f} dur={d} cam={{from: {z: 1.2, y: 230, x: 30}, to: {z: 1.34, y: 270, x: -10}}} lights={[{x: 540, y: 1560, r: 800, k: 0.62, color: '#FF8A2E'}]} grade="night" bg="#05070F">
        <CampScene frame={f}>
          <Puppet id="k1" frame={f} look={{...SOL, headgear: 'none', cloak: '#3A2A22', bandage: true}} emotion="sad" x={270} y={1900} scale={1.05} lx={1} rim="#FF9A3C" rimK={0.6} rimW={5} formK={0.62} pose={{turn: 0.6, lookX: 0.6, lookY: 0.6, head: 8, L: [10, 20], R: [20, 110]}} />
          <Puppet id="k2" frame={f} look={{...SOL, main: '#3D4A66', hatColor: '#8A7A5A', beard: 'full'}} emotion={cough > 0.3 ? 'fear' : 'sad'} x={700} y={1930 + cough * 10} scale={1.0} lx={-1} seed={7} rim="#FF9A3C" rimK={0.6} rimW={5} formK={0.62} pose={{turn: -0.6, lookX: -0.5, lookY: 0.7, head: 9 + cough * 8, lean: cough * 5, L: [30 + cough * 14, 130 + cough * 16], R: [12, 20]}} />
          <path d={`M-200,1640 C100,1560 400,1600 ${W + 200},1580 V${H + 200} H-200 Z`} fill="#0b0c18" />
          <path d="M120,1660 C210,1560 390,1560 450,1660 Z M540,1680 C620,1580 800,1580 860,1680 Z" fill="#4A2A20" />
          <Campfire x={490} y={1640} s={1.6} frame={f} />
        </CampScene>
      </Stage>
    );
  }},
  // 31б. «им сказано, что царь идёт в атаку» — крупно: надежда на лице
  {from: at(158), r: (f, d) => {
    const hope = easeInOut(prog(f, at(161) - at(158) - 4, at(161) - at(158) + 8));
    return (
      <Stage frame={f} dur={d} cam={{from: focus(540, 1040, 1.9, 780), to: focus(540, 1030, 2.15, 780)}} lights={[{x: 880, y: 1500, r: 900, k: 0.6, color: '#FF8A2E'}]} grade="night" bg="#05070F">
        <CampScene frame={f} fg={false}>
          <Puppet id="k1" frame={f} look={{...SOL, headgear: 'none', cloak: '#3A2A22', bandage: true}} emotion={hope > 0.5 ? 'neutral' : 'sad'} x={540} y={1880} scale={1.05} lx={1} rim="#FF9A3C" rimK={0.6} rimW={5} formK={0.62} pose={{turn: 0.5 * (1 - hope), lookX: 0.5 - hope * 0.3, lookY: 0.6 - hope * 1.2, head: 8 - hope * 14}} />
        </CampScene>
      </Stage>
    );
  }},
  // 32. «И привязанных ослов»
  {from: at(165), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.12, x: 80}, to: {z: 1.22, x: -30}}} lights={[{x: 930, y: 1640, r: 800, k: 0.55, color: '#FF8A2E'}]} grade="night" bg="#05070F">
      <CampScene frame={f} lx={1}>
        <rect x={150} y={1120} width={22} height={560} fill="#2A1A10" />
        <path d="M130,1180 H192" stroke="#C9973A" strokeWidth={8} />
        <path d="M100,1130 H470" stroke="#2A1A10" strokeWidth={16} strokeLinecap="round" /><rect x={420} y={1130} width={20} height={440} fill="#2A1A10" /><rect x={130} y={1130} width={20} height={440} fill="#2A1A10" />
        <Donkey x={930} y={1180} s={0.95} frame={f + 30} col="#857260" form />
        <Donkey x={690} y={1270} s={1.25} frame={f} tether form />
        <Campfire x={950} y={1740} s={1.6} frame={f} />
      </CampScene>
    </Stage>
  )},
  // 33. «Ты уходишь в темноте к мосту через Дунай»
  {from: at(168), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.16, x: 130, y: 120}, to: {z: 1.16, x: -130, y: 120}}} lights={[{x: 1000, y: 1180, r: 520, k: 0.34, color: '#FF8A2E'}, {x: 200, y: 420, r: 800, k: 0.26, color: '#8FA3D9', seed: 4}]} grade="night" bg="#05070F">
      <SteppeScene frame={f} time="night" sun={[200, 420]} wind={0.6} lx={-1} fg={false}
        farLayer={<g>{[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={780 + i * 70} cy={1126 + (i % 2) * 14} r={22} fill="#FF9A2E" opacity={0.35} style={{filter: 'blur(8px)'}} /><circle cx={780 + i * 70} cy={1126 + (i % 2) * 14} r={7} fill="#FFE2A0" /></g>)}</g>}
        midLayer={<g>
          {/* река и наплавной мост из лодок слева */}
          <path d="M-320,1200 C-120,1176 120,1192 520,1172 L560,1262 C200,1290 -120,1270 -320,1300 Z" fill="#3E52A0" />
          <path d="M-320,1200 C-120,1176 120,1192 520,1172" stroke="#B8C6F0" strokeWidth={4} fill="none" opacity={0.7} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-200 + i * 180},${1232 + (i % 2) * 14} q30,-8 60,0 t60,0`} stroke="#B8C6F0" strokeWidth={4} fill="none" opacity={0.6} transform={`translate(${Math.sin(f * 0.07 + i) * 12},0)`} />)}
          <ellipse cx={120} cy={1226} rx={150} ry={12} fill="#DDE6FF" opacity={0.25} style={{filter: 'blur(6px)'}} />
          <path d="M-160,1180 H500 V1200 H-160 Z" fill="#0a0b18" />
          <path d="M-160,1180 H500" stroke="#B8C6F0" strokeWidth={4} opacity={0.8} />
          {[-120, -40, 40, 120, 200, 280, 360, 440].map((x) => <path key={x} d={`M${x - 36},1200 q36,36 72,0 Z`} fill="#0a0b18" stroke="#8FA3D9" strokeWidth={2} />)}
          {[-140, -20, 100, 220, 340, 460].map((x) => <g key={x}><rect x={x} y={1140} width={7} height={42} fill="#0a0b18" /><path d={`M${x + 3},1146 L${x + 124},1146`} stroke="#0a0b18" strokeWidth={4} /></g>)}
          <g transform={`translate(${-f * 3.4},0)`}><ArmyRow x={300} y={1178} n={10} gap={48} s={0.5} frame={f * 3} col="#0a0b18" /><ArmyRow x={420} y={1320} n={24} gap={56} s={0.86} frame={f * 3} col="#262C5A" /></g>
        </g>}>
        <g transform={`translate(${-f * 6},0)`}><ArmyRow x={520} y={1700} n={12} gap={130} s={1.7} frame={f * 3} col="#0f1226" seed={8} /></g>
        <Puppet id="dar" frame={f} look={{...DAR, cloak: '#1a1420'}} emotion="fear" x={720 - f * 4.2} y={1780 - Math.abs(Math.sin(f * 0.42)) * 12} scale={1.0} lx={-1} dim={0.4} rim="#8FA3D9" rimK={0.8} rimW={6} formK={0.3} alive={1.6} pose={{turn: keys(f, [[20, -0.95], [30, 0.9], [42, 0.9], [52, -0.95]]), lookX: keys(f, [[20, -1], [30, 1], [42, 1], [52, -1]]), lean: -8, L: [28 + Math.sin(f * 0.42) * 16, 44], R: [28 - Math.sin(f * 0.42) * 16, 44]}} />
      </SteppeScene>
    </Stage>
  )},
  // 34. «Ослы ревут»
  {from: at(176), r: (f, d) => {
    const br = clamp(keys(f, [[3, 0], [9, 1], [30, 1], [38, 0.3]], easeOut));
    return (
      <Stage frame={f} dur={d} cam={{from: focus(470, 1080, 1.3, 800), to: focus(420, 1000, 1.55, 800)}} lights={[{x: 980, y: 1640, r: 800, k: 0.6, color: '#FF8A2E'}]} grade="night" bg="#05070F" shake={br * 5}>
        <CampScene frame={f} lx={1}>
          <Donkey x={760} y={1400} s={1.5} frame={f} bray={br} tether form />
          {br > 0.5 && [0, 1, 2].map((i) => <path key={i} d={`M${250 - i * 52},${990 - i * 34} q-34,46 0,100`} stroke="#FFE2A0" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 0.9 + i)} />)}
          <Campfire x={980} y={1760} s={1.6} frame={f} />
        </CampScene>
      </Stage>
    );
  }},
  // 35. «Скифы уверены: персы на месте»
  {from: at(178), r: (f, d) => (
    <Stage frame={f} dur={d} cam={{from: {z: 1.18, x: -40, y: 10}, to: {z: 1.3, x: 20, y: 0}}} lights={[{x: 540, y: 1700, r: 800, k: 0.6, color: '#FF8A2E'}]} grade="night" bg="#05070F">
      <CampScene frame={f} fires={7} lx={1}>
        <Puppet id="s1" frame={f} look={SCY} emotion="sly" x={270} y={1880} scale={1.06} lx={1} rim="#FF9A3C" rimK={0.6} rimW={5} formK={0.6} pose={{turn: 0.5, lookX: 0.9, head: 4, L: [10, 20], R: [40, keys(f, [[6, 60], [16, 148]])], handR: 'open'}} />
        <Puppet id="s2" frame={f} look={SCY2} emotion="smug" x={810} y={1900} scale={1.0} lx={-1} seed={5} rim="#FF9A3C" rimK={0.6} rimW={5} formK={0.6} pose={{turn: -0.4, lookX: 0.6, head: -3, L: [20, 110], R: [10, 20]}} />
        <path d={`M-200,1660 C100,1580 400,1620 ${W + 200},1600 V${H + 200} H-200 Z`} fill="#0b0c18" />
        <Campfire x={540} y={1740} s={1.7} frame={f} />
      </CampScene>
    </Stage>
  )},
  // 36. Финал: осёл
  {from: at(183), r: (f, d) => {
    const dim = prog(f, d - 40, d);
    return (
      <>
        <Stage frame={f} dur={d} cam={{from: focus(520, 1320, 1.0, 900), to: focus(430, 1270, 1.34, 880)}} lights={[{x: 930, y: 1640, r: 800, k: 0.55 * (1 - dim * 0.6), color: '#FF8A2E'}]} grade="night" bg="#05070F">
          <CampScene frame={f} lx={1} firesLit={1 - dim * 0.7}>
            <path d="M90,1240 H330" stroke="#2A1A10" strokeWidth={16} strokeLinecap="round" /><rect x={200} y={1240} width={20} height={440} fill="#2A1A10" />
            <Donkey x={600} y={1420} s={1.02} frame={f + 7} bray={0} tether form ear={f > 44 && f < 58 ? 24 : f > 84 && f < 94 ? 14 : 0} />
            <Campfire x={900} y={1730} s={1.5} frame={f} lit={1 - dim * 0.6} />
          </CampScene>
        </Stage>
        <AbsoluteFill style={{opacity: clamp((f - 40) / 10), pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
            <div style={{padding: '12px 30px', borderRadius: 14, background: 'rgba(8,4,2,0.6)', fontFamily: 'YihSerif', fontStyle: 'italic', fontWeight: 700, fontSize: 42, color: '#FBEFD5'}}>по Геродоту, «История», книга IV</div>
          </div>
        </AbsoluteFill>
      </>
    );
  }},
];

/* --------------------------- ЗВУК --------------------------- */
// [слово-якорь, сдвиг в кадрах, файл, громкость]
const SFX: [number, number, string, number][] = [
  [0, 0, 'sting', 0.5], [7, 2, 'pluck', 0.5], [8, -2, 'whoosh_low', 0.5], [14, -2, 'whoosh', 0.4], [14, 4, 'thud', 0.35], [16, 2, 'thud', 0.35], [17, 2, 'thud', 0.3], [19, 2, 'arrow', 0.4],
  [21, -2, 'whoosh', 0.35], [29, -2, 'pluck', 0.5], [31, -2, 'paper', 0.5], [40, -2, 'paper', 0.45], [42, 2, 'thud', 0.5], [44, 4, 'pluck', 0.4],
  [47, -2, 'whoosh_low', 0.4], [52, 0, 'hooves', 0.6], [54, 0, 'thud', 0.5], [55, 0, 'thud', 0.4], [56, -2, 'whoosh_low', 0.5], [58, 0, 'creak', 0.4],
  [64, -2, 'clink', 0.45], [67, -2, 'whoosh', 0.3], [71, 0, 'paper', 0.4], [75, 0, 'paper', 0.4], [78, 0, 'paper', 0.4], [82, -2, 'clink', 0.3],
  [88, -1, 'sting', 0.7], [91, 0, 'steps', 0.5], [96, -2, 'whoosh', 0.4], [103, -2, 'whoosh_low', 0.4], [109, -2, 'whoosh', 0.35], [113, -2, 'drop', 0.7], [116, -2, 'heartbeat', 0.6],
  [119, 1, 'arrow', 0.6], [119, 6, 'arrow', 0.6], [119, 11, 'arrow', 0.6], [119, 17, 'arrow', 0.6], [119, 23, 'arrow', 0.6],
  [123, -2, 'whoosh_low', 0.4], [128, -2, 'whoosh', 0.35], [132, 0, 'hooves', 0.5], [139, -2, 'sting', 0.5], [143, 0, 'pluck', 0.35], [145, -2, 'whoosh', 0.3],
  [149, -2, 'whoosh_low', 0.4], [154, -2, 'whoosh', 0.25], [165, -2, 'chain', 0.4], [168, -2, 'steps', 0.5], [168, 30, 'steps', 0.4], [176, 2, 'donkey', 0.85], [178, -2, 'whoosh', 0.25], [183, 0, 'pluck', 0.45], [186, 28, 'donkey_long', 0.42],
];
// [от слова, до слова (или -1 = конец), петля, громкость]
const AMB: [number, number, string, number][] = [
  [0, 8, 'fire_loop', 0.22], [8, 14, 'wind_loop', 0.3], [14, 31, 'fire_loop', 0.2], [47, 64, 'wind_loop', 0.3], [56, 58, 'fire_loop', 0.5], [64, 96, 'fire_loop', 0.2],
  [96, 103, 'wind_loop', 0.25], [109, 116, 'water_loop', 0.3], [116, 123, 'fire_loop', 0.2], [123, 139, 'wind_loop', 0.3], [132, 139, 'crowd_loop', 0.35], [139, 149, 'fire_loop', 0.2],
  [149, -1, 'night_loop', 0.3], [149, -1, 'fire_loop', 0.3],
];

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  let idx = 0;
  for (let i = 0; i < SHOTS.length; i++) if (frame >= SHOTS[i].from) idx = i;
  const shot = SHOTS[idx];
  const end = SHOTS[idx + 1]?.from ?? FILM_FRAMES;
  const fadeOut = interpolate(frame, [FILM_FRAMES - 12, FILM_FRAMES - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const musicVol = (f: number) => interpolate(f, [0, 20, FILM_FRAMES - 45, FILM_FRAMES - 2], [0, 0.2, 0.2, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {shot.r(frame - shot.from, end - shot.from)}
      {frame >= 28 && <Subtitles frame={frame} words={words} />}
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
      <Audio src={staticFile('audio/voice.wav')} volume={1} />
      <Audio src={staticFile('audio/music.wav')} volume={musicVol} />
      {SFX.map(([w, off, file, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(words[w].s * FPS) + off)} durationInFrames={200} layout="none">
          {/* рёв осла громкий только в паузе голоса, дальше уходит под речь */}
          <Audio src={staticFile(`sfx/${file}.wav`)} volume={file === 'donkey' ? (fr) => interpolate(fr, [0, 34, 48, 105], [vol, vol, vol * 0.35, vol * 0.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : vol} />
        </Sequence>
      ))}
      {AMB.map(([a, b, file, vol], i) => {
        const from = at(a);
        const to = b < 0 ? FILM_FRAMES : at(b);
        return (
          <Sequence key={'a' + i} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
            <Audio src={staticFile(`sfx/${file}.wav`)} loop volume={(f) => vol * interpolate(f, [0, 8, to - from - 8, to - from], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
