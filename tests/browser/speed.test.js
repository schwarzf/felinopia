// Nichts springt, während eine Seite lädt, und die nächste kommt ohne Wartezeit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE, browser, home, open } from './helpers.js';

const MOST = 0.1; // bis hierhin nennt Google es gut: https://web.dev/articles/cls
const PATHS = ['', 'quiz/', 'album/', 'jahreskarte/', 'drei-karten/', 'karten/', 'taros-tagebuch/', 'meine-katze/', 'erinnerung/'];
const painted = (page) => page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => setTimeout(done)); }));

test('Beim Laden springt nichts, auch wenn die Skripte spät kommen', { skip: ENGINE !== 'chromium' && 'misst nur Chromium' }, async (t) => {
  const jumping = [];
  await Promise.all(PATHS.map(async (path) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, locale: 'de-DE' });
    t.after(() => context.close());
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.moved = 0;
      new PerformanceObserver((list) => { for (const { value, hadRecentInput } of list.getEntries()) if (!hadRecentInput) window.moved += value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.route('**/*.js*', async (route) => { await new Promise((done) => { setTimeout(done, 500); }); await route.continue(); });
    await page.goto(home + path);
    await painted(page);
    await painted(page); // Erst danach ist auch die letzte Bewegung gemeldet.
    const moved = await page.evaluate(() => window.moved);
    if (moved > MOST) jumping.push(`/${path}: ${moved.toFixed(3)}`);
  }));
  assert.deepEqual(jumping, []);
});

test('Zeigt jemand auf einen Link, ist die nächste Seite schon geladen', { skip: ENGINE !== 'chromium' && 'kann nur Chromium' }, async (t) => {
  const { page, problems } = await open(t, '');
  const next = page.waitForRequest(`${home}karten/`);
  await page.hover('.menu a >> nth=2');
  assert.equal((await next).headers()['sec-purpose'], 'prefetch');
  assert.equal(page.url(), home);
  assert.deepEqual(problems, []);
});
