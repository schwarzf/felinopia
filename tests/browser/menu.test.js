// Hauptmenü: führt überall hin, markiert den Bereich und verdeckt nichts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { open } from './helpers.js';
import { LANGS, homeOf } from '../site.js';

for (const lang of LANGS) {
  test(`Das Menü führt überall hin und markiert den Bereich: ${lang}`, async (t) => {
    const { page, problems } = await open(t, homeOf(lang), { viewport: { width: 390, height: 800 } });
    const names = await page.locator('.menu a').allInnerTexts();
    for (const i of [1, 2, 3, 4, 0]) {
      await page.locator('.menu a').nth(i).click();
      await page.waitForFunction((name) => document.querySelector('.menu [aria-current]')?.innerText === name, names[i]);
      await page.waitForLoadState(); // Firefox meldet Fehler, wenn der nächste Klick die Skripte beim Laden abbricht.
    }
    const look = (selector) => page.locator(selector).first().evaluate((link) => { const { color, fontWeight, borderBottomColor, backgroundColor } = getComputedStyle(link); return [color, fontWeight, borderBottomColor, backgroundColor].join(); });
    assert.notEqual(await look('.menu [aria-current]'), await look('.menu a:not([aria-current])'), 'der aktive Link sieht anders aus');
    assert.deepEqual(problems, []);
  });
}

test('Das Menü am unteren Rand verdeckt das Ende der Seite nicht', async (t) => {
  for (const path of ['', 'karten/die-sonne/', 'meine-katze/', 'datenschutz/']) {
    const { page } = await open(t, path, { viewport: { width: 390, height: 800 } });
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const [last, menu] = await page.evaluate(() => [[...document.querySelectorAll('footer a')].at(-1).getBoundingClientRect().bottom, document.querySelector('.menu').getBoundingClientRect().top]);
    assert.ok(last <= menu, `${path}: ${last} über ${menu}`);
  }
});
