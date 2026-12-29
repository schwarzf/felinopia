// Quiz „Welche Karte ist deine Katze?“
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, axeClean, calls, fakeShare, heading, home, open, opened, overflow, ownPicture, saveMinka, shareLink } from './helpers.js';

const step = (page) => page.locator('.ask:visible .day').innerText();
const answer = async (page, digits) => { for (const digit of digits) await page.locator('.ask:visible button').nth(Number(digit)).click(); };

test('Quiz: sechs Fragen führen zur passenden Karte mit der eigenen Katze', async (t) => {
  const { page, problems } = await open(t, '');
  await saveMinka(page);
  await page.locator('.others a').first().click();
  await page.waitForURL('**/quiz/');
  assert.equal(await page.locator('.menu [aria-current]').innerText(), 'Karte ziehen');
  assert.equal(await step(page), 'Frage 1 von 6');
  assert.equal(await page.locator('#back').isVisible(), false);
  await axeClean(page, 'Frage');
  await answer(page, '1');
  assert.equal(await step(page), 'Frage 2 von 6');
  assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('.ask:not([hidden]) h2')), true, 'Vorlesehilfen lesen die neue Frage');
  // Zurück und anders antworten
  await page.click('#back');
  assert.equal(await step(page), 'Frage 1 von 6');
  await answer(page, '020010');
  await opened(page);
  assert.equal(await heading(page), 'Minka als „Der Narr“');
  assert.deepEqual(await page.locator('.verdict:visible').evaluateAll((all) => all.map((one) => one.dataset.id)), ['00-narr']);
  await ownPicture(page, '#reading .front');
  assert.match(await page.locator('.more').getAttribute('href'), /karten\/der-narr\/$/);
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes('narr')), false, 'gespeichert wird nichts');
  await axeClean(page, 'Ergebnis');
  assert.equal(await page.locator('#again').innerText(), 'Noch einmal');
  await page.click('#again');
  assert.equal(await step(page), 'Frage 1 von 6');
  assert.equal(new URL(page.url()).hash, '');
  await answer(page, '030001');
  await opened(page);
  assert.equal(await heading(page), 'Minka als „Die Sonne“');
  assert.deepEqual(problems, []);
});

test('Quiz: Ein geteiltes Ergebnis zeigt die fremde Katze und lädt zum eigenen Quiz ein', async (t) => {
  const { page, problems } = await open(t, 'quiz/');
  await saveMinka(page);
  await answer(page, '202300');
  await opened(page);
  await fakeShare(page, { clipboard: 'ok' });
  await shareLink(page);
  const [[, url]] = await calls(page);
  assert.equal(url, `${home}quiz/#15-teufel${MINKA}`);
  await page.waitForFunction(() => document.querySelector('#sharing img').naturalWidth === 1080);
  const other = await open(t, url.slice(home.length));
  await opened(other.page);
  assert.equal(await heading(other.page), 'Minka als „Der Teufel“');
  assert.equal(await other.page.evaluate(() => localStorage.getItem('cat')), null);
  assert.equal(await other.page.locator('#again').innerText(), 'Und deine Katze?');
  await other.page.click('header [hreflang=en]');
  await other.page.waitForURL(`${home}en/quiz/#15-teufel${MINKA}`);
  await opened(other.page);
  assert.equal(await heading(other.page), 'Minka as The Devil');
  await other.page.click('#again');
  assert.equal(await step(other.page), 'Question 1 of 6');
  // Unbekannte Karten und „Der Tod“ gibt es im Quiz nicht.
  for (const id of ['13-tod', 'quatsch']) {
    await other.page.goto(`${home}quiz/#${id}`);
    await other.page.reload();
    assert.equal(await step(other.page), 'Frage 1 von 6');
  }
  assert.deepEqual([...problems, ...other.problems], []);
});

test('Quiz: Fragen und Ergebnis passen aufs Handy', async (t) => {
  for (const path of ['quiz/', 'en/quiz/']) {
    const { page } = await open(t, path, { viewport: { width: 320, height: 568 } });
    for (let i = 0; i < 6; i += 1) {
      assert.ok(await overflow(page) <= 0);
      const heights = await page.locator('.ask:visible button').evaluateAll((buttons) => buttons.map((button) => button.offsetHeight));
      assert.ok(heights.every((height) => height >= 44));
      const { y } = await page.locator('.ask:visible').boundingBox();
      assert.ok(y >= 0, 'die neue Frage ist von Anfang an zu sehen');
      await answer(page, '2');
    }
    await opened(page);
    assert.ok(await overflow(page) <= 0);
  }
});
