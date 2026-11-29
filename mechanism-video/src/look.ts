// ПРЕСЕТ ОБЛИКА. 'pixel' (по умолчанию) — как в жанре: 3D рендерится в 270×480 и увеличивается ×4
// крупными пикселями, упрощённая палитра с дизерингом, тёмная обводка, яркие «игрушечные» цвета.
// 'smooth' — запасной: гладкое тёмное 3D с металлом, глубиной резкости и приглушённым золотом.
export type LookName = 'pixel' | 'smooth';
export const LOOK: LookName = 'pixel';

export const PIXEL = {
  cell: 3, // размер «пикселя» в кадре 1080: 3 → внутреннее 360×640 (4 → 270×480, грубее)
  levels: 5, // ступеней яркости на материал (тень / тон / свет / блик)
  dither: 0.2, // сила упорядоченного дизеринга Байера 4×4 (0..1)
  outline: 0.9, // тёмная обводка по краям деталей (0..1)
  saturation: 1.45, // доп. насыщенность после тонмаппинга
};

// Переопределения материалов для пиксельного пресета: яркие, менее зеркальные (металл с metalness 1
// в пикселях выглядит грязным — делаем «покрашенный металл»).
export const TOY: Record<string, Record<string, unknown>> = {
  bridge: { color: '#5a74d0', metalness: 0.35, roughness: 0.45 },
  plate: { color: '#171b46', metalness: 0.3, roughness: 0.5, envMapIntensity: 1.2 },
  brass: { color: '#ffc400', metalness: 0.3, roughness: 0.5, clearcoat: 0.6, rings: true },
  gold: { color: '#f0a800', metalness: 0.4, roughness: 0.45 },
  copper: { color: '#ff7a3d', metalness: 0.4, roughness: 0.35 },
  steel: { color: '#a3b6dc', metalness: 0.4, roughness: 0.45 },
  darkSteel: { color: '#8a98b8', metalness: 0.4, roughness: 0.4 },
  rhodium: { color: '#b9c6e0', metalness: 0.4, roughness: 0.4 },
  blued: { color: '#3d7bff', metalness: 0.3, roughness: 0.3, emissive: '#1a3cff', emissiveIntensity: 0.25 },
  ruby: { color: '#ff2a55', emissive: '#a0002a', emissiveIntensity: 0.5, transmission: 0 },
  dial: { color: '#ff6a3d', metalness: 0.1, roughness: 0.45 },
  plasticDark: { color: '#2b3a7a', roughness: 0.5 },
  plasticLight: { color: '#fff3d6', roughness: 0.45 },
  rubber: { color: '#ff8a2a', roughness: 0.7 },
  magnetN: { color: '#ff3b3b' },
  magnetS: { color: '#2f7bff' },
};

// Тун-свет пиксельного пресета: ступени тона, светлая кромка, тёмный контур граней.
export const TOON = {
  steps: [0.45, 0.7, 1.0, 1.3], // 4 тона от базового: тень / полутень / тон / свет
  rim: 0.95, // сила светлой кромки по краю детали (френель)
  rimColor: '#dff6ff',
  spec: 0.9, // жёсткий блик на металле (0 — нет)
  ink: '#080a1e', // цвет контура
  inkAngle: 28, // грань считается ребром, если угол между гранями больше (°)
};
