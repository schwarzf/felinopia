// Besucherzählung: Was übertragen wird und vor allem, was nicht. Der echte Zähler wird nie erreicht.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { ENGINE, browser, drawFreely, open, saveMinka, types } from './helpers.js';
import { site } from '../site.js';

const LIVE = 'https://felinopia.com/';
const COUNTER = 'https://felinopia-zaehler.florian-schwarz2.workers.dev/besuch.gif';

// Öffnet eine Seite so, als läge sie unter felinopia.com.
const openLive = async (t, path, referer, locale = 'de-DE') => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', locale });
  context.setDefaultTimeout(8000);
  t.after(() => context.close());
  const foreign = [];
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (!/^https?:$/.test(url.protocol)) { await route.continue(); return; }
    if (url.origin !== new URL(LIVE).origin) { foreign.push(url.href); await route.abort(); return; }
    const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
    await route.fulfill({ contentType: types[extname(file)], body: readFileSync(new URL(file, site)) });
  });
  const page = await context.newPage();
  await page.goto(LIVE + path, { referer });
  await page.waitForLoadState('networkidle');
  return { context, page, foreign };
};
// Die eine erlaubte Meldung: Seite und Name der Herkunftswebsite, sonst nichts.
const visit = (p, r = '') => `${COUNTER}?${new URLSearchParams({ p, r })}`;

test('Zählung: Auf der echten Adresse wird nur Seite und Herkunft gemeldet, in der Vorschau nichts', async (t) => {
  const { context, foreign } = await openLive(t, 'karten/?name=Minka#19-sonne&name=Minka', 'https://example.org/suche?q=geheim');
  assert.deepEqual(foreign, [visit('/karten/', 'example.org')]);
  assert.equal((await context.cookies()).length, 0);
  const local = await open(t, '');
  assert.deepEqual(await local.page.evaluate(() => performance.getEntriesByType('resource').filter(({ name }) => name.includes('besuch.gif'))), []);
  assert.deepEqual(local.problems, []);
});

test('Zählung: Wer zur eigenen Sprache wechselt, zählt einmal und nicht als Klick innerhalb der Website', async (t) => {
  const { page, foreign } = await openLive(t, '', undefined, 'en-US');
  await page.waitForURL(`${LIVE}en/`);
  await page.waitForLoadState('networkidle');
  assert.deepEqual(foreign, [visit('/en/')]);
});

test('Zählung: Bildschirm, Zeitzone und Browserkennung liest die Seite dafür nicht aus', async () => {
  const code = readFileSync(new URL('assets/stats.js', site), 'utf8');
  assert.doesNotMatch(code, /screen|Intl|timeZone|navigator|innerWidth|clientWidth|getComputedStyle/);
});

test('Zählung: Karten, Katze, Notizen und Klicks bleiben geheim', async (t) => {
  const { page, foreign } = await openLive(t, '');
  await saveMinka(page);
  await page.reload();
  await page.waitForLoadState('networkidle');
  assert.deepEqual(foreign, [visit('/'), visit('/')]);
  // Links sollen nicht wegführen.
  await page.evaluate(() => addEventListener('click', (event) => { if (event.target.closest('a')) event.preventDefault(); }, true));
  // Playwright hält das Vorausladen (AHEAD in layout.py) in WebKit für einen Seitenwechsel und wartet darauf, obwohl der Link nicht wegführt.
  if (ENGINE === 'webkit') await page.evaluate(() => document.querySelector('script[type=speculationrules]').remove());
  await drawFreely(page);
  await page.click('.languages summary');
  await page.locator('.languages a').first().click();
  await page.click('#share');
  await page.waitForFunction(() => document.querySelector('#platforms a').href);
  for (const link of await page.locator('#platforms a').all()) await link.click();
  await page.locator('footer .treat a').click();
  await page.waitForLoadState('networkidle');
  assert.equal(foreign.length, 2, 'nichts davon wird gemeldet');
});

test('Zählung: Wer widerspricht, meldet nichts mehr, bis er es wieder erlaubt', async (t) => {
  const { page, foreign } = await openLive(t, 'datenschutz/');
  const button = page.locator('#stats');
  assert.equal(await button.innerText(), 'Besuche nicht mehr zählen');
  await button.click();
  assert.equal(await button.innerText(), 'Besuche wieder zählen');
  foreign.length = 0;
  await page.goto(LIVE);
  await page.goto(`${LIVE}datenschutz/`);
  await page.waitForLoadState('networkidle');
  assert.deepEqual(foreign, []);
  await button.click();
  assert.equal(await page.evaluate(() => localStorage.getItem('tbTrackingEnabled')), null);
  await page.goto(LIVE);
  await page.waitForLoadState('networkidle');
  assert.deepEqual(foreign, [visit('/')]);
});

test('Zählung: Album und Erinnerungskarte melden nichts', async (t) => {
  for (const path of ['album/', 'erinnerung/']) {
    const { foreign } = await openLive(t, path);
    assert.deepEqual(foreign, [], path);
  }
});
