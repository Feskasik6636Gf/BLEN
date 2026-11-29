import * as THREE from 'three';

// Процедурная геометрия. Все функции чистые и кэшируются по ключу параметров.
const gcache = new Map<string, THREE.BufferGeometry>();
export function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  if (!gcache.has(key)) gcache.set(key, make());
  return gcache.get(key) as T;
}

const circlePath = (r: number, n = 48, cx = 0, cy = 0) => {
  const p = new THREE.Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, true);
  return p;
};

export type GearOpts = {
  teeth: number;
  r: number; // радиус по вершинам зубьев
  toothH?: number; // высота зуба
  bore?: number; // отверстие под ось
  spokes?: number; // 0 = сплошное колесо
  rim?: number; // ширина обода (для спиц)
  hub?: number; // радиус ступицы
  spokeW?: number;
  profile?: 'gear' | 'escape' | 'ratchet';
};

/** Контур шестерни/храпового/анкерного колеса с окнами между спицами. */
export function gearShape(o: GearOpts) {
  const { teeth: n, r, toothH = r * 0.09, bore = r * 0.08, spokes = 0, rim = r * 0.14, hub = r * 0.2, spokeW = r * 0.1, profile = 'gear' } = o;
  const s = new THREE.Shape();
  const rr = r - toothH;
  const step = (Math.PI * 2) / n;
  for (let i = 0; i < n; i++) {
    const a = i * step;
    if (profile === 'gear') {
      // трапеция со скруглением: 0.0 корень → 0.18 вершина → 0.5 вершина → 0.68 корень
      const pts: [number, number][] = [
        [0, rr],
        [0.12, rr + toothH * 0.55],
        [0.2, r],
        [0.42, r],
        [0.5, rr + toothH * 0.55],
        [0.62, rr],
      ];
      pts.forEach(([u, rad], k) => {
        const x = Math.cos(a + u * step) * rad;
        const y = Math.sin(a + u * step) * rad;
        if (i === 0 && k === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      });
    } else if (profile === 'escape') {
      // «клубный» зуб анкерного колеса: наклонный, с площадкой
      const pts: [number, number][] = [
        [0, rr],
        [0.55, r * 0.985],
        [0.72, r],
        [0.7, rr + toothH * 0.35],
        [0.95, rr],
      ];
      pts.forEach(([u, rad], k) => {
        const x = Math.cos(a + u * step) * rad;
        const y = Math.sin(a + u * step) * rad;
        if (i === 0 && k === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      });
    } else {
      // храповик: пила
      const pts: [number, number][] = [
        [0, rr],
        [0.85, r],
        [0.86, rr],
      ];
      pts.forEach(([u, rad], k) => {
        const x = Math.cos(a + u * step) * rad;
        const y = Math.sin(a + u * step) * rad;
        if (i === 0 && k === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      });
    }
  }
  s.closePath();
  s.holes.push(circlePath(bore, 24));
  if (spokes > 0) {
    const rIn = hub;
    const rOut = rr - rim;
    const seg = (Math.PI * 2) / spokes;
    for (let k = 0; k < spokes; k++) {
      const h = new THREE.Path();
      const a0 = k * seg + spokeW / rOut / 1.0;
      const a1 = (k + 1) * seg - spokeW / rOut / 1.0;
      const b0 = k * seg + spokeW / rIn / 1.0;
      const b1 = (k + 1) * seg - spokeW / rIn / 1.0;
      if (b1 <= b0) continue;
      h.moveTo(Math.cos(b0) * rIn, Math.sin(b0) * rIn);
      const N = 16;
      for (let j = 0; j <= N; j++) {
        const a = a0 + ((a1 - a0) * j) / N;
        h.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      }
      for (let j = 0; j <= 6; j++) {
        const a = b1 - ((b1 - b0) * j) / 6;
        h.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      }
      h.closePath();
      s.holes.push(h);
    }
  }
  return s;
}

export function extrude(shape: THREE.Shape, depth: number, bevel = depth * 0.12, curveSegments = 6) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 2,
    curveSegments,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

export function gearGeo(o: GearOpts, depth: number) {
  return cached(`gear:${JSON.stringify(o)}:${depth}`, () => extrude(gearShape(o), depth));
}

/** Плоская спираль Архимеда (волосок баланса, заводная пружина). */
export function spiralCurve(r0: number, r1: number, turns: number, z = 0) {
  const pts: THREE.Vector3[] = [];
  const N = Math.max(60, Math.round(turns * 90));
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * turns * Math.PI * 2;
    const r = r0 + (r1 - r0) * t;
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
  }
  return new THREE.CatmullRomCurve3(pts);
}

/** Винтовая линия (пружина сжатия, катушка). */
export function helixCurve(r: number, length: number, turns: number) {
  const pts: THREE.Vector3[] = [];
  const N = Math.round(turns * 40);
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, (t - 0.5) * length));
  }
  return new THREE.CatmullRomCurve3(pts);
}

