// Legung „Du und deine Katze“.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, axeClean, calls, fakeShare, home, open, overflow, saveMinka, shareLink, turned } from './helpers.js';

const PAIR = 'du-und-deine-katze/';
const TRIO = '#19-sonne,kelche-01,staebe-02';
const names = (page) => page.locator('.spot-name').allInnerTexts();
const headings = (page) => page.locator('.readings h2').allInnerTexts();
const textOf = (page, id, field, lang = 'de') => page.evaluate((search) => window.DECK.find((card) => card.id === search.id)[search.lang][search.field], { id, field, lang });
const [DETAIL, CAT] = [3, 5];

test('Du und deine Katze: Die eigene Katze steht auf ihrem Platz, nicht auf deinem', async (t) => {
  const { page, problems } = await open(t, '');
  await saveMinka(page);
  await page.click('.modes a:nth-of-type(3)');
  await page.waitForURL(`**/${PAIR}`);
  assert.deepEqual(await names(page), ['Du', 'Minka', 'Ihr beide']);
  assert.equal(await page.locator('.pick').nth(1).getAttribute('aria-label'), 'Minka: Karte umdrehen');
  for (let i = 1; i <= 3; i += 1) {
    await page.locator('.pick').first().click();
    await turned(page, i);
  }
  const [you, cat, both] = await headings(page);
  assert.doesNotMatch(you, /Minka/);
  assert.match(cat, /^Minka als/);
  assert.match(both, /^Minka als/);
  assert.match(await page.locator('.front').first().getAttribute('src'), /cards\/de\/.+\.svg$/);
  for (const i of [1, 2]) assert.match(await page.locator('.front').nth(i).getAttribute('src'), /^data:image\/svg/);
  assert.match(await page.locator('.readings .place').nth(1).innerText(), /^Minka: /);
  const ids = decodeURIComponent(new URL(page.url()).hash).slice(1).split('&')[0].split(',');
  assert.equal(await page.locator('.readings section').nth(0).locator('.detail').innerText(), await textOf(page, ids[0], DETAIL));
  assert.equal(await page.locator('.readings section').nth(1).locator('.cat').innerText(), await textOf(page, ids[1], CAT));
  assert.equal(await page.locator('.readings section').nth(1).locator('.detail').count(), 0, 'Deutungen für Menschen stehen nicht bei der Katze');
  await axeClean(page, 'offen');
  assert.deepEqual(problems, []);
});

test('Du und deine Katze: ohne eigene Katze und auf Englisch', async (t) => {
  const { page, problems } = await open(t, PAIR);
  assert.deepEqual(await names(page), ['Du', 'Deine Katze', 'Ihr beide']);
  await page.goto(`${home}en/you-and-your-cat/${TRIO}`);
  await turned(page, 3);
  assert.deepEqual(await names(page), ['You', 'Your cat', 'You two']);
  assert.deepEqual(await headings(page), ['The Sun', 'Ace of Cups', 'Two of Wands']);
  assert.equal(await page.locator('.readings .cat').innerText(), await textOf(page, 'kelche-01', CAT, 'en'));
  await page.click('header a[hreflang=de]');
  await page.waitForURL(`${home}${PAIR}${TRIO}`);
  await turned(page, 3);
  assert.deepEqual(problems, []);
});

test('Du und deine Katze: Der Tipp richtet sich nach der gemeinsamen Karte', async (t) => {
  const { page } = await open(t, PAIR);
  const tips = [];
  for (const third of ['19-sonne', 'staebe-01', 'kelche-01', 'schwerter-01', 'muenzen-01']) {
    await page.goto(`${home}${PAIR}#kelche-02,kelche-03,${third}`);
    await page.reload();
    await turned(page, 3);
    tips.push(await page.locator('.sum p').first().innerText());
  }
  assert.equal(new Set(tips).size, 5);
  for (const tip of tips) assert.ok(tip.length > 40, tip);
});

test('Du und deine Katze: teilen, auf Wunsch ohne den Namen', async (t) => {
  const { page, problems } = await open(t, `${PAIR}${TRIO}${MINKA}`);
  await turned(page, 3);
  assert.equal(await page.evaluate(() => localStorage.length), 0, 'fremde Katze wird nicht gespeichert');
  await fakeShare(page, { share: 'ok' });
  await page.evaluate(() => {
    window.written = [];
    const { fillText } = CanvasRenderingContext2D.prototype;
    CanvasRenderingContext2D.prototype.fillText = function spy(text, ...rest) { window.written.push(text); fillText.call(this, text, ...rest); };
  });
  const ready = () => page.waitForFunction(() => !document.querySelector('#sharing').hasAttribute('aria-busy') && document.querySelector('#sharing img').naturalWidth > 0);
  await page.click('#share');
  await ready();
  assert.equal(await page.locator('#sharing img').getAttribute('alt'), 'Die Sonne, Minka als „Ass der Kelche“, Minka als „Zwei der Stäbe“');
  for (const place of ['Du', 'Minka', 'Ihr beide']) assert.ok((await page.evaluate(() => window.written)).includes(place), place);
  await page.evaluate(() => { window.written = []; });
  await page.uncheck('#with-name');
  await ready();
  const written = await page.evaluate(() => window.written);
  assert.ok(written.includes('Deine Katze'));
  assert.ok(!written.join().includes('Minka'));
  await shareLink(page);
  const [[, link]] = await calls(page);
  assert.ok(link.startsWith(`${home}${PAIR}${TRIO}&cat=`), link);
  assert.doesNotMatch(link, /Minka/);
  assert.deepEqual(problems, []);
});

test('Du und deine Katze: Nur die Katze miaut wie ein Kätzchen', async (t) => {
  const { page } = await open(t, '');
  await page.evaluate(() => localStorage.setItem('cat', JSON.stringify({ coat: 'black', pattern: 'bib', eyes: 'green', hair: 'short', age: 'kitten', name: '' })));
  await page.goto(home + PAIR);
  await page.evaluate(() => { window.heard = []; window.Meow.play = (_, isKitten) => window.heard.push(Boolean(isKitten)); });
  for (let i = 1; i <= 3; i += 1) { await page.locator('.pick').first().click(); await turned(page, i); }
  assert.deepEqual(await page.evaluate(() => window.heard), [false, true, true]);
});

for (const [width, height] of [[320, 568], [390, 844], [820, 1180]]) {
  test(`Du und deine Katze passt auf den Schirm, auch mit langem Namen: ${width} × ${height}`, async (t) => {
    for (const path of [PAIR, 'en/you-and-your-cat/', 'drei-karten/', '']) {
      const { page } = await open(t, 'datenschutz/', { viewport: { width, height } });
      await saveMinka(page, 'Maximilian Mausi');
      await page.goto(home + path + (path ? TRIO : ''));
      if (path) await turned(page, 3);
      assert.ok(await overflow(page) <= 0, `${path}: kein seitliches Scrollen`);
      const rows = await page.locator('.modes a').evaluateAll((links) => [new Set(links.map((link) => link.getBoundingClientRect().y)).size, Math.max(...links.map((link) => link.clientHeight))]);
      assert.ok(rows[0] === 1 && rows[1] < 60, `${path}: Umschalter in einer Zeile, ${rows}`);
      const heights = await page.locator('.spot-name').evaluateAll((all) => all.map((name) => name.clientHeight));
      assert.ok(heights.every((one) => one < 40), `${path}: Platznamen einzeilig`);
    }
  });
}
