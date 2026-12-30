// Belohnungen fürs Sammeln: Halstuch, Hut und goldene Rückseite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDS, axeClean, collect, drawFirst, drawFreely, home, open, openAt, opened, ownPicture } from './helpers.js';

const locked = (page) => page.locator('.extras input').evaluateAll((inputs) => inputs.map((input) => input.disabled));
const tiles = (page) => page.locator('.extras label').allInnerTexts().then((texts) => texts.map((text) => text.replace(/\s+/g, ' ').trim()));
const backs = (page) => page.locator('.pick img, img.back').evaluateAll((images) => [...new Set(images.map((image) => new URL(image.src).pathname.split('/').at(-1)))]);

test('Fehlende Belohnungen stehen mit der nötigen Kartenzahl im Editor', async (t) => {
  const { page, problems } = await open(t, 'meine-katze/');
  assert.deepEqual(await tiles(page), ['Halstuch ab 7 Karten', 'Zauberhut ab 30 Karten', 'Goldene Rückseite ab 78 Karten']);
  assert.deepEqual(await locked(page), [true, true, true]);
  await axeClean(page, 'gesperrt');
  await page.goto(`${home}en/my-cat/`);
  assert.deepEqual(await tiles(page), ['Scarf from 7 cards', 'Wizard hat from 30 cards', 'Golden card back from 78 cards']);
  // Es zählen verschiedene Karten.
  await collect(page, [...IDS.slice(0, 6), IDS[0]]);
  await page.reload();
  assert.deepEqual(await locked(page), [true, true, true]);
  assert.deepEqual(problems, []);
});

test('Nach 7 und 30 Karten trägt die eigene Katze Halstuch und Hut', async (t) => {
  const { page, problems } = await open(t, 'meine-katze/');
  await collect(page, IDS.slice(0, 7));
  await page.reload();
  assert.deepEqual(await locked(page), [false, true, true]);
  assert.equal((await tiles(page))[0], 'Halstuch');
  await ownPicture(page, '#preview');
  const before = await page.locator('#preview').getAttribute('src');
  await page.check('[name=scarf]');
  await page.waitForFunction((src) => document.getElementById('preview').src !== src, before);
  await collect(page, IDS.slice(0, 30));
  await page.reload();
  assert.equal(await page.isChecked('[name=scarf]'), true);
  await page.check('[name=hat]');
  await axeClean(page, 'freigeschaltet');
  await page.click('[type=submit]');
  await page.waitForURL(home);
  await drawFreely(page);
  assert.match(page.url(), /&cat=ginger\.tabby\.green\.scarf\.hat$/);
  await ownPicture(page, '.front');
  assert.deepEqual(problems, []);
});

test('Nach 78 Karten gibt es die goldene Rückseite, auch ohne eigene Katze', async (t) => {
  const { page, problems } = await openAt(t, '2027-05-04T10:00:00+02:00', 'meine-katze/');
  await collect(page, IDS);
  await page.reload();
  assert.deepEqual(await locked(page), [false, false, false]);
  await page.check('[name=gold]');
  assert.equal(await page.evaluate(() => localStorage.getItem('cat')), null, 'keine Katze gespeichert');
  for (const path of ['', 'en/', 'drei-karten/']) {
    await page.goto(home + path);
    assert.deepEqual(await backs(page), ['back-gold.svg'], path);
  }
  await page.locator('.pick').first().click();
  await page.waitForSelector('.spot .card .back');
  assert.deepEqual(await page.locator('.spot img.back').evaluateAll((images) => images.map((image) => image.src.includes('back-gold.svg'))), [true]);
  await page.goto(`${home}meine-katze/`);
  assert.equal(await page.isChecked('[name=gold]'), true);
  await page.uncheck('[name=gold]');
  await page.goto(home);
  assert.deepEqual(await backs(page), ['back.svg']);
  assert.deepEqual(problems, []);
});

test('Wer etwas freischaltet, erfährt es bei der Karte des Tages', async (t) => {
  const { page } = await openAt(t, '2027-01-11T10:00:00+01:00');
  await collect(page, IDS.slice(0, 6));
  await page.reload();
  await drawFirst(page);
  assert.match(await page.locator('.reward').innerText(), /^Freigeschaltet: ein Halstuch für deine Katze\. Ansehen$/);
  await page.click('.reward a');
  await page.waitForURL('**/meine-katze/#extras');
  assert.equal(await page.isEnabled('[name=scarf]'), true);
  await page.clock.setFixedTime(new Date('2027-01-12T10:00:00+01:00'));
  await page.goto(home);
  await drawFirst(page);
  assert.equal(await page.locator('.reward').isVisible(), false);
});

test('Das Album nennt die nächste Belohnung', async (t) => {
  const { page } = await openAt(t, '2027-01-20T10:00:00+01:00', 'album/');
  for (const [count, text] of [[1, 'Noch 6 Karten bis zum Halstuch für deine Katze.'], [6, 'Noch eine Karte bis zum Halstuch für deine Katze.'], [7, 'Noch 23 Karten bis zum Zauberhut für deine Katze.'], [77, 'Noch eine Karte bis zur goldenen Kartenrückseite.']]) {
    await collect(page, IDS.slice(0, count));
    await page.reload();
    assert.equal(await page.locator('.goal').innerText(), text);
  }
  await collect(page, IDS);
  await page.reload();
  assert.equal(await page.locator('.goal').isVisible(), false);
});

test('Getragenes bleibt ohne Album erhalten, und geteilte Katzen zeigen es immer', async (t) => {
  const { page } = await open(t, '#19-sonne&cat=black.bib.green.scarf.hat&name=Minka');
  await opened(page);
  await ownPicture(page, '.front');
  await page.evaluate(() => localStorage.setItem('cat', JSON.stringify({ coat: 'grey', pattern: 'bib', eyes: 'green', scarf: true, name: '' })));
  await page.goto(`${home}meine-katze/`);
  assert.deepEqual(await locked(page), [false, true, true]);
  assert.equal(await page.isChecked('[name=scarf]'), true);
});
