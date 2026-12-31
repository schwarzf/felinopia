// Malt die Vorschaubilder für Links in sozialen Medien. Nötig nach Änderungen an Karten, Namen oder Sprüchen: npm run previews. Unverändertes bleibt stehen, mit --all entsteht alles neu.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { launch } from './browser.js';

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
const PREVIEWS = 'src/assets/previews';
const jobs = [];
for (const lang of languages) {
  const { DECK, LABELS } = vm.runInNewContext(`const window = {}; ${read(`site/assets/deck-${lang}.js`)} ${read(`site/assets/labels-${lang}.js`)}; window`);
  const { picture: { site }, draw: { open, close } } = LABELS;
  const home = read(`site/${lang === 'de' ? '' : `${lang}/`}index.html`).toString();
  const [, lead] = /<p class="lead">(.*?[.!]) /.exec(home); // nur der erste Satz
  mkdirSync(new URL(`src/assets/previews/${lang}/`, root), { recursive: true });
  for (const { id, texts: [name, quote] } of DECK) {
    const svg = read(`site/cards/${lang}/${id}.svg`);
    made[`${lang}/${id}`] = createHash('sha256').update(svg).update(name + quote).digest('hex').slice(0, 12);
    if (made[`${lang}/${id}`] === known[`${lang}/${id}`] && existsSync(new URL(`src/assets/previews/${lang}/${id}.jpg`, root))) continue;
    jobs.push([`${PREVIEWS}/${lang}/${id}`, `${image(svg)}<div><h1>${name}</h1><p>${open}${quote}${close}</p><small>${site}</small></div>`]);
  }
  const deck = ['02-hohepriesterin', '19-sonne', '18-mond'].map((id) => image(read(`site/cards/${lang}/${id}.svg`))).join('');
  const start = `${lang}/katzentarot`;
  made[start] = createHash('sha256').update(deck + site + lead).digest('hex').slice(0, 12);
  if (made[start] !== known[start] || !existsSync(new URL(`${PREVIEWS}/${start}.jpg`, root))) jobs.push([`${PREVIEWS}/${start}`, `<span class="deck">${deck}</span><div><h1>${site}</h1><p>${lead}</p></div>`]);
}

// Taros Tagebuch, auch die Einträge, die erst noch erscheinen
const hand = `<style>@font-face { font-family: Hand; src: url(data:font/woff2;base64,${read('src/assets/patrick-hand-latin-400-normal.woff2').toString('base64')}); } body { color: #1d1b22; font-family: Hand; } body::before { border-color: #1d1b22; } img { filter: none; height: 520px; } h1 { font-size: 76px; } small { color: #b0452f; font-size: 44px; }</style>`;
for (const [entry, { ground, title, name, panel }] of Object.entries(JSON.parse(execFileSync('python3', ['tools/diary.py', '--previews'], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 })))) {
  const [lang, day] = entry.split('/');
  const target = `data/diary/${day}/preview-${lang}`;
  made[`diary/${entry}`] = createHash('sha256').update(panel + title).digest('hex').slice(0, 12);
  if (made[`diary/${entry}`] === known[`diary/${entry}`] && existsSync(new URL(`${target}.jpg`, root))) continue;
  jobs.push([target, `${hand}<style>body { background: ${ground}; }</style>${image(Buffer.from(panel))}<div><h1>${title}</h1><small>${name}</small></div>`]);
}

const browser = await launch();
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [path, content] = job;
    await page.setContent(`<!doctype html><meta charset="utf-8">${style}<body>${content}`);
    await page.evaluate(() => Promise.all([document.fonts.load('44px Federo'), document.fonts.load('44px Hand'), ...[...document.images].map((picture) => picture.decode())]));
    await page.screenshot({ path: fileURLToPath(new URL(`${path}.jpg`, root)), type: 'jpeg', quality: 80 });
  }
}));
await browser.close();
writeFileSync(new URL('data/previews.json', root), `${JSON.stringify(made, null, 1)}\n`);
