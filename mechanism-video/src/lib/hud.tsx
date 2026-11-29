import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { PAL } from './materials';
import { clamp01, ease, snapPow2 } from './timeline';
import { LOOK } from '../look';
import { popCurve, ring } from './juice';

// HUD стиля «Механизм изнутри»: приборная панель-стекло, моноширинные цифры.
// Безопасная зона 9:16: x 64…1016 (важное 64…920), y 210…1480.
export const FONT_HEAD = 'IMHead';
export const FONT_MONO = 'IMMono';
// пиксельный пресет: вопросы и финал — пиксельным шрифтом с кириллицей (Pixelify Sans, OFL)
export const FONT_PIX = 'IMHead'; // Pixelify Sans проверен: кириллица «С» читается как «О», «К» с хвостом — на телефоне хуже Unbounded

export const Fonts: React.FC = () => (
  <style>{`
@font-face{font-family:${FONT_HEAD};src:url(${staticFile('fonts/Unbounded.ttf')});font-weight:200 900;}
@font-face{font-family:${FONT_MONO};src:url(${staticFile('fonts/MartianMono.ttf')});font-weight:100 900;}
`}</style>
);

const glass: React.CSSProperties = {
  background: LOOK === 'pixel' ? 'rgba(12,16,44,0.88)' : 'linear-gradient(180deg, rgba(20,28,42,0.78), rgba(10,14,22,0.78))',
  border: LOOK === 'pixel' ? '3px solid rgba(108,240,194,0.75)' : '1.5px solid rgba(108,240,194,0.35)',
  boxShadow: LOOK === 'pixel' ? '6px 6px 0 rgba(0,0,0,0.55)' : '0 8px 30px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
  borderRadius: LOOK === 'pixel' ? 4 : 18, // пиксельный пресет: жёсткая тень без размытия, почти прямые углы
};

