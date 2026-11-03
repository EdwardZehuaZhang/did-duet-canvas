import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const face = (file, weight) =>
  `@font-face{font-family:'Hubot Sans';font-style:normal;font-weight:${weight};` +
  `src:url(data:font/ttf;base64,${readFileSync(file).toString('base64')}) format('truetype');}`;

const block = face('fonts/HubotSans-Regular.ttf', 400) + face('fonts/HubotSans-Medium.ttf', 500);

let n = 0;
for (const f of readdirSync('.').filter((f) => f.endsWith('.dc.html'))) {
  const src = readFileSync(f, 'utf8');
  if (!src.includes('/*__FONTS__*/')) continue;
  writeFileSync(f, src.replace('/*__FONTS__*/', block));
  n++;
}
console.log(`injected Hubot Sans (400,500) into ${n} artboards — ${(block.length / 1024).toFixed(0)} KB each`);
