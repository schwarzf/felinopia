// Prüft die Website im Browser, ausgeliefert unter demselben Unterordner wie auf GitHub Pages.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const BASE = '/katzentarot/';
const site = new URL('../../site/', import.meta.url);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const all = readdirSync(site, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('index.html')).map((file) => file.slice(0, -'index.html'.length));
// Die Kartenseiten haben denselben Aufbau, deshalb genügen im Browser einige mit kurzem und langem Namen.
const samples = ['karten/der-narr/', 'karten/das-rad-des-schicksals/', 'karten/koenigin-der-schwerter/', 'en/cards/the-high-priestess/', 'en/cards/king-of-pentacles/'];
const paths = [...all.filter((path) => !/^(karten|en\/cards)\/./.test(path)), ...samples];
const MINKA = '&cat=black.bib.green&name=Minka';
let server;
let browser;
let home;

before(async () => {
  server = createServer((request, response) => {
    const path = new URL(request.url, 'http://x').pathname;
    try {
      if (!path.startsWith(BASE)) throw new Error('außerhalb');
      const file = path.slice(BASE.length) + (path.endsWith('/') ? 'index.html' : '');
      const body = readFileSync(new URL(file, site));
      response.writeHead(200, { 'content-type': types[extname(file)] }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  home = `http://127.0.0.1:${server.address().port}${BASE}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
});

// Öffnet eine Seite und sammelt alles, was nie vorkommen darf: Fehler, fehlende Dateien, fremde Server, übertragene Namen.
async function open(t, path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith('data:')) return;
    if (!url.startsWith(home)) problems.push(`fremder Server: ${url}`);
    if (/minka/i.test(url.split('#')[0])) problems.push(`Name übertragen: ${url}`);
  });
  t.after(() => context.close());
  await page.goto(home + path);
  return { page, problems };
}
const opened = (page) => page.waitForSelector('#reading:not([hidden])');
const heading = (page) => page.locator('h2').innerText();
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const colorScheme of ['light', 'dark']) {
  test(`Barrierefreiheit aller Seiten (${colorScheme})`, async (t) => {
    for (const path of [...paths, '#19-sonne', `en/#19-sonne${MINKA}`]) {
      const { page, problems } = await open(t, path, { colorScheme });
      if (path.includes('#')) await opened(page);
      await page.evaluate(axe);
      const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`));
      assert.deepEqual(found, [], path);
      assert.deepEqual(problems, [], path);
    }
  });
}

test('Handyansicht: nichts ragt über den Rand', async (t) => {
  for (const width of [320, 390]) {
    for (const path of [...paths, '#10-rad', `en/#02-hohepriesterin&cat=black.bib.green&name=${'W'.repeat(16)}`]) {
      const { page } = await open(t, path, { viewport: { width, height: 740 } });
      if (path.includes('#')) await opened(page);
      assert.ok(await overflow(page) <= 0, `${path || 'Startseite'} bei ${width} px`);
    }
  }
});

for (const lang of ['de', 'en']) {
  test(`Alle 78 Karten zeigen Bild und Texte (${lang})`, async (t) => {
    const { page, problems } = await open(t, lang === 'en' ? 'en/' : '');
    const wrong = await page.evaluate(async (language) => {
      const missing = [];
      for (const card of window.DECK) {
        location.hash = card.id;
        await new Promise((done) => { addEventListener('hashchange', () => setTimeout(done), { once: true }); });
        const front = document.querySelector('.front');
        await front.decode().catch(() => missing.push(`${card.id}: Bild`));
        if (!front.src.endsWith(`/cards/${language}/${card.id}.svg`)) missing.push(`${card.id}: falsches Bild`);
        const shown = ['h2', 'blockquote', '.meaning', '.image', '.detail', '.question'].map((part) => document.querySelector(`#reading ${part}`).textContent);
        card[language].forEach((text, i) => { if (!shown[i].includes(text)) missing.push(`${card.id}: Text ${i}`); });
      }
      return missing;
    }, lang);
    assert.deepEqual(wrong, []);
    assert.deepEqual(problems, []);
  });
}

test('Karte ziehen, Sprache wechseln, neu mischen', async (t) => {
  const { page, problems } = await open(t, '');
  await page.locator('.pick').nth(2).click();
  await opened(page);
  const { hash } = new URL(page.url());
  assert.match(hash, /^#[a-z\d]+-[a-z\d]+$/);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H2');
  await page.click('header [hreflang]');
  await opened(page);
  assert.equal(page.url(), `${home}en/${hash}`);
  await page.click('#again');
  assert.equal(await page.locator('#deck').isVisible(), true);
  assert.equal(new URL(page.url()).hash, '');
  assert.deepEqual(problems, []);
});

test('Hell und dunkel: Die Wahl bleibt auf anderen Seiten erhalten', async (t) => {
  const { page } = await open(t, '', { colorScheme: 'light' });
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.click('#theme');
  await page.goto(`${home}en/cards/`);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
});

test('Übersicht zeigt 78 Karten und öffnet die Seite der gewählten', async (t) => {
  const { page, problems } = await open(t, 'karten/');
  assert.equal(await page.locator('.cards a').count(), 78);
  await page.locator('.cards a').nth(19).click();
  await page.waitForURL('**/karten/die-sonne/');
  assert.equal(await page.locator('h1').innerText(), 'Die Sonne');
  await page.click('[rel=next]');
  await page.waitForURL('**/karten/das-gericht/');
  await page.click('header [hreflang]');
  await page.waitForURL('**/en/cards/judgement/');
  assert.deepEqual(problems, []);
});

test('Kartenseite: Teilen verweist ohne eigene Katze auf die Seite, mit ihr auf die Karte mit Katze', async (t) => {
  const { page, problems } = await open(t, 'en/cards/the-sun/', { permissions: ['clipboard-read', 'clipboard-write'] });
  const shared = async () => {
    await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined }); });
    await page.click('#share');
    await page.waitForFunction(() => document.getElementById('share').textContent === 'Link copied');
    return page.evaluate(() => navigator.clipboard.readText());
  };
  assert.equal(await shared(), page.url());
  await page.evaluate(() => localStorage.setItem('cat', JSON.stringify({ coat: 'black', pattern: 'bib', eyes: 'green', name: 'Minka' })));
  await page.reload();
  await page.waitForFunction(() => document.querySelector('h1').textContent === 'Minka as The Sun');
  assert.ok((await page.locator('.card img').getAttribute('src')).startsWith('data:image/svg+xml'));
  assert.equal(await shared(), `${home}en/#19-sonne${MINKA}`);
  assert.deepEqual(problems, []);
});

