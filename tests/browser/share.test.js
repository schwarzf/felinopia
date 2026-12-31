// Karten als Bild und Link teilen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MINKA, axeClean, calls, drawn, fakeShare, home, open, opened, overflow, saveMinka, shareLink, turned } from './helpers.js';

const TRIO = '#19-sonne,kelche-01,staebe-02';
const picture = (page) => page.locator('#sharing > img');
// Öffnet das Feld und wartet, bis das Bild fertig ist.
const openShare = async (page) => {
  await page.click('#share');
  await page.locator('#sharing').waitFor();
  await drawn(page);
};
const size = (page) => picture(page).evaluate((img) => [img.naturalWidth, img.naturalHeight]);
// Grobe Helligkeit in einem Raster, um Bilder zu vergleichen und leere zu erkennen.
// Gelesen wird die fertige Datei, die auch geteilt wird. Die Vorschau zeichnet Safari erst, wenn sie zu sehen ist.
const look = (page) => picture(page).evaluate(async (img) => {
  const file = await createImageBitmap(await (await fetch(img.src)).blob());
  const canvas = Object.assign(document.createElement('canvas'), { width: 54, height: 96 });
  const pen = canvas.getContext('2d');
  pen.drawImage(file, 0, 0, 54, 96);
  if (pen.getImageData(27, 48, 1, 1).data[3] === 0) throw new Error('nichts gezeichnet');
  const { data } = pen.getImageData(0, 0, 54, 96);
  return Array.from({ length: data.length / 4 }, (_, i) => data[4 * i] + data[4 * i + 1] + data[4 * i + 2]);
});
const difference = (a, b) => a.filter((value, i) => Math.abs(value - b[i]) > 30).length;

test('Karte teilen macht ein Bild im Format für Storys und Beiträge', async (t) => {
  const { page, problems } = await open(t, '#19-sonne');
  await opened(page);
  assert.equal(await page.locator('#sharing').isVisible(), false);
  await openShare(page);
  assert.equal(await page.locator('#share').getAttribute('aria-expanded'), 'true');
  assert.deepEqual(await size(page), [1080, 1920]);
  assert.equal(await picture(page).getAttribute('alt'), 'Die Sonne');
  const story = await look(page);
  assert.ok(Math.max(...story) - Math.min(...story) > 400, `nicht leer: ${Math.min(...story)} bis ${Math.max(...story)}`);
  await page.locator('#sharing input[value=post]').check();
  await page.waitForFunction(() => document.querySelector('#sharing > img').naturalHeight === 1350);
  const save = page.locator('#save-image');
  assert.equal(await save.getAttribute('download'), 'katzentarot-die-sonne.jpg');
  const [download] = await Promise.all([page.waitForEvent('download'), save.click()]);
  assert.equal(download.suggestedFilename(), 'katzentarot-die-sonne.jpg');
  await axeClean(page, 'offen');
  await page.click('#share');
  assert.equal(await page.locator('#sharing').isVisible(), false);
  await openShare(page);
  await page.click('#again');
  assert.equal(await page.locator('#sharing').isVisible(), false, 'schließt mit der Karte');
  assert.deepEqual(problems, []);
});

test('Die Knöpfe zum Teilen bleiben an ihrem Platz, wenn das Bild fertig wird', async (t) => {
  // Sonst tippt man auf „Link teilen“ und trifft einen anderen Knopf oder gar keinen.
  for (const [width, files] of [[360, true], [360, undefined], [1280, undefined]]) {
    const { page, problems } = await open(t, '#19-sonne', { viewport: { width, height: 800 } });
    await opened(page);
    await fakeShare(page, { files });
    const places = () => page.evaluate(() => [...document.querySelectorAll('#sharing > img, #sharing .actions > :not([hidden])')].map((part) => [part.id, Math.round(part.offsetLeft), Math.round(part.offsetTop), Math.round(part.offsetWidth)].join()));
    // Firefox hat auch das Platzhalterbild im ersten Moment noch nicht geladen, hier fehlt es deshalb ganz.
    await page.route('**/leer', () => {});
    await page.evaluate(() => {
      document.getElementById('share').click();
      document.querySelector('#sharing > img').src = 'leer';
    });
    const early = await places();
    await drawn(page);
    assert.deepEqual(await places(), early, `${width} Punkte, Dateien teilen: ${files}`);
    assert.deepEqual(problems, []);
  }
});

