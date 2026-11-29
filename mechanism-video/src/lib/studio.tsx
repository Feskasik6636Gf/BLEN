import React, { useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer, Bloom, DepthOfField, Vignette, Noise, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode, Effect, EffectAttribute, BlendFunction } from 'postprocessing';
import { LOOK, PIXEL } from '../look';
import { CamPose, applyPose, V3 } from './camera';
import { PAL } from './materials';
import { rng } from './geom';

/** Окружение для отражений металла + фон-градиент. Ставится один раз. */
export const Studio: React.FC<{ pose: CamPose; envIntensity?: number; bg?: [string, string] }> = ({ pose, envIntensity = LOOK === 'pixel' ? 1.0 : 0.55, bg = [PAL.bg1, PAL.bg0] }) => {
  const { gl, scene, camera } = useThree();
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  const bgTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 512;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(8, 200, 10, 8, 260, 420);
    g.addColorStop(0, bg[0]);
    g.addColorStop(1, bg[1]);
    x.fillStyle = g;
    x.fillRect(0, 0, 16, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [bg[0], bg[1]]);
  useLayoutEffect(() => {
    scene.environment = env;
    (scene as any).environmentIntensity = envIntensity;
    scene.background = bgTex;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.localClippingEnabled = true;
  }, [env, bgTex, envIntensity]);
  useLayoutEffect(() => {
    applyPose(camera as THREE.PerspectiveCamera, pose);
  });
  return null;
};

/** Свет: ключ сверху-слева с мягкими тенями, контровой мятный, тёплая заливка. */
export const Lights: React.FC<{ key?: number; rim?: string; fill?: string; target?: V3 }> = ({ rim = PAL.mint, fill = '#ffcf9a' }) => (
  <>
    <ambientLight intensity={LOOK === 'pixel' ? 0.12 : 0.15} />
    {LOOK === 'pixel' ? <hemisphereLight args={['#fff4d8', '#1b2150', 0.2]} /> : null}
    {/* точечный ключ с затуханием: освещённость меняется ВДОЛЬ плоской грани → тун даёт полосы 3–4 тонов, а не одну заливку */}
    {LOOK === 'pixel' ? <pointLight position={[-2.6, 3.2, 3.6]} intensity={38} decay={2} color="#fff1d6" /> : null}
    <directionalLight
      position={LOOK === 'pixel' ? [-6, 7, 3.5] : [-3, 5, 6]}
      intensity={LOOK === 'pixel' ? 0.8 : 1.4}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-4}
      shadow-camera-right={4}
      shadow-camera-top={4}
      shadow-camera-bottom={-4}
      shadow-bias={-0.0004}
      shadow-radius={6}
    />
    <directionalLight position={[4, -1, -3]} intensity={LOOK === 'pixel' ? 1.6 : 1.0} color={LOOK === 'pixel' ? '#7fd8ff' : rim} />
    <directionalLight position={[-4, 2, -2]} intensity={0.9} color="#cfe0ff" />
    <directionalLight position={[3, 1, 5]} intensity={0.5} color={fill} />
  </>
);

