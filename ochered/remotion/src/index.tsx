// Точка входа: npx remotion render src/index.tsx Main out/x.mp4
import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender, registerRoot, staticFile } from "remotion";
import { Main } from "./Main";
import { TOTAL } from "./tl";

let fontsPromise: Promise<unknown> | null = null;
const CYR = "U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116";
const loadFonts = () => {
  if (fontsPromise) return fontsPromise;
  const V = (fam: string, file: string, d: FontFaceDescriptors) => new FontFace(fam, `url(${staticFile("fonts/" + file)})`, d);
  const faces = [
    V("SF Pro Display", "sf-pro-display-regular.otf", { weight: "400" }),
    V("Inter", "Inter-lat.woff2", { weight: "100 900" }),
    V("Inter", "Inter-cyr.woff2", { weight: "100 900", unicodeRange: CYR }),
    V("Playfair Display", "Playfair-it-lat.woff2", { weight: "400 700", style: "italic" }),
    V("Playfair Display", "Playfair-it-cyr.woff2", { weight: "400 700", style: "italic", unicodeRange: CYR }),
    V("Roboto Condensed", "RobotoCond-latin.woff2", { weight: "300 800" }),
    V("Roboto Condensed", "RobotoCond-cyrillic.woff2", { weight: "300 800", unicodeRange: CYR }),
    V("JetBrains Mono", "JetBrainsMono.ttf", { weight: "100 800" }),
    V("Bebas Neue", "Bebas_Neue_Cyrillic.ttf", { weight: "400" }),
    V("DM Serif Display", "DMSerifDisplay-Regular.ttf", { weight: "400" }),
    V("Montserrat", "Montserrat-var.ttf", { weight: "100 900" }),
  ];
  const all = Promise.all(faces.map((f) => f.load().then((x) => (document.fonts as unknown as { add: (y: FontFace) => void }).add(x), () => undefined)));
  fontsPromise = Promise.race([all, new Promise((r) => setTimeout(r, 20000))]);
  return fontsPromise;
};
const WithFonts: React.FC = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("шрифты"));
  useEffect(() => {
    let live = true;
    loadFonts().finally(() => { if (live) setOk(true); continueRender(h); });
    return () => { live = false; };
  }, [h]);
  return ok ? <Main /> : null;
};
const Root: React.FC = () => (
  <>
    <Composition id="Main" component={WithFonts} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
