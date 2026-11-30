// node sheet.mjs out.jpg t1 t2 … (секунды итогового видео) — лист кадров для самопроверки
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execSync } from "child_process";
import fs from "fs";
const [out, ...ts] = process.argv.slice(2);
const SC = +(process.env.SCALE || 1 / 3);
const serveUrl = fs.existsSync((process.env.BUILD || "build") + "/index.html") ? (process.env.BUILD || "build") : await bundle({ entryPoint: "src/index.tsx" });
const browser = await openBrowser("chrome");
const comp = await selectComposition({ serveUrl, id: process.env.COMP || "Main", puppeteerInstance: browser });
fs.mkdirSync("out/st", { recursive: true });
const files = [];
for (const t of ts) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(+t * 30));
  const f = `out/st/${t}.jpg`;
  await renderStill({ composition: comp, serveUrl, frame, output: f, imageFormat: "jpeg", scale: SC, puppeteerInstance: browser });
  files.push(f);
}
await browser.close({ silent: true });
const cols = comp.height > comp.width ? 6 : 4; const TW = Math.round(comp.width * SC), TH = Math.round(comp.height * SC);
const inputs = files.map((f) => `-i "${f}"`).join(" ");
const n = files.length;
const lay = files.map((_, i) => `${(i % cols) * TW}_${Math.floor(i / cols) * TH}`).join("|");
execSync(`ffmpeg -v error -y ${inputs} -filter_complex "${files.map((_, i) => `[${i}]drawtext=fontfile=public/fonts/Onest.ttf:text='${ts[i]}':x=8:y=8:fontsize=22:fontcolor=red:box=1:boxcolor=white@0.7[d${i}]`).join(";")};${files.map((_, i) => `[d${i}]`).join("")}xstack=inputs=${n}:layout=${lay}:fill=black" "${out}"`);
console.log("ok", out);
// чистим временные копии роликов, иначе они съедают диск
for (const d of fs.readdirSync(process.env.TMP || ".")) if (d.startsWith("remotion-v") || d.startsWith("puppeteer_dev_chrome_profile")) fs.rmSync((process.env.TMP || ".") + "/" + d, { recursive: true, force: true });
