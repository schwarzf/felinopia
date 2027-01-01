// Geht die veröffentlichte Website durch: jede Seite aus der Sitemap und in allen Sprachen alle Funktionen, auf Handy, Tablet und Computer.
//   BROWSER=webkit node tools/live.js [Adresse]     Auf GitHub: gh workflow run live.yml
// Die Besuche zählen nicht mit. Bilder landen in .cache/live/.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { launch } from './browser.js';

const { devices } = createRequire(import.meta.url)('playwright');
const HOME = process.argv[2] ?? 'https://felinopia.com/';
const ENGINE = process.env.BROWSER ?? 'chromium';
const SHOTS = new URL('../.cache/live/', import.meta.url);
mkdirSync(SHOTS, { recursive: true });

const DEVICES = {
  handy: devices[ENGINE === 'webkit' ? 'iPhone 13' : 'Pixel 7'],
  tablet: devices['iPad (gen 7)'],
  computer: { viewport: { width: 1366, height: 768 } },
};
const LANGS = process.env.LANGS?.split(',') ?? ['', 'en/', 'fr/', 'es/', 'pt/', 'it/']; // LANGS=it/ nur diese, ohne die Seiten einzeln

const problems = [];
const report = (where, text) => { const line = `${where}: ${text}`; if (!problems.includes(line)) { problems.push(line); console.log(`✖ ${line}`); } };
const browser = await launch(ENGINE);

async function open(name, where) {
  const options = { ...DEVICES[name], deviceScaleFactor: 1, timezoneId: 'Europe/Berlin', locale: 'de-DE', reducedMotion: 'reduce' };
  if (ENGINE !== 'chromium') delete options.userAgent; // sonst gibt sich Firefox als Chrome aus
  if (ENGINE === 'firefox') delete options.isMobile; // kennt Firefox nicht
  const context = await browser.newContext(options);
  context.setDefaultTimeout(15_000);
  context.setDefaultNavigationTimeout(40_000);
  await context.addInitScript(() => localStorage.setItem('tbTrackingEnabled', 'no'));
  const page = await context.newPage();
  const sounds = [];
  page.on('pageerror', (error) => report(where(), error.message));
  page.on('console', (message) => { if (message.type() === 'error') report(where(), message.text()); });
  page.on('response', (response) => {
    if (response.status() >= 400 && response.status() !== 416) report(where(), `${response.status()} ${response.url()}`);
    if (response.url().includes('/meows/')) sounds.push(response.url());
  });
  page.on('request', (request) => { if (!request.url().startsWith(HOME) && !/^(data|blob|about):/.test(request.url())) report(where(), `fremder Server: ${request.url()}`); });
  return { context, page, sounds };
}
async function inParallel(count, list, work) {
  const queue = [...list];
  await Promise.all(Array.from({ length: count }, async () => { while (queue.length) await work(queue.shift()); }));
}

