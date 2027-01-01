// Gemeinsames der Browsertests: Server, Browser und wiederkehrende Schritte.
import { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { launch } from '../../tools/browser.js';
import { dataOf, languageOf, pagesIn, site } from '../site.js';

const require = createRequire(import.meta.url);
export const ENGINE = process.env.BROWSER ?? 'chromium'; // chromium (Chrome, Edge, Android), webkit (Safari) oder firefox
const { devices } = require('playwright');
export { devices };
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

export const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.ics': 'text/calendar', '.webmanifest': 'application/manifest+json' };
export const all = pagesIn(site);
// Die Kartenseiten haben denselben Aufbau, deshalb genügen im Browser je Sprache einige mit kurzem und langem Namen.
const samples = ['karten/der-narr/', 'karten/koenigin-der-schwerter/', 'en/cards/the-high-priestess/', 'en/cards/king-of-pentacles/'];
export const pagesOf = (lang) => {
  const byLength = dataOf(lang).DECK.toSorted((a, b) => a.texts[0].length - b.texts[0].length).map(({ path }) => path);
  const isCard = (page) => byLength.some((path) => page.endsWith(`/${path}/`));
  const chosen = (page) => samples.includes(page) || [byLength.at(0), byLength.at(-1)].some((path) => page.endsWith(`/${path}/`));
  // Auch die Einträge in Taros Tagebuch sind gleich aufgebaut: auf Deutsch alle, sonst der mit dem längsten und der mit dem kürzesten Titel.
  const entries = all.filter((page) => languageOf(page) === lang && readFileSync(new URL(`${page}index.html`, site), 'utf8').includes('<article class="diary">'));
  const skipped = lang === 'de' ? [] : entries.toSorted((a, b) => b.length - a.length).slice(1, -1);
  return all.filter((page) => languageOf(page) === lang && !skipped.includes(page) && (!isCard(page) || chosen(page)));
};
export const MINKA = '&cat=black.bib.green&name=Minka';
export let home;
let server;
export let browser;
let outdated = false;
// Liefert statt Programm und Gestaltung den Stand von gestern.
export const serveOutdated = (value) => { outdated = value; };

before(async () => {
  server = createServer((request, response) => {
    const path = new URL(request.url, 'http://x').pathname;
    try {
      const file = path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
      const old = outdated && /\.(css|js)$/.test(file);
      const body = old ? '/* Stand von gestern */' : readFileSync(new URL(file, site));
      const headers = { 'content-type': types[extname(file)], 'cache-control': 'max-age=600', 'accept-ranges': 'bytes' };
      // Safari holt Töne wie auf GitHub Pages in Teilen.
      const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '') ?? [];
      if (from === undefined) { response.writeHead(200, headers).end(body); return; }
      // Hat der Browser schon alles, fragt er hinter dem Ende weiter. Echte Server antworten dann mit 416, sonst lehnt Firefox den Ton ab.
      if (Number(from) >= body.length) { response.writeHead(416, { 'content-range': `bytes */${body.length}` }).end(); return; }
      const last = to ? Math.min(Number(to), body.length - 1) : body.length - 1;
      response.writeHead(206, { ...headers, 'content-range': `bytes ${from}-${last}/${body.length}` }).end(body.subarray(Number(from), last + 1));
    } catch {
      response.writeHead(404, { 'content-type': types['.html'] }).end(readFileSync(new URL('404.html', site))); // wie GitHub Pages
    }
  });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  home = `http://127.0.0.1:${server.address().port}/`;
  browser = await launch(ENGINE);
});

after(async () => {
  await browser?.close();
  server?.close();
});

// Öffnet eine Seite und sammelt alles, was nie vorkommen darf: Fehler, fehlende Dateien, fremde Server, übertragene Namen.
export async function open(t, path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', locale: 'de-DE', ...options });
  context.setDefaultTimeout(8000);
  context.setDefaultNavigationTimeout(25_000); // Auf ausgelasteten Testservern lädt Safari eine Seite manchmal erst nach vielen Sekunden.
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  // 416 ist kein Fehler: So antworten Server, wenn der Browser beim Ton hinter dem Ende weiterfragt.
  page.on('response', (response) => { if (response.status() >= 400 && response.status() !== 416) problems.push(`${response.status()} ${response.url()}`); });
  page.on('request', (request) => {
    const url = request.url();
    if (/^(data|blob):/.test(url)) return;
    if (!url.startsWith(home)) problems.push(`fremder Server: ${url}`);
    if (/minka/i.test(url.split('#')[0])) problems.push(`Name übertragen: ${url}`);
  });
  t.after(() => context.close());
  await page.goto(home + path);
  return { page, problems };
}
export const opened = (page) => page.waitForSelector('#reading:not([hidden])');

