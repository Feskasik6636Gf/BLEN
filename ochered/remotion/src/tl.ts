// Таймлайн: v — секунда голоса = секунда ролика (пауз-вставок нет). words.json — слова голоса [начало, конец, слово].
import WORDS_RAW from "./words.json";
export const FPS = 30;
export type Gap = { at: number; len: number; clip?: string };
export const GAPS: Gap[] = [];
const W0 = WORDS_RAW as [number, number, string][];
export const VOICE_END = W0.length ? W0[W0.length - 1][1] : 60;
export const OUTRO = 1.6;
export const os = (v: number) => v + GAPS.reduce((s, g) => s + (v >= g.at - 1e-6 ? g.len : 0), 0);
export const TOTAL_SEC = os(VOICE_END) + OUTRO;
export const fr = (sec: number) => Math.round(sec * FPS);
export const TOTAL = fr(TOTAL_SEC);
export const WORDS = W0;
const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-я0-9%]/g, "");
// секунда голоса, когда звучит слово (начинается с word), ближайшее к near
export const wt = (word: string, near: number, end = false): number => {
  const n = norm(word);
  let best = -1, bd = 1e9;
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i];
    if (w[0] < near - 6) continue;
    if (w[0] > near + 6) break;
    if (norm(w[2]).startsWith(n)) { const d = Math.abs(w[0] - near); if (d < bd) { bd = d; best = i; } }
  }
  if (best < 0) return near;
  return end ? WORDS[best][1] : WORDS[best][0];
};
export const wordsIn = (v0: number, v1: number) => WORDS.filter((w) => w[0] >= v0 - 0.02 && w[0] < v1 - 0.02);