/** Шкала замедления: лента 1×…MAX× снизу кадра. slow — текущее замедление. */
export const SlowScale: React.FC<{ slow: number; max?: number; y?: number; frame: number }> = ({ slow, max = 64, y = 1370, frame }) => {
  const steps: number[] = [];
  for (let s = 1; s <= max; s *= 2) steps.push(s);
  const W = 860;
  const x0 = 110;
  const pos = (s: number) => x0 + W - (Math.log2(s) / Math.log2(max)) * W; // 1× справа, медленнее — влево
  const cx = pos(Math.max(1, Math.min(max, slow)));
  const real = slow < 1.05; // тот же порог, что в TopStrip
  const Ntxt = Math.abs(slow - Math.round(slow)) < 0.05 ? String(Math.round(slow)) : slow.toFixed(1).replace('.', ','); // та же запись N, что в TopStrip
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: 120, fontFamily: FONT_MONO }}>
      {/* подложка — чтобы детали не проходили сквозь цифры */}
      <div style={{ position: 'absolute', left: 64, top: -40, width: 952, height: 172, borderRadius: 18, background: 'linear-gradient(180deg, rgba(6,9,14,0.55), rgba(6,9,14,0.82))', border: '1.5px solid rgba(255,255,255,0.08)' }} />
      {/* рельс */}
      <div style={{ position: 'absolute', left: x0, top: 58, width: W, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.14)' }} />
      <div style={{ position: 'absolute', left: cx, top: 56, width: x0 + W - cx, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${PAL.mint}, rgba(108,240,194,0.25))`, boxShadow: `0 0 18px ${PAL.mint}` }} />
      {/* мелкие риски */}
      {Array.from({ length: 49 }).map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + (i * W) / 48, top: i % 8 === 0 ? 44 : 50, width: 2, height: i % 8 === 0 ? 30 : 18, background: 'rgba(255,255,255,0.22)' }} />
      ))}
      {steps.map((s, si) => {
        const on = Math.abs(Math.log2(slow) - Math.log2(s)) < 0.5;
        if (steps.length > 7 && si % 2 === 1 && !on) return null; // длинная шкала (до 1024×) — подписи через одну
        return (
          <div key={s} style={{ position: 'absolute', left: pos(s) - 60, width: 120, top: 84, textAlign: 'center', fontSize: on ? 34 : 30, fontWeight: on ? 800 : 600, color: on ? PAL.mint : 'rgba(244,247,251,0.6)' }}>
            {s === 1 ? '1×' : `${s}×`}
          </div>
        );
      })}
      {/* курсор */}
      <div style={{ position: 'absolute', left: cx - 14, top: 22, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `20px solid ${PAL.mint}`, filter: `drop-shadow(0 0 8px ${PAL.mint})` }} />
      {/* подпись слева */}
      <div style={{ position: 'absolute', left: x0, top: -22, fontSize: 30, letterSpacing: 3, color: 'rgba(244,247,251,0.8)' }}>{real ? '▶ РЕАЛЬНАЯ' : '◀◀ МЕДЛЕННЕЕ'}</div>
      <div style={{ position: 'absolute', right: 1080 - x0 - W, top: -26, fontSize: 40, fontWeight: 800, color: real ? PAL.text : PAL.mint, textShadow: `0 0 16px ${real ? 'transparent' : 'rgba(108,240,194,0.6)'}` }}>
        {real ? '1×' : `×${Ntxt}`}
      </div>
      {/* мигающая точка записи */}
      <div style={{ position: 'absolute', left: x0 - 34, top: 50, width: 18, height: 18, borderRadius: 9, background: PAL.red, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25 }} />
    </div>
  );
};

/** Счётчик-прибор (справа сверху): подпись, крупные цифры, полосковый индикатор. */
export const Counter: React.FC<{ label: string; value: number; unit: string; digits?: number; max: number; x?: number; y?: number; accent?: string }> = ({
  label, value, unit, digits = 2, max, x = 600, y = 222, accent = PAL.mint,
}) => {
  const bars = 16;
  const lvl = clamp01(Math.log10(1 + value) / Math.log10(1 + max));
  const txt = value >= 100 ? Math.round(value).toLocaleString('ru-RU') : value.toFixed(digits).replace('.', ',');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 416, height: 150, ...glass, fontFamily: FONT_MONO, padding: '16px 22px', boxSizing: 'border-box' }}>
      <div style={{ fontSize: 22, letterSpacing: 3, color: 'rgba(244,247,251,0.65)' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 4 }}>
        <div style={{ fontSize: 60, fontWeight: 800, color: accent, textShadow: `0 0 18px ${accent}88`, fontVariantNumeric: 'tabular-nums' }}>{txt}</div>
        <div style={{ fontSize: 26, color: 'rgba(244,247,251,0.75)' }}>{unit}</div>
      </div>
      <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
        {Array.from({ length: bars }).map((_, i) => (
          <div key={i} style={{ width: 18, height: 10, borderRadius: 2, background: i / bars < lvl ? (i > bars * 0.75 ? PAL.amber : accent) : 'rgba(255,255,255,0.12)' }} />
        ))}
      </div>
    </div>
  );
};

/** Индикатор слева сверху: «замедление» крупно — дублирует шкалу и читается на телефоне. */
export const SpeedChip: React.FC<{ slow: number; x?: number; y?: number }> = ({ slow, x = 64, y = 222 }) => {
  const real = slow < 1.15;
  const s = snapPow2(slow);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 500, height: 150, ...glass, fontFamily: FONT_MONO, padding: '16px 22px', boxSizing: 'border-box' }}>
      <div style={{ fontSize: 22, letterSpacing: 3, color: 'rgba(244,247,251,0.65)' }}>ВРЕМЯ</div>
      <div style={{ fontSize: 60, fontWeight: 800, marginTop: 4, color: real ? PAL.text : PAL.mint, textShadow: real ? 'none' : '0 0 18px rgba(108,240,194,0.6)' }}>
        {real ? 'РЕАЛЬНОЕ' : `1/${s}`}
      </div>
      <div style={{ fontSize: 22, color: real ? PAL.amber : 'rgba(244,247,251,0.6)', marginTop: 2 }}>{real ? '▶ 1 сек = 1 сек' : `1 сек = ${s} сек`}</div>
    </div>
  );
};

/** Единая верхняя полоса-прибор (высота 120): слева «ВРЕМЯ 1/N», справа счётчик.
 * N берётся из того же slow, что и счётчик → цифры всегда согласованы (счётчик = base / N). */
export const TopStrip: React.FC<{ slow: number; label: string; base: number; unit: string; y?: number; digits?: number }> = ({ slow, label, base, unit, y = 214, digits = 2 }) => {
  const real = slow < 1.05;
  // в переходах N дробное (1/1,4) — так дробь и счётчик всегда совпадают
  const N = Math.abs(slow - Math.round(slow)) < 0.05 ? String(Math.round(slow)) : slow.toFixed(1).replace('.', ',');
  const v = base / slow;
  const lvl = clamp01(Math.log10(1 + v) / Math.log10(1 + base));
  const txt = v >= 100 ? Math.round(v).toLocaleString('ru-RU') : v.toFixed(digits).replace('.', ',');
  return (
    <div style={{ position: 'absolute', left: 64, top: y, width: 952, height: 124, ...glass, fontFamily: FONT_MONO, display: 'flex', alignItems: 'center', boxSizing: 'border-box', padding: '0 26px' }}>
      <div style={{ width: 400 }}>
        <div style={{ fontSize: 26, letterSpacing: 3, color: 'rgba(244,247,251,0.75)' }}>ВРЕМЯ</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <div style={{ fontSize: 54, fontWeight: 800, color: real ? PAL.text : PAL.mint, textShadow: real ? 'none' : '0 0 18px rgba(108,240,194,0.6)' }}>{real ? '1:1' : `1/${N}`}</div>
          <div style={{ fontSize: 28, color: real ? PAL.amber : 'rgba(244,247,251,0.8)' }}>{real ? 'РЕАЛЬНОЕ' : 'ЗАМЕДЛЕНО'}</div>
        </div>
      </div>
      <div style={{ width: 2, height: 84, background: 'rgba(108,240,194,0.35)', margin: '0 26px' }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 26, letterSpacing: 3, color: 'rgba(244,247,251,0.75)' }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 54, fontWeight: 800, color: PAL.mint, textShadow: `0 0 18px ${PAL.mint}88`, fontVariantNumeric: 'tabular-nums', minWidth: 170 }}>{txt}</div>
          <div style={{ display: 'flex', gap: 3 }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} style={{ width: 12, height: 30, borderRadius: 2, background: i / 10 < lvl ? (i > 7 ? PAL.amber : PAL.mint) : 'rgba(255,255,255,0.14)' }} />
            ))}
          </div>
          <div style={{ fontSize: 26, color: 'rgba(244,247,251,0.8)' }}>{unit}</div>
        </div>
      </div>
    </div>
  );
};

/** Плашка-вопрос с номером. appear 0..1. */
export const Question: React.FC<{ n?: number | string; text: string; sub?: string; appear: number; y?: number; subAppear?: number }> = ({ n, text, sub, appear, y = 400, subAppear = 1 }) => {
  if (appear <= 0.001) return null;
  const a = ease(appear);
  const chars = Math.round(text.length * clamp01(appear * 1.6));
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, appear * 4), transform: `scale(${popCurve(appear, 0.14)})`, transformOrigin: '50% 40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, ...glass, padding: '18px 30px 18px 18px', borderColor: 'rgba(108,240,194,0.6)' }}>
        {n !== undefined ? (
          <div style={{ width: 66, height: 66, borderRadius: 33, background: PAL.mint, color: '#06110d', fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 24px ${PAL.mint}aa` }}>{n}</div>
        ) : (
          <div style={{ width: 14 }} />
        )}
        <div style={{ fontFamily: FONT_PIX, fontWeight: LOOK === 'pixel' ? 700 : 800, fontSize: 46, color: PAL.text, letterSpacing: 1, whiteSpace: 'nowrap', maxWidth: 840 }}>
          {text.slice(0, chars)}
          <span style={{ opacity: 0 }}>{text.slice(chars)}</span>
        </div>
      </div>
      {sub ? (
        <div style={{ marginTop: 16, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 32, color: '#1a1205', background: PAL.amber, padding: '8px 20px', borderRadius: 10, opacity: ease(subAppear), transform: `scale(${0.9 + 0.1 * ease(subAppear)})`, boxShadow: `0 0 26px ${PAL.amber}88` }}>
          {sub}
        </div>
      ) : null}
    </div>
  );
};

