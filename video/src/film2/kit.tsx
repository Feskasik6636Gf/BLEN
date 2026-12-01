import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, Layer, Cam} from '../engine/Stage';
import {TentScene, TENT_LIGHTS, SteppeScene, CampScene, HallScene, StreetScene, ShipScene} from '../engine/scenes';
import {NileScene, TempleScene, ForumScene} from '../engine/scenes2';
import {Puppet, Emotion, Pose, Look} from '../engine/Puppet';
import {CAST, PAL} from '../engine/cast';
import {focusAt, lerp, easeInOut, prog, FPS} from '../engine/util';
import {VoidScene, SeaScene, TyreScene, DesertScene, MapScene, AlesiaScene, RiverScene} from './art';
import data from './words.json';

/* ------------------------------------------------------------------
   Каркас ролика: слова озвучки, типажи, сцены, камера, описание плана.
   Планы привязаны к СЛОВАМ: at: 'father is stabbed' — первое такое место после предыдущего плана.
------------------------------------------------------------------- */
export type Word = {w: string; s: number; e: number; line: number};
export const words = (data as any).words as Word[];
export const VOICE_END = (data as any).duration as number;
export const TAIL = 2.5;
export const FILM_FRAMES = Math.round((VOICE_END + TAIL) * FPS);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const TOK = words.map((w) => norm(w.w));
export const findWord = (phrase: string | number, from = 0): number => {
  if (typeof phrase === 'number') return phrase;
  const p = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = from; i <= TOK.length - p.length; i++) {
    let ok = true;
    for (let k = 0; k < p.length; k++) if (TOK[i + k] !== p[k]) { ok = false; break; }
    if (ok) return i;
  }
  throw new Error('слово не найдено: «' + phrase + '» после ' + from);
};
/** кадр начала слова i (картинка приходит чуть раньше слова) */
export const frameOf = (i: number, lead = 3) => Math.max(0, Math.round(words[Math.min(i, words.length - 1)].s * FPS) - lead);

