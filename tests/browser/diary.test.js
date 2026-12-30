// Notizen zur Karte des Tages und Tagebuch im Album.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { IDS, album, axeClean, calls, collect, drawFirst, fakeShare, heading, home, open, openAt, opened, overflow, shareLink } from './helpers.js';

const KEY = 'katzentarot-notizen';
const notes = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
const write = (page, entries) => page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [KEY, entries]);
const file = (text, name = 'tagebuch.txt') => ({ name, mimeType: 'text/plain', buffer: Buffer.from(text) });

test('Zur Karte des Tages gehört eine Notiz, die auf dem Gerät bleibt', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00');
  const title = await drawFirst(page);
  await page.fill('#note', 'Heute war Minka beim Tierarzt. „Tapfer“ & <b>müde</b>.');
  await page.locator('#noted').waitFor();
  assert.match(await page.locator('#noted').innerText(), /Gespeichert/);
  await page.reload();
  await opened(page);
  assert.equal(await page.inputValue('#note'), 'Heute war Minka beim Tierarzt. „Tapfer“ & <b>müde</b>.');
  await axeClean(page, 'mit Notiz');
  // Nichts davon gelangt in Link oder Bild.
  await fakeShare(page, { clipboard: 'ok' });
  await shareLink(page);
  assert.doesNotMatch(decodeURIComponent((await calls(page))[0][1]), /Tierarzt/);
  await page.click('#again');
  await drawFirst(page);
  assert.equal(await page.locator('#note').isVisible(), false, 'nur bei der Karte des Tages');
  await page.goto(`${home}#19-sonne`);
  await opened(page);
  assert.equal(await page.locator('#note').isVisible(), false);

  await page.goto(`${home}album/`);
  const entry = page.locator('#diary li').first();
  assert.match(await entry.innerText(), /5\. Januar/);
  assert.ok((await entry.innerText()).includes(title));
  assert.ok((await entry.innerText()).includes('„Tapfer“ & <b>müde</b>.'), 'als Text, nicht als HTML');
  await page.clock.setFixedTime(new Date('2027-01-06T08:00:00+01:00'));
  await page.goto(home);
  await drawFirst(page);
  assert.equal(await page.inputValue('#note'), '', 'ein neuer Tag beginnt leer');
  assert.deepEqual(problems, []);
});

test('Eine geleerte Notiz ist gelöscht', async (t) => {
  const { page } = await openAt(t, '2027-01-05T08:00:00+01:00');
  await drawFirst(page);
  await page.fill('#note', 'weg damit');
  await page.fill('#note', '   ');
  assert.equal(await notes(page), null);
});

test('Das Tagebuch fasst jeden Monat zusammen, der neueste steht oben', async (t) => {
  const { page, problems } = await openAt(t, '2027-02-10T08:00:00+01:00', 'album/');
  assert.equal(await page.locator('#diary').isVisible(), false, 'leer braucht es niemand');
  // 5. bis 31. Januar: 22 große Arkana und fünf Stäbe, danach Stäbe
  await collect(page, IDS.slice(0, 37));
  await write(page, { '2027-01-06': 'Alte Notiz', '2027-02-10': 'Neue Notiz' });
  await page.reload();
  const months = page.locator('#diary details');
  assert.deepEqual(await months.locator('summary').allInnerTexts(), ['Februar 2027', 'Januar 2027']);
  assert.equal(await months.first().evaluate((one) => one.open), true);
  assert.equal(await months.last().evaluate((one) => one.open), false);
  assert.match(await months.first().innerText(), /10 Karten, am häufigsten Stäbe: 9-mal/);
  await months.last().locator('summary').click();
  assert.match(await months.last().innerText(), /27 Karten, am häufigsten Große Arkana: 22-mal/);
  assert.match(await months.last().innerText(), /Alte Notiz/);
  assert.equal(await months.first().locator('li').count(), 10);
  await axeClean(page, 'Tagebuch');
  await page.goto(`${home}en/album/`);
  assert.deepEqual(await page.locator('#diary summary').allInnerTexts(), ['February 2027', 'January 2027']);
  assert.match(await page.locator('#diary').innerText(), /10 cards, most often Wands: 9 times/);
  await page.locator('#diary li a').first().click();
  await page.waitForURL('**/en/cards/*/');
  assert.deepEqual(problems, []);
});