/** Выноска: точка на детали → ломаная линия → подпись. */
export const Callout: React.FC<{ x: number; y: number; dx: number; dy: number; text: string; appear: number; color?: string; sub?: string }> = ({ x, y, dx, dy, text, appear, color = PAL.mint, sub }) => {
  if (appear <= 0.001) return null;
  const a = ease(appear);
  const ex = x + dx * a;
  const ey = Math.max(720, Math.min(1290, y + dy)); // подписи только в зоне объекта, не на HUD
  const right = dx >= 0;
  const lw = Math.max(text.length * 21, (sub ?? '').length * 17.5) + 40; // ширина подписи — чтобы не вылезать за край
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1080} height={1920}>
        <circle cx={x} cy={y} r={9 * a} fill="none" stroke={color} strokeWidth={3} />
        <circle cx={x} cy={y} r={4} fill={color} opacity={a} />
        <polyline points={`${x},${y} ${x + dx * 0.35 * a},${ey} ${ex},${ey}`} fill="none" stroke={color} strokeWidth={3} opacity={a} />
      </svg>
      <div style={{ position: 'absolute', top: ey - 30, left: Math.max(80, Math.min(1000 - lw, right ? ex + 8 : ex - 8 - lw)), width: lw, boxSizing: 'border-box', opacity: Math.min(1, appear * 4), transform: `scale(${popCurve(appear, 0.08)})`, transformOrigin: right ? '0 50%' : '100% 50%', fontFamily: FONT_MONO, ...glass, borderRadius: 10, borderColor: color, padding: '8px 16px', whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: PAL.text }}>{text}</div>
        {sub ? <div style={{ fontSize: 26, color, marginTop: 2, filter: 'brightness(1.25)' }}>{sub}</div> : null}
      </div>
    </>
  );
};

