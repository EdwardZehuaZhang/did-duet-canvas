import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';

const face = (file, weight) =>
  `@font-face{font-family:'Hubot Sans';font-style:normal;font-weight:${weight};` +
  `src:url(data:font/ttf;base64,${readFileSync(file).toString('base64')}) format('truetype');}`;
const fonts = face('fonts/HubotSans-Regular.ttf', 400) + face('fonts/HubotSans-Medium.ttf', 500);

const vid = (n) => {
  const p = `assets/vid-${n}.mp4`;
  if (!existsSync(p)) throw new Error(`missing ${p}`);
  return `data:video/mp4;base64,${readFileSync(p).toString('base64')}`;
};

for (const f of readdirSync('.').filter((f) => f.endsWith('.dc.html'))) {
  let src = readFileSync(f, 'utf8');
  let touched = false;
  if (src.includes('/*__FONTS__*/')) { src = src.replace('/*__FONTS__*/', fonts); touched = true; }
  for (const n of [1, 2, 3]) {
    if (src.includes(`__VIDEO${n}__`)) { src = src.split(`__VIDEO${n}__`).join(vid(n)); touched = true; }
  }
  if (touched) { writeFileSync(f, src); console.log(`  ${f}`); }
}
