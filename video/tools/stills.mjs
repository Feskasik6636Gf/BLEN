// Быстрые пробные кадры: node tools/stills.mjs <Composition> <кадр,кадр,...> [папка] [масштаб]
// Собирает проект один раз и снимает несколько кадров подряд.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const browserExecutable = process.env.BROWSER || undefined;
const [comp = 'Film', framesArg = '0', outDir = 'out/stills', scaleArg = '1'] = process.argv.slice(2);
const frames = framesArg.split(',').map(Number);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => c});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable});
for (const f of frames) {
  const out = path.join(outDir, `${comp}_${String(f).padStart(5, '0')}.jpg`);
  await renderStill({composition, serveUrl, output: out, frame: Math.min(f, composition.durationInFrames - 1), imageFormat: 'jpeg', jpegQuality: 88, scale: Number(scaleArg), browserExecutable, chromiumOptions: {gl: 'angle'}});
  console.log(out);
}
