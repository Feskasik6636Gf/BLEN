import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, Sequence, Audio, staticFile, interpolate, getInputProps } from 'remotion';
// Звук по умолчанию НЕ встраивается: рендер немой, звук делает scripts/sound/compose.py по events.json.
// Старый встроенный звук: npx remotion render ... --props='{"audio":true}'
const AUDIO_ON = typeof window === 'undefined' ? false : Boolean((getInputProps() as any)?.audio);
import { camAt, breathe, project, CamKey, V3, CamPose } from '../lib/camera';
import { makeTau, slowAt, SlowKey, ramp, win } from '../lib/timeline';
import { MAT, PAL } from '../lib/materials';
import { Canvas3D, Studio, Lights, Dust, Post } from '../lib/studio';
import * as P from '../lib/parts';
import { Fonts, SlowScale, TopStrip, Question, Callout, Punch, FinalFact, Frame } from '../lib/hud';

// ШАБЛОН РОЛИКА. Под новую тему меняются только: CONFIG (тексты, тайминги, камера,
// замедление, выноски, звуки) и компонент Mechanism (сама вещь из деталей библиотеки).
// Всё остальное (HUD, свет, пост, звук) общее. Полный пример — assets/example/watch/.

export type Config = {
  duration: number; // кадры, 30 к/с
  slow: SlowKey[]; // [кадр, во сколько раз медленнее]
  cam: CamKey[];
  camScale?: number; // 1.7 для 9:16
  focus: [number, V3][]; // точка резкости по кадрам
  counter: { label: string; base: number; unit: string }; // счётчик = base / замедление
  scaleMax: number; // 32, 64 … 1024
  questions: { n?: number; text: string; sub?: string; from: number; to: number; subAt?: number }[];
  callouts: { at: (f: number) => V3; dx: number; dy: number; text: string; sub?: string; from: number; to: number; color?: string }[];
  punches?: { text: string; at: number; x: number; y: number }[];
  final: { big: string; line: string; sub?: string; from: number };
  music: string;
  sfx: { at: number; src: string; vol?: number; rate?: number; dur?: number }[];
};

