// Besondere Tage und Jahreskarte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDS, axeClean, calls, collect, drawFirst, drawn, fakeShare, heading, home, openAt, opened, ownPicture, saveMinka, shareLink } from './helpers.js';

const years = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('katzentarot-jahreskarten')));
const backs = (page) => page.locator('.pick img, img.back').evaluateAll((images) => [...new Set(images.map((image) => new URL(image.src).pathname.split('/').at(-1)))]);
const lead = (page) => page.locator('.lead').innerText();
const at = (page, time) => page.clock.setFixedTime(new Date(time));

test('An besonderen Tagen hat die Katze einen eigenen Spruch und die Karten meist eine andere Rückseite', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-05T10:00:00+01:00');
  assert.match(await lead(page), /^Jeden Tag wartet eine neue Botschaft/);
  assert.deepEqual(await backs(page), ['back.svg']);
  for (const [time, words, back] of [['2028-01-01T00:05:00+01:00', /^Frohes neues Jahr!/, ''], ['2027-08-08T10:00:00+02:00', /Weltkatzentag/, 'catday'], ['2027-10-31T23:50:00+01:00', /Halloween/, 'halloween'],
    ['2027-02-21T10:00:00+01:00', /Vollmond/, 'fullmoon']]) {
    const file = back ? `back-${back}.svg` : 'back.svg'; // An Neujahr bleibt es bei der gewöhnlichen Rückseite.
    await at(page, time);
    await page.goto(home);
    assert.match(await lead(page), words);
    assert.deepEqual(await backs(page), [file]);
    await page.goto(`${home}drei-karten/`);
    assert.deepEqual(await backs(page), [file]);
    await page.goto(`${home}en/`);
    assert.doesNotMatch(await lead(page), /^A new card/);
  }
  await axeClean(page, 'Vollmond');
  // In Berlin ist der Vollmond vom 20. Februar 2027, 23:23 Uhr Weltzeit, erst am 21.
  await at(page, '2027-02-20T10:00:00+01:00');
  await page.goto(home);
  assert.match(await lead(page), /^Jeden Tag/);
  assert.deepEqual(problems, []);
});

test('Bleibt die Seite über Nacht offen, kommt der besondere Tag trotzdem', async (t) => {
  const { page } = await openAt(t, '2027-12-31T23:50:00+01:00');
  await drawFirst(page);
  await at(page, '2028-01-01T08:00:00+01:00');
  await page.evaluate(() => dispatchEvent(new Event('focus')));
  await page.waitForSelector('#deck:not([hidden])');
  assert.match(await lead(page), /^Frohes neues Jahr!/);
});

test('Die Jahreskarte zieht man einmal, sie bleibt das ganze Jahr', async (t) => {
  const { page, problems } = await openAt(t, '2026-12-29T10:00:00+01:00');
  assert.equal(await page.locator('.yearly').innerText(), 'Was bringt 2027? Jahreskarte ziehen');
  await page.click('.yearly a');
  await page.waitForURL('**/jahreskarte/');
  assert.equal(await page.locator('h1').innerText(), 'Deine Jahreskarte 2027');
  assert.equal(await page.locator('.pick:visible').count(), 4);
  await axeClean(page, 'verdeckt');
  const title = await drawFirst(page);
  const saved = await years(page);
  assert.deepEqual(Object.keys(saved), ['2027']);
  assert.match(saved[2027], /^\d\d-/, 'eine große Karte');
  assert.equal(await page.evaluate(() => localStorage.getItem('katzentarot-album')), null, 'zählt nicht als Karte des Tages');
  await axeClean(page, 'gezogen');
  await at(page, '2027-11-30T10:00:00+01:00');
  await page.reload();
  await opened(page);
  assert.equal(await heading(page), title);
  assert.equal(await page.locator('.pick:visible').count(), 0);
  // Ab Weihnachten geht es um das nächste Jahr.
  await at(page, '2027-12-25T10:00:00+01:00');
  await page.goto(`${home}en/year-card/`);
  assert.equal(await page.locator('h1').innerText(), 'Your card for 2028');
  await drawFirst(page);
  assert.deepEqual(Object.keys(await years(page)), ['2027', '2028']);
  assert.deepEqual(problems, []);
});

