// Стиль лонгов канала, освежённый (20.11.2026): та же тёмно-синяя база и голубой акцент, но глубже и «дороже» —
// чёрно-синий космос с мягкими пятнами света, глубокое свечение (deep glow) у текста, лёгкая хроматическая аберрация,
// световые блики (light sweep), стеклянные карточки с подсветкой снизу. Переходы спокойные: наплыв фокуса, проезд вглубь.
import { Easing } from "remotion";

export const C = {
  white: "#f4f7ff",
  sub: "#9fb0d0",
  dim: "#5d6b88",
  blue: "#7db8ff",
  blue2: "#3f7bff",
  cyan: "#8fe3ff",
  claude: "#e07a55",
  red: "#ff4258",
  gold: "#ffcf5a",
  green: "#3fe08f",
  ink: "#05070f",
  glass: "rgba(18,24,44,0.62)",
  glassLine: "rgba(255,255,255,0.12)",
};

export const F = {
  sf: '"SF Pro Display", "Inter", sans-serif', // тонкие и обычные титры
  inter: '"Inter", "SF Pro Display", sans-serif', // жирные титры и цифры
  serif: '"Playfair Display", serif', // курсив-акцент (редко)
  mono: '"JetBrains Mono", monospace',
  bebas: '"Bebas Neue", sans-serif',
};

// медленный старт и долгое доплывание (90% движений)
export const soft = Easing.bezier(0.22, 1, 0.36, 1);
// спокойный переход: плавный разгон и плавное торможение
export const calm = Easing.bezier(0.45, 0, 0.15, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const back = Easing.bezier(0.34, 1.56, 0.64, 1);
export const accel = Easing.bezier(0.55, 0, 1, 0.45);

// глубокое свечение + хроматическая аберрация для белого текста
export const glowCA = (k = 1, col = "150,190,255") =>
  [
    `${-1.6 * k}px 0 0 rgba(255,40,90,${0.5 * Math.min(1, k)})`,
    `${1.6 * k}px 0 0 rgba(40,210,255,${0.5 * Math.min(1, k)})`,
    `0 0 ${14 * k}px rgba(${col},0.55)`,
    `0 0 ${42 * k}px rgba(${col},0.35)`,
    `0 0 ${110 * k}px rgba(${col},0.22)`,
  ].join(", ");
export const glow = (k = 1, col = "150,190,255") => [`0 0 ${14 * k}px rgba(${col},0.55)`, `0 0 ${42 * k}px rgba(${col},0.32)`, `0 0 ${100 * k}px rgba(${col},0.2)`].join(", ");
export const CAonly = (k = 1) => `${-1.5 * k}px 0 0 rgba(255,40,90,0.45), ${1.5 * k}px 0 0 rgba(40,210,255,0.45)`;
export const cardShadow = "0 40px 90px rgba(0,0,0,0.55), 0 10px 30px rgba(0,0,0,0.35)";
