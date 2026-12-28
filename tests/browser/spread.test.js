// Drei Karten ziehen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, calls, fakeShare, heading, home, open, shareLink, turned } from './helpers.js';

const TRIO = '#19-sonne,kelche-01,staebe-02';

test('Drei Karten: umdrehen, lesen, teilen, neu mischen', async (t) => {
  const { page, problems } = await open(t, '');
  await page.click('.modes a:not([aria-current])');
  await page.waitForURL('**/drei-karten/');
  const picks = page.locator('.pick');
  assert.equal(await picks.count(), 3);
  assert.deepEqual(await page.locator('.spot-name').allInnerTexts(), ['Vergangenheit', 'Gegenwart', 'Zukunft']);
  assert.equal(await page.locator('#share').isVisible(), false, 'teilen erst, wenn alle drei offen sind');

  await page.locator('.spot').nth(1).locator('.pick').click();
  await turned(page, 1);
  assert.equal(await page.locator('.readings section').nth(1).isVisible(), true, 'der Text steht am richtigen Platz');
  assert.equal(await page.locator('.readings section').nth(0).isVisible(), false);
  await picks.first().click();
  await turned(page, 2);
  await picks.first().click();
  await turned(page, 3);
  await page.locator('#share').waitFor();
  const names = await page.locator('.readings h2').allInnerTexts();
  assert.equal(new Set(names).size, 3, 'drei verschiedene Karten');
  for (const part of ['blockquote', '.detail', '.place']) for (const text of await page.locator(`.readings ${part}`).allInnerTexts()) assert.ok(text.length > 5, part);
  assert.ok((await page.locator('.sum p').innerText()).length > 40);
  assert.match(page.url(), /\/drei-karten\/#[\w-]+,[\w-]+,[\w-]+$/);

  await fakeShare(page, { share: 'ok' });
  await shareLink(page);
  assert.deepEqual(await calls(page), [['share', page.url()]]);
  await page.click('header a[hreflang=en]');
  await page.waitForURL('**/en/three-cards/#*');
  await turned(page, 3);
  assert.deepEqual(await page.locator('.spot-name').allInnerTexts(), ['Past', 'Present', 'Future']);

  await page.click('#again');
  assert.equal(await picks.count(), 3);
  assert.equal(await page.locator('.readings section:visible').count(), 0);
  assert.equal(await page.locator('.sum').isVisible(), false);
  assert.equal(new URL(page.url()).hash, '');
  assert.deepEqual(problems, []);
});

test('Drei Karten: Ein geteilter Link zeigt Karten und Katze', async (t) => {
  const { page, problems } = await open(t, `drei-karten/${TRIO}${MINKA}`);
  await turned(page, 3);
  assert.deepEqual(await page.locator('.readings h2').allInnerTexts(), ['Minka als „Die Sonne“', 'Minka als „Ass der Kelche“', 'Minka als „Zwei der Stäbe“']);
  for (let i = 0; i < 3; i += 1) assert.match(await page.locator('.front').nth(i).getAttribute('src'), /^data:image\/svg/);
  assert.equal(await page.evaluate(() => localStorage.length), 0, 'fremde Katze wird nicht gespeichert');
  await page.locator('.readings .more').first().click();
  await page.waitForURL(`${home}#19-sonne${MINKA}`);
  assert.equal(await heading(page), 'Minka als „Die Sonne“');
  for (const broken of ['#19-sonne', '#19-sonne,19-sonne,kelche-01', '#19-sonne,kelche-01,gibtesnicht']) {
    await page.goto(`${home}drei-karten/${broken}`);
    await page.reload();
    assert.equal(await page.locator('.pick').count(), 3, broken);
  }
  assert.deepEqual(problems, []);
});

test('Drei Karten: Die Zusammenfassung passt zu den Karten', async (t) => {
  const { page } = await open(t, 'drei-karten/');
  const cases = { '00-narr,19-sonne,kelche-01': /großen Arkana/, 'kelche-01,kelche-02,00-narr': /^Die Kelche/, 'schwerter-01,schwerter-02,schwerter-03': /^Die Schwerter/, 'staebe-01,muenzen-01,staebe-14': /^Die Stäbe/, 'muenzen-01,muenzen-02,19-sonne': /^Die Münzen/, 'kelche-01,staebe-01,19-sonne': /^Drei verschiedene/ };
  for (const [ids, text] of Object.entries(cases)) {
    await page.goto(`${home}drei-karten/#${ids}`);
    await page.reload();
    await turned(page, 3);
    assert.match(await page.locator('.sum p').innerText(), text, ids);
  }
});

for (const [width, height] of [[320, 568], [390, 844], [820, 1180]]) {
  test(`Drei Karten liegen nebeneinander und ihre Texte sind lesbar: ${width} × ${height}`, async (t) => {
    for (const path of ['drei-karten/', 'en/three-cards/']) {
      const { page } = await open(t, path + TRIO, { viewport: { width, height } });
      await turned(page, 3);
      const cards = await page.locator('.spot .card').evaluateAll((all3) => all3.map((card) => { const { y, right, width: w } = card.getBoundingClientRect(); return [Math.round(y), right <= innerWidth && w >= 75]; }));
      assert.equal(new Set(cards.map(([y]) => y)).size, 1, 'eine Reihe');
      assert.ok(cards.every(([, fits]) => fits), 'passt auf den Schirm');
      const labels = await page.locator('.spot-name').evaluateAll((names) => names.every((name) => name.scrollWidth <= name.clientWidth && name.clientHeight < 40));
      assert.ok(labels, 'Platznamen sind einzeilig und ganz zu sehen');
      const columns = await page.locator('.readings section').evaluateAll((parts) => new Set(parts.map((part) => Math.round(part.getBoundingClientRect().x))).size);
      assert.equal(columns, width < 700 ? 1 : 3);
    }
  });
}