/** Крупное слово-удар («ТИК!»): вспышка с масштабом. k 0..1 жизнь. */
export const Punch: React.FC<{ text: string; k: number; x: number; y: number; color?: string; size?: number }> = ({ text, k, x, y, color = PAL.amber, size = 120 }) => {
  if (k <= 0 || k >= 1) return null;
  const s = 0.6 + 0.6 * ease(Math.min(1, k * 4)) - 0.1 * k;
  const o = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
  return (
    <div style={{ position: 'absolute', left: x - 300, top: y - size / 2, width: 600, textAlign: 'center', fontFamily: FONT_HEAD, fontWeight: 900, fontSize: size, color, opacity: o, transform: `scale(${s}) rotate(-6deg)`, textShadow: `0 0 30px ${color}, 0 6px 0 rgba(0,0,0,0.5)` }}>
      {text}
    </div>
  );
};

/** Финальная цифра. */
export const FinalFact: React.FC<{ big: string; line: string; sub?: string; appear: number; y?: number }> = ({ big, line, sub, appear, y = 1000 }) => {
  if (appear <= 0) return null;
  const a = ease(appear);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', opacity: Math.min(1, appear * 4), transform: `scale(${popCurve(appear, 0.16)})`, transformOrigin: '50% 100px' }}>
      <div style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 210, lineHeight: 1, color: PAL.mint, textShadow: `0 0 40px ${PAL.mint}99, 0 8px 0 rgba(0,0,0,0.45)` }}>{big}</div>
      <div style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 58, color: PAL.text, marginTop: 6, textShadow: '0 4px 14px rgba(0,0,0,0.8)' }}>{line}</div>
      {sub ? <div style={{ display: 'inline-block', marginTop: 20, fontFamily: FONT_MONO, fontWeight: 700, fontSize: 34, color: '#1a1205', background: PAL.amber, padding: '8px 20px', borderRadius: 10 }}>{sub}</div> : null}
    </div>
  );
};

