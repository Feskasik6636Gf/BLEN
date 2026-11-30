import React, {createContext, useContext} from 'react';
import {AbsoluteFill, staticFile, Img} from 'remotion';
import {W, H, SW, SH, SHIFT, VY, OX, OY, flicker, rnd, noise1, lerp, easeInOut, clamp, prog} from './util';

/* Сцена-диорама: слои на разной глубине (параллакс + размытие), свет свечи с мерцанием,
   пылинки, виньетка, бумажная фактура и зерно. Камера: x, y — сдвиг в пикселях, z — наезд. */

export type Cam = {x?: number; y?: number; z?: number; rot?: number};
type Ctx = {x: number; y: number; z: number; rot: number; frame: number};
const CamCtx = createContext<Ctx>({x: 0, y: 0, z: 1, rot: 0, frame: 0});
export const useCam = () => useContext(CamCtx);

export const Layer: React.FC<{depth?: number; blur?: number; children: React.ReactNode; opacity?: number; style?: React.CSSProperties; mirror?: boolean}> = ({depth = 1, blur = 0, children, opacity = 1, style, mirror}) => {
  const mir = mirror ?? depth < 0.96; // дальние слои достраиваем зеркалом, чтобы заполнить бока 16:9
  const c = useCam();
  const z = 1 + (c.z - 1) * (0.35 + depth * 0.65);
  return (
    <AbsoluteFill style={{transform: `translate(${-c.x * depth}px, ${-c.y * depth}px) rotate(${c.rot * depth}deg) scale(${z})`, transformOrigin: '50% 55%', filter: blur ? `blur(${blur}px)` : undefined, opacity, ...style}}>
      <svg width={SW} height={SH} viewBox={`${-SHIFT} ${VY} ${SW} ${SH}`} style={{overflow: 'visible', position: 'absolute'}}>
        {mir && <g transform="scale(-1,1)">{children}</g>}
        {mir && <g transform={`translate(${2 * W},0) scale(-1,1)`}>{children}</g>}
        {children}
      </svg>
    </AbsoluteFill>
  );
};

export type LightSpec = {x: number; y: number; r?: number; color?: string; k?: number; seed?: number};

const GRADES: Record<string, {tint: string; tintK: number; vig: number; dust: string}> = {
  tent: {tint: '#FF9A3C', tintK: 0.1, vig: 0.72, dust: '#FFD9A0'},
  candle: {tint: '#FF8A2A', tintK: 0.12, vig: 0.8, dust: '#FFD9A0'},
  dusk: {tint: '#FF7A3A', tintK: 0.08, vig: 0.55, dust: '#FFE2B0'},
  day: {tint: '#FFC46A', tintK: 0.06, vig: 0.42, dust: '#FFF0C8'},
  night: {tint: '#3A4A8A', tintK: 0.1, vig: 0.85, dust: '#FFC98A'},
  parchment: {tint: '#FFB45A', tintK: 0.05, vig: 0.5, dust: '#FFE9C0'},
};