/* ---------------------------- ТИПАЖИ ---------------------------- */
const LEG = CAST.legionary;
const mk = (b: Look, o: Look): Look => ({...b, ...o});
const SAIL = CAST.sailor;
export const LOOKS: Record<string, Look> = {
  ...CAST,
  caesarYoung: {skin: 'light', hair: 'short', hairColor: '#3A2A1E', beard: 'none', headgear: 'none', garment: 'toga', main: '#EFE6D2', second: '#6E1F4A', sleeves: 'bare', boots: PAL.leather, age: 0.1, build: 0.96},
  caesarTunic: {skin: 'light', hair: 'short', hairColor: '#3A2A1E', beard: 'none', headgear: 'none', garment: 'tunic', main: '#B8A48A', second: '#6E1F4A', belt: PAL.umber, boots: PAL.leather, sleeves: 'short', under: '#8A6A44', age: 0.15, build: 0.96},
  caesar: {skin: 'light', hair: 'bald', hairColor: '#6A5A4A', beard: 'none', headgear: 'laurel', hatColor: '#7A8A34', garment: 'toga', main: '#EFE6D2', second: '#6E1F4A', sleeves: 'bare', boots: PAL.leather, age: 0.5},
  caesarWar: {skin: 'light', hair: 'bald', hairColor: '#6A5A4A', beard: 'none', headgear: 'laurel', hatColor: '#7A8A34', garment: 'tunic', main: '#8A2A1E', second: PAL.gold, pattern: 'diamonds', belt: PAL.gold, boots: PAL.leather, cloak: '#C42A22', sleeves: 'short', under: '#C8B48A', age: 0.5, build: 1.0},
  caesarDict: {skin: 'light', hair: 'bald', hairColor: '#6A5A4A', beard: 'none', headgear: 'laurel', hatColor: '#C9B038', garment: 'toga', main: '#6E1F4A', second: PAL.gold, sleeves: 'bare', boots: PAL.leather, age: 0.6, collar: 'band'},
  caesarSick: {skin: 'pale', hair: 'short', hairColor: '#3A2A1E', beard: 'none', headgear: 'none', garment: 'tunic', main: '#B8A48A', second: '#6E1F4A', belt: null, boots: PAL.leather, sleeves: 'short', age: 0.2, bandage: true},
  pirate1: {...SAIL, beard: 'full', hairColor: '#2A1810', headgear: 'kerchief', hatColor: '#9A3324', main: '#7A4A2A', second: PAL.ochre, pattern: 'stripes', build: 1.12},
  pirate2: {...SAIL, beard: 'short', hairColor: '#7A4A22', headgear: 'kerchief', hatColor: '#2F7F86', main: '#6E3A2A', second: '#C8B48A', pattern: 'zigzag'},
  pirate3: {...SAIL, beard: 'moustache', hairColor: '#17100C', skin: 'olive', headgear: 'none', main: '#5A4A32', second: PAL.ochre, pattern: 'dots', build: 1.05},
  pirateCap: {...SAIL, beard: 'full', hairColor: '#17100C', skin: 'olive', headgear: 'tricorne', hatColor: '#2A1A10', hatTrim: PAL.gold, garment: 'coat', main: '#7A1E1E', second: PAL.gold, under: '#C8B48A', boots: '#1E1A1C', build: 1.14, belt: null},
  sulla: {skin: 'pale', hair: 'short', hairColor: '#B07A3A', beard: 'none', headgear: 'none', garment: 'toga', main: '#E8DCC0', second: '#8A1E22', sleeves: 'bare', boots: PAL.leather, age: 0.8, cloak: '#6E1F4A', build: 1.1},
  marius: {skin: 'light', hair: 'short', hairColor: '#8A8072', beard: 'none', headgear: 'none', garment: 'tunic', main: '#8A2A1E', second: PAL.gold, cloak: '#6E1F1A', belt: PAL.gold, boots: PAL.leather, age: 0.9, build: 1.15},
  cornelia: {skin: 'light', hair: 'bun', hairColor: '#3A2418', beard: 'none', headgear: 'none', garment: 'dress', main: '#C8A56E', second: '#E9DFC8', pattern: 'stripes', build: 0.92},
  calpurnia: {skin: 'light', hair: 'bun', hairColor: '#4A2A18', beard: 'none', headgear: 'none', garment: 'dress', main: '#8A3A3A', second: PAL.gold, pattern: 'dots', build: 0.94, age: 0.3},
  matron: {skin: 'light', hair: 'bun', hairColor: '#8A8072', beard: 'none', headgear: 'none', garment: 'dress', main: '#5A4A6E', second: '#C8B48A', age: 0.8, build: 0.96},
  messenger: {...CAST.legionary, main: '#6E1F1A', hatColor: '#9A9A96', hatTrim: '#6E1F1A', beard: 'none'},
  legion: {...CAST.legionary},
  legion2: {...CAST.legionary, main: '#8A3A28', skin: 'olive', beard: 'moustache'},
  centurion: {...CAST.legionary, main: '#7A2A1A', hatColor: '#C9973A', hatTrim: '#B8322A', beard: 'short', age: 0.5, cloak: '#8A1E22', build: 1.1},
  pompey: {...CAST.legionary, main: '#2B3F6C', hatColor: '#C9973A', hatTrim: '#2B3F6C', beard: 'none', age: 0.6, cloak: '#2B3F6C', second: PAL.gold, belt: PAL.gold, build: 1.08},
  crassus: {skin: 'light', hair: 'short', hairColor: '#8A8072', beard: 'none', headgear: 'none', garment: 'robe', main: '#6E1F4A', second: PAL.gold, pattern: 'rosettes', belt: PAL.gold, collar: 'band', build: 1.22, age: 0.8},
  antony: {...CAST.legionary, main: '#B8322A', hatColor: '#C9973A', hatTrim: '#B8322A', beard: 'short', build: 1.14, tall: 1.04, cloak: '#8A1E22', second: PAL.gold, headgear: 'laurel'},
  brutus: {skin: 'light', hair: 'short', hairColor: '#2A1810', beard: 'none', headgear: 'none', garment: 'toga', main: '#E8DFC8', second: '#8A1E22', sleeves: 'bare', boots: PAL.leather, age: 0.4},
  senator: {...CAST.romanSenator, headgear: 'none'},
  senator2: {...CAST.romanSenator, headgear: 'none', hairColor: '#8A8072', age: 0.9, beard: 'none', second: '#6E1F4A'},
  senator3: {...CAST.romanSenator, headgear: 'none', hairColor: '#2A1810', age: 0.5, second: '#2B3F6C', skin: 'olive'},
  cleopatra: {skin: 'olive', hair: 'egypt', hairColor: '#17100C', beard: 'none', headgear: 'circlet', hatColor: PAL.gold, garment: 'dress', main: '#F1E9D6', second: PAL.gold, pattern: 'stripes', collar: 'usekh', sleeves: 'bare', build: 0.92},
  ptolemy: {skin: 'brown', hair: 'bald', hairColor: '#17100C', beard: 'none', headgear: 'nemes', hatColor: PAL.gold, hatTrim: PAL.indigo, garment: 'kilt', main: '#F1E9D6', second: PAL.gold, pattern: 'stripes', belt: PAL.gold, boots: PAL.ochre, build: 0.9},
  vercing: {skin: 'light', hair: 'long', hairColor: '#B8622A', beard: 'moustache', headgear: 'none', garment: 'kaftan', main: '#4E5A34', second: '#B8322A', pattern: 'diamonds', under: '#6B4226', belt: PAL.umber, boots: '#4A2C18', collar: 'band', build: 1.14, tall: 1.04},
  gaul1: {skin: 'light', hair: 'long', hairColor: '#8A4A22', beard: 'moustache', headgear: 'helmet', hatColor: '#9A9A96', hatTrim: PAL.gold, garment: 'kaftan', main: '#5A3A2A', second: '#C8B48A', pattern: 'zigzag', under: '#4A3A2A', belt: PAL.umber, boots: '#4A2C18', collar: 'wrap'},
  gaul2: {skin: 'light', hair: 'long', hairColor: '#C8A04A', beard: 'full', headgear: 'none', garment: 'kaftan', main: '#2F5A6A', second: PAL.ochre, pattern: 'diamonds', under: '#4A3A2A', belt: PAL.umber, boots: '#4A2C18', collar: 'wrap', build: 1.1},
  spurinna: {skin: 'olive', hair: 'bald', hairColor: '#B8B0A0', beard: 'long', headgear: 'hood', hatColor: '#5A4A32', garment: 'robe', main: '#6B5A44', second: PAL.ochre, belt: '#C8B48A', age: 1},
  octavian: {skin: 'light', hair: 'short', hairColor: '#B88A4A', beard: 'none', headgear: 'none', garment: 'tunic', main: '#E4D6B8', second: '#6E1F4A', belt: PAL.umber, boots: PAL.leather, sleeves: 'short', under: '#C8B48A', cloak: '#6E1F4A', age: 0},
  priest: {skin: 'olive', hair: 'bald', hairColor: '#17100C', beard: 'none', headgear: 'laurel', hatColor: '#7A8A34', garment: 'toga', main: '#F1E9D6', second: '#6E1F4A', sleeves: 'bare', boots: PAL.leather, age: 0.5},
  physician: {skin: 'olive', hair: 'bald', hairColor: '#8A8072', beard: 'short', headgear: 'none', garment: 'robe', main: '#D8CCB0', second: PAL.teal, belt: PAL.umber, sleeves: 'long', age: 0.6},
  slave: {skin: 'brown', hair: 'short', hairColor: '#17100C', beard: 'none', headgear: 'none', garment: 'tunic', main: '#B8A48A', second: '#8A6A44', belt: PAL.umber, boots: PAL.leather, sleeves: 'short'},
  merchant: {...CAST.merchant},
  villager: {...CAST.peasant, headgear: 'none'},
};
export const LK = (k: string | Look): Look => (typeof k === 'string' ? LOOKS[k] ?? CAST[k] : k);