test('Eigene Katze: gestalten, ziehen, teilen, löschen', async (t) => {
  const { page, problems } = await open(t, '', { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.click('#make');
  await page.waitForURL('**/meine-katze/');
  await page.waitForFunction(() => document.getElementById('preview').src.startsWith('data:'));
  const first = await page.locator('#preview').getAttribute('src');
  await page.check('[value=black]');
  await page.check('[value=bib]');
  await page.fill('#name', ' Minka ');
  await page.waitForFunction((src) => document.getElementById('preview').src !== src, first);
  assert.equal(await page.evaluate(() => localStorage.length), 0, 'gespeichert wird erst beim Absenden');
  assert.equal(await page.locator('[type=submit]').innerText(), 'Mit Minka ziehen');
  await page.click('[type=submit]');
  await page.waitForURL(home);
  assert.equal(await page.locator('#who').innerText(), 'Du ziehst mit Minka.');

  await page.locator('.pick').first().click();
  await opened(page);
  assert.match(await heading(page), /^Minka als „.+“$/);
  assert.ok(page.url().endsWith(MINKA));
  assert.ok((await page.locator('.front').getAttribute('src')).startsWith('data:image/svg+xml'));
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined }); });
  await page.click('#share');
  await page.waitForFunction(() => document.getElementById('share').textContent === 'Link kopiert');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), page.url());

  await page.goto(`${home}en/my-cat/`);
  assert.equal(await page.inputValue('#name'), 'Minka');
  await page.click('#clear');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  assert.equal(await page.inputValue('#name'), '');
  assert.deepEqual(problems, []);
});

test('Eine geteilte Katze wird gezeigt, aber nicht gespeichert', async (t) => {
  const { page, problems } = await open(t, `en/#19-sonne${MINKA}`);
  await opened(page);
  assert.equal(await heading(page), 'Minka as The Sun');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.click('#again');
  await page.locator('.pick').first().click();
  await opened(page);
  assert.doesNotMatch(page.url(), /cat=/);
  assert.deepEqual(problems, []);
});

test('Lädt die Vorlage nicht, erscheint die normale Karte', async (t) => {
  const { page } = await open(t, '');
  await page.route('**/cards/own/**', (route) => route.abort());
  await page.evaluate((cat) => { location.hash = `19-sonne${cat}`; }, MINKA);
  await opened(page);
  assert.equal(await heading(page), 'Die Sonne');
  assert.ok((await page.locator('.front').getAttribute('src')).endsWith('cards/de/19-sonne.svg'));
});

test('Ohne JavaScript erscheint ein Hinweis statt einer leeren Seite', async (t) => {
  for (const path of ['', 'meine-katze/']) {
    const { page } = await open(t, path, { javaScriptEnabled: false });
    assert.match(await page.locator('main').innerText(), /JavaScript/, path);
  }
});
