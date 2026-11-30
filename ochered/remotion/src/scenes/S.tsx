// «Очередь» — станции ролика. Станция = композиция 1600×900 вокруг POS(i); камера плывёт между станциями (tour).
import React from "react";
import { useAt } from "../ctx";
import { Letters } from "../fx2";
import { Stop, startOf, tour } from "../kit";
import { It, Space } from "../space";
import { Ab, Cap, Draw, FONT, Fade, GLOW, Ground, Haze, P, Pill, Svg, Val, W, back, eio, kf, lerp, useF } from "../la";
import { Crowd, Guy, INK, Maze, Notebook, Scales, School, Stopwatch } from "../items";

const SW = 1600, SH = 900;
const POS = (i: number): [number, number] => [960 + (i % 6) * 2400, 540 + Math.floor(i / 6) * 1600];
const St: React.FC<{ i: number; v0: number; v1: number; children: React.ReactNode }> = ({ i, v0, v1, children }) => {
  const A = useAt(), f = useF();
  if (f < A(v0) - 40 || f > A(v1) + 40) return null;
  const [x, y] = POS(i);
  return <It x={x} y={y} w={SW} h={SH} sharp><div style={{ position: "relative", width: SW, height: SH }}>{children}</div></It>;
};
const Big: React.FC<{ at: number; text: string; s?: number; style?: React.CSSProperties }> = ({ at, text, s = 84, style }) => {
  const f = useF();
  return f >= at ? <Letters text={text} at={at} s={s} f={FONT} w={800} ls="0.04em" step={0.9} depth={500} glowK={1.2} rgb="255,255,255" style={style} /> : null;
};
const Lead: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number }> = ({ x1, y1, x2, y2, at }) => {
  const f = useF();
  const p = kf(f, at, 14);
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <line x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} strokeDasharray="3 5" />
      <circle cx={x1} cy={y1} r={4} fill={W} opacity={p} />
    </svg>
  );
};
const Coin: React.FC<{ s?: number; t?: string }> = ({ s = 34, t = "₽" }) => <div style={{ width: s, height: s, borderRadius: s, border: `2.5px solid ${W}`, background: INK, filter: GLOW, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: s * 0.55, color: W }}>{t}</div>;
// кольцо времени
const Ring: React.FC<{ s: number; p: number }> = ({ s, p }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: GLOW, overflow: "visible" }}>
    <circle cx={50} cy={50} r={46} fill={INK} stroke={W} strokeWidth={2.4} />
    <circle cx={50} cy={50} r={41} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1} />
    {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <line key={k} x1={50 + Math.sin(a) * 36} y1={50 - Math.cos(a) * 36} x2={50 + Math.sin(a) * 41} y2={50 - Math.cos(a) * 41} stroke={W} strokeWidth={1.6} />; })}
    <circle cx={50} cy={50} r={30} fill="none" stroke={W} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} transform="rotate(-90 50 50)" />
    <line x1={50} y1={50} x2={50 + Math.sin(p * Math.PI * 2) * 26} y2={50 - Math.cos(p * Math.PI * 2) * 26} stroke={W} strokeWidth={2} />
    <circle cx={50} cy={50} r={3} fill={W} />
  </svg>
);
// песочные часы: p — сколько песка внизу (0..1)
const Hourglass: React.FC<{ s?: number; p: number; f: number }> = ({ s = 300, p, f }) => (
  <svg width={s} height={s * 1.5} viewBox="0 0 200 300" style={{ filter: GLOW, overflow: "visible" }}>
    <path d="M30 14 H170 M30 286 H170" stroke={W} strokeWidth={6} strokeLinecap="round" />
    <path d="M44 14 C44 110 96 130 100 150 C96 170 44 190 44 286 H156 C156 190 104 170 100 150 C104 130 156 110 156 14 Z" fill={INK} stroke={W} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M56 24 C56 100 100 124 100 150 C100 124 144 100 144 24 Z" fill="rgba(255,255,255,0.0)" stroke="rgba(255,255,255,0.35)" strokeWidth={1.2} />
    <clipPath id="hgT"><path d="M44 14 C44 110 96 130 100 150 C104 130 156 110 156 14 Z" /></clipPath>
    <clipPath id="hgB"><path d="M44 286 C44 190 96 170 100 150 C104 170 156 190 156 286 Z" /></clipPath>
    <rect x={40} y={lerp(14, 150, p)} width={120} height={140} fill="rgba(255,255,255,0.8)" clipPath="url(#hgT)" />
    <rect x={40} y={lerp(290, 190, p)} width={120} height={110} fill="rgba(255,255,255,0.85)" clipPath="url(#hgB)" />
    {p > 0.02 && p < 0.98 ? Array.from({ length: 5 }, (_, k) => { const ph = ((f + k * 6) % 30) / 30; return <circle key={k} cx={100} cy={152 + ph * 70} r={3} fill={W} opacity={1 - ph * 0.4} />; }) : null}
  </svg>
);