// Safari meldet Bilder manchmal zu früh als geladen.
test('Lässt sich die Karte erst verzögert zeichnen, fehlt sie trotzdem nicht auf dem Bild', async (t) => {
  const { page } = await open(t, '#19-sonne');
  await opened(page);
  await openShare(page);
  const expected = await look(page);
  await page.click('#share');
  await page.evaluate(() => {
    const { drawImage } = CanvasRenderingContext2D.prototype;
    let first = null;
    CanvasRenderingContext2D.prototype.drawImage = function late(...values) {
      first ??= performance.now();
      if (performance.now() - first > 300) drawImage.apply(this, values);
    };
    document.querySelector('#sharing > img').removeAttribute('src');
  });
  await openShare(page);
  assert.ok(difference(await look(page), expected) < 20, 'Karte ist zu sehen');
});

test('Bild teilen übergibt nur die Bilddatei und nennt Fehler', async (t) => {
  const { page, problems } = await open(t, 'en/#kelche-01');
  await opened(page);
  await fakeShare(page, { share: 'ok', files: true });
  await openShare(page);
  await page.click('#share-image');
  const [[kind, files]] = await calls(page);
  assert.equal(kind, 'share');
  assert.equal(files.length, 1);
  assert.deepEqual(files[0].slice(0, 2), ['katzentarot-ace-of-cups.jpg', 'image/jpeg']);
  assert.ok(files[0][2] > 50_000 && files[0][2] < 2_000_000, `${files[0][2]} Byte`);
  assert.equal(files[0][3], 'files', 'Text neben dem Bild lehnen manche iPhones ab');
  const note = page.locator('#sharing [role=status]');
  assert.equal(await note.innerText(), '');
  await page.click('#share');
  await fakeShare(page, { share: 'AbortError', files: true });
  await openShare(page);
  await page.click('#share-image');
  assert.equal(await note.innerText(), '', 'Abbrechen ist kein Fehler');
  await page.click('#share');
  await fakeShare(page, { share: 'NotAllowedError', files: true });
  await openShare(page);
  await page.click('#share-image');
  await page.waitForFunction(() => document.querySelector('#sharing [role=status]').textContent.includes('Save the picture'));
  assert.deepEqual(problems, []);
});

test('Kann der Browser keine Bilder teilen, bleibt das Speichern', async (t) => {
  for (const modes of [{}, { share: 'ok', files: false }]) {
    const { page } = await open(t, '#19-sonne');
    await opened(page);
    await fakeShare(page, modes);
    await openShare(page);
    assert.equal(await page.locator('#share-image').isVisible(), false);
    assert.equal(await page.locator('#save-image').isVisible(), true);
  }
});

test('Der Name der Katze lässt sich weglassen, im Bild und im Link', async (t) => {
  const { page, problems } = await open(t, '#19-sonne');
  await opened(page);
  await openShare(page);
  assert.equal(await page.locator('#with-name').isVisible(), false, 'ohne eigene Katze keine Frage');
  const plain = await look(page);
  await saveMinka(page);
  await page.goto('about:blank');
  await page.goto(`${home}#19-sonne`);
  await opened(page);
  await openShare(page);
  const named = await look(page);
  assert.ok(difference(plain, named) > 60, 'die eigene Katze ist drauf');
  assert.equal(await page.locator('#with-name').isChecked(), true);
  assert.match(await page.locator('#sharing').innerText(), /Minka/);
  await fakeShare(page, { clipboard: 'ok' });
  await shareLink(page);
  assert.equal((await calls(page))[0][1], `${home}#19-sonne${MINKA}`);
  await page.locator('#with-name').uncheck();
  await page.waitForFunction(() => !document.querySelector('#sharing > img').alt.includes('Minka'));
  await drawn(page);
  assert.notDeepEqual(await look(page), named);
  await fakeShare(page, { clipboard: 'ok' });
  await shareLink(page);
  assert.equal((await calls(page))[0][1], `${home}#19-sonne&cat=black.bib.green`);
  for (const link of await page.locator('#platforms a').all()) assert.doesNotMatch(await link.getAttribute('href'), /Minka/);
  assert.deepEqual(problems, []);
});