/* ---------------------------- КУКЛА В ПЛАНЕ ---------------------------- */
export type CharSpec = {
  id: string; who: string | Look; x: number; to?: number; y?: number; s?: number; e?: Emotion; e2?: [string | number, Emotion]; e3?: [string | number, Emotion];
  lx?: number; pose?: Pose; pose2?: [string | number, Pose]; pose3?: [string | number, Pose]; held?: {L?: React.ReactNode; R?: React.ReactNode}; flip?: boolean; dim?: number; sit?: boolean;
  rim?: string; rimK?: number; rimW?: number; formK?: number; hop?: number; lean?: number; alive?: number; seed?: number; blink?: boolean;
};
export const REST: Pose = {};
export const POINT = (side: 'L' | 'R' = 'R'): Pose => ({[side]: [30, 112], ['hand' + side]: 'point'} as any);
export const PALMS: Pose = {L: [44, 106], R: [44, 106], handL: 'palm', handR: 'palm'};
export const ARMSUP: Pose = {L: [140, 24], R: [140, 24], handL: 'open', handR: 'open'};
export const VICT: Pose = {L: [78, -92], R: [78, -92], handL: 'fist', handR: 'fist'};
export const CHIN: Pose = {R: [25, 150], handR: 'fist'};
export const FISTS: Pose = {L: [30, 100], R: [30, 100], handL: 'fist', handR: 'fist'};
export const HOLD: Pose = {R: [26, 104]};

