import {continueRender, delayRender, staticFile} from 'remotion';
// Шрифты OFL из public/fonts. Загружаются один раз до первого кадра.
const FONTS: [string, string, string][] = [
  ['YihSerif', 'fonts/PlayfairDisplay.ttf', '400 900'],
  ['YihSans', 'fonts/Montserrat.ttf', '100 900'],
];
let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const h = delayRender('fonts');
  Promise.all(
    FONTS.map(([fam, file, weight]) => {
      const f = new FontFace(fam, 'url(' + staticFile(file) + ')', {weight});
      return f.load().then((x) => (document as any).fonts.add(x));
    }),
  ).then(
    () => continueRender(h),
    () => continueRender(h),
  );
};
