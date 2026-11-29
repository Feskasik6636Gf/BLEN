import React from 'react';
import { Composition } from 'remotion';
import { Demo, DEMO } from './scenes/Main';
import { Gallery, TILES } from './gallery/Gallery';
import { DetailSteps, STEPS } from './gallery/DetailSteps';
// Новый ролик: создай src/scenes/<Тема>.tsx (CONFIG + Mechanism) и зарегистрируй здесь id="Main".
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={DEMO.duration} fps={30} width={1080} height={1920} />
    <Composition id="DetailSteps" component={DetailSteps} durationInFrames={STEPS.length} fps={30} width={600} height={600} />
    <Composition id="Gallery" component={Gallery} durationInFrames={TILES.length} fps={30} width={600} height={600} />
  </>
);
