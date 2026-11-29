import * as THREE from 'three';
import { LOOK, TOY, TOON } from '../look';

// Палитра материалов стиля. Всё MeshPhysical — отражает окружение (RoomEnvironment).
// Металлы без окружения выглядят чёрными: Studio обязателен.
export const PAL = {
  bg0: LOOK === 'pixel' ? '#0e1230' : '#06080d',
  bg1: LOOK === 'pixel' ? '#1b2150' : '#1b2638',
  mint: '#6CF0C2', // главный акцент HUD
  amber: '#FFB547', // энергия / удар / «ТИК»
  cyan: '#4FC3FF', // фаза 1 (блок/впуск)
  violet: '#9B8CFF', // фаза 3 (покой/выпуск)
  red: '#FF5A5F',
  text: '#F4F7FB',
};

type M = THREE.Material;
const cache = new Map<string, M>();

/** Карта ступеней тона для MeshToonMaterial (Nearest — без сглаживания между ступенями). */
let gradTex: THREE.DataTexture | null = null;
export function toonGradient() {
  if (gradTex) return gradTex;
  const st = TOON.steps;
  const data = new Uint8Array(st.length * 4);
  st.forEach((v, i) => { const k = Math.min(255, (v / 1.3) * 255); data.set([k, k, k, 255], i * 4); });
  gradTex = new THREE.DataTexture(data, st.length, 1, THREE.RGBAFormat);
  gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter;
  gradTex.needsUpdate = true;
  return gradTex;
}