test('Ältere Notizen lassen sich im Tagebuch schreiben und ändern', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-07T08:00:00+01:00', 'album/', { viewport: { width: 320, height: 740 } });
  await collect(page, IDS.slice(0, 3));
  await write(page, { '2027-01-06': 'Alt' });
  await page.reload();
  const second = page.locator('#diary li').nth(1);
  assert.equal(await second.locator('button').innerText(), 'Notiz ändern');
  assert.equal(await page.locator('#diary li').first().locator('button').innerText(), 'Notiz schreiben');
  await second.locator('button').click();
  assert.equal(await second.locator('textarea').evaluate((field) => field === document.activeElement), true);
  await second.locator('textarea').fill('Neu\nzweite Zeile');
  await axeClean(page, 'beim Schreiben');
  assert.ok(await overflow(page) <= 0);
  await second.locator('button').click();
  assert.equal(await second.locator('.note').innerText(), 'Neu\nzweite Zeile');
  assert.deepEqual(await notes(page), { '2027-01-06': 'Neu\nzweite Zeile' });
  assert.deepEqual(problems, []);
});

test('Album und Tagebuch ziehen als lesbare Datei auf ein anderes Gerät um', async (t) => {
  const old = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
  await collect(old.page, IDS.slice(0, 3));
  await write(old.page, { '2027-01-05': 'Erster Tag', '2027-01-07': 'Zeile 1\nZeile 2 – „ä“' });
  await old.page.reload();
  await old.page.click('#backup summary');
  const [download] = await Promise.all([old.page.waitForEvent('download'), old.page.click('#save-file')]);
  assert.equal(download.suggestedFilename(), 'katzentarot-sicherung-2027-01-27.txt');
  const text = readFileSync(await download.path(), 'utf8');
  assert.match(text, /5\. Januar 2027: Der Narr\nErster Tag\n/, 'auch ohne die Website lesbar');

  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'en/album/');
  await page.evaluate(() => localStorage.setItem('katzentarot-album', JSON.stringify([{ date: '2027-01-05', id: '00-narr' }, { date: '2027-01-27', id: 'muenzen-14' }])));
  await write(page, { '2027-01-05': 'My own note' });
  await page.reload();
  await page.click('#backup summary');
  const status = page.locator('#backup [role=status]');
  for (const broken of ['', 'hallo', text.slice(0, -20), text.replace('Erster', 'Letzter').replace('Erster', 'Letzter'), '#tagebuch-1-0-{}']) {
    await page.setInputFiles('#open-file', file(broken));
    await page.waitForFunction(() => document.querySelector('#backup [role=status]').textContent.includes('cannot be read'));
    assert.deepEqual(await notes(page), { '2027-01-05': 'My own note' });
    await page.evaluate(() => { document.querySelector('#backup [role=status]').textContent = ''; });
  }
  await page.setInputFiles('#open-file', file(text));
  await page.waitForFunction(() => document.querySelector('#backup [role=status]').textContent.includes('Added: 2 cards and 2 notes'));
  assert.equal((await album(page)).length, 4);
  const merged = await notes(page);
  assert.equal(merged['2027-01-07'], 'Zeile 1\nZeile 2 – „ä“');
  assert.equal(merged['2027-01-05'], 'My own note\n\nErster Tag', 'beide Notizen bleiben');
  assert.match(await page.locator('#album').innerText(), /4 of 78/);
  await page.setInputFiles('#open-file', file(text));
  await page.waitForFunction(() => document.querySelector('#backup [role=status]').textContent.includes('already'));
  assert.deepEqual(await notes(page), merged, 'zweimal laden verdoppelt nichts');
  assert.equal(await status.isVisible(), true);
  assert.deepEqual([...old.problems, ...problems], []);
});

