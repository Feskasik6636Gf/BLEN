// Время ролика и «время механизма».
// slowKeys: [кадр, во сколько раз замедлено]. Между ключами — плавно в логарифме.
// tau(frame) — сколько секунд РЕАЛЬНОГО времени механизма прошло к кадру.
export type SlowKey = [number, number];

export const FPS = 30;

const smooth = (x: number) => x * x * (3 - 2 * x);

export function slowAt(keys: SlowKey[], f: number): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, s0] = keys[i];
    const [f1, s1] = keys[i + 1];
    if (f >= f0 && f <= f1) {
      const u = f1 === f0 ? 1 : smooth((f - f0) / (f1 - f0));
      return Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * u);
    }
  }
  return keys[keys.length - 1][1];
}

/** Готовит таблицу tau для каждого кадра (интеграл 1/slow). */
export function makeTau(keys: SlowKey[], frames: number, fps = FPS) {
  const tau = new Float64Array(frames + 2);
  for (let f = 1; f < frames + 2; f++) tau[f] = tau[f - 1] + 1 / fps / slowAt(keys, f - 0.5);
  return (f: number) => {
    const i = Math.max(0, Math.min(frames, Math.floor(f)));
    const fr = f - i;
    return tau[i] + (tau[i + 1] - tau[i]) * fr;
  };
}

/** Значение «ступенькой» для шкалы: ближайшая степень двойки. */
export const snapPow2 = (s: number) => Math.pow(2, Math.round(Math.log2(Math.max(1, s))));

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
/** 0→1 на отрезке кадров [a,b] с плавностью. */
export const ramp = (f: number, a: number, b: number) => ease((f - a) / (b - a));
/** окно: появляется на [a, a+d], держится, исчезает на [b-d, b]. */
export const win = (f: number, a: number, b: number, d = 8) =>
  Math.min(ramp(f, a, a + d), 1 - ramp(f, b - d, b));