export const P = (id: string, who: string | Look, x: number, e: Emotion = 'neutral', o: Partial<CharSpec> = {}): CharSpec => ({id, who, x, e, ...o});

/* ---------------------------- ПЛАН ---------------------------- */
export type CamSpec = {cx: number; cy: number; z0: number; z1: number; dx: number; dy?: number};
/** общий план: центр cx, наезд 1.0→1.1 */
export const CW = (cx = 540, z = 1.0, dx = 40, cy = 1180): CamSpec => ({cx, cy, z0: z, z1: z + 0.09, dx});
/** средний план по пояс куклы масштаба s */
export const CM = (cx: number, s = 0.95, z = 1.55, dx = 30): CamSpec => ({cx, cy: 1650 - 540 * s, z0: z, z1: z + 0.14, dx});
/** крупное лицо */
export const CC = (cx: number, s = 0.95, z = 2.25, dx = 20): CamSpec => ({cx, cy: 1650 - 790 * s + 6, z0: z, z1: z + 0.2, dx});
/** предмет/точка */
export const CO = (cx: number, cy: number, z = 1.5, dx = 30, z1?: number): CamSpec => ({cx, cy, z0: z, z1: z1 ?? z + 0.12, dx});
/** обратный наезд (отъезд) */
export const CBack = (c: CamSpec): CamSpec => ({...c, z0: c.z1 + 0.15, z1: c.z0, dx: -c.dx});

export type Ctx = {f: number; d: number; tw: (w: string | number) => number};
export type ShotDef = {
  at: string | number;
  sc: string;
  cam: CamSpec;
  ch?: CharSpec[];
  pre?: (c: Ctx) => React.ReactNode;
  post?: (c: Ctx) => React.ReactNode;
  over?: (c: Ctx) => React.ReactNode;
  o?: Record<string, any>;
  grade?: string;
  lights?: any[];
  sfx?: [string | number, string, number?][];
  blurIn?: boolean;
  dust?: number;
  shake?: number;
  bg?: string;
  far?: React.ReactNode;
  mid?: React.ReactNode;
  lower?: number; // опустить кадр (центр камеры выше), чтобы плашка не закрывала лицо
};