/** Пылинки в воздухе — дают глубину и боке на расфокусе. */
export const Dust: React.FC<{ count?: number; spread?: number; t: number; center?: V3 }> = ({ count = 120, spread = 6, t, center = [0, 0, 0] }) => {
  const geo = useMemo(() => {
    const R = rng(42);
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (R() - 0.5) * spread;
      p[i * 3 + 1] = (R() - 0.5) * spread * 1.6;
      p[i * 3 + 2] = (R() - 0.5) * spread;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, [count, spread]);
  const mat = useMemo(() => new THREE.PointsMaterial({ color: '#cfe8ff', size: 0.018, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }), []);
  return <points geometry={geo} material={mat} position={[center[0] + Math.sin(t * 0.07) * 0.2, center[1] + t * 0.02, center[2]]} />;
};

// Пиксель-арт: кадр выбирается по ячейкам cell×cell (внутреннее разрешение 1080/cell × 1920/cell),
// цвет ячейки = центр ячейки → крупные пиксели без сглаживания (nearest). Затем насыщенность,
// тёмная обводка там, где соседняя ячейка сильно отличается, и упрощённая палитра с дизерингом Байера 4×4.
const PIXEL_FRAG = /* glsl */ `
uniform float cell; uniform float levels; uniform float dither; uniform float outline; uniform float sat; uniform float nearZ; uniform float farZ;
float bayer(vec2 p){ int x=int(mod(p.x,4.0)); int y=int(mod(p.y,4.0)); int i=x+y*4;
  float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
  for(int k=0;k<16;k++){ if(k==i) return m[k]/16.0-0.5; } return 0.0; }
vec2 cuv(vec2 c){ return clamp((c+0.5)*cell/resolution,0.0,1.0); }
float linZ(float d){ return (nearZ*farZ)/(farZ-d*(farZ-nearZ)); }
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor){
  vec2 c=floor(uv*resolution/cell);
  vec3 col=texture2D(inputBuffer,cuv(c)).rgb;
  float d0=readDepth(cuv(c));
  bool bg=d0>0.9999;
  float L=dot(col,vec3(0.299,0.587,0.114));
  col=clamp(mix(vec3(L),col,sat),0.0,1.0);
  if(!bg){
    // 5 ступеней яркости на материал (тень / тон / свет / блик), дизер только в переходах
    if(levels>0.5){ float q=floor(L*levels+0.5+bayer(c)*dither*(1.0-smoothstep(0.55,0.75,L)))/levels;
    col=clamp(col*(q/max(L,0.02)),0.0,1.0); }
    // обводка только по скачку глубины (силуэты), без пунктира внутри деталей
    float z0=linZ(d0); float e=0.0;
    vec2 o[4]; o[0]=vec2(1.,0.); o[1]=vec2(-1.,0.); o[2]=vec2(0.,1.); o[3]=vec2(0.,-1.);
    for(int k=0;k<4;k++){
      float dn=readDepth(cuv(c+o[k]));
      if(dn>0.9999 || readDepth(cuv(c+o[k]*2.0))>0.9999) e=1.0; // силуэт на фоне — 2 px
      else if(linZ(dn)-z0>0.006*z0) e=1.0; // ступени и рёбра внутри детали
    }
    // тень уходит в тёмно-синий (сдвиг оттенка), а не в «тот же цвет, только темнее»
    col=mix(col, vec3(0.0116,0.0137,0.0595), smoothstep(0.42,0.12,L)*0.6); // #1C1F45 в ЛИНЕЙНОМ пространстве (буфер эффекта линейный)
    col=mix(col,vec3(0.0024,0.0030,0.0129),e*outline); // #080A1E линейный
    col=max(col,vec3(0.0044,0.0060,0.0296)); // пол #0E1230 линейный (было 0.055/0.07/0.19 = sRGB-значения, в выводе это L≈0.3 — вся тьма деталей поднималась в голубую пастель) // никаких чисто чёрных провалов — тёмно-синий пол
  }
  outputColor=vec4(col,1.0);
}`;
class PixelArtEffect extends Effect {
  constructor(o: typeof PIXEL) {
    super('PixelArt', PIXEL_FRAG, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH,
      uniforms: new Map<string, THREE.Uniform>([
        ['cell', new THREE.Uniform(o.cell)], ['levels', new THREE.Uniform(o.levels)], ['dither', new THREE.Uniform(o.dither)],
        ['outline', new THREE.Uniform(o.outline)], ['sat', new THREE.Uniform(o.saturation)], ['nearZ', new THREE.Uniform(0.01)], ['farZ', new THREE.Uniform(200)],
      ]),
    });
  }
}
export const PixelArt: React.FC<{ opts?: Partial<typeof PIXEL> }> = ({ opts }) => {
  const eff = useMemo(() => new PixelArtEffect({ ...PIXEL, ...(opts ?? {}) }), [JSON.stringify(opts ?? {})]);
  return <primitive object={eff} />;
};

/** Постобработка. pixel: свечение → тонмаппинг → пиксель-арт (без DOF и зерна — в жанре кадр резкий).
 * smooth: DOF по точке фокуса, свечение, ACES, виньетка, зерно. */
export const Post: React.FC<{ focus: V3; bokeh?: number; bloom?: number; look?: 'pixel' | 'smooth' }> = ({ focus, bokeh = 3, bloom = 0.6, look = LOOK }) =>
  look === 'pixel' ? (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.5} luminanceThreshold={1.1} luminanceSmoothing={0.2} mipmapBlur />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <PixelArt opts={{ cell: 1, levels: 4, dither: 0.6 }} />
    </EffectComposer>
  ) : (
    <EffectComposer multisampling={4}>
      <DepthOfField target={new THREE.Vector3(...focus)} focalLength={0.03} bokehScale={bokeh} height={960} />
      <Bloom intensity={bloom} luminanceThreshold={1.3} luminanceSmoothing={0.2} mipmapBlur />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette eskil={false} offset={0.25} darkness={0.7} />
      <Noise opacity={0.035} />
    </EffectComposer>
  );

/** Холст 3D. pixel: рендер сразу во внутреннем разрешении (1080/cell × 1920/cell) и увеличение
 * без сглаживания (image-rendering: pixelated) — свет, обводка и bloom считаются ДО увеличения,
 * поэтому линия контура = 1 пиксель, мелкие детали не превращаются в кашу. smooth: полный размер. */
export const Canvas3D: React.FC<{ width?: number; height?: number; children: React.ReactNode }> = ({ width = 1080, height = 1920, children }) => {
  const c = LOOK === 'pixel' ? PIXEL.cell : 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: width / c, height: height / c, transform: `scale(${c})`, transformOrigin: '0 0', imageRendering: 'pixelated' }}>
      <style>{'canvas{image-rendering:pixelated;image-rendering:crisp-edges;}'}</style>
      <ThreeCanvas width={Math.round(width / c)} height={Math.round(height / c)} gl={{ antialias: false, preserveDrawingBuffer: true }} shadows>
        {children}
      </ThreeCanvas>
    </div>
  );
};
