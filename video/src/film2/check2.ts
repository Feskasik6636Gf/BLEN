import {SHOTS2} from './Film2';
import {words} from './kit';
const out: string[] = [];
SHOTS2.forEach((s, i) => { const d = ((SHOTS2[i + 1]?.from ?? s.from + 60) - s.from) / 30; out.push(`${i}\t${s.from}\t${d.toFixed(1)}s\t${words[s.wi].w}`); });
console.log(out.join('\n'));