/** Треугольник Рело (ротор Ванкеля и т.п.). */
export function reuleauxShape(r: number) {
  const s = new THREE.Shape();
  const P = [0, 1, 2].map((k) => new THREE.Vector2(Math.cos((k * 2 * Math.PI) / 3 + Math.PI / 2) * r, Math.sin((k * 2 * Math.PI) / 3 + Math.PI / 2) * r));
  const side = P[0].distanceTo(P[1]);
  for (let k = 0; k < 3; k++) {
    const c = P[(k + 2) % 3];
    const a0 = Math.atan2(P[k].y - c.y, P[k].x - c.x);
    const a1 = Math.atan2(P[(k + 1) % 3].y - c.y, P[(k + 1) % 3].x - c.x);
    const N = 20;
    let d = a1 - a0;
    while (d < 0) d += Math.PI * 2;
    if (d > Math.PI) d -= Math.PI * 2;
    for (let j = 0; j <= N; j++) {
      const a = a0 + (d * j) / N;
      const x = c.x + Math.cos(a) * side;
      const y = c.y + Math.sin(a) * side;
      if (k === 0 && j === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
  }
  return s;
}

/** Кулачок: окружность со смещённым «носом». */
export function camShape(r: number, lift: number) {
  const s = new THREE.Shape();
  const N = 96;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k = Math.pow(Math.max(0, Math.cos(a)), 3);
    const rad = r + lift * k;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.holes.push(circlePath(r * 0.25));
  return s;
}

/** Анкерная вилка: перекладина, два рожка с палетами вверх (+Y, к анкерному колесу),
 * хвост вниз (−Y, к балансу). Центр — ось вилки. */
export function palletForkShape(span: number, tail: number, hornY = span * 0.6) {
  const s = new THREE.Shape();
  const w = span * 0.16;
  const P: [number, number][] = [
    [-span * 1.04, hornY], [-span * 0.8, hornY], [-span * 0.78, w], [span * 0.78, w], [span * 0.8, hornY], [span * 1.04, hornY],
    [span, -w * 0.6], [w * 0.7, -w * 0.6], [w * 0.45, -tail], [w * 1.0, -tail - w * 0.7], [-w * 1.0, -tail - w * 0.7],
    [-w * 0.45, -tail], [-w * 0.7, -w * 0.6], [-span, -w * 0.6],
  ];
  P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  s.holes.push(circlePath(w * 0.35, 16));
  return s;
}

/** Профиль тела вращения → Lathe с вырезом (thetaLength < 2π = «разрез»). */
export function latheGeo(key: string, profile: [number, number][], cut = 0, segments = 96) {
  return cached(`lathe:${key}:${cut}`, () => {
    const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, segments, cut * Math.PI * 2 * 0.5, Math.PI * 2 * (1 - cut));
    g.computeVertexNormals();
    return g;
  });
}

/** Детерминированный генератор случайных чисел (одинаковые кадры при каждом рендере). */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Обод шестерни: зубья + кольцо до (корень − rim). Полной толщины, с фаской. */
export function rimGeo(o: GearOpts, depth: number) {
  return cached(`rim:${JSON.stringify(o)}:${depth}`, () => {
    const base = gearShape({ ...o, spokes: 0 });
    base.holes = [];
    const rr = o.r - (o.toothH ?? o.r * 0.09);
    const inner = rr - (o.rim ?? o.r * 0.14);
    const h = new THREE.Path();
    h.absarc(0, 0, Math.max(inner, (o.bore ?? o.r * 0.08) * 1.2), 0, Math.PI * 2, true);
    base.holes.push(h);
    return extrude(base, depth, depth * 0.14, 8);
  });
}
