// Malt die Vorschaubilder für Links in sozialen Medien. Nötig nach Änderungen an Karten, Namen oder Sprüchen: node tools/previews.js. Unverändertes bleibt stehen, mit --all entsteht alles neu.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { chromium } from 'playwright';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root));
const languages = readdirSync(new URL('site/assets/', root)).flatMap((file) => /^deck-(\w+)\.js$/.exec(file)?.[1] ?? []);
const known = process.argv.includes('--all') ? {} : JSON.parse(read('data/previews.json'));
const image = (svg) => `<img src="data:image/svg+xml;base64,${svg.toString('base64')}">`;
const style = `<style>
  @font-face { font-family: Federo; src: url(data:font/woff2;base64,${read('site/assets/federo-latin-400-normal.woff2').toString('base64')}); }
  * { box-sizing: border-box; margin: 0; }
  body { display: flex; align-items: center; gap: 60px; width: 1200px; height: 630px; padding: 0 70px; background: linear-gradient(#1b2c4c, #0b1222); color: #f4e6c8; font: 44px/1.3 Federo; }
  body::before { content: ""; position: absolute; inset: 18px; border: 3px solid #e6b04f; }
  img { height: 540px; filter: drop-shadow(0 8px 16px #0008); }
  div { flex: 1; }
  h1 { font-size: 66px; line-height: 1.1; font-weight: 400; text-wrap: balance; }
  p { margin-top: 26px; text-wrap: balance; }
  small { display: block; margin-top: 34px; color: #e6b04f; font-size: 32px; }
  .deck { display: flex; flex: none; } .deck img { height: 440px; } .deck img + img { margin-left: -130px; }
</style>`;

const made = {};
const jobs = [];
for (const lang of languages) {
  const { DECK, LABELS } = vm.runInNewContext(`const window = {}; ${read(`site/assets/deck-${lang}.js`)} ${read(`site/assets/labels-${lang}.js`)}; window`);
  const { picture: { site }, draw: { open, close } } = LABELS;
  const home = read(`site/${lang === 'de' ? '' : `${lang}/`}index.html`).toString();
  const [, lead] = /<p class="lead">(.*?[.!]) /.exec(home); // nur der erste Satz
  mkdirSync(new URL(`site/assets/previews/${lang}/`, root), { recursive: true });
  for (const { id, texts: [name, quote] } of DECK) {
    const svg = read(`site/cards/${lang}/${id}.svg`);
    made[`${lang}/${id}`] = createHash('sha256').update(svg).update(name + quote).digest('hex').slice(0, 12);
    if (made[`${lang}/${id}`] === known[`${lang}/${id}`] && existsSync(new URL(`site/assets/previews/${lang}/${id}.jpg`, root))) continue;
    jobs.push([`${lang}/${id}`, `${image(svg)}<div><h1>${name}</h1><p>${open}${quote}${close}</p><small>${site}</small></div>`]);
  }
  const deck = ['02-hohepriesterin', '19-sonne', '18-mond'].map((id) => image(read(`site/cards/${lang}/${id}.svg`))).join('');
  jobs.push([`${lang}/katzentarot`, `<span class="deck">${deck}</span><div><h1>${site}</h1><p>${lead}</p></div>`]);
}

const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [path, content] = job;
    await page.setContent(`<!doctype html><meta charset="utf-8">${style}<body>${content}`);
    await page.evaluate(() => Promise.all([document.fonts.load('44px Federo'), ...[...document.images].map((picture) => picture.decode())]));
    await page.screenshot({ path: fileURLToPath(new URL(`site/assets/previews/${path}.jpg`, root)), type: 'jpeg', quality: 80 });
  }
}));
await browser.close();
writeFileSync(new URL('data/previews.json', root), `${JSON.stringify(made, null, 1)}\n`);
