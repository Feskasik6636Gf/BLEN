import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {Subtitles} from '../engine/Subtitles';
import {FPS} from '../engine/util';
import {buildShots, renderShot, words, FILM_FRAMES as FF, findWord, frameOf, Shot, ShotDef} from './kit';
import {SHOTS_A} from './shotsA';
import {SHOTS_B} from './shotsB';
import {SHOTS_C} from './shotsC';

export const FILM_FRAMES = FF;

const DEFS: ShotDef[] = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C];
export const SHOTS: Shot[] = buildShots(DEFS);
const STARTS = SHOTS.map((s) => s.from);

/** Фоновые петли: [с какого места, до какого, файл, громкость] */
const AMB: [string, string, string, number][] = [
  ['You\'re 20', 'By dinner', 'crowd_loop', 0.22],
  ['Then comes the horse', 'Now back to that theater', 'wind_loop', 0.14],
  ['you burn it', 'Because a poet\'s', 'fire_loop', 0.18],
  ['In your first battle', 'Then you hear', 'wind_loop', 0.12],
  ['Then comes Issus', 'Darius brings an army', 'crowd_loop', 0.14],
  ['So you do something crazy', 'Tyre falls', 'water_loop', 0.16],
  ['You trek into the desert', 'And there, priests', 'wind_loop', 0.2],
  ['Then Gaugamela', 'You win by watching', 'wind_loop', 0.14],
  ['a palace goes up in flames', 'You say nothing', 'fire_loop', 0.28],
  ['Then Darius dies', 'You give him a royal', 'wind_loop', 0.16],
  ['At a banquet in Samarkand', 'Somebody grabs a spear', 'crowd_loop', 0.12],
  ['It\'s raining so hard', 'Porus fights until', 'water_loop', 0.3],
  ['For three days, you refuse to come out', 'On the fourth day', 'night_loop', 0.16],
  ['But the way home', 'When you finally come out', 'wind_loop', 0.24],
  ['you build him a funeral pyre', 'and you stop smiling', 'fire_loop', 0.3],
  ['You wake up with a fever', 'You\'re 32 years old', 'night_loop', 0.12],
];

type SfxEv = {fr: number; file: string; vol: number};
const SFX: SfxEv[] = [];
SHOTS.forEach((s, i) => {
  (s.def.sfx ?? []).forEach(([w, file, vol]) => SFX.push({fr: frameOf(findWord(w, s.wi), 0), file, vol: vol ?? 0.5}));
  // «звук на каждую склейку через одну»
  if (i > 0 && i % 2 === 0 && !(s.def.sfx ?? []).length) SFX.push({fr: s.from, file: i % 4 === 0 ? 'whoosh' : 'whoosh_low', vol: 0.22});
});
const AMBS = (() => {
  let cur = 0;
  return AMB.map(([a, b, file, vol]) => {
    const wa = findWord(a, 0);
    const wb = findWord(b, wa);
    cur = wb;
    return {from: frameOf(wa, 0), to: frameOf(wb, 0), file, vol};
  });
})();

export const AUDIO_PLAN = {sfx: SFX, amb: AMBS, frames: FILM_FRAMES};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  let lo = 0, hi = STARTS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (STARTS[mid] <= frame) lo = mid; else hi = mid - 1;
  }
  const sh = SHOTS[lo];
  const end = SHOTS[lo + 1]?.from ?? FILM_FRAMES;
  const f = frame - sh.from;
  const d = Math.max(1, end - sh.from);
  const mv = interpolate(frame, [0, 20, FILM_FRAMES - 150, FILM_FRAMES - 20], [0, 0.17, 0.17, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#120806'}}>
      {renderShot(sh, f, d)}
      <Subtitles frame={frame} words={words} />
      <Audio src={staticFile('audio/voice.mp3')} volume={1} />
      <Audio src={staticFile('audio/music.mp3')} volume={mv} />
      {AMBS.map((a, i) => (
        <Sequence key={'a' + i} from={a.from} durationInFrames={Math.max(1, a.to - a.from + 20)}>
          <Audio src={staticFile('sfx/' + a.file + '.wav')} loop volume={(ff) => a.vol * Math.min(1, ff / 20)} />
        </Sequence>
      ))}
      {SFX.map((s, i) => (
        <Sequence key={'s' + i} from={s.fr} durationInFrames={90}>
          <Audio src={staticFile('sfx/' + s.file + '.wav')} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
