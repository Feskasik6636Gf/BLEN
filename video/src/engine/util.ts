// Мелкие помощники движка: шум, плавности, случайность с зерном.
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
export const easeOutBack = (t: number) => {
  t = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
/** прогресс 0..1 между кадрами a и b */
export const prog = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1e-6, b - a));
/** анимация значения по ключам [[кадр, значение], ...] с плавностью */
export const keys = (f: number, ks: [number, number][], ease: (t: number) => number = easeInOut) => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) {
    const [f0, v0] = ks[i];
    const [f1, v1] = ks[i + 1];
    if (f <= f1) return lerp(v0, v1, ease(prog(f, f0, f1)));
  }
  return ks[ks.length - 1][1];
};
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
/** плавный одномерный шум -1..1 */
export const noise1 = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(rnd(i + seed * 57.3), rnd(i + 1 + seed * 57.3), u) * 2 - 1;
};
/** мерцание свечи 0.82..1.0: два слоя шума + редкие «провалы» */
export const flicker = (frame: number, seed = 0) => {
  const a = noise1(frame * 0.21, seed);
  const b = noise1(frame * 0.63, seed + 9);
  const c = noise1(frame * 0.045, seed + 21);
  return clamp(0.92 + a * 0.045 + b * 0.025 + c * 0.03, 0.8, 1.02);
};
export const mix = (c1: string, c2: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1);
  const b = p(c2);
  const h = (v: number) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0');
  return '#' + h(lerp(a[0], b[0], t)) + h(lerp(a[1], b[1], t)) + h(lerp(a[2], b[2], t));
};
export const shade = (c: string, k: number) => (k >= 0 ? mix(c, '#fff1d6', k) : mix(c, '#1a0a04', -k));
export const W = 1080;
export const H = 1920;
export const FPS = 30;
/* 16:9: экран 1920×1080 — окно в «мир» из вертикального движка (W×H = 1080×1920). Мир центрован: SHIFT слева и справа,
   по вертикали окно начинается с VY (пол кукол y≈1650 → экран 1650−VY). */
export const SW = 1920;
export const SH = 1080;
export const SHIFT = 420;
export const VY = 620;
export const OX = 960;
export const OY = 594; // 55 % высоты — точка, вокруг которой камера наезжает
/** камера: поставить точку мира (px,py) в точку (960, ty) экрана при наезде z */
export const focusAt = (px: number, py: number, z: number, ty = 540, tx = 960) => ({x: OX + z * (px + SHIFT - OX) - tx, y: OY + z * (py - VY - OY) - ty, z});
