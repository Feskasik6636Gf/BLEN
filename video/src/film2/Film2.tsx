import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {buildShots, renderShot, FILM_FRAMES as FF, findWord, frameOf, Shot, ShotDef} from './kit';
import {SHOTS_A} from './shotsA';
import {SHOTS_B} from './shotsB';
import {SHOTS_C} from './shotsC';

export const FILM2_FRAMES = FF;

const DEFS: ShotDef[] = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C];
export const SHOTS2: Shot[] = buildShots(DEFS);
const STARTS = SHOTS2.map((s) => s.from);

/** Фоновые петли: [с какого места, до какого, файл, громкость] */
const AMB: [string, string, string, number][] = [
  ['the pirates are laughing', 'for 38 days', 'water_loop', 0.2],
  ['for 38 days', 'you capture every one', 'water_loop', 0.14],
  ["you're born in rome", 'your family is ancient', 'crowd_loop', 0.18],
  ['you hide in the hills', 'bribing soldiers', 'night_loop', 0.18],
  ['you stay for eight years', 'and then in the year 52', 'wind_loop', 0.12],
  ['you surround it', 'the gauls break', 'crowd_loop', 0.16],
  ['you stand there for a long time', 'you cross', 'wind_loop', 0.2],
  ['the ides of march', 'you enter the senate', 'crowd_loop', 0.1],
  ['a knife flashes', 'you stop', 'crowd_loop', 0.22],
];

type SfxEv = {fr: number; file: string; vol: number};
const SFX: SfxEv[] = [];
SHOTS2.forEach((s, i) => {
  (s.def.sfx ?? []).forEach(([w, file, vol]) => SFX.push({fr: frameOf(findWord(w, s.wi), 0), file, vol: vol ?? 0.5}));
  if (i > 0 && i % 2 === 0 && !(s.def.sfx ?? []).length) SFX.push({fr: s.from, file: i % 4 === 0 ? 'whoosh' : 'whoosh_low', vol: 0.22});
});
const AMBS = AMB.map(([a, b, file, vol]) => {
  const wa = findWord(a, 0);
  const wb = findWord(b, wa);
  return {from: frameOf(wa, 0), to: frameOf(wb, 0), file, vol};
});

export const AUDIO_PLAN2 = {sfx: SFX, amb: AMBS, frames: FILM2_FRAMES};

export const Film2: React.FC = () => {
  const frame = useCurrentFrame();
  let lo = 0, hi = STARTS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (STARTS[mid] <= frame) lo = mid; else hi = mid - 1;
  }
  const sh = SHOTS2[lo];
  const end = SHOTS2[lo + 1]?.from ?? FILM2_FRAMES;
  const f = frame - sh.from;
  const d = Math.max(1, end - sh.from);
  const mv = interpolate(frame, [0, 20, FILM2_FRAMES - 150, FILM2_FRAMES - 20], [0, 0.17, 0.17, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#120806'}}>
      {renderShot(sh, f, d)}
      <Audio src={staticFile('audio2/voice.mp3')} volume={1} />
      <Audio src={staticFile('audio2/music.mp3')} volume={mv} />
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
