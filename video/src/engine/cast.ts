import type {Look} from './Puppet';

/* Готовые типажи по эпохам. Любое поле можно переопределить: {...CAST.persianKing, main: '#123'}.
   Цвета — из общей «свечной» палитры (references/style.md). */

export const PAL = {
  ink: '#120806', night: '#141a33', wine: '#6E1F1A', madder: '#9A3324', ochre: '#C9973A', gold: '#E2B85A',
  cream: '#F1E2C4', linen: '#DDD0B4', teal: '#2F7F86', indigo: '#2B3F6C', moss: '#55633A', olive: '#7A7A3C',
  umber: '#4A2C18', leather: '#6B4226', plum: '#4E2748', sand: '#C8A56E', felt: '#8A5A34', ash: '#8B8478',
};

export const CAST: Record<string, Look> = {
  /* ---------- античность: персы, скифы, греки, римляне ---------- */
  persianKing: {skin: 'olive', hair: 'curly', hairColor: '#1E120C', beard: 'persian', headgear: 'kidaris', hatColor: PAL.gold, hatTrim: PAL.wine,
    garment: 'robe', main: '#6E3252', second: PAL.gold, pattern: 'rosettes', belt: PAL.wine, collar: 'band', build: 1.08, cloak: '#4A1A22'},
  persianNoble: {skin: 'olive', hair: 'curly', hairColor: '#4A4038', beard: 'long', headgear: 'softcap', hatColor: '#C8A56E', hatTrim: PAL.teal,
    garment: 'robe', main: PAL.teal, second: PAL.ochre, pattern: 'diamonds', belt: PAL.umber, collar: 'v', age: 0.8},
  persianSoldier: {skin: 'olive', hair: 'short', hairColor: '#1E120C', beard: 'short', headgear: 'softcap', hatColor: '#B88A3E', hatTrim: PAL.madder,
    garment: 'tunic', main: PAL.madder, second: PAL.ochre, pattern: 'zigzag', under: '#3D4A66', belt: PAL.umber, boots: '#5A3A22'},
  scythian: {skin: 'light', hair: 'long', hairColor: '#7A4A22', beard: 'full', headgear: 'bashlyk', hatColor: PAL.felt, hatTrim: PAL.gold,
    garment: 'kaftan', main: '#7B4A2A', second: PAL.gold, pattern: 'zigzag', under: '#8A3A26', belt: PAL.umber, boots: '#4A2C18', collar: 'wrap'},
  scythianYoung: {skin: 'light', hair: 'long', hairColor: '#A8662E', beard: 'moustache', headgear: 'bashlyk', hatColor: '#9A3324', hatTrim: PAL.gold,
    garment: 'kaftan', main: '#4E5A34', second: PAL.ochre, pattern: 'dots', under: '#6B4226', belt: PAL.umber, boots: '#4A2C18', collar: 'wrap', build: 0.95},
  greekPhilosopher: {skin: 'light', hair: 'bald', hairColor: '#B8B0A0', beard: 'full', headgear: 'none', garment: 'toga', main: PAL.cream, second: PAL.indigo, sleeves: 'bare', boots: PAL.leather, age: 1},
  romanSenator: {skin: 'light', hair: 'short', hairColor: '#5A4A3A', beard: 'none', headgear: 'laurel', hatColor: '#6B7A34', garment: 'toga', main: '#EFE6D2', second: '#7A1E3A', sleeves: 'bare', boots: PAL.leather, age: 0.7},
  legionary: {skin: 'light', hair: 'short', hairColor: '#2A1810', beard: 'none', headgear: 'helmet', hatColor: '#B88A3E', hatTrim: PAL.madder,
    garment: 'tunic', main: PAL.madder, second: PAL.ochre, pattern: 'stripes', sleeves: 'short', under: '#C8A56E', belt: PAL.umber, boots: PAL.leather},
  /* ---------- Древний Египет ---------- */
  pharaoh: {skin: 'brown', hair: 'bald', beard: 'goatee', hairColor: '#1A120C', headgear: 'nemes', hatColor: PAL.gold, hatTrim: PAL.indigo, garment: 'kilt', main: '#F1E9D6', second: PAL.gold, pattern: 'stripes', belt: PAL.gold, boots: PAL.ochre},
  scribe: {skin: 'brown', hair: 'egypt', hairColor: '#17100C', beard: 'none', headgear: 'none', garment: 'kilt', main: '#EDE4CF', second: PAL.teal, pattern: 'stripes', belt: PAL.madder, boots: PAL.leather, build: 0.94, collar: 'none'},
  egyptWorker: {skin: 'brown', hair: 'short', hairColor: '#17100C', beard: 'none', headgear: 'none', garment: 'kilt', main: '#D8CCB0', second: '#C8BC9E', belt: PAL.sand, boots: PAL.leather, collar: 'none'},
  egyptForeman: {skin: 'brown', hair: 'bald', hairColor: '#17100C', beard: 'goatee', headgear: 'none', garment: 'kilt', main: '#EDE4CF', second: PAL.ochre, pattern: 'stripes', belt: PAL.teal, boots: PAL.leather, build: 1.1, age: 0.7},
  egyptGuard: {skin: 'brown', hair: 'short', hairColor: '#17100C', beard: 'none', headgear: 'coif', hatColor: '#EDE4CF', garment: 'kilt', main: '#C8783A', second: PAL.indigo, pattern: 'zigzag', belt: PAL.umber, boots: PAL.leather, build: 1.08, collar: 'none'},
  egyptWoman: {skin: 'brown', hair: 'egypt', hairColor: '#17100C', beard: 'none', headgear: 'none', garment: 'dress', main: '#E6DCC4', second: '#C8BC9E', sleeves: 'bare', collar: 'none', build: 0.9},
  vizier: {skin: 'brown', hair: 'bald', hairColor: '#17100C', beard: 'none', headgear: 'none', garment: 'robe', main: '#F1E9D6', second: PAL.gold, pattern: 'stripes', belt: PAL.gold, sleeves: 'bare', collar: 'usekh', boots: PAL.ochre, age: 0.8},
  priestess: {skin: 'brown', hair: 'egypt', hairColor: '#17100C', beard: 'none', headgear: 'circlet', hatColor: PAL.gold, garment: 'dress', main: '#F1E9D6', second: PAL.gold, pattern: 'stripes', collar: 'usekh', sleeves: 'bare', build: 0.92},
  /* ---------- Средневековье ---------- */
  king: {skin: 'pale', hair: 'bob', hairColor: '#8A8072', beard: 'full', headgear: 'crown', hatColor: PAL.gold, garment: 'robe', main: PAL.wine, second: PAL.gold, pattern: 'diamonds', belt: PAL.umber, cloak: '#3A2A5A', build: 1.1, age: 0.8},
  queen: {skin: 'pale', hair: 'long', hairColor: '#7A3A1E', beard: 'none', headgear: 'circlet', hatColor: PAL.gold, garment: 'dress', main: PAL.indigo, second: PAL.gold, pattern: 'dots', build: 0.92},
  monk: {skin: 'light', hair: 'tonsure', hairColor: '#5A3A22', beard: 'none', headgear: 'none', garment: 'robe', main: '#5A4632', second: '#4A3828', belt: '#C8B48A', collar: 'round', pattern: 'none'},
  peasant: {skin: 'light', hair: 'short', hairColor: '#6B4226', beard: 'short', headgear: 'coif', hatColor: PAL.linen, garment: 'tunic', main: PAL.moss, second: '#4A5230', under: '#6B5A44', belt: PAL.umber, boots: '#4A2C18'},
  peasantWoman: {skin: 'light', hair: 'long', hairColor: '#6B4226', beard: 'none', headgear: 'kerchief', hatColor: PAL.linen, hatTrim: PAL.madder, garment: 'dress', main: '#7A5A3A', second: PAL.linen, build: 0.94},
  knight: {skin: 'light', hair: 'bob', hairColor: '#3A2418', beard: 'moustache', headgear: 'helmet', hatColor: '#9A9A96', hatTrim: '#C9C9C2', garment: 'tunic', main: '#8A8E92', second: PAL.madder, pattern: 'diamonds', under: '#5A5E66', belt: PAL.umber, boots: '#3A3A3E'},
  merchant: {skin: 'light', hair: 'bob', hairColor: '#2A1810', beard: 'goatee', headgear: 'hood', hatColor: PAL.plum, garment: 'robe', main: PAL.plum, second: PAL.ochre, pattern: 'dots', belt: PAL.umber, build: 1.12},
  rusPrince: {skin: 'light', hair: 'bob', hairColor: '#8A5A2A', beard: 'full', headgear: 'furhat', hatColor: PAL.madder, hatTrim: '#5A3A22', garment: 'robe', main: PAL.madder, second: PAL.gold, pattern: 'rosettes', belt: PAL.umber, cloak: PAL.indigo},
  /* ---------- Восток и Великая степь ---------- */
  khan: {skin: 'olive', hair: 'long', hairColor: '#17100C', beard: 'goatee', headgear: 'furhat', hatColor: PAL.indigo, hatTrim: '#6B4226', garment: 'robe', main: PAL.indigo, second: PAL.gold, pattern: 'meander', belt: PAL.madder, collar: 'wrap', build: 1.1},
  nomad: {skin: 'olive', hair: 'long', hairColor: '#17100C', beard: 'moustache', headgear: 'furhat', hatColor: PAL.felt, hatTrim: '#4A2C18', garment: 'kaftan', main: '#5A4A6E', second: PAL.ochre, pattern: 'meander', under: '#3A2A20', belt: PAL.umber, collar: 'wrap'},
  silkMerchant: {skin: 'olive', hair: 'short', hairColor: '#17100C', beard: 'long', headgear: 'turban', hatColor: PAL.cream, hatTrim: PAL.teal, garment: 'robe', main: '#B5642A', second: PAL.teal, pattern: 'diamonds', belt: PAL.plum, collar: 'wrap'},
  sultan: {skin: 'olive', hair: 'short', hairColor: '#2A1810', beard: 'full', headgear: 'turban', hatColor: '#F1E9D6', hatTrim: '#B5322A', garment: 'robe', main: '#1F5A4E', second: PAL.gold, pattern: 'rosettes', belt: PAL.madder, cloak: PAL.wine, collar: 'wrap', build: 1.12},
  janissary: {skin: 'light', hair: 'short', hairColor: '#2A1810', beard: 'moustache', headgear: 'softcap', hatColor: '#EFE6D2', hatTrim: PAL.gold, garment: 'robe', main: PAL.madder, second: PAL.indigo, belt: PAL.gold, collar: 'wrap'},
  /* ---------- казаки, XVIII–XIX век ---------- */
  cossack: {skin: 'light', hair: 'short', hairColor: '#2A1810', beard: 'moustache', headgear: 'furhat', hatColor: PAL.madder, hatTrim: '#2A1810', garment: 'kaftan', main: PAL.indigo, second: PAL.gold, pattern: 'none', under: PAL.madder, belt: PAL.madder, boots: '#8A2A1E', collar: 'wrap', build: 1.08},
  gentleman: {skin: 'pale', hair: 'wig', hairColor: '#DAD4C6', beard: 'none', headgear: 'tricorne', hatColor: '#1E1A1C', hatTrim: PAL.gold, garment: 'coat', main: '#2E4A5A', second: PAL.gold, under: '#B5642A', boots: '#1E1A1C', belt: null},
  lady: {skin: 'pale', hair: 'wig', hairColor: '#E2DCCE', beard: 'none', headgear: 'none', garment: 'dress', main: '#7A9A8E', second: '#E9DFC8', pattern: 'stripes', build: 0.9},
  victorian: {skin: 'pale', hair: 'short', hairColor: '#3A2418', beard: 'full', headgear: 'tophat', hatColor: '#17141A', hatTrim: '#3A3540', garment: 'coat', main: '#22222A', second: '#3A3540', under: '#5A2A2A', boots: '#17141A', belt: null},
  sailor: {skin: 'light', hair: 'short', hairColor: '#6B4226', beard: 'short', headgear: 'kerchief', hatColor: PAL.madder, hatTrim: PAL.madder, garment: 'tunic', main: '#E2D8C0', second: PAL.indigo, pattern: 'stripes', under: '#3D4A66', belt: PAL.umber, sleeves: 'short'},
  doctor18: {skin: 'pale', hair: 'wig', hairColor: '#CFC8BA', beard: 'none', headgear: 'none', garment: 'coat', main: '#3A2A2A', second: PAL.ochre, under: '#7A6A4A', boots: '#1E1A1C', belt: null, age: 0.9},
};
