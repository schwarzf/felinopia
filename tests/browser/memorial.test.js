// Erinnerungskarte für eine verstorbene Katze.
import test from 'node:test';
import assert from 'node:assert/strict';
import { axeClean, calls, fakeShare, home, open, overflow, saveMinka } from './helpers.js';

const PAGE = 'erinnerung/';
const image = '#keepsake-picture';
const ready = (page) => page.waitForFunction(() => document.querySelector('#keepsake-picture').src.startsWith('blob:') && !document.querySelector('#save-keepsake').matches('.waiting'));
// Wartet, bis das Bild zur letzten Änderung passt.
const shows = (page, words) => page.waitForFunction((text) => document.querySelector('#keepsake-picture').alt === text, words);

test('Erinnerungskarte: von „Meine Katze“ aus gestalten und speichern, ohne dass etwas gespeichert oder übertragen wird', async (t) => {
  const { page, problems } = await open(t, '');
  await saveMinka(page);
  await page.goto(`${home}meine-katze/`);
  await page.click('.remember a');
  await page.waitForURL(`**/${PAGE}`);
  await ready(page);
  const before = await page.evaluate(() => JSON.stringify(localStorage));
  await shows(page, 'Erinnerungskarte, Minka, Danke für jeden Tag mit dir.');
  await axeClean(page, 'Anfang');
  const first = await page.locator(image).getAttribute('src');
  await page.fill('[name=name]', 'Minka M.');
  await page.fill('[name=years]', '2011 – 2026');
  await page.locator('label:has([name=coat][value=grey])').click();
  await page.fill('[name=own]', 'Mein Schatten in der Küche.');
  await shows(page, 'Erinnerungskarte, Minka M., 2011 – 2026, Mein Schatten in der Küche.');
  assert.notEqual(await page.locator(image).getAttribute('src'), first);
  assert.deepEqual(await page.locator(image).evaluate((picture) => [picture.naturalWidth, picture.naturalHeight]), [1080, 1350]);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save-keepsake')]);
  assert.equal(download.suggestedFilename(), 'erinnerungskarte.jpg');
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), before, 'die eigene Katze bleibt, wie sie war');
  assert.equal(page.url(), home + PAGE);
  assert.deepEqual(problems, []);
});

test('Erinnerungskarte: Das Bild lässt sich teilen, während einer Änderung aber nicht das alte', async (t) => {
  const { page, problems } = await open(t, 'impressum/');
  await fakeShare(page, { share: 'ok', files: true });
  // Das Teilen-Menü muss schon beim Laden da sein.
  await page.addInitScript(() => {
    window.calls = [];
    Object.defineProperty(navigator, 'canShare', { value: () => true });
    Object.defineProperty(navigator, 'share', { value: async ({ files }) => { window.calls.push(files.map(({ name, type }) => [name, type])); } });
  });
  await page.goto(`${home}en/memorial/`);
  await ready(page);
  await page.click('#share-keepsake');
  assert.deepEqual(await calls(page), [[['memorial-card.jpg', 'image/jpeg']]]);
  await page.evaluate(() => {
    const field = document.querySelector('[name=name]');
    field.value = 'Luna';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#share-keepsake').click();
  });
  assert.equal((await calls(page)).length, 1);
  await shows(page, 'Memorial card, Luna, Thank you for every day with you.');
  await page.click('#share-keepsake');
  assert.equal((await calls(page)).length, 2);
  assert.deepEqual(problems, []);
});

test('Erinnerungskarte: ruhig, mit Hilfe, ohne Scherze, Werbung und Verweise auf andere Karten', async (t) => {
  for (const [path, help] of [[PAGE, 'tel:08001110111'], ['en/memorial/', 'https://findahelpline.com']]) {
    const { page } = await open(t, path, { viewport: { width: 320, height: 640 } });
    await ready(page);
    assert.equal(await page.locator('.comfort a').getAttribute('href'), help);
    assert.equal(await page.locator('.own, .others, #sound, #platforms').count(), 0);
    assert.doesNotMatch(await page.locator('footer').innerText(), /Unterhaltung|entertainment/i);
    assert.ok(await overflow(page) <= 0);
    // Beim Ausfüllen bleibt unter dem Bild genug Platz.
    const { height } = await page.locator('.stage').boundingBox();
    assert.ok(height <= 340, `Bild ist ${height} hoch`);
    await axeClean(page, path);
  }
});

test('Erinnerungskarte: Lädt die Vorlage nicht, gibt es eine Meldung und kein falsches Bild', async (t) => {
  const { page } = await open(t, 'impressum/');
  await page.route('**/cards/own/*.svg*', (route) => route.abort());
  await page.goto(home + PAGE);
  await page.waitForFunction(() => document.querySelector('#keepsake [role=status]').textContent !== '');
  assert.equal(await page.locator('#save-keepsake').getAttribute('href'), null);
});
