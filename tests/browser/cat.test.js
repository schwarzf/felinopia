// Eigene Katze: Editor und Karten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, drawFreely, heading, home, open, opened, ownPicture } from './helpers.js';

test('Eigene Katze: gestalten, ziehen, löschen', async (t) => {
  const { page, problems } = await open(t, '');
  assert.equal(await page.locator('.own h2').innerText(), 'Deine Katze auf den Karten');
  await page.click('.own a');
  await page.waitForURL('**/meine-katze/');
  await ownPicture(page, '#preview');
  assert.equal(await page.evaluate(() => localStorage.length), 0, 'ohne Eingabe wird nichts gespeichert');
  const first = await page.locator('#preview').getAttribute('src');
  await page.check('[value=black]');
  await page.check('[value=bib]');
  await page.fill('#name', ' Minka ');
  await page.waitForFunction((src) => document.getElementById('preview').src !== src, first);
  assert.equal(await page.locator('[type=submit]').innerText(), 'Mit Minka ziehen');
  await page.click('[type=submit]');
  await page.waitForURL(home);
  assert.equal(await page.locator('.own h2').innerText(), 'Minka spielt die Hauptrolle');
  await ownPicture(page, '.own img');

  await drawFreely(page);
  assert.match(await heading(page), /^Minka als „.+“$/);
  assert.ok(page.url().endsWith(MINKA));
  await ownPicture(page, '.front');

  await page.goto(`${home}en/my-cat/`);
  assert.equal(await page.inputValue('#name'), 'Minka');
  await page.click('#clear');
  assert.equal(await page.evaluate(() => localStorage.getItem('cat')), null);
  assert.equal(await page.inputValue('#name'), '');
  assert.deepEqual(problems, []);
});

test('Die Katze gilt auch, wenn man den Editor über das Menü verlässt', async (t) => {
  const { page } = await open(t, 'meine-katze/');
  await page.check('[value=grey]');
  await page.click('.menu a:first-child');
  await page.waitForURL(home);
  await drawFreely(page);
  assert.match(page.url(), /&cat=grey\.tabby\.green$/);
  await ownPicture(page, '.front');
});

test('Langhaarige junge Katze mit neuem Muster kommt auf die Karte und in den Link', async (t) => {
  const { page, problems } = await open(t, 'meine-katze/');
  for (const value of ['grey', 'tortie', 'long', 'kitten']) await page.check(`[value=${value}]`);
  await page.click('[type=submit]');
  await page.waitForURL(home);
  await drawFreely(page);
  assert.match(page.url(), /&cat=grey\.tortie\.green\.long\.kitten$/);
  await ownPicture(page, '.front');
  await page.goto(`${home}en/my-cat/`);
  for (const value of ['grey', 'tortie', 'long', 'kitten']) assert.equal(await page.isChecked(`[value=${value}]`), true, value);
  assert.deepEqual(problems, []);
});

test('Jede Auswahl zeigt ihr eigenes Bild und folgt der Katze', async (t) => {
  const { page } = await open(t, 'meine-katze/');
  const pictures = () => page.locator('.options:not(.extras .options) img').evaluateAll(async (images) => {
    await Promise.all(images.map((image) => image.decode()));
    return images.map((image) => image.src);
  });
  await ownPicture(page, '.options label:last-child img');
  const ginger = await pictures();
  assert.equal(ginger.length, 25);
  // Die gewählte Kachel zeigt in Muster, Felllänge und Alter dieselbe Katze.
  assert.equal(new Set(ginger).size, 23);
  const mask = await page.locator('[value=mask] ~ img').getAttribute('src');
  await page.check('[value=black]');
  await page.waitForFunction((src) => document.querySelector('[value=mask] ~ img').src !== src, mask);
});

for (const [device, width, height, path = 'meine-katze/'] of [['iPad quer', 1180, 820], ['iPad hoch', 820, 1180], ['iPhone', 390, 844], ['kleines Handy', 320, 568], ['kleines Handy, englisch', 320, 568, 'en/my-cat/']]) {
  test(`Editor ist auf dem Gerät übersichtlich: ${device}`, async (t) => {
    const { page } = await open(t, path, { viewport: { width, height } });
    await page.fill('#name', 'Herr Schnurrbert');
    await ownPicture(page, '.options label:last-child img');
    const card = await page.locator('#preview').boundingBox();
    assert.ok(card.height <= height * 0.6 && card.width <= width * 0.45, `Karte ist ${card.width} × ${card.height}`);
    // Gewählte Kacheln sind fett und brauchen am meisten Platz. Etwas Luft gleicht andere Schriften aus.
    await page.addStyleTag({ content: '.options span { font-weight: bold; letter-spacing: .02em; }' });
    const groups = await page.locator('.options').evaluateAll((lists) => lists.map((group) => [...group.children].map((tile) => {
      const { left, right, width: w, height: h } = tile.getBoundingClientRect();
      const text = tile.querySelector('span');
      return { left, right, w, h, cut: text.scrollWidth > text.clientWidth + 1 || tile.scrollHeight > tile.clientHeight + 1, label: text.textContent };
    })));
    assert.equal(groups.length, 6);
    for (const group of groups) {
      for (const tile of group) {
        assert.ok(tile.w >= 72 && tile.h >= 72, `${tile.label}: zu klein (${tile.w} × ${tile.h})`);
        assert.ok(tile.left >= 0 && tile.right <= width, `${tile.label}: ragt heraus`);
        assert.equal(tile.cut, false, `${tile.label}: Text abgeschnitten`);
        assert.ok(Math.abs(tile.w - group[0].w) < 1, `${tile.label}: andere Breite`);
      }
    }
    const form = await page.locator('#editor').boundingBox();
    if (width >= 800) assert.ok(form.x >= card.x + card.width + 16, 'Formular steht neben der Karte');
    await page.locator('[value=odd]').scrollIntoViewIfNeeded();
    const later = await page.locator('#preview').boundingBox();
    assert.ok(later.y >= 0 && later.y + later.height <= height, 'Karte bleibt beim Auswählen sichtbar');
  });
}

test('Eine geteilte Katze wird gezeigt, aber nicht gespeichert', async (t) => {
  const { page, problems } = await open(t, `en/#19-sonne${MINKA}`);
  await opened(page);
  assert.equal(await heading(page), 'Minka as The Sun');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.click('#again');
  await page.locator('.pick').first().click();
  await opened(page);
  assert.doesNotMatch(page.url(), /cat=/);
  assert.deepEqual(problems, []);
});

test('Lädt die Vorlage nicht, erscheint die normale Karte', async (t) => {
  const { page } = await open(t, '');
  await page.route('**/cards/own/**', (route) => route.abort());
  await page.evaluate((cat) => { location.hash = `19-sonne${cat}`; }, MINKA);
  await opened(page);
  assert.equal(await heading(page), 'Die Sonne');
  assert.ok((await page.locator('.front').getAttribute('src')).endsWith('cards/de/19-sonne.svg'));
});