test('Am Computer gibt es Links zu WhatsApp, Facebook und Pinterest', async (t) => {
  const { page } = await open(t, '#19-sonne');
  await opened(page);
  await openShare(page);
  const hrefs = async () => Object.fromEntries(await page.locator('#platforms a').evaluateAll((links) => links.map((link) => [link.textContent, { href: link.href, rel: link.rel, target: link.target }])));
  const plain = await hrefs();
  assert.deepEqual(Object.keys(plain), ['WhatsApp', 'Facebook', 'Pinterest']);
  for (const { rel, target } of Object.values(plain)) assert.deepEqual([rel, target], ['noopener noreferrer', '_blank']);
  const page19 = `${home}karten/die-sonne/`;
  const query = ({ href }) => Object.fromEntries(new URL(href).searchParams);
  assert.equal(query(plain.WhatsApp).text, `Die Sonne: ${page19}`);
  assert.deepEqual(query(plain.Facebook), { u: page19 });
  assert.deepEqual(query(plain.Pinterest), { url: page19, media: `${home}assets/previews/de/19-sonne.jpg`, description: 'Die Sonne' });
  const phone = await open(t, '#19-sonne', { hasTouch: true, viewport: { width: 390, height: 800 } });
  await opened(phone.page);
  await phone.page.evaluate(() => { const real = window.matchMedia; window.matchMedia = (media) => (media.includes('pointer') ? { matches: false } : real(media)); });
  await fakeShare(phone.page, { share: 'ok', files: true });
  await openShare(phone.page);
  assert.equal(await phone.page.locator('#platforms').isVisible(), false, 'dort übernimmt das Teilen-Menü');
});

test('Drei Karten kommen gemeinsam auf ein Bild', async (t) => {
  for (const [path, name] of [['drei-karten/', 'katzentarot-drei-karten.jpg'], ['en/three-cards/', 'katzentarot-three-cards.jpg']]) {
    const { page, problems } = await open(t, `${path}${TRIO}${MINKA}`);
    await turned(page, 3);
    await openShare(page);
    assert.deepEqual(await size(page), [1080, 1920]);
    assert.equal((await picture(page).getAttribute('alt')).split(', ').filter((title) => title.includes('Minka')).length, 3);
    assert.equal(await page.locator('#save-image').getAttribute('download'), name);
    const all = await look(page);
    await page.locator('#with-name').uncheck();
    await page.waitForFunction(() => !document.querySelector('#sharing > img').alt.includes('Minka'));
    await drawn(page);
    assert.notDeepEqual(await look(page), all);
    assert.deepEqual(problems, []);
  }
});

test('Teilen auf der Kartenseite, auch schmal und mit langem Namen', async (t) => {
  for (const [path, colorScheme] of [['karten/das-rad-des-schicksals/', 'dark'], ['en/cards/wheel-of-fortune/', 'light']]) {
    const { page, problems } = await open(t, path, { colorScheme, viewport: { width: 320, height: 740 } });
    await saveMinka(page, 'Wilhelmine von Katzenst');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('h1').textContent.includes('Wilhelmine'));
    await openShare(page);
    await axeClean(page, path);
    assert.ok(await overflow(page) <= 0, path);
    assert.deepEqual(problems, []);
  }
});