// Nach der Karte des Tages zieht man frei, nur diese Karten stehen in der Adresszeile.
export const drawFreely = async (page, index = 0) => {
  await page.locator('.pick').first().click();
  await opened(page);
  await page.click('#again');
  await page.locator('.pick').nth(index).click();
  await opened(page);
};
// Öffnet die Sprachauswahl und wechselt.
export const switchTo = async (page, tag) => {
  await page.click('.languages summary');
  await page.click(`.languages [hreflang=${tag}]`);
};
export const heading = (page) => page.locator('#reading h2').innerText();
export const saveMinka = (page, called = 'Minka') => page.evaluate((name) => localStorage.setItem('cat', JSON.stringify({ coat: 'black', pattern: 'bib', eyes: 'green', name })), called);
export const ownPicture = (page, selector) => page.waitForFunction((target) => document.querySelector(target).src.startsWith('data:image/svg+xml'), selector);

// Teilen-Menü und Zwischenablage gibt es im Testbrowser nicht, deshalb werden sie nachgebildet.
export const fakeShare = (page, { share, clipboard, files }) => page.evaluate((modes) => {
  window.calls = [];
  const seen = (data) => {
    if (typeof data === 'string') return data;
    return data.files ? data.files.map(({ name, type, size }) => [name, type, size, Object.keys(data).join()]) : data.url;
  };
  const fake = (kind, mode) => (mode === undefined ? undefined : async (data) => {
    window.calls.push([kind, seen(data)]);
    if (mode !== 'ok') throw new DOMException('abgelehnt', mode);
  });
  Object.defineProperty(navigator, 'share', { configurable: true, value: fake('share', modes.share) });
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: modes.files === undefined ? undefined : (data) => !data.files || modes.files });
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: modes.clipboard && { writeText: fake('clipboard', modes.clipboard) } });
}, { share, clipboard, files });
// Öffnet bei Bedarf das Feld zum Teilen und teilt den Link.
export const shareLink = async (page) => {
  if (!await page.locator('#sharing').isVisible()) await page.click('#share');
  const known = await page.evaluate(() => window.calls?.length);
  await page.click('#send-link');
  // Firefox meldet den Klick manchmal als erledigt, bevor die Seite darauf reagiert hat.
  if (known !== undefined) await page.waitForFunction((count) => window.calls.length > count || document.querySelector('.link'), known);
};
// Das Bild zum Teilen ist fertig gezeichnet.
export const drawn = (page) => page.waitForFunction(() => !document.querySelector('#sharing').hasAttribute('aria-busy') && document.querySelector('#sharing > img').complete && document.querySelector('#sharing > img').naturalWidth > 0);
export const calls = (page) => page.evaluate(() => window.calls);
export const axeClean = async (page, state) => {
  await page.evaluate(axe);
  assert.deepEqual(await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)), [], state);
};
// Wie bei gesperrtem Speicher, zum Beispiel wenn der Browser alle Websitedaten ablehnt
export const blockStorage = (page) => page.addInitScript(() => {
  for (const method of ['getItem', 'setItem', 'removeItem']) Storage.prototype[method] = () => { throw new DOMException('gesperrt', 'SecurityError'); };
});
export const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
export const turned = (page, count) => page.waitForFunction((n) => document.querySelectorAll('#spread .readings section:not([hidden])').length === n, count);
// Legungen: Namen über den Plätzen, Feld einer Karte in DECK, drei Karten umdrehen und ihre Kennungen aus der Adresse lesen
export const names = (page) => page.locator('.spot-name').allInnerTexts();
export const headings = (page) => page.locator('.readings h2').allInnerTexts();
export const FIELD = { detail: 3, cat: 5, both: 6 };
export const textOf = (page, id, field) => page.evaluate((search) => window.DECK.find((card) => card.id === search.id).texts[search.field], { id, field });
export const turnThree = async (page) => {
  for (let i = 1; i <= 3; i += 1) {
    await page.locator('.pick').first().click();
    await turned(page, i);
  }
  return decodeURIComponent(new URL(page.url()).hash).slice(1).split('&')[0].split(',');
};

// Karte des Tages: gestellte Uhr, Ortszeit Berlin
export const BERLIN = { timezoneId: 'Europe/Berlin' };
export const album = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('katzentarot-album')));
export const eyebrow = (page) => page.locator('#reading .day');
export const drawFirst = async (page) => { await page.locator('.pick').first().click(); await opened(page); return heading(page); };
export async function openAt(t, time, path = '', options = {}) {
  const result = await open(t, 'datenschutz/', { ...BERLIN, ...options });
  await result.page.clock.setFixedTime(new Date(time));
  await result.page.goto(home + path);
  return result;
}

// Füllt das Album mit einer Karte je Tag.
export const IDS = readFileSync(new URL('../../data/cards/de.tsv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((line) => line.split('\t')[0]);
const dayAfter = (start, days) => new Date(Date.parse(`${start}T12:00Z`) + days * 864e5).toISOString().slice(0, 10);
export const collect = (page, ids, start = '2027-01-05') => page.evaluate((entries) => localStorage.setItem('katzentarot-album', JSON.stringify(entries)), ids.map((id, i) => ({ date: dayAfter(start, i), id })));

// Öffnet die Auswahl der Legung und tippt einen Eintrag an.
export async function choose(page, name) {
  await page.click('.choice summary');
  await page.locator('.choice a', { hasText: name }).click();
}