export const Stage: React.FC<{
  frame: number; // кадр внутри плана
  dur: number; // длина плана в кадрах
  cam?: {from: Cam; to: Cam};
  lights?: LightSpec[];
  grade?: keyof typeof GRADES | string;
  bg?: string;
  dust?: number; // число пылинок
  seed?: number;
  shake?: number;
  blurIn?: boolean;
  children: React.ReactNode;
}> = ({frame, dur, cam, lights = [], grade = 'tent', bg = '#120806', dust = 26, seed = 1, shake = 0, blurIn = true, children}) => {
  const t = easeInOut(prog(frame, 0, Math.max(1, dur)));
  const lin = prog(frame, 0, Math.max(1, dur));
  const tt = t * 0.6 + lin * 0.4; // камера не замирает
  const a = cam?.from ?? {};
  const b = cam?.to ?? a;
  const c: Ctx = {
    x: lerp(a.x ?? 0, b.x ?? a.x ?? 0, tt) + noise1(frame * 0.05, seed) * 3 + noise1(frame * 0.9, seed + 2) * shake,
    y: lerp(a.y ?? 0, b.y ?? a.y ?? 0, tt) + noise1(frame * 0.045, seed + 5) * 3 + noise1(frame * 0.8, seed + 3) * shake,
    z: lerp(a.z ?? 1, b.z ?? a.z ?? 1, tt),
    rot: lerp(a.rot ?? 0, b.rot ?? a.rot ?? 0, tt),
    frame,
  };
  const G = GRADES[grade] ?? GRADES.tent;
  const inK = blurIn ? 1 - clamp(frame / 5) : 0; // «выход из расфокуса» в начале плана
  return (
    <CamCtx.Provider value={c}>
      <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
        <AbsoluteFill style={{filter: inK > 0.01 ? `blur(${inK * 22}px) brightness(${1 + inK * 0.25})` : undefined, transform: `scale(${1 + inK * 0.04})`}}>
          {children}
          {/* свет: тёплые пятна поверх всего, режим screen */}
          {lights.map((l, i) => {
            const fl = flicker(frame, (l.seed ?? i) + seed);
            const r = (l.r ?? 700) * (0.96 + fl * 0.06);
            const lx = OX + c.z * (l.x + SHIFT - OX) - c.x;
            const ly = OY + c.z * (l.y - VY - OY) - c.y;
            return (
              <AbsoluteFill key={i} style={{mixBlendMode: 'screen', opacity: (l.k ?? 0.55) * fl, background: `radial-gradient(circle ${r}px at ${lx}px ${ly}px, ${l.color ?? '#FFB45A'} 0%, ${(l.color ?? '#FFB45A')}88 18%, ${(l.color ?? '#FFB45A')}33 42%, transparent 72%)`}} />
            );
          })}
          {/* пылинки в луче */}
          {dust > 0 && (
            <AbsoluteFill>
              <svg width={SW} height={SH}>
                {Array.from({length: dust}).map((_, i) => {
                  const sx = rnd(i * 3.1 + seed) * SW;
                  const sy = rnd(i * 7.7 + seed) * SH;
                  const sp = 0.25 + rnd(i * 1.3 + seed) * 0.6;
                  const x = (sx + Math.sin(frame * 0.02 * sp + i) * 40 + frame * sp * 0.5 - c.x * 1.3 + SW * 4) % SW;
                  const y = (sy - frame * sp * 0.7 + Math.cos(frame * 0.017 + i * 2) * 26 - c.y * 1.3 + SH * 4) % SH;
                  const r = 1.6 + rnd(i * 9.1 + seed) * 4.2;
                  const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.05 * sp + i * 1.7));
                  return <circle key={i} cx={x} cy={y} r={r} fill={G.dust} opacity={0.5 * tw * (r > 4 ? 0.45 : 1)} style={{filter: r > 4 ? 'blur(3px)' : 'blur(0.6px)'}} />;
                })}
              </svg>
            </AbsoluteFill>
          )}
        </AbsoluteFill>
        {/* цветокор, виньетка, бумага, зерно */}
        <AbsoluteFill style={{background: G.tint, mixBlendMode: 'soft-light', opacity: G.tintK * 3}} />
        <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 78% at 50% 48%, transparent 38%, rgba(8,3,2,${G.vig * 0.55}) 78%, rgba(6,2,1,${G.vig}) 100%)`}} />
        <AbsoluteFill style={{backgroundImage: `url(${staticFile('tex/paper.png')})`, backgroundSize: '768px 768px', mixBlendMode: 'multiply', opacity: 0.55}} />
        <AbsoluteFill style={{backgroundImage: `url(${staticFile('tex/grain.png')})`, backgroundSize: '512px 512px', backgroundPosition: `${Math.floor(rnd(frame) * 512)}px ${Math.floor(rnd(frame + 77) * 512)}px`, mixBlendMode: 'overlay', opacity: 0.16}} />
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};

/** Пламя свечи/лампы/костра в SVG-координатах слоя: три слоя с несимметричным дрожанием. */
export const Flame: React.FC<{x: number; y: number; s?: number; frame: number; seed?: number}> = ({x, y, s = 1, frame, seed = 0}) => {
  const fl = flicker(frame, seed + 3);
  const sw = noise1(frame * 0.3, seed) * 6;
  const sw2 = noise1(frame * 0.41, seed + 5) * 5;
  const h = 64 * (0.84 + fl * 0.2);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-h * 0.4} r={150} fill="#FFA640" opacity={0.2 * fl} style={{filter: 'blur(40px)', mixBlendMode: 'screen'}} />
      <ellipse cx={0} cy={-h * 0.4} rx={70} ry={90} fill="#FF9A2E" opacity={0.3 * fl} style={{filter: 'blur(22px)'}} />
      <path d={`M-15,0 C-26,${-h * 0.3} ${-12 + sw2},${-h * 0.5} ${-8 + sw},${-h * 0.74} C${-2 + sw},${-h * 0.62} ${2 + sw * 1.2},${-h * 0.86} ${sw * 1.5},${-h * 1.04} C${8 + sw},${-h * 0.8} ${12 + sw2},${-h * 0.62} ${9 + sw2 * 0.6},${-h * 0.5} C${18},${-h * 0.42} 24,${-h * 0.24} 15,0 Q0,10 -15,0 Z`} fill="#F0701A" />
      <path d={`M-10,0 C-17,${-h * 0.3} ${-5 + sw * 0.6},${-h * 0.5} ${sw},${-h * 0.8} C${5 + sw * 0.6},${-h * 0.54} 16,${-h * 0.3} 10,0 Q0,7 -10,0 Z`} fill="#FFB02E" />
      <path d={`M-5,-2 C-9,${-h * 0.24} ${-1 + sw2 * 0.3},${-h * 0.38} ${sw * 0.5},${-h * 0.54} C4,${-h * 0.38} 9,${-h * 0.24} 5,-2 Z`} fill="#FFF0B8" />
    </g>
  );
};

/** Костёр: камни, поленья шалашом, 5 языков, искры. lit 0…1 — разгорание. */
export const Campfire: React.FC<{x: number; y: number; s?: number; frame: number; seed?: number; lit?: number}> = ({x, y, s = 1, frame, seed = 0, lit = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={150} ry={34} fill="#FF7A1E" opacity={0.3 * lit} style={{filter: 'blur(20px)'}} />
    {[-78, -46, -10, 28, 62, 86].map((sx, i) => <ellipse key={i} cx={sx} cy={18 + (i % 2) * 6} rx={17} ry={11} fill={i % 2 ? '#3A342E' : '#2A2622'} />)}
    <path d="M-96,22 L-14,10 L-12,28 L-94,40 Z" fill="#3A2012" /><ellipse cx={-95} cy={31} rx={7} ry={10} fill="#8A6A44" />
    <path d="M96,22 L14,10 L12,28 L94,40 Z" fill="#2C170C" /><ellipse cx={95} cy={31} rx={7} ry={10} fill="#7A5A38" />
    <path d="M-74,14 L-6,-58 L8,-48 L-56,24 Z" fill="#3A2012" /><ellipse cx={-65} cy={19} rx={11} ry={8} fill="#8A6A44" transform="rotate(-46 -65 19)" />
    <path d="M74,14 L6,-58 L-8,-48 L56,24 Z" fill="#2C170C" /><ellipse cx={65} cy={19} rx={11} ry={8} fill="#7A5A38" transform="rotate(46 65 19)" />
    <path d="M-30,20 L0,-66 L14,-62 L-10,24 Z" fill="#4A2A16" /><ellipse cx={-20} cy={22} rx={11} ry={7} fill="#9A7A52" />
    {lit > 0.05 && (
      <g transform={`scale(${lit})`}>
        <Flame x={-34} y={2} s={1.2} frame={frame + 4} seed={seed + 1} />
        <Flame x={32} y={2} s={1.35} frame={frame + 9} seed={seed + 2} />
        <Flame x={-12} y={-6} s={2.1} frame={frame + 17} seed={seed + 3} />
        <Flame x={14} y={-10} s={1.7} frame={frame + 23} seed={seed + 4} />
        <Flame x={0} y={-2} s={1.0} frame={frame + 31} seed={seed + 5} />
        <path d="M-74,14 L-40,-22 L-30,-10 L-56,24 Z M74,14 L40,-22 L30,-10 L56,24 Z" fill="#1E0E06" opacity={0.85} />
        {Array.from({length: 10}).map((_, i) => {
          const life = ((frame * (0.7 + rnd(i + seed) * 0.6) + i * 13) % 50) / 50;
          return <circle key={i} cx={(rnd(i * 3 + seed) - 0.5) * 80 + Math.sin(life * 6 + i) * 16} cy={-70 - life * 260} r={3.2 * (1 - life)} fill="#FFC64A" opacity={1 - life} />;
        })}
      </g>
    )}
  </g>
);
