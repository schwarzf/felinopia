// Keltisches Kreuz: zehn Karten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDS, MINKA, axeClean, fakeShare, home, open, overflow, saveMinka, turned, switchTo } from './helpers.js';

const CROSS = 'keltisches-kreuz/';
const TEN = `#${IDS.slice(0, 10).join()}`;
const boxes = (page) => page.locator('.spot').evaluateAll((spots) => spots.map((spot) => { const { left, right, top, bottom } = spot.querySelector('.pick, .card').getBoundingClientRect(); return { left, right, top, bottom, width: right - left, height: bottom - top }; }));
const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

test('Keltisches Kreuz: zehn Karten in beliebiger Reihenfolge umdrehen und lesen', async (t) => {
  const { page, problems } = await open(t, '');
  await saveMinka(page);
  await page.locator('.others a', { hasText: 'Keltisches Kreuz' }).click();
  await page.waitForURL(`**/${CROSS}`);
  assert.equal(await page.locator('.pick').count(), 10);
  assert.equal(await page.locator('.menu [aria-current]').innerText(), 'Karte ziehen');
  await axeClean(page, 'verdeckt');
  // Auch die untere Karte in der Mitte ist noch zu treffen.
  const [first] = await boxes(page);
  await page.mouse.click(first.left + first.width / 2, first.top + 12);
  await turned(page, 1);
  assert.equal(await page.locator('.readings section').first().isVisible(), true, 'die untere Karte ist offen');
  for (let i = 2; i <= 10; i += 1) {
    await page.locator('.pick').last().click();
    await turned(page, i);
  }
  const names = await page.locator('.readings h2').allInnerTexts();
  assert.equal(new Set(names).size, 10);
  assert.ok(names.every((name) => name.startsWith('Minka als')));
  for (const part of ['.place', 'blockquote', '.meaning']) for (const text of await page.locator(`.readings ${part}`).allInnerTexts()) assert.ok(text.length > 5, part);
  for (const image of await page.locator('.readings img').all()) assert.match(await image.getAttribute('src'), /^data:image\/svg/);
  assert.ok((await page.locator('.sum p').innerText()).length > 40);
  assert.equal(decodeURIComponent(new URL(page.url()).hash).slice(1).split('&')[0].split(',').length, 10);
  await axeClean(page, 'offen');
  await page.click('#again');
  assert.equal(await page.locator('.pick').count(), 10);
  assert.deepEqual(problems, []);
});

test('Keltisches Kreuz: Die Zusammenfassung nennt nur eine Gruppe, die häufiger ist als jede andere', async (t) => {
  const { page } = await open(t, CROSS);
  const suit = (name, count, from = 1) => Array.from({ length: count }, (_, i) => `${name}-${String(i + from).padStart(2, '0')}`);
  for (const [cards, expected] of [[[...suit('kelche', 4), ...suit('staebe', 3), ...suit('muenzen', 3)], /Kelche überwiegen/], [[...suit('kelche', 4), ...suit('staebe', 4), ...suit('muenzen', 2)], /Keine Gruppe überwiegt/]]) {
    await page.goto(`${home}${CROSS}#${cards.join()}`);
    await page.reload();
    await turned(page, 10);
    assert.match(await page.locator('.sum p').innerText(), expected);
  }
});

test('Keltisches Kreuz: Alle zehn Karten kommen auf das Bild und in den Link', async (t) => {
  const { page, problems } = await open(t, `en/celtic-cross/${TEN}${MINKA}`);
  await turned(page, 10);
  await fakeShare(page, { clipboard: 'ok' });
  await page.click('#share');
  for (const [format, height] of [['story', 1920], ['post', 1350]]) {
    await page.locator(`label:has([name=format][value=${format}])`).click();
    await page.waitForFunction((size) => { const image = document.querySelector('#sharing > img'); return !document.querySelector('#sharing').hasAttribute('aria-busy') && image.naturalHeight === size; }, height);
    // Zwei Reihen zu fünf: An zehn Stellen liegt je eine Karte mit goldenem Rahmen, dazwischen ist Himmel.
    const golden = await page.evaluate(() => {
      const image = document.querySelector('#sharing > img');
      const canvas = Object.assign(document.createElement('canvas'), { width: image.naturalWidth, height: image.naturalHeight });
      const pen = canvas.getContext('2d');
      pen.drawImage(image, 0, 0);
      return Array.from({ length: 5 }, (_, i) => {
        const { data } = pen.getImageData(Math.round(540 + (i - 2) * 192), 0, 1, canvas.height);
        let count = 0;
        for (let y = 300; y < canvas.height - 300; y += 1) if (data[y * 4] > 200 && data[y * 4 + 2] < 150) count += 1;
        return count;
      });
    });
    assert.ok(golden.every((count) => count > 5), `${format}: ${golden}`);
  }
  assert.equal((await page.locator('#sharing > img').getAttribute('alt')).split(', ').length, 10);
  await switchTo(page, 'de');
  await page.waitForURL(`${home}${CROSS}${TEN}${MINKA}`);
  await turned(page, 10);
  assert.deepEqual(problems, []);
});

for (const [width, height] of [[320, 568], [390, 844], [820, 1180], [1280, 800]]) {
  test(`Keltisches Kreuz: Nur die zweite Karte liegt über der ersten: ${width} × ${height}`, async (t) => {
    const { page } = await open(t, CROSS, { viewport: { width, height } });
    for (const state of ['verdeckt', 'offen']) {
      if (state === 'offen') {
        await page.goto(`${home}${CROSS}${TEN}`);
        await page.reload();
        await turned(page, 10);
      }
      const all = await boxes(page);
      assert.equal(all.length, 10);
      for (const [i, box] of all.entries()) {
        assert.ok(box.left >= 0 && box.right <= width, `${state}: Karte ${i + 1} ragt hinaus`);
        assert.ok(Math.min(box.width, box.height) >= 60, `${state}: Karte ${i + 1} ist ${box.width} breit`);
        const covered = all.slice(0, i).filter((other) => overlap(box, other) >= 1);
        assert.equal(covered.length, i === 1 ? 1 : 0, `${state}: Karte ${i + 1} überdeckt andere`);
      }
      assert.ok(all[1].width > all[1].height, 'die zweite liegt quer');
      assert.ok(all[0].bottom - all[1].bottom >= 24 && all[1].top - all[0].top >= 24, 'von der ersten bleibt genug frei');
      const cut = await page.locator('.crossing .spot-name').evaluateAll((names) => names.filter((name) => name.scrollWidth > name.clientWidth).map((name) => name.textContent));
      assert.deepEqual(cut, []);
      assert.ok(await overflow(page) <= 0);
    }
  });
}

test('Keltisches Kreuz: Zweimal in die Mitte tippen öffnet erst die obere, dann die untere Karte', async (t) => {
  const { page, problems } = await open(t, CROSS, { viewport: { width: 320, height: 640 }, hasTouch: true });
  await page.locator('.cross').scrollIntoViewIfNeeded();
  for (const [count, place] of [[1, 1], [2, 0]]) {
    const [first] = await boxes(page);
    await page.touchscreen.tap((first.left + first.right) / 2, (first.top + first.bottom) / 2);
    await turned(page, count);
    assert.equal(await page.locator('.readings section').nth(place).isVisible(), true);
  }
  assert.deepEqual(problems, []);
});