/* ---------------------------- СЦЕНЫ ---------------------------- */
type SC = {render: (f: number, kids: React.ReactNode, o: any) => React.ReactNode; grade: string; lights: (o: any) => any[]};
const SUN = (x = 760, y = 700, k = 0.3, color = '#FFD890') => [{x, y, r: 1100, k, color}];
export const SCENES: Record<string, SC> = {
  forum: {render: (f, k, o) => <ForumScene frame={f} time={o.time ?? 'day'}>{k}</ForumScene>, grade: 'day', lights: (o) => (o.time === 'dusk' ? [{x: 760, y: 900, r: 1100, k: 0.4, color: '#FF9A4A'}] : o.time === 'night' ? [{x: 540, y: 1000, r: 1000, k: 0.35, color: '#FF9A4A'}] : SUN())},
  palace: {render: (f, k, o) => <HallScene frame={f} wall={o.wall ?? '#6A5842'} banner={o.banner ?? '#8A1E22'} lx={o.lx ?? -1}>{k}</HallScene>, grade: 'candle', lights: (o) => TENT_LIGHTS(o.lx ?? -1)},
  tent: {render: (f, k, o) => <TentScene frame={f} throne={o.throne} opening={o.opening} night={o.night} lx={o.lx ?? -1}>{k}</TentScene>, grade: 'tent', lights: (o) => TENT_LIGHTS(o.lx ?? -1)},
  steppe: {render: (f, k, o) => <SteppeScene frame={f} time={o.time ?? 'day'} road={o.road} farLayer={o.far} midLayer={o.mid} horizon={o.horizon} sun={o.sun} lx={o.lx ?? -1}>{k}</SteppeScene>, grade: 'dusk', lights: (o) => (o.time === 'night' ? [{x: 760, y: 500, r: 1100, k: 0.3, color: '#8AA0E0'}] : SUN(760, 900, 0.4, '#FFB45A'))},
  camp: {render: (f, k, o) => <CampScene frame={f} fires={o.fires ?? 6} firesLit={o.lit ?? 1} lx={o.lx ?? 1} midLayer={o.mid}>{k}</CampScene>, grade: 'night', lights: () => [{x: 540, y: 1500, r: 900, k: 0.6, color: '#FF8A2E'}]},
  street: {render: (f, k, o) => <StreetScene frame={f} style="east" time={o.time ?? 'dusk'} lx={o.lx ?? -1}>{k}</StreetScene>, grade: 'dusk', lights: () => SUN(700, 900, 0.35, '#FFB45A')},
  nile: {render: (f, k, o) => <NileScene frame={f} time={o.time ?? 'day'} pyramids={o.pyr ?? true} lx={o.lx ?? -1} midLayer={o.mid}>{k}</NileScene>, grade: 'day', lights: () => SUN()},
  temple: {render: (f, k, o) => <TempleScene frame={f} time={o.time ?? 'day'} lx={o.lx ?? -1}>{k}</TempleScene>, grade: 'day', lights: (o) => (o.time === 'night' ? [{x: 540, y: 1000, r: 1000, k: 0.4, color: '#FF9A4A'}] : SUN())},
  sea: {render: (f, k, o) => <SeaScene frame={f} time={o.time ?? 'day'} ships={o.ships ?? 3} progress={o.progress ?? 0} coast={o.coast ?? true}>{k}</SeaScene>, grade: 'day', lights: (o) => SUN(760, 1000, 0.3, o.time === 'night' ? '#8AA0E0' : '#FFD890')},
  tyre: {render: (f, k, o) => <TyreScene frame={f} time={o.time ?? 'day'} progress={o.progress ?? 0.5} fire={o.fire}>{k}</TyreScene>, grade: 'day', lights: (o) => (o.fire ? [{x: 800, y: 1000, r: 1000, k: 0.5, color: '#FF7A2E'}] : SUN())},
  desert: {render: (f, k, o) => <DesertScene frame={f} time={o.time ?? 'day'} oasis={o.oasis}>{k}</DesertScene>, grade: 'day', lights: () => SUN(820, 800, 0.35, '#FFE08A')},
  map: {render: (f, k, o) => <MapScene frame={f} progress={o.progress ?? 1} upto={o.upto} focus={o.focus} label={o.label}>{k}</MapScene>, grade: 'parchment', lights: () => [{x: 500, y: 1000, r: 1100, k: 0.35, color: '#FFD08A'}]},
  ship: {render: (f, k2, o) => <ShipScene frame={f} time={o.time ?? 'day'} lx={o.lx ?? -1}>{k2}</ShipScene>, grade: 'day', lights: (o) => SUN(760, 900, 0.35, o.time === 'dusk' ? '#FF9A4A' : '#FFD890')},
  subura: {render: (f, k2, o) => <StreetScene frame={f} style="europe" time={o.time ?? 'day'} lx={o.lx ?? -1}>{k2}</StreetScene>, grade: 'dusk', lights: () => SUN(700, 900, 0.35, '#FFB45A')},
  alesia: {render: (f, k2, o) => <AlesiaScene frame={f} rings={o.rings ?? 2} time={o.time ?? 'day'} fire={o.fire}>{k2}</AlesiaScene>, grade: 'day', lights: (o) => (o.time === 'night' ? [{x: 540, y: 1000, r: 1200, k: 0.4, color: '#FF9A4A'}] : SUN())},
  river: {render: (f, k2, o) => <RiverScene frame={f} time={o.time ?? 'dusk'}>{k2}</RiverScene>, grade: 'dusk', lights: (o) => (o.time === 'night' ? [{x: 760, y: 900, r: 1100, k: 0.3, color: '#8AA0E0'}] : SUN(760, 1000, 0.4, '#FFB45A'))},
  void: {render: (f, k, o) => <VoidScene frame={f} tone={o.tone} floor={o.floor} lx={o.lx ?? -1}>{k}</VoidScene>, grade: 'candle', lights: () => [{x: 300, y: 1100, r: 1000, k: 0.45, color: '#FFAA4A'}]},
};

