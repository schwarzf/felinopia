// Besucherzählung mit Trackboxx: Was übertragen wird und vor allem, was nicht. Trackboxx selbst ist nachgebildet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { browser, drawFreely, open, saveMinka, types } from './helpers.js';
import { site } from '../site.js';

const LIVE = 'https://felinopia.com/';
const SCRIPT = 'https://cdn.trackboxx.info/p/tracker-ad.js';
// Meldet Klicks wie das Original: alles Anklickbare mit Text, Adresse und Beschriftung, außer in Bereichen mit „um-no-capture“.
const TRACKER = `{
  const queue = window.trackboxx.q;
  window.reported = queue.map((call) => [...call]);
  const report = (kind, element) => window.reported.push([kind, element.outerHTML]);
  for (const link of document.querySelectorAll('a')) if (link.hostname && link.hostname !== location.hostname) link.addEventListener('click', () => report('extern', link));
  document.addEventListener('click', ({ target }) => { if (!target.closest('.um-no-capture')) report('klick', target.closest('a, button') ?? target); });
}`;

// Öffnet eine Seite so, als läge sie unter felinopia.com.
const openLive = async (t, path, before) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  context.setDefaultTimeout(8000);
  t.after(() => context.close());
  const foreign = [];
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (!/^https?:$/.test(url.protocol)) { await route.continue(); return; }
    if (url.href === SCRIPT) { foreign.push(url.href); await route.fulfill({ contentType: 'text/javascript', body: TRACKER }); return; }
    if (url.origin !== new URL(LIVE).origin) { foreign.push(url.href); await route.abort(); return; }
    const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
    await route.fulfill({ contentType: types[extname(file)], body: readFileSync(new URL(file, site)) });
  });
  const page = await context.newPage();
  if (before) await page.addInitScript(before);
  await page.goto(LIVE + path);
  return { context, page, foreign };
};
const reported = (page) => page.evaluate(() => window.reported);

test('Zählung: Auf der echten Adresse wird der Seitenaufruf gezählt, in der Vorschau nicht', async (t) => {
  const { page, foreign } = await openLive(t, '');
  await page.waitForFunction(() => window.reported);
  assert.deepEqual(await reported(page), [['set', 'siteId', 'TB-71532482'], ['trackPageview']]);
  assert.deepEqual(foreign, [SCRIPT]);
  const local = await open(t, '');
  assert.equal(await local.page.locator('#trackboxx-script').count(), 0);
  assert.deepEqual(local.problems, []);
});

test('Zählung: Karten, Katze und Notizen bleiben geheim, der Klick auf Ko-fi zählt', async (t) => {
  const { context, page } = await openLive(t, '');
  await saveMinka(page);
  await page.reload();
  await page.waitForFunction(() => window.reported);
  // Klicks sollen melden, aber nicht wegführen.
  await page.evaluate(() => addEventListener('click', (event) => { if (event.target.closest('a')) event.preventDefault(); }, true));
  await drawFreely(page);
  await page.click('.languages summary');
  await page.locator('.languages a').first().click();
  await page.click('#share');
  await page.waitForFunction(() => document.querySelector('#platforms a').href);
  for (const link of await page.locator('#platforms a').all()) await link.click();
  await page.locator('#reading .card').click();
  assert.deepEqual((await reported(page)).slice(2), [], 'nichts davon wird gemeldet');
  await page.locator('footer .treat a').click();
  const calls = (await reported(page)).slice(2);
  assert.deepEqual(calls.map(([kind]) => kind).sort(), ['extern', 'klick']);
  for (const [, html] of calls) assert.match(html, /ko-fi\.com/);
  assert.equal((await context.cookies()).length, 0);
});

test('Zählung: Kommt Trackboxx erst nach dem Teilen an, bleiben die Links zum Teilen trotzdem geheim', async (t) => {
  const { page } = await openLive(t, '');
  await saveMinka(page);
  await page.reload();
  await page.waitForFunction(() => window.reported);
  await drawFreely(page);
  await page.click('#share');
  await page.waitForFunction(() => document.querySelector('#platforms a').href);
  await page.evaluate((code) => {
    addEventListener('click', (event) => { if (event.target.closest('a')) event.preventDefault(); }, true);
    window.trackboxx.q = [];
    document.head.append(Object.assign(document.createElement('script'), { textContent: code }));
  }, TRACKER);
  for (const link of await page.locator('#platforms a').all()) await link.click();
  assert.deepEqual(await reported(page), []);
});

test('Zählung: Wer widerspricht, lädt nichts mehr von Trackboxx, bis er es wieder erlaubt', async (t) => {
  const { page, foreign } = await openLive(t, 'datenschutz/');
  const button = page.locator('#stats');
  assert.equal(await button.innerText(), 'Besuche nicht mehr zählen');
  await button.click();
  assert.equal(await button.innerText(), 'Besuche wieder zählen');
  await page.waitForFunction(() => window.reported);
  foreign.length = 0;
  await page.goto(LIVE);
  await page.goto(`${LIVE}datenschutz/`);
  assert.deepEqual(foreign, []);
  await button.click();
  assert.equal(await page.evaluate(() => localStorage.getItem('tbTrackingEnabled')), null);
  await page.goto(LIVE);
  await page.waitForFunction(() => window.reported);
  assert.deepEqual(foreign, [SCRIPT]);
});

test('Zählung: Album und Erinnerungskarte laden nichts von Trackboxx', async (t) => {
  for (const path of ['album/', 'erinnerung/']) {
    const { page, foreign } = await openLive(t, path);
    await page.waitForLoadState('networkidle');
    assert.deepEqual(foreign, [], path);
  }
});
