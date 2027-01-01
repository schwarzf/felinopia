// Fotografiert die gebaute Website für den Rundgang: node video/tour/capture.js de → .cache/tour/de/*.jpg und *.svg
// Je Seite die ganze Länge ohne Menü und das Menü als eigener Streifen, damit man im Film scrollen kann.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from '../../tools/browser.js';

const lang = process.argv[2] ?? 'de';
const root = new URL('../../', import.meta.url);
const site = new URL('site/', root);
const target = new URL(`.cache/tour/${lang}/`, root);
const WIDTH = 390;
const HEIGHT = 780;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
execFileSync('python3', ['tools/build.py'], { cwd: root, env: { DIARY_NOW: '2027-01-02T12:00', ...process.env } });
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://x').pathname).slice(1);
  const file = path + (path === '' || path.endsWith('/') ? 'index.html' : '');
  try { response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'text/plain' }).end(readFileSync(new URL(file, site))); } catch { response.writeHead(404).end(); }
});
await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
const home = `http://127.0.0.1:${server.address().port}/${lang === 'de' ? '' : `${lang}/`}`;
const browser = await launch();
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce', timezoneId: 'Europe/Berlin', locale: 'de-DE', colorScheme: 'light' });
await context.addInitScript(() => localStorage.setItem('tbTrackingEnabled', 'no'));
const page = await context.newPage();
await page.clock.setFixedTime(new Date('2027-01-05T10:00:00+01:00'));

// Mitte eines Elements auf der ganzen Seite, dort tippt im Film die Pfote.
const spots = {};
const mark = async (name, locator) => { const { x, y, width, height } = await locator.boundingBox(); spots[name] = [x + width / 2, y + height / 2 + await page.evaluate(() => scrollY)].map(Math.round); };

const take = async (name, { longest = 3600, isSpread = false } = {}) => {
  const path = (suffix) => fileURLToPath(new URL(`${name}${suffix}.jpg`, target));
  await page.mouse.move(0, 0); // sonst ist die Antwort unter dem Zeiger hervorgehoben
  await page.evaluate(async () => {
    document.activeElement?.blur();
    for (const image of document.images) image.loading = 'eager';
    await Promise.all([...document.images].filter((image) => image.getAttribute('src')).map((image) => image.decode().catch(() => {})));
    scrollTo(0, 0);
  });

  await page.locator('.menu').screenshot({ path: path('-menu'), type: 'jpeg', quality: 92 });
  await page.addStyleTag({ content: '.menu{visibility:hidden!important}' });
  const height = Math.min(longest, await page.evaluate(() => document.documentElement.scrollHeight));
  // Bei Legungen ein hohes Fenster: Auf Bildern der ganzen Seite lässt Chromium manche umgedrehten Karten weg. Anderswo würden große Bilder darin noch größer.
  if (isSpread) {
    await page.setViewportSize({ width: WIDTH, height });
    await page.evaluate(() => new Promise((done) => { setTimeout(done, 250); }));
  }
  await page.screenshot({ path: path(''), type: 'jpeg', quality: 92, fullPage: true, clip: { x: 0, y: 0, width: WIDTH, height } });
  await page.setViewportSize({ width: WIDTH, height: HEIGHT });
  await page.evaluate(() => document.head.lastElementChild.remove());
};
const shownCards = (count) => page.waitForFunction((n) => document.querySelectorAll('.readings section:not([hidden])').length === n, count);

await page.goto(home);
const draws = await page.locator('.choice a').evaluateAll((links) => links.map((link) => link.href));
const areas = await page.locator('.menu a').evaluateAll((links) => links.map((link) => link.href));
await take('start');
await mark('pick', page.locator('.pick').nth(1));
// Als Karte des Tages die Vier der Stäbe: Es gibt Schinken.
await page.evaluate(() => localStorage.setItem('katzentarot-album', JSON.stringify([{ date: '2027-01-05', id: 'staebe-04' }])));
await page.reload();
await page.waitForSelector('#reading:not([hidden])');
await take('day');
for (const [name, index, count] of [['three', 1, 3], ['cross', 2, 10]]) {
  await page.goto(draws[index]);
  await take(`${name}-closed`, { longest: 1600, isSpread: true });
  for (let i = 1; i <= count; i += 1) { await page.locator('.pick').last().click(); await shownCards(i); }
  await take(name, { longest: 1600, isSpread: true });
}
await page.goto(draws[3]);
await page.locator('.pick').first().click();
await page.waitForSelector('#reading:not([hidden])');
await take('year');
await page.goto(draws[6]);
for (let i = 1; i <= 6; i += 1) {
  await take(`quiz-${i}`);
  const answer = page.locator('.ask:visible button').nth([0, 0, 1, 0, 0, 3][i - 1]);
  await mark(`quiz-${i}`, answer);
  await answer.click();
}
await page.waitForSelector('#reading:not([hidden])');
await take('quiz-end');
// Album mit einigen Karten
const deck = await page.evaluate(() => window.DECK.map(({ id, texts }) => [id, texts[0]]));
await page.evaluate((ids) => localStorage.setItem('katzentarot-album', JSON.stringify(ids.map((id, i) => ({ date: new Date(Date.UTC(2026, 10, 20 + i)).toISOString().slice(0, 10), id })))), deck.filter((_, i) => i % 2 === 0).map(([id]) => id));
await page.goto(areas[3]);
await take('album');
await page.goto(areas[1]);
await take('diary');
await page.locator('.entries a').last().click();
await page.waitForSelector('article.diary');
await take('entry');
// Taro gestaltet sich selbst.
await page.goto(areas[4]);
await take('cat-1');
for (const [step, [field, value]] of [['coat', 'black'], ['pattern', 'plain'], ['eyes', 'yellow']].entries()) {
  const choice = page.locator(`label:has([name=${field}][value=${value}])`);
  await page.evaluate(() => scrollTo(0, 0));
  await mark(field, choice);
  await choice.click();
  await take(`cat-${step + 2}`);
}
await page.fill('#name', 'Taro');
await page.evaluate(() => scrollTo(0, 0));
await mark('name', page.locator('#name'));
await take('cat-5');
// Alle Karten als Zeichnung, einmal wie gedruckt und einmal mit Taro
const taro = await page.evaluate(() => JSON.parse(localStorage.getItem('cat')));
const base = await page.evaluate(() => document.body.dataset.base);
const owns = await page.evaluate(([folder, cards, cat]) => Promise.all(cards.map(([id, name]) => window.OwnCat.render(folder, id, cat, name))), [base, deck, taro]);
const studio = await browser.newPage({ viewport: { width: 420, height: 720 } });
for (const [i, [id]] of deck.entries()) {
  for (const [name, source] of [['card', `data:image/svg+xml;base64,${readFileSync(new URL(`cards/${lang}/${id}.svg`, site), 'base64')}`], ['own', owns[i]]]) {
    await studio.setContent(`<style>body{margin:0;background:#16223f}img{display:block;width:420px;height:720px}</style><img src="${source.replaceAll('"', '%22')}">`);
    await studio.evaluate(() => document.images[0].decode());
    await studio.screenshot({ path: fileURLToPath(new URL(`${name}-${id}.jpg`, target)), type: 'jpeg', quality: 90 });
  }
}
writeFileSync(new URL('spots.json', target), JSON.stringify(spots));
await browser.close();
server.close();
