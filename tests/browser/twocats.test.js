// Zwei Katzen: zweite eigene Katze und ihre Legung.
import test from 'node:test';
import assert from 'node:assert/strict';
import { axeClean, calls, fakeShare, home, open, overflow, saveMinka, shareLink, turned, switchTo } from './helpers.js';

const TWO = 'zwei-katzen/';
const CARDS = '#19-sonne,kelche-01,staebe-02';
const stored = (page, key) => page.evaluate((name) => JSON.parse(localStorage.getItem(name)), key);
const names = (page) => page.locator('.spot-name').allInnerTexts();
const saveMomo = (page) => page.evaluate(() => localStorage.setItem('cat-2', JSON.stringify({ coat: 'grey', pattern: 'plain', eyes: 'blue', name: 'Momo' })));
const [CAT, BOTH] = [5, 6];
const textOf = (page, id, field) => page.evaluate((search) => window.DECK.find((card) => card.id === search.id).texts[search.field], { id, field });

test('Zwei Katzen: Die zweite lässt sich gestalten, ohne die erste zu ändern', async (t) => {
  const { page, problems } = await open(t, TWO);
  await saveMinka(page);
  await page.reload();
  assert.deepEqual(await names(page), ['Minka', 'Zweite Katze', 'Zusammen']);
  await page.locator('.own').nth(1).locator('a').click();
  await page.waitForURL('**/meine-katze/#2');
  const tab = (i) => page.locator('#which a').nth(i);
  assert.deepEqual(await page.locator('#which a').allInnerTexts(), ['Minka', 'Zweite Katze']);
  assert.equal(await tab(1).getAttribute('aria-current'), 'true');
  assert.equal(await page.locator('#clear').isVisible(), false);
  await page.locator('label:has([name=coat][value=cream])').click();
  await page.fill('#name', 'Momo');
  assert.equal(await tab(1).innerText(), 'Momo');
  await axeClean(page, 'zweite Katze');
  const minka = await stored(page, 'cat');
  assert.equal(minka.name, 'Minka');
  assert.deepEqual([(await stored(page, 'cat-2')).name, (await stored(page, 'cat-2')).coat], ['Momo', 'cream']);
  // Hin und zurück: Jede behält ihr Aussehen.
  await tab(0).click();
  await page.waitForFunction(() => document.querySelector('#name').value === 'Minka');
  assert.equal(await page.locator('[name=coat][value=black]').isChecked(), true);
  await tab(1).click();
  await page.waitForFunction(() => document.querySelector('#name').value === 'Momo');
  assert.deepEqual(await stored(page, 'cat'), minka);
  await page.click('#editor [type=submit]');
  await page.waitForURL(`**/${TWO}`);
  assert.deepEqual(await names(page), ['Minka', 'Momo', 'Zusammen']);
  assert.deepEqual(problems, []);
});

test('Zwei Katzen: Jede steht auf ihrer Karte, der dritte Text handelt von beiden', async (t) => {
  const { page, problems } = await open(t, TWO);
  await saveMinka(page);
  await saveMomo(page);
  await page.reload();
  for (let i = 1; i <= 3; i += 1) {
    await page.locator('.pick').first().click();
    await turned(page, i);
  }
  const [first, second, both] = await page.locator('.readings h2').allInnerTexts();
  assert.match(first, /^Minka als/);
  assert.match(second, /^Momo als/);
  assert.doesNotMatch(both, /Minka|Momo/);
  const ids = decodeURIComponent(new URL(page.url()).hash).slice(1).split('&')[0].split(',');
  assert.deepEqual(await page.locator('.readings .cat').allInnerTexts(), [await textOf(page, ids[0], CAT), await textOf(page, ids[1], CAT)]);
  assert.equal(await page.locator('.readings .both').innerText(), await textOf(page, ids[2], BOTH));
  assert.match(await page.locator('.sum').innerText(), /Tierarztpraxis/);
  await axeClean(page, 'offen');
  assert.deepEqual(problems, []);
});

test('Zwei Katzen: teilen mit beiden Namen oder ohne', async (t) => {
  const { page, problems } = await open(t, TWO);
  await saveMinka(page);
  await saveMomo(page);
  await page.goto(`${home}${TWO}${CARDS}`);
  await page.reload();
  await turned(page, 3);
  await fakeShare(page, { clipboard: 'ok' });
  await shareLink(page);
  assert.match(await page.locator('#sharing .name').innerText(), /Minka und Momo/);
  await page.click('#with-name');
  await page.click('#send-link');
  const [[, named], [, unnamed]] = await calls(page);
  assert.ok(!/minka|momo/i.test(unnamed) && unnamed.includes('&cat2='), unnamed);
  // Die Empfänger sehen beide Katzen, auch wenn sie selbst andere haben.
  const other = await open(t, TWO);
  await other.page.evaluate(() => localStorage.setItem('cat', JSON.stringify({ coat: 'white', pattern: 'plain', eyes: 'blue', name: 'Fremd' })));
  await other.page.goto(named);
  await other.page.reload();
  await turned(other.page, 3);
  assert.deepEqual(await names(other.page), ['Minka', 'Momo', 'Zusammen']);
  assert.equal((await stored(other.page, 'cat')).name, 'Fremd');
  assert.equal(await stored(other.page, 'cat-2'), null, 'fremde Katzen werden nicht gespeichert');
  assert.deepEqual([...problems.filter((one) => !one.startsWith('Name')), ...other.problems], []);
});

test('Zwei Katzen: Nur ein Kätzchen miaut wie ein Kätzchen, die andere bleibt erwachsen', async (t) => {
  const { page } = await open(t, TWO);
  await saveMinka(page);
  await page.evaluate(() => localStorage.setItem('cat-2', JSON.stringify({ coat: 'grey', pattern: 'plain', eyes: 'blue', age: 'kitten', name: '' })));
  await page.reload();
  await page.evaluate(() => { window.young = []; window.Meow.play = (id, cat) => window.young.push(cat?.age === 'kitten'); });
  for (let i = 0; i < 3; i += 1) await page.locator('.pick').first().click();
  await turned(page, 3);
  assert.deepEqual(await page.evaluate(() => window.young), [false, true, false]);
});

test('Zwei Katzen: englisch, schmal und ohne eigene Katzen', async (t) => {
  const { page, problems } = await open(t, `en/two-cats/${CARDS}`, { viewport: { width: 320, height: 640 } });
  await turned(page, 3);
  assert.deepEqual(await names(page), ['First cat', 'Second cat', 'Together']);
  assert.ok(await overflow(page) <= 0);
  await page.goto(`${home}en/my-cat/#2`);
  assert.equal(await page.locator('#which [aria-current]').innerText(), 'Second cat');
  assert.ok(await overflow(page) <= 0);
  await switchTo(page, 'de');
  await page.waitForURL('**/meine-katze/**');
  assert.deepEqual(problems, []);
});
