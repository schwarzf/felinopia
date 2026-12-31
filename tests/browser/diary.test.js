// Taros Tagebuch: von der Startseite zum Eintrag, zur Karte und weiter.
import test from 'node:test';
import assert from 'node:assert/strict';
import { open } from './helpers.js';

test('Von der Startseite führt der Weg zum neuesten Eintrag, zu seiner Karte und zu allen Einträgen', async (t) => {
  const { page, problems } = await open(t, '', { viewport: { width: 390, height: 800 } });
  await page.locator('.diary-new a').click();
  const title = await page.locator('h1').innerText();
  const images = page.locator('.comic img');
  await page.waitForFunction(() => [...document.querySelectorAll('.comic img')].every((image) => image.complete && image.naturalWidth));
  // Auf dem Handy stehen die Bilder untereinander und sind groß genug zum Lesen.
  assert.ok(await page.locator('.comic').count() > 1, 'Bilder stehen zwischen dem Text');
  const boxes = await images.evaluateAll((all) => all.map((image) => image.getBoundingClientRect().toJSON()));
  assert.ok(boxes.every(({ width, x }) => width > 330 && x === boxes[0].x), JSON.stringify(boxes));
  const card = await page.locator('.drawn strong').innerText();
  await page.locator('.drawn a').click();
  await page.waitForFunction((name) => document.querySelector('h1')?.innerText === name, card);
  await page.locator('footer a', { hasText: 'Taros Tagebuch' }).click();
  await page.locator('.entries').waitFor();
  assert.ok((await page.locator('.entries a').first().innerText()).includes(title));
  assert.deepEqual(problems, []);
});
