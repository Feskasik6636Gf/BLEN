import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeOutBack, FPS} from './util';

/* Субтитры: по 2–3 слова, засечковый жирный шрифт цвета пергамента, активное слово — янтарное
   и чуть крупнее. Низ кадра, внутри безопасной зоны (y 1290…1440). */
export type Word = {w: string; s: number; e: number; line: number};

const WEAK = new Set(['a','an','the','of','in','on','to','and','but','or','at','for','with','by','as','is','was','that','your','you','i','my','his','her','their','from','into','than','then','so','if','when','who','not','no','it','its','this','these',
  'в', 'во', 'на', 'и', 'а', 'но', 'не', 'ни', 'как', 'к', 'ко', 'с', 'со', 'у', 'о', 'об', 'от', 'до', 'по', 'за', 'из', 'что', 'или', 'их', 'его', 'её', 'для', 'при', 'то', 'это']);
const POST = new Set(['же', 'бы', 'ли', 'ведь']); // частицы, которые держатся за предыдущее слово
const bare = (w: string) => w.toLowerCase().replace(/[^a-zа-яё]/g, '');

/** Режет слова на куски по 1–3 слова: по знакам препинания и паузам; кусок не кончается предлогом или союзом. */
export function chunkWords(words: Word[], maxChars = 24, maxWords = 4) {
  const out: Word[][] = [];
  let cur: Word[] = [];
  const len = (a: Word[]) => a.reduce((n, x) => n + x.w.length + 1, 0);
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const hard = prev && (prev.line !== w.line || /[.!?:…,;]$/.test(prev.w) || /[—–]$/.test(prev.w) || w.s - prev.e > 0.3);
    const full = (cur.length >= maxWords || len(cur) + w.w.length > maxChars) && !POST.has(bare(w.w));
    if (cur.length && (hard || full)) {
      let carry: Word[] = [];
      // служебное слово в конце куска уезжает в следующий (если это не конец фразы)
      if (!hard && cur.length > 1 && WEAK.has(bare(cur[cur.length - 1].w))) carry = [cur.pop() as Word];
      out.push(cur);
      cur = carry;
    }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out;
}

export const Subtitles: React.FC<{frame: number; words: Word[]; accent?: string[]; y?: number}> = ({frame, words, accent = [], y = 880}) => {
  const t = frame / FPS;
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  const idx = chunks.findIndex((c, i) => t >= c[0].s - 0.04 && t < (chunks[i + 1]?.[0].s ?? c[c.length - 1].e + 0.5) - 0.04);
  if (idx < 0) return null;
  const c = chunks[idx];
  if (t > c[c.length - 1].e + 0.22) return null;
  const k = easeOutBack(clamp((t - c[0].s + 0.04) / 0.12));
  const clean = (s: string) => s.replace(/\s[—–]$/, '').replace(/[,:;.!?]$/, '');
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 260, right: 260, top: y - 26, height: 140, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(10,4,2,0.78), rgba(10,4,2,0.42) 55%, transparent 100%)', filter: 'blur(14px)', opacity: clamp(k * 1.4)}} />
      <div style={{position: 'absolute', left: 120, right: 120, top: y, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 24px', transform: `scale(${0.9 + k * 0.1})`, opacity: clamp(k * 1.4)}}>
        {c.map((w, i) => {
          const on = t >= w.s - 0.03 && t < (c[i + 1]?.s ?? w.e + 0.4) - 0.03;
          const key = accent.includes(w.w.toLowerCase().replace(/[^a-zа-яё]/g, ''));
          return (
            <span
              key={i}
              style={{
                fontFamily: 'YihSerif',
                fontWeight: 800,
                fontSize: 72,
                lineHeight: 1.12,
                letterSpacing: 0.5,
                color: on ? '#FFC24A' : key ? '#FFE2A0' : '#FBEFD5',
                fontStyle: on ? 'italic' : 'normal',
                transform: `translateY(${on ? -5 : 0}px) scale(${on ? 1.04 : 1})`,
                display: 'inline-block',
                textShadow: '0 5px 0 #1a0a04, 4px 4px 0 #1a0a04, -4px 4px 0 #1a0a04, 4px -4px 0 #1a0a04, -4px -4px 0 #1a0a04, 5px 0 0 #1a0a04, -5px 0 0 #1a0a04, 0 -5px 0 #1a0a04, 0 0 14px rgba(10,4,2,1), 0 0 30px rgba(10,4,2,0.95), 0 0 56px rgba(10,4,2,0.85)',
              }}
            >
              {clean(w.w)}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
