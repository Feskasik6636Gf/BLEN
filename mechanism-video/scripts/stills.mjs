// Пробные кадры одним запуском браузера: node scripts/stills.mjs <Comp> <outDir> 40 200 380 ...
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [comp, out, ...frames] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), onProgress: () => {} });
const browser = await openBrowser('chrome', { browserExecutable: process.env.CHROME_BIN || null, chromiumOptions: { gl: 'angle' } });
const composition = await selectComposition({ serveUrl, id: comp, puppeteerInstance: browser });
for (const f of frames) {
  const file = path.join(out, `f${String(f).padStart(4, '0')}.jpg`);
  for (let a = 0; a < 3; a++) {
    try {
      await renderStill({ serveUrl, composition, frame: Number(f), output: file, imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser, chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000 });
      console.log('ok', file);
      break;
    } catch (e) { console.log('retry', f, String(e).slice(0, 300)); }
  }
}
await browser.close({ silent: true });