/* ---------------------------- ОТРИСОВКА ПЛАНА ---------------------------- */
export type Shot = {from: number; idx: number; def: ShotDef; wi: number};
const wordsOf = (w: string | number | undefined, from: number) => (w === undefined ? from : findWord(w, from));

export const buildShots = (defs: ShotDef[]): Shot[] => {
  let cur = 0;
  const out: Shot[] = [];
  defs.forEach((def, idx) => {
    const wi = findWord(def.at, cur);
    cur = wi;
    out.push({from: idx === 0 ? 0 : frameOf(wi), idx, def, wi});
  });
  return out;
};

export const renderShot = (sh: Shot, f: number, d: number): React.ReactNode => {
  const def = sh.def;
  const sc = SCENES[def.sc];
  if (!sc) throw new Error('нет сцены ' + def.sc);
  const o: Record<string, any> = {...(def.o ?? {}), far: def.far, mid: def.mid};
  const base = sh.from;
  const tw = (w: string | number) => frameOf(findWord(w, sh.wi)) - base;
  const ctx: Ctx = {f, d, tw};
  const c = def.cam;
  const lw = def.lower ?? 0;
  const cam = {from: focusAt(c.cx - c.dx, c.cy - (c.dy ?? 0) - lw, c.z0), to: focusAt(c.cx + c.dx, c.cy + (c.dy ?? 0) - lw, c.z1)};
  const kids = (
    <>
      {def.pre?.(ctx)}
      {(def.ch ?? []).map((ch) => {
        const t = easeInOut(prog(f, 0, d));
        const x = ch.to !== undefined ? lerp(ch.x, ch.to, t) : ch.x;
        const moving = ch.to !== undefined;
        const emo = ((): Emotion => {
          let e = ch.e ?? 'neutral';
          if (ch.e2 && f >= tw(ch.e2[0])) e = ch.e2[1];
          if (ch.e3 && f >= tw(ch.e3[0])) e = ch.e3[1];
          return e;
        })();
        let pose: Pose = ch.pose ?? {};
        if (ch.pose2 && f >= tw(ch.pose2[0])) pose = {...pose, ...ch.pose2[1]};
        if (ch.pose3 && f >= tw(ch.pose3[0])) pose = {...pose, ...ch.pose3[1]};
        const hop = ch.hop ? Math.abs(Math.sin(f * 0.5)) * ch.hop : moving ? Math.abs(Math.sin(f * 0.55)) * 14 : 0;
        const dir = moving ? Math.sign((ch.to as number) - ch.x) : 0;
        const lx = ch.lx ?? o.lx ?? -1;
        const lean = (pose.lean ?? ch.lean ?? 0) + (moving ? dir * 6 : 0);
        return (
          <Puppet key={ch.id} id={ch.id} frame={f + 7 * (ch.seed ?? 0)} look={LK(ch.who)} emotion={emo} x={x} y={(ch.y ?? 1650) - hop} scale={ch.s ?? 0.95} lx={lx}
            pose={{...pose, lean}} held={ch.held} flip={ch.flip} dim={ch.dim} sit={ch.sit} rim={ch.rim} rimK={ch.rimK} rimW={ch.rimW} formK={ch.formK} alive={ch.alive} seed={(ch.seed ?? 0) * 11 + ch.id.length * 7.3} blink={ch.blink} />
        );
      })}
      {def.post?.(ctx)}
    </>
  );
  return (
    <>
      <Stage frame={f} dur={d} cam={cam} lights={def.lights ?? sc.lights(o)} grade={def.grade ?? sc.grade} blurIn={def.blurIn ?? true} dust={def.dust ?? 22} seed={sh.idx * 3 + 1} shake={def.shake ?? 0} bg={def.bg}>
        {sc.render(f, kids, o)}
      </Stage>
      {def.over?.(ctx)}
    </>
  );
};
