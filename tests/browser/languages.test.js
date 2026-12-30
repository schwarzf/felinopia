// Jede Sprache: Auswahl, Breite und Bedienung mit den Texten der Sprache.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, all, axeClean, collect, drawFirst, eyebrow, heading, home, open, openAt, opened, overflow, switchTo } from './helpers.js';
import { LANGS, TAG, dataOf, homeOf, languageOf } from '../languages.js';

test('Die Sprachauswahl zeigt alle anderen Sprachen und schließt sich wieder', async (t) => {
  const { page, problems } = await open(t, '#19-sonne');
  const links = page.locator('.languages a');
  assert.equal(await links.first().isVisible(), false);
  await page.click('.languages summary');
  assert.deepEqual(await links.evaluateAll((items) => items.map(({ hreflang }) => hreflang)), LANGS.slice(1).map((lang) => TAG[lang]));
  assert.ok(await links.first().isVisible());
  await axeClean(page, 'offen');
  await page.keyboard.press('Escape');
  assert.equal(await links.first().isVisible(), false);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'SUMMARY');
  await page.click('.languages summary');
  await page.click('h1');
  assert.equal(await links.first().isVisible(), false);
  assert.deepEqual(problems, []);
});

test('Die offene Sprachauswahl passt auf kleine Handys', async (t) => {
  for (const lang of LANGS) {
    const { page } = await open(t, homeOf(lang), { viewport: { width: 320, height: 640 } });
    await page.click('.languages summary');
    const boxes = await page.locator('.languages a').evaluateAll((items) => items.map((one) => one.getBoundingClientRect().toJSON()));
    assert.ok(boxes.every(({ left, right, bottom, height }) => left >= 0 && right <= 320 && bottom <= 640 && height >= 44), JSON.stringify(boxes));
  }
});

test('Ohne JavaScript lässt sich die Sprache wechseln', async (t) => {
  const { page } = await open(t, 'karten/die-sonne/', { javaScriptEnabled: false });
  await switchTo(page, 'en');
  await page.waitForURL('**/en/cards/the-sun/');
});

test('Von Sprache zu Sprache bleibt die gezogene Karte mit eigener Katze erhalten', async (t) => {
  const { page, problems } = await open(t, `#19-sonne${MINKA}`);
  for (const lang of [...LANGS.slice(1), 'de']) {
    await switchTo(page, TAG[lang]);
    await page.waitForURL(`${home}${homeOf(lang)}#19-sonne${MINKA}`);
    await opened(page);
    const { DECK, LABELS } = dataOf(lang);
    assert.equal(await heading(page), LABELS.page.named.replace('{name}', 'Minka').replace('{card}', DECK.find(({ id }) => id === '19-sonne').texts[0]));
  }
  assert.deepEqual(problems, []);
});

for (const lang of LANGS) {
  test(`Karte des Tages, Album und Tagebuch sprechen die Sprache: ${lang}`, async (t) => {
    const { page, problems } = await openAt(t, '2027-02-03T10:00:00+01:00', homeOf(lang));
    await collect(page, ['19-sonne', 'kelche-01', 'kelche-02']);
    await page.reload();
    await drawFirst(page);
    const { LABELS } = dataOf(lang);
    const weekday = new Intl.DateTimeFormat(TAG[lang], { weekday: 'long' }).format(new Date('2027-02-03T12:00Z'));
    assert.ok((await eyebrow(page).innerText()).includes(weekday));
    assert.ok((await page.locator('main').innerText()).includes(LABELS.home.newCard.replace('{n}', 4).replace('{total}', 78)));
    await page.locator('.menu a').nth(1).click();
    await page.waitForSelector('#diary summary');
    const months = await page.locator('#diary summary').allInnerTexts();
    assert.equal(months.length, 2);
    for (const month of months) assert.match(month, /^\p{Lu}.*2027$/u, 'Überschriften beginnen groß');
    // Kein Platzhalter bleibt stehen
    assert.doesNotMatch(await page.locator('main').innerText(), /[{}]|undefined/);
    assert.deepEqual(problems, []);
  });

  test(`Keine Seite ist zu breit, alles ist barrierefrei: ${lang}`, async (t) => {
    const paths = all.filter((page) => languageOf(page) === lang);
    const { DECK } = dataOf(lang);
    const longest = DECK.toSorted((a, b) => b.texts[0].length - a.texts[0].length)[0];
    // Alle Seiten außer den Kartenseiten, dazu die Karte mit dem längsten Namen
    const chosen = paths.filter((page) => !DECK.some(({ path }) => page.endsWith(`/${path}/`)) || page.endsWith(`/${longest.path}/`));
    assert.equal(chosen.length, 15);
    for (const [width, colorScheme] of [[320, 'light'], [820, 'dark']]) {
      const { page, problems } = await open(t, '', { viewport: { width, height: 800 }, colorScheme });
      for (const path of chosen) {
        await page.goto(home + path);
        assert.ok(await overflow(page) <= 0, `${path}: ${width}`);
        await axeClean(page, `${path}: ${width}`);
      }
      assert.deepEqual(problems, []);
    }
  });
}