/** Тун-материал: 4 тона + светлая кромка (френель) + жёсткий блик для металла. */
export function toonMat(p: { color?: any; emissive?: any; emissiveIntensity?: number; map?: THREE.Texture | null; metal?: boolean; transparent?: boolean; opacity?: number; rim?: number }) {
  const m = new THREE.MeshToonMaterial({
    color: p.color ?? '#ffffff', gradientMap: toonGradient(), emissive: p.emissive ?? '#000000', emissiveIntensity: p.emissiveIntensity ?? 1,
    map: p.map ?? null, transparent: p.transparent ?? false, opacity: p.opacity ?? 1,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, // контур-линии поверх граней без пунктира
  });
  const rim = p.rim ?? TOON.rim;
  const spec = p.metal ? TOON.spec : 0;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.rimK = { value: rim };
    sh.uniforms.rimC = { value: new THREE.Color(TOON.rimColor) };
    sh.uniforms.specK = { value: spec };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float rimK; uniform vec3 rimC; uniform float specK;')
      .replace('#include <opaque_fragment>', `
        vec3 Vd = normalize(vViewPosition);
        float fr = 1.0 - clamp(dot(normalize(normal), Vd), 0.0, 1.0);
        outgoingLight *= 1.15; // ступени тона от базового
        outgoingLight += rimC * step(0.6, fr) * rimK * 0.6;
        vec3 Ld = normalize(vec3(-0.35, 0.6, 0.72));
        vec3 Hh = normalize(Ld + Vd);
        outgoingLight += vec3(1.0) * step(0.965, dot(normalize(normal), Hh)) * specK;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `toon:${rim}:${spec}`;
  return m;
}

const METALS = new Set(['brass', 'gold', 'copper', 'steel', 'darkSteel', 'rhodium', 'blued']);
const mk = (key: string, p: THREE.MeshPhysicalMaterialParameters): M => {
  if (!cache.has(key)) {
    const q: any = LOOK === 'pixel' && TOY[key] ? { ...p, ...(TOY[key] as any) } : p;
    const toon = LOOK === 'pixel' && !(q.transmission > 0.5);
    const { rings, ...qq } = q;
    cache.set(key, toon ? toonMat({ color: q.color, emissive: q.emissive, emissiveIntensity: q.emissiveIntensity, map: rings ? wheelRings() : q.map, metal: METALS.has(key) }) : new THREE.MeshPhysicalMaterial(qq));
  }
  return cache.get(key)!;
};

/** Перляж (часовая «чешуя» из кругов) — процедурная текстура для платин и мостов. */
let perlageTex: THREE.Texture | null = null;
export function perlage() {
  if (perlageTex) return perlageTex;
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d')!;
  x.fillStyle = '#808080';
  x.fillRect(0, 0, 1024, 1024);
  const step = 44;
  for (let j = 0; j < 1024 / step + 2; j++)
    for (let i = 0; i < 1024 / step + 2; i++) {
      const cx = i * step + (j % 2) * step * 0.5;
      const cy = j * step * 0.8;
      const g = x.createRadialGradient(cx, cy, 2, cx, cy, step * 0.75);
      g.addColorStop(0, '#9a9a9a');
      g.addColorStop(0.55, '#787878');
      g.addColorStop(0.8, '#a4a4a4');
      g.addColorStop(1, '#707070');
      x.fillStyle = g;
      x.beginPath();
      x.arc(cx, cy, step * 0.75, 0, Math.PI * 2);
      x.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.6, 2.6);
  perlageTex = t;
  return t;
}

/** Отделка платин: 'cotes' — концентрические круги, 'geneva' — женевские полосы, 'perlage' — перляж. */
const finishCache = new Map<string, THREE.Texture>();
export function finishTex(kind: 'cotes' | 'geneva' | 'perlage') {
  if (kind === 'perlage') return perlage();
  if (finishCache.has(kind)) return finishCache.get(kind)!;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d')!;
  x.fillStyle = '#b0b0b0';
  x.fillRect(0, 0, 512, 512);
  if (kind === 'cotes') {
    for (let r = 8; r < 380; r += 16) {
      x.strokeStyle = (r / 16) % 2 ? '#c8c8c8' : '#9a9a9a';
      x.lineWidth = 8;
      x.beginPath(); x.arc(256, 256, r, 0, Math.PI * 2); x.stroke();
    }
  } else {
    for (let i = -512; i < 1024; i += 36) {
      const g = x.createLinearGradient(i, 0, i + 36, 0);
      g.addColorStop(0, '#6c6c6c'); g.addColorStop(0.5, '#b0b0b0'); g.addColorStop(1, '#6c6c6c');
      x.fillStyle = g;
      x.save(); x.translate(256, 256); x.rotate(-0.5); x.translate(-256, -256); x.fillRect(i, -300, 36, 1200); x.restore();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  finishCache.set(kind, t);
  return t;
}

/** Круговые насечки на полотне колеса: кольца вокруг центра детали (UV = локальные XY). */
let ringTex: THREE.Texture | null = null;
export function wheelRings() {
  if (ringTex) return ringTex;
  const t = finishTex('cotes').clone();
  t.offset.set(0.5, 0.5);
  t.repeat.set(1, 1);
  t.needsUpdate = true;
  ringTex = t;
  return t;
}

export const MAT = {
  bridge: () => mk('bridge', { color: '#9aa6bd', metalness: 0.9, roughness: 0.4, map: finishTex('geneva') }),
  plate: () => mk('plate', { color: '#5d6675', metalness: 0.9, roughness: 0.45, roughnessMap: perlage(), map: LOOK === 'pixel' ? finishTex('cotes') : perlage(), clearcoat: 0.3, envMapIntensity: 1.8 }),
  brass: () => mk('brass', { color: '#d9ae5c', metalness: 1, roughness: 0.34, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
  gold: () => mk('gold', { color: '#f0c46a', metalness: 1, roughness: 0.18 }),
  copper: () => mk('copper', { color: '#d77b4a', metalness: 1, roughness: 0.3 }),
  steel: () => mk('steel', { color: '#c9d1db', metalness: 1, roughness: 0.32 }),
  darkSteel: () => mk('darkSteel', { color: '#5b6573', metalness: 1, roughness: 0.38 }),
  rhodium: () => mk('rhodium', { color: '#8e98a6', metalness: 0.95, roughness: 0.42 }),
  blued: () => mk('blued', { color: '#2f4fd0', metalness: 1, roughness: 0.25, clearcoat: 1 }),
  ruby: () =>
    mk('ruby', { color: '#d0122f', metalness: 0, roughness: 0.04, clearcoat: 1, emissive: '#5a0010', emissiveIntensity: 0.6, transmission: 0.25, thickness: 0.2, ior: 1.76 }),
  glass: () =>
    mk('glass', { color: '#dff3ff', metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.15, ior: 1.5, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false }),
  plasticDark: () => mk('plasticDark', { color: '#1c2330', metalness: 0, roughness: 0.55, clearcoat: 0.3 }),
  plasticLight: () => mk('plasticLight', { color: '#e9edf2', metalness: 0, roughness: 0.45, clearcoat: 0.2 }),
  rubber: () => mk('rubber', { color: '#111318', metalness: 0, roughness: 0.9 }),
  dial: () => mk('dial', { color: '#18212f', metalness: 0.6, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }),
  lume: () => mk('lume', { color: '#d9fff0', emissive: PAL.mint, emissiveIntensity: 1.2, roughness: 0.4 }),
  magnetN: () => mk('magnetN', { color: '#e0464b', metalness: 0.2, roughness: 0.35, clearcoat: 0.6 }),
  magnetS: () => mk('magnetS', { color: '#3f7ee8', metalness: 0.2, roughness: 0.35, clearcoat: 0.6 }),
  cell: () => mk('cell', { color: '#ff9fb0', roughness: 0.3, transmission: 0.5, thickness: 0.5, clearcoat: 1, transparent: true, opacity: 0.85 }),
  liquid: () => mk('liquid', { color: '#4fc3ff', roughness: 0.05, transmission: 0.6, thickness: 0.4, transparent: true, opacity: 0.8 }),
};

/** Светящийся материал для фаз/подсветки: цвет и сила меняются каждый кадр — НЕ кэшируем общий. */
export function glowMat(color: string, intensity: number) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4, toneMapped: false });
}

/** Подсветка фазы: смешивает базовый цвет с цветом фазы по k (0..1). */
export function phaseColor(base: string, phase: string, k: number) {
  return new THREE.Color(base).lerp(new THREE.Color(phase), Math.max(0, Math.min(1, k)));
}
