import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { camAt } from '../lib/camera';
import { PAL } from '../lib/materials';
import { Canvas3D, Studio, Lights, Post } from '../lib/studio';
import { Fonts } from '../lib/hud';
import * as G from '../parts/gold';

// Кадры 0–4: шаги рецепта «от примитива к проработке» (references/DETAIL.md).
// Кадры 5–10: эталонные детали (src/parts/gold.tsx).
export const STEPS: { name: string; el: React.ReactNode }[] = [
  { name: '1 силуэт', el: <G.Step1 /> },
  { name: '2 толщина + фаски', el: <G.Step2 /> },
  { name: '3 вторичные формы', el: <G.Step3 /> },
  { name: '4 мелочи', el: <G.Step4 /> },
  { name: '5 свет + контур', el: <G.Step5 /> },
  { name: 'GoldGear', el: <G.GoldGear r={0.9} rotation={[-0.5, 0.3, 0]} /> },
  { name: 'GoldSpring', el: <G.GoldSpring r={0.8} rotation={[-0.4, 0.2, 0]} /> },
  { name: 'GoldScrew', el: <G.GoldScrew r={0.45} rotation={[-0.6, 0.3, 0]} /> },
  { name: 'GoldCase', el: <group scale={0.3}><G.GoldCase r={2} open={0.25} rotation={[-0.4, 0.3, 0]} /></group> },
  { name: 'GoldBalance', el: <G.GoldBalance r={0.85} angle={0.6} rotation={[-0.5, 0.2, 0]} /> },
  { name: 'GoldPlate', el: <group scale={0.45} rotation={[-0.5, 0.2, 0]}><G.GoldPlate r={2} /></group> },
];

export const DetailSteps: React.FC = () => {
  const f = useCurrentFrame();
  const s = STEPS[Math.min(STEPS.length - 1, f)];
  const pose = camAt([{ f: 0, pos: [0, 0.3, 3.6], tgt: [0, 0, 0], fov: 35 }], 0);
  return (
    <AbsoluteFill style={{ background: PAL.bg0 }}>
      <Fonts />
      <Canvas3D width={600} height={600}>
        <Studio pose={pose} />
        <Lights />
        {s.el}
        <Post focus={[0, 0, 0]} bokeh={0.5} />
      </Canvas3D>
      <div style={{ position: 'absolute', left: 14, bottom: 12, fontFamily: 'IMMono', fontSize: 24, color: PAL.mint, background: 'rgba(0,0,0,0.6)', padding: '4px 10px', borderRadius: 6 }}>{s.name}</div>
    </AbsoluteFill>
  );
};
