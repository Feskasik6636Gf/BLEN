// ОТДАЧА («juice») — общие функции. Каждое появление и действие получает отдачу по важности события.
// Числа (style.md, таблица «Отдача»):
//   pop:   пружинный влёт 0 → 1.12…1.16 → 0.97 → 1.0 за ~0,33 с (10 кадров при 30 к/с)
//   shake: сдвиг кадра 2–6 px, 3–5 кадров, экспоненциальное затухание (τ ≈ 1,5 кадра)
//   punch: импульс 1 → 0 за ~6 кадров (наезд камеры, «вдавливание» соседей, вспышка)
//   ring:  кольцо-волна в точке контакта: радиус 0 → 140 px, толщина 10 → 0, 8–10 кадров
export type Strength = 'small' | 'medium' | 'big';
export const STRENGTH: Record<Strength, { px: number; frames: number; over: number }> = {
  small: { px: 2, frames: 3, over: 0.08 }, // мелочь: выноска, восьмая доля
  medium: { px: 4, frames: 4, over: 0.12 }, // вопрос, разлёт, щелчок рычага
  big: { px: 6, frames: 5, over: 0.16 }, // главный удар («ЩЁЛК»), финальная цифра
};

/** Пружинный масштаб по прогрессу появления a ∈ 0..1 (окно ~10 кадров): 0 → ~1.14 → ~0.97 → 1. */
export function popCurve(a: number, over = 0.14) {
  if (a <= 0) return 0;
  const k = over / 0.14;
  return 1 - Math.exp(-6 * a) * Math.cos(10 * a) * (1 + (k - 1) * 0.5) + (a >= 1 ? 0 : 0);
}
/** pop() по кадрам: появление в кадре at, длительность d кадров. */
export const pop = (f: number, at: number, d = 10, s: Strength = 'medium') => popCurve(Math.min(1.6, (f - at) / d), STRENGTH[s].over);

/** Импульс 1 → 0 (для наезда камеры, вдавливания, вспышки). */
export const punch = (f: number, at: number, life = 6) => (f < at ? 0 : Math.exp(-(f - at) / (life / 3)));

/** Шейк кадра: сумма затухающих толчков по списку событий. Возвращает [dx, dy] в пикселях. */
export function shake(f: number, hits: { at: number; s: Strength }[]): [number, number] {
  let x = 0, y = 0;
  for (const h of hits) {
    const d = f - h.at;
    const { px, frames } = STRENGTH[h.s];
    if (d < 0 || d > frames + 2) continue;
    const e = Math.exp(-d / 1.5);
    x += px * e * Math.sin(d * 2.7 + h.at);
    y += px * e * Math.cos(d * 3.3 + h.at * 0.7);
  }
  return [x, y];
}

/** Кольцо-волна: радиус и прозрачность для SVG <circle>. */
export const ring = (f: number, at: number, life = 9, rMax = 140) => {
  const t = (f - at) / life;
  if (t < 0 || t > 1) return null;
  return { r: rMax * (1 - Math.pow(1 - t, 3)), w: 10 * (1 - t), o: 1 - t };
};

/** Сетка бита: кадр доли n (восьмые — n/2). */
export const beatFrame = (n: number, bpm = 112.5, offset = 0, fps = 30) => Math.round(offset * fps + (n * 60 * fps) / bpm);
/** Привязать кадр к ближайшей восьмой. */
export const snap8 = (f: number, bpm = 112.5, fps = 30) => { const e = (60 * fps) / bpm / 2; return Math.round(Math.round(f / e) * e); };
