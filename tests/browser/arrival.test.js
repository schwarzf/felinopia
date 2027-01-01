// Wer felinopia.com eintippt, landet in der eigenen Sprache. Suchmaschinen und Klicks innerhalb der Website bleiben, wo sie sind.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, home, open, opened, switchTo } from './helpers.js';

const arrive = async (t, locale, target, path = '') => {
  const { page, problems } = await open(t, path, { locale });
  await page.waitForURL(home + target);
  await page.waitForLoadState();
  assert.equal(page.url(), home + target, locale);
  assert.deepEqual(problems, []);
  return page;
};

test('Die Startseite richtet sich nach der Sprache des Browsers', async (t) => {
  for (const [locale, target] of [['de-AT', ''], ['en-US', 'en/'], ['fr-CA', 'fr/'], ['es-MX', 'es/'], ['pt-BR', 'pt/'], ['it-IT', 'it/'], ['sv-SE', 'en/']]) await arrive(t, locale, target);
});

test('Geteilte Karte und eigene Katze kommen mit', async (t) => {
  await opened(await arrive(t, 'en-US', `en/#19-sonne${MINKA}`, `#19-sonne${MINKA}`));
});

test('Andere Seiten leiten nie weiter', async (t) => {
  for (const path of ['karten/die-sonne/', 'quiz/', 'fr/']) await arrive(t, 'en-US', path, path);
});

test('Die selbst gewählte Sprache gilt auch beim nächsten Besuch', async (t) => {
  const page = await arrive(t, 'en-US', 'en/');
  await switchTo(page, 'de');
  await page.waitForURL(home);
  await page.click('.menu a >> nth=2');
  await page.waitForURL(`${home}karten/`);
  await page.click('.brand');
  await page.waitForURL(home);
  const again = await page.context().newPage();
  await again.goto(home);
  await again.waitForLoadState();
  assert.equal(again.url(), home);
  await switchTo(again, 'fr');
  await again.waitForURL(`${home}fr/`);
  await again.goto('about:blank');
  await again.goto(home);
  await again.waitForURL(`${home}fr/`);
});

test('Suchmaschinen sehen die deutsche Startseite', async (t) => {
  const { page } = await open(t, '', { locale: 'en-US', userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' });
  await page.waitForLoadState('networkidle');
  assert.equal(page.url(), home);
});