test('Auf die Jahreskarte weist die Startseite nur um den Jahreswechsel hin', async (t) => {
  const { page } = await openAt(t, '2026-12-24T10:00:00+01:00');
  for (const [time, visible] of [['2026-12-24T10:00:00+01:00', false], ['2026-12-25T10:00:00+01:00', true], ['2027-01-31T10:00:00+01:00', true], ['2027-02-01T10:00:00+01:00', false]]) {
    await at(page, time);
    await page.goto(home);
    assert.equal(await page.locator('.yearly').isVisible(), visible, time);
  }
  await at(page, '2027-01-31T10:00:00+01:00');
  await page.evaluate(() => localStorage.setItem('katzentarot-jahreskarten', '{"2027":"19-sonne"}'));
  await page.goto(home);
  assert.equal(await page.locator('.yearly').isVisible(), false, 'schon gezogen');
});

test('Das Album zeigt die Jahreskarten und führt zur fehlenden', async (t) => {
  const { page, problems } = await openAt(t, '2027-06-10T10:00:00+02:00', 'album/');
  assert.equal(await page.locator('#years').isVisible(), false);
  assert.equal(await page.locator('.yearly').innerText(), 'Jahreskarte 2027 ziehen');
  await page.evaluate(() => localStorage.setItem('katzentarot-jahreskarten', '{"2027":"19-sonne","2026":"18-mond","2025":"quatsch","x":"19-sonne"}'));
  await page.reload();
  assert.equal(await page.locator('.yearly').isVisible(), false);
  assert.deepEqual((await page.locator('#years li').allInnerTexts()).map((text) => text.replace(/\s+/g, ' ').trim()), ['Die Sonne 2027', 'Der Mond 2026']);
  await axeClean(page, 'Jahreskarten');
  await page.click('#years a');
  await page.waitForURL('**/karten/die-sonne/');
  assert.deepEqual(problems, []);
});

test('Die Jahreskarte zieht mit der Sicherung um und verschwindet beim Löschen', async (t) => {
  const { page } = await openAt(t, '2027-06-10T10:00:00+02:00', 'album/');
  await collect(page, IDS.slice(0, 3));
  await page.evaluate(() => localStorage.setItem('katzentarot-jahreskarten', '{"2027":"19-sonne"}'));
  await page.reload();
  await page.click('#backup summary');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save-file')]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString();
  assert.match(text, /Jahreskarte 2027: Die Sonne/);
  await page.click('#erase');
  await page.click('#erase-yes');
  assert.equal(await years(page), null);
  // Eine schon gezogene Jahreskarte bleibt beim Laden dieselbe.
  await page.evaluate(() => localStorage.setItem('katzentarot-jahreskarten', '{"2028":"18-mond"}'));
  await page.setInputFiles('#open-file', { name: 'tagebuch.txt', mimeType: 'text/plain', buffer: Buffer.from(text) });
  await page.waitForFunction(() => document.querySelectorAll('#years li').length === 2);
  assert.deepEqual(await years(page), { 2027: '19-sonne', 2028: '18-mond' });
});

test('Die Jahreskarte lässt sich mit der eigenen Katze teilen', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-02T10:00:00+01:00', 'jahreskarte/');
  await page.evaluate(() => localStorage.setItem('katzentarot-jahreskarten', '{"2027":"19-sonne"}'));
  await page.reload();
  await opened(page);
  await fakeShare(page, { clipboard: 'ok' });
  await shareLink(page);
  assert.ok((await calls(page))[0][1] === `${home}karten/die-sonne/`);
  await drawn(page);
  assert.equal(await page.locator('#save-image').getAttribute('download'), 'katzentarot-die-sonne-2027.jpg');
  await saveMinka(page);
  await page.reload();
  await opened(page);
  await ownPicture(page, '.front');
  assert.equal(await heading(page), 'Minka als „Die Sonne“');
  await fakeShare(page, { clipboard: 'ok' });
  await shareLink(page);
  assert.ok((await calls(page))[0][1] === `${home}#19-sonne&cat=black.bib.green&name=Minka`);
  assert.deepEqual(problems, []);
});

test('Ohne Speicher lässt sich die Jahreskarte trotzdem ziehen', async (t) => {
  const { page, problems } = await openAt(t, '2027-01-02T10:00:00+01:00');
  await page.addInitScript(() => { for (const name of ['getItem', 'setItem', 'removeItem']) Storage.prototype[name] = () => { throw new Error('gesperrt'); }; });
  await page.goto(`${home}jahreskarte/`);
  await drawFirst(page);
  assert.equal(await page.locator('.unsaved').isVisible(), true);
  assert.deepEqual(problems, []);
});