/** Тонкая рамка-«видоискатель» и сетка — дух инженерной съёмки. */
export const Frame: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
    {[
      [48, 190, 1, 1],
      [1032, 190, -1, 1],
      [48, 1560, 1, -1],
      [1032, 1560, -1, -1],
    ].map(([x, y, sx, sy], i) => (
      <div key={i} style={{ position: 'absolute', left: sx > 0 ? x : x - 60, top: sy > 0 ? y : y - 60, width: 60, height: 60, borderLeft: sx > 0 ? `3px solid rgba(244,247,251,0.35)` : undefined, borderRight: sx < 0 ? `3px solid rgba(244,247,251,0.35)` : undefined, borderTop: sy > 0 ? `3px solid rgba(244,247,251,0.35)` : undefined, borderBottom: sy < 0 ? `3px solid rgba(244,247,251,0.35)` : undefined }} />
    ))}
  </AbsoluteFill>
);

/** КРУПНЫЙ ЦЕПЛЯЮЩИЙ ЗАГОЛОВОК в начале ролика: появляется в первые 0,3 с на долю, держится 2–3 с,
 * самый большой текст ролика (Unbounded 900, 70 px, до 4 строк по ≤ 17 знаков), «вбивается» с отдачей; подзаголовок — проверенная цифра. */
export const HookTitle: React.FC<{ lines: string[]; sub?: string; appear: number; subAppear?: number; y?: number; accentLine?: number }> = ({ lines, sub, appear, subAppear = 1, y = 330, accentLine = -1 }) => {
  if (appear <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', opacity: Math.min(1, appear * 5), transform: `scale(${popCurve(appear, 0.16)})`, transformOrigin: '50% 30%' }}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 70, lineHeight: 1.1, color: i === accentLine ? PAL.amber : PAL.text, textShadow: '6px 6px 0 rgba(0,0,0,0.65), 0 0 30px rgba(0,0,0,0.6)', letterSpacing: 1 }}>{l}</div>
      ))}
      {sub ? <div style={{ display: 'inline-block', marginTop: 22, fontFamily: FONT_MONO, fontWeight: 800, fontSize: 36, color: '#1a1205', background: PAL.amber, padding: '10px 22px', borderRadius: 4, boxShadow: '6px 6px 0 rgba(0,0,0,0.55)', transform: `scale(${popCurve(subAppear, 0.12)})`, opacity: Math.min(1, subAppear * 4) }}>{sub}</div> : null}
    </div>
  );
};

/** Кольцо-волна в точке контакта (на удар). */
export const ImpactRing: React.FC<{ f: number; at: number; x: number; y: number; color?: string; rMax?: number }> = ({ f, at, x, y, color = PAL.mint, rMax = 140 }) => {
  const r = ring(f, at, 9, rMax);
  if (!r) return null;
  return <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1080} height={1920}><circle cx={x} cy={y} r={r.r} fill="none" stroke={color} strokeWidth={r.w} opacity={r.o} /></svg>;
};