const Snd: React.FC<{ at: number; src: string; vol?: number; rate?: number; dur?: number }> = ({ at, src, vol = 1, rate = 1, dur = 150 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none">
    <Audio src={staticFile(`sfx/${src}`)} volume={vol} playbackRate={rate} />
  </Sequence>
);

export const MechanismVideo: React.FC<{ cfg: Config; Mechanism: React.FC<{ f: number; tau: number }> }> = ({ cfg, Mechanism }) => {
  const f = useCurrentFrame();
  const tauOf = useMemo(() => makeTau(cfg.slow, cfg.duration + 10), [cfg]);
  const cam = useMemo(() => cfg.cam.map((k) => ({ ...k, pos: k.pos.map((p, i) => k.tgt[i] + (p - k.tgt[i]) * (cfg.camScale ?? 1.7)) as V3 })), [cfg]);
  const tau = tauOf(f);
  const slow = slowAt(cfg.slow, f);
  const pose: CamPose = breathe(camAt(cam, f), f, 0.03);
  const fa = cfg.focus;
  let a = fa[0], b = fa[fa.length - 1];
  for (let i = 0; i < fa.length - 1; i++) if (f >= fa[i][0] && f <= fa[i + 1][0]) { a = fa[i]; b = fa[i + 1]; break; }
  const ft = b[0] === a[0] ? 1 : ramp(f, a[0], b[0]);
  const focus = [0, 1, 2].map((i) => a[1][i] + (b[1][i] - a[1][i]) * ft) as V3;
  return (
    <AbsoluteFill style={{ background: PAL.bg0 }}>
      <Fonts />
      <Canvas3D width={1080} height={1920}>
        <Studio pose={pose} />
        <Lights />
        <Dust t={f / 30} count={50} spread={7} />
        <Mechanism f={f} tau={tau} />
        <Post focus={focus} bokeh={2} />
      </Canvas3D>
      <Frame opacity={0.9} />
      <TopStrip slow={slow} label={cfg.counter.label} base={cfg.counter.base} unit={cfg.counter.unit} />
      <div style={{ opacity: 1 - ramp(f, cfg.final.from - 5, cfg.final.from + 10) }}>
        <SlowScale slow={slow} frame={f} max={cfg.scaleMax} />
      </div>
      {cfg.questions.map((q, i) => (
        <Question key={i} n={q.n} text={q.text} sub={q.sub} appear={win(f, q.from, q.to, 10)} subAppear={ramp(f, q.subAt ?? q.from + 25, (q.subAt ?? q.from + 25) + 15)} />
      ))}
      {cfg.callouts.map((c, i) => {
        const s = project(pose, c.at(f));
        return <Callout key={i} x={s.x} y={s.y} dx={c.dx} dy={c.dy} text={c.text} sub={c.sub} appear={win(f, c.from, c.to, 10)} color={c.color} />;
      })}
      {(cfg.punches ?? []).map((p, i) => <Punch key={i} text={p.text} k={(f - p.at) / 26} x={p.x} y={p.y} />)}
      <FinalFact big={cfg.final.big} line={cfg.final.line} sub={cfg.final.sub} appear={ramp(f, cfg.final.from, cfg.final.from + 25)} y={1000} />
      {AUDIO_ON ? <Audio src={staticFile(`sfx/${cfg.music}`)} volume={(x) => interpolate(x, [0, 20, cfg.duration - 60, cfg.duration], [0, 0.55, 0.55, 0], { extrapolateRight: 'clamp' })} /> : null}
      {AUDIO_ON ? cfg.sfx.map((s, i) => <Snd key={i} {...s} />) : null}
    </AbsoluteFill>
  );
};

// ── демонстрация шаблона: пара шестерён (6 с). Используется дымовым тестом установки. ──
const DemoMech: React.FC<{ f: number; tau: number }> = ({ f, tau }) => {
  const ex = ramp(f, 60, 110);
  const w = tau * Math.PI * 2 * 4; // 4 об/с в реальности
  return (
    <group>
      <P.Plate r={1.8} mat={MAT.plate()} position={[0, 0, -0.3 - ex * 0.5]} />
      <P.Gear opts={{ teeth: 45, r: 0.75, spokes: 5 }} position={[-0.45, 0.2, ex * 0.4]} spin={w} rotation={[0.3 * ex, 0, 0]} />
      <P.Gear opts={{ teeth: 15, r: 0.25 }} position={[0.55, 0.2, ex * 0.8]} spin={-w * 3 + 0.1} mat={MAT.steel()} rotation={[0.3 * ex, 0, 0]} />
    </group>
  );
};
export const DEMO: Config = {
  duration: 180,
  slow: [[0, 1], [30, 1], [70, 16], [140, 16], [170, 1]],
  cam: [{ f: 0, pos: [1.2, 0.6, 5], tgt: [0, 0, 0], fov: 32 }, { f: 120, pos: [0.4, 0.2, 3], tgt: [0, 0.1, 0.3], fov: 34 }, { f: 180, pos: [0.8, 0.4, 4.5], tgt: [0, 0, 0], fov: 32 }],
  focus: [[0, [0, 0, 0]]],
  counter: { label: 'ОБОРОТОВ В СЕКУНДУ', base: 12, unit: '/с' },
  scaleMax: 16,
  questions: [{ text: 'СЛИШКОМ БЫСТРО', sub: 'ЗАМЕДЛЯЕМ В 16 РАЗ', from: 5, to: 70 }, { n: 1, text: 'ЗАЧЕМ МАЛАЯ?', sub: 'КРУТИТСЯ В 3 РАЗА БЫСТРЕЕ', from: 75, to: 150 }],
  callouts: [{ at: () => [0.55, 0.2, 0.8], dx: 160, dy: 120, text: 'ТРИБКА', sub: '15 зубьев', from: 95, to: 150 }],
  final: { big: '×3', line: 'БЫСТРЕЕ', sub: 'ПЕРЕДАТОЧНОЕ ЧИСЛО', from: 152 },
  music: 'music_bed.mp3',
  sfx: [{ at: 30, src: 'slow_down_victrola.mp3', vol: 0.3 }, { at: 75, src: 'ui_click.mp3', vol: 0.7, dur: 10 }, { at: 152, src: 'impact_bell.mp3', vol: 0.6, dur: 60 }],
};
export const Demo: React.FC = () => <MechanismVideo cfg={DEMO} Mechanism={DemoMech} />;

/** events.json из конфига (для scripts/sound/compose.py): вопросы, ответы, выноски, удары, замедление, скорость.
 * Свои события сцены (рычаг, щелчок, разлёт, мир) добавляй в cfg.events: [{ f, type, ...данные }]. */
export function eventsFromConfig(cfg: Config & { events?: { f: number; type: string; [k: string]: any }[]; teeth?: number; worldIntroEnd?: number; worldOutroFrom?: number }) {
  const FPS = 30; const s = (f: number) => +(f / FPS).toFixed(3);
  const ev: any[] = [];
  const add = (f: number, type: string, d: any = {}) => ev.push({ t: s(f), frame: Math.round(f), type, ...d });
  cfg.questions.forEach((q) => { add(q.from, 'question_in', { n: q.n ?? null, text: q.text }); add(q.subAt ?? q.from + 25, 'answer_in', { text: q.sub }); add(q.to, 'question_out'); });
  cfg.callouts.forEach((c) => { add(c.from, 'callout_in', { text: c.text }); add(c.to, 'callout_out'); });
  (cfg.punches ?? []).forEach((p) => add(p.at, 'main_hit', { text: p.text }));
  add(cfg.final.from, 'final_number', { text: cfg.final.big });
  for (let i = 0; i < cfg.slow.length - 1; i++) {
    const [f0, a] = cfg.slow[i]; const [f1, b] = cfg.slow[i + 1];
    if (a !== b) add(f0, 'slowdown_change', { from_x: a, to_x: b, end_t: s(f1) });
  }
  if (cfg.worldIntroEnd) add(0, 'world_intro', { end_t: s(cfg.worldIntroEnd) });
  if (cfg.worldOutroFrom) add(cfg.worldOutroFrom, 'world_outro');
  (cfg.events ?? []).forEach(({ f, type, ...d }) => add(f, type, d));
  const tau = makeTau(cfg.slow, cfg.duration + 10);
  const speed_samples = Array.from({ length: Math.floor(cfg.duration / 15) + 1 }, (_, i) => {
    const f = i * 15; const sl = slowAt(cfg.slow, f);
    return { t: s(f), visible_rate: +(cfg.counter.base / sl).toFixed(3), slowdown_x: +sl.toFixed(3) };
  });
  ev.sort((x, y) => x.t - y.t);
  return { video: 'inside-mechanism', fps: FPS, frames: cfg.duration, duration_s: s(cfg.duration), teeth: cfg.teeth ?? 20, beat_grid: (cfg as any).beat_grid ?? { bpm: 112.5, offset: 0, frames_per_beat: 16 }, events: ev, speed_samples };
}