export const SpaceMain: React.FC = () => {
  const A = useAt(), f = useF();
  const V = [0, 5.4, 15.0, 19.58, 31.16, 39.06, 45.68, 51.6, 61.46, 75.34, 83.58, 87.94];
  const Cnt = (a: number, b: number, t0: number, d: number) => Math.round(lerp(a, b, kf(f, A(t0), d, eio)));
  // саунд-дизайн (aud.py читает сам): [секунда, файл из public/sfx2, громкость 0.02–0.06]
  const SFX: [number, string, number][] = [
    [0.4, "marker", 0.025], [1.0, "pop_click", 0.03], [3.3, "tick_tock", 0.03], [4.0, "drum_subtle", 0.04],
    [5.7, "marker", 0.025], [9.7, "tick_tock", 0.03], [13.3, "service_bell", 0.04],
    [15.4, "marker", 0.025], [17.5, "staple", 0.035],
    [19.8, "tick_tock", 0.03], [22.9, "pop_click", 0.03], [26.7, "marker", 0.03], [28.5, "marker", 0.03],
    [32.3, "tick_tock", 0.03], [33.7, "paper_quick", 0.03], [35.4, "pop_click", 0.035], [38.0, "pop_click", 0.035],
    [39.3, "page_turn", 0.03], [42.0, "key1", 0.03], [44.0, "key1", 0.03],
    [46.0, "marker", 0.025], [48.4, "staple", 0.035], [49.5, "pop_click", 0.03],
    [51.8, "marker", 0.03], [56.7, "air_quick", 0.04], [56.95, "drum_deep", 0.06], [57.7, "pop_click", 0.03],
    [64.6, "marker", 0.025], [67.2, "marker", 0.025], [70.2, "marker", 0.025], [72.5, "pop_click", 0.03],
    [76.0, "wind_swoosh", 0.03], [80.9, "staple", 0.05], [81.3, "air_quick", 0.04],
    [83.8, "marker", 0.025], [85.7, "pop_click", 0.03],
    [90.0, "marker", 0.03], [91.3, "shutter", 0.05], [91.4, "drum_deep", 0.07],
  ];
  void SFX;
  const stops: Stop[] = V.map((v, i) => ({ v: Math.max(0, v - 0.08), x: POS(i)[0], y: POS(i)[1], z: 210, d: 60, r: 24 }));
  return (
    <Space start={startOf(stops, -260)} moves={tour(A, stops)} dof={0.6} sway={0.7}>
      {/* 0 — хук: серая очередь, белая девочка идёт мимо, растёт состояние */}
      <St i={0} v0={0} v1={5.4}>
        <Haze w={900} h={600} style={{ left: 600, top: 120 }} />
        <Ab x={90} y={330}><Crowd cols={7} rows={1} at={A(0.1)} s={92} /></Ab>
        <Ab x={80} y={520}><Ground w={760} at={A(0.1)} /></Ab>
        <Ab x={150} y={560}><Cap at={A(0.5)} s={18}>ждут</Cap></Ab>
        <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: GLOW }}>
          <path d="M860 480 C 1000 470, 1150 400, 1250 250" fill="none" stroke={W} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - kf(f, A(1.8), 40, eio)} />
        </svg>
        <Ab x={lerp(880, 1010, kf(f, A(0.4), 50, eio))} y={405}><Guy s={140} pose="point" at={A(0.3)} /></Ab>
        <Ab x={900} y={560}><Cap at={A(0.6)} s={18} c={W}>она</Cap></Ab>
        <Ab x={1150} y={90}><Draw at={A(2.4)} d={16}><School lit={kf(f, A(3.6), 30)} at={A(2.4)} /></Draw></Ab>
        <Ab x={1190} y={600}><Val at={A(3.3)} label="состояние" value={`${Cnt(0, 1000000, 3.3, 50).toLocaleString("ru-RU").replace(/ /g, " ")} ₽`} s={46} /></Ab>
        <Ab x={440} y={90}><Pill at={A(1.0)} s={18}>парадокс</Pill></Ab>
      </St>

      {/* 1 — большая перемена: очередь, кольцо времени тает, звонок */}
      <St i={1} v0={5.4} v1={15.0}>
        {(() => {
          const t = kf(f, A(9.6), 150, (x) => x);
          const mins = Math.max(0, Math.round(20 * (1 - t)));
          return (<>
            <Ab x={90} y={150}><Draw at={A(5.5)} d={20}><Svg w={620} h={360}>
              <P d="M10 330 V120 H610 V330" w={3.5} fill={INK} /><P d="M30 140 H590 V200 H30 Z" w={2} delay={0.3} />
              <P d="M10 120 L40 70 H580 L610 120" w={3} delay={0.2} />
              {[0, 1, 2, 3].map((k) => <P key={k} d={`M${80 + k * 130} 160 a28 28 0 1 0 56 0`} w={1.8} delay={0.5 + k * 0.05} />)}
              <P d="M30 330 H590" w={2} dash="8 8" delay={0.6} />
            </Svg></Draw></Ab>
            <Ab x={310} y={52}><Pill at={A(5.9)} s={16}>столовая</Pill></Ab>
            <Ab x={110} y={560}><Crowd cols={9} rows={1} at={A(6.0)} s={80} /></Ab>
            <Ab x={110} y={720}><Ground w={760} at={A(6.0)} /></Ab>
            <Ab x={1010} y={150}><Fade at={A(9.6)}><Ring s={320} p={t} /></Fade></Ab>
            <Ab x={1010} y={500}><Val at={A(9.7)} label="до звонка" value={`${String(mins).padStart(2, "0")}:00`} s={54} /></Ab>
            <Ab x={1330} y={190}><Fade at={A(13.2)}><svg width={110} height={120} style={{ filter: GLOW, overflow: "visible" }}><path d="M55 8 C20 12 18 56 14 84 H96 C92 56 90 12 55 8 Z M42 92 a13 13 0 0 0 26 0" fill={INK} stroke={W} strokeWidth={3} /><path d="M2 40 q-8 14 0 28 M108 40 q8 14 0 28" fill="none" stroke={W} strokeWidth={2.5} /></svg></Fade></Ab>
            <Ab x={1305} y={330}><Cap at={A(13.3)} s={16}>звонок</Cap></Ab>
            <Ab x={1110} y={680}><Fade at={A(13.4)}><svg width={240} height={110} style={{ filter: GLOW, overflow: "visible" }}><ellipse cx={120} cy={60} rx={104} ry={24} fill={INK} stroke={W} strokeWidth={3} /><ellipse cx={120} cy={56} rx={66} ry={14} fill="none" stroke={W} strokeWidth={1.6} /><path d="M92 40 q8 -16 16 0 M132 44 q8 -16 16 0" fill="none" stroke={W} strokeWidth={1.6} /></svg></Fade></Ab>
            <Ab x={1090} y={800}><Cap at={A(13.6)} s={15}>еда так и осталась</Cap></Ab>
          </>);
        })()}
      </St>

      {/* 2 — короткий путь: лабиринт и ноль очередей */}
      <St i={2} v0={15.0} v1={19.6}>
        <Ab x={150} y={130}><Maze n={11} size={520} at={A(15.1)} solveAt={A(15.8)} /></Ab>
        <Ab x={700} y={440}><Guy s={130} pose="point" at={A(15.2)} /></Ab><Ab x={650} y={582}><Ground w={240} at={A(15.2)} /></Ab>
        <Ab x={1020} y={130}><Pill at={A(15.6)} s={18}>путь короче</Pill></Ab>
        <Ab x={1000} y={230}><Val at={A(17.4)} label="стояла в очереди" value="0 раз" s={64} /></Ab>
        <Ab x={1000} y={400}><Draw at={A(17.6)} d={18}><Svg w={440} h={110}>{[0, 1, 2, 3, 4].map((k) => <P key={k} d={`M${30 + k * 80} 90 V50 M${30 + k * 80} 36 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0`} w={2.5} delay={k * 0.05} op={0.6} />)}<P d="M0 20 L440 100" w={4} delay={0.6} /><P d="M0 100 L440 20" w={4} delay={0.7} /></Svg></Draw></Ab>
        <Ab x={1080} y={540}><Cap at={A(18.0)} s={16}>сама — ни разу</Cap></Ab>
      </St>

      {/* 3 — разведка: время, касса, календарь */}
      <St i={3} v0={19.58} v1={31.2}>
        <Ab x={130} y={90}><Pill at={A(19.8)} s={16}>время</Pill></Ab>
        <Ab x={130} y={170}><Draw at={A(19.7)} d={18}><Stopwatch s={190} spin={(f - A(19.7)) / 6} /></Draw></Ab>
        <Ab x={140} y={430}><Val at={A(21.0)} label="открытие" value="11:40" s={52} /></Ab>
        <Ab x={140} y={620}><Cap at={A(21.6)} s={16}>она там уже в 11:30</Cap></Ab>

        <Ab x={600} y={90}><Pill at={A(22.9)} s={16}>касса №2</Pill></Ab>
        <Ab x={590} y={190}><Draw at={A(22.8)} d={22}><Svg w={400} h={300}>
          <P d="M70 250 H380" w={2.5} dash="8 8" />
          <P d="M130 250 C 70 250 70 130 160 130 C 250 130 250 230 160 230 C 110 230 110 170 160 170" w={3.5} fill={INK} delay={0.1} />
          <P d="M130 250 H340 C360 250 360 220 340 204 C 320 190 280 190 270 160 V120" w={3.5} fill={INK} delay={0.3} />
          <P d="M270 120 l-14 -52 M296 124 l14 -50" w={2.5} delay={0.7} /><P d="M256 68 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M310 74 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" w={2} delay={0.8} />
          <P d="M310 232 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" w={1.5} delay={0.9} op={0.6} />
        </Svg></Draw></Ab>
        <Ab x={560} y={530}><Val at={A(24.0)} label="скорость" value="0,3 клиента/мин" s={30} /></Ab>

        <Ab x={1070} y={90}><Pill at={A(24.9)} s={16}>очередь по дням</Pill></Ab>
        {(() => {
          const h1 = lerp(0, 90, kf(f, A(26.6), 22, back)), h2 = lerp(0, 360, kf(f, A(28.4), 26, back));
          return (<>
            <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: GLOW }}>
              <line x1={1080} y1={640} x2={1500} y2={640} stroke={W} strokeWidth={2.5} strokeDasharray="10 8" />
              <line x1={1080} y1={640} x2={1080} y2={190} stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} />
              <rect x={1130} y={640 - 180} width={90} height={180} rx={4} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} strokeDasharray="4 6" opacity={kf(f, A(26.0), 10)} />
              <rect x={1130} y={640 - h1} width={90} height={h1} fill={INK} stroke={W} strokeWidth={3} />
              <rect x={1340} y={640 - h2} width={90} height={h2} fill={INK} stroke={W} strokeWidth={3} />
            </svg>
            <Ab x={1130} y={660}><Cap at={A(26.0)} s={16}>вт</Cap></Ab><Ab x={1340} y={660}><Cap at={A(27.8)} s={16}>пт</Cap></Ab>
            <Ab x={1140} y={640 - h1 - 56} style={{ opacity: kf(f, A(27.0), 8) }}><Cap at={A(27.0)} s={26} c={W} ls="0.04em">×½</Cap></Ab>
            <Ab x={1350} y={640 - h2 - 56} style={{ opacity: kf(f, A(29.3), 8) }}><Cap at={A(29.3)} s={26} c={W} ls="0.04em">×2</Cap></Ab>
          </>);
        })()}
      </St>

      {/* 4 — продала место: будильник −40 мин, табличка, монеты */}
      <St i={4} v0={31.16} v1={39.1}>
        {(() => {
          const sold1 = kf(f, A(35.3), 12), sold2 = kf(f, A(38.0), 12);
          return (<>
            <Ab x={90} y={110}><Draw at={A(31.2)} d={18}><Stopwatch s={200} spin={-(f - A(31.2)) / 3} /></Draw></Ab>
            <Ab x={110} y={440}><Val at={A(32.0)} label="пришла раньше" value="−40 мин" s={48} /></Ab>
            <Ab x={600} y={520}><Crowd cols={6} rows={1} at={A(32.4)} s={70} /></Ab>
            <Ab x={540} y={560}><Guy s={140} pose="point" at={A(32.2)} /></Ab>
            <Ab x={540} y={702}><Ground w={760} at={A(32.2)} /></Ab>
            <Ab x={450} y={90}><Draw at={A(33.6)} d={16}><Svg w={440} h={290}>
              <P d="M210 150 V280 M230 150 V280" w={3} /><P d="M10 20 H430 V150 H10 Z" w={3.5} fill={INK} /><P d="M24 34 H416 V136 H24 Z" w={1.4} op={0.5} delay={0.2} />
            </Svg><Ab x={60} y={38}><Cap at={A(33.9)} s={26} c={W} ls="0.1em">место №1</Cap></Ab><Ab x={120} y={96}><Cap at={A(34.3)} s={30} c={W} ls="0.06em">15 ₽</Cap></Ab></Draw></Ab>
            {[0, 1, 2].map((k) => { const p = kf(f, A(35.3) + k * 3, 18, eio); return <Ab key={k} x={lerp(930, 1180, p)} y={lerp(150, 240, p) - Math.sin(p * Math.PI) * 60} style={{ opacity: sold1 * (1 - kf(f, A(36.4) + k * 3, 6)) }}><Coin s={34} /></Ab>; })}
            <Ab x={1180} y={230}><Val at={A(35.3)} label="продано" value={`${Math.round(15 * sold1 + 15 * sold2)} ₽`} s={54} /></Ab>
            <Ab x={1180} y={400}><Pill at={A(37.7)} s={17}>потом второе</Pill></Ab>
            <Ab x={1180} y={470} style={{ opacity: sold2 }}><Cap at={A(38.0)} s={18}>место №2 — 15 ₽</Cap></Ab>
          </>);
        })()}
      </St>

      {/* 5 — блокнот: 30 клиентов, галочки */}
      <St i={5} v0={39.06} v1={45.7}>
        <Ab x={150} y={110}><Draw at={A(39.2)} d={18}><Notebook /></Draw><Ab x={50} y={300}><Cap at={A(39.5)} s={16}>блокнот</Cap></Ab></Ab>
        {(() => {
          const n = Math.round(30 * kf(f, A(40.0), 140, (x) => x));
          return (<>
            <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: GLOW }}>
              {Array.from({ length: 30 }, (_, k) => { const x = 700 + (k % 6) * 120, y = 180 + Math.floor(k / 6) * 110; return (<g key={k}><rect x={x} y={y} width={74} height={74} rx={6} fill={INK} stroke={W} strokeWidth={2} opacity={kf(f, A(40.4) + k * 0.4, 8)} />{k < n ? <path d={`M${x + 14} ${y + 38} l16 16 l30 -34`} fill="none" stroke={W} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}</g>); })}
            </svg>
            <Ab x={140} y={560}><Val at={A(41.8)} label="клиенты" value={`${n} / 30`} s={64} /></Ab>
            <Ab x={1100} y={720}><Pill at={A(43.0)} s={17}>на неделю</Pill></Ab>
            <Ab x={700} y={740}><Cap at={A(44.0)} s={16}>каждый — записан</Cap></Ab>
          </>);
        })()}
      </St>

      {/* 6 — не жадная, работает больше всех: весы + зрители смотрят мимо */}
      <St i={6} v0={45.68} v1={51.7}>
        <Ab x={330} y={80}><Draw at={A(45.8)} d={14}><Scales tilt={lerp(0, 12, kf(f, A(48.4), 30, back))} at={A(45.9)} right={f > A(47.8)} /></Draw></Ab>
        <Ab x={250} y={600}><Cap at={A(46.2)} s={18}>жадность</Cap></Ab>
        <Ab x={760} y={380}><Cap at={A(48.4)} s={18}>работа</Cap></Ab>
        <Ab x={960} y={140}><Pill at={A(49.4)} s={17}>работает больше всех</Pill></Ab>
        <Ab x={950} y={470}><Crowd cols={5} rows={2} at={A(49.7)} s={64} /></Ab>
        <Ab x={1000} y={440}><Fade at={A(50.0)}><svg width={200} height={60} style={{ filter: GLOW, overflow: "visible" }}><path d="M10 30 Q100 -14 190 30 Q100 74 10 30 Z" fill="none" stroke={W} strokeWidth={2.5} /><path d="M20 58 L180 2" stroke={W} strokeWidth={4} /></svg></Fade></Ab>
        <Ab x={940} y={720}><Cap at={A(50.3)} s={16}>никто не замечает</Cap></Ab>
        <Ab x={140} y={500}><Guy s={130} pose="point" at={A(46.0)} /></Ab>
      </St>

      {/* 7 — ВАУ-1: глаз → песочные часы → время дороже денег */}
      <St i={7} v0={51.6} v1={61.5}>
        {(() => {
          const sw = kf(f, A(56.7), 12), eyeA = 1 - sw;
          const sand = kf(f, A(57.2), 90, (x) => x);
          return (<>
            <Haze w={1000} h={700} style={{ left: 300, top: 100 }} />
            <Ab x={300} y={240} style={{ opacity: eyeA, transform: `scale(${1 + sw * 0.5})`, transformOrigin: "50% 50%" }}><Draw at={A(51.7)} d={22}><Svg w={1000} h={440}>
              <P d="M20 220 Q500 -40 980 220 Q500 480 20 220 Z" w={4} fill={INK} /><P d="M60 220 Q500 20 940 220" w={1.5} op={0.4} delay={0.2} />
              <P d="M500 220 m-150 0 a150 150 0 1 0 300 0 a150 150 0 1 0 -300 0" w={3.5} fill="#050505" delay={0.3} />
              <P d="M500 220 m-62 0 a62 62 0 1 0 124 0 a62 62 0 1 0 -124 0" w={3} delay={0.5} />
              {Array.from({ length: 10 }, (_, k) => <P key={k} d={`M${70 + k * 94} ${[160, 120, 90, 70, 60, 60, 70, 90, 120, 160][k] - 0} v-24`} w={1.6} delay={0.6 + k * 0.03} op={0.5} />)}
            </Svg></Draw></Ab>
            {[0, 1, 2, 3, 4].map((k) => <Ab key={k} x={685 + k * 38} y={424 - (k % 2) * 8} style={{ opacity: eyeA * kf(f, A(53.4) + k * 3, 8) }}><svg width={28} height={50} style={{ filter: GLOW }}><circle cx={14} cy={9} r={7} fill={W} /><path d="M3 50 V30 Q3 20 14 20 Q25 20 25 30 V50 Z" fill={W} /></svg></Ab>)}
            <Ab x={560} y={720}><Cap at={A(53.0)} s={18} style={{ opacity: eyeA }}>остальные видят очередь</Cap></Ab>
            <Ab x={560} y={150} style={{ opacity: sw, transform: `scale(${lerp(0.7, 1, sw)})` }}><Hourglass s={300} p={sand} f={f} /></Ab>
            <Ab x={1040} y={200}><Big at={A(56.95)} text="ВРЕМЯ" s={96} /></Ab>
            {[0, 1, 2, 3, 4, 5].map((k) => { const ph = ((f + k * 9) % 54) / 54; return <Ab key={k} x={600 + (k % 3) * 24} y={470 + ph * 190} style={{ opacity: (1 - ph) * sw * (sand > 0.05 && sand < 0.95 ? 1 : 0) }}><Coin s={26} /></Ab>; })}
            <Ab x={1000} y={400}><Pill at={A(57.7)} s={18}>минуты дороже денег</Pill></Ab>
            <Ab x={1000} y={490}><Val at={A(58.6)} label="жалко" value="не ₽, а минут" s={34} /></Ab>
          </>);
        })()}
      </St>

      {/* 8 — взрослые очереди: банк, пробка, кабинеты */}
      <St i={8} v0={61.46} v1={75.4}>
        {(() => {
          const tm = (a: number, k: number) => { const s = Math.max(0, Math.round(kf(f, A(a), 240, (x) => x) * k)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
          return (<>
            <Ab x={100} y={90}><Pill at={A(64.4)} s={15}>банк</Pill></Ab>
            <Ab x={80} y={170}><Draw at={A(64.5)} d={20}><Svg w={440} h={380}>
              <P d="M10 120 L220 20 L430 120 Z" w={3.5} fill={INK} /><P d="M30 360 H410 M30 336 H410" w={3} delay={0.3} />
              {[0, 1, 2, 3].map((k) => <P key={k} d={`M${60 + k * 100} 128 V326 M${92 + k * 100} 128 V326`} w={2.5} delay={0.4 + k * 0.05} />)}
              <P d="M220 80 m-24 0 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0" w={2} delay={0.7} />
            </Svg></Draw></Ab>
            <Ab x={100} y={560}><Val at={A(65.0)} label="ждёшь" value={tm(65, 3600 * 0.8)} s={44} /></Ab>

            <Ab x={650} y={90}><Pill at={A(67.0)} s={15}>пробка</Pill></Ab>
            <Ab x={620} y={250}><Draw at={A(67.1)} d={20}><Svg w={480} h={240}>
              <P d="M10 220 H470" w={2.5} dash="12 8" />
              {[0, 1, 2].map((k) => <g key={k}><P d={`M${20 + k * 150} 200 V160 Q${20 + k * 150} 130 ${50 + k * 150} 124 L${72 + k * 150} 90 H${110 + k * 150} L${130 + k * 150} 124 Q${150 + k * 150} 130 ${150 + k * 150} 160 V200 Z`} w={3} fill={INK} delay={k * 0.1} /><P d={`M${40 + k * 150} 200 m-16 0 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0 M${120 + k * 150} 200 m-16 0 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0`} w={2.5} delay={0.4 + k * 0.1} /></g>)}
            </Svg></Draw></Ab>
            <Ab x={650} y={560}><Val at={A(67.6)} label="стоишь" value={tm(67.5, 3600 * 1.2)} s={44} /></Ab>

            <Ab x={1170} y={90}><Pill at={A(70.0)} s={15}>кабинеты</Pill></Ab>
            <Ab x={1150} y={170}><Draw at={A(70.1)} d={20}><Svg w={340} h={380}>
              {[0, 1, 2, 3].map((k) => <P key={k} d={`M${20 + k * 8} ${330 - k * 70} H${300 + k * 8} V${380 - k * 70 - 60 + 10} H${20 + k * 8} Z`} w={3} fill={INK} delay={k * 0.12} />)}
              <P d="M70 180 H250 M70 210 H220" w={1.6} delay={0.6} op={0.6} />
              <P d="M230 50 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0 M230 50 V34 M230 50 H244" w={2.5} delay={0.7} />
            </Svg></Draw></Ab>
            <Ab x={1150} y={560}><Val at={A(70.6)} label="бумаги" value={tm(70.5, 3600 * 3)} s={44} /></Ab>

            {[0, 1, 2, 3, 4, 5].map((k) => { const ph = ((f - A(72.5) + k * 18) % 90) / 90; return <Ab key={k} x={170 + k * 250} y={760 - ph * 100} style={{ opacity: kf(f, A(72.5), 10) * (1 - ph) }}><Coin s={34} /></Ab>; })}
            <Ab x={560} y={810}><Pill at={A(72.0)} s={18}>готовы платить</Pill></Ab>
          </>);
        })()}
      </St>

      {/* 9 — убирает очереди: три очереди → одна кнопка (ВАУ-2) */}
      <St i={9} v0={75.34} v1={83.7}>
        {(() => {
          const press = kf(f, A(80.9), 6), clear = kf(f, A(81.3), 24, eio);
          return (<>
            {[0, 1, 2].map((k) => <Ab key={k} x={90} y={150 + k * 190} style={{ opacity: 1 - kf(f, A(76.0) + k * 8, 24, eio) * 0.98, transform: `translateX(${kf(f, A(76.0) + k * 8, 24, eio) * 360}px)` }}><Crowd cols={7} rows={1} at={A(75.4) + k * 4} s={80} /></Ab>)}
            <Ab x={90} y={720}><Ground w={900} at={A(75.4)} /></Ab>
            <Ab x={1140} y={300} c><div style={{ position: "absolute", left: -190, top: -190, width: 380, height: 380, borderRadius: 380, border: `3px solid ${W}`, background: INK, filter: GLOW, opacity: kf(f, A(78.3), 14) }} />
              <div style={{ position: "absolute", left: -150, top: -150 + press * 14, width: 300, height: 300, borderRadius: 300, border: `4px solid ${W}`, background: `radial-gradient(circle at 40% 30%, rgba(255,255,255,${0.35 - press * 0.2}), rgba(10,10,10,1) 70%)`, boxShadow: `0 0 ${40 + press * 60}px rgba(255,255,255,${0.35 + press * 0.4})`, opacity: kf(f, A(78.5), 14), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 52, letterSpacing: "0.08em", color: W }}>ОК</div>
            </Ab>
            <Ab x={960} y={560}><Pill at={A(79.0)} s={17}>одна кнопка вместо пяти кабинетов</Pill></Ab>
            <Ab x={820} y={690}><Val at={A(79.3)} label="было → стало" value={`${clear > 0.5 ? "1 ч" : "3 ч"}`} s={64} /></Ab>
            <Ab x={1100} y={110}><Fade at={A(81.1)}><Cap at={A(81.2)} s={20} c={W}>очередей: 0</Cap></Fade></Ab>
          </>);
        })()}
      </St>

      {/* 10 — оговорка: мелочь в кармане */}
      <St i={10} v0={83.58} v1={88.0}>
        {(() => {
          const out = kf(f, A(85.6), 20, back);
          return (<>
            <Ab x={560} y={130}><Draw at={A(83.7)} d={18}><Svg w={480} h={520}>
              <P d="M40 20 H440 V360 C440 460 320 500 240 500 C160 500 40 460 40 360 Z" w={3.5} fill={INK} />
              <P d="M70 50 H410 V360 C410 440 320 470 240 470 C160 470 70 440 70 360 Z" w={1.5} op={0.5} dash="8 8" delay={0.3} />
              <P d="M60 20 V120 H420 V20" w={2.5} delay={0.4} />
              <P d="M70 120 H410" w={5} dash="14 10" delay={0.5} />
            </Svg></Draw></Ab>
            <Ab x={715} y={430} style={{ opacity: kf(f, A(84.8), 8) }}><Coin s={34} /></Ab>
            <Ab x={800} y={460} style={{ opacity: kf(f, A(85.2), 8) }}><Coin s={26} t="₽" /></Ab>
            <Ab x={1130} y={260} style={{ opacity: out }}><Val at={A(85.6)} label="в итоге" value="2 ₽ мелочью" s={46} /></Ab>
            <Ab x={1130} y={400} style={{ opacity: out }}><Cap at={A(86.2)} s={16}>продавцов очередей — много</Cap></Ab>
            <Ab x={1230} y={470}><Guy s={110} gray={0.5} pose="down" at={A(84.2)} /></Ab>
          </>);
        })()}
      </St>

      {/* 11 — финал (ВАУ-3): очереди города стекаются, хозяйка с ключом, вспышка, девиз */}
      <St i={11} v0={87.94} v1={96}>
        {(() => {
          const flash = kf(f, A(91.3), 6) * (1 - kf(f, A(91.6), 20));
          const rays = kf(f, A(91.4), 30);
          return (<>
            <Haze w={1400} h={900} k={1.6} style={{ left: 100, top: 0 }} />
            <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: GLOW }}>
              {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2, p = kf(f, A(88.4) + k * 1.5, 40, eio); const x2 = 800 + Math.cos(a) * 620, y2 = 400 + Math.sin(a) * 340; return (<g key={k}><line x1={x2} y1={y2} x2={lerp(x2, 800, p)} y2={lerp(y2, 400, p)} stroke="rgba(255,255,255,0.35)" strokeWidth={2} strokeDasharray="2 10" />{Array.from({ length: 5 }, (_, j) => <circle key={j} cx={lerp(x2, 800, Math.max(0, p - j * 0.05))} cy={lerp(y2, 400, Math.max(0, p - j * 0.05))} r={7} fill={W} opacity={0.4 + (1 - j / 5) * 0.5} />)}</g>); })}
              {Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return <line key={k} x1={800 + Math.cos(a) * 130} y1={400 + Math.sin(a) * 130} x2={800 + Math.cos(a) * (130 + 420 * rays)} y2={400 + Math.sin(a) * (130 + 420 * rays)} stroke="rgba(255,255,255,0.4)" strokeWidth={1.6} opacity={rays} />; })}
              <circle cx={800} cy={400} r={110} fill={INK} stroke={W} strokeWidth={4} opacity={kf(f, A(89.6), 16)} />
              <circle cx={800} cy={400} r={92} fill="none" stroke={W} strokeWidth={1.6} opacity={kf(f, A(89.8), 16) * 0.6} />
              <text x={800} y={432} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill={W} opacity={kf(f, A(90.0), 16)}>₽</text>
            </svg>
            <Ab x={750} y={150}><Guy s={100} pose="up" at={A(90.6)} /></Ab>
            <Ab x={100} y={60}><Pill at={A(88.4)} s={16}>город</Pill></Ab>
            <Ab x={60} y={700}><Cap at={A(88.8)} s={16}>все очереди — её</Cap></Ab>
            <Ab x={800} y={760} c><Big at={A(91.4)} text="ИЩИ ОЧЕРЕДЬ" s={92} /></Ab>
            <div style={{ position: "absolute", inset: -400, background: `rgba(255,255,255,${flash * 0.55})`, pointerEvents: "none" }} />
          </>);
        })()}
      </St>
    </Space>
  );
};
export { Haze, W };