test('Der Sicherungslink nimmt auch Notizen und Jahreskarten mit', async (t) => {
  const old = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/', { viewport: { width: 320, height: 740 } });
  await collect(old.page, IDS.slice(0, 3));
  await old.page.evaluate(() => localStorage.setItem('katzentarot-jahreskarten', '{"2027":"19-sonne"}'));
  await old.page.reload();
  await old.page.click('#backup summary');
  assert.equal(await old.page.locator('#private').isVisible(), false, 'ohne Notizen kein Hinweis');
  await old.page.locator('#diary li button').first().click();
  await old.page.locator('#diary textarea').fill('Tierarzt – „tapfer“ 🐈');
  await old.page.locator('#diary li button').first().click();
  assert.match(await old.page.locator('#private').innerText(), /nur dir selbst/);
  await axeClean(old.page, 'Sicherung');
  assert.ok(await overflow(old.page) <= 0);
  await fakeShare(old.page, { share: 'ok' });
  await old.page.click('#save');
  const [[, link]] = await calls(old.page);
  assert.match(link, /\/album\/#album=2-/);

  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00');
  await page.goto(link);
  assert.match(await page.locator('#restore').innerText(), /3 Karten, eine Notiz und eine Jahreskarte/);
  assert.equal(await notes(page), null, 'erst nach der Rückfrage');
  await page.click('#restore .yes');
  assert.deepEqual(await notes(page), { '2027-01-07': 'Tierarzt – „tapfer“ 🐈' });
  assert.match(await page.locator('#diary').innerText(), /„tapfer“ 🐈/);
  assert.equal(await page.locator('#years li').count(), 1);
  assert.deepEqual([...old.problems, ...problems], []);
});

test('Ist das Tagebuch zu lang für einen Link, gibt es nur die Datei', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
  await collect(page, IDS.slice(0, 3));
  await page.reload();
  await page.click('#backup summary');
  assert.equal(await page.locator('#save').isVisible(), true);
  assert.equal(await page.locator('#too-long').isVisible(), false);
  const button = page.locator('#diary li button').first();
  await button.click();
  await page.locator('#diary textarea').fill('Miau '.repeat(400));
  await button.click();
  assert.equal(await page.locator('#save').isVisible(), false);
  assert.match(await page.locator('#too-long').innerText(), /als Datei/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save-file')]);
  const text = readFileSync(await download.path(), 'utf8');
  // Auch die Anleitung für die App bietet dann die Datei an.
  await page.goto(`${home}app/`);
  assert.equal(await page.locator('#take').isVisible(), false);
  assert.equal(await page.locator('#take-file').isVisible(), true);
  await Promise.all([page.waitForEvent('download'), page.click('#take-file')]);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${home}album/`);
  await page.click('#backup summary');
  await page.setInputFiles('#open-file', file(text));
  await page.waitForFunction(() => document.querySelector('#backup [role=status]').textContent === 'Übernommen: 3 Karten und eine Notiz.');
  assert.equal((await notes(page))['2027-01-07'], 'Miau '.repeat(400));
  assert.deepEqual(problems, []);
});

test('Am Handy geht die Sicherungsdatei über das Teilen-Menü', async (t) => {
  const { page } = await openAt(t, '2027-01-27T08:00:00+01:00', 'album/');
  await collect(page, IDS.slice(0, 3));
  await page.reload();
  await page.evaluate(() => { const real = window.matchMedia; window.matchMedia = (media) => (media.includes('pointer') ? { matches: false } : real(media)); });
  await fakeShare(page, { share: 'ok', files: true });
  await page.click('#backup summary');
  await page.click('#save-file');
  const [[, files]] = await calls(page);
  assert.deepEqual(files[0].slice(0, 2), ['katzentarot-sicherung-2027-01-27.txt', 'text/plain']);
});

test('Wer das Album löscht, löscht auch die Notizen', async (t) => {
  const { page } = await openAt(t, '2027-01-07T08:00:00+01:00', 'album/');
  await collect(page, IDS.slice(0, 3));
  await write(page, { '2027-01-06': 'Alt' });
  await page.reload();
  await page.click('#backup summary');
  await page.click('#erase');
  assert.match(await page.locator('#sure').innerText(), /Notizen/);
  await page.click('#erase-yes');
  assert.equal(await notes(page), null);
  assert.equal(await page.locator('#diary').isVisible(), false);
});

test('Kaputte Notizen im Speicher stören nicht', async (t) => {
  for (const broken of ['{', 'null', '[1]', '{"2027-01-05":7,"gestern":"x"}']) {
    const { page, problems } = await openAt(t, '2027-01-05T08:00:00+01:00');
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [KEY, broken]);
    await page.reload();
    await drawFirst(page);
    assert.equal(await page.inputValue('#note'), '', broken);
    await page.fill('#note', 'geht');
    assert.deepEqual(await notes(page), { '2027-01-05': 'geht' }, broken);
    assert.ok(await heading(page));
    assert.deepEqual(problems, []);
  }
});

test('Ohne Speicher gibt es kein Notizfeld', async (t) => {
  const { page, problems } = await open(t, '');
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem']) Storage.prototype[method] = () => { throw new DOMException('gesperrt', 'SecurityError'); };
  });
  await page.reload();
  await drawFirst(page);
  assert.equal(await page.locator('#note').isVisible(), false);
  assert.deepEqual(problems, []);
});