// Jede Seite: lädt ohne Fehler, hat eine Überschrift, alle Bilder sind da, nichts ragt über den Rand.
const pages = [...(await (await fetch(`${HOME}sitemap.xml`)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url.replace('https://felinopia.com/', HOME));
if (process.env.LANGS) pages.length = 0;
const shares = Array.from({ length: 4 }, (_, i) => pages.filter((_page, j) => j % 4 === i));
await inParallel(4, shares, async (list) => {
  let at = '';
  const { context, page } = await open('handy', () => at);
  for (const url of list) {
    at = url.replace(HOME, '/');
    try {
      await page.goto(url);
      const look = await page.evaluate(async () => {
        const images = [...document.images];
        for (const image of images) image.loading = 'eager';
        await Promise.race([Promise.all(images.map((image) => image.decode().catch(() => {}))), new Promise((done) => { setTimeout(done, 10_000); })]);
        return { broken: images.filter((image) => image.getAttribute('src') && !image.naturalWidth).map((image) => image.src), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, headings: document.querySelectorAll('h1').length, menu: document.querySelectorAll('.menu a').length };
      });
      if (look.broken.length) report(at, `Bild fehlt: ${look.broken.join()}`);
      if (look.wide > 0) report(at, `${look.wide} px zu breit`);
      if (look.headings !== 1) report(at, `${look.headings} Überschriften`);
      if (look.menu !== 5) report(at, `${look.menu} Menüpunkte`);
    } catch (error) { report(at, error.message.split('\n')[0]); }
  }
  await context.close();
});
console.log(`${ENGINE} ${browser.version()}: ${pages.length} Seiten geladen`);

// Alle Funktionen, wie ein Besucher sie benutzt
let steps = 0;
const rounds = LANGS.flatMap((lang) => Object.keys(DEVICES).map((name) => [lang, name]));
await inParallel(3, rounds, async ([lang, name]) => {
  let step = '';
  const { context, page, sounds } = await open(name, () => `${lang || 'de/'} ${name}, ${step}`);
  const check = async (title, work) => {
    step = title;
    steps += 1;
    try { await work(); } catch (error) {
      report(`${lang || 'de/'} ${name}, ${title}`, error.message.split('\n').slice(0, 2).join(' '));
      await page.screenshot({ path: new URL(`fehler-${ENGINE}-${lang.slice(0, 2) || 'de'}-${name}-${steps}.png`, SHOTS).pathname }).catch(() => {});
    }
  };
  const need = (truth, text) => { if (!truth) throw new Error(text); };
  const shot = (title) => (lang === '' ? page.screenshot({ path: new URL(`${ENGINE}-${name}-${title}.png`, SHOTS).pathname }) : null);
  const count = (selector, n) => page.waitForFunction(([target, number]) => [...document.querySelectorAll(target)].filter((one) => one.getClientRects().length).length === number, [selector, n]);
  const drawn = () => page.waitForFunction(() => { const image = document.querySelector('#sharing > img'); return !document.querySelector('#sharing').hasAttribute('aria-busy') && image.complete && image.naturalWidth > 0; });
  const turnAll = async (n) => { for (let i = 1; i <= n; i += 1) { await page.locator('.pick').last().click(); await count('.readings section', i); } };
  await page.goto(HOME + lang);
  const paths = await page.locator('.choice a').evaluateAll((links) => links.map((link) => link.href));
  const areas = await page.locator('.menu a').evaluateAll((links) => links.map((link) => link.href));

  await check('Startseite', async () => { need(paths.length === 7, `${paths.length} Legungen`); await shot('start'); });
  await check('Karte des Tages mit Ton und Bild', async () => {
    await page.locator('.pick').first().click();
    await page.waitForSelector('#reading:not([hidden])');
    need((await page.locator('#reading h2').innerText()).length > 2, 'kein Name');
    await page.waitForFunction(() => document.querySelector('.front')?.naturalWidth > 0);
    await page.click('#share');
    await drawn();
    await shot('karte');
    need(sounds.length > 0, 'kein Ton geladen');
  });
  await check('Album zeigt die Karte', async () => { await page.goto(areas[3]); need((await page.evaluate(() => JSON.parse(localStorage.getItem('katzentarot-album')))).length === 1, 'nicht gespeichert'); await shot('album'); });
  for (const [i, n] of [[1, 3], [2, 10], [4, 3], [5, 3]]) {
    await check(paths[i].replace(HOME, '/'), async () => {
      await page.goto(paths[i]);
      await turnAll(n);
      await page.click('#share');
      await drawn();
      await shot(`legung-${i}`);
    });
  }
  await check('Jahreskarte', async () => { await page.goto(paths[3]); await page.locator('.pick').first().click(); await page.waitForSelector('#reading:not([hidden])'); await shot('jahreskarte'); });
  await check('Quiz', async () => {
    await page.goto(paths[6]);
    for (let i = 0; i < 6; i += 1) await page.locator('.ask:visible button').nth(i % 2).click();
    await page.waitForSelector('#reading:not([hidden])');
    await shot('quiz');
  });
  await check('Meine Katze', async () => {
    await page.goto(areas[4]);
    await page.locator('label:has([name=coat][value=grey])').click();
    await page.fill('#name', 'Testkatze');
    await shot('katze');
    await page.click('#editor [type=submit]');
    await page.waitForURL((url) => url.href !== areas[4]);
    need((await page.evaluate(() => JSON.parse(localStorage.getItem('cat')))).name === 'Testkatze', 'nicht gespeichert');
  });
  await check('Tagebuch', async () => {
    await page.goto(areas[1]);
    const [text, image] = await page.locator('.entries a').first().evaluate((one) => ['span', 'img'].map((part) => one.querySelector(part).getBoundingClientRect().toJSON()));
    need(name === 'handy' ? text.bottom <= image.top : image.right <= text.left, 'Text und Bild stehen falsch');
    await shot('tagebuch');
    await page.locator('.entries a').first().click();
    await page.waitForSelector('article.diary .comic img');
  });
  await check('Menü', async () => {
    for (const i of [0, 1, 2, 3, 4]) { await page.locator('.menu a').nth(i).click(); await page.waitForURL(areas[i]); await page.waitForLoadState(); need(await page.locator('.menu a').nth(i).getAttribute('aria-current'), `Bereich ${i + 1} nicht markiert`); }
    await page.locator('.menu a').first().click();
    await page.waitForURL(areas[0]);
    await page.waitForLoadState();
  });
  await check('Auswahl, dunkel und Sprache', async () => {
    await page.click('.choice summary');
    await count('.choice a', 7);
    await shot('auswahl');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.choice').open);
    const ground = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const before = await ground();
    await page.click('#theme');
    await page.waitForFunction((old) => getComputedStyle(document.body).backgroundColor !== old, before);
    await page.reload();
    need(await ground() !== before, 'Farbwahl vergessen');
    await shot('dunkel');
    await page.click('.languages summary');
    await page.click(`.languages [hreflang=${lang === 'en/' ? 'de' : 'en'}]`);
    await page.waitForURL(HOME + (lang === 'en/' ? '' : 'en/'));
  });
  await context.close();
});
await browser.close();

console.log(`${steps} Abläufe in ${LANGS.length} Sprachen auf ${Object.keys(DEVICES).join(', ')}`);
console.log(`${problems.length} Auffälligkeiten`);
process.exit(problems.length ? 1 : 0);
