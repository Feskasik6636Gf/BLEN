import {SHOTS2} from './Film2';
import {LOOKS} from './kit';
const miss = new Set<string>();
SHOTS2.forEach((s) => (s.def.ch ?? []).forEach((c) => { if (typeof c.who === 'string' && !LOOKS[c.who]) miss.add(c.who); }));
console.log([...miss].join(','));
