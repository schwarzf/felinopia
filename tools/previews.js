// Malt die Vorschaubilder für Links in sozialen Medien in die gebaute Website, eines je Karte, Startseite und Tagebucheintrag. Dauert etwa zehn Sekunden.
// Das geschieht bei jeder Veröffentlichung und bei npm run check, die Bilder stehen deshalb nicht in git. Ansehen: npm run previews, dann site/assets/previews/
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { launch } from './browser.js';

const root = new URL('../', import.meta.url);
const folder = new URL('site/assets/previews/', root);
const read = (path) => readFileSync(new URL(path, root));
const languages = readdirSync(new URL('site/assets/', root)).flatMap((file) => /^deck-(\w+)\.js$/.exec(file)?.[1] ?? []);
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

const jobs = []; // [Sprache/Name, Inhalt]
for (const lang of languages) {
  const { DECK, LABELS } = vm.runInNewContext(`const window = {}; ${read(`site/assets/deck-${lang}.js`)} ${read(`site/assets/labels-${lang}.js`)}; window`);
  const { picture: { site }, draw: { open, close } } = LABELS;
  const home = read(`site/${lang === 'de' ? '' : `${lang}/`}index.html`).toString();
  const [, lead] = /<p class="lead">(.*?[.!]) /.exec(home); // nur der erste Satz
  for (const { id, texts: [name, quote] } of DECK) {
    jobs.push([`${lang}/${id}`, `${image(read(`site/cards/${lang}/${id}.svg`))}<div><h1>${name}</h1><p>${open}${quote}${close}</p><small>${site}</small></div>`]);
  }
  const deck = ['02-hohepriesterin', '19-sonne', '18-mond'].map((id) => image(read(`site/cards/${lang}/${id}.svg`))).join('');
  jobs.push([`${lang}/katzentarot`, `<span class="deck">${deck}</span><div><h1>${site}</h1><p>${lead}</p></div>`]);
}

// Taros Tagebuch, nur was schon erschienen ist
const hand = `<style>@font-face { font-family: Hand; src: url(data:font/woff2;base64,${read('src/assets/patrick-hand-latin-400-normal.woff2').toString('base64')}); } body { color: #1d1b22; font-family: Hand; } body::before { border-color: #1d1b22; } img { filter: none; height: 520px; } h1 { font-size: 76px; } small { color: #b0452f; font-size: 44px; }</style>`;
for (const [entry, { ground, title, name, panel }] of Object.entries(JSON.parse(execFileSync('python3', ['tools/diary.py', '--previews'], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 })))) {
  const [lang, day] = entry.split('/');
  jobs.push([`${lang}/taro-${day}`, `${hand}<style>body { background: ${ground}; }</style>${image(Buffer.from(panel))}<div><h1>${title}</h1><small>${name}</small></div>`]);
}

for (const lang of languages) mkdirSync(new URL(`${lang}/`, folder), { recursive: true });
const count = jobs.length;
const browser = await launch();
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [name, content] = job;
    await page.setContent(`<!doctype html><meta charset="utf-8">${style}<body>${content}`);
    await page.evaluate(() => Promise.all([document.fonts.load('44px Federo'), document.fonts.load('44px Hand'), ...[...document.images].map((picture) => picture.decode())]));
    await page.screenshot({ path: fileURLToPath(new URL(`${name}.jpg`, folder)), type: 'jpeg', quality: 80 });
  }
}));
await browser.close();

// Jede Seite nennt in og:image ein Bild. Fehlt eines oder ist es leer, wird nicht veröffentlicht.
const site = new URL('site/', root);
const wanted = new Set(readdirSync(site, { recursive: true }).filter((file) => file.endsWith('index.html')).map((file) => /<meta property="og:image" content="[^"]*\/(assets\/previews\/[^"]+)">/.exec(readFileSync(new URL(file, site), 'utf8'))[1]));
const broken = [...wanted].filter((file) => { const size = statSync(new URL(file, site), { throwIfNoEntry: false })?.size ?? 0; return size < 15_000 || size > 200_000; });
if (broken.length || wanted.size !== count) {
  console.error(`${count} Bilder gemalt, ${wanted.size} gebraucht. Fehlend, leer oder zu groß: ${broken.join(', ') || 'keines'}`);
  process.exit(1);
}
console.log(`${count} Bilder`);
