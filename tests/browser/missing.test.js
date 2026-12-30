// Fehlerseite für Adressen, die es nicht gibt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { axeClean, home, open, overflow } from './helpers.js';
import { LANGS, TAG, homeOf } from '../site.js';

test('Fehlerseite: Jede falsche Adresse führt in der richtigen Sprache zurück zum Tarot', async (t) => {
  const cases = [...LANGS.filter((lang) => lang !== 'de').map((lang) => [`${lang}/gibt/es/nicht/`, 'de-DE', lang]), ['karten/der-nar/', 'de-DE', 'de'], ['nichts', 'pt-BR', 'pt'], ['nichts/', 'ja-JP', 'en']];
  await Promise.all(cases.map(async ([path, locale, lang]) => {
    const { page, problems } = await open(t, path, { locale });
    const shown = page.locator('.missing article:visible');
    assert.equal(await shown.count(), 1, path);
    assert.equal(await page.evaluate(() => document.documentElement.lang), TAG[lang], path);
    assert.ok((await page.title()).startsWith(await shown.locator('h1').innerText()), path);
    await page.waitForFunction(() => [...document.images].find((image) => image.checkVisibility())?.naturalWidth > 0);
    // Nur die Seite selbst fehlt, ihre Bilder, Gestaltung und Ziele gibt es.
    assert.deepEqual(problems, [`404 ${home}${path}`]);
    for (const link of await shown.locator('a').all()) assert.equal((await page.request.get(await link.evaluate(({ href }) => href))).status(), 200, path);
    await shown.locator('a').first().click();
    await page.waitForURL(home + homeOf(lang));
  }));
});

test('Fehlerseite: passt auf jedes Gerät und ist barrierefrei', async (t) => {
  const { page } = await open(t, 'nichts/', { locale: 'it-IT' });
  for (const [width, colorScheme] of [[320, 'light'], [1280, 'dark']]) {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme });
    assert.ok(await overflow(page) <= 0, `${width} px`);
    await axeClean(page, `Fehlerseite bei ${width} px`);
  }
});

test('Fehlerseite: Ohne JavaScript stehen alle Sprachen untereinander', async (t) => {
  const { page } = await open(t, 'nichts/', { javaScriptEnabled: false });
  assert.equal(await page.locator('.missing article:visible').count(), LANGS.length);
});
