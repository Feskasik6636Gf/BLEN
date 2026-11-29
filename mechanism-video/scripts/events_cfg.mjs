// events.json из конфига сцены (для scripts/sound/compose.py скилла).
// node scripts/events_cfg.mjs <файл-сцены.tsx> <ИМЯ_КОНФИГА> <out.json>
// Конфиг — объект типа Config (см. src/scenes/Main.tsx); свои события — в CONFIG.events: [{ f, type, ... }].
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [file, name, out = 'out/events.json'] = process.argv.slice(2);
const tmp = path.resolve('.tmp_events_cfg.mjs');
const shim = path.resolve('.tmp_events_entry.ts');
fs.writeFileSync(shim, `import * as M from './${file.split(String.fromCharCode(92)).join('/')}';\nimport { eventsFromConfig } from './src/scenes/Main';\nexport const EV = eventsFromConfig((M as any)['${name}']);\n`);
await build({ entryPoints: [shim], bundle: true, format: 'esm', platform: 'node', outfile: tmp, logLevel: 'error', jsx: 'automatic',
  external: ['@remotion/three', '@react-three/*', 'postprocessing', '@remotion/renderer', '@remotion/bundler'] });
const M = await import(pathToFileURL(tmp).href);
fs.rmSync(tmp); fs.rmSync(shim);
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, JSON.stringify(M.EV, null, 1));
console.log(out, M.EV.events.length, 'событий', M.EV.duration_s, 'с');
