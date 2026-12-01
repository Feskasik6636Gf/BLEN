import React from 'react';
import {Composition} from 'remotion';
import {Film, FILM_FRAMES} from './film/Film';
import {Gallery, GALLERY_FRAMES} from './film/Gallery';
import {Eras, ERAS_FRAMES} from './film/Eras';
import {Lab, LAB_FRAMES} from './film/Lab';
import {Film2, FILM2_FRAMES} from './film2/Film2';
import {Avatar} from './film/Avatar';
import {Avatar2} from './film/Avatar2';
import {Banner} from './film/Banner';
import {loadFonts} from './engine/fonts';

loadFonts();
// Film — ролик; Gallery — витрина движка (типажи, эмоции, предметы); Eras — по одной характерной сцене с двумя куклами на эпоху.
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Gallery" component={Gallery} durationInFrames={GALLERY_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Eras" component={Eras} durationInFrames={ERAS_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Lab" component={Lab} durationInFrames={LAB_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Avatar2" component={Avatar2} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Film2" component={Film2} durationInFrames={FILM2_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
