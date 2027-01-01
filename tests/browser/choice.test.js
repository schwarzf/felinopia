// Auswahl der Legungen: öffnen, schließen, passt auf jedes Gerät.
import test from 'node:test';
import assert from 'node:assert/strict';
import { axeClean, choose, open } from './helpers.js';
import { LANGS, homeOf } from '../site.js';

test('Die Auswahl öffnet sich, schließt sich wieder und führt zur Legung', async (t) => {
  const { page, problems } = await open(t, '', { viewport: { width: 390, height: 800 } });
  const first = page.locator('.choice a').first();
  assert.equal(await first.isVisible(), false);
  await page.click('.choice summary');
  assert.equal(await page.locator('.choice a:visible').count(), 7);
  await axeClean(page, 'offen');
  await page.keyboard.press('Escape');
  assert.equal(await first.isVisible(), false);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'SUMMARY');
  // Ein Tipp neben die Liste schließt sie nur und dreht keine Karte um.
  await page.click('.choice summary');
  await page.mouse.click(200, 60);
  assert.equal(await first.isVisible(), false);
  assert.equal(await page.locator('#reading').isVisible(), false);
  await choose(page, 'Jahreskarte');
  await page.waitForURL('**/jahreskarte/');
  assert.match(await page.locator('.choice summary').innerText(), /Jahreskarte/);
  assert.deepEqual(problems, []);
});

test('Die Auswahl geht auch ohne JavaScript', async (t) => {
  const { page } = await open(t, 'quiz/', { javaScriptEnabled: false });
  await choose(page, 'Zwei Katzen');
  await page.waitForURL('**/zwei-katzen/');
});

test('Die offene Auswahl passt in jeder Sprache auf den Schirm', async (t) => {
  for (const lang of LANGS) {
    const { page } = await open(t, homeOf(lang));
    for (const [width, height] of [[320, 568], [390, 800], [844, 390], [768, 1024], [1280, 800]]) {
      await page.setViewportSize({ width, height });
      await page.click('.choice summary');
      const where = `${lang} bei ${width} px`;
      const box = await page.locator('.choice > div').evaluate((one) => ({ ...one.getBoundingClientRect().toJSON(), fits: one.scrollWidth <= one.clientWidth }));
      assert.ok(box.fits && Math.round(box.left) >= 0 && Math.round(box.right) <= width && Math.round(box.top) >= 0 && Math.round(box.bottom) <= height, `${where}: ${JSON.stringify(box)}`);
      await page.locator('.choice a').last().scrollIntoViewIfNeeded();
      const last = await page.locator('.choice a').last().evaluate((one) => { const { x, y, width: w, height: h } = one.getBoundingClientRect(); return one.contains(document.elementFromPoint(x + w / 2, y + h / 2)) && h >= 44; });
      assert.ok(last, `${where}: der letzte Eintrag ist zu erreichen`);
      await page.keyboard.press('Escape');
    }
  }
});
